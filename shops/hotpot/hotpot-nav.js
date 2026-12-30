/* HOTPOT 公開入口導覽：只列公開入口；管理看板、已佔位頁與本機路徑不放公開面，店內看板請用書籤或直接網址。 */
(function(){'use strict';
  var s=document.currentScript, base=(s&&s.getAttribute('data-base'))||'./';
  if(base.slice(-1)!=='/') base+='/';
  var items=[
    ['客人與機台',[['店家頁','store.html'],['LINE 點餐頁','index.html'],['顧客進度','progress.html'],['回報匯款','https://liff.line.me/待新建LIFF?go=payment_upload'],['Kiosk 點餐','kiosk.html']]]
  ];
  var path=location.pathname.split('/').pop()||'index.html';
  var nav=document.createElement('aside');nav.id='hotpot-nav';nav.setAttribute('aria-label','HOTPOT 公開入口選單');
  var h='<div class="pn-brand">HOTPOT</div><div class="pn-caption">公開入口</div>';
  items.forEach(function(group){h+='<div class="pn-group">'+group[0]+'</div>';group[1].forEach(function(it){var href=/^https?:\/\//i.test(it[1])?it[1]:base+it[1];var current=it[1].split('/').pop()===path?' pn-active':'';h+='<a class="'+current.trim()+'" href="'+href+'"'+'>'+it[0]+'</a>'})});
  h+='<div class="pn-bottom"><button class="pn-fs" type="button" data-pn-fs>⛶ 進入全螢幕</button></div>';nav.innerHTML=h;
  var toggle=document.createElement('button');toggle.id='hotpot-nav-toggle';toggle.type='button';toggle.setAttribute('aria-label','開啟入口選單');toggle.textContent='☰';
  var overlay=document.createElement('div');overlay.id='hotpot-nav-overlay';
  function fs(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
  function toggleFs(){try{if(fs()){var x=document.exitFullscreen||document.webkitExitFullscreen;if(x)x.call(document)}else{var r=document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;if(r){var p=r.call(document.documentElement,{navigationUI:'hide'});if(p&&p.catch)p.catch(function(){})}}}catch(e){}}
  function paint(){var b=nav.querySelector('[data-pn-fs]');if(b)b.textContent=fs()?'⤢ 離開全螢幕':'⛶ 進入全螢幕'}
  document.documentElement.classList.add('hotpot-shell');document.body.classList.add('hotpot-shell-body');
  document.body.insertBefore(nav,document.body.firstChild);document.body.appendChild(toggle);document.body.appendChild(overlay);
  toggle.addEventListener('click',function(){document.documentElement.classList.toggle('hotpot-nav-open')});overlay.addEventListener('click',function(){document.documentElement.classList.remove('hotpot-nav-open')});
  nav.addEventListener('click',function(e){if(e.target.closest('a'))document.documentElement.classList.remove('hotpot-nav-open');if(e.target.closest('[data-pn-fs]'))toggleFs()});
  var collapseTimer;
  function scheduleCollapse(){if(window.innerWidth>800){clearTimeout(collapseTimer);collapseTimer=setTimeout(function(){document.documentElement.classList.add('hotpot-nav-collapsed')},3000)}}
  nav.addEventListener('mouseenter',function(){clearTimeout(collapseTimer);document.documentElement.classList.remove('hotpot-nav-collapsed')});
  nav.addEventListener('mouseleave',scheduleCollapse);
  window.addEventListener('resize',scheduleCollapse);
  scheduleCollapse();
  ['fullscreenchange','webkitfullscreenchange'].forEach(function(e){document.addEventListener(e,paint)});paint();
})();
