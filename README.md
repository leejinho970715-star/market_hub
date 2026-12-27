# market_hub

[서비스 소개](https://leejinho970715-star.github.io/market_hub/) · [대시보드 열기](https://leejinho970715-star.github.io/market_hub/dashboard.html)

브라우저에서 실행되는 마케팅 지표 계산기입니다. 지표 카드를 누르면 공식과 계산 과정을 확인할 수 있습니다.

- 광고 노출, 링크 클릭, 랜딩페이지 조회, 광고 구매, 전체 주문, 총매출, 전환매출, 광고비, 방문자, 문의, 장바구니 추가를 입력합니다.
- 비율은 백분율로 표시합니다. 빈 값이나 0으로 나누는 경우 결과를 표시하지 않습니다.
- 기본 분석은 지표별 규칙과 한국어 문자 단위 TF-IDF 유사도를 사용합니다. 선택 기능인 생성형 AI는 OpenRouter PKCE 승인 후 openrouter/free로만 대화합니다. API 키는 페이지 메모리에만 보관합니다. AI 대화 시 지표와 입력값, 질문 및 최근 대화 최대 4쌍이 외부에 전송됩니다.
- 입력값은 이 브라우저의 localStorage에 저장하며 초기화할 수 있습니다. 같은 브라우저 프로필과 출처를 공유하는 기기에서는 사용 후 초기화하세요.
- 별도 빌드 없이 정적 HTTP 서버에서 실행할 수 있습니다. GitHub Pages는 main 브랜치 루트를 사용합니다.

Pretendard Variable 글꼴 라이선스는 assets/OFL-LICENSE.txt에 있습니다.
