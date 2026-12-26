// Release tooling only. Requires Node 18+ on the publisher's machine.
const fs = require('fs'), path = require('path'), crypto = require('crypto')
const { decode, fingerprint } = require('./runtime/core')
const dir = path.resolve(process.argv[2] || '.')
const info = JSON.parse(fs.readFileSync(path.join(dir,'release.json'),'utf8'))
const keyDir = path.resolve(process.argv[3] || '../signing-keys')
if (!/^[\w-]+\/[\w.-]+$/.test(info.repo)) throw Error('Invalid repo')
fs.mkdirSync(keyDir,{recursive:true})
const keyPath = path.join(keyDir,info.repo.replace('/','--')+'.pem')
if (!fs.existsSync(keyPath)) {
  if (!process.argv.includes('--init')) throw Error('Signing key missing. Use --init only for a NEW mod.')
  const pair=crypto.generateKeyPairSync('rsa',{modulusLength:3072})
  fs.writeFileSync(keyPath,pair.privateKey.export({type:'pkcs8',format:'pem'}),{flag:'wx',mode:0o600})
}
const key=fs.readFileSync(keyPath)
const publicKey=crypto.createPublicKey(key).export({format:'pem',type:'spki'})
const launcher=info.id==='launcher'
const files={}
const base=path.join(dir,launcher?'runtime':'mod')
function walk(folder){
  for(const entry of fs.readdirSync(folder,{withFileTypes:true})){
    const p=path.join(folder,entry.name)
    if(entry.isDirectory()) walk(p)
    else if(entry.isFile()) files[path.relative(base,p).split(path.sep).join('/')]=fs.readFileSync(p).toString('base64')
    else throw Error('Unsupported file: '+p)
  }
}
walk(base)
const payload=JSON.stringify(Object.assign({},info,{files}))
const signature=crypto.sign('sha256',Buffer.from(payload),key).toString('base64')
const raw=JSON.stringify({publicKey,payload,signature})
decode(raw,info.repo,launcher)
if(launcher) fs.writeFileSync(path.join(dir,'launcher.json'),JSON.stringify(Object.assign({},info,{publicKey}),null,2)+'\n')
fs.writeFileSync(path.join(dir,'package.csp'),raw)
console.log(info.repo,info.version,fingerprint(publicKey))
