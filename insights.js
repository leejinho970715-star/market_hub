// 분석 문구는 입력값으로만 계산하고, 인과관계는 실험으로 검증하도록 안내한다.
const actions=[
 ['광고 문구와 도착 페이지의 혜택이 일치하는지 확인하세요.','첫 문장에 구체적인 혜택을 넣으면 CTR이 높아질까요?','CVR'],
 ['기기별 로딩 시간, 리디렉션과 조회 이벤트 누락을 확인하세요.','첫 화면 이미지를 압축하면 LPV율이 높아질까요?','CVR'],
 ['결제 단계별 오류와 배송비가 처음 보이는 위치를 확인하세요.','상세 페이지에 배송비를 미리 보여주면 구매 전환율이 높아질까요?','AOV'],
 ['상품별 주문 금액과 배송비 기준을 살펴보세요.','단품 옆에 세트 옵션을 추가하면 객단가가 높아질까요?','구매 전환율'],
 ['광고별 매출 귀속 기간과 상품 원가를 먼저 확인하세요.','광고와 일치하는 상품 상세로 바로 연결하면 ROAS가 높아질까요?','구매 수'],
 ['같은 고객군의 소재별 클릭 비용을 비교하세요.','대표 이미지를 제품 사용 장면으로 바꾸면 CPC가 낮아질까요?','CVR'],
 ['광고 게재 위치별 노출 단가를 나눠 보세요.','게재 위치를 하나 더 허용하면 CPM이 낮아질까요?','CTR'],
 ['유입 경로별 결제 오류를 확인하세요.','비회원 결제를 허용하면 구매당 비용이 낮아질까요?','객단가'],
 ['문의 양식을 직접 작성해 필수 항목을 점검하세요.','선택 가능한 항목 한 개를 빼면 방문자 대비 문의가 늘어날까요?','유효 문의 비율'],
 ['상품 옵션과 장바구니 버튼이 함께 보이는지 확인하세요.','장바구니 버튼을 화면 아래 고정하면 추가율이 높아질까요?','구매 전환율'],
 ['방문자가 자주 보는 상품과 구매 상품을 비교하세요.','상세 페이지에 연관 상품을 보여주면 방문자당 매출이 늘어날까요?','구매 전환율']
]
function priority(){
 const r=metrics.map(result)
 return [0,1,2,4,3].find(i=>r[i]===0) ??
 (r[4]!==null&&r[4]<100?4:r[1]!==null&&r[1]!==100?1:
 [2,4,0,3,1,8,5,6,7,9,10].find(i=>r[i]!==null))
}
function breakdown(i){
 if(i===undefined)return ['데이터를 기다리고 있어요.','광고 노출 수와 링크 클릭 수를 입력하면 클릭률부터 분석할 수 있어요. 분모는 0보다 커야 해요.']
 const m=metrics[i],n=result(m),a=values[m[2]],b=values[m[3]]
 if(i===2&&b===0)return ['CVR 계산 불가','클릭 수가 0이라 구매 전환율에 따른 제안을 보류합니다. 클릭 집계를 확인해 주세요.']
 if(n===null)return [m[0]+' 계산법 · '+formula(m),b===0?fields[m[3]][0]+' 값이 0이라 계산할 수 없어요.':[m[2],m[3]].filter(k=>values[k]===null).map(k=>fields[k][0]).join(', ')+' 항목을 입력해 주세요.']
 const summary=m[0]+' '+display(n,m[4])+' · '+fields[m[3]][0]+' '+format(b)+fields[m[3]][1]+' 대비 '+fields[m[2]][0]+' '+format(a)+fields[m[2]][1]
 const insight=[
  '노출 1,000회당 클릭은 약 '+display(n*10,'회')+'예요. 매체와 기간이 같은 광고끼리 비교하세요.',
  a>b?'조회가 클릭보다 많아요. 반복 조회와 이벤트 중복 여부를 먼저 확인하세요.':a===b?'클릭 수와 조회 수가 같아요. 개별 사용자의 경로는 별도 확인이 필요해요.':'클릭과 조회의 차이는 '+format(b-a)+'회('+display((b-a)/b*100)+')예요. 추적 누락도 가능해 전부 이탈로 볼 수는 없어요.',
  a?'구매 한 건당 약 '+display(b/a,'회')+'의 클릭이 발생했어요. 클릭과 구매의 집계 기간을 맞춰 비교하세요.':'클릭은 있지만 광고 구매는 0건이에요. 구매 이벤트부터 확인하세요.',
  '주문 수가 같고 객단가가 1,000원 오르면 총매출은 '+format(b*1000)+'원 늘어요. 할인 비용도 따로 확인하세요.',
  a<b?'전환매출이 광고비보다 '+format(b-a)+'원 적어요.':a===b?'매출이 광고비와 같아요. 상품 원가는 아직 반영되지 않았어요.':'광고비 1원당 전환매출은 약 '+display(n/100,'원')+'이에요. 순이익은 원가와 수수료를 반영해야 알 수 있어요.'
 ][i]||m[5]
 const [action,hypothesis,guard]=actions[i]
 return [summary,insight,action,hypothesis+' 같은 기간에 대상자를 무작위로 나눠 기존안과 변경안을 비교하고 '+guard+' 지표도 함께 확인하세요.']
}
const sections=['핵심 수치','인사이트','다음 과제','실험 가설']
const team=[
 ['모리','유입',2,'광고가 얼마나 관심을 끌었는지 같이 볼까요?'],
 ['써니','랜딩',3,'클릭한 뒤 페이지가 잘 열렸는지 살펴볼게요.'],
 ['허브','구매',0,'고객이 결제까지 가는 길을 함께 살펴봐요.'],
 ['로지','주문',1,'한 번의 주문이 만드는 매출을 살펴볼게요.'],
 ['코비','광고비',4,'쓴 광고비와 돌아온 매출을 비교해 볼게요.']
]
const owner=i=>[0,1,2,3,4,4,4,4,2,2,3][i]??2
const requested=new URLSearchParams(location.search).get('agent')
let selected=/^[0-4]$/.test(requested)?Number(requested):-1
const focusMetric=()=>selected<0?priority():selected
team.forEach(([name,role,id],i)=>{
 const button=document.createElement('button')
 button.innerHTML='<img src="assets/pal'+id+'.png" alt=""><b>'+name+'</b><span>'+role+'</span>'
 button.onclick=()=>{selected=i;report()}
 $('#agents').append(button)
})
$('#report').innerHTML='<select aria-label="분석할 지표"><option value="-1">자동 선택</option>'+metrics.map((m,i)=>'<option value="'+i+'">'+m[0]+' · '+m[1]+'</option>').join('')+'</select><div></div>'
function report(){
 const i=focusMetric(), k=owner(i), [name,role,id,greeting]=team[k]
 $('#report select').value=selected
 document.querySelectorAll('#agents button').forEach((btn,index)=>btn.setAttribute('aria-pressed',index===k))
 $('#report div').innerHTML='<a class="source" href="#editor">'+$('#status').textContent+' · 입력값 변경 ↗</a><h3>'+name+' · '+role+'</h3><p>'+greeting+'</p>'+breakdown(i).map((s,j)=>'<p><b>'+sections[j]+'</b>'+s+'</p>').join('')
 if($('#launcher')){
  $('#launcher img').src='assets/pal'+id+'.png'
  $('#launcher').title=name+'에게 질문하기'
  $('#launcher').setAttribute('aria-label',name+' 챗봇 열기')
 }
}
$('#report select').onchange=e=>{selected=Number(e.target.value);report()}


