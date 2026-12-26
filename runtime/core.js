'use strict'
const fs=require('fs'), path=require('path'), crypto=require('crypto')
const join=path.join, limit=8*1024*1024
const read=p=>fs.readFileSync(p,'utf8')
function check(ok,msg){ if(!ok) throw Error(msg) }
function repoName(value){
  const repo=value.trim().replace(/^https:\/\/github\.com\//i,'').replace(/\/$/,'').replace(/\.git$/i,'')
  check(/^[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9_-][A-Za-z0-9._-]{0,99}$/.test(repo),'Укажите ссылку GitHub или owner/repo')
  return repo.toLowerCase()
}
function version(v){
  check(typeof v==='string' && /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(v),'Неверная версия')
  return v.split('.').map(Number)
}
function newer(a,b){
  const x=version(a),y=version(b)
  return (x[0]-y[0] || x[1]-y[1] || x[2]-y[2])>0
}
function fingerprint(key){return crypto.createHash('sha256').update(key).digest('hex')}
const reserved=/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i
function validId(i){return typeof i==='string' && /^[a-z][a-z0-9_-]{1,47}$/.test(i) && !reserved.test(i)}
function decode(raw,repo,launcher){
  check(Buffer.byteLength(raw)<=limit,'Пакет больше 8 МБ')
  const box=JSON.parse(raw)
  check(typeof box.publicKey==='string' && /^-----BEGIN PUBLIC KEY-----\n[A-Za-z0-9+/=\n]+-----END PUBLIC KEY-----\n$/.test(box.publicKey) && box.publicKey.length<2048,'Некорректный ключ')
  const verify=crypto.createVerify('RSA-SHA256')
  verify.update(box.payload,'utf8')
  check(verify.verify(box.publicKey,box.signature,'base64'),'Подпись не прошла проверку')
  const m=JSON.parse(box.payload)
  version(m.version)
  check(repoName(m.repo)===repoName(repo) && validId(m.id) && (m.id==='launcher')===!!launcher,'Неверный репозиторий или ID')
  check(typeof m.name==='string' && m.name.length>0 && m.name.length<=70 && !/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(m.name),'Некорректное название')
  const names=Object.keys(m.files), seen=new Set()
  check(names.length<=500,'Слишком много файлов')
  for(const name of names){
    const parts=name.split('/')
    check(name.length<140 && parts.length<=8 && parts.every(p=>/^[\w-][\w.-]*$/.test(p) && !p.endsWith('.') && !reserved.test(p)) && !seen.has(name.toLowerCase()),'Недопустимый путь '+name)
    seen.add(name.toLowerCase())
    check(launcher ? /^(core\.js|ui\.js|style\.css)$/.test(name) : /\.(lua|json|png|jpg|obj|txt)$/i.test(name),'Запрещённый тип файла')
    const data=m.files[name]
    check(typeof data==='string' && Buffer.from(data,'base64').toString('base64')===data,'Ошибка данных файла')
  }
  if(launcher) check(names.length===3,'Неполный лаунчер')
  else {
    check(m.files['meta.json'] && (m.files['clientside.lua'] || m.files['serverside.lua']),'Нет meta.json или Lua')
    check(JSON.parse(Buffer.from(m.files['meta.json'],'base64').toString('utf8')).__CODENAME===m.id,'ID отличается от __CODENAME')
  }
  return Object.assign({},m,{repo:repoName(repo),publicKey:box.publicKey})
}
function download(url,max){
  return new Promise((resolve,reject)=>{
    const curl=join(process.env.SystemRoot,'System32','curl.exe')
    require('child_process').execFile(curl,['-q','--proto','=https','--proto-redir','=https','--fail','--silent','--show-error','--location','--max-redirs','4','--max-time','18','--connect-timeout','12','--retry','1','--retry-delay','1','--max-filesize',String(max),url],
      {windowsHide:true,maxBuffer:max,encoding:'buffer'},(err,data)=>{
        if(err) return reject(Error(/404/.test(err.message)?'Релиз или package.csp не найден':'GitHub недоступен или превышен лимит загрузки'))
        resolve(data.toString('utf8'))
      })
  })
}
async function latest(repo,old,fetch){
  const r=repoName(repo),get=fetch||download
  if(!old)return decode(await get('https://github.com/'+r+'/releases/latest/download/package.csp',limit),r,false)
  const rel=JSON.parse(await get('https://api.github.com/repos/'+r+'/releases/latest',1024*1024))
  const v=String(rel.tag_name).replace(/^v/,'')
  version(v)
  if(old && !newer(v,old.version))return null
  check(rel.assets.some(a=>a.name==='package.csp' && a.size<=limit),'Нет совместимого package.csp')
  const raw=await get('https://github.com/'+r+'/releases/download/'+rel.tag_name+'/package.csp',limit)
  const m=decode(raw,r,old && old.id==='launcher')
  check(m.version===v,'Версия не совпадает с тегом')
  if(old)check(m.id===old.id && m.publicKey===old.publicKey,'Автор или ID изменился. Обновление заблокировано')
  return m
}
function safeDir(p){
  if(!fs.existsSync(p))fs.mkdirSync(p)
  check(fs.lstatSync(p).isDirectory(),'Ожидался каталог без ссылок: '+p)
  return p
}
function inventory(dir){
  const hashes={}
  function walk(p){
    for(const n of fs.readdirSync(p)){
      const f=join(p,n),s=fs.lstatSync(f)
      if(s.isDirectory())walk(f)
      else {
        check(s.isFile(),'Ссылка внутри мода')
        if(f!==join(dir,'.csp.json'))hashes[path.relative(dir,f).split(path.sep).join('/')]=fingerprint(fs.readFileSync(f))
      }
    }
  }
  walk(dir)
  return hashes
}
function store(game,app){
  const active=safeDir(join(safeDir(join(safeDir(join(game,'Info')),'Lua')),'Mods'))
  const home=safeDir(join(game,'CastleStoryMods'))
  const disabled=safeDir(join(home,'disabled')), archive=safeDir(join(home,'backups'))
  const location=m=>m.id==='launcher'?join(app,'runtime'):join(m.disabled?disabled:active,m.id)
  function list(){
    const items=[]
    for(const base of [active,disabled]){
      for(const id of fs.readdirSync(base)){
        const folder=join(base,id),marker=join(folder,'.csp.json')
        if(!fs.lstatSync(folder).isDirectory() || !fs.existsSync(marker))continue
        const m=JSON.parse(read(marker))
        check(validId(id) && id!=='launcher' && id===m.id && !items.some(x=>x.id===id),'Конфликт ID '+id)
        items.push(Object.assign({},m,{disabled:base===disabled}))
      }
    }
    return items
  }
  function checkOld(m){
    const dir=location(m)
    check(fs.lstatSync(dir).isDirectory(),'Папка недоступна')
    const current=JSON.parse(read(join(dir,'.csp.json')))
    check(current.version===m.version && current.repo===m.repo && current.publicKey===m.publicKey,'Список изменился. Перезапустите лаунчер')
    const files=inventory(dir)
    check(Object.keys(files).length===Object.keys(current.hashes).length && Object.keys(files).every(k=>files[k]===current.hashes[k]),'Файлы изменены вручную. Автозамена отменена')
    return dir
  }
  function backup(m){
    const src=checkOld(m)
    const dst=join(archive,m.id+'-'+m.version+'-'+crypto.randomBytes(6).toString('hex'))
    fs.renameSync(src,dst)
    return dst
  }
  function install(m,old){
    check(validId(m.id),'Неверный ID')
    if(old)check(old.id===m.id && repoName(old.repo)===m.repo && old.publicKey===m.publicKey && newer(m.version,old.version),'Конфликт версии или автора')
    else check(m.id!=='launcher' && !fs.existsSync(join(disabled,m.id)) && !list().some(x=>x.repo===m.repo),'Мод уже установлен')
    const dest=location(old||m)
    check(old || !fs.existsSync(dest),'Папка уже занята. Чужие файлы не изменены')
    const stage=fs.mkdtempSync(join(home,'stage-'))
    for(const n of Object.keys(m.files)){
      let dir=stage
      for(const part of n.split('/').slice(0,-1))dir=safeDir(join(dir,part))
      fs.writeFileSync(join(stage,n),Buffer.from(m.files[n],'base64'),{flag:'wx'})
    }
    const meta={id:m.id,name:m.name,version:m.version,repo:m.repo,publicKey:m.publicKey,hashes:inventory(stage)}
    fs.writeFileSync(join(stage,'.csp.json'),JSON.stringify(meta))
    const previous=old && backup(old)
    try{fs.renameSync(stage,dest)}
    catch(e){if(previous)fs.renameSync(previous,dest);throw e}
  }
  function toggle(m){
    check(m.id!=='launcher','Недоступно')
    const other=location({id:m.id,disabled:!m.disabled})
    check(!fs.existsSync(other),'Папка уже занята')
    fs.renameSync(checkOld(m),other)
  }
  return {list,install,toggle,remove:backup}
}
module.exports={store,latest,repoName,decode,fingerprint,newer,inventory}

