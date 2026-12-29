'use strict'
// Columns are in languages order. Keep the v1 update package at three files.
const languages=['en','ru','fr','de','es']
const messages={
  history:["History","История","Historique","Verlauf","Historial"],
  historyTitle:["Release history","История обновлений","Historique des versions","Versionsverlauf","Historial de versiones"],
  historyInstalled:["Installed version: {0}","Установлена версия {0}","Version installée : {0}","Installierte Version: {0}","Versión instalada: {0}"],
  historyLoading:["Loading releases…","Загружаем историю…","Chargement des versions…","Versionen werden geladen…","Cargando versiones…"],
  historyMore:["Older versions","Ещё версии","Versions précédentes","Ältere Versionen","Versiones anteriores"],
  historyEmpty:["No stable releases yet.","Стабильных релизов пока нет.","Aucune version stable.","Keine stabilen Versionen verfügbar.","Aún no hay versiones estables."],
  historyMissing:["The author did not provide release notes.","Автор не добавил описание этой версии.","L’auteur n’a pas décrit cette version.","Keine Beschreibung für diese Version.","El autor no añadió una descripción para esta versión."],
  historyLimit:["GitHub request limit reached. Try again later.","Достигнут лимит запросов GitHub. Повторите позже.","Limite de requêtes GitHub atteinte. Réessayez plus tard.","GitHub-Anfragelimit erreicht. Versuche es später erneut.","Se alcanzó el límite de solicitudes de GitHub. Inténtalo más tarde."],
  historyError:["Could not load releases from GitHub.","Не удалось загрузить историю с GitHub.","Impossible de charger les versions depuis GitHub.","Versionen konnten nicht von GitHub geladen werden.","No se pudo cargar el historial de GitHub."],
  historyRetry:["Retry","Повторить","Réessayer","Erneut versuchen","Reintentar"],
  dllBuild:["DLL preparation failed. Check the game version and PowerShell.","Не удалось подготовить DLL. Проверьте версию игры и PowerShell.","Échec de préparation des DLL. Vérifiez le jeu et PowerShell.","DLL-Vorbereitung fehlgeschlagen. Spielversion und PowerShell prüfen.","Error al preparar DLL. Comprueba el juego y PowerShell."],
  dllConflict:["Incompatible or modified DLL","Несовместимая или изменённая DLL","DLL incompatible ou modifiée","Inkompatible oder geänderte DLL","DLL incompatible o modificada"],
  dllTrust:["During setup and play, this mod runs with your Windows permissions. Install it only if you trust the author.","При установке и во время игры мод работает с вашими правами Windows. Устанавливайте его, если доверяете автору.","À l’installation et en jeu, ce mod utilise vos droits Windows. Installez-le si vous faites confiance à son auteur.","Bei der Installation und im Spiel nutzt die Mod deine Windows-Rechte. Installiere sie nur, wenn du dem Autor vertraust.","Al instalarse y al jugar, el mod usa tus permisos de Windows. Instálalo solo si confías en el autor."],
  installTitle:["Install mod?","Установить мод?","Installer le mod ?","Mod installieren?","¿Instalar el mod?"],
  installAction:["Install","Установить","Installer","Installieren","Instalar"],
  dismiss:["Cancel","Отмена","Annuler","Abbrechen","Cancelar"],
  moreInfo:["Details","Подробнее","Détails","Details","Detalles"],
  keyHash:["Key fingerprint","Отпечаток ключа","Empreinte de la clé","Schlüsselfingerabdruck","Huella de la clave"],
  settings: ["Settings","Настройки","Paramètres","Einstellungen","Ajustes"],
  resolution: ["Resolution","Разрешение","Résolution","Auflösung","Resolución"],
  monitor: ["Monitor","Монитор","Écran","Monitor","Monitor"],
  fullscreen: ["Fullscreen","На весь экран","Plein écran","Vollbild","Pantalla completa"],
  play: ["Play","Играть","Jouer","Spielen","Jugar"],
  forum: ["Forum","Форум","Forum","Forum","Foro"],
  chat: ["Chat","Чат","Discussion","Chat","Chat"],
  wiki: ["Wiki","Вики","Wiki","Wiki","Wiki"],
  support: ["Support","Поддержка","Assistance","Hilfe","Ayuda"],
  rights: ["All rights reserved","Все права защищены","Tous droits réservés","Alle Rechte vorbehalten","Todos los derechos reservados"],
  manager: ["Mod manager","Менеджер модов","Gestion des mods","Mod-Manager","Gestor de mods"],
  mods: ["Mods","Моды","Mods","Mods","Mods"],
  heading: ["Modifications","Модификации","Mods","Modifikationen","Modificaciones"],
  close: ["Close","Закрыть","Fermer","Schließen","Cerrar"],
  repo: ["GitHub URL or owner/repository","Ссылка на GitHub или автор/репозиторий","Lien GitHub ou auteur/dépôt","GitHub-Link oder Autor/Repository","Enlace de GitHub o autor/repositorio"],
  add: ["Add","Добавить","Ajouter","Hinzufügen","Añadir"],
  example: ["Example","Пример","Exemple","Beispiel","Ejemplo"],
  auto: ["Update on startup","Обновлять при запуске","Mettre à jour au démarrage","Beim Start aktualisieren","Actualizar al iniciar"],
  check: ["Check for updates","Проверить обновления","Rechercher des mises à jour","Nach Updates suchen","Buscar actualizaciones"],
  game: ["Close the game before changing mods.","Закройте игру перед изменением модов.","Fermez le jeu avant de modifier les mods.","Schließe das Spiel vor Änderungen an Mods.","Cierra el juego antes de cambiar los mods."],
  count: ["Active mods","Включено модов","Mods actifs","Aktive Mods","Mods activos"],
  off: ["disabled","отключён","désactivé","deaktiviert","desactivado"],
  update: ["Update","Обновить","Mettre à jour","Aktualisieren","Actualizar"],
  enable: ["Enable","Включить","Activer","Aktivieren","Activar"],
  disable: ["Disable","Отключить","Désactiver","Deaktivieren","Desactivar"],
  changed: ["Changes applied","Изменения применены","Modifications appliquées","Änderungen übernommen","Cambios aplicados"],
  remove: ["Remove","Удалить","Supprimer","Entfernen","Eliminar"],
  confirmRemove: ["Remove {0}? A copy will remain in CastleStoryMods/backups.","Убрать {0} из игры? Копия останется в CastleStoryMods/backups.","Supprimer {0} ? Une copie restera dans CastleStoryMods/backups.","{0} entfernen? Eine Kopie bleibt in CastleStoryMods/backups.","¿Eliminar {0}? Se guardará una copia en CastleStoryMods/backups."],
  removed: ["Mod removed. Backup saved.","Мод удалён. Резервная копия сохранена.","Mod supprimé. Copie conservée.","Mod entfernt. Sicherung gespeichert.","Mod eliminado. Copia guardada."],
  empty: ["No mods yet. Paste a repository link or select “Example”.","Моды ещё не добавлены. Вставьте ссылку на репозиторий или выберите «Пример».","Aucun mod. Collez un lien vers un dépôt ou choisissez « Exemple ».","Noch keine Mods. Gib einen Repository-Link ein oder wähle „Beispiel“.","Aún no hay mods. Pega un enlace al repositorio o elige «Ejemplo»."],
  restart: ["Launcher updated. Restart it to apply changes.","Лаунчер обновлён. Перезапустите его.","Lanceur mis à jour. Redémarrez-le.","Launcher aktualisiert. Bitte neu starten.","Iniciador actualizado. Reinícialo."],
  updated: ["Updated {0}","Обновлено • {0}","Mise à jour de {0} terminée","{0} aktualisiert","Se actualizó {0}"],
  checking: ["Checking GitHub…","Проверяем GitHub…","Vérification sur GitHub…","GitHub wird geprüft…","Consultando GitHub…"],
  offline: ["Some checks or updates failed. You can play offline.","Часть обновлений проверить или установить не удалось. Можно играть офлайн.","Certaines mises à jour ont échoué. Vous pouvez jouer hors ligne.","Einige Updateprüfungen oder Updates sind fehlgeschlagen. Offline-Spiel ist möglich.","Fallaron algunas comprobaciones o actualizaciones. Puedes jugar sin conexión."],
  updates: ["Updates available","Доступны обновления","Mises à jour disponibles","Updates verfügbar","Actualizaciones disponibles"],
  total: ["Packages updated","Обновлено пакетов","Paquets mis à jour","Aktualisierte Pakete","Paquetes actualizados"],
  current: ["Everything is up to date","Установлены последние версии","Tout est à jour","Alles ist aktuell","Todo está actualizado"],
  exists: ["Mod already installed","Мод уже установлен","Mod déjà installé","Mod bereits installiert","Mod ya instalado"],
  fetch: ["Downloading signed release…","Загружаем подписанный релиз…","Téléchargement de la version signée…","Signierte Version wird geladen…","Descargando la versión firmada…"],
  install: ["Install {0}?","Установить {0}?","Installer {0} ?","{0} installieren?","¿Instalar {0}?"],
  trust: ["This mod runs Lua code. Only trust known authors. Verify the SHA-256 key fingerprint with the author.","Мод содержит код Lua. Доверяйте только знакомым авторам. Сверьте SHA-256 ключа с автором.","Ce mod exécute du code Lua. Choisissez un auteur de confiance et vérifiez avec lui l’empreinte SHA-256 de sa clé.","Dieser Mod führt Lua-Code aus. Vertraue nur bekannten Autoren. Prüfe den SHA-256-Fingerabdruck des Schlüssels mit dem Autor.","Este mod ejecuta código Lua. Confía solo en autores conocidos. Verifica con el autor la huella SHA-256 de la clave."],
  cancel: ["Installation cancelled","Установка отменена","Installation annulée","Installation abgebrochen","Instalación cancelada"],
  installed: ["Mod installed and enabled","Мод установлен и включён","Mod installé et activé","Mod installiert und aktiviert","Mod instalado y activado"],
  badRepo: ["Enter a GitHub URL or owner/repo","Укажите ссылку GitHub или owner/repo","Saisissez un lien GitHub ou auteur/dépôt","GitHub-Link oder Autor/Repository eingeben","Introduce un enlace de GitHub o autor/repositorio"],
  badVersion: ["Invalid version","Неверная версия","Version incorrecte","Ungültige Version","Versión no válida"],
  large: ["Package exceeds 8 MB","Пакет больше 8 МБ","Le paquet dépasse 8 Mo","Paket größer als 8 MB","El paquete supera los 8 MB"],
  key: ["Invalid key","Некорректный ключ","Clé incorrecte","Ungültiger Schlüssel","Clave no válida"],
  signature: ["Signature verification failed","Подпись не прошла проверку","Signature non valide","Signaturprüfung fehlgeschlagen","Firma no válida"],
  identity: ["Wrong repository or ID","Неверный репозиторий или ID","Dépôt ou ID incorrect","Falsches Repository oder falsche ID","Repositorio o ID incorrecto"],
  name: ["Invalid name","Некорректное название","Nom incorrect","Ungültiger Name","Nombre no válido"],
  many: ["Too many files","Слишком много файлов","Trop de fichiers","Zu viele Dateien","Demasiados archivos"],
  path: ["Invalid path","Недопустимый путь","Chemin incorrect","Ungültiger Pfad","Ruta no válida"],
  type: ["File type not allowed","Запрещённый тип файла","Type de fichier interdit","Dateityp nicht erlaubt","Tipo de archivo no permitido"],
  data: ["Invalid file data","Ошибка данных файла","Données incorrectes","Ungültige Dateidaten","Datos no válidos"],
  missing: ["Incomplete launcher","Неполный лаунчер","Lanceur incomplet","Launcher unvollständig","Iniciador incompleto"],
  lua: ["Missing meta.json or Lua","Нет meta.json или Lua","meta.json ou Lua manquant","meta.json oder Lua fehlt","Falta meta.json o Lua"],
  codename: ["ID differs from __CODENAME","ID отличается от __CODENAME","ID différent de __CODENAME","ID weicht von __CODENAME ab","El ID no coincide con __CODENAME"],
  notFound: ["Release or package.csp not found","Релиз или package.csp не найден","Version ou package.csp introuvable","Version oder package.csp nicht gefunden","No se encontró la versión o package.csp"],
  network: ["GitHub unavailable or download limit reached","GitHub недоступен или превышен лимит загрузки","GitHub indisponible ou limite atteinte","GitHub nicht erreichbar oder Downloadlimit erreicht","GitHub no disponible o límite de descarga alcanzado"],
  compat: ["No compatible package.csp","Нет совместимого package.csp","Aucun package.csp compatible","Kein kompatibles package.csp","No hay ningún package.csp compatible"],
  tag: ["Version does not match tag","Версия не совпадает с тегом","Version différente du tag","Version passt nicht zum Tag","La versión no coincide con la etiqueta"],
  blocked: ["Author or ID changed. Update blocked.","Автор или ID изменился. Обновление заблокировано","Auteur ou ID modifié. Mise à jour bloquée.","Autor oder ID geändert. Update blockiert.","Cambió el autor o el ID. Actualización bloqueada."],
  folder: ["Expected a folder without links","Ожидался каталог без ссылок","Dossier sans liens requis","Ordner ohne Verknüpfungen erwartet","Se esperaba una carpeta sin enlaces"],
  link: ["Link inside mod","Ссылка внутри мода","Lien dans le mod","Verknüpfung im Mod","Enlace dentro del mod"],
  conflict: ["ID conflict","Конфликт ID","Conflit d’ID","ID-Konflikt","Conflicto de ID"],
  unreadable: ["Folder unavailable","Папка недоступна","Dossier inaccessible","Ordner nicht verfügbar","Carpeta no disponible"],
  reload: ["List changed. Restart the launcher.","Список изменился. Перезапустите лаунчер","Liste modifiée. Redémarrez le lanceur.","Liste geändert. Launcher neu starten.","La lista cambió. Reinicia el iniciador."],
  edited: ["Local changes detected. Replacement cancelled.","Файлы изменены вручную. Автозамена отменена","Fichiers modifiés. Remplacement annulé.","Lokale Änderungen. Ersetzen abgebrochen.","Cambios locales. Sustitución cancelada."],
  id: ["Invalid ID","Неверный ID","ID non valide","Ungültige ID","ID no válido"],
  author: ["Version or author conflict","Конфликт версии или автора","Conflit de version ou d’auteur","Versions- oder Autorenkonflikt","Conflicto de versión o autor"],
  occupied: ["Folder in use. Files unchanged.","Папка уже занята. Чужие файлы не изменены","Dossier utilisé. Fichiers inchangés.","Ordner belegt. Dateien unverändert.","Carpeta ocupada. Archivos sin cambios."],
  unavailable: ["Unavailable","Недоступно","Indisponible","Nicht verfügbar","No disponible"],
  taken: ["Folder already in use","Папка уже занята","Dossier déjà utilisé","Ordner bereits belegt","Carpeta ya ocupada"]
}
let languageIndex=0
function setLanguage(locale){
  const base=String(locale||'').trim().toLowerCase().split(/[-_]/)[0]
  languageIndex=Math.max(0,languages.indexOf(base))
  return languages[languageIndex]
}
function t(key,value){
  const row=messages[key]
  return (row[languageIndex]||row[0]).replace('{0}',()=>value)
}

