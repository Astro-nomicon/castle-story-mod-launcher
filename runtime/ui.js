'use strict'
const fs=require('fs'), path=require('path'), core=require('./core')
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
popup.innerHTML='<div class="sheet"><header class="bar"><strong>Модификации</strong><button id="csp-close">Закрыть ×</button></header>'+
 '<form id="csp-add"><input id="csp-repo" placeholder="Ссылка на GitHub или автор/репозиторий" spellcheck="false" required><button class="gold">Добавить</button><button type="button" id="csp-example">Пример</button></form>'+
 '<div class="line"><label><input id="csp-auto" type="checkbox"> Обновлять при запуске</label><button id="csp-check">Проверить обновления</button></div>'+
 '<div id="csp-list"></div><div id="csp-status" role="status"></div></div>'
document.body.appendChild(popup)
const play=document.querySelector('button.play')
const open=document.createElement('button')
open.id='csp-open'
open.textContent='Моды'
play.parentNode.insertBefore(open,play)
play.classList.add('csp-play')
const card=document.querySelector('main .left-col')
card.innerHTML='<div id="csp-summary"><strong>MOD LAUNCHER <span id="csp-version"></span></strong><div id="csp-count"></div><div id="csp-note"></div></div>'
el('version').textContent='v'+launcher.version
const auto=el('auto')
auto.checked=localStorage.getItem('csp-auto')!=='off'
auto.onchange=()=>localStorage.setItem('csp-auto',auto.checked?'on':'off')
const status=msg=>{el('status').textContent=msg;el('note').textContent=msg}
function available(){
  if(require('child_process').execFileSync(path.join(process.env.SystemRoot,'System32','tasklist.exe'),['/FI','IMAGENAME eq Castle Story.exe','/FO','CSV','/NH'],{windowsHide:true}).toString().toLowerCase().includes('castle story.exe'))throw Error('Закройте игру перед изменением модов')
}
function button(parent,label,fn,cls){
  const b=document.createElement('button')
  b.textContent=label;b.className=cls||'';b.disabled=busy
  b.onclick=()=>run(fn)
  parent.appendChild(b)
}
function render(){
  const items=manager.list(),list=el('list')
  el('count').textContent='Включено модов • '+items.filter(x=>!x.disabled).length+' из '+items.length;list.innerHTML=''
  for(const m of [launcher].concat(items)){
    const row=document.createElement('div')
    row.className='mod'+(m.disabled?' off':'')
    const info=document.createElement('div')
    const title=document.createElement('strong'),sub=document.createElement('small')
    title.textContent=m.name+'  ·  '+m.version
    sub.textContent=(errors.get(m.id)||m.repo)+(m.disabled?'  •  отключён':'')
    info.appendChild(title);info.appendChild(sub);row.appendChild(info)
    const update=pending.get(m.id)
    if(update)button(row,'Обновить → '+update.version,()=>apply(m,update),'gold')
    if(m.id!=='launcher'){
      button(row,m.disabled?'Включить':'Отключить',()=>{available();manager.toggle(m);status('Изменения применены')})
      button(row,'Удалить',()=>{
        if(window.confirm('Убрать '+m.name+' из игры? Копия останется в CastleStoryMods/backups.')){
          available();manager.remove(m);pending.delete(m.id);errors.delete(m.id);status('Мод удалён. Резервная копия сохранена')
        }
      },'remove')
    }
    list.appendChild(row)
  }
  if(!items.length){
    const blank=document.createElement('p')
    blank.textContent='Моды ещё не добавлены. Вставьте ссылку на репозиторий или выберите «Пример».'
    list.appendChild(blank)
  }
  open.textContent='Моды'+(pending.size?' • '+pending.size:errors.size?' !':restart?' ↻':'')
  el('check').disabled=busy||checking
  el('add').querySelector('button').disabled=busy
}
function apply(m,next){
  available()
  manager.install(next,m)
  pending.delete(m.id)
  if(m.id==='launcher')restart=true
  status(restart?'Перезапустите лаунчер для применения обновления':m.name+' обновлён')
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
  errors.clear();status('Проверяем GitHub…');render()
  let updated=0
  try{
    for(const m of [launcher].concat(manager.list())){
      if(m.id==='launcher' && restart)continue
      try{
        pending.delete(m.id);const next=await core.latest(m.repo,m)
        if(!next)continue
        if(m.id!=='launcher' && !manager.list().some(x=>x.id===m.id && x.version===m.version && x.publicKey===m.publicKey))continue
        pending.set(m.id,next)
        if(start && auto.checked && !busy && popup.hidden && !launching){
          apply(m,next);updated++
        }
      }catch(e){errors.set(m.id,e.message)}
    }
    if(!busy)status(restart?'Лаунчер обновлён. Перезапустите его':errors.size?'Не удалось проверить или обновить часть пакетов. Можно играть офлайн.':pending.size?'Доступны обновления':updated?'Обновлено пакетов: '+updated:'Установлены последние версии')
  }finally{checking=false;render()}
}
el('add').onsubmit=e=>{
  e.preventDefault()
  run(async()=>{
    const repo=core.repoName(el('repo').value)
    if(manager.list().some(x=>x.repo===repo))throw Error('Мод уже добавлен')
    status('Получаем подписанный релиз…')
    const mod=await core.latest(repo)
    const key=core.fingerprint(mod.publicKey)
    if(!window.confirm('Установить '+mod.name+' '+mod.version+'?\n'+mod.repo+'\n\nМод содержит код Lua. Доверяйте только знакомым авторам. Сверьте SHA-256 ключа с автором:\n'+key)){
      status('Установка отменена');return
    }
    available();manager.install(mod);el('repo').value='';status('Мод установлен и включён')
  })
}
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

