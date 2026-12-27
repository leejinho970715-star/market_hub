// OpenRouter PKCE. Only the short-lived verifier survives the redirect.
const hubAI=(()=>{
 const root='https://openrouter.ai', storage='market_hub.oauth.v1'
 let token='',controller
 const encoded=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 async function connect(){
  const verifier=encoded(crypto.getRandomValues(new Uint8Array(32)))
  const challenge=encoded(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))))
  sessionStorage.setItem(storage,JSON.stringify({verifier,at:Date.now(),selected}))
  const params=new URLSearchParams({callback_url:location.origin+location.pathname,code_challenge:challenge,code_challenge_method:'S256'})
  location.assign(root+'/auth?'+params)
 }
 async function resume(){
  const params=new URLSearchParams(location.search)
  if(!params.has('code')&&!params.has('error'))return
  const code=params.get('code')
  history.replaceState(null,'',location.pathname+'#analysis')
  try{
   const data=JSON.parse(sessionStorage.getItem(storage))
   sessionStorage.removeItem(storage)
   if(!data||!code||Date.now()-data.at>600000)throw Error()
   const r=await fetch(root+'/api/v1/auth/keys',{method:'POST',headers:{'Content-Type':'application/json'},referrerPolicy:'no-referrer',
    body:JSON.stringify({code,code_verifier:data.verifier,code_challenge_method:'S256'}),signal:AbortSignal.timeout(20000)})
   if(!r.ok)throw Error()
   const payload=await r.json()
   if(!payload.key||typeof payload.key!=='string')throw Error()
   token=payload.key
   selected=data.selected
   report()
   chat()
  }catch{openDialog('연결을 완료하지 못했어요','<p>로그인 취소 또는 인증 만료로 연결되지 않았어요. 기본 분석은 그대로 사용할 수 있어요. 다시 연결하려면 질문하기를 열어 주세요.</p>')}
 }
 async function request(who,messages){
  const [name,role]=team[who]
  const context={
   구분:$('#status').textContent,
   입력:Object.fromEntries(fields.map(([label,unit],i)=>[label+'('+unit+')',values[i]])),
   지표:metrics.map(m=>[m[0],formula(m),display(result(m),m[4])]),
   주의:$('#warning').textContent,
   선택지표:metrics[focusMetric()]?.[0]
  }
  const prompt='당신은 market_hub의 '+role+' 담당 '+name+'입니다. '+team.map(([n,r])=>n+'='+r).join(', ')+
  '. 친근한 한국어로 짧게 대화하세요. 직전 질문과 답을 참고하고, 데이터를 분석할 때 아래 입력과 계산 결과를 우선하세요. null과 —는 미집계이며 0과 다릅니다. 예시나 혼합 데이터는 명시하세요. 누락 데이터, 원인, 업계 평균, 기간 추세, 실험 성과를 지어내지 마세요. 집계 기준이 불명확하면 구체적으로 되물으세요. 심층 분석은 근거 수치, 관찰과 추정의 구분, 우선 과제, 한 변수만 바꾸는 대조군과 실험군, 주 지표와 부작용을 살필 보조 지표를 포함하세요. 단순 질문은 바로 답하세요. 민감한 정보나 키를 요청하지 마세요. 마크다운 표 대신 짧은 문단으로 답하세요. 현재 데이터: '+JSON.stringify(context)
  const ac=new AbortController()
  controller=ac
  const timeout=setTimeout(()=>ac.abort(),60000)
  try{
   const r=await fetch(root+'/api/v1/chat/completions',{method:'POST',signal:ac.signal,referrerPolicy:'no-referrer',
    headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({model:'openrouter/free',messages:[{role:'system',content:prompt},...messages.slice(-9)],max_tokens:1600})})
   if(r.status===401){token='';throw Error('인증이 만료됐어요. 창을 다시 열어 연결해 주세요.')}
   if(r.status===429)throw Error('무료 요청 한도에 도달했어요. 잠시 후 다시 시도해 주세요.')
   if(!r.ok)throw Error('지금 무료 모델을 사용할 수 없어요. 잠시 후 다시 시도해 주세요.')
   const msg=(await r.json()).choices?.[0]?.message?.content
   if(typeof msg!=='string'||!msg.trim())throw Error('모델이 답변을 반환하지 않았어요. 다시 질문해 주세요.')
   return msg.trim()
  }finally{clearTimeout(timeout);if(controller===ac)controller=null}
 }
 function abort(){controller?.abort()}
 function disconnect(){abort();token=''}
 window.addEventListener('pagehide',disconnect)
 return {connect,resume,request,disconnect,abort,get connected(){return Boolean(token)}}
})()