function chat(){
 const k=owner(focusMetric()),current=team[k]
 const topics=['성과 요약','실험 추천',...metrics.map(m=>m[0])]
 openDialog('팀에게 물어보기','<section class="connect"><small>질문을 선택하면 이 기기에서만 분석해요. 개인정보나 사내 기밀은 입력하지 마세요.</small></section><div class="messages" role="log"></div><div class="quick" style="flex-wrap:wrap;overflow:auto;max-height:24dvh;flex:none">'+topics.map(t=>'<button>'+t+'</button>').join('')+'</div>')
 const log=$('.messages')
 function add(text,user=false,who=k){
  if(!user){
   const [name,role,id]=team[who]
   const speaker=document.createElement('b')
   speaker.innerHTML='<img alt="" src="assets/pal'+id+'.png">'+name+' · '+role
   log.append(speaker)
  }
  const el=document.createElement('p');el.textContent=text
  if(user)el.className='user'
  log.append(el)
  log.scrollTop=user?log.scrollHeight:el.previousElementSibling.offsetTop
 }
 add('안녕하세요! '+current[1]+' 담당 '+current[0]+'입니다. '+current[3]+' 다른 지표는 담당 친구가 답해 드려요.')
 document.querySelectorAll('.quick button').forEach((btn,j)=>btn.onclick=()=>{
  const idx=j<2?focusMetric():j-2
  log.replaceChildren()
  add(topics[j],true)
  const data=breakdown(idx)
  const summary=metrics.slice(0,5).map(m=>m[0]+' '+(m[0]==='CVR'&&values[1]===0?'계산 불가':display(result(m),m[4]))).join(' · ')
  add(j===0?summary+'\n'+data.slice(0,2).join('\n'):data.map((s,n)=>sections[n]+' · '+s).join('\n\n'),false,owner(idx))
 })
}
document.body.insertAdjacentHTML('beforeend','<button id="launcher" aria-label="허브 챗봇 열기" title="허브에게 질문하기"><img src="assets/pal0.png" alt=""></button>')
$('#ask').onclick=$('#launcher').onclick=chat
report()

