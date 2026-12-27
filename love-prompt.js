(function(){
  var TEXT='這份工具免費送給你，不收費，也不收捐款。若它幫你少一點辛苦、讓小店多站穩一步，請把這份溫暖延續下去：在能力範圍內，捐一點給真正需要的人，或你信任的慈善單位；也可以請身邊的人吃一頓熱飯、幫一把。善款不是給我們。愛心不用很大，傳下去，就是點燃生命之火。';
  var shown=false;
  function show(){
    if(shown||document.getElementById('abei-love-prompt'))return;
    shown=true;
    var box=document.createElement('div');
    box.id='abei-love-prompt';
    box.setAttribute('role','dialog');
    box.setAttribute('aria-label','把愛心延續下去');
    box.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;max-width:620px;margin:auto;background:#fff8f0;color:#3b2416;border:2px solid #e84e1b;border-radius:18px;box-shadow:0 12px 36px rgba(0,0,0,.28);padding:16px 18px;font:16px/1.75 "Microsoft JhengHei","PingFang TC",sans-serif';
    box.innerHTML='<div style="font-size:20px;font-weight:900;color:#c2410c;margin-bottom:6px">❤ 把愛心延續下去</div><div>'+TEXT+'</div><button type="button" id="abei-love-close" style="margin-top:12px;width:100%;border:0;border-radius:12px;padding:12px;background:#e84e1b;color:#fff;font:inherit;font-weight:800;cursor:pointer">知道了，謝謝這份心意</button>';
    document.body.appendChild(box);
    document.getElementById('abei-love-close').onclick=function(){box.remove();};
    setTimeout(function(){if(box.parentNode)box.remove();},20000);
  }
  document.addEventListener('click',function(e){
    var el=e.target.closest&&e.target.closest('a,button');
    if(!el)return;
    var label=(el.textContent||'')+' '+(el.getAttribute('href')||'')+' '+(el.getAttribute('download')||'');
    if(el.hasAttribute('download')||/下載|匯出|備份檔|開啟.*(點餐|記帳|損益|工具)|使用.*工具|profit\.html|shop-cost\.html|risk\.html/.test(label)){
      setTimeout(show,350);
    }
  },true);
  if(/(profit|shop-cost|risk)\.html/.test(location.pathname)){
    try{
      if(!sessionStorage.getItem('abei-love-tool-open')){
        sessionStorage.setItem('abei-love-tool-open','1');
        setTimeout(show,900);
      }
    }catch(e){setTimeout(show,900);}
  }
})();
