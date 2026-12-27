
var CLAIM_CODES={"stock": "K01", "expiry": "K02", "prep": "K03", "temp": "K04", "clean": "K05", "allergen": "K06", "shift": "K07", "waste": "K08", "order": "K09", "open": "K10", "close": "K11", "equip": "K12", "supplier": "K13", "taste": "K14", "complaint": "K15", "misc": "K16", "bucket": "K17", "leftover": "K18", "production": "K19", "sales": "K20", "receive": "K21", "oil": "K22", "license": "K23", "repair": "K24", "haccp": "K25", "utility": "K26", "peak": "K27"};
window.ABEI_TRIAL=false;
(function(){var code=CLAIM_CODES[window.MOD_ID];if(!code)return;
 var qs=new URLSearchParams(location.search),t=qs.get('t')||'';
 if(t){try{localStorage.setItem('abei-claim-token-'+code,t)}catch(e){}}
 var tok='';try{tok=localStorage.getItem('abei-claim-token-'+code)||''}catch(e){}
 if(qs.get('trial')==='1'&&!tok){
   // 體驗版：每個工具每天只能體驗 2 次（同一次開啟重新整理不重複扣）
   var day=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Taipei'});
   var key='abei-trial-'+code+'-'+day,used=0;
   try{used=parseInt(localStorage.getItem(key)||'0',10)||0}catch(e){}
   var sess='abei-trial-session-'+code;
   var counted=false;try{counted=sessionStorage.getItem(sess)===day}catch(e){}
   if(!counted){
     if(used>=2){alert('這個工具今天已體驗 2 次，次數用完。請明天再體驗，或正式領用。');location.replace('kitchen-tools.html');return}
     used++;try{localStorage.setItem(key,String(used));sessionStorage.setItem(sess,day)}catch(e){}
   }
   window.ABEI_TRIAL=true;window.ABEI_TRIAL_USED=used;
   document.addEventListener('DOMContentLoaded',function(){var b=document.createElement('div');b.style.cssText='background:#fee2e2;border:2px solid #b91c1c;border-radius:12px;padding:12px 16px;margin:12px;font-weight:700';b.textContent='體驗版：今天第 '+used+'／2 次體驗（每個工具每天限 2 次）。體驗資料與正式版分開，正式使用請領用。';document.body.insertBefore(b,document.body.firstChild);});
   return;
 }
 if(!tok){location.replace('claim.html?tool='+code);return}
 fetch('https://abei-claim-proxy.tobehonesttw.workers.dev/',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'check',toolCode:code,claimToken:tok})})
 .then(function(r){return r.json()}).then(function(d){if(!(d&&d.ok&&d.allowed))location.replace('claim.html?tool='+code)})
 .catch(function(){/*連不上不擋已領用者操作*/});
})();
var MODS=[
{id:'stock',n:'📦 庫存盤點',d:'品名、數量、安全庫存，低於安全量自動標紅。',f:[['品名','text'],['分類','text'],['數量','number'],['單位','text'],['安全庫存','number'],['位置','text'],['備註','text']]},
{id:'expiry',n:'⏳ 保存期限',d:'進貨日、到期日，3天內到期標紅提醒先用。',f:[['品名','text'],['數量','number'],['單位','text'],['進貨日','date'],['到期日','date'],['存放位置','text'],['處理','select:未處理,已用完,已丟棄,已捐出']]},
{id:'prep',n:'🔪 備料清單',d:'今天要備什麼、備多少、誰負責、完成打勾。',f:[['日期','date'],['品項','text'],['數量','number'],['單位','text'],['負責人','text'],['狀態','select:待備,備料中,完成'],['備註','text']]},
{id:'temp',n:'🌡️ 溫度紀錄',d:'冷藏、冷凍、熱食中心溫度逐次記錄。',f:[['日期時間','datetime-local'],['設備/品項','text'],['溫度°C','number'],['標準','text'],['記錄人','text'],['異常處理','text']]},
{id:'clean',n:'🧽 清潔排程',d:'每日、每週、每月清潔項目與負責人。',f:[['項目','text'],['頻率','select:每日,每週,每月,每季'],['負責人','text'],['上次完成','date'],['下次日期','date'],['狀態','select:待做,完成']]},
{id:'allergen',n:'🏷️ 過敏原標籤',d:'菜名含哪些過敏原，列印貼在菜單或包裝。',f:[['菜名','text'],['過敏原','text'],['辣度','select:不辣,小辣,中辣,大辣'],['素食','select:葷,蛋奶素,全素,五辛素'],['備註','text']]},
{id:'shift',n:'👥 員工班表',d:'日期、班別、人員、工時記錄。',f:[['日期','date'],['班別','select:早班,中班,晚班,全天,休假'],['人員','text'],['上班','time'],['下班','time'],['備註','text']]},
{id:'waste',n:'🗑️ 耗損紀錄',d:'丟掉什麼、多少、原因，月底看哪裡浪費最多。',f:[['日期','date'],['品項','text'],['數量','number'],['單位','text'],['原因','select:過期,變質,備太多,做壞,客人退回,其他'],['金額','number'],['備註','text']]},
{id:'order',n:'🛒 叫貨清單',d:'要叫什麼、跟誰叫、叫了沒、到貨沒。',f:[['品項','text'],['數量','number'],['單位','text'],['供應商','text'],['叫貨日','date'],['狀態','select:待叫,已叫,已到貨'],['金額','number']]},
{id:'open',n:'🌅 開店檢查',d:'開店前逐項檢查打勾。',f:[['日期','date'],['檢查項目','text'],['結果','select:未檢查,正常,異常,已處理'],['檢查人','text'],['狀態','select:未完成,已完成']]},
{id:'close',n:'🌙 收店檢查',d:'收店關火、關電、冷藏、門窗逐項確認。',f:[['日期','date'],['檢查項目','text'],['結果','select:未檢查,正常,異常,已處理'],['檢查人','text'],['狀態','select:未完成,已完成']]},
{id:'equip',n:'🔧 設備保養',d:'冰箱、爐具、抽油煙機保養與維修紀錄。',f:[['設備','text'],['保養/維修','text'],['日期','date'],['下次日期','date'],['費用','number'],['廠商','text'],['備註','text']]},
{id:'supplier',n:'🚚 供應商',d:'廠商、聯絡人、電話、叫貨品項與付款方式。',f:[['廠商','text'],['聯絡人','text'],['電話','tel'],['品項','text'],['付款方式','select:現金,月結,匯款,其他'],['備註','text']]},
{id:'taste',n:'👅 試味紀錄',d:'新菜試味、調整方向、定版確認。',f:[['日期','date'],['菜名','text'],['試味人','text'],['意見','text'],['調整','text'],['結果','select:再調整,定版,淘汰']]},
{id:'complaint',n:'💬 客訴紀錄',d:'客人反應、處理方式、改善追蹤。',f:[['日期','date'],['內容','text'],['處理','text'],['負責人','text'],['狀態','select:待處理,處理中,已完成']]},
{id:'misc',n:'📌 雜項紀錄',d:'雜七雜八都記這裡，可設提醒日期，未完成紅色標示。',f:[['日期','date'],['事項','text'],['提醒日期','date'],['負責人','text'],['狀態','select:未完成,進行中,已完成'],['備註','text']]},
{id:'bucket',n:'🌟 願望清單',d:'Bucket List：想做的菜、想學的技術、想去的地方，一項一項打勾完成。',f:[['想做的事','text'],['分類','select:想做的菜,想學的技術,想買的設備,想去的地方,人生目標,其他'],['目標日期','date'],['狀態','select:想做,進行中,已完成'],['備註','text']]},
{id:'leftover',n:'🍱 剩食紀錄',d:'剩多少、怎麼處理、惜食不浪費。',f:[['日期','date'],['品項','text'],['數量','number'],['單位','text'],['處理','select:員工餐,捐出,冷藏再用,丟棄'],['備註','text']]},
{id:'production',n:'🍲 生產存放',d:'煮好放哪裡、多重、幾點煮好、保存方式與期限。',f:[['日期','date'],['品名','text'],['重量/數量','number'],['單位','text'],['存放位置','text'],['煮好時間','time'],['保存方式','select:冷藏,冷凍,常溫,保溫'],['到期日','date'],['負責人','text'],['狀態','select:存放中,已用完,已丟棄']]},
{id:'sales',n:'💰 銷售剩餘',d:'營業準備多少、賣多少、剩多少、營收多少，自動算售出率。',f:[['日期','date'],['品名','text'],['準備量','number'],['賣出量','number'],['剩餘量','number'],['單位','text'],['單價','number'],['營收','number'],['備註','text']]},
{id:'receive',n:'📥 進貨驗收',d:'進貨溫度、外觀、數量、效期逐項驗收，不合格退貨。',f:[['日期','date'],['品名','text'],['供應商','text'],['數量','number'],['溫度°C','number'],['效期','date'],['驗收','select:合格,不合格退貨,部分合格'],['驗收人','text']]},
{id:'oil',n:'🛢️ 油品更換',d:'炸油使用次數、酸價、更換日期，油不好立刻換。',f:[['日期','date'],['設備','text'],['使用次數','number'],['酸價','number'],['狀態','select:可用,需過濾,需更換,已更換'],['負責人','text']]},
{id:'license',n:'🪪 證照到期',d:'健康檢查、衛生講習、營業登記、保險、滅火器到期提醒。',f:[['項目','text'],['人員/單位','text'],['到期日','date'],['狀態','select:有效,待辦理,已更新'],['備註','text']]},
{id:'repair',n:'🛠️ 故障報修',d:'設備故障、報修廠商、維修進度與費用。',f:[['日期','date'],['設備','text'],['故障情形','text'],['廠商','text'],['狀態','select:待報修,維修中,已修好'],['費用','number']]},
{id:'haccp',n:'🛡️ 食安自檢',d:'HACCP關鍵控制點：進貨、儲存、烹調、冷卻、復熱逐項檢查。',f:[['日期','date'],['控制點','select:進貨,儲存,烹調中心溫度,冷卻,復熱,供餐保溫,人員衛生'],['檢查結果','select:合格,不合格,已矯正'],['檢查人','text'],['矯正措施','text']]},
{id:'utility',n:'💡 水電瓦斯',d:'每月水電瓦斯用量與金額，異常暴增早發現。',f:[['月份','text'],['項目','select:水,電,瓦斯'],['用量','number'],['金額','number'],['備註','text']]},
{id:'peak',n:'📈 客流尖峰',d:'時段客數與營收，排班備料參考。',f:[['日期','date'],['時段','text'],['客數','number'],['營收','number'],['備註','text']]}];
var cur=MODS.filter(function(m){return m.id===window.MOD_ID})[0]||MODS[0],KEY=window.ABEI_TRIAL?'abei-kitchen-tools-trial-v1':'abei-kitchen-tools-v1';
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return{}}}
function save(d){localStorage.setItem(KEY,JSON.stringify(d))}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function today(){return new Date().toISOString().slice(0,10)}
function renderDash(){
 var d=load(),td=today(),rem=[],total=0;MODS.forEach(function(m){total+=(d[m.id]||[]).length});
 (d.expiry||[]).forEach(function(r){if(r[6]!=='未處理'||!r[4])return;var dd=Math.round((new Date(r[4])-new Date(td))/864e5);if(dd<0)rem.push('🔴 已過期：'+r[0]+'（'+r[4]+'）');else if(dd<=3)rem.push('🟠 '+dd+'天內到期：'+r[0])});
 (d.production||[]).forEach(function(r){if(r[9]==='存放中'&&r[7]&&r[7]<=td)rem.push('🍲 生產存放到期：'+r[1]+' 在 '+r[4]+'（'+r[7]+'）')});
 (d.stock||[]).forEach(function(r){if(Number(r[4])&&Number(r[2])<Number(r[4]))rem.push('🛒 安全庫存警示，要訂貨：'+r[0]+' 只剩 '+r[2]+r[3]+'／安全 '+r[4]+r[3])});
 (d.order||[]).forEach(function(r){if(r[5]==='待叫')rem.push('🛒 還沒叫貨：'+r[0]);if(r[5]==='已叫')rem.push('🚚 已叫未到貨：'+r[0])});
 (d.sales||[]).forEach(function(r){if(r[0]===td&&Number(r[4])>0)rem.push('💰 今日剩餘：'+r[1]+' 剩 '+r[4]+r[5]+'（賣 '+r[3]+'）')});
 (d.clean||[]).forEach(function(r){if(r[4]&&r[4]<=td&&r[5]!=='完成')rem.push('🧽 清潔到期：'+r[0])});
 (d.equip||[]).forEach(function(r){if(r[3]&&r[3]<=td)rem.push('🔧 保養到期：'+r[0])});
 (d.license||[]).forEach(function(r){if(r[3]!=='已更新'&&r[2]&&r[2]<=td)rem.push('🪪 證照到期：'+r[0]+'（'+r[2]+'）')});
 (d.oil||[]).forEach(function(r){if(r[4]==='需更換')rem.push('🛢️ 油品需更換：'+r[1])});
 (d.repair||[]).forEach(function(r){if(r[4]!=='已修好')rem.push('🛠️ 故障未修好：'+r[1]+' '+r[2])});
 (d.prep||[]).forEach(function(r){if(r[0]===td&&r[5]!=='完成')rem.push('🔪 今日備料未完成：'+r[1])});
 (d.open||[]).forEach(function(r){if(r[0]===td&&r[4]!=='已完成')rem.push('🌅 開店未完成：'+r[1])});
 (d.close||[]).forEach(function(r){if(r[0]===td&&r[4]!=='已完成')rem.push('🌙 關店未完成：'+r[1])});
 (d.misc||[]).forEach(function(r){if(r[4]!=='已完成'&&r[2]&&r[2]<=td)rem.push('📌 雜項未完成：'+r[1])});
 var wasteAmt=0;(d.waste||[]).forEach(function(r){wasteAmt+=Number(r[5])||0});
 var salesAmt=0;(d.sales||[]).forEach(function(r){salesAmt+=Number(r[7])||0});
 var bd=(d.bucket||[]).filter(function(r){return r[3]==='已完成'}).length,ba=(d.bucket||[]).length;
 document.getElementById('dash').innerHTML='<h2>📊 累計統計與串聯提醒</h2><span class="stat">全部紀錄 '+total+' 筆</span><span class="stat">銷售營收累計 $'+Math.round(salesAmt)+'</span><span class="stat">耗損累計 $'+Math.round(wasteAmt)+'</span><span class="stat">🌟 願望完成 '+bd+'／'+ba+'</span>'
 +(rem.length?'<div class="warn" style="padding:12px;border-radius:12px;margin-top:10px">'+rem.map(esc).join('<br>')+'</div>':'<p class="small">目前沒有到期、訂貨或未完成提醒。</p>');
}
function render(){
 document.title=cur.n+'｜廚房記錄工具箱';document.getElementById('title').textContent=cur.n;document.getElementById('desc').textContent=cur.d;
 var PRESETS={open:['開燈開冷氣','冰箱溫度檢查','食材保存期限檢查','備料確認','瓦斯爐具檢查','收銀/點餐系統開啟','桌面地面清潔','洗手消毒','早餐食材就位','營業招牌開啟'],
 close:['關瓦斯','關爐具烤箱','關冷氣電扇','關燈','冰箱冷凍確認通電','食材收好標日期','垃圾廚餘清出','桌面地面清潔','水龍頭關好','收銀結帳','門窗鎖好','總電源非必要關閉'],
 misc:['檢查瓦斯桶','補衛生紙洗手乳','換抹布','倒回收']};
 var pb=document.getElementById('preset');pb.hidden=!PRESETS[cur.id];
 pb.onclick=function(){var d=load(),rows=d[cur.id]=d[cur.id]||[],td=today(),added=0;
  PRESETS[cur.id].forEach(function(item){if(rows.some(function(r){return r[0]===td&&r[1]===item}))return;
   if(cur.id==='misc')rows.push([td,item,td,'','未完成','']);else rows.push([td,item,'未檢查','','未完成']);added++});
  save(d);render();alert(added?'已帶入 '+added+' 項':'今天已帶入過')};
 var ob=document.getElementById('toOrder');ob.hidden=cur.id!=='stock';
 ob.onclick=function(){var d=load(),added=0;(d.stock||[]).forEach(function(r){if(Number(r[4])&&Number(r[2])<Number(r[4])){(d.order=d.order||[]).push([r[0],Math.max(1,Number(r[4])-Number(r[2])),r[3],'',today(),'待叫','']);added++}});save(d);render();alert(added?'已把 '+added+' 項低庫存轉入叫貨清單':'沒有低於安全庫存的品項')};
 var f=document.getElementById('fields');f.innerHTML='';
 cur.f.forEach(function(x,i){var l=document.createElement('label');l.textContent=x[0];var inp;
  if(x[1].indexOf('select:')===0){inp=document.createElement('select');x[1].slice(7).split(',').forEach(function(o){var op=document.createElement('option');op.textContent=o;inp.appendChild(op)})}
  else{inp=document.createElement('input');inp.type=x[1];if(x[1]==='number')inp.step='any';if(x[1]==='date')inp.value=today()}
  inp.name='f'+i;l.appendChild(inp);f.appendChild(l)});
 var data=load(),rows=data[cur.id]||[],q=document.getElementById('q').value.trim(),soon=0,low=0;
 rows.forEach(function(r){if(cur.id==='expiry'&&r[4]&&r[6]==='未處理'&&(new Date(r[4])-new Date(today()))/864e5<=3)soon++;
  if(cur.id==='stock'&&Number(r[4])&&Number(r[2])<Number(r[4]))low++});
 var sums={};cur.f.forEach(function(x,i){if(x[1]==='number'){var t=0;rows.forEach(function(r){t+=Number(r[i])||0});if(t)sums[x[0]]=Math.round(t*100)/100}});
 document.getElementById('stats').innerHTML='<span class="stat">共 '+rows.length+' 筆</span>'+Object.keys(sums).map(function(k){return '<span class="stat">累計'+esc(k)+'：'+sums[k]+'</span>'}).join('')
 +(soon?'<span class="stat warn">⚠ 3天內到期 '+soon+'</span>':'')+(low?'<span class="stat warn">🛒 安全庫存警示 '+low+' 項要訂貨</span>':'');
 renderDash();
 var h='<tr>'+cur.f.map(function(x){return '<th>'+esc(x[0])+'</th>'}).join('')+'<th class="noprint">操作</th></tr>';
 rows.forEach(function(r,idx){if(q&&r.join(' ').indexOf(q)<0)return;var cls='';
  var stIdx=cur.f.findIndex(function(x){return x[0]==='狀態'});
  if(stIdx>=0&&r[stIdx]&&r[stIdx]!=='已完成'&&r[stIdx]!=='完成'&&r[stIdx]!=='已修好'&&r[stIdx]!=='已更新')cls='warn';
  if(cur.id==='expiry'&&r[4]&&(new Date(r[4])-new Date(today()))/864e5<=3&&r[6]==='未處理')cls='warn';
  if(cur.id==='stock'&&Number(r[4])&&Number(r[2])<Number(r[4]))cls='warn';
  if(cur.id==='production'&&r[9]==='存放中'&&r[7]&&r[7]<=today())cls='warn';
  var extra='';if(cur.id==='sales'&&Number(r[2]))extra=' 售出率'+Math.round(Number(r[3])/Number(r[2])*100)+'%';
  h+='<tr class="'+cls+'">'+r.map(function(c){return '<td>'+esc(c)+'</td>'}).join('')+'<td class="noprint">'+esc(extra)+' '+(stIdx>=0&&cls?'<button class="del" style="background:#16a34a" data-done="'+idx+'">✓完成</button> ':'')+'<button class="del" data-i="'+idx+'">刪</button></td></tr>'});
 document.getElementById('tbl').innerHTML=h;
 document.querySelectorAll('.del[data-i]').forEach(function(b){b.onclick=function(){if(!confirm('刪除這筆？'))return;var d=load();d[cur.id].splice(+b.dataset.i,1);save(d);render()}});
 document.querySelectorAll('[data-done]').forEach(function(b){b.onclick=function(){var d=load(),r=d[cur.id][+b.dataset.done],si=cur.f.findIndex(function(x){return x[0]==='狀態'});if(si>=0)r[si]=(cur.id==='prep'||cur.id==='clean')?'完成':'已完成';save(d);render()}});
}
document.getElementById('form').addEventListener('submit',function(e){e.preventDefault();var fd=new FormData(e.target),row=cur.f.map(function(x,i){return fd.get('f'+i)||''});
 if(cur.id==='sales'){if(!row[4]&&row[2]&&row[3])row[4]=Number(row[2])-Number(row[3]);if(!row[7]&&row[3]&&row[6])row[7]=Number(row[3])*Number(row[6])}
 if(!row.some(function(c){return String(c).trim()&&c!==today()})){alert('請先填內容');return}
 var d=load();(d[cur.id]=d[cur.id]||[]).push(row);save(d);render()});
document.getElementById('q').addEventListener('input',render);
function dl(name,text,type){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:type}));a.download=name;a.click()}
document.getElementById('csv').onclick=function(){var rows=load()[cur.id]||[];dl(cur.n+'.csv','\ufeff'+[cur.f.map(function(x){return x[0]})].concat(rows).map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"'}).join(',')}).join('\n'),'text/csv')};
document.getElementById('json').onclick=function(){dl('廚房工具箱備份.json',JSON.stringify(load(),null,2),'application/json')};
document.getElementById('imp').addEventListener('change',function(e){var file=e.target.files[0];if(!file)return;file.text().then(function(t){save(JSON.parse(t));render();alert('匯入完成')}).catch(function(){alert('備份檔不正確')})});
render();
