'use strict'
const fs=require('fs'), path=require('path'), core=require('./core')
const t=core.t
function systemLanguage(){
  // Electron's own locale can be English even on a localized Windows desktop.
  try{
    const exe=path.join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe')
    const name=require('child_process').execFileSync(exe,
      ['-NoProfile','-NonInteractive','-WindowStyle','Hidden','-Command','(Get-UICulture).Name'],
      {windowsHide:true,timeout:1800,encoding:'utf8'}).trim()
    if(name)return name
  }catch(e){ /* Restricted Windows accounts can still use Electron's locale. */ }
  return require('electron').remote.app.getLocale() || navigator.language
}
document.documentElement.lang=core.setLanguage(systemLanguage())
function translateAll(selector,keys){
  document.querySelectorAll(selector).forEach((node,i)=>{
    if(keys[i])node.textContent=t(keys[i])
  })
}
translateAll('header nav a.js-ext-link',['forum','chat','wiki','support'])
translateAll('.right-col .bottom h2',['settings'])
translateAll('.right-col .bottom label',['resolution','monitor','fullscreen'])
translateAll('button.play',['play'])
translateAll('footer p span',['rights','rights'])
const app=path.dirname(__dirname),game=path.resolve(app,'../../../..')
const manager=core.store(game,app)
const launcher=JSON.parse(fs.readFileSync(path.join(__dirname,'.csp.json'),'utf8'))
const example='Astro-nomicon/castle-story-example-mod'
const el=id=>document.getElementById('csp-'+id)
const pending=new Map(),errors=new Map()
let launching=false,busy=false,restart=false,checking=false
const popup=document.createElement('section')
popup.id='csp-panel'
popup.hidden=true
popup.innerHTML=`<div class="sheet"><header class="bar"><strong>${t('heading')}</strong><button id="csp-close">${t('close')} ×</button></header>
 <form id="csp-add"><input id="csp-repo" placeholder="${t('repo')}" spellcheck="false" required><button class="gold">${t('add')}</button><button type="button" id="csp-plus">Castle Story Plus</button><button type="button" id="csp-example">${t('example')}</button></form>
 <div class="line"><label><input id="csp-auto" type="checkbox"> ${t('auto')}</label><button id="csp-check">${t('check')}</button></div>
 <div id="csp-list"></div><div id="csp-status" role="status"></div></div>`
