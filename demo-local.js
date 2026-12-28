
const replies=['링크 클릭 4,200회 중 랜딩페이지 조회는 3,570회예요. 차이는 630회(15%)예요. 실제 이탈인지 추적 누락인지 먼저 확인해 보세요.','모바일 첫 화면 이미지를 압축하면 랜딩페이지 조회율이 높아질까요? 기존 버전과 압축 버전의 조회율을 비교하고 구매 전환율도 함께 확인하세요.','광고비 150만 원에 전환매출 630만 원으로 ROAS는 420%예요. 광고비 1원당 매출 4.2원으로, 순이익을 알려면 원가도 필요해요.']
document.querySelectorAll('.choices button').forEach((btn,i)=>{
 btn.onclick=()=>{
  document.querySelector('.demo img').src='assets/pal'+[3,3,4][i]+'.png'
  document.querySelector('.demo span').textContent=['써니','써니','코비'][i]
  document.getElementById('question').textContent=btn.textContent
  document.getElementById('answer').textContent=replies[i]
 }
 if(!i)btn.click()
})
