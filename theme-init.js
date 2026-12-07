// 기말: 저장해 둔 화면 설정을 첫 화면을 그리기 전에 적용합니다.
// index.html의 <body> 바로 뒤에서 불러오므로, 아래 script.js보다 먼저 실행됩니다.
// (버튼 문구 맞추기와 저장은 script.js의 updateThemeButton() · handleThemeClick()이 맡습니다.)
try {
  if (localStorage.getItem("campusLostTheme") === "dark") {
    document.body.classList.add("dark");
  }
} catch (error) {
  // 저장 공간을 쓸 수 없으면 기본(밝은 화면)으로 보여 줍니다.
}