document.body.appendChild(popup)
const play=document.querySelector('button.play')
const open=document.createElement('button')
open.id='csp-open'
open.textContent=t('mods')
play.parentNode.insertBefore(open,play)
play.classList.add('csp-play')
const card=document.querySelector('main .left-col')
card.innerHTML='<div id="csp-summary"><strong>'+t('manager')+' <span id="csp-version"></span></strong><div id="csp-count"></div><div id="csp-note"></div></div>'
el('version').textContent='v'+launcher.version
const auto=el('auto')
auto.checked=localStorage.getItem('csp-auto')!=='off'
auto.onchange=()=>localStorage.setItem('csp-auto',auto.checked?'on':'off')
const status=msg=>{el('status').textContent=msg;el('note').textContent=msg}
function available(){
  if(require('child_process').execFileSync(path.join(process.env.SystemRoot,'System32','tasklist.exe'),['/FI','IMAGENAME eq Castle Story.exe','/FO','CSV','/NH'],{windowsHide:true}).toString().toLowerCase().includes('castle story.exe'))throw Error(t('game'))
}
function button(parent,label,fn,cls){
  const b=document.createElement('button')
  b.textContent=label;b.className=cls||'';b.disabled=busy
  b.onclick=()=>run(fn)
  parent.appendChild(b)
}
function render(){
  const items=manager.list(),list=el('list')
  el('count').textContent=t('count')+' • '+items.filter(x=>!x.disabled).length+' / '+items.length;list.innerHTML=''
  for(const m of [launcher].concat(items)){
    const row=document.createElement('div')
    row.className='mod'+(m.disabled?' off':'')
    const info=document.createElement('div')
    const title=document.createElement('strong'),sub=document.createElement('small')
    title.textContent=(m.kind==='dll'?'[DLL] ':'')+m.name+'  ·  '+m.version
    sub.textContent=(errors.get(m.id)||m.repo)+(m.disabled?'  •  '+t('off'):'')
    info.appendChild(title);info.appendChild(sub);row.appendChild(info)
    const update=pending.get(m.id)
    if(update)button(row,t('update')+' → '+update.version,()=>apply(m,update),'gold')
    if(m.id!=='launcher'){
      button(row,m.disabled?t('enable'):t('disable'),()=>{available();manager.toggle(m);status(t('changed'))})
      button(row,t('remove'),()=>{
        if(window.confirm(t('confirmRemove',m.name))){
          available();manager.remove(m);pending.delete(m.id);errors.delete(m.id);status(t('removed'))
        }
      },'remove')
    }
    list.appendChild(row)
  }
  if(!items.length){
    const blank=document.createElement('p')
    blank.textContent=t('empty')
    list.appendChild(blank)
  }
  open.textContent=t('mods')+(pending.size?' • '+pending.size:errors.size?' !':restart?' ↻':'')
  el('check').disabled=busy||checking
  el('add').querySelector('button').disabled=busy
}
function approve(mod){
  const dll=mod.kind==='dll'
  if(mod.repo==='astro-nomicon/castle-story-plus' && core.fingerprint(mod.publicKey)!=='f42f5fddf3e19b3985d178c2b41eb9ee23a6636e6375b764e4a220aabe1b354f')throw Error(t('blocked'))
  const files=dll?'\n'+Object.keys(mod.targets).join('\n'):''
  return window.confirm(t('install',mod.name+' '+mod.version)+'\n'+mod.repo+'\n\n'+t(dll?'dllTrust':'trust')+files+'\nSHA-256\n'+core.fingerprint(mod.publicKey))
}
function apply(m,next){
  if(next.kind==='dll' && !approve(next)){status(t('cancel'));return}
  available()
  manager.install(next,m,true)
  pending.delete(m.id)
  if(m.id==='launcher')restart=true
  status(restart?t('restart'):t('updated',m.name))
}
async function run(fn){
  if(busy)return
  busy=true
  try{render();await fn()}catch(err){status(err.message)}
  finally{busy=false;render()}
}
async function scan(start){
  if(checking || busy)return
  checking=true
  errors.clear();status(t('checking'));render()
  let updated=0
  try{
    for(const m of [launcher].concat(manager.list())){
      if(m.id==='launcher' && restart)continue
      try{
        pending.delete(m.id);const next=await core.latest(m.repo,m)
        if(!next)continue
        if(m.id!=='launcher' && !manager.list().some(x=>x.id===m.id && x.version===m.version && x.publicKey===m.publicKey))continue
        pending.set(m.id,next)
        if(next.kind!=='dll' && start && auto.checked && !busy && popup.hidden && !launching){
          apply(m,next);updated++
        }
      }catch(e){errors.set(m.id,e.message)}
    }
    if(!busy)status(restart?t('restart'):errors.size?t('offline'):pending.size?t('updates'):updated?t('total')+' • '+updated:t('current'))
  }finally{checking=false;render()}
}
el('add').onsubmit=e=>{
  e.preventDefault()
  run(async()=>{
    const repo=core.repoName(el('repo').value)
    if(manager.list().some(x=>x.repo===repo))throw Error(t('exists'))
    status(t('fetch'))
    const mod=await core.latest(repo)
    if(!approve(mod)){
      status(t('cancel'));return
    }
    available();manager.install(mod,null,true);el('repo').value='';status(t('installed'))
  })
}
el('plus').onclick=()=>{el('repo').value='Astro-nomicon/castle-story-plus';el('repo').focus()}
el('example').onclick=()=>{el('repo').value=example;el('repo').focus()}
open.onclick=()=>{popup.hidden=false;render();el('repo').focus()}
function close(){popup.hidden=true;open.focus()}
el('close').onclick=close
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.hidden)close()})
popup.onclick=e=>{if(e.target===popup)close()}
el('check').onclick=()=>scan(false)
play.addEventListener('click',e=>{if(busy || !popup.hidden){e.stopImmediatePropagation();if(busy)open.click()}else launching=true},true)
render()
scan(true)
