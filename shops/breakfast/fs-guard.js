// 全螢幕：點按鈕才進，不鎖捲動（手機菜單可滑）
function goFS(){let e=document.documentElement;if(e.requestFullscreen)e.requestFullscreen().catch(()=>{})}
document.addEventListener('contextmenu',e=>{if(!/INPUT|TEXTAREA/.test(e.target.tagName))e.preventDefault()});
/* unify-fix: tablet coarse-pointer allowed via PATCH guard */
