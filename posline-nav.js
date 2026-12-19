/* POSLINE 共用檔案入口：店內頁面與本機 POS 使用 */
(function(){'use strict';
  var s=document.currentScript, base=(s&&s.getAttribute('data-base'))||'./';
  if(base.slice(-1)!=='/') base+='/';
  var items=[
    ['日常操作',[['總看板','control_board.html'],['廚房看板','kitchen_board.html'],['訂單工具','tool_orders.html'],['匯款審核','payment_board.html']]],
    ['檔案入口',[['全掌握中心','hub.html'],['檔案總表','file_index.html']]],
    ['客人與機台',[['店家頁','store.html'],['LINE 點餐頁','index.html'],['顧客進度','https://liff.line.me/2013284427-V8m0euLN?go=progress'],['回報匯款','https://liff.line.me/2013284427-V8m0euLN?go=payment_upload'],['Kiosk 點餐','kiosk.html']]],
    ['本機與說明',[['POS 本機','../POS_店內使用/1.html'],['README','../README.txt']]]
  ];
  var path=location.pathname.split('/').pop()||'index.html';
  var nav=document.createElement('aside');nav.id='posline-nav';nav.setAttribute('aria-label','POSLINE 檔案選單');
  var h='<div class="pn-brand">POSLINE</div><div class="pn-caption">檔案集中入口</div>';
  items.forEach(function(group){h+='<div class="pn-group">'+group[0]+'</div>';group[1].forEach(function(it){var href=/^https?:\/\//i.test(it[1])?it[1]:base+it[1];var target=it[1]==='../README.txt'?' target="_blank"':'';var current=it[1].split('/').pop()===path?' pn-active':'';h+='<a class="'+current.trim()+'" href="'+href+'"'+target+'>'+it[0]+'</a>'})});
  h+='<div class="pn-bottom"><button class="pn-fs" type="button" data-pn-fs>⛶ 進入全螢幕</button></div>';nav.innerHTML=h;
  var toggle=document.createElement('button');toggle.id='posline-nav-toggle';toggle.type='button';toggle.setAttribute('aria-label','開啟檔案選單');toggle.textContent='☰';
  var overlay=document.createElement('div');overlay.id='posline-nav-overlay';
  function fs(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
  function toggleFs(){try{if(fs()){var x=document.exitFullscreen||document.webkitExitFullscreen;if(x)x.call(document)}else{var r=document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;if(r){var p=r.call(document.documentElement,{navigationUI:'hide'});if(p&&p.catch)p.catch(function(){})}}}catch(e){}}
  function paint(){var b=nav.querySelector('[data-pn-fs]');if(b)b.textContent=fs()?'⤢ 離開全螢幕':'⛶ 進入全螢幕'}
  document.documentElement.classList.add('posline-shell');document.body.classList.add('posline-shell-body');
  document.body.insertBefore(nav,document.body.firstChild);document.body.appendChild(toggle);document.body.appendChild(overlay);
  toggle.addEventListener('click',function(){document.documentElement.classList.toggle('posline-nav-open')});overlay.addEventListener('click',function(){document.documentElement.classList.remove('posline-nav-open')});
  nav.addEventListener('click',function(e){if(e.target.closest('a'))document.documentElement.classList.remove('posline-nav-open');if(e.target.closest('[data-pn-fs]'))toggleFs()});
  var collapseTimer;
  function scheduleCollapse(){if(window.innerWidth>800){clearTimeout(collapseTimer);collapseTimer=setTimeout(function(){document.documentElement.classList.add('posline-nav-collapsed')},3000)}}
  nav.addEventListener('mouseenter',function(){clearTimeout(collapseTimer);document.documentElement.classList.remove('posline-nav-collapsed')});
  nav.addEventListener('mouseleave',scheduleCollapse);
  window.addEventListener('resize',scheduleCollapse);
  scheduleCollapse();
  ['fullscreenchange','webkitfullscreenchange'].forEach(function(e){document.addEventListener(e,paint)});paint();
})();
