const $ = s => document.querySelector(s)
const paths = {
  grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  edit:'M20 13v6q0 2-2 2H5q-2 0-2-2V6q0-2 2-2h7 M9 15l1-4 9-9 3 3-9 9z M17 4l3 3',
  graph:'M4 20v-6h3v6z M11 20V9h3v11z M18 20V4h3v16z',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 5 2.2Q12 12 12 14 M12 17h.01',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 11v5 M12 7.5v.15',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
  reset:'M3 4v6h6 M3 10a9 9 0 1 1 1 7',
  lock:'M6 10h12v11H6z M8 10V7a4 4 0 0 1 8 0v3',
  close:'M5 5l14 14 M19 5 5 19'
}
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const fields = [
 ['광고 노출 수','회',120000,'광고가 화면에 표시된 총횟수'],
 ['링크 클릭 수','회',4200,'광고에서 사이트로 연결되는 링크를 누른 횟수'],
 ['랜딩페이지 조회 수','회',3570,'광고를 클릭한 뒤 도착 페이지가 실제로 열린 횟수'],
 ['광고 구매 수','건',126,'광고 클릭으로 발생한 전환 구매 건수'],
 ['전체 주문 수','건',180,'광고 구매를 포함한 전체 결제 완료 주문 건수'],
 ['총매출','원',9000000,'전체 주문에서 발생한 매출'],
 ['광고 전환매출','원',6300000,'광고 구매에 해당하는 매출'],
 ['광고 지출액','원',1500000,'해당 광고에 실제로 쓴 비용'],
 ['사이트 방문자 수','명',5400,'사이트에 방문한 사람 수로, 중복 방문은 한 명으로 계산해요.'],
 ['문의 수','건',270,'사이트에서 접수한 상담·견적 등 문의 건수'],
 ['장바구니 추가 수','건',600,'사이트에서 상품을 장바구니에 담은 횟수']
]
// 약어, 이름, 분자, 분모, 단위, 설명, 아이콘, 배수
const metrics = [
 ['CTR','클릭률',1,0,'%', '광고 노출 100회당 링크가 클릭된 횟수예요. 광고 문구와 소재를 비교할 때 활용해요.','click'],
 ['LPV율','랜딩페이지 조회율',2,1,'%','클릭 중 도착 페이지가 실제로 열린 비율이에요. 낮다면 로딩 속도와 추적 설정을 확인해 보세요.','page'],
 ['CVR','구매 전환율',3,1,'%','광고 링크 클릭 대비 구매 건수예요. 여기서는 랜딩페이지 조회 수가 아닌 클릭 수를 기준으로 해요.','bag'],
 ['AOV','객단가',5,4,'원','주문 한 건당 평균 결제 금액이에요. 광고 외 경로의 주문과 매출도 포함해요.','coin'],
 ['ROAS','광고 수익률',6,7,'%','광고비 대비 전환매출의 비율이에요. 400%라면 광고비 1원당 매출 4원이라는 뜻이에요. 원가 등을 차감한 순이익과는 달라요.','chart'],
 ['CPC','클릭당 비용',7,1,'원','광고 링크 클릭 한 번에 든 평균 비용이에요.','cpc'],
 ['CPM','1,000회 노출 비용',7,0,'원','광고 노출 1,000회에 든 평균 비용이에요.','cpm',1000],
 ['CPA','구매당 비용',7,3,'원','광고를 통해 구매 한 건을 확보하는 데 쓴 평균 비용이에요.','cpa'],
 ['문의율','방문자 대비 문의',9,8,'%','방문자 100명당 접수된 문의 건수예요. 같은 사람이 여러 번 문의할 수 있어요.','chat'],
 ['장바구니 추가율','방문자 대비 추가',10,8,'%','방문자 100명당 장바구니에 추가한 횟수예요. 중복 추가를 포함해요.','cartplus'],
 ['RPV','방문자당 매출',5,8,'원','방문자 한 명당 발생한 평균 매출이에요.','rpv']
]
const format = n => n.toLocaleString('ko-KR',{maximumFractionDigits:2})
const scale = m=>m[7] || (m[4]==='%'?100:1)
const formula = (m,actual=false)=>{
 const label=i=>actual? format(values[i])+fields[i][1]:fields[i][0]
 return label(m[2])+' ÷ '+label(m[3])+(scale(m)>1?' × '+format(scale(m)):'')
}
const ratio=(a,b,k=100)=>a===null || !b ? null : a/b*k
const result=m=>ratio(values[m[2]],values[m[3]],scale(m))
const display=(n,unit='%')=>n===null?'—':(n>0&&n<.005?'< 0.01':format(n))+unit
let values=fields.map(f=>f[2]),sample=true,mixed=false
// Never load previous figures. Offer removal of this site's legacy entry only.
const legacyButton=$('#removeLegacy')
try{
 sessionStorage.removeItem('market_hub.oauth.v1')
 if(Object.keys(localStorage).includes('market_hub.data.v1'))legacyButton.hidden=false
}catch{}
legacyButton.onclick=()=>{
 if(!confirm('이 브라우저에 이전 버전이 저장한 마케팅 수치를 삭제할까요? 삭제하면 복구할 수 없어요.'))return
 try{
  localStorage.removeItem('market_hub.data.v1')
  legacyButton.hidden=true
  $('#legacyStatus').textContent='이전 저장값을 삭제했어요.'
 }catch{$('#legacyStatus').textContent='브라우저의 사이트 데이터 설정에서 삭제해 주세요.'}
}
const modal=$('dialog')
function openDialog(title,html){
 $('#title').textContent=title
 $('#details').innerHTML=html
 modal.showModal()
 modal.scrollTop=0
}
$('#close').onclick=()=>modal.close()
modal.onclick=e=>{
 const r=modal.getBoundingClientRect()
 if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
}
function explain(i){
 const m=metrics[i],v=result(m)
 return '<article><h3>'+m[0]+' · '+m[1]+'</h3><p>'+m[5]+'</p><strong>'+formula(m)+'</strong><p>'+(v===null?(values[m[3]]===0?'나누는 값이 0이라 계산할 수 없어요.':'두 항목을 모두 입력하면 계산돼요.'):formula(m,true)+' ≈ '+display(v,m[4]))+'</p></article>'
}
function guide(){openDialog('지표 사전',metrics.map((_,i)=>explain(i)).join(''))}
document.querySelectorAll('.guide,#formula').forEach(b=>b.onclick=guide)
$('#how').onclick=$('#help').onclick=()=>openDialog('사용 방법','<p>처음에는 예시 숫자로 계산한 결과가 보여요. ‘예시 직접 입력’을 누르면 빈 양식으로 시작할 수 있어요.</p><p>개인정보나 사내 기밀은 입력하지 마세요. 공개된 집계 수치나 가상 수치만 사용하세요. 새로고침하면 입력값은 사라져요. 빈칸과 분모가 0인 계산은 —로 표시해요. 수치와 금액은 정수로 입력하고 결과는 소수 둘째 자리까지 표시해요.</p><p>지표 카드를 누르면 계산식을 확인할 수 있어요. CSV 저장으로 입력값과 결과를 함께 내려받으세요.</p><h3>입력 항목 안내</h3>'+fields.map(f=>'<p><b>'+f[0]+'</b><br>'+f[3]+'</p>').join(''))
function clearData(){
 if(!sample&&values.some(v=>v!==null)&&!confirm('현재 입력값을 모두 지울까요?'))return
 sample=mixed=false
 values=fields.map(()=>null)
 refresh()
 inputs[0].focus()
}
$('#reset').onclick=clearData
$('#mode').onclick=()=>{
 if(sample||mixed)return clearData()
 if(values.some(v=>v!==null)&&!confirm('현재 입력값을 예시 데이터로 바꿀까요?'))return
 sample=true
 values=fields.map(f=>f[2])
 refresh()
}
fields.forEach(([label,unit,,desc],i)=>{
 if([0,4,8].includes(i))$('form').insertAdjacentHTML('beforeend','<h3>'+({0:'광고 유입과 전환',4:'주문과 매출',8:'사이트 활동'})[i]+'</h3>')
 $('form').insertAdjacentHTML('beforeend','<div class="field"><button type="button" aria-label="'+label+' 설명">'+label+icon('info')+'</button><label><input aria-label="'+label+'" inputmode="numeric" placeholder="미입력" aria-describedby="entryNotice warning" autocomplete="off" spellcheck="false"><span>'+unit+'</span></label></div>')
 $('form').lastChild.querySelector('button').onclick=()=>openDialog(label,'<p>'+desc+'</p><strong>단위 · '+unit+'</strong>')
})
const inputs=[...document.querySelectorAll('input')]
inputs.forEach((input,i)=>{
 input.onfocus=()=>input.select()
 input.oninput=()=>{
  const raw=input.value.replace(/,/g,'').trim()
  if(!/^\d{0,13}$/.test(raw)){
   input.value=values[i]===null?'':format(values[i])
   $('#warning').textContent='0 이상 13자리 이하의 정수만 입력해 주세요.'
   return
  }
  if(sample){sample=false;mixed=true}
  const tail=input.value.slice(input.selectionStart).replace(/,/g,'').length
  values[i]=raw===''?null:Number(raw)
  input.value=raw===''?'':format(values[i])
  let pos=input.value.length,left=tail
  while(left>0&&pos>0)if(input.value[--pos]!==',')left--
  input.setSelectionRange(pos,pos)
  update()
 }
})
metrics.forEach((m,i)=>{
 const el=document.createElement('button')
 el.className='metric'
 el.innerHTML=(m[6]?'<img alt="" src="assets/'+m[6]+(['cpc','cpm','cpa','chat','cartplus','rpv'].includes(m[6])?'.svg':'.png')+'">':'')+'<b>'+m[0]+'</b><span>'+m[1]+'</span><strong></strong>'
 el.onclick=()=>openDialog('계산법 보기',explain(i))
 $(i<5?'#cards':'#extras').append(el)
})
let adFlow=[]
function flow(){
 const bars=$('#barsView').getAttribute('aria-pressed')==='true'
 const simulated=$('#flowSource').selectedIndex===1
 const data=simulated?adFlow:values.slice(0,4)
 const labels=['광고 노출','링크 클릭','랜딩 조회','광고 구매']
 const total=$('#basis').selectedIndex===1
 const max=Math.max(1,...data)
 const width=v=>v===null?0:100*v/max
 const funnelWidth=v=>v===null?null:v===0?0:26+74*Math.log1p(v)/Math.log1p(max)
 const widths=data.map(funnelWidth)
 const percent=(n,d)=>n===null||!d?null:n*100/d
 const rates=data.map((v,i)=>percent(v,data[total||!i?0:i-1]))
 const amount=i=>data[i]===null?'—':format(data[i])+fields[i][1]
 const area=$('#flow'), funnel=$('#funnel')
 area.hidden=!bars
 funnel.hidden=bars
 area.innerHTML=bars?data.map((v,i)=>`<div><span>${['노출','클릭','랜딩 조회','구매'][i]}</span><div class="track"><div style="width:${width(v)}%"></div></div><b>${amount(i)}</b><span>${display(rates[i])}</span></div>`).join(''):''
 funnel.innerHTML=bars?'':data.map((v,i)=>{
  const prev=data[i-1],ready=i&&v!==null&&prev!==null
  const change=ready?v-prev:null
  const delta=!i?'시작 단계':!ready?'직전 비교 불가':`직전 대비 ${format(Math.abs(change))} ${change===0?'변동':change>0?'증가':'감소'} (${display(percent(Math.abs(change),prev))})`
  const top=widths[i]??0
  const bottom=i===3?top*.72:(widths[i+1]??top)
  const inset=(100-top)/2,end=(100-bottom)/2
  return `<div class="fnRow">
   <div class="fnShape" aria-hidden="true">
    ${v===null||v===0?`<em>${v===null?'미입력':'0'}</em>`:`<div style="clip-path:polygon(${inset}% 0,${100-inset}% 0,${100-end}% 100%,${end}% 100%)"></div><b>0${i+1}</b>`}
   </div>
   <div class="fnMetric"><span>${labels[i]}</span>
    <div><b>${amount(i)}</b><strong>${display(rates[i])}</strong></div>
    <small>${delta}</small>
   </div>
  </div>`
 }).join('')
 $('#flowSummary').textContent=`노출 ${amount(0)} → 구매 ${amount(3)} (${display(percent(data[3],data[0]))})`
 const rising=data.some((v,i)=>i&&data[i-1]!==null&&v!==null&&v>data[i-1])
 $('#flowNote').textContent=[simulated?'광고 슬라이더 값을 사용해요. 랜딩 조회는 입력값을 유지해요.':'',rising?'직전보다 큰 단계가 있어요. 집계 범위와 기간을 확인하세요.':'',bars?'':'작은 단계도 보이도록 폭은 로그 눈금에 최소 너비를 더했어요. 단계별 차이는 고유 이탈자 수와 다를 수 있어요.'].filter(Boolean).join(' ')
}
$('#basis').onchange=$('#flowSource').onchange=flow
for(const btn of document.querySelectorAll('.flowTabs button')){
 btn.onclick=()=>{
  for(const item of document.querySelectorAll('.flowTabs button'))item.setAttribute('aria-pressed',String(item===btn))
  flow()
 }
}
function createRevenueLab(){
 const lab=document.createElement('section')
 lab.className='box'
 lab.id='revenueLab'
 lab.setAttribute('aria-label','매출 시뮬레이션')
 const dimensions=['방문자 수','방문자당 주문율','객단가']
 lab.innerHTML=`<style>
 #revenueLab{margin-top:22px;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
 #revenueLab small{font-size:13px;color:var(--muted);line-height:1.6;display:block}
 #revenueLab button{font-size:13px;min-height:44px;padding:0 12px;border-radius:12px;flex-shrink:0}
 #revenueLab .heading{margin-bottom:6px;flex-wrap:wrap}
 #revenueLab .comparison{padding:17px;background:#f8f8fe;border-radius:16px;margin:16px 0}
 #revenueLab .pair{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;font-size:14px}
 #revenueLab b{font-size:16px}
 #revenueLab .track{height:12px;background:#e9e9f4;border-radius:8px;margin:7px 0 15px}
 #revenueLab .track div{height:100%;border-radius:inherit;background:#9398b8}
 #revenueLab .comparison .track:last-child{margin-bottom:0}
 #revenueLab .comparison .track:last-child div{background:linear-gradient(90deg,#9974ff,#6635e5)}
 #revenueLab .forecast,#revenueLab output{color:#6033cc;font-weight:700}
 #revenueLab .forecast .pair{color:#302945;font-weight:600}
 #revenueLab .forecast b{font-size:19px;color:#5930c3}
 #revenueLab .change{display:table;margin:8px 0 10px;padding:4px 10px;border-radius:12px;font-size:13px;line-height:1.4;font-weight:540;color:#53566e;background:#e9eaf2}
 #revenueLab .change:empty{display:none}
 #revenueLab .change[data-direction=up]{color:#096450;background:#d5f5e9}
 #revenueLab .change[data-direction=down]{color:#a03629;background:#ffe6de}
 #extras .metric:nth-child(1){--ink:#2464ba;--wash:#edf5ff}
 #extras .metric:nth-child(2){--ink:#a23579;--wash:#fff0f7}
 #extras .metric:nth-child(3){--ink:#0c7285;--wash:#e6f8fb}
 #extras .metric:nth-child(4){--ink:#6841c3;--wash:#f3efff}
 #extras .metric:nth-child(5){--ink:#a34a13;--wash:#fff3e6}
 #extras .metric:nth-child(6){--ink:#087057;--wash:#e6f8ef}
 #extras .metric{background:var(--wash);border-color:color-mix(in srgb,var(--ink) 14%,white)}
 #extras .metric b{font-size:17px;font-weight:650;color:#2c2941}
 #extras .metric span{color:#59596f;font-weight:450}
 #extras .metric strong{color:var(--ink);font-weight:650;font-variant-numeric:tabular-nums}
 #extras .metric:hover{border-color:var(--ink)}
 #revenueLab label{display:block;margin-top:13px}
 #revenueLab input{display:block;width:100%;height:28px;accent-color:var(--v);margin:2px 0;cursor:pointer}
 #revenueLab button,#adLab button{background:#ffebeb;color:#ad2937;font-weight:650}
 #revenueLab button:hover,#adLab button:hover{background:#ffdada;color:#941e2c}
 #removeLegacy[hidden]{display:none}
 #removeLegacy{margin-top:10px;color:#ad2937;padding:10px;background:#ffebeb;border-radius:12px;font-size:13px}
 #editor #entryNotice{color:#53486c;font-size:14px;line-height:1.6;padding:12px;background:#f6f3ff;border-radius:12px}
 #revenueLab button:disabled{opacity:.5;cursor:default}
 </style>
 <div class="heading"><h2>매출과 광고비</h2></div>
 <div class="actuals" style="margin:18px 0 24px;padding-bottom:8px;border-bottom:1px solid var(--line)">
 ${[5,6,7].map((i,j)=>`<div class="pair">${fields[i][0]}<strong></strong></div><div class="track" aria-hidden="true"><div style="background:${['#7145ed','#20ac98','#ed9751'][j]}"></div></div>`).join('')}
 </div>
 <div class="heading"><h2>매출 시뮬레이션</h2><button type="button">기준값 복원</button></div>
 <small>방문자 수 × 주문율 × 객단가로 예상 매출을 계산해요. 슬라이더를 움직여도 입력한 실적은 그대로예요.</small>
 <div class="comparison">
 <div class="pair">기준 매출<b></b></div><div class="track" aria-hidden="true"><div></div></div>
 <div class="forecast" aria-live="polite" aria-atomic="true"><div class="pair">예상 매출<b></b></div><div class="change"></div></div>
 <div class="track" aria-hidden="true"><div></div></div></div>
 <div class="adjust">${dimensions.map(name=>`<label><span class="pair">${name}<output></output></span><input type="range" aria-label="${name}" min="0" max="200" value="100"></label>`).join('')}</div>
 <small class="note"></small>`
 $('#extras').after(lab)
 const sliders=[...lab.querySelectorAll('input')]
 const outputs=lab.querySelectorAll('output')
 const [base,estimate]=lab.querySelectorAll('b')
 const [before,after]=lab.querySelectorAll('.comparison .track div')
 const reset=lab.querySelector('button')
 const money=n=>format(n)+'원'
 function draw(){
  const orders=values[4],sales=values[5],visits=values[8]
  const ready=orders>0&&sales>0&&visits>0
  lab.querySelector('.adjust').hidden=!ready
  reset.disabled=!ready
  base.textContent=sales===null?'—':money(sales)
  lab.querySelector('.note').textContent=ready?'각 항목은 기준의 0~200%까지 조절할 수 있어요. 주문율은 전체 주문 수를 방문자 수로 나눈 값이에요.':'데이터 입력에서 전체 주문 수, 총매출, 사이트 방문자 수를 0보다 크게 입력해 주세요.'
  let projected=0
  if(ready){
   const [v,r,a]=sliders.map(s=>Number(s.value))
   const count=Math.round(visits*v/100)
   projected=Math.round(sales*(count/visits)*(r*a/10000))
   const labels=[format(count)+'명',format(orders/visits*r)+'%',money(sales/orders*a/100)]
   sliders.forEach((s,i)=>{
    outputs[i].textContent=labels[i]
    s.setAttribute('aria-valuetext',labels[i])
   })
  }
  const diff=projected-sales
  estimate.textContent=ready?money(projected):'—'
  lab.querySelector('.change').dataset.direction=diff>0?'up':diff<0?'down':'flat'
  lab.querySelector('.change').textContent=ready?(diff===0?'기준과 동일':`기준 대비 ${diff>0?'+':''}${money(diff)} (${diff>0?'+':''}${format(diff/sales*100)}%)`):''
  const max=Math.max(1,sales,projected)
  before.style.width=sales/max*100+'%'
  after.style.width=projected/max*100+'%'
 }
 function sync(){
  const amounts=[values[5],values[6],values[7]]
  const max=Math.max(1,...amounts)
  lab.querySelectorAll('.actuals strong').forEach((el,i)=>el.textContent=amounts[i]===null?'—':money(amounts[i]))
  lab.querySelectorAll('.actuals .track div').forEach((el,i)=>el.style.width=amounts[i]/max*100+'%')
  restore()
 }
 function restore(){sliders.forEach(s=>s.value=100);draw()}
 reset.onclick=restore
 sliders.forEach(s=>s.oninput=draw)
 return sync
}
function createAdLab(){
 const panel=document.createElement('section')
 panel.id='adLab'
 panel.className='box'
 panel.setAttribute('aria-label','광고 성과 시뮬레이션')
 const ids=[0,1,3,7,6]
 const kpis=['CTR','CVR','ROAS','CPC','CPM','CPA'].map(code=>metrics.find(m=>m[0]===code))
 panel.innerHTML=`<style>
 #adLab{margin-top:22px;container-type:inline-size;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
 #adLab .heading{flex-wrap:wrap;margin-bottom:6px}
 #adLab button{border-radius:12px;padding:0 12px;min-height:44px;font-size:13px}
 #adLab small{display:block;color:var(--muted);font-size:13px;line-height:1.55}
 #adLab .ad-grid{display:grid;gap:18px;margin:18px 0 12px;align-items:start}
 #adLab .ad-list{display:grid;gap:10px}
 #adLab .ad-row{display:flex;justify-content:space-between;align-items:center;gap:5px;flex-wrap:wrap;font-size:14px}
 #adLab output{font-weight:700;color:#5930c3}
 #adLab input{display:block;width:100%;height:28px;margin:1px 0;accent-color:var(--v);cursor:pointer}
 #adLab article{background:#f8f8fc;padding:13px 15px;border-radius:15px}
 #adLab article b{font-size:16px}
 #adLab article span{font-size:12px;font-weight:650}
 #adLab .ad-value{display:grid;grid-template-columns:auto 1fr minmax(62px,auto);align-items:center;gap:9px;margin-top:9px;font-size:13px;color:#66647d;text-align:right}
 #adLab .ad-value:last-child{color:var(--tone)}
 #adLab .ad-bar{height:10px;border-radius:6px;background:#e8e8f2;overflow:hidden}
 #adLab .ad-bar div{height:100%;border-radius:inherit;background:#989cb6}
 #adLab .ad-value:last-child .ad-bar div{background:var(--tone)}
 #adLab .ad-note{color:#994411}
 @container (min-width:540px){#adLab .ad-grid{grid-template-columns:1fr 1.25fr;gap:24px}
 #adLab .ad-list:first-child{position:sticky;top:20px}}
 @container (min-width:780px){
 #adLab .ad-grid{grid-template-columns:minmax(190px,1fr) minmax(0,2.6fr);gap:18px}
 #adLab .ad-list:last-child{grid-template:repeat(3,auto)/repeat(2,minmax(0,1fr));grid-auto-flow:column}
 }
 </style>
 <div class="heading"><h2>광고 성과 시뮬레이션</h2><button type="button">광고 기준값 복원</button></div>
 <small>슬라이더로 광고 실적을 바꿔 보세요. 원본은 유지되고 각 지표의 두 막대는 같은 눈금을 사용해요.</small>
 <div class="ad-grid">
 <div class="ad-list">${ids.map(i=>`<label><span class="ad-row">${fields[i][0]}<output></output></span><input type="range" min="0" max="200" aria-label="${fields[i][0]} 조절"><small></small></label>`).join('')}</div>
 <div class="ad-list" aria-live="polite">${kpis.map(([code,name,n,d],j)=>`<article style="--tone:${['#6841d9','#ba501b','#087962','#2464ba','#a23579','#0c7285'][j]}">
 <div class="ad-row"><b>${code} · ${name}</b><span></span></div>
 <small>${fields[n][0]} ÷ ${fields[d][0]}${scale(kpis[j])===1?'':' × '+format(scale(kpis[j]))}</small>
 ${['기준','조정'].map(t=>`<div class="ad-value">${t}<div class="ad-bar" aria-hidden="true"><div></div></div><strong></strong></div>`).join('')}</article>`).join('')}</div>
 </div>
 <a href="#purchaseFlow" id="showAdFlow">광고 조정값으로 퍼널 보기 ↓</a>
 <small class="ad-note" role="status"></small>
 <small>기준의 0~200%까지 조절할 수 있어요. 비율 차이는 %p로, 비용 차이는 원으로 표시해요. 비용은 줄어들면 초록색으로 표시해요. 분모가 0이거나 입력값이 없으면 —로 표시해요.</small>`
 $('#extras').after(panel)
 const controls=[...panel.querySelectorAll('label')]
 const charts=panel.querySelectorAll('article')
 function draw(){
  const scenario=values.slice()
  controls.forEach((label,j)=>{
   const i=ids[j],slider=label.querySelector('input')
   const value=values[i]===null?null:Math.round((values[i]||fields[i][2])*Number(slider.value)/100)
   scenario[i]=value
   const caption=value===null?'입력 필요':format(value)+fields[i][1]
   label.querySelector('output').textContent=caption
   slider.setAttribute('aria-valuetext',caption)
  })
  adFlow=scenario.slice(0,4)
  if($('#flowSource').selectedIndex===1)flow()
  charts.forEach((chart,j)=>{
   const m=kpis[j],base=result(m),next=ratio(scenario[m[2]],scenario[m[3]],scale(m))
   const max=Math.max(base,next)
   const bars=chart.querySelectorAll('.ad-bar div')
   const labels=chart.querySelectorAll('strong')
   ;[base,next].forEach((v,k)=>{
    labels[k].textContent=m[0]==='CVR'&&(k?scenario:values)[1]===0?'계산 불가':display(v,m[4])
    bars[k].style.width=(max&&v!==null?v/max*100:0)+'%'
   })
   const cost=m[4]==='원'
   const delta=next-base,tag=chart.querySelector('span')
   const same=Math.abs(delta)<1e-10
   tag.textContent=base===null||next===null?'비교 불가':same?'기준과 동일':(delta>0?'+':'−')+display(Math.abs(delta),cost?'원':'%p')
   tag.style.color=base===null||next===null||same?'var(--muted)':(cost?delta<0:delta>0)?'#087962':'#b54128'
  })
  panel.querySelector('.ad-note').textContent=[[1,0],[3,1]].filter(([n,d])=>scenario[d]!==null&&scenario[n]>scenario[d]).map(([n,d])=>fields[n][0]+' 값이 '+fields[d][0]+'보다 커요.').join(' ')
 }
 function restore(){
  controls.forEach((label,j)=>{
   const i=ids[j],v=values[i],slider=label.querySelector('input')
   slider.disabled=v===null
   slider.value=v?100:0
   label.querySelector('small').textContent=v===null?'데이터 입력에서 값을 입력하세요':`기준 ${format(v)}${fields[i][1]}`+(v===0?` · 최대 ${format(fields[i][2]*2)}${fields[i][1]}`:'')
  })
  draw()
 }
 panel.querySelector('button').onclick=restore
 panel.addEventListener('input',draw)
 return restore
}
const resetRevenueLab=createRevenueLab()
const resetAdLab=createAdLab()
$('#showAdFlow').onclick=()=>{
 $('#flowSource').selectedIndex=1
 $('#funnelView').click()
 requestAnimationFrame(()=>$('#purchaseFlow').scrollIntoView({block:'start'}))
}
function update(){
 resetRevenueLab()
 resetAdLab()
 $('#status').textContent=sample?'예시 데이터':mixed?'예시 수정 중':'직접 입력'
 $('#mode').textContent=sample?'예시 직접 입력 →':mixed?'예시를 비우고 시작하기':'예시 데이터 불러오기'
 document.querySelectorAll('.metric strong').forEach((el,i)=>{
 const value=i===2&&values[1]===0?'계산 불가':display(result(metrics[i]),metrics[i][4])
 el.textContent=value
 el.classList.toggle('long',value.length>10)
 })
 $('#warning').textContent=[[1,0],[2,1],[3,4],[6,5]].filter(([a,b])=>values[b]!==null&&values[a]>values[b]).map(([a,b])=>fields[a][0]+' 값이 '+fields[b][0]+'보다 커요. 집계 범위를 확인해 주세요.').join(' ')
 flow()
 if(typeof report==='function')report()

}
function refresh(){inputs.forEach((el,i)=>el.value=values[i]===null?'':format(values[i]));update()}
refresh()
$('#export').onclick=()=>{
 const rows=[['구분','항목','값','단위','계산식'],...fields.map((f,i)=>['입력',f[0],values[i],f[1],'']),...metrics.map(m=>['결과',m[0]+' '+m[1],result(m)?.toFixed(6),m[4],formula(m)])]
 const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(row=>row.map(x=>'"'+(x??'')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 const a=document.createElement('a');a.href=url;a.download='market_hub_'+$('#status').textContent+'.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function active(){
 document.querySelectorAll('nav a[data-icon]').forEach(a=>{
 if(a.hash===(location.hash||'#home'))a.setAttribute('aria-current','location')
 else a.removeAttribute('aria-current')
 })
}
window.addEventListener('hashchange',active)
active()

$('#dataForm').onsubmit=e=>e.preventDefault()
window.addEventListener('pagehide',()=>{
 if(modal.open)modal.close()
 $('#details').replaceChildren()
 sample=true
 mixed=false
 values=fields.map(f=>f[2])
 refresh()
})
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