const fs=require('fs'), path=require('path'), crypto=require('crypto')
const join=path.join, limit=8*1024*1024
const read=p=>fs.readFileSync(p,'utf8')
function check(ok,msg){ if(!ok) throw Error(msg) }
function repoName(value){
  const repo=value.trim().replace(/^https:\/\/github\.com\//i,'').replace(/\/$/,'').replace(/\.git$/i,'')
  check(/^[A-Za-z0-9][A-Za-z0-9-]{0,38}\/[A-Za-z0-9_-][A-Za-z0-9._-]{0,99}$/.test(repo),t('badRepo'))
  return repo.toLowerCase()
}
function version(v){
  check(typeof v==='string' && /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})$/.test(v),t('badVersion'))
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
  check(Buffer.byteLength(raw)<=limit,t('large'))
  const box=JSON.parse(raw)
  check(typeof box.publicKey==='string' && /^-----BEGIN PUBLIC KEY-----\n[A-Za-z0-9+/=\n]+-----END PUBLIC KEY-----\n$/.test(box.publicKey) && box.publicKey.length<2048,t('key'))
  const verify=crypto.createVerify('RSA-SHA256')
  verify.update(box.payload,'utf8')
  check(verify.verify(box.publicKey,box.signature,'base64'),t('signature'))
  const m=JSON.parse(box.payload)
  version(m.version)
  check(repoName(m.repo)===repoName(repo) && validId(m.id) && (m.id==='launcher')===!!launcher,t('identity'))
  check(typeof m.name==='string' && m.name.length>0 && m.name.length<=70 && !/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(m.name),t('name'))
  check(!m.kind || (!launcher && m.kind==='dll'),t('type'))
  const names=Object.keys(m.files), seen=new Set()
  check(names.length<=500,t('many'))
  for(const name of names){
    const parts=name.split('/')
    check(name.length<140 && parts.length<=8 && parts.every(p=>/^[\w-][\w.-]*$/.test(p) && !p.endsWith('.') && !reserved.test(p)) && !seen.has(name.toLowerCase()),t('path')+' • '+name)
    seen.add(name.toLowerCase())
    check(launcher ? /^(core\.js|ui\.js|style\.css)$/.test(name) : m.kind==='dll' ? (dllName(name)||name==='LICENSE-Cecil.txt') : /\.(lua|json|png|jpg|obj|txt)$/i.test(name),t('type'))
    const data=m.files[name]
    check(typeof data==='string' && Buffer.from(data,'base64').toString('base64')===data,t('data'))
  }
  if(launcher) check(names.length===3,t('missing'))
  else if(m.kind==='dll'){
    for(const n of validateTargets(m)){
      check(m.targets[n]===null ? !!m.files[n] : !!m.files['Patch.dll'],t('missing'))
    }
  }
  else {
    check(m.files['meta.json'] && (m.files['clientside.lua'] || m.files['serverside.lua']),t('lua'))
    check(JSON.parse(Buffer.from(m.files['meta.json'],'base64').toString('utf8')).__CODENAME===m.id,t('codename'))
  }
  return Object.assign({},m,{repo:repoName(repo),publicKey:box.publicKey})
}
function download(url,max){
  return new Promise((resolve,reject)=>{
    const curl=join(process.env.SystemRoot,'System32','curl.exe')
    require('child_process').execFile(curl,['-q','--proto','=https','--proto-redir','=https','--fail','--silent','--show-error','--location','--max-redirs','4','--max-time','18','--connect-timeout','12','--retry','1','--retry-delay','1','--max-filesize',String(max),url],
      {windowsHide:true,maxBuffer:max,encoding:'buffer'},(err,data)=>{
        if(err) return reject(Object.assign(Error(/404/.test(err.message)?t('notFound'):t('network')),{rateLimited:/\b(403|429)\b/.test(err.message)}))
        resolve(data.toString('utf8'))
      })
  })
}
// Release notes are untrusted text for display only. Never use them for installation.
async function releaseHistory(repo,page=1,fetch){
  const r=repoName(repo),get=fetch||download,count=15,max=4*1024*1024
  check(Number.isSafeInteger(page) && page>0,t('data'))
  const raw=await get('https://api.github.com/repos/'+r+'/releases?per_page='+count+'&page='+page,max)
  check(typeof raw==='string' && Buffer.byteLength(raw)<=max,t('data'))
  let releases
  try{releases=JSON.parse(raw)}catch(e){throw Error(t('data'))}
  check(Array.isArray(releases) && releases.length<=count,t('data'))
  const text=value=>typeof value==='string'?value.replace(/\r\n?/g,'\n').replace(/[\x00-\x08\x0b-\x1f\u202a-\u202e\u2066-\u2069]/g,'').trim():''
  const items=[]
  for(const entry of releases){
    if(!entry || entry.draft || entry.prerelease)continue
    const tag=text(entry.tag_name)
    if(!tag)continue
    const date=text(entry.published_at)
    items.push({tag,title:text(entry.name),body:text(entry.body),date:isNaN(Date.parse(date))?'':date})
  }
  // An entire GitHub page can be prereleases. Count entries before filtering.
  return {items,hasMore:releases.length===count}
}
async function latest(repo,old,fetch){
  const r=repoName(repo),get=fetch||download
  if(!old)return decode(await get('https://github.com/'+r+'/releases/latest/download/package.csp',limit),r,false)
  let rel
  try{
    rel=JSON.parse(await get('https://api.github.com/repos/'+r+'/releases/latest',1024*1024))
  }catch(err){
    if(!err.rateLimited)throw err
    const m=decode(await get('https://github.com/'+r+'/releases/latest/download/package.csp',limit),r,old.id==='launcher')
    check(m.kind===old.kind && m.id===old.id && m.publicKey===old.publicKey,t('blocked'))
    return newer(m.version,old.version)?m:null
  }
  const v=String(rel.tag_name).replace(/^v/,'')
  version(v)
  if(old && !newer(v,old.version))return null
  check(rel.assets.some(a=>a.name==='package.csp' && a.size<=limit),t('compat'))
  const raw=await get('https://github.com/'+r+'/releases/download/'+rel.tag_name+'/package.csp',limit)
  const m=decode(raw,r,old && old.id==='launcher')
  check(m.version===v,t('tag'))
  if(old)check(m.kind===old.kind && m.id===old.id && m.publicKey===old.publicKey,t('blocked'))
  return m
}
function safeDir(p){
  if(!fs.existsSync(p))fs.mkdirSync(p)
  check(fs.lstatSync(p).isDirectory(),t('folder')+' • '+p)
  return p
}
function inventory(dir){
  const hashes={}
  function walk(p){
    for(const n of fs.readdirSync(p)){
      const f=join(p,n),s=fs.lstatSync(f)
      if(s.isDirectory())walk(f)
      else {
        check(s.isFile(),t('link'))
        if(f!==join(dir,'.csp.json'))hashes[path.relative(dir,f).split(path.sep).join('/')]=fingerprint(fs.readFileSync(f))
      }
    }
  }
  walk(dir)
  return hashes
}
// DLL packages contain compiled code. Only a confirmed install may run Patch.dll.
// Built assemblies and original bytes stay outside Managed, even when disabled.
function dllName(n){
  return /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,80}\.dll$/.test(n) && !reserved.test(n)
}
function validateTargets(m){
  const entries=m.targets
  check(m.id!=='launcher' && entries && typeof entries==='object',t('identity'))
  const names=Object.keys(entries)
  check(names.length>0 && names.length<=12 && new Set(names.map(x=>x.toLowerCase())).size===names.length,t('conflict'))
  for(const n of names){
    check(dllName(n) && !/^(?:Patch|Mono\.Cecil)\.dll$/i.test(n),t('path'))
    check(entries[n]===null || (typeof entries[n]==='string' && /^[a-f0-9]{64}$/.test(entries[n])),t('data'))
  }
  return names
}
function fileHash(file){
  if(!fs.existsSync(file))return null
  check(fs.lstatSync(file).isFile(),t('link'))
  return fingerprint(fs.readFileSync(file))
}
function runBuilder(stage,managed){
  const exe=join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe')
  const cmd=[
    "$ErrorActionPreference='Stop'",
    "$pkg=$env:CSP_STAGE",
    "if(Test-Path -LiteralPath ($pkg+'\\Mono.Cecil.dll')){Add-Type -LiteralPath ($pkg+'\\Mono.Cecil.dll')}",
    "Add-Type -LiteralPath ($pkg+'\\Patch.dll')",
    "[CspPatch]::Build(($pkg+'\\built'),$env:CSP_MANAGED)"
  ].join(';')
  require('child_process').execFileSync(exe,['-NoProfile','-NonInteractive','-WindowStyle','Hidden','-Command',cmd],
    {windowsHide:true,timeout:60000,env:Object.assign({},process.env,{CSP_STAGE:stage,CSP_MANAGED:managed})})
}
function store(game,app){
  const active=safeDir(join(safeDir(join(safeDir(join(game,'Info')),'Lua')),'Mods'))
  const home=safeDir(join(game,'CastleStoryMods'))
  const disabled=safeDir(join(home,'disabled')), archive=safeDir(join(home,'backups'))
  const dllHome=safeDir(join(home,'dll'))
  const managed=join(game,'Castle Story_Data','Managed')
  function verifyLive(m,restoring){
    check(fs.lstatSync(managed).isDirectory(),t('folder'))
    for(const n of validateTargets(m)){
      const expected=m.disabled?m.targets[n]:m.hashes['built/'+n]
      const hash=fileHash(join(managed,n))
      check(hash===expected || (restoring && hash===m.targets[n]),t('dllConflict')+' '+n)
    }
  }
  function prepare(m,stage,old){
    const names=validateTargets(m)
    check(!list().some(x=>x.kind==='dll' && x.id!==m.id && !x.disabled && Object.keys(x.targets).some(n=>names.some(k=>k.toLowerCase()===n.toLowerCase()))),t('dllConflict'))
    const built=safeDir(join(stage,'built')),original=safeDir(join(stage,'original'))
    if(old){
      checkOld(old);verifyLive(old)
      check(Object.keys(old.targets).length===names.length && names.every(n=>old.targets[n]===m.targets[n]),t('dllConflict'))
    }
    for(const n of names){
      const base=old?join(location(old),'original',n):join(managed,n)
      check(fileHash(base)===m.targets[n],t('dllConflict')+' '+n)
      if(m.targets[n]!==null)fs.writeFileSync(join(original,n),fs.readFileSync(base))
      const source=m.targets[n]===null?join(stage,n):base
      fs.writeFileSync(join(built,n),fs.readFileSync(source))
    }
    if(m.files['Patch.dll']){
      try{runBuilder(stage,managed)}catch(err){console.error(err);throw Error(t('dllBuild'))}
    }
    for(const n of names){
      const bytes=fs.readFileSync(join(built,n))
      check(bytes.length>=512 && bytes[0]===77 && bytes[1]===90 && fileHash(join(original,n))===m.targets[n],t('data'))
    }
  }
  // Roll back changes in reverse order if any rename or metadata commit fails.
  function swap(m,from,enable,commit){
    verifyLive(m,!enable)
    const temp=fs.mkdtempSync(join(home,'swap-')),undo=[]
    try{
      for(const n of validateTargets(m)){
        const dest=join(managed,n),saved=join(temp,n)
        const src=join(from,enable?'built':'original',n)
        const next=join(temp,'new-'+n)
        const write=enable || m.targets[n]!==null
        if(write)fs.writeFileSync(next,fs.readFileSync(src),{flag:'wx'})
        if(fs.existsSync(dest)){
          fs.renameSync(dest,saved)
          undo.push(()=>fs.renameSync(saved,dest))
        }
        if(write){
          fs.renameSync(next,dest)
          undo.push(()=>fs.renameSync(dest,next))
        }
      }
      commit()
    }catch(e){
      for(const action of undo.reverse())action()
      throw e
    }
    // Original files are already preserved in the mod record or its backup.
    try{for(const n of fs.readdirSync(temp))fs.unlinkSync(join(temp,n));fs.rmdirSync(temp)}catch(e){console.warn(e)}
  }
  function switchDll(m){
    const dir=checkOld(m)
    swap(m,dir,m.disabled,()=>{
      const tmp=join(home,'meta-'+crypto.randomBytes(8).toString('hex'))
      fs.writeFileSync(tmp,JSON.stringify(Object.assign({},m,{disabled:!m.disabled})),{flag:'wx'})
      fs.renameSync(tmp,join(dir,'.csp.json'))
    })
  }
  function remove(m){
    if(m.kind!=='dll'||m.disabled)return backup(m)
    const dir=checkOld(m)
    swap(m,dir,false,()=>backup(m))
  }
  const location=m=>m.kind==='dll'?join(dllHome,m.id):m.id==='launcher'?join(app,'runtime'):join(m.disabled?disabled:active,m.id)
  function list(){
    const items=[]
    for(const base of [active,disabled,dllHome]){
      for(const id of fs.readdirSync(base)){
        const folder=join(base,id),marker=join(folder,'.csp.json')
        if(!fs.lstatSync(folder).isDirectory() || !fs.existsSync(marker))continue
        const m=JSON.parse(read(marker))
        check(validId(id) && id!=='launcher' && id===m.id && !items.some(x=>x.id===id),t('conflict')+' • '+id)
        check((base===dllHome)===(m.kind==='dll'),t('identity'))
        items.push(Object.assign({},m,{disabled:base===dllHome?!!m.disabled:base===disabled}))
      }
    }
    return items
  }
  function checkOld(m){
    const dir=location(m)
    check(fs.lstatSync(dir).isDirectory(),t('unreadable'))
    const current=JSON.parse(read(join(dir,'.csp.json')))
    check(!!current.disabled===(m.kind==='dll' && !!m.disabled) && current.version===m.version && current.repo===m.repo && current.publicKey===m.publicKey,t('reload'))
    const files=inventory(dir)
    check(Object.keys(files).length===Object.keys(current.hashes).length && Object.keys(files).every(k=>files[k]===current.hashes[k]),t('edited'))
    return dir
  }
  function backup(m){
    const src=checkOld(m)
    const dst=join(archive,m.id+'-'+m.version+'-'+crypto.randomBytes(6).toString('hex'))
    fs.renameSync(src,dst)
    return dst
  }
  function install(m,old,approved){
    if(m.kind==='dll')check(approved===true,t('dllTrust'))
    check(validId(m.id),t('id'))
    if(old)check(old.kind===m.kind && old.id===m.id && repoName(old.repo)===m.repo && old.publicKey===m.publicKey && newer(m.version,old.version),t('author'))
    else check(m.id!=='launcher' && !fs.existsSync(join(disabled,m.id)) && !list().some(x=>x.repo===m.repo || x.id===m.id),t('exists'))
    const dest=location(old||m)
    check(old || !fs.existsSync(dest),t('occupied'))
    const stage=fs.mkdtempSync(join(home,'stage-'))
    for(const n of Object.keys(m.files)){
      let dir=stage
      for(const part of n.split('/').slice(0,-1))dir=safeDir(join(dir,part))
      fs.writeFileSync(join(stage,n),Buffer.from(m.files[n],'base64'),{flag:'wx'})
    }
    if(m.kind==='dll')prepare(m,stage,old)
    const meta={id:m.id,name:m.name,version:m.version,repo:m.repo,publicKey:m.publicKey,hashes:inventory(stage)}
    if(m.kind==='dll')Object.assign(meta,{kind:'dll',targets:m.targets,disabled:!!(old&&old.disabled)})
    fs.writeFileSync(join(stage,'.csp.json'),JSON.stringify(meta))
    function commit(){
      const previous=old && backup(old)
      try{fs.renameSync(stage,dest)}
      catch(e){if(previous)fs.renameSync(previous,dest);throw e}
    }
    if(m.kind==='dll' && !meta.disabled)swap(old||Object.assign({},meta,{disabled:true}),stage,true,commit)
    else commit()
  }
  function toggle(m){
    if(m.kind==='dll')return switchDll(m)
    check(m.id!=='launcher',t('unavailable'))
    const other=location({id:m.id,disabled:!m.disabled})
    check(!fs.existsSync(other),t('taken'))
    fs.renameSync(checkOld(m),other)
  }
  return {list,install,toggle,remove}
}
module.exports={setLanguage,t,languages,messages,store,latest,releaseHistory,repoName,decode,fingerprint,newer,inventory}
