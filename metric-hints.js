(function setupHints(){
 const explanations={
  CTR:['Click-Through Rate','광고가 노출된 횟수 중 링크를 클릭한 비율이에요.'],
  'LPV율':['Landing Page View Rate','광고 링크 클릭 중 도착 페이지가 실제로 열린 비율이에요.'],
  CVR:['Conversion Rate','여기서는 광고 링크 클릭 수 대비 광고 구매 건수의 비율이에요.'],
  AOV:['Average Order Value','주문 한 건당 평균 결제 금액이에요.'],
  ROAS:['Return on Ad Spend','광고비 대비 광고 전환매출의 비율이에요. 400%라면 광고비 1원당 매출이 4원이에요.'],
  CPC:['Cost per Click','광고 링크 클릭 한 번에 든 평균 비용이에요.'],
  CPM:['Cost per Mille','광고를 1,000회 노출하는 데 든 평균 비용이에요.'],
  CPA:['Cost per Action / Cost per Acquisition','목표 행동 한 건에 든 평균 광고비예요. 여기서는 광고 구매 한 건을 기준으로 해요.'],
  RPV:['Revenue per Visitor','전체 매출을 구매하지 않은 사람까지 포함한 방문자 수로 나눈 값이에요.']
 }
 const tip=document.createElement('div')
 tip.id='metricHint'
 tip.setAttribute('role','tooltip')
 tip.hidden=true
 tip.innerHTML='<b lang="en"></b><div></div>'
 document.body.append(tip)
 let current=null,pinned=false,timer
 function close(){
  clearTimeout(timer)
  if(current)(current.closest('.metric')||current).removeAttribute('aria-describedby')
  current=null
  pinned=false
  tip.hidden=true
 }
 function show(el,code,lock=false){
  if(el===current&&!lock){clearTimeout(timer);return}
  close()
  current=el
  pinned=lock
  const [english,meaning]=explanations[code]
  tip.firstChild.textContent=english
  tip.lastChild.textContent=meaning
  const host=el.closest('dialog')||document.body
  if(tip.parentElement!==host)host.append(tip)
  tip.hidden=false
  ;(el.closest('.metric')||el).setAttribute('aria-describedby',tip.id)
  const r=el.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
  const x=Math.max(10,Math.min(r.left+(r.width-w)/2,document.documentElement.clientWidth-w-10))
  const y=r.top>=h+12?r.top-h-8:r.bottom+8
  tip.style.left=x+'px'
  tip.style.top=Math.max(6,Math.min(y,innerHeight-h-6))+'px'
 }
 function leave(){
  if(!pinned)timer=setTimeout(close,160)
 }
 tip.onpointerenter=()=>clearTimeout(timer)
 tip.onpointerleave=leave
 function bind(el,code,card){
  el.classList.add('hintWord')
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(el,code)})
  el.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'&&current===el)leave()})
  const focus=card||el
  focus.addEventListener('focus',()=>{if(focus.matches(':focus-visible'))show(el,code)})
  focus.addEventListener('blur',()=>{if(current===el)close()})
  el.addEventListener('click',e=>{
   e.stopPropagation()
   if(current===el&&pinned)close()
   else show(el,code,true)
  })
  if(card)el.setAttribute('aria-label',code+' '+explanations[code][0])
  else el.setAttribute('aria-label',code+' 용어 설명')
 }
 document.querySelectorAll('.metric b').forEach(el=>{
  const code=el.textContent
  if(explanations[code])bind(el,code,el.closest('button'))
 })
 const pattern=/\b(?:CTR|CVR|AOV|ROAS|CPC|CPM|CPA|RPV)\b|LPV율/g
 function decorate(container){
  const walker=document.createTreeWalker(container,NodeFilter.SHOW_TEXT)
  const nodes=[]
  while(walker.nextNode())if(!walker.currentNode.parentElement.closest('button,select,svg,.hintWord'))nodes.push(walker.currentNode)
  for(const node of nodes){
   const text=node.data,parts=[]
   let start=0
   for(const m of text.matchAll(pattern)){
    const btn=document.createElement('button')
    btn.type='button'
    btn.textContent=m[0]
    bind(btn,m[0])
    parts.push(text.slice(start,m.index),btn)
    start=m.index+m[0].length
   }
   if(parts.length)node.replaceWith(...parts,text.slice(start))
  }
 }
 document.querySelectorAll('#adLab article b').forEach(decorate)
 for(const root of document.querySelectorAll('#report > div,#details')){
  const refresh=()=>{
   observer.disconnect()
   if(current&&!current.isConnected)close()
   decorate(root)
   observer.observe(root,{childList:true,subtree:true})
  }
  const observer=new MutationObserver(refresh)
  refresh()
 }
 document.addEventListener('pointerdown',e=>{if(current&&!current.contains(e.target)&&!tip.contains(e.target))close()},true)
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&current){e.preventDefault();close()}
 },true)
 document.addEventListener('scroll',close,true)
 window.addEventListener('resize',close)
 document.addEventListener('close',close,true)
 document.addEventListener('click',e=>{if(current&&e.target.closest('.metric')&&!current.contains(e.target))close()},true)
})()
