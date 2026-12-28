let installPrompt,registration,refreshRequested=false
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault()
  installPrompt=e
  document.querySelectorAll('.install').forEach(b=>b.hidden=false)
})
window.addEventListener('appinstalled',()=>{ installPrompt=null;document.querySelectorAll('.install').forEach(b=>b.hidden=true) })
async function installApp(){
  if(!installPrompt)return
  await installPrompt.prompt()
  installPrompt=null
  document.querySelectorAll('.install').forEach(b=>b.hidden=true)
}
function updateNotice(){
  if(!registration?.waiting || !navigator.serviceWorker.controller)return
  document.getElementById('upgrade').hidden=false
}
async function checkUpdate(manual=true){
  try{
    if(!registration)throw Error()
    if(manual)toast('Проверяю обновления…')
    await registration.update()
    if(registration.waiting)updateNotice()
    else if(manual)toast(registration.installing?'Скачиваю новую версию…':'Установлена последняя версия')
  }catch{if(manual)toast('Проверка недоступна. Проверь подключение к интернету.')}
}
function upgrade(){
  if(!registration?.waiting)return location.reload()
  refreshRequested=true
  registration.waiting.postMessage('activate')
}
if('serviceWorker' in navigator){
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refreshRequested)location.reload()})
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
    registration=reg
    updateNotice()
    function watch(){
      const w=reg.installing
      w?.addEventListener('statechange',()=>{if(w.state==='installed')setTimeout(updateNotice,100)})
    }
    watch()
    reg.addEventListener('updatefound',watch)
    let last=Date.now()
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden && Date.now()-last>60000){ last=Date.now();checkUpdate(false) }
    })
  }).catch(()=>{})
}
