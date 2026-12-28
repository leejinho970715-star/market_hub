(function glossary(data){
 const groups=['전체'],terms=[]
 for(const row of data.split('\n')){
  if(!row.includes('|')){groups.push(row);continue}
  const [name,aliases,meaning,example,scene]=row.split('|')
  terms.push({name,aliases,meaning,example,scene,group:groups.length-1})
 }
 const colors=['','#6438c9','#1366ac','#08765d','#ac4b1b','#a03273','#0c7081']
 function art(scene){
  const [kind,a,b,c,d,u]=scene.split(' ')
  const label=(x,y,s,size=12,fill='currentColor')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${fill}">${s}</text>`
  const box=(x,y,w,h,r=8,fill='white')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
  let pic=''
  if(kind==='ratio'){
   const pct=Math.round(a/b*100)
   pic=`<circle cx="54" cy="50" r="33" stroke="white" stroke-width="11" fill="none"/><circle cx="54" cy="50" r="33" stroke="currentColor" stroke-width="11" fill="none" pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(-90 54 50)"/>`+label(54,56,pct+'%',17)+label(147,44,c,15)+label(147,65,Number(a).toLocaleString('ko-KR')+' / '+Number(b).toLocaleString('ko-KR'),14)
  }else if(kind==='bars'){
   for(const [i,n,v] of [[0,a,b],[1,c,d]]){
    const y=14+i*40
    pic+=label(36,y+12,n)+box(65,y,130,17)+box(65,y,130*v/Math.max(b,d),17,8,i?'currentColor':'#929ab2')+label(102,y+31,v+u,11)
   }
  }else if(kind==='funnel'){
   pic=[a,b,c].map((s,i)=>box(20+i*24,6+i*31,170-i*48,26,7,i===2?'currentColor':'white')+label(105,24+i*31,s,13,i===2?'white':'currentColor')).join('')
  }else if(kind==='split'){
   pic=`<path d="M105 34V49H57V62M105 49H153V62" fill="none" stroke="currentColor" stroke-width="2"/>`+box(65,6,80,30)+label(105,26,a)+[b,c].map((s,i)=>box(16+96*i,60,82,32,10,'currentColor')+label(57+96*i,81,s,13,'white')).join('')
  }else if(kind==='calc'){
   pic=box(11,10,80,33)+box(119,10,80,33)+label(51,32,a,14)+label(159,32,b,14)+label(105,33,'÷',19)+box(47,55,116,35,12,'currentColor')+label(105,78,c,16,'white')
  }else{
   pic=[a,b,c].map((s,i)=>box(5+i*73,27,54,46,14,i===2?'currentColor':'white')+label(32+i*73,55,s,12,i===2?'white':'currentColor')).join('')+label(68,55,'→',17)+label(141,55,'→',17)
  }
  return `<svg viewBox="0 0 210 100" aria-hidden="true">${pic}</svg>`
 }
 const dialog=document.createElement('dialog')
 dialog.id='lex'
 dialog.setAttribute('aria-labelledby','lexTitle')
 dialog.innerHTML=`<div class="lexTop"><h2 id="lexTitle">마케팅 용어 사전</h2><button aria-label="사전 닫기">×</button></div>
 <input type="search" placeholder="용어 검색  ·  클릭률, ROAS, 재구매" aria-label="마케팅 용어 검색" maxlength="48" autocomplete="off" spellcheck="false">
 <div class="lexFilters">${groups.map(g=>`<button>${g}</button>`).join('')}</div>
 <div class="lexCount" role="status"></div><div class="lexGrid" tabindex="0" aria-label="용어 목록"></div>`
 document.body.append(dialog)
 const input=dialog.querySelector('input'),grid=dialog.querySelector('.lexGrid'),filters=dialog.querySelectorAll('.lexFilters button')
 let active=0
 const normalize=s=>s.toLowerCase().replace(/[\s·/.-]/g,'')
 function render(){
  const q=normalize(input.value)
  const list=terms.filter(t=>(!active||active===t.group)&&normalize(t.name+t.aliases).includes(q))
  filters.forEach((el,i)=>el.setAttribute('aria-pressed',i===active))
  dialog.querySelector('.lexCount').textContent=`${groups[active]}  ·  ${list.length}개`
  grid.innerHTML=list.map(t=>`<article style="--ink:${colors[t.group]}">${art(t.scene)}<h3>${t.name}</h3><p>${t.meaning}</p><p class="lexExample"><b>예시</b> ${t.example}</p></article>`).join('')||'<p>일치하는 용어가 없어요. 다른 검색어나 전체 분류를 선택하세요.</p>'
  grid.scrollTop=0
 }
 filters.forEach((el,i)=>el.onclick=()=>{active=i;render()})
 input.oninput=render
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclose=()=>{input.value='';active=0;grid.replaceChildren()}
 document.querySelectorAll('[data-lex]').forEach(btn=>btn.onclick=()=>{render();dialog.showModal()})
})("광고 성과\nCTR · 클릭률|Click Through Rate|광고가 보인 횟수 중 클릭으로 이어진 비율이에요.|1,000회 노출에 클릭 30회라면 30 ÷ 1,000 × 100 = 3%예요.|ratio 30 1000 클릭\nCVR · 구매 전환율|Conversion Rate|클릭한 뒤 구매 등 목표 행동으로 이어진 비율이에요. 마켓 허브는 광고 클릭 수를 분모로 써요.|클릭 100회에서 광고 구매 5건이면 5%예요.|ratio 5 100 구매\nROAS · 광고 수익률|Return On Ad Spend|광고비에 비해 광고로 발생한 매출이 얼마나 큰지 보여 줘요. 순이익은 아니에요.|광고비 10만 원으로 전환매출 40만 원을 냈다면 400%예요.|bars 광고비 10 매출 40 만원\nCPC · 클릭당 비용|Cost Per Click|광고 클릭 한 번에 쓴 평균 비용이에요.|광고비 3만 원을 클릭 100회로 나누면 300원이에요.|calc 3만원 100회 300원\nCPM · 1,000회 노출 비용|Cost Per Mille|광고가 1,000번 보이는 데 쓴 평균 비용이에요.|광고비 2만 원으로 4,000회 노출됐다면 1,000회당 5,000원이에요.|calc 2만원 4천회 5천원\nCPA · 행동당 비용|Cost Per Action 구매당 비용|목표 행동 한 건을 얻는 데 쓴 광고비예요. 여기서는 광고 구매 한 건을 뜻해요.|광고비 6만 원으로 구매 3건을 얻으면 건당 2만 원이에요.|calc 6만원 3건 2만원\nCPL · 잠재고객당 비용|Cost Per Lead|상담 신청처럼 관심을 표현한 잠재고객 한 명을 확보하는 데 쓴 비용이에요.|광고비 10만 원에 상담 신청이 20건이면 건당 5천 원이에요.|calc 10만원 20건 5천원\nLPV율 · 랜딩페이지 조회율|Landing Page View Rate|광고 링크 클릭 중 도착 페이지가 실제로 열린 비율이에요.|100회 클릭 중 페이지가 80회 열리면 80%예요.|ratio 80 100 조회\n광고 전환매출|Conversion Value|정해진 기준에 따라 광고의 성과로 인정한 매출이에요.|총매출 100만 원 중 광고에 배정한 60만 원만 ROAS 계산에 써요.|bars 총매출 100 광고 60 만원\n광고비|Ad Spend 광고 지출액|광고를 내보내기 위해 실제로 지출한 금액이에요. 미리 정한 예산과 다를 수 있어요.|하루 예산이 5만 원이어도 실제 지출이 4만 원이면 광고비는 4만 원이에요.|bars 예산 5 지출 4 만원\n유입과 방문\n노출 수|Impressions 광고 노출|광고가 표시된 횟수예요. 한 사람에게 여러 번 보여도 각각 세요.|한 사람이 광고를 세 번 보면 노출은 3회예요.|flow 1명 광고 3회\n도달 수|Reach|광고를 본 서로 다른 사람이나 계정의 수예요.|한 명이 3번, 다른 한 명이 2번 보면 노출은 5회, 도달은 2명이에요.|flow 5회 중복제외 2명\n빈도|Frequency 광고 피로도|광고에 도달한 사람이 평균 몇 번 광고를 봤는지 나타내요.|노출 600회를 도달 200명으로 나누면 평균 3회예요.|calc 600회 200명 3회\n링크 클릭|Link Click|광고에서 목적지로 연결된 링크를 누른 횟수예요.|좋아요 12회와 사이트 이동 4회 중 링크 클릭은 4회예요.|flow 광고 클릭 사이트\n랜딩페이지|Landing Page LP|검색 결과나 광고를 누른 뒤 처음 만나는 페이지예요.|운동화 광고를 누르면 해당 상품의 상세 페이지로 바로 연결해요.|flow 광고 이동 상세화면\n방문자 수|Users UV 순방문자|일정 기간 사이트를 이용한 서로 다른 사용자의 수예요. 측정 방식에 따라 기기별로 달라질 수 있어요.|같은 사용자가 하루 3번 방문해도 같은 사용자로 인식되면 1명이에요.|flow 방문3회 중복제외 1명\n세션|Session 방문|한 사용자의 연속된 활동을 한 묶음으로 센 값이에요.|오전에 방문하고 한참 뒤 저녁에 다시 오면 두 세션으로 잡힐 수 있어요.|flow 오전 휴식 저녁\n페이지뷰|Page View PV 조회수|페이지가 조회된 횟수예요. 같은 페이지를 다시 열어도 늘어날 수 있어요.|홈, 상품, 홈을 순서대로 열면 총 3회예요.|flow 홈 상품 홈\n유입 경로|Source Medium 소스 매체|방문자가 어디에서 어떤 방식으로 들어왔는지 보여 줘요.|검색엔진에서 유료 광고를 클릭했다면 출처는 검색엔진, 매체는 유료 검색이에요.|flow 검색엔진 유료검색 방문\n자연 유입|Organic Traffic 오가닉|광고비를 내고 산 클릭이 아닌 검색 결과나 콘텐츠를 통해 들어온 방문이에요.|검색 결과의 일반 블로그 글을 읽고 쇼핑몰로 이동해요.|flow 검색 글읽기 방문\n구매와 수익\nAOV · 객단가|Average Order Value 평균 주문 금액|주문 한 건의 평균 매출이에요.|총매출 50만 원을 주문 10건으로 나누면 객단가는 5만 원이에요.|calc 50만원 10건 5만원\nRPV · 방문자당 매출|Revenue Per Visitor|구매하지 않은 사람도 포함해 방문자 한 명당 발생한 매출을 계산해요.|매출 20만 원을 방문자 100명으로 나누면 2천 원이에요.|calc 20만원 100명 2천원\n장바구니 추가율|Add To Cart Rate ATC|여기서는 방문자 수 대비 장바구니에 상품을 추가한 횟수예요. 한 사람이 여러 번 추가할 수 있어요.|방문자 100명에 추가 15회면 15%예요.|ratio 15 100 추가\n장바구니 이탈률|Cart Abandonment Rate|상품을 담은 장바구니 중 결제까지 이어지지 않은 비율이에요.|장바구니 10개 중 7개가 결제되지 않으면 70%예요.|ratio 7 10 이탈\n문의율|Inquiry Rate|마켓 허브에서는 방문자 수 대비 문의 건수를 비교해요.|방문자 100명에 문의 4건이면 4%예요.|ratio 4 100 문의\nCAC · 고객 획득 비용|Customer Acquisition Cost|신규 고객 한 명을 얻는 데 들어간 영업·마케팅 비용이에요. 기존 고객의 재구매는 제외해요.|획득 비용 90만 원에 신규 고객이 30명이면 3만 원이에요.|calc 90만원 30명 3만원\nLTV · 고객 생애 가치|Lifetime Value CLV|고객 한 명이 거래를 이어가는 동안 가져올 것으로 예상되는 가치예요. 매출 기준인지 이익 기준인지 확인해요.|매출 기준으로 월 2만 원씩 6개월이면 12만 원이에요.|flow 월2만원 6개월 12만원\nROI · 투자 수익률|Return On Investment|투자한 비용에 비해 얼마의 순이익을 얻었는지 보여 줘요.|100만 원을 투자하고 비용을 뺀 이익이 20만 원이면 20%예요.|bars 투자 100 순이익 20 만원\n손익분기점|Break Even Point BEP|매출과 총비용이 같아 이익도 손실도 없는 지점이에요.|총비용과 매출이 각각 80만 원이면 이익은 0원이에요.|bars 총비용 80 매출 80 만원\n재구매율|Repeat Purchase Rate|구매 고객 중 일정 기간 두 번 이상 구매한 고객의 비율이에요.|구매 고객 10명 중 3명이 다시 구매하면 30%예요.|ratio 3 10 재구매\n고객과 브랜드\n퍼널|Funnel 전환 깔때기|사람들이 처음 관심을 보인 뒤 구매하기까지 단계별로 얼마나 남는지 보여 줘요.|방문 100명 중 30명이 상품을 담고 5명이 결제했어요.|funnel 방문100 담기30 결제5\n전환|Conversion|마케팅에서 목표로 정한 행동을 사용자가 완료한 일이에요.|뉴스레터라면 구독 완료, 쇼핑몰이라면 구매 완료가 전환이에요.|flow 방문 신청 완료\n리드|Lead 잠재고객|구매 전 단계에서 제품이나 서비스에 관심을 표현한 잠재고객이에요.|제품 시연을 신청한 사람은 아직 결제 전이어도 리드가 될 수 있어요.|flow 관심 신청 상담\n타기팅|Targeting 타겟팅|메시지를 보여 줄 대상의 범위를 정하는 일이에요.|러닝화 광고를 달리기 콘텐츠에 관심 있는 집단에 보여 줘요.|funnel 전체 운동 러닝\n세그먼트|Segment 고객 세분화|비슷한 특징이나 행동을 기준으로 나눈 고객 집단이에요.|첫 구매 고객과 재구매 고객을 구분해 다른 혜택을 안내해요.|split 고객 첫구매 재구매\n페르소나|Persona|목표 고객의 필요와 고민을 대표하는 가상의 인물이에요.|‘출근 전 10분 안에 운동하고 싶은 초보자’를 떠올리며 광고 문구를 써요.|flow 초보자 시간부족 짧은운동\n고객 여정|Customer Journey|고객이 처음 브랜드를 알고 구매한 뒤 다시 이용하기까지의 경험이에요.|후기를 읽고 체험한 뒤 정기 구독을 시작해요.|flow 후기 체험 구독\n브랜드 인지도|Brand Awareness|사람들이 브랜드를 알아보거나 떠올릴 수 있는 정도예요.|설문 참여자 100명 중 60명이 로고를 알아봤다면 해당 조사에서 인지율은 60%예요.|ratio 60 100 인지\n리텐션|Retention 유지율|처음 이용한 사람 중 정해진 시점에 다시 이용한 사람의 비율이에요.|신규 이용자 100명 중 25명이 7일째 돌아오면 7일 리텐션은 25%예요.|ratio 25 100 복귀\n이탈률|Churn Rate 고객 이탈|기간 시작 시점의 고객 중 이용을 그만둔 비율이에요. 웹 방문 이탈과는 다른 개념이에요.|월초 구독자 100명 중 8명이 해지하면 8%예요.|ratio 8 100 해지\n채널과 콘텐츠\nSEO · 검색엔진 최적화|Search Engine Optimization|검색엔진이 콘텐츠를 잘 이해하고 이용자가 검색 결과에서 찾기 쉽게 만드는 작업이에요.|상품 페이지 제목에 실제 제품명과 특징을 명확히 적어요.|flow 제목개선 검색 노출\n검색 광고|Search Ads SA 키워드 광고|사람이 검색한 단어와 관련된 광고를 검색 결과에 보여 줘요.|‘여름 샌들’을 검색하면 신발 쇼핑몰 광고가 나타나요.|flow 검색어 광고 클릭\n디스플레이 광고|Display Ads DA 배너|웹사이트나 앱의 광고 영역에 이미지나 영상 등을 보여 주는 방식이에요.|뉴스 기사 옆에 여행 상품 배너가 떠요.|flow 기사 배너 방문\n리타기팅|Retargeting 리마케팅|이전에 제품에 관심을 보인 집단에 다시 광고를 보여 주는 방식이에요.|상품을 보고 떠난 방문자에게 같은 상품의 광고를 다시 보여 줘요.|flow 조회 이탈 재노출\nCRM · 고객 관계 관리|Customer Relationship Management|고객과 관계를 유지하고 재이용을 돕는 활동이에요.|첫 구매 후 사용법을 안내하고 이후 필요한 시점에 관리 방법을 알려 줘요.|flow 구매 안내 재방문\n콘텐츠 마케팅|Content Marketing|유용한 글이나 영상으로 고객의 문제 해결을 돕고 관심을 얻는 방법이에요.|커피 브랜드가 집에서 원두를 내리는 법을 소개해요.|flow 가이드 신뢰 관심\nCTA · 행동 유도 문구|Call To Action|다음에 무엇을 하면 되는지 알려 주는 문구나 버튼이에요.|‘무료 체험 시작’ 버튼으로 원하는 행동을 명확히 보여 줘요.|flow 소개 버튼 체험\n크리에이티브|Creative 광고 소재|광고에서 고객이 보는 이미지, 영상, 문구 같은 표현물이에요.|같은 상품도 사진과 사용 영상으로 각각 광고할 수 있어요.|split 상품 사진 영상\n후킹|Hook 훅|처음 몇 초나 첫 문장에서 관심을 끄는 장치예요.|요리 영상 첫 장면에 완성된 음식을 먼저 보여 줘요.|flow 첫장면 관심 시청\n참여율|Engagement Rate ER|콘텐츠에 좋아요나 댓글 같은 반응이 얼마나 있었는지 나타내요. 분모는 채널에 따라 달라요.|도달 기준으로 100명에게서 반응 12건이 나왔다면 12%예요.|ratio 12 100 반응\n분석과 실험\nKPI · 핵심 성과 지표|Key Performance Indicator|목표에 가까워지고 있는지 판단하기 위해 고른 핵심 숫자예요.|목표가 신규 구매 확대라면 첫 구매 건수를 매주 살펴봐요.|flow 목표 지표 점검\nA/B 테스트|AB Test 에이비 테스트|대상을 무작위로 나눠 두 버전의 결과를 비교해요.|버튼 문구만 바꿔 클릭률을 비교해요. 차이가 우연인지도 확인해야 해요.|bars A 4 B 6 %\n가설|Hypothesis|어떤 변화를 주면 왜 어떤 결과가 나올지 미리 세운 예상이에요.|배송비를 일찍 알려 주면 결제 단계의 이탈이 줄어들 거라고 예상해요.|flow 변경 예상 검증\n기준값|Baseline 베이스라인|변화가 얼마나 생겼는지 비교할 때 출발점으로 삼는 수치예요.|기존 클릭률 3%를 기준으로 새 광고의 4%와 비교해요.|bars 기존 3 변경 4 %\n퍼센트포인트|Percentage Point %p|두 백분율을 뺀 차이예요. 상대적인 증가율과 구분해요.|전환율이 2%에서 3%가 되면 1%p 상승이고, 증가율로는 50%예요.|bars 이전 2 이후 3 %\nUTM · 유입 추적 태그|Urchin Tracking Module 캠페인 태그|링크에 붙여 방문이 어느 채널과 캠페인에서 왔는지 구분하는 표시예요.|뉴스레터 링크에 캠페인 이름을 붙여 유입을 구분해요. 개인정보는 넣지 않아요.|flow 링크 태그 구분\n기여도 분석|Attribution 어트리뷰션|구매 전 거친 접점에 성과를 어떤 기준으로 나눌지 정해요.|검색 광고와 이메일을 거쳐 구매했다면 마지막 클릭 방식은 이메일에 성과를 줘요.|flow 검색 이메일 구매\n전환 기간|Conversion Window 기여 기간|광고를 보거나 누른 뒤 발생한 전환을 성과로 인정하는 시간 범위예요.|클릭 후 7일 이내가 기준이라면 3일 뒤 구매는 포함되고 10일 뒤 구매는 제외돼요.|flow 클릭 3일뒤 포함\n코호트|Cohort|같은 시기에 같은 행동을 한 사람들을 묶어 시간이 지난 뒤 비교하는 집단이에요.|1월 가입자와 2월 가입자의 가입 후 첫 주 재방문율을 비교해요.|bars 1월 30 2월 40 %\nCRO · 전환율 최적화|Conversion Rate Optimization|방문자가 목표 행동을 더 쉽게 마치도록 화면이나 절차를 개선하는 일이에요.|결제 단계를 줄이고 실제 구매 전환율이 달라졌는지 확인해요.|flow 관찰 개선 측정")
