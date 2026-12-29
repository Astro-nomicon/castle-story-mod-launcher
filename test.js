const assert=require('node:assert/strict')
const fs=require('fs'),path=require('path'),crypto=require('crypto')
const {store,latest,releaseHistory,repoName,decode,newer}=require('./runtime/core')
const dir=fs.mkdtempSync(path.resolve('test-'))
const pair=crypto.generateKeyPairSync('rsa',{modulusLength:2048})
const repo='author/mod'
const b64=x=>Buffer.from(x).toString('base64')
const v1={repo,id:'example',name:'Test',version:'1.0.0',files:{'meta.json':b64('{"__CODENAME":"example"}'),'clientside.lua':b64('print(1)')}}
function pack(obj,keys=pair){
  const payload=JSON.stringify(obj)
  return JSON.stringify({payload,publicKey:keys.publicKey.export({format:'pem',type:'spki'}),signature:crypto.sign('sha256',Buffer.from(payload),keys.privateKey).toString('base64')})
}
function fetcher(obj,keys){
  return async url=>url.endsWith('package.csp')?pack(obj,keys):JSON.stringify({tag_name:'v'+obj.version,assets:[{name:'package.csp',size:5000}]})
}
async function testHistory(){
  const date='2026-03-01T04:05:06Z'
  const stable={tag_name:'v2.0.0',name:' New ',body:'## Изменения\r\n- 🏰\u202e',published_at:date}
  const page=await releaseHistory('https://github.com/Author/Mod.git',undefined,async(url,max)=>{
    assert.equal(url,'https://api.github.com/repos/author/mod/releases?per_page=15&page=1')
    assert.equal(max,4*1024*1024)
    return JSON.stringify([stable,{...stable,draft:true},{...stable,prerelease:true},null,{},{
      tag_name:'v1.0.0',name:null,body:null,published_at:'bad'
    }])
  })
  assert.deepEqual(page,{items:[
    {tag:'v2.0.0',title:'New',body:'## Изменения\n- 🏰',date},
    {tag:'v1.0.0',title:'',body:'',date:''}
  ],hasMore:false})
  const hidden=Array(15).fill({...stable,prerelease:true})
  assert.deepEqual(await releaseHistory(repo,2,async url=>{
    assert(url.endsWith('/releases?per_page=15&page=2'))
    return JSON.stringify(hidden)
  }),{items:[],hasMore:true})
  assert.deepEqual(await releaseHistory(repo,3,async()=>'[]'),{items:[],hasMore:false})
  await assert.rejects(releaseHistory(repo,1,async()=>{throw Object.assign(Error('limit'),{rateLimited:true})}),{rateLimited:true})
  for(const raw of ['<html>','{}','null',JSON.stringify([...hidden,stable]),' '.repeat(4*1024*1024)+'[]']){
    await assert.rejects(releaseHistory(repo,1,async()=>raw))
  }
  let requests=0
  const mock=async()=>{requests++;return '[]'}
  await assert.rejects(releaseHistory('author/mod?other',1,mock))
  for(const page of [0,-1,1.5,'1&token=foo'])await assert.rejects(releaseHistory(repo,page,mock))
  assert.equal(requests,0)
  console.log('PASS release history, pagination, missing descriptions, API limits')
}
async function test(){
  await testHistory()
  assert.equal(repoName('https://github.com/Author/mod.git'),'author/mod')
  assert.throws(()=>repoName('https://github.com/Author/mod?x=1'))
  assert(newer('1.10.0','1.9.9'))
  assert.throws(()=>decode(pack(v1).replace('Test','Oops'),repo))
  for(const name of ['../test.lua','a\\b.lua','nul.txt','C:/a.lua','a.dll','a.exe','bad.js','x/../../file.lua']){
    assert.throws(()=>decode(pack({...v1,files:{...v1.files,[name]:b64('test')}}),repo))
  }
  const m=store(dir,dir),one=await latest(repo,null,fetcher(v1))
  const dll={repo:'author/plugin',id:'plugin',kind:'dll',version:'1.0.0',name:'Plugin',targets:{'Extra.dll':null},files:{'Extra.dll':b64('MZ'+'a'.repeat(600))}}
  const plugin=decode(pack(dll),dll.repo)
  for(const name of ['../Bad.dll','a.exe','a/b.dll','con.dll','C:bad.dll']){
    assert.throws(()=>decode(pack({...dll,targets:{[name]:null}}),dll.repo))
  }
  assert.throws(()=>m.install(plugin))
  const managed=path.join(dir,'Castle Story_Data','Managed')
  fs.mkdirSync(managed,{recursive:true})
  const extra=path.join(managed,'Extra.dll')
  m.install(plugin,null,true)
  assert(fs.existsSync(extra))
  const previous=m.list()[0]
  const dllUpdate=await latest(dll.repo,previous,fetcher({...dll,version:'1.0.1'}))
  assert.throws(()=>m.install(dllUpdate,previous,false))
  assert.throws(()=>m.install({...dllUpdate,publicKey:'other'},previous,true))
  assert.throws(()=>m.install({...dllUpdate,targets:{'Other.dll':null}},previous,true))
  assert.equal(m.list()[0].version,'1.0.0')
  m.install(dllUpdate,previous,true)
  assert.equal(m.list()[0].version,'1.0.1')
  m.toggle(m.list()[0]);assert(!fs.existsSync(extra))
  m.toggle(m.list()[0]);assert(fs.existsSync(extra))
  m.remove(m.list()[0]);assert(!fs.existsSync(extra))
  await assert.rejects(latest(repo,one,fetcher({...dll,id:one.id,repo,version:'1.0.1'})))
  const limited=async url=>{
    if(url.endsWith('package.csp'))return pack(v1)
    throw Object.assign(Error('limit'),{rateLimited:true})
  }
  assert.equal(await latest(repo,one,limited),null)
  m.install(one)
  assert.throws(()=>m.install(one))
  const old=m.list()[0]
  assert.equal(await latest(repo,old,fetcher(v1)),null)
  m.toggle(old)
  const off=m.list()[0]
  assert(off.disabled)
  const v2={...v1,version:'1.1.0',files:{...v1.files,'assets/foo.txt':b64('ok')}}
  await assert.rejects(latest(repo,off,fetcher(v2,crypto.generateKeyPairSync('rsa',{modulusLength:2048}))))
  const two=await latest(repo,off,fetcher(v2))
  m.install(two,off)
  assert(m.list()[0].disabled)
  m.toggle(m.list()[0])
  const file=path.join(dir,'Info/Lua/Mods/example/assets/foo.txt')
  assert.equal(fs.readFileSync(file,'utf8'),'ok')
  fs.writeFileSync(file,'edit')
  assert.throws(()=>m.remove(m.list()[0]))
  fs.writeFileSync(file,'ok')
  m.remove(m.list()[0])
  assert.equal(m.list().length,0)
  assert.equal(fs.readdirSync(path.join(dir,'CastleStoryMods/backups')).length,4)
  fs.mkdirSync(path.join(dir,"Info/Lua/Mods/example"))
  assert.throws(()=>m.install(one))
  const app=path.join(dir,'runtime')
  fs.mkdirSync(app)
  const base={...v1,id:'launcher',files:{'core.js':b64('a'),'ui.js':b64('b'),'style.css':b64('c')}}
  const original=decode(pack(base),repo,true)
  const meta={...original,hashes:{}}
  fs.writeFileSync(path.join(app,'.csp.json'),JSON.stringify(meta))
  const next=await latest(repo,meta,fetcher({...base,version:'2.0.0'}))
  m.install(next,meta)
  assert.equal(fs.readFileSync(path.join(app,'ui.js'),'utf8'),'b')
  console.log('PASS signatures, paths, lifecycle, local changes, self-update')
}
test().finally(()=>fs.rmSync(dir,{recursive:true,force:true}))
const i18n=require('./runtime/core')
for(const [locale,expected] of Object.entries({'ru-RU':'ru','FR_ca':'fr','de-AT':'de','es-MX':'es','en-GB':'en','ja-JP':'en','':'en'})){
  assert.equal(i18n.setLanguage(locale),expected)
  for(const row of Object.values(i18n.messages)){
    assert.equal(row.length,i18n.languages.length)
    assert(row.every(value=>value && value.includes('{0}')===row[0].includes('{0}')))
  }
  assert(i18n.t('install','Foo').includes('Foo'))
}
for(const file of ['core.js','ui.js']){
  const code=fs.readFileSync(path.join(__dirname,'runtime',file),'utf8')
  for(const match of code.matchAll(/\bt\('([^']+)'/g))assert(i18n.messages[match[1]],match[1])
}
console.log('PASS locales and translation keys')
