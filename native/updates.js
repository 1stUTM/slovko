const buildVersion='VERSION_NUMBER'
const releaseBase='https://raw.githubusercontent.com/1stUTM/slovko/main/downloads/'
const platform=window.SlovkoAndroid?'android':window.webkit?.messageHandlers?.versions?'ios':'windows'
function showVersion(v,manual){
  if(!/^\d+\.\d+\.\d+$/.test(v)){if(manual)toast('Не удалось проверить версию. Проверь интернет.');return}
  const a=v.split('.').map(Number),b=buildVersion.split('.').map(Number)
  const diff=a.findIndex((x,i)=>x!==b[i])
  if(diff<0||a[diff]<b[diff]){if(manual)toast('Установлена последняя версия · '+buildVersion);return}
  let el=document.querySelector('#upgrade')
  let url=platform==='ios'?'https://github.com/1stUTM/slovko/tree/main/native/ios':releaseBase+(platform==='android'?'Slovko.apk':'Slovko-Windows.zip')
  el.innerHTML='<b>Доступна версия '+v+'</b><p>'+(platform==='android'?'Установи APK поверх текущей версии.':platform==='ios'?'Для этой сборки нужна подпись в Xcode.':'Распакуй архив в новую папку и запусти Slovko.exe.')+'</p><a href="'+url+'">'+(platform==='ios'?'Проект Xcode':'Скачать обновление')+'</a><button onclick="this.parentNode.hidden=true">Позже</button>'
  el.hidden=false
}
async function checkUpdate(manual=true){
  if(manual)toast('Проверяю обновления…')
  if(platform==='ios'){window.webkit.messageHandlers.versions.postMessage(manual);return}
  const c=new AbortController(),t=setTimeout(()=>c.abort(),12000)
  try{const res=await fetch(releaseBase+'version.json?t='+Date.now(),{cache:'no-store',signal:c.signal});showVersion((await res.json()).version,manual)}
  catch{showVersion('',manual)}finally{clearTimeout(t)}
}
function transcript(id,v){
  let el=document.querySelector('#result')
  if(el)el.textContent=v?(same(v,all[id].sk)?'Совпало! ':'Распознано: ')+v:'Речь не распознана. Попробуй запись с самопроверкой.'
}
window.addEventListener('load',()=>setTimeout(()=>checkUpdate(false),2000))
window.addEventListener('pagehide',()=>silence())


