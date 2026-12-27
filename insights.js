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

// 한국어 문자 2-gram TF-IDF 최근접 예문 분류. 사용자 질문은 저장하거나 전송하지 않는다.
const examples=['광고 클릭률 클릭율 노출 대비 클릭 씨티알','랜딩페이지 조회율 랜딩 이탈 이탈률 로딩 어디서 빠져나가 클릭 후 조회','구매율 구매 전환율 결제율 구매가 안돼','주문 금액 객단가 평균 결제','로아스 광고수익률 광고 효율 광고비 대비 매출 광고 수익성','클릭당 비용 클릭 단가','천회 노출 비용 노출 단가','구매당 비용 전환 단가','문의율 상담 신청 문의','장바구니 추가율','방문자당 매출 방문당 매출','요약해줘 핵심 성과 분석 결과 전체 현황 성적 알려줘','개선 대책 가설 실험 추천 다음 할일 인사이트 문제 전략 어떻게 해야 해 테스트']
const clean=s=>s.toLowerCase().replace(/[^a-z가-힣0-9]/g,'')
function grams(s){let t=clean(s);return [...new Set(Array.from(t.slice(1),(_,i)=>t.slice(i,i+2)))]}
const training=examples.map(grams)
function weight(w){return 1+Math.log((training.length+1)/(1+training.filter(a=>a.includes(w)).length))}
function lengthOf(v){return Math.sqrt(v.reduce((n,w)=>n+weight(w)**2,0))}
function classify(q){
 const abbr=metrics.findIndex(m=>clean(q).includes(m[0].toLowerCase().replace('lpv율','lpv')))
 if(abbr>=0)return abbr
 const name=metrics.findIndex(m=>clean(q).includes(clean(m[1])))
 if(name>=0)return name
 const agent=team.findIndex(a=>q.includes(a[0]))
 if(agent>=0)return agent
 if(/클릭률|클릭율/.test(q))return 0
 if(/랜딩|이탈|로딩/.test(q))return 1
 if(/전환율|구매율|결제율/.test(q))return 2
 if(/로아스|광고\s*수익|광고\s*효율/.test(q))return 4
 if(/문의/.test(q))return 8
 if(/장바구니/.test(q))return 9
 if(/실험|가설|테스트|대책|추천|인사이트|개선|어떻게|해볼까|전략/.test(q))return 12
 if(/요약|전체|핵심|성과|결과/.test(q))return 11
 const query=grams(q)
 const scores=training.map(row=>row.filter(w=>query.includes(w)).reduce((s,w)=>s+weight(w)**2,0)/(lengthOf(row)*lengthOf(query)||1))
 const max=Math.max(...scores)
 return max>.066?scores.indexOf(max):-1
}
function answer(q){
 const topic=classify(q)
 if(topic===-1)return '현재 지표 해석과 실험 제안을 도와드려요. “CTR 계산법”, “랜딩 이탈”, “ROAS”, “실험 추천”처럼 질문해 보세요.'
 if(topic===11){
  return metrics.slice(0,5).map(m=>m[0]+' '+display(result(m),m[4])).join(' · ')+'\n'+breakdown(priority()).slice(0,2).join('\n')
 }
 const i=topic===12?(selected<0?priority():selected):topic
 const data=breakdown(i)
 if(i===undefined||data.length<3)return data.join('\n')
 const m=metrics[i]
 if(/계산|공식|뜻|정의|뭐야/.test(q))return m[5]+'\n'+formula(m)+'\n'+formula(m,true)+' ≈ '+display(result(m),m[4])
 return data.map((s,j)=>sections[j]+' · '+s).join('\n\n')
}
function chat(){
 const k=owner(focusMetric()), current=team[k]
 const online=hubAI.connected,history=[]
 let speaker=k,busy=false
 openDialog('팀에게 물어보기','<section class="connect"><div><b>'+$('#status').textContent+' · '+(online?'생성형 AI':'기본 분석')+'</b><button id="connectAI">'+(online?'연결 해제':'✦ 무료 AI 연결')+'</button></div><small>'+(online?'OpenRouter 무료 모델 · 전송 시 입력값과 최근 대화가 공유돼요. 답변의 수치는 확인해 주세요.':'기본 분석은 기기에서 처리해요. 자유로운 대화는 OpenRouter 로그인 후 이용하세요.')+'</small></section><div class="messages" role="log"></div><div class="quick">'+['성과 요약','랜딩 이탈','ROAS','실험 추천'].map(t=>'<button>'+t+'</button>').join('')+'</div><form class="send"><input aria-label="질문" placeholder="예: CVR을 어떻게 높일까?" maxlength="1200" required autocomplete="off"><button class="primary">전송</button></form>')
 $('#connectAI').onclick=()=>{
  if(online){hubAI.disconnect();chat();return}
  openDialog('무료 AI 연결','<p>OpenRouter 계정으로 승인하면 무료 모델로만 대화해요. 요청 한도가 있으며 유료 모델로 자동 전환하지 않아요.</p><p>질문을 보낼 때마다 입력한 수치와 계산 결과, 질문 및 최근 대화 최대 4쌍이 OpenRouter와 선택된 모델 제공사에 전송돼요. 개인정보나 회사 기밀은 입력하지 마세요.</p><p>인증 키는 페이지 메모리에만 보관해요. 새로고침하면 다시 연결해야 해요. 발급한 키는 <a href="https://openrouter.ai/settings/keys" target="_blank" rel="noopener noreferrer">OpenRouter 설정</a>에서 삭제할 수 있어요.</p><button class="primary" id="authorize">동의하고 OpenRouter 연결 ↗</button> <button id="back">기본 분석 유지</button>')
  $('#back').onclick=chat
  $('#authorize').onclick=()=>hubAI.connect().catch(()=>$('#authorize').textContent='브라우저 저장 권한을 확인하고 다시 시도하세요')
 }
 if(window.visualViewport&&!modal.dataset.viewport){
  modal.dataset.viewport='active'
  const viewport=window.visualViewport
  const fitChat=()=>{
   modal.style.setProperty('--visible-height',viewport.height+'px')
   modal.style.setProperty('--visible-offset',viewport.offsetTop+'px')
   modal.classList.toggle('compact',viewport.height<520)
  }
  viewport.addEventListener('resize',fitChat)
  viewport.addEventListener('scroll',fitChat)
  fitChat()
  modal.addEventListener('close',()=>{
   viewport.removeEventListener('resize',fitChat)
   viewport.removeEventListener('scroll',fitChat)
   delete modal.dataset.viewport
   modal.classList.remove('compact')
  },{once:true})
 }
 modal.onclose=()=>{hubAI.abort();modal.onclose=null}
 const log=$('.messages'), input=$('.send input')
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
 async function send(q){
  if(!q.trim()||busy)return
  const t=classify(q)
  add(q,true)
  input.value=''
  if(t>=0&&t<11)speaker=owner(t)
  if(!online){add(answer(q),false,t===12?k:owner(t));return}
  busy=true
  const controls=[...modal.querySelectorAll('.quick button,.send button,#connectAI')]
  controls.forEach(btn=>btn.disabled=true)
  const pending=document.createElement('p')
  pending.textContent=team[speaker][0]+' · 데이터를 살펴보고 있어요…'
  log.append(pending);log.scrollTop=log.scrollHeight
  const question={role:'user',content:q}
  try{
   const response=await hubAI.request(speaker,[...history,question])
   history.push(question,{role:'assistant',content:response})
   add(response,false,speaker)
  }catch(err){
   if(log.isConnected&&modal.open)add((err.name==='AbortError'?'응답 시간이 길어져 중단했어요.':err.name==='TypeError'?'네트워크 연결을 확인해 주세요.':err.message)+'\n\n기본 분석 · '+answer(q),false,speaker)
  }finally{pending.remove();busy=false;controls.forEach(btn=>btn.disabled=false)}
 }
 $('.send').onsubmit=e=>{e.preventDefault();send(input.value)}
 document.querySelectorAll('.quick button').forEach(btn=>btn.onclick=()=>send(btn.textContent))
}
document.body.insertAdjacentHTML('beforeend','<button id="launcher" aria-label="허브 챗봇 열기" title="허브에게 질문하기"><img src="assets/pal0.png" alt=""></button>')
$('#ask').onclick=$('#launcher').onclick=chat
report()
hubAI.resume()
