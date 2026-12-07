기말고사 · 사이트 완성 보고서

14주차에 고친 사이트를 이어서 완성한 뒤, 바뀐 점과 점검 결과를 적습니다.

1. 제출 주소
- 서비스 이름: 캠퍼스 분실물 찾기
- 최종 배포 주소: https://han-sungmin.github.io/uiuxprogramming/
- GitHub 저장소 주소: https://github.com/Han-Sungmin/uiuxprogramming
- 14주차 개선 기록 링크: https://github.com/Han-Sungmin/uiuxprogramming#14주차-사용성-개선--방금-접수한-신고-찾기--다시-시작한-뒤-바로-입력하기 (수정 커밋: https://github.com/Han-Sungmin/uiuxprogramming/commit/b58cd0f)

2. 서비스 소개와 이용 방법
- 누구를 위한 사이트인가요? 캠퍼스에서 물건을 잃어버렸는데 어디에, 어떻게 알려야 할지 모르는 학생을 위한 사이트입니다.
- 사용자가 끝낼 수 있는 일은 무엇인가요? 잃어버린 물건을 분실물 신고로 접수하고 신고 번호를 받는 것(대표 과업)입니다. 접수한 신고는 '내 신고 내역'에서 다시 찾아보고, 물건을 찾으면 취소할 수 있습니다.
- 첫 화면 → 입력·선택 → 완료·결과 확인 순서: 첫 화면의 '분실물 신고 시작하기'(누르면 신고 1단계가 바로 열림) → ① 물건 정보(종류 선택, 특징 입력) → ② 장소·연락(장소·날짜 선택, 연락 방법 선택, 학교 이메일 입력) → ③ 내용 확인 → '이 내용으로 신고하기' → 확인 팝업 '신고 확정' → 신고 번호(LF-001)가 적힌 완료 화면 → '내 신고 내역 보기'에서 방금 신고 확인

3. 14주차 이후 고친 내용
- 바꾼 화면이나 파일: 첫 화면(index.html의 대상 사용자 문장과 '분실물 신고 시작하기'·'내 신고 내역 보기' 링크, style.css의 .hero-actions, script.js의 handleHeroReportClick), 분실물 신고 1·2단계의 상단 오류 안내(script.js의 handleReportFieldInput, hideFormAlertIfFixed), 화면 테마 전환(script.js의 handleThemeClick, updateThemeButton, theme-init.js), 탭 아이콘(assets/images/favicon.svg, index.html), README와 docs/final-checklist.md
- 고친 이유와 바뀐 점:
  ① 첫 화면에는 서비스 이름과 한 줄 설명, 테마 버튼만 있어 누구를 위한 서비스인지가 문장으로 드러나지 않았고, 대표 과업의 시작 버튼은 서비스 소개·주요 기능·이용 방법을 지나 한참 아래에 있었습니다. 390px에서는 여러 번 스크롤하거나 메뉴를 열어야 찾을 수 있었습니다. 첫 화면에 대상 사용자 문장과 '분실물 신고 시작하기'·'내 신고 내역 보기'를 넣고, '분실물 신고 시작하기'를 누르면 신고 영역으로 이동하면서 1단계가 바로 열리고 첫 입력칸에 초점이 가게 했습니다. 이미 작성 중이면 적던 값을 그대로 두고 이동만 합니다.
  ② 배포본에서 대표 과업을 다시 해 보다가, 1단계를 비운 채 다음을 눌러 '수정이 필요한 항목이 2개 있습니다: 물건 종류, 물건 특징'이 뜬 뒤 두 칸을 모두 고쳐도 빨간 안내가 그대로 남는 것을 발견했습니다. 두 칸 모두 '입력 조건을 충족했습니다'인데도 틀린 곳이 남은 것처럼 보여 헷갈립니다. 원인은 칸을 다시 검사하기 전에 안내를 지울지 판단한 것이었습니다. 검사한 뒤에 판단하도록 순서를 바꾸고, 일부만 고치면 남은 항목만 다시 적게 했습니다. (종류만 고르면 '1개 있습니다: 물건 특징', 모두 고치면 안내가 사라짐)
  ③ 14주차 README에 '기말까지 남은 일'로 적어 둔 문제입니다. 어두운 화면을 고른 뒤 새로고침하면 밝은 화면으로 돌아갔습니다. 작성 중인 신고는 새로고침해도 복구되는데 화면 설정만 매번 다시 골라야 했습니다. 고른 화면을 localStorage에 저장하고, 첫 화면을 그리기 전에 적용해 밝은 화면이 잠깐 보였다 바뀌지 않게 했습니다. 이 코드는 HTML 안에 두지 않고 theme-init.js로 분리했습니다.
  ④ 탭 아이콘이 없어 페이지를 열 때마다 Console에 favicon.ico 404 오류가 남던 것을 아이콘을 추가해 없앴습니다.
