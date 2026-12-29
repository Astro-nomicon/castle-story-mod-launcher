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
play.classList.add('csp-play')
const card=document.querySelector('main .left-col')
card.innerHTML='<div id="csp-summary"><strong>'+t('manager')+' <span id="csp-version"></span></strong><div id="csp-count"></div><div id="csp-note"></div></div>'
card.appendChild(open)
// Custom lettering alongside the original h1. Keep the three-file update format.
document.querySelector('#fullcontent header h1').insertAdjacentHTML('afterend',`
<svg id="csp-logo" viewBox="0 0 118 42" role="img" aria-label="Mods">
 <defs>
  <linearGradient id="csp-face" x2="0" y2="1">
   <stop stop-color="#ced7de"/><stop offset=".45" stop-color="#92a8b7"/><stop offset="1" stop-color="#7693a8"/>
  </linearGradient>
  <linearGradient id="csp-rim" x2="0" y2="1">
   <stop stop-color="white"/><stop offset=".6" stop-color="#afc7d6"/><stop offset="1" stop-color="#89a5b8"/>
  </linearGradient>
  <path id="csp-letters" fill-rule="evenodd" d="
   M3 33 L5 5 L13 4 L19 15 L26 3 L33 4 L33 31 L24 33 L25 19 L18 28 L12 19 L12 32 Z
   M35 21 C35 11 43 3 52 3 C69 3 66 33 47 33 Q35 33 35 21 Z
   M44 21 C44 28 55 23 54 15 C53 9 44 14 44 21 Z
   M67 5 C100 -3 101 32 65 33 Z M75 13 L74 23 C85 19 84 11 75 13 Z
   M113 5 L111 13 C103 10 98 13 104 15 C122 19 111 39 90 31 L92 23 C100 26 107 24 99 22 C82 18 93 -2 113 5 Z"/>
 </defs>
 <g stroke-linejoin="round">
  <use xlink:href="#csp-letters" transform="translate(-1 5)" fill="#284c62" stroke="#070e12" stroke-width="4"/>
  <use xlink:href="#csp-letters" fill="#284c62" stroke="#070e12" stroke-width="5"/>
  <use xlink:href="#csp-letters" transform="translate(-.6 3.5)" fill="#284c62" stroke="#284c62" stroke-width="1.6"/>
  <use xlink:href="#csp-letters" fill="url(#csp-face)" stroke="url(#csp-rim)" stroke-width="1.4"/>
 </g>
</svg>`)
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
    const historyButton=document.createElement('button')
    historyButton.textContent=t('history')
    historyButton.title=t('historyTitle')+' · '+m.name
    historyButton.disabled=busy
    historyButton.className='history'
    historyButton.onclick=()=>showHistory(m,historyButton)
    row.appendChild(historyButton)
    const update=pending.get(m.id)
    if(update)button(row,t('update')+' → '+update.version,()=>apply(m,update,true),'gold')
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
// Release notes come from arbitrary repositories. Render a small Markdown subset
// as text nodes. Never inject HTML, load remote images or follow links in a body.
function writeNotes(container,body){
  if(!body){container.textContent=t('historyMissing');return}
  if(body.length>64000){container.textContent=body;return}
  let list=null
  for(const raw of body.split('\n')){
    let line=raw.trim()
    if(!line){list=null;continue}
    const heading=/^#{1,6}\s+/.test(line),bullet=/^[-*+]\s+/.test(line)
    if(!bullet)list=null
    else if(!list)list=container.appendChild(document.createElement('ul'))
    const parent=list||container
    const block=parent.appendChild(document.createElement(heading?'h3':bullet?'li':'p'))
    line=line.replace(/^(?:#{1,6}|[-*+])\s+/,'').replace(/!?\[([^\]\n]{1,256})\]\([^)]{1,2048}\)/g,'$1')
    for(const part of line.split(/(\*\*[^*]+\*\*|\x60[^\x60]+\x60)/g)){
      if(part.startsWith('**') && part.endsWith('**') && part.length>4)
        block.appendChild(document.createElement('strong')).textContent=part.slice(2,-2)
      else if(part.startsWith('\x60') && part.endsWith('\x60') && part.length>2)
        block.appendChild(document.createElement('code')).textContent=part.slice(1,-1)
      else block.appendChild(document.createTextNode(part))
    }
  }
}
const historyCache=new Map()
function showHistory(mod,trigger){
  const dialog=document.createElement('dialog')
  dialog.id='csp-history'
  dialog.setAttribute('aria-labelledby','csp-history-title csp-history-name')
  dialog.innerHTML=`<div class="bar"><strong id="csp-history-title">${t('historyTitle')}</strong><button id="csp-history-close">${t('close')} ×</button></div>
    <div class="source"><strong id="csp-history-name"></strong><span id="csp-history-installed"></span></div>
    <div class="columns empty"><div class="versions">
      <div id="csp-tags"></div><div id="csp-feedback" role="status"></div><button id="csp-more" hidden></button>
    </div><div id="csp-release" tabindex="0"></div></div>`
  popup.appendChild(dialog)
  el('history-name').textContent=mod.name
  el('history-installed').textContent=t('historyInstalled',mod.version)
  const notes=el('release'),tags=el('tags'),more=el('more'),message=el('feedback')
  const columns=notes.parentNode
  const seen=new Set()
  let page=1,selected=null
  function addRelease(item){
    if(seen.has(item.tag))return
    seen.add(item.tag)
    const tab=document.createElement('button')
    tab.appendChild(document.createElement('strong')).textContent=item.tag
    if(item.date)tab.appendChild(document.createElement('small')).textContent=
      new Date(item.date).toLocaleDateString(document.documentElement.lang,{day:'numeric',month:'short',year:'numeric'})
    if(item.tag.replace(/^v/,'')===mod.version){
      tab.className='installed'
      tab.title=t('historyInstalled',mod.version)
    }
    tab.onclick=()=>{
      if(selected)selected.removeAttribute('aria-current')
      selected=tab
      tab.setAttribute('aria-current','true')
      notes.textContent=''
      notes.setAttribute('aria-label',mod.name+' '+item.tag)
      const version=item.tag.replace(/^v/,'')
      if(item.title && ![item.tag,version,mod.name,mod.name+' '+version,mod.name+' '+item.tag].includes(item.title))
        notes.appendChild(document.createElement('h2')).textContent=item.title
      const body=notes.appendChild(document.createElement('div'))
      writeNotes(body,item.body)
      notes.scrollTop=0
    }
    tags.appendChild(tab)
    if(!selected)tab.click()
  }
  async function loadPage(){
    more.hidden=true
    message.textContent=t('historyLoading')
    const key=mod.repo+'#'+page
    let entry=historyCache.get(key)
    if(!entry || Date.now()-entry.time>300000){
      entry={time:Date.now(),result:core.releaseHistory(mod.repo,page)}
      if(historyCache.size>=24)historyCache.delete(historyCache.keys().next().value)
      historyCache.set(key,entry)
    }
    try{
      const result=await entry.result
      if(!dialog.open)return
      result.items.forEach(addRelease)
      page++
      message.textContent=''
      if(selected)columns.classList.remove('empty')
      else if(!result.hasMore)message.textContent=t('historyEmpty')
      more.textContent=t('historyMore')
      more.hidden=!result.hasMore
    }catch(error){
      historyCache.delete(key)
      if(!dialog.open)return
      message.textContent=t(error.rateLimited?'historyLimit':'historyError')
      more.textContent=t('historyRetry')
      more.hidden=false
    }
  }
  more.onclick=loadPage
  el('history-close').onclick=()=>dialog.close()
  dialog.onclose=()=>{
    dialog.remove()
    if(document.contains(trigger))trigger.focus()
    else el('close').focus()
  }
  dialog.showModal()
  loadPage()
}
function checkPublisher(mod){
  if(mod.repo==='astro-nomicon/castle-story-plus' && core.fingerprint(mod.publicKey)!=='f42f5fddf3e19b3985d178c2b41eb9ee23a6636e6375b764e4a220aabe1b354f')throw Error(t('blocked'))
}
function approve(mod){
  checkPublisher(mod)
  if(mod.kind!=='dll')return window.confirm(t('install',mod.name+' '+mod.version)+'\n'+mod.repo+'\n\n'+t('trust')+'\nSHA-256\n'+core.fingerprint(mod.publicKey))
  const dialog=document.createElement('dialog')
  dialog.id='csp-install'
  dialog.setAttribute('aria-labelledby','csp-question csp-name')
  dialog.setAttribute('aria-describedby','csp-source csp-permissions')
  dialog.innerHTML=`<div class="bar"><strong id="csp-question">${t('installTitle')}</strong><span>DLL</span></div>
    <div class="body">
      <strong id="csp-name"></strong><div id="csp-source"></div>
      <div id="csp-permissions">${t('dllTrust')}</div>
      <details><summary>${t('moreInfo')}</summary><div id="csp-files"></div>
      <strong>${t('keyHash')} (SHA-256)</strong><div id="csp-key"></div></details>
    </div>
    <div class="actions"><button id="csp-back">${t('dismiss')}</button><button class="gold">${t('installAction')}</button></div>`
  popup.appendChild(dialog)
  el('name').textContent=mod.name+' · '+mod.version
  el('source').textContent=mod.repo
  el('files').textContent=Object.keys(mod.targets).join('\n')
  el('key').textContent=core.fingerprint(mod.publicKey)
  return new Promise(resolve=>{
    dialog.onclose=()=>{
      dialog.remove()
      el('repo').focus()
      resolve(dialog.returnValue==='install')
    }
    el('back').onclick=()=>dialog.close()
    dialog.querySelector('.gold').onclick=()=>dialog.close('install')
    dialog.showModal()
    el('back').focus()
  })
}
function apply(m,next,clicked=false){
  // Only the explicit Update button authorizes a DLL update.
  checkPublisher(next)
  available()
  manager.install(next,m,clicked)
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
  if(!start)historyCache.clear()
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
    if(popup.hidden || !(await approve(mod))){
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
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!popup.hidden&&!popup.querySelector('dialog'))close()})
popup.onclick=e=>{if(e.target===popup)close()}
el('check').onclick=()=>scan(false)
play.addEventListener('click',e=>{if(busy || !popup.hidden){e.stopImmediatePropagation();if(busy)open.click()}else launching=true},true)
render()
scan(true)
