(()=>{
 const page=document.createElement('section')
 page.id='kpiPage'
 page.hidden=true
 const today=new Date().toLocaleDateString('sv-SE')
 const editor=document.createElement('div')
 editor.className='kEntry'
 editor.innerHTML=`<div class="kFlex"><b>광고별 실적</b><a href="#kpi">KPI 대시보드 ↗</a></div>
 <small>공개용 별칭만 사용하세요. 날짜·캠페인·소재별로 중복되지 않는 실적을 입력하세요.</small>
 <label>실적 날짜<input type="date" id="kDate" required min="1900-01-01" max="9999-12-31"></label>
 <label>캠페인명<input id="kCampaign" autocomplete="off" maxlength="32" placeholder="예시 · 봄맞이 행사" list="kNames"></label><datalist id="kNames"></datalist>
 <label>소재명<input id="kCreative" autocomplete="off" maxlength="32" placeholder="예시 · 영상 A" list="kAds"></label><datalist id="kAds"></datalist>`
 $('#dataForm').before(editor)
 const extra=document.createElement('div')
 extra.className='kEntry'
 extra.innerHTML=`<b>주문 분석 · 선택 입력</b>
 <label>재구매 매출(원)<input id="kRepeat" inputmode="numeric" autocomplete="off" placeholder="총매출 중 재구매분"></label>
 <label>주문 원가(원)<input id="kCost" inputmode="numeric" autocomplete="off" placeholder="광고비 제외"></label>
 <small>신규 매출 = 총매출 − 재구매 매출<br>주문 마진 = 총매출 − 주문 원가</small>
 <button id="kSave">KPI에 실적 추가</button><button id="kCancel" hidden>수정 취소</button>
 <small id="kMessage" role="status"></small><a href="#kpi" id="kLink"></a>
 <small>새로고침하면 기록이 사라져요. 입력란 초기화는 추가한 기록에 영향을 주지 않아요.</small>`
 $('#warning').after(extra)
 const menu=document.createElement('div')
 menu.className='kMenu'
 menu.innerHTML='<a href="#home">성과 대시보드</a><a href="#kpi">KPI 대시보드</a>'
 $('header').after(menu)
 menu.after(page)
 page.innerHTML=`<div class="kHero"><div><small>MARKET HUB &nbsp; / &nbsp; KPI REPORT</small><h1>마케팅 KPI 대시보드</h1><p id="kPeriod"></p></div><a href="#editor">실적 입력 ↗</a></div>
 <div class="kTools">
 <label>데이터<select id="kSource"><option>예시 데이터</option><option>입력 기록</option></select></label>
 <label>시작일<input type="date" id="kFrom"></label><label>종료일<input type="date" id="kTo"></label>
 <label>캠페인<select id="kFilter"></select></label><label>소재<select id="kSub"></select></label>
 <button id="kAll">전체 보기</button></div>
 <div id="kBody"></div>
 <p class="kFoot">새로고침하거나 페이지를 떠나면 기록이 사라져요. 공개용 별칭과 가상 수치만 사용하세요. 합계에 필요한 값이 하나라도 비어 있으면 해당 지표는 —로 표시해요.</p>`
 const names=['#kDate','#kCampaign','#kCreative','#kRepeat','#kCost'].map($)
 const [date,campaign,creative,repeat,cost]=names
 date.value=today
 const source=$('#kSource'),filter=$('#kFilter'),sub=$('#kSub'),from=$('#kFrom'),to=$('#kTo')
 const records=[],demo=[]
 let editing=null
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const won=v=>v===null?'—':format(v)+'원'
 const pct=(a,b)=>display(a===null||!b?null:a*100/b)
 const roster=[['신규 유입','릴스 A'],['신규 유입','피드 B'],['장바구니 리타기팅','배너 A'],['브랜드 검색','검색 문구 A'],['브랜드 검색','검색 문구 B']]
 for(let w=0;w<4;w++)roster.forEach(([c,s],i)=>{
  const spend=[105000,85000,55000,63000,46000][i]+w*4000
  const rev=[90000,120000,210000,145000,88000][i]+w*[4000,21000,22000,14000,7000][i]
  const sales=rev+50000,click=500+i*70+w*30
  demo.push({date:'2026-11-'+['02','09','16','23'][w],c,s,v:[18000+i*2000,click,Math.round(click*(.7+.04*i)),5+i+w,8+i+w,sales,rev,spend,null,null,null,Math.round(sales*(.22+w*.105)),Math.round(sales*.44)]})
 })
 const dataset=()=>source.selectedIndex?records:demo
 const option=(el,list,placeholder)=>{
  const old=el.value
  el.replaceChildren(new Option(placeholder,''))
  for(const name of new Set(list))el.add(new Option(name,name))
  if(list.includes(old))el.value=old
 }
 function filters(reset=false){
  if(reset)filter.value=sub.value=from.value=to.value=''
  option(filter,dataset().map(r=>r.c),'전체 캠페인')
  option(sub,dataset().filter(r=>!filter.value||filter.value===r.c).map(r=>r.s),'전체 소재')
  render()
 }
 function sync(){
  $('#kLink').textContent='KPI 대시보드 보기 · 입력 '+records.length+'건 ↗'
  $('#kNames').innerHTML=[...new Set(records.map(r=>r.c))].map(c=>'<option>'+esc(c)+'</option>').join('')
  $('#kAds').innerHTML=[...new Set(records.map(r=>r.s))].map(c=>'<option>'+esc(c)+'</option>').join('')
 }
 function clearEntry(){
  editing=null
  names.forEach(el=>el.value='')
  date.value=today
  $('#kMessage').textContent=''
  $('#kSave').textContent='KPI에 실적 추가'
  $('#kCancel').hidden=true
 }
 function blank(){
  clearEntry()
  sample=mixed=false
  values=fields.map(()=>null)
  refresh()
 }
 $('#kCancel').onclick=blank
 for(const btn of [$('#reset'),$('#mode')]){
  const original=btn.onclick
  btn.onclick=()=>{const old=values;original();if(old!==values)clearEntry()}
 }
 function save(){
  const c=campaign.value.trim(),s=creative.value.trim()
  if(!date.checkValidity()||!c||!s)return '날짜와 캠페인명, 소재명을 입력하세요.'
  if([c,s].some(x=>!/^([가-힣a-zA-Z0-9][가-힣a-zA-Z0-9 _().·-]*)$/.test(x)||/\d{7}/.test(x.replace(/\D/g,''))))return '개인정보 없이 한글·영문으로 짧은 별칭을 사용하세요.'
  if(!values.slice(0,8).some(n=>n!==null))return '광고 또는 주문 수치를 입력하세요.'
  const opt=[repeat,cost].map(el=>el.value.trim().replaceAll(',',''))
  if(opt.some(x=>!/^\d{0,13}$/.test(x)))return '재구매 매출과 원가는 0 이상의 정수로 입력하세요.'
  const v=values.concat(opt.map(x=>x===''?null:Number(x)))
  if(v[11]!==null&&(v[5]===null||v[11]>v[5]))return '총매출을 입력하고 재구매 매출이 총매출 이하인지 확인하세요.'
  const row={date:date.value,c,s,v}
  if(records.some(r=>r!==editing&&r.date===row.date&&c===r.c&&s===r.s))return '같은 날짜·캠페인·소재의 기록이 있어요. KPI 대시보드에서 수정하세요.'
  if((sample||mixed)&&!confirm('예시 수치가 포함되어 있어요. 이대로 입력 기록에 추가할까요?'))return '추가를 취소했어요.'
  if(editing)records[records.indexOf(editing)]=row
  else records.push(row)
  blank()
  source.selectedIndex=1
  filters(true)
  sync()
  return c+' · '+s+' 반영 완료. 다음 실적은 빈 양식에서 시작하세요.'
 }
 $('#kSave').onclick=()=>$('#kMessage').textContent=save()
 const group=(rows,key)=>{
  const result=new Map()
  for(const row of rows){const k=key(row);if(!result.has(k))result.set(k,[]);result.get(k).push(row)}
  return [...result].map(([name,list])=>({name,list,...summary(list)}))
 }
 function summary(list){
  const sum=i=>list.every(r=>r.v[i]!==null)?list.reduce((n,r)=>n+r.v[i],0):null
  const sales=sum(5),spend=sum(7),rev=sum(6),again=sum(11),cost=sum(12)
  return {sales,spend,rev,again,first:sales===null||again===null?null:sales-again,margin:sales===null||cost===null?null:sales-cost,orders:sum(4),lpv:pct(sum(2),sum(1)),ctr:pct(sum(1),sum(0)),cvr:pct(sum(3),sum(1)),roas:spend&&rev!==null?rev*100/spend:null}
 }
 function monday(row){
  const d=new Date(row.date+'T00:00:00Z')
  d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7)
  return d.toISOString().slice(0,10)
 }
 function trend(weeks){
  const lines=[['first','신규','#2860bd'],['again','재구매','#db621d'],['sales','총매출','#078261']]
  const peak=Math.max(1,...weeks.map(t=>t.sales))
  const width=Math.max(480,weeks.length*88+90)
  const x=i=>weeks.length===1?width/2:88+(width-130)*i/(weeks.length-1)
  const y=n=>180-150*n/peak
  let svg=''
  for(let i=0;i<=3;i++){
   const n=peak*i/3
   svg+='<path stroke="#e5e8f4" d="M78 '+y(n)+'H'+(width-20)+'"/><text x="72" y="'+(y(n)+4)+'" text-anchor="end">'+Intl.NumberFormat('ko-KR',{notation:'compact'}).format(n)+'</text>'
  }
  weeks.forEach((w,i)=>svg+='<text x="'+x(i)+'" y="204" text-anchor="middle">'+w.name.slice(5).replace('-','/')+'</text>')
  for(const [key,label,color] of lines){
   weeks.forEach((w,i)=>{
    const n=w[key]
    if(n===null)return
    if(i&&weeks[i-1][key]!==null)svg+='<path stroke="'+color+'" stroke-width="3" d="M'+x(i-1)+' '+y(weeks[i-1][key])+'L'+x(i)+' '+y(n)+'"/>'
    svg+='<circle cx="'+x(i)+'" cy="'+y(n)+'" r="5" fill="'+color+'"><title>'+w.name+' '+label+' '+won(n)+'</title></circle>'
   })
  }
  return '<div class="kLegend">'+lines.map(([,l,c])=>'<span style="color:'+c+'">● '+l+'</span>').join('')+'</div><div class="kScroll"><svg aria-label="주별 매출 추이" role="img" style="min-width:'+Math.min(width,Math.max(300,weeks.length*72+70))+'px" viewBox="0 0 '+width+' 220">'+svg+'</svg></div><details><summary>주별 금액 보기</summary>'+table(['시작일','신규','재구매','총매출'],weeks.map(w=>[w.name,won(w.first),won(w.again),won(w.sales)]))+'</details>'
 }
 function table(head,rows){
  return '<div class="kScroll"><table><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 }
 const sorted=rows=>rows.sort((a,b)=>(b.roas??-1)-(a.roas??-1))
 const efficiency=(title,items)=>'<section class="box kWide"><h2>'+title+'별 효율</h2>'+table([title,'광고비','전환매출','CTR','LPV율','CVR','ROAS'],items.map(r=>[esc(r.name),won(r.spend),won(r.rev),r.ctr,r.lpv,r.cvr,'<b class="'+(r.roas!==null&&r.roas<100?'kLow':'')+'">'+display(r.roas)+'</b>']))+'</section>'
 let mode='캠페인'
 function render(){
  const rows=dataset().filter(r=>(!from.value||r.date>=from.value)&&(!to.value||r.date<=to.value)&&(!filter.value||filter.value===r.c)&&(!sub.value||sub.value===r.s)).sort((a,b)=>a.date.localeCompare(b.date))
  const out=$('#kBody')
  $('#kPeriod').textContent=(source.selectedIndex?'입력 기록':'예시 데이터')+' · '+rows.length+'건'+(rows.length?'  /  '+rows[0].date+' ~ '+rows.at(-1).date:'')
  if(!rows.length){
   out.innerHTML='<section class="box kWide">'+(from.value&&to.value&&from.value>to.value?'시작일을 종료일보다 앞서게 설정하세요.':'해당 조건의 실적이 없어요. 필터를 바꾸거나 데이터 입력에서 실적을 추가하세요.')+' <a href="#editor">실적 입력 ↗</a></section>'
   return
  }
  const a=summary(rows),campaigns=sorted(group(rows,r=>r.c)),ads=sorted(group(rows,r=>r.c+' / '+r.s)),weeks=group(rows,monday)
  const stats=[['총 주문 매출',won(a.sales),a.orders===null?'주문 수 미입력':format(a.orders)+'건 주문'],['총 주문 마진',won(a.margin),'광고비 차감 전'],['총 광고 지출액',won(a.spend),campaigns.length+'개 캠페인'],['전체 광고 ROAS',display(a.roas),'전환매출 '+won(a.rev)]]
  const items=mode==='캠페인'?campaigns:ads
  const peak=Math.max(100,...items.map(x=>x.roas))
  const bars=items.map(x=>`<div class="kBar"><div class="kFlex"><span>${esc(x.name)}</span><b>${display(x.roas)}</b></div><div><i style="width:${100*x.roas/peak}%;background:${x.roas<100?'#eb805c':'#6951db'}"></i></div><small>광고비 ${won(x.spend)} · 전환매출 ${won(x.rev)}</small></div>`).join('')
  const valid=items.filter(x=>x.roas!==null)
  const top=valid[0],low=valid.at(-1)
  const notes=[top?esc(top.name)+'의 ROAS가 '+display(top.roas)+'로 가장 높아요.':'광고비와 전환매출이 모두 있어야 효율을 비교할 수 있어요.',valid.length>1?'최고와 최저의 차이는 '+format(top.roas-low.roas)+'%p예요. 최저 항목은 '+esc(low.name)+'입니다.':'같은 기간의 다른 실적을 추가하면 효율 차이를 비교할 수 있어요.',low&&low.roas<100?esc(low.name)+'의 전환매출이 광고비보다 낮아요. 구매 전환율과 광고 소재를 먼저 점검하세요.':'예산을 늘리기 전에 원가와 구매 건수도 함께 확인하세요.']
  out.innerHTML=`<div class="kStats">${stats.map(([name,value,detail])=>'<div><span>'+name+'</span><b>'+value+'</b><small>'+detail+'</small></div>').join('')}</div>
  <section class="box"><h2>주별 주문 매출</h2><small>월요일 시작 · 기록이 있는 주만 표시</small>${trend(weeks)}</section>
  <section class="box"><div class="kFlex"><h2>${mode}별 ROAS</h2><button id="kSwitch">${mode==='캠페인'?'소재':'캠페인'}별 보기</button></div><div class="kBars">${bars}</div></section>
  <section class="box kWide"><h2>성과 요약과 다음 행동</h2>${notes.map((s,i)=>'<p class="kNote"><b>'+['성과','비교','제안'][i]+'</b>'+s+'</p>').join('')}<small>ROAS는 전환매출 합계 ÷ 광고비 합계 × 100이에요. 100% 미만은 주황색으로 표시하며, 순이익과는 달라요.</small></section>
  ${efficiency('캠페인',campaigns)}${efficiency('소재',ads)}
  ${source.selectedIndex?'<section class="box kWide"><h2>입력 기록 관리</h2>'+table(['실적 날짜','캠페인','소재','주문 매출','관리'],rows.map(r=>[r.date,esc(r.c),esc(r.s),won(r.v[5]),'<button data-edit="'+records.indexOf(r)+'">수정</button> <button data-remove="'+records.indexOf(r)+'">삭제</button>']))+'</section>':''}`
  $('#kSwitch').onclick=()=>{mode=mode==='캠페인'?'소재':'캠페인';render()}
 }
 $('#kBody').onclick=e=>{
  const {edit,remove}=e.target.dataset
  if(edit!==undefined){
   const r=records[edit]
   if(!confirm('입력란을 이 기록으로 바꿀까요? 추가하지 않은 값은 사라져요.'))return
   editing=r
   names.forEach((el,i)=>el.value=[r.date,r.c,r.s,r.v[11],r.v[12]][i]??'')
   values=r.v.slice(0,11)
   sample=mixed=false
   refresh()
   $('#kSave').textContent='KPI 기록 수정'
   $('#kCancel').hidden=false
   $('#kMessage').textContent='기록 수정 중'
   location.hash='editor'
  }
  if(remove!==undefined&&confirm('선택한 기록을 삭제할까요? 복구할 수 없어요.')){
   if(editing===records[remove])blank()
   records.splice(Number(remove),1)
   sync();filters()
  }
 }
 source.onchange=()=>filters(true)
 filter.onchange=()=>{sub.value='';filters()}
 sub.onchange=from.onchange=to.onchange=render
 $('#kAll').onclick=()=>filters(true)
 const route=()=>{
  const on=location.hash==='#kpi'
  document.body.classList.toggle('kMode',on)
  page.hidden=!on
  menu.querySelectorAll('a').forEach((a,i)=>a.classList.toggle('chosen',Boolean(i)===on))
  if(on)render()
  requestAnimationFrame(()=>{
   window.ScrollTrigger?.refresh()
   if(on||location.hash==='#home')window.scrollTo({top:0,behavior:'instant'})
   else if(['#editor','#analysis','#purchaseFlow'].includes(location.hash))$(location.hash).scrollIntoView({behavior:'instant'})
  })
 }
 window.addEventListener('hashchange',route)
 window.addEventListener('load',route,{once:true})
 window.addEventListener('pagehide',()=>{
  records.length=0;clearEntry();sync();source.selectedIndex=0;filters(true)
 })
 sync();filters(true);route()
})()