- 수정 전후 화면 링크:
  첫 화면 수정 전 https://github.com/Han-Sungmin/uiuxprogramming/blob/main/docs/images/final-before-hero-390.png
  첫 화면 수정 후 https://github.com/Han-Sungmin/uiuxprogramming/blob/main/docs/images/final-after-hero-390.png
  오류 안내 수정 전 https://github.com/Han-Sungmin/uiuxprogramming/blob/main/docs/images/final-before-alert.png
  오류 안내 수정 후 https://github.com/Han-Sungmin/uiuxprogramming/blob/main/docs/images/final-after-alert.png
  어두운 화면 수정 전 https://github.com/Han-Sungmin/uiuxprogramming/blob/main/docs/images/final-before-theme.png
  어두운 화면 수정 후 https://github.com/Han-Sungmin/uiuxprogramming/blob/main/docs/images/final-after-theme.png
  (README '기말 최종 완성' 절에 나란히 정리: https://github.com/Han-Sungmin/uiuxprogramming#기말-최종-완성--첫-화면-시작점--다-고쳤는데-남는-오류-안내--새로고침하면-풀리는-어두운-화면)

4. 마지막으로 확인한 내용
- 배포 주소에서 대표 과업을 끝까지 해 본 결과: 1280px에서 일부러 틀리고 고치며 신고를 접수해 신고 번호 LF-001 완료 화면에 도달했고, '내 신고 내역 보기'에서 방금 신고를 확인했습니다. 390px에서는 마우스 없이 키보드만으로 같은 과업을 끝냈습니다. (기말 수정본을 배포한 뒤 배포 주소에서 Chrome 158 자동 조작으로 확인, 47개 항목 모두 통과, Console 오류 없음)
- 오류·복구, 좁은 화면, 키보드에서 확인한 결과:
  오류·복구 — 빈 값과 학교 메일이 아닌 주소(gmail.com)에서 칸별 오류와 상단 안내가 나오고, 고치면 안내가 사라진 뒤 이어서 진행됨. 2·3단계에서 새로고침하면 같은 단계·같은 값으로 복구되고, '처음부터 입력하기'는 값을 비우고 첫 칸에 초점. 인터넷 연결을 끊고 확정하면 '신고를 접수하지 못했습니다… 입력한 내용은 그대로 남아 있습니다'와 '다시 신고하기'가 나오고, 연결 후 다시 눌러 완료됨.
  좁은 화면 — 390px에서 첫 화면·신고 1~3단계·완료 화면 모두 가로 넘침 없음, 버튼 높이 44px 이상, 메뉴 버튼으로 연 메뉴 6개가 각 구역으로 이동한 뒤 닫힘.
  키보드 — Tab 12번에 '분실물 신고 시작하기', Enter 뒤 첫 칸 초점, 단계마다 제목에 초점, 선택은 방향키·Space, 확인 팝업 '신고 확정'을 Enter로 눌러 완료 화면 제목에 초점. 메뉴와 보관 장소 모달은 Esc로 닫히고 누른 버튼으로 초점이 돌아감.
  실제 휴대폰 — iPhone 15(Safari · Chrome), Galaxy S24(삼성 인터넷)에서 배포 주소를 열어 신고를 처음부터 끝까지 직접 접수했고, 세 환경 모두 문제가 없었음.
- 참여자 재테스트 기록 · 진행한 경우: 기말 수정 뒤에는 진행하지 않았습니다. (13주차에 참여자 1명과 1·2차 테스트를 진행했고, 기록은 docs/week13-user-test.md에 있음)
- 남은 문제와 확인하지 못한 항목: 화면 읽기 프로그램(NVDA, VoiceOver)으로는 확인하지 않았습니다. 신고는 서버가 아닌 브라우저(localStorage)에만 저장되어 다른 기기에서는 보이지 않고 브라우저 데이터를 지우면 사라집니다.

5. 함께 낼 자료
- 최종 점검표 링크: https://github.com/Han-Sungmin/uiuxprogramming/blob/main/docs/final-checklist.md
- 대표 화면 또는 시연 링크: 390px 신고 완료 화면 https://github.com/Han-Sungmin/uiuxprogramming/blob/main/docs/images/final-390-done.png (시연: https://han-sungmin.github.io/uiuxprogramming/#report)