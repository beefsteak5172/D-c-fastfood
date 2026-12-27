/* 全螢幕鎖：沒全螢幕不能操作；自己退出全螢幕就離開頁面 */
(function(){
if(/Line\//i.test(navigator.userAgent))return; /* LINE內不擋 */
var tag=document.currentScript,allow=!!(tag&&tag.getAttribute('data-unsupported')==='allow');
var lastFs=null,nav=false,root=document.documentElement,entered=false,busy=0,graceUntil=0,picking=false,box=null;
var isFs=function(){return !!document.fullscreenElement};
function cover(msg,btn){
  var fe=document.getElementById('fsEnter');
  if(fe&&btn){fe.hidden=false;var fb=document.getElementById('fsEnterBtn');
    if(fb&&!fb.__fsLock){fb.__fsLock=1;fb.onclick=function(){var r;try{r=root.requestFullscreen()}catch(e){uncover();return}if(r&&r.catch)r.catch(function(){uncover()})}}
    if(document.body)document.body.inert=false;return}
  if(fe)fe.hidden=true;
  uncover();
  box=document.createElement('div');box.id='fsLockBox';
  box.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#111;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:24px;text-align:center;font:20px sans-serif';
  var p=document.createElement('p');p.textContent=msg;box.appendChild(p);
  if(btn){var b=document.createElement('button');b.type='button';b.textContent=btn;
    b.style.cssText='font-size:22px;padding:18px 34px;border:0;border-radius:12px;background:#ffb300;color:#000';
    b.onclick=function(){var r;try{r=root.requestFullscreen()}catch(e){if(allow)uncover();else cover('進不了全螢幕，請改用電腦版 Chrome 或 Edge。');return}if(r&&r.catch)r.catch(function(){if(allow)uncover();else cover('進不了全螢幕，請改用電腦版 Chrome 或 Edge。')})};
    box.appendChild(b);}
  var st=document.createElement('style');st.textContent='@media print{#fsLockBox{display:none!important}}';box.appendChild(st);root.appendChild(box);if(document.body)document.body.inert=true;
}
function uncover(){entered=false;if(box){box.remove();box=null}var ke=document.getElementById('kioskEnter');if(ke)ke.hidden=true;var kx=document.getElementById('kioskExit');if(kx)kx.hidden=true;var fe=document.getElementById('fsEnter');if(fe)fe.hidden=true;var fx=document.getElementById('fsExit');if(fx)fx.hidden=true;if(document.body)document.body.inert=false}
function leave(){
  try{document.activeElement.blur()}catch(e){} /* 讓輸入中的欄位先存檔 */
  entered=false;cover('已離開全螢幕。','同意全螢幕並重新進入');
}
/* 系統視窗可能自己把全螢幕關掉：這種情況不關頁，只要求回全螢幕 */
function after(){busy--;graceUntil=Date.now()+1500}
['alert','confirm','prompt','print'].forEach(function(n){
  var f=window[n].bind(window);
  window[n]=function(){busy++;try{return f.apply(null,arguments)}finally{after()}};
});
if(window.showDirectoryPicker){var sd=window.showDirectoryPicker.bind(window);
  window.showDirectoryPicker=function(o){busy++;return sd(o).finally(after)};}
document.addEventListener('click',function(e){if(e.target&&e.target.type==='file')picking=true},true);
function picked(){if(picking){picking=false;graceUntil=Date.now()+1500}}
document.addEventListener('change',function(e){if(e.target.type==='file')picked()},true);
document.addEventListener('cancel',function(e){if(e.target.type==='file')picked()},true);
document.addEventListener('pointerdown',picked,true);
document.addEventListener('fullscreenchange',function(){
  if(isFs()){lastFs=document.fullscreenElement;uncover();entered=true;if(window.__showLovePop&&lastFs===root)window.__showLovePop();return}
  if(!entered||nav)return;
  var nested=lastFs&&lastFs!==root&&lastFs.nodeType===1;lastFs=null; /* 影片全螢幕關閉不算離開 */
  if(nested||busy>0||picking||Date.now()<graceUntil)cover('請回到全螢幕繼續操作。','回全螢幕');
  else leave();
});
/* 開新分頁、分享、站內換頁造成的退出：不關頁 */
document.addEventListener('click',function(e){
  var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;
  if(a.target==='_blank')graceUntil=Date.now()+1500;
  else if(a.origin===location.origin&&a.pathname!==location.pathname)nav=true;
},true);
window.addEventListener('pagehide',function(){nav=true});
window.addEventListener('pageshow',function(){nav=false;if(!isFs())start()});
var wo=window.open;window.open=function(){graceUntil=Date.now()+1500;return wo.apply(window,arguments)};
if(navigator.share){var sh=navigator.share.bind(navigator);navigator.share=function(d){busy++;return sh(d).finally(after)}}
function start(){
  if(isFs())return;
  if(root.requestFullscreen&&document.fullscreenEnabled)cover('本工具只能在全螢幕使用；退出全螢幕會關閉頁面。','進入全螢幕');
  else if(!allow)cover('這台裝置或瀏覽器不支援全螢幕，請改用電腦版 Chrome 或 Edge。');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
