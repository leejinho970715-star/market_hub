(()=>{
 const page=document.createElement('section')
 page.id='kpiPage'
 page.hidden=true
 const today=new Date().toLocaleDateString('sv-SE')
 const editor=document.createElement('div')
 editor.className='kEntry'
 editor.innerHTML=`<div class="kFlex"><b>광고별 실적</b><a href="#kpi">KPI 대시보드 ↗</a></div>
 <small>공개용 별칭만 사용하세요. 분류는 검색하거나 직접 입력할 수 있어요. 비워 두면 미분류로 집계해요. 같은 실적을 중복 입력하지 마세요.</small>
 <label>실적 날짜<input type="date" id="kDate" required min="1900-01-01" max="9999-12-31"></label>
 <label>캠페인명<input id="kCampaign" autocomplete="off" maxlength="32" placeholder="예시 · 봄맞이 행사" list="kNames"></label><datalist id="kNames"></datalist>
 <label>소재명<input id="kCreative" autocomplete="off" maxlength="32" placeholder="예시 · 영상 A" list="kAds"></label><datalist id="kAds"></datalist>`
 $('#dataForm').before(editor)
 editor.insertAdjacentHTML('afterend','<div class="kLive"><b>실시간 KPI</b><strong id="kQuick"></strong><small id="kLiveText"></small><a href="#kpi">KPI 미리보기 ↗</a></div>')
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
 <label>데이터<select id="kSource"><option>예시 데이터</option><option>등록 기록</option><option>실시간 연동</option></select></label>
 <label>시작일<input type="date" id="kFrom"></label><label>종료일<input type="date" id="kTo"></label>
 <label>캠페인<select id="kFilter"></select></label><label>소재<select id="kSub"></select></label>
 <button id="kAll">전체 보기</button></div>
 <div id="kNotice" role="status" hidden></div><div id="kBody"></div>
 <p class="kFoot">새로고침하거나 페이지를 떠나면 기록이 사라져요. 공개용 별칭과 가상 수치만 사용하세요. 합계에 필요한 값이 하나라도 비어 있으면 해당 지표는 —로 표시해요.</p>`
 const names=['#kDate','#kCampaign','#kCreative','#kRepeat','#kCost'].map($)
 const [date,campaign,creative,repeat,cost]=names
 date.value=today
 const source=$('#kSource'),filter=$('#kFilter'),sub=$('#kSub'),from=$('#kFrom'),to=$('#kTo')
 const catalog={"유입 경로":{"검색·탐색":"자연 검색|유료 검색|브랜드 검색|쇼핑 검색|이미지 검색|지도·지역 검색|앱스토어 검색|AI 검색·추천","소셜·콘텐츠":"자연 소셜|유료 소셜|커뮤니티|블로그|카페|인플루언서|숏폼 영상|일반 영상|라이브 방송|팟캐스트","광고·외부 추천":"디스플레이 광고|동영상 광고|네이티브 광고|제휴 링크|외부 사이트 추천|언론 보도|가격 비교|리워드 광고|쇼핑몰 추천","메시지·직접 방문":"직접 유입|이메일|뉴스레터|문자 메시지|메신저|앱 푸시|웹 푸시|앱 내 배너|딥링크","오프라인·기타":"QR 코드|오프라인 매장|행사·전시|친구 추천|인쇄물|옥외 광고|기타 경로"},"캠페인 유형":{"인지·도달":"브랜드 인지도|도달 확대|노출 확대|브랜드 검색|신제품 출시|브랜드 리뉴얼|영상 조회|영상 완주","유입·참여":"신규 유입|웹사이트 방문|랜딩 조회|게시물 참여|팔로워 확보|채널 구독|콘텐츠 확산|이벤트 참여|앱 설치|앱 재참여","리드·상담":"잠재고객 확보|회원가입|상담 신청|견적 요청|무료 체험|자료 다운로드|세미나 신청|예약 유도|매장 방문|전화 연결","판매·전환":"구매 전환|신규 고객 구매|장바구니 추가|결제 유도|카탈로그 판매|정기 구독|매출 극대화|라이브 판매|사전 예약|쿠폰 발급|시즌 프로모션|한정 특가","재방문·관계":"리타기팅|장바구니 리타기팅|재구매|휴면 고객 복귀|이탈 방지|온보딩|충성 고객 관리|추천인 모집|업셀링|교차 판매|기타 유형"},"소재 종류":{"이미지·배너":"단일 이미지|피드 이미지|스토리 이미지|가로 배너|세로 배너|정사각 배너|반응형 배너|애니메이션 GIF|HTML5 배너|제품 사진|인포그래픽|일러스트|전후 비교 이미지","영상·오디오":"숏폼 영상|릴스|쇼츠|스토리 영상|피드 영상|롱폼 영상|인스트림 영상|범퍼 광고|라이브 영상|제품 시연|사용 후기 영상|튜토리얼 영상|모션 그래픽|인터뷰 영상|오디오 광고","텍스트·메시지":"검색 문구|텍스트 링크|블로그 글|기사형 콘텐츠|리뷰 글|이메일 본문|뉴스레터|문자 메시지|메신저 카드|푸시 알림","복합·참여형":"캐러셀|카드뉴스|컬렉션|상품 카탈로그|쇼핑 피드|리드 양식|퀴즈·설문|체험형 광고|플레이어블 광고|AR 필터|사용자 제작 콘텐츠|인플루언서 콘텐츠|기타 소재"},"광고 매체":{"국내 검색·콘텐츠":"네이버 검색광고|네이버 성과형 디스플레이|네이버 쇼핑|네이버 블로그|네이버 카페|네이버 밴드|다음 검색|카카오모먼트|카카오톡|카카오 채널|카카오스토리|브런치스토리|티스토리|당근|토스|블라인드|에브리타임","글로벌 검색·소셜":"Google 검색|Google 디스플레이|Google 쇼핑|Google 앱 광고|YouTube|Instagram|Facebook|Meta Audience Network|Threads|TikTok|X (Twitter)|LinkedIn|Pinterest|Reddit|Snapchat|Microsoft Bing|LINE|WeChat|Weibo|Baidu|Yahoo! JAPAN","쇼핑·배달":"쿠팡|11번가|G마켓|옥션|SSG.COM|카카오쇼핑|오늘의집|무신사|지그재그|에이블리|올리브영|배달의민족|요기요|Amazon|Shopee|Lazada|Rakuten","영상·음악·앱":"넷플릭스|티빙|웨이브|Spotify|팟캐스트|Apple Ads|Google Play|AdMob|AppLovin|Unity Ads|크리테오|모비온|애드핏","자체·제휴·오프라인":"자사 웹사이트|자사 앱|자사 쇼핑몰|이메일|SMS·LMS|앱 푸시|제휴 사이트|언론사|커뮤니티|인플루언서 채널|TV|라디오|신문·잡지|지하철|버스|옥외 전광판|매장|전시·행사|광고 매체 없음|기타 매체"}}
 const dimensions=Object.keys(catalog)
function categoryBox(key,i,filterOnly){
 const root=document.createElement('div')
 root.className='categoryBox'
 const id=(filterOnly?'kFacet':'kDim')+i
 const placeholder=filterOnly?'전체 '+key:'검색 또는 직접 입력'
 root.innerHTML=`<label for="${id}">${key}</label>
 <div class="catField"><input id="${id}" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="${id}List" placeholder="${placeholder}" autocomplete="off" spellcheck="false" maxlength="40">
 <button type="button" aria-label="${key} 목록 열기" tabindex="-1">⌄</button></div>
 <div class="catPopup" hidden><div id="${id}List" role="listbox" aria-label="${key} 선택"></div><small role="status"></small></div>`
 const input=root.querySelector('input'),toggle=root.querySelector('button'),popup=root.querySelector('.catPopup')
 const list=popup.firstElementChild,status=popup.lastElementChild
 const base=Object.entries(catalog[key]).flatMap(([g,s])=>s.split('|').map(value=>({g,value})))
 const normalize=s=>s.toLowerCase().replace(/[\s._·-]/g,'')
 const clean=s=>s.trim().replace(/\s+/g,' ')
 let available=[],selected='',previous='',index=-1,shown=[]
 const choices=()=>{
  if(filterOnly)return available.map(value=>({g:'',value}))
  const extras=[...new Set(records.map(row=>row.tags[i]))].filter(x=>x!=='미분류'&&!base.some(b=>b.value===x))
  return [...extras.map(value=>({g:'직접 입력한 항목',value})),...base]
 }
 const matching=raw=>choices().find(o=>normalize(o.value)===normalize(raw))?.value
 const valid=s=>/^[\p{L}\p{N}][\p{L}\p{N} ._·()&+/-]*$/u.test(s)&&!/\d{7}/.test(s.replace(/\D/g,''))
 function close(){
  input.setAttribute('aria-expanded','false')
  input.removeAttribute('aria-activedescendant')
  popup.hidden=true
  list.replaceChildren()
  status.textContent=''
  index=-1
 }
 function commit(value){
  previous=selected=value
  input.value=value
  close()
  if(filterOnly)filters()
  else updateLive()
 }
 function highlight(j){
  if(!shown.length)return
  index=(j+shown.length)%shown.length
  const els=list.querySelectorAll('[role=option]')
  els.forEach((e,n)=>e.setAttribute('aria-selected',n===index))
  const active=els[index]
  input.setAttribute('aria-activedescendant',active.id)
  active.scrollIntoView({block:'nearest'})
 }
 function show(raw=''){
  const q=normalize(raw),term=clean(raw)
  shown=choices().filter(({g,value})=>normalize(value).includes(q)||normalize(g).includes(q))
  const count=shown.length
  if(!term)shown.unshift({g:'',value:'',caption:filterOnly?placeholder:'미분류'})
  if(!filterOnly&&term&&!matching(term)&&valid(term))shown.push({g:'',value:term,caption:`＋ “${term}” 직접 입력`})
  index=-1
  list.replaceChildren()
  let heading=''
  shown.forEach(({g,value,caption},j)=>{
   if(g&&heading!==g){
    const title=document.createElement('div')
    title.className='catHeading'
    title.textContent=g
    list.append(title)
   }
   heading=g
   const option=document.createElement('div')
   option.id=id+'Opt'+j
   option.setAttribute('role','option')
   option.setAttribute('aria-selected',String(value===selected))
   option.textContent=caption||value
   if(caption&&value)option.className='catNew'
   option.onclick=()=>commit(value)
   list.append(option)
  })
  input.removeAttribute('aria-activedescendant')
  input.setAttribute('aria-expanded','true')
  popup.hidden=false
  const rect=input.getBoundingClientRect()
  popup.classList.toggle('catUp',rect.bottom>innerHeight-265&&rect.top>265)
  status.textContent=filterOnly?(count?count+'개 항목':'일치하는 기록이 없어요.'):(term&&!valid(term)&&!matching(term)?'개인정보 없이 짧은 분류명을 입력하세요.':count+'개 일치 · 목록에 없으면 직접 입력하세요.')
  list.scrollTop=0
 }
 input.onfocus=()=>{previous=input.value;input.select();show()}
 input.onclick=()=>{if(popup.hidden){previous=input.value;input.select();show()}}
 input.oninput=()=>{if(popup.hidden)previous=selected;show(input.value)}
 input.onblur=()=>{
  if(filterOnly)input.value=selected
  else {input.value=matching(input.value)||clean(input.value);selected=input.value}
  close()
 }
 root.onmousedown=e=>{if(e.target!==input&&e.target.tagName!=='LABEL')e.preventDefault()}
 toggle.onclick=()=>{
  if(!popup.hidden){close();return}
  input.focus()
  input.select()
  show()
 }
 input.onkeydown=e=>{
  if(e.isComposing||e.keyCode===229)return
  if(e.key==='Escape'&&!popup.hidden){e.preventDefault();input.value=filterOnly?selected:previous;close();if(!filterOnly)updateLive()}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault()
   if(popup.hidden)show()
   highlight(index<0?(e.key==='ArrowDown'?0:shown.length-1):index+(e.key==='ArrowDown'?1:-1))
  }
  if(e.key==='Enter'&&!popup.hidden){
   e.preventDefault()
   if(index>=0)commit(shown[index].value)
   else if(!input.value.trim())commit('')
   else if(matching(input.value))commit(matching(input.value))
   else if(shown.length===1||(!filterOnly&&shown.length===2&&shown.at(-1).caption))commit(shown[0].value)
   else if(!filterOnly&&valid(clean(input.value)))commit(clean(input.value))
  }
 }
 return {root,get value(){return filterOnly?selected:matching(input.value)||clean(input.value)||'미분류'},
  set value(x){selected=x;input.value=x;previous=x;close()},
  setOptions(values){available=[...new Set(values)];if(!available.includes(selected))this.value=''},
  isValid(){return !!matching(input.value)||valid(this.value)}}
}
 const selectors=dimensions.map((key,i)=>{
  const input=categoryBox(key,i,false),facet=categoryBox(key,i,true)
  editor.append(input.root)
  $('#kAll').before(facet.root)
  return {input,facet,key}
 })
 const examples=[
 ['유료 소셜','신규 유입','릴스','Instagram'],
 ['유료 소셜','신규 유입','피드 이미지','Facebook'],
 ['디스플레이 광고','장바구니 리타기팅','반응형 배너','Google 디스플레이'],
 ['유료 검색','브랜드 검색','검색 문구','네이버 검색광고'],
 ['유료 검색','브랜드 검색','검색 문구','Google 검색']
 ]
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
  demo.push({tags:examples[i],date:'2026-11-'+['02','09','16','23'][w],c,s,v:[18000+i*2000,click,Math.round(click*(.7+.04*i)),5+i+w,8+i+w,sales,rev,spend,null,null,null,Math.round(sales*(.22+w*.105)),Math.round(sales*.44)]})
 })
 const norm=x=>x.normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ')
 const sameKey=(a,b)=>a.date===b.date&&norm(a.c)===norm(b.c)&&norm(a.s)===norm(b.s)&&a.tags.every((x,i)=>norm(x)===norm(b.tags[i]))
 let draft=null,warning='',collision=null,standalone=false
 const dataset=()=>{
  if(source.selectedIndex===0)return demo
  if(source.selectedIndex===1||!draft)return records
  if(standalone)return [draft]
  const replaced=editing||collision
  return [...records.filter(r=>r!==replaced),draft]
 }
 function updateLive(changed=true){
  draft=null;warning='';collision=null;standalone=false
  const filled=values.slice(0,8).some(x=>x!==null)
  if(filled&&(!sample||editing||changed)){
   const entry=readEntry(true)
   if(typeof entry==='string')warning=entry
   else{
    draft=entry
    collision=records.find(r=>r!==editing&&sameKey(r,draft))||null
    standalone=draft.unnamed||Boolean(editing&&collision)||((sample||mixed)&&records.length>0&&!collision)
   }
  }else if(editing)warning='수치를 입력하면 수정 미리보기가 표시돼요.'
  source.selectedIndex=draft||warning?2:records.length||!sample?1:0
  const note=warning||(!draft?'수치를 입력하면 KPI에 바로 반영돼요. 여러 실적을 비교하려면 아래에서 추가하세요.':
   editing&&collision?'다른 기록과 중복되어 현재 입력만 표시해요. 날짜나 분류를 확인하세요.':
   standalone&&draft.unnamed?'현재 입력만 미리 보고 있어요. 합산하려면 캠페인명과 소재명을 입력하세요.':
   standalone?'예시 수치가 포함되어 현재 입력만 표시해요.':
   collision?'같은 기록이 있어 미리보기에서만 교체했어요. 기록을 변경하려면 등록 기록에서 수정하세요.':
   editing?'수정 중인 값으로 기존 기록 1건을 대체해 계산해요.':
   '미등록 실적 1건을 포함해 계산해요. 아래에서 실적을 추가하면 기록으로 전환돼요.')
  $('#kLiveText').textContent=note
  $('#kQuick').textContent=draft?'광고비 '+won(draft.v[7])+' · ROAS '+pct(draft.v[6],draft.v[7]):''
  $('#kNotice').textContent=(sample||mixed)&&draft?'예시 수치 포함 · '+note:note
  if(changed)$('#kMessage').textContent=''
  filters(true)
 }
 $('#editor').addEventListener('input',e=>{
  if(e.target.matches('input:not([type=range])'))updateLive()
 })

 const option=(el,list,placeholder)=>{
  const old=el.value
  el.replaceChildren(new Option(placeholder,''))
  for(const name of new Set(list))el.add(new Option(name,name))
  if(list.includes(old))el.value=old
 }
 function filters(reset=false){
  if(reset)filter.value=sub.value=from.value=to.value=''
  selectors.forEach(({facet,key},i)=>{
   if(reset)facet.value=''
   facet.setOptions(dataset().map(r=>r.tags[i]).sort((a,b)=>a.localeCompare(b,'ko')))
  })
  option(filter,dataset().map(r=>r.c),'전체 캠페인')
  option(sub,dataset().filter(r=>!filter.value||filter.value===r.c).map(r=>r.s),'전체 소재')
  render()
 }
 function sync(){
  $('#kLink').textContent='KPI 대시보드 보기 · 등록 '+records.length+'건 ↗'
  $('#kNames').innerHTML=[...new Set(records.map(r=>r.c))].map(c=>'<option>'+esc(c)+'</option>').join('')
  $('#kAds').innerHTML=[...new Set(records.map(r=>r.s))].map(c=>'<option>'+esc(c)+'</option>').join('')
 }
 function clearEntry(){
  editing=null
  names.forEach(el=>el.value='')
  selectors.forEach(({input})=>input.value='')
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
  updateLive(false)
 }
 $('#kCancel').onclick=blank
 for(const btn of [$('#reset'),$('#mode')]){
  const original=btn.onclick
  btn.onclick=()=>{const old=values;original();if(old!==values){clearEntry();updateLive(false)}}
 }
 function readEntry(preview=false){
  const c=campaign.value.trim(),s=creative.value.trim()
  if(!date.checkValidity()||(!preview&&(!c||!s)))return '날짜와 캠페인명, 소재명을 입력하세요.'
  if([c,s].filter(Boolean).some(x=>!/^([가-힣a-zA-Z0-9][가-힣a-zA-Z0-9 _().·-]*)$/.test(x)||/\d{7}/.test(x.replace(/\D/g,''))))return '개인정보 없이 한글·영문으로 짧은 별칭을 사용하세요.'
  if(!values.slice(0,8).some(n=>n!==null))return '광고 또는 주문 수치를 입력하세요.'
  const opt=[repeat,cost].map(el=>el.value.trim().replaceAll(',',''))
  if(opt.some(x=>!/^\d{0,13}$/.test(x)))return '재구매 매출과 원가는 0 이상의 정수로 입력하세요.'
  const v=values.concat(opt.map(x=>x===''?null:Number(x)))
  if(v[11]!==null&&(v[5]===null||v[11]>v[5]))return '총매출을 입력하고 재구매 매출이 총매출 이하인지 확인하세요.'
  const invalid=selectors.find(({input})=>!input.isValid())
  if(invalid)return invalid.key+' 항목에는 개인정보 없이 문자로 시작하는 공개용 별칭을 입력하세요.'
  const row={date:date.value,c:c||'캠페인 미지정',s:s||'소재 미지정',unnamed:!c||!s,v,tags:selectors.map(({input})=>input.value)}
  return row
 }
 function save(){
  const row=readEntry()
  if(typeof row==='string')return row
  const {c,s}=row
  if(records.some(r=>r!==editing&&sameKey(r,row)))return '같은 날짜·캠페인·소재·분류의 기록이 있어요. KPI 대시보드의 등록 기록에서 수정하세요.'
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
  const rows=dataset().filter(r=>selectors.every(({facet},i)=>!facet.value||r.tags[i]===facet.value)&&(!from.value||r.date>=from.value)&&(!to.value||r.date<=to.value)&&(!filter.value||filter.value===r.c)&&(!sub.value||sub.value===r.s)).sort((a,b)=>a.date.localeCompare(b.date))
  const out=$('#kBody')
  $('#kNotice').hidden=source.selectedIndex!==2
  if(source.selectedIndex===2&&!draft&&!warning)$('#kNotice').textContent='아직 입력 중인 실적이 없어요. 등록 기록만 표시해요.'
  $('#kPeriod').textContent=source.options[source.selectedIndex].textContent+' · '+rows.length+'건'+(rows.length?'  /  '+rows[0].date+' ~ '+rows.at(-1).date:'')
  if(!rows.length){
   out.innerHTML='<section class="box kWide">'+(from.value&&to.value&&from.value>to.value?'시작일을 종료일보다 앞서게 설정하세요.':'해당 조건의 실적이 없어요. 필터를 바꾸거나 전체 보기를 누르거나 실적을 추가하세요.')+' <a href="#editor">실적 입력 ↗</a></section>'
   return
  }
  const a=summary(rows),campaigns=sorted(group(rows,r=>r.c)),ads=sorted(group(rows,r=>r.c+' / '+r.s)),weeks=group(rows,monday)
  const stats=[['총 주문 매출',won(a.sales),a.orders===null?'주문 수 미입력':format(a.orders)+'건 주문'],['총 주문 마진',won(a.margin),'광고비 차감 전'],['총 광고 지출액',won(a.spend),campaigns.length+'개 캠페인'],['전체 광고 ROAS',display(a.roas),'전환매출 '+won(a.rev)]]
  const items=mode==='캠페인'?campaigns:mode==='소재'?ads:sorted(group(rows,r=>r.tags[dimensions.indexOf(mode)]))
  const peak=Math.max(100,...items.map(x=>x.roas))
  const bars=items.map(x=>`<div class="kBar"><div class="kFlex"><span>${esc(x.name)}</span><b>${display(x.roas)}</b></div><div><i style="width:${100*x.roas/peak}%;background:${x.roas<100?'#eb805c':'#6951db'}"></i></div><small>광고비 ${won(x.spend)} · 전환매출 ${won(x.rev)}</small></div>`).join('')
  const valid=items.filter(x=>x.roas!==null)
  const top=valid[0],low=valid.at(-1)
  const notes=[top?esc(top.name)+'의 ROAS가 '+display(top.roas)+'로 가장 높아요.':'광고비와 전환매출이 모두 있어야 효율을 비교할 수 있어요.',valid.length>1?'최고와 최저의 차이는 '+format(top.roas-low.roas)+'%p예요. 최저 항목은 '+esc(low.name)+'입니다.':'같은 기간의 다른 실적을 추가하면 효율 차이를 비교할 수 있어요.',low&&low.roas<100?esc(low.name)+'의 전환매출이 광고비보다 낮아요. 구매 전환율과 광고 소재를 먼저 점검하세요.':'예산을 늘리기 전에 원가와 구매 건수도 함께 확인하세요.']
  out.innerHTML=`<div class="kStats">${stats.map(([name,value,detail],i)=>'<div><div class="kStatHead"><span>'+name+'</span><img alt="" width="64" height="64" src="assets/'+['bag.png','coin.png','cpm.svg','chart.png'][i]+'"></div><b>'+value+'</b><small>'+detail+'</small></div>').join('')}</div>
  <section class="box"><h2>주별 주문 매출</h2><small>월요일 시작 · 기록이 있는 주만 표시</small>${trend(weeks)}</section>
  <section class="box"><div class="kFlex"><h2>${mode}별 ROAS</h2><select id="kSwitch" aria-label="ROAS 비교 기준">${['캠페인','소재',...dimensions].map(n=>'<option '+(n===mode?'selected':'')+' value="'+n+'">'+n+'별 보기</option>').join('')}</select></div><div class="kBars">${bars}</div></section>
  <section class="box kWide"><h2>성과 요약과 다음 행동</h2>${notes.map((s,i)=>'<p class="kNote"><b>'+['성과','비교','제안'][i]+'</b>'+s+'</p>').join('')}<small>ROAS는 전환매출 합계 ÷ 광고비 합계 × 100이에요. 100% 미만은 주황색으로 표시하며, 순이익과는 달라요.</small></section>
  ${dimensions.includes(mode)?efficiency(mode,items):''}${efficiency('캠페인',campaigns)}${efficiency('소재',ads)}
  ${source.selectedIndex?'<section class="box kWide"><h2>입력 기록 관리</h2>'+table(['실적 날짜','캠페인','소재',...dimensions,'주문 매출','관리'],rows.map(r=>[r.date,esc(r.c),esc(r.s),...r.tags.map(esc),won(r.v[5]),r===draft?'<a href="#editor">입력 중 ↗</a>':'<button data-edit="'+records.indexOf(r)+'">수정</button> <button data-remove="'+records.indexOf(r)+'">삭제</button>']))+'</section>':''}`
  $('#kSwitch').onchange=e=>{mode=e.target.value;render()}
 }
 $('#kBody').onclick=e=>{
  const {edit,remove}=e.target.dataset
  if(edit!==undefined){
   const r=records[edit]
   if(!confirm('입력란을 이 기록으로 바꿀까요? 추가하지 않은 값은 사라져요.'))return
   editing=r
   selectors.forEach(({input},i)=>input.value=r.tags[i])
   names.forEach((el,i)=>el.value=[r.date,r.c,r.s,r.v[11],r.v[12]][i]??'')
   values=r.v.slice(0,11)
   sample=mixed=false
   refresh()
   updateLive()
   $('#kSave').textContent='KPI 기록 수정'
   $('#kCancel').hidden=false
   $('#kMessage').textContent='기록 수정 중'
   location.hash='editor'
  }
  if(remove!==undefined&&confirm('선택한 기록을 삭제할까요? 복구할 수 없어요.')){
   if(editing===records[remove])blank()
   records.splice(Number(remove),1)
   sync();updateLive(false)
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
  if(on){if(draft||warning)source.selectedIndex=2;filters(true)}
  requestAnimationFrame(()=>{
   window.ScrollTrigger?.refresh()
   if(on||location.hash==='#home')window.scrollTo({top:0,behavior:'instant'})
   else if(['#editor','#analysis','#purchaseFlow'].includes(location.hash))$(location.hash).scrollIntoView({behavior:'instant'})
  })
 }
 window.addEventListener('hashchange',route)
 window.addEventListener('load',route,{once:true})
 window.addEventListener('pagehide',()=>{
  records.length=0;clearEntry();sync();updateLive(false)
 })
 sync();updateLive(false);route()
})()
