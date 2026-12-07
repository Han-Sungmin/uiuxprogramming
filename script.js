// 5주차: 습득 알림 신청 폼에 입력값 검사와 처리 결과 안내 기능을 추가합니다.
// 6주차: click · input · change 이벤트와 탭 UI를 추가합니다.
// 7주차: 분실물 신고 흐름(시작 → 물건 정보 → 장소·연락 → 내용 확인 → 완료)을 추가합니다.
// 중간고사: 완료한 신고를 '내 신고 내역'에 모아 다시 열기 · 조건으로 찾기 · 신고 취소를 추가합니다.
// 9주차: 분실물 신고를 하나의 form으로 묶어 조건부 입력 · 입력 중 피드백 · submit 검사 · 접수 중/완료/실패 처리를 추가하고,
//        신고 내역을 브라우저 저장 공간(localStorage)에 저장합니다.
// 10주차: 고정 메뉴의 현재 위치 표시(aria-current) · 신고 내역 상태 필터(aria-pressed) · 모바일 메뉴(aria-expanded)를 추가합니다.
// 11주차: 웹 접근성 — 탭 방향키 이동 · 메뉴에 맞춘 브라우저 탭 제목 · 신고별 버튼 이름 · 알림 신청 오류 연결 · 동작 줄이기 설정 존중
// 12주차: 재사용 UI 컴포넌트 — 탭(initTabs) · 아코디언(initAccordion) · 모달(openModal/closeModal)을
//         data- 속성 하나로 어디서나 같은 규칙으로 동작하게 정리합니다.
// 13주차: 작성 상태 복구 — 분실물 신고의 입력값·선택값·진행 단계를 sessionStorage에 임시 보관하고,
//         새로고침하면 작성하던 단계와 안내를 복구합니다. (맨 아래 13주차 부분)
// 14주차: 사용성 개선 — 새 신고가 목록 조건에 가려지지 않게 하기(showNewReportInHistory) · 시작/다시 시작 뒤 첫 입력칸으로 초점
// 기말: 어두운 화면 설정 유지(updateThemeButton · theme-init.js) · 오류를 고치면 상단 안내 갱신(hideFormAlertIfFixed) · 첫 화면 신고 시작 링크(handleHeroReportClick)

// 1. 필요한 HTML 요소를 선택합니다.
const themeButton = document.querySelector("#themeButton");

const subscribeForm = document.querySelector("#subscribe-form");
const emailInput = document.querySelector("#email");
const keywordInput = document.querySelector("#keyword");
const keywordCount = document.querySelector("#keywordCount");
const agreeCheck = document.querySelector("#agreeCheck");
const agreeMessage = document.querySelector("#agreeMessage");
const subscribeButton = document.querySelector("#subscribeButton");
const subscribeMessage = document.querySelector("#subscribe-message");


// 2. 상태를 저장할 변수를 만듭니다.
const schoolDomain = ".ac.kr";
const keywordMaxLength = 20;
const defaultSubscribeText = "학교 이메일(ac.kr)을 입력하면 습득물 알림을 보내드립니다.";
// 신청 목록은 변수에만 저장되므로 새로고침하면 사라집니다. (중복 확인도 현재 방문 동안만 가능)
let subscribedEmails = [];
let submitCount = 0; // 신청 버튼을 누른 횟수
let isSubmitted = false; // 방금 신청이 완료됐는지 여부

// ---------------------------------------------------------------
// click: 밝은 화면 ↔ 어두운 화면 전환
// ---------------------------------------------------------------
// 기말: 고른 화면을 localStorage에 남겨 새로고침·다시 방문해도 유지합니다.
//       (첫 화면 적용은 index.html의 body 바로 뒤 짧은 스크립트가 하고, 여기서는 버튼 문구만 맞춥니다.)
const THEME_KEY = "campusLostTheme";

function updateThemeButton() {
  const isDark = document.body.classList.contains("dark");
  // 11주차: 문구가 "누르면 바뀔 화면"을 알려 주므로 aria-pressed는 쓰지 않습니다.
  themeButton.textContent = isDark ? "밝은 화면으로 보기" : "어두운 화면으로 보기";
}

function handleThemeClick() {
  const isDark = document.body.classList.toggle("dark");
  updateThemeButton();

  try {
    localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  } catch (error) {
    // 저장이 막혀도 지금 화면 전환은 그대로 됩니다. (새로고침하면 밝은 화면으로 돌아감)
  }
}

// ---------------------------------------------------------------
// 신청 버튼 상태: 동의 여부와 신청 완료 여부에 따라 문구와 disabled를 함께 바꿉니다.
// ---------------------------------------------------------------
function updateSubscribeButton() {
  if (isSubmitted) {
    subscribeButton.textContent = "신청 완료";
    subscribeButton.disabled = true;
  } else if (!agreeCheck.checked) {
    subscribeButton.textContent = "수신 동의 후 신청 가능";
    subscribeButton.disabled = true;
  } else {
    subscribeButton.textContent = "알림 신청하기";
    subscribeButton.disabled = false;
  }
}

// 11주차: 결과를 색만으로 구분하지 않도록 문구 앞에 기호와 머리말을 붙입니다.
const messagePrefix = { success: "✓ 신청 완료: ", error: "! 확인 필요: ", info: "ℹ 안내: " };

// 안내 문구와 스타일을 한 번에 바꾸는 함수입니다.
// type: "success" | "error" | "info"
function showMessage(text, type) {
  subscribeMessage.textContent = messagePrefix[type] + text;
  subscribeMessage.classList.remove("is-success", "is-error", "is-info");
  subscribeMessage.classList.add("is-" + type);

  // 입력값이 잘못됐을 때는 입력창도 빨간 테두리로 표시합니다.
  // 11주차: 빨간 테두리와 함께 aria-invalid로도 오류 상태를 알립니다. (안내 문구는 aria-describedby로 연결됨)
  if (type === "error") {
    emailInput.classList.add("is-invalid");
    emailInput.setAttribute("aria-invalid", "true");
  } else {
    emailInput.classList.remove("is-invalid");
    emailInput.removeAttribute("aria-invalid");
  }
}

// 이전 처리 결과(오류·안내·완료 문구)를 지우고 처음 안내 문구로 되돌립니다.
function resetMessage() {
  subscribeMessage.textContent = defaultSubscribeText;
  subscribeMessage.classList.remove("is-success", "is-error", "is-info");
  emailInput.classList.remove("is-invalid");
  emailInput.removeAttribute("aria-invalid");
}

// ---------------------------------------------------------------
// submit: 입력값에 따라 다른 결과를 보여줍니다. (5주차)
// ---------------------------------------------------------------
function handleSubscribe(event) {
  event.preventDefault();
  submitCount += 1;

  const email = emailInput.value.trim().toLowerCase();
  const keyword = keywordInput.value.trim();

  if (email === "") {
    showMessage("이메일을 입력해 주세요.", "error");
    emailInput.focus();
  } else if (!email.includes("@") || !email.includes(".")) {
    showMessage("이메일 형식이 올바르지 않습니다. 예: student@school.ac.kr", "error");
    emailInput.focus();
  } else if (!email.endsWith(schoolDomain)) {
    showMessage("학교 이메일(" + schoolDomain + "로 끝나는 주소)만 신청할 수 있습니다.", "error");
    emailInput.focus();
  } else if (subscribedEmails.includes(email)) {
    showMessage(email + " 은(는) 이번 방문에서 이미 알림을 신청한 이메일입니다.", "info");
  } else {
    subscribedEmails.push(email);

    if (keyword === "") {
      showMessage(email + " 으로 습득물 알림 신청이 완료되었습니다.", "success");
    } else {
      showMessage("'" + keyword + "'와(과) 비슷한 습득물이 등록되면 " + email + " 으로 알려드립니다.", "success");
    }

    // 신청이 끝나면 버튼 상태를 바꿔 중복 신청을 막습니다.
    isSubmitted = true;
    updateSubscribeButton();
  }

  console.log("신청 시도 횟수:", submitCount, "/ 신청된 이메일:", subscribedEmails);
}

// ---------------------------------------------------------------
// input: 이메일을 고치면 이전 결과 문구를 지우고 버튼을 다시 활성화합니다.
// ---------------------------------------------------------------
function handleEmailInput() {
  isSubmitted = false;
  resetMessage();
  updateSubscribeButton();
}

// input: 찾는 물건 글자 수를 바로 보여주고, 최대 글자 수에 닿으면 강조합니다.
function handleKeywordInput() {
  const currentLength = keywordInput.value.length;

  keywordCount.textContent = currentLength + " / " + keywordMaxLength;
  keywordCount.classList.toggle("is-full", currentLength >= keywordMaxLength);
  if (currentLength >= keywordMaxLength) {
    keywordCount.textContent += " (최대 글자 수)";
  }

  // 물건 정보를 바꿔도 새로 신청할 수 있도록 이전 결과를 초기화합니다.
  isSubmitted = false;
  resetMessage();
  updateSubscribeButton();
}

// ---------------------------------------------------------------
// change: 수신 동의 여부에 따라 문구 · 스타일 · 버튼 상태를 함께 바꿉니다.
// ---------------------------------------------------------------
function handleAgreeChange() {
  const agreed = agreeCheck.checked;

  agreeMessage.textContent = agreed
    ? "수신 동의 완료! 이제 알림을 신청할 수 있습니다."
    : "수신 동의에 체크하면 신청 버튼이 활성화됩니다.";
  agreeMessage.classList.toggle("is-ready", agreed);

  updateSubscribeButton();
}

// ---------------------------------------------------------------
// 탭 UI (6주차 → 12주차: 재사용 컴포넌트로 정리)
// 탭 목록이 여러 개여도 같은 함수로 동작합니다. 탭 ↔ 패널 연결은 aria-controls로 찾습니다.
// ---------------------------------------------------------------

// 12주차 공통: 방향키로 목록 안의 다음 위치를 계산합니다. (탭 · 아코디언이 함께 사용)
// ←·↑ 이전, →·↓ 다음(끝에서는 처음으로), Home 처음, End 마지막. 해당 키가 아니면 -1.
function getRovingIndex(key, index, length) {
  if (key === "ArrowRight" || key === "ArrowDown") {
    return (index + 1) % length;
  }
  if (key === "ArrowLeft" || key === "ArrowUp") {
    return (index - 1 + length) % length;
  }
  if (key === "Home") {
    return 0;
  }
  if (key === "End") {
    return length - 1;
  }
  return -1;
}

function getTabs(tabList) {
  return Array.from(tabList.querySelectorAll('[role="tab"]'));
}

// 탭 하나를 선택합니다: 선택 표시(is-active · aria-selected) · Tab 순서(tabindex) · 패널 표시(hidden)를 함께 바꿉니다.
function selectTab(selectedTab, moveFocus) {
  const tabList = selectedTab.closest('[role="tablist"]');

  getTabs(tabList).forEach(function (tab) {
    const isSelected = tab === selectedTab;
    const panel = document.getElementById(tab.getAttribute("aria-controls"));

    tab.classList.toggle("is-active", isSelected);
    tab.setAttribute("aria-selected", String(isSelected));
    tab.tabIndex = isSelected ? 0 : -1; // 11주차: 선택되지 않은 탭은 Tab 순서에서 뺍니다.
    panel.classList.toggle("is-active", isSelected);
    panel.hidden = !isSelected;
  });

  if (moveFocus) {
    selectedTab.focus();
  }
}

// data-tabs가 붙은 탭 목록 하나에 click · keydown을 한 번만 연결합니다. (이벤트 위임)
function initTabs(tabList) {
  tabList.addEventListener("click", function (event) {
    const tab = event.target.closest('[role="tab"]');
    if (tab) {
      selectTab(tab, false);
    }
  });

  // 11주차 keydown: 선택된 탭 하나만 Tab 순서에 있으므로, Tab 한 번이면 탭 목록을 지나 패널로 이동합니다.
  tabList.addEventListener("keydown", function (event) {
    const list = getTabs(tabList);
    const index = list.indexOf(event.target);
    const nextIndex = getRovingIndex(event.key, index, list.length);
    if (index === -1 || nextIndex === -1) {
      return;
    }
    event.preventDefault(); // 방향키로 화면이 스크롤되지 않게 막습니다.
    selectTab(list[nextIndex], true);
  });
}

// 이벤트와 함수를 연결합니다.
themeButton.addEventListener("click", handleThemeClick);
updateThemeButton(); // 기말: 저장된 화면으로 시작했으면 버튼 문구도 맞춥니다.
subscribeForm.addEventListener("submit", handleSubscribe);
emailInput.addEventListener("input", handleEmailInput);
keywordInput.addEventListener("input", handleKeywordInput);
agreeCheck.addEventListener("change", handleAgreeChange);
document.querySelectorAll("[data-tabs]").forEach(initTabs);

// ===============================================================
// 7주차: 분실물 신고 흐름
// 시작 → 1. 물건 정보 → 2. 장소·연락 → 3. 내용 확인(확정 팝업) → 4. 완료
// 9주차: 세 단계를 하나의 form(#reportForm)으로 묶고
//   - 조건부 입력(체크박스 · 라디오) : 표시(hidden)와 입력 가능(disabled)을 함께 바꿈
//   - 입력 중 피드백 : 글자 수 · 조건 충족 여부를 문구로 표시, 고치면 오류 해제
//   - submit 한곳에서 최종 검사 : 막히면 오류 단계를 열고 첫 오류 칸으로 초점
//   - 접수 중(중복 제출 방지) · 완료 · 실패(입력 유지, 다시 시도) 처리
// ===============================================================

// 1. 필요한 HTML 요소를 선택합니다.
const reportIntro = document.querySelector("#reportIntro");
const reportStartButton = document.querySelector("#reportStart");
const reportForm = document.querySelector("#reportForm");
const reportSteps = document.querySelectorAll(".report-step");
const reportProgressItems = document.querySelectorAll(".report-progress li");
const reportProgressText = document.querySelector("#reportProgressText");
const reportFormAlert = document.querySelector("#reportFormAlert");

const itemCategory = document.querySelector("#itemCategory");
const itemDetail = document.querySelector("#itemDetail");
const hasMark = document.querySelector("#hasMark");
const itemMarkField = document.querySelector("#itemMarkField");
const itemMark = document.querySelector("#itemMark");
const lostPlace = document.querySelector("#lostPlace");
const lostDate = document.querySelector("#lostDate");
const contactMethod = document.querySelector("#contactMethod");
const contactRadios = document.querySelectorAll('input[name="contact"]');
const contactEmailRadio = document.querySelector("#contactEmailRadio");
const contactEmailField = document.querySelector("#contactEmailField");
const contactEmail = document.querySelector("#contactEmail");

const reportSummary = document.querySelector("#reportSummary");
const reportSubmitButton = document.querySelector("#reportSubmit");
const reportBack3 = document.querySelector("#reportBack3");
const reportSubmitStatus = document.querySelector("#reportSubmitStatus");
const reportConfirm = document.querySelector("#reportConfirm");
const confirmSubmitButton = document.querySelector("#confirmSubmit");
const reportNumber = document.querySelector("#reportNumber");
const reportResult = document.querySelector("#reportResult");

// 2. 흐름의 상태를 저장할 변수를 만듭니다.
const reportStepNames = ["물건 정보", "장소·연락", "내용 확인"];
const stepFields = {
  1: [itemCategory, itemDetail, itemMark],
  2: [lostPlace, lostDate, contactMethod, contactEmail]
};
const reportFields = stepFields[1].concat(stepFields[2]);
// 오류 안내에 쓰는 항목 이름
const fieldNames = {
  itemCategory: "물건 종류",
  itemDetail: "물건 특징",
  itemMark: "적혀 있는 이름·표시",
  lostPlace: "잃어버린 장소",
  lostDate: "잃어버린 날짜",
  contactMethod: "연락 받을 방법",
  contactEmail: "학교 이메일"
};
const SAVE_DELAY = 1200; // 저장하는 척 기다리는 시간(ms)
let currentStep = 1;
let isSaving = false; // 접수 중이면 true → 다시 제출해도 무시합니다.

// 오늘 날짜를 date 입력창 형식(YYYY-MM-DD)으로 만듭니다.
function getTodayText() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}

// "2026-10-20" → "2026년 10월 20일"
function formatDate(dateText) {
  const parts = dateText.split("-");
  return parts[0] + "년 " + Number(parts[1]) + "월 " + Number(parts[2]) + "일";
}

// 선택된 연락 방법(email | visit)을 돌려줍니다. 고르지 않았으면 빈 문자열입니다.
function getContactValue() {
  const checked = document.querySelector('input[name="contact"]:checked');
  return checked ? checked.value : "";
}

// ---------------------------------------------------------------
// showReportStep: 현재 단계만 보여 주고 진행 표시를 바꿉니다.
// 13주차: saveStep이 false가 아니면 1~3단계로 옮길 때 작성 단계도 임시 보관합니다. (복구할 때는 false)
// ---------------------------------------------------------------
function showReportStep(step, moveFocus, saveStep) {
  currentStep = step;
  reportSteps.forEach(function (item) {
    item.hidden = Number(item.dataset.step) !== step;
  });

  reportProgressItems.forEach(function (item) {
    const itemStep = Number(item.dataset.step);
    item.classList.toggle("is-current", itemStep === step);
    item.classList.toggle("is-done", itemStep < step);
    if (itemStep === step) {
      item.setAttribute("aria-current", "step");
    } else {
      item.removeAttribute("aria-current");
    }
  });

  reportProgressText.textContent = step <= 3
    ? step + " / 3 단계 · " + reportStepNames[step - 1]
    : "신고 완료";
  updateProgressButtons();

  // 새 단계의 제목으로 초점을 옮겨 화면과 키보드 위치를 맞춥니다.
  if (moveFocus !== false) {
    document.querySelector("#reportTitle" + step).focus();
  }

  if (saveStep !== false && step <= 3) {
    saveDraft();
  }
}

// ---------------------------------------------------------------
// 오류 표시: 입력칸 아래에 문제와 고치는 방법을 적고 빨간 테두리를 붙입니다.
// ---------------------------------------------------------------
function setFieldError(field, text) {
  document.querySelector("#" + field.id + "Error").textContent = text;
  field.classList.add("has-error");
  field.setAttribute("aria-invalid", "true");
}

function clearFieldError(field) {
  document.querySelector("#" + field.id + "Error").textContent = "";
  field.classList.remove("has-error");
  field.removeAttribute("aria-invalid");
}

// 오류가 난 칸으로 초점을 옮깁니다. (라디오 묶음은 첫 번째 라디오로)
function focusField(field) {
  if (field === contactMethod) {
    contactRadios[0].focus();
  } else {
    field.focus();
  }
}

// ---------------------------------------------------------------
// 9주차 검사 규칙: 칸마다 "문제가 있으면 오류 문구, 없으면 빈 문자열"을 돌려줍니다.
// ---------------------------------------------------------------
// 글자 수 조건(필수 · 최소 글자)을 검사합니다. 공백만 입력한 값은 빈 값으로 봅니다.
// name에는 조사까지 넣어 받습니다. 예: "물건 특징을"
function checkTextLength(field, name, example) {
  const value = field.value.trim();
  const min = Number(field.getAttribute("minlength"));

  if (value === "") {
    return name + " 입력해 주세요. 예: " + example;
  }
  if (value.length < min) {
    return name + " " + min + "자 이상 입력해 주세요. (지금 " + value.length + "자) 예: " + example;
  }
  return "";
}

function checkSchoolEmail() {
  const email = contactEmail.value.trim().toLowerCase();

  if (email === "") {
    return "알림 받을 학교 이메일을 입력해 주세요.";
  }
  if (!email.includes("@") || !email.includes(".")) {
    return "이메일 형식이 올바르지 않습니다. '@'를 넣어 student@school.ac.kr처럼 입력해 주세요.";
  }
  if (!email.endsWith(schoolDomain)) {
    return "학교 이메일(" + schoolDomain + "로 끝나는 주소)을 입력해 주세요. 개인 메일(gmail 등)은 받을 수 없습니다.";
  }
  return "";
}

const fieldRules = {
  itemCategory: function () {
    return itemCategory.value === "" ? "물건 종류를 선택해 주세요. 애매하면 '기타'를 고르세요." : "";
  },
  itemDetail: function () {
    return checkTextLength(itemDetail, "물건 특징을", "흰색 에어팟 프로");
  },
  itemMark: function () {
    return checkTextLength(itemMark, "적혀 있는 이름·표시를", "김OO, 2026 스티커");
  },
  lostPlace: function () {
    return lostPlace.value === "" ? "잃어버린 장소를 선택해 주세요. 모르면 '잘 모르겠음'을 고르세요." : "";
  },
  lostDate: function () {
    if (lostDate.value === "") {
      return "잃어버린 날짜를 선택해 주세요.";
    }
    if (lostDate.value > getTodayText()) {
      return "오늘 이후 날짜는 선택할 수 없습니다. 날짜를 다시 골라 주세요.";
    }
    return "";
  },
  contactMethod: function () {
    return getContactValue() === "" ? "연락 받을 방법을 하나 선택해 주세요." : "";
  },
  contactEmail: checkSchoolEmail
};

// 칸 하나를 검사해 오류를 표시하거나 지웁니다. 통과하면 true.
function validateField(field) {
  const message = fieldRules[field.id]();

  if (message === "") {
    clearFieldError(field);
  } else {
    setFieldError(field, message);
  }
  updateFieldStatus(field);
  return message === "";
}

// 여러 칸을 검사하고, 오류가 난 칸 목록을 돌려줍니다.
// disabled(숨겨진 조건부 입력) 칸은 제출 대상이 아니므로 검사하지 않습니다.
function validateFields(fields) {
  return fields.filter(function (field) {
    if (field.disabled) {
      return false;
    }
    return !validateField(field);
  });
}

// ---------------------------------------------------------------
// 9주차 입력 중 피드백: 글자 수와 조건 충족 여부를 문구로 보여 줍니다.
// (오류 문구는 입력할 때마다 새로 띄우지 않고, 이미 오류가 난 칸만 다시 검사합니다.)
// ---------------------------------------------------------------
const liveStatusText = {
  itemDetail: { hint: "2자 이상 입력해 주세요.", ok: "입력 조건을 충족했습니다." },
  itemMark: { hint: "2자 이상 입력해 주세요.", ok: "입력 조건을 충족했습니다." },
  contactEmail: { hint: "예: student@school.ac.kr", ok: "알림을 받을 수 있는 학교 이메일입니다." }
};

function updateFieldStatus(field) {
  const texts = liveStatusText[field.id];
  if (!texts) {
    return;
  }
  const status = document.querySelector("#" + field.id + "Status");
  const count = document.querySelector("#" + field.id + "Count");
  const wrapper = field.closest(".report-field");
  const length = field.value.trim().length;
  const isValid = fieldRules[field.id]() === "";
  const hasError = field.classList.contains("has-error");

  // 글자 수는 입력한 그대로 세고, 최대 글자 수에 닿으면 문구를 덧붙입니다.
  if (count) {
    const max = Number(field.getAttribute("maxlength"));
    count.textContent = field.value.length + " / " + max + "자";
    if (field.value.length >= max) {
      count.textContent += " (최대)";
    }
    count.classList.toggle("is-full", field.value.length >= max);
  }

  wrapper.classList.toggle("is-valid", isValid);
  status.classList.toggle("is-valid", isValid);
  // 오류 문구가 보일 때는 상태 문구를 숨겨 같은 자리에 두 문장이 겹치지 않게 합니다.
  status.hidden = hasError;

  if (isValid) {
    status.textContent = texts.ok;
  } else if (field.id !== "contactEmail" && length > 0) {
    const min = Number(field.getAttribute("minlength"));
    status.textContent = (min - length) + "자 더 입력해 주세요. (지금 " + length + "자)";
  } else {
    status.textContent = texts.hint;
  }
}

// input · change: 상태 문구를 갱신하고, 이미 오류가 난 칸이면 다시 검사해 고쳐지면 오류를 지웁니다.
function handleReportFieldInput(event) {
  const field = event.currentTarget;

  if (field.classList.contains("has-error")) {
    validateField(field);
  } else {
    updateFieldStatus(field);
  }
  // 기말: 이 칸을 다시 검사한 '뒤에' 상단 안내를 갱신합니다.
  // (전에는 검사 전에 확인해서, 마지막 오류를 고쳐도 '수정이 필요한 항목이 2개' 안내가 남아 있었음)
  hideFormAlertIfFixed();
}

// ---------------------------------------------------------------
// 9주차 조건부 입력: 표시(hidden) · 입력 가능(disabled) · aria-expanded를 같은 값으로 바꿉니다.
// 숨긴 칸은 disabled라 FormData(제출값)와 검사에서 빠집니다. 적어 둔 값은 다시 열 때를 위해 남겨 둡니다.
// ---------------------------------------------------------------
function setConditionalField(trigger, wrapper, input, isOpen) {
  wrapper.hidden = !isOpen;
  input.disabled = !isOpen;
  trigger.setAttribute("aria-expanded", String(isOpen));
  if (!isOpen) {
    clearFieldError(input);
  }
  updateFieldStatus(input);
}

// change(체크박스): 이름·표시 칸 열기/닫기
function handleMarkChange() {
  setConditionalField(hasMark, itemMarkField, itemMark, hasMark.checked);
  hideFormAlertIfFixed();
}

// change(라디오): '학교 이메일'을 고를 때만 이메일 칸 열기
function handleContactChange() {
  clearFieldError(contactMethod);
  setConditionalField(contactEmailRadio, contactEmailField, contactEmail, getContactValue() === "email");
  hideFormAlertIfFixed();
}

// ---------------------------------------------------------------
// 9주차 폼 상단 안내: 제출이 막혔을 때 고칠 항목을 모아서 보여 줍니다.
// ---------------------------------------------------------------
function showFormAlert(invalidFields) {
  const names = invalidFields.map(function (field) {
    return fieldNames[field.id];
  });
  reportFormAlert.textContent = "수정이 필요한 항목이 " + invalidFields.length + "개 있습니다: "
    + names.join(", ") + ". 각 칸 아래의 안내대로 고쳐 주세요.";
  reportFormAlert.hidden = false;
}

function hideFormAlert() {
  reportFormAlert.hidden = true;
  reportFormAlert.textContent = "";
}

// 오류가 모두 고쳐지면 상단 안내도 지웁니다.
// 기말: 일부만 고쳤으면 아직 남은 항목만 다시 적습니다. (고친 칸이 안내에 남아 있지 않게)
function hideFormAlertIfFixed() {
  if (reportFormAlert.hidden) {
    return;
  }
  const remaining = Array.from(reportForm.querySelectorAll('[aria-invalid="true"]'));
  if (remaining.length === 0) {
    hideFormAlert();
  } else {
    showFormAlert(remaining);
  }
}

// ---------------------------------------------------------------
// 확인 화면: 지금 입력·선택된 값으로 매번 다시 만듭니다.
// ---------------------------------------------------------------
function getContactText() {
  if (getContactValue() === "email") {
    return "학교 이메일 알림 · " + contactEmail.value.trim().toLowerCase();
  }
  return "보관 장소에 직접 문의";
}

function renderReportSummary() {
  const rows = [
    ["물건 종류", itemCategory.value],
    ["물건 특징", itemDetail.value.trim()]
  ];
  // 체크박스를 켠 경우에만 이름·표시를 보여 줍니다. (꺼져 있으면 제출값에서도 빠짐)
  if (!itemMark.disabled) {
    rows.push(["적힌 이름·표시", itemMark.value.trim()]);
  }
  rows.push(
    ["잃어버린 장소", lostPlace.value],
    ["잃어버린 날짜", formatDate(lostDate.value)],
    ["연락 방법", getContactText()]
  );

  reportSummary.textContent = "";
  rows.forEach(function (row) {
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = row[0];
    detail.textContent = row[1];
    reportSummary.append(term, detail);
  });
}

// ---------------------------------------------------------------
// 단계 이동 버튼 (type="button")
// ---------------------------------------------------------------
// click(시작): 소개를 숨기고 1단계를 보여 줍니다.
function handleReportStart() {
  reportIntro.hidden = true;
  reportForm.hidden = false;
  showReportStep(1, false);
  itemCategory.focus(); // 14주차: 시작하면 첫 입력칸에서 바로 고를 수 있게 합니다.
}

// 기말: 첫 화면의 '분실물 신고 시작하기' 링크
// 아직 시작 전이면 신고 영역으로 이동하면서 1단계를 바로 열고 첫 입력칸에 초점을 둡니다. (버튼을 한 번 더 누르지 않게)
// 이미 작성 중이면(복구된 신고 포함) 적던 내용을 그대로 두고 신고 영역으로만 이동합니다.
function handleHeroReportClick(event) {
  event.preventDefault();
  if (!reportIntro.hidden) {
    reportIntro.hidden = true;
    reportForm.hidden = false;
    showReportStep(1, false);
    goToSection("report", itemCategory);
  } else {
    goToSection("report");
  }
}

// 단계 검사: 막히면 상단 안내 + 첫 오류 칸 초점, 통과하면 true
function checkStep(step) {
  const invalidFields = validateFields(stepFields[step]);
  if (invalidFields.length > 0) {
    showFormAlert(invalidFields);
    focusField(invalidFields[0]);
    return false;
  }
  hideFormAlert();
  return true;
}

// click(1단계 다음)
function handleReportNext1() {
  if (checkStep(1)) {
    showReportStep(2);
  }
}

// click(2단계 다음): 검사를 통과하면 확인 화면을 만들고 3단계로 이동합니다.
function handleReportNext2() {
  if (checkStep(2)) {
    renderReportSummary();
    clearSubmitState();
    showReportStep(3);
  }
}

// click(이 내용으로 신고하기): 확정 팝업을 엽니다.
// (dialog를 지원하지 않는 브라우저는 confirm으로 묻고 form을 제출합니다.)
function handleReportSubmit() {
  if (isSaving) {
    return;
  }
  if (typeof reportConfirm.showModal === "function") {
    openModal(reportConfirm, reportSubmitButton); // 12주차: 공통 모달 함수
  } else if (window.confirm("이 내용으로 분실물을 신고할까요?")) {
    reportForm.requestSubmit(confirmSubmitButton);
  }
}

// click(다시 확인하기): 팝업만 닫고 입력값과 확인 화면은 그대로 둡니다.
// → 12주차: 버튼의 data-modal-close를 공통 모달 이벤트가 처리합니다. (닫힌 뒤 '이 내용으로 신고하기'로 초점 복귀)

// ---------------------------------------------------------------
// 9주차 submit: 버튼 클릭과 Enter 키가 모두 여기로 들어옵니다.
// ---------------------------------------------------------------
function handleReportFormSubmit(event) {
  event.preventDefault(); // 페이지가 새로고침되지 않게 막습니다.

  // 접수 중에는 다시 제출해도 무시합니다. (중복 제출 방지 ①)
  if (isSaving) {
    return;
  }

  // 1·2단계에서 Enter를 누르면 '다음' 버튼과 같게 처리합니다.
  if (currentStep === 1) {
    handleReportNext1();
    return;
  }
  if (currentStep === 2) {
    handleReportNext2();
    return;
  }
  if (currentStep !== 3) {
    return;
  }

  if (reportConfirm.open) {
    closeModal(reportConfirm, false); // 아래에서 접수 상태 문구 · 오류 칸 · 완료 제목으로 초점을 직접 옮깁니다.
  }

  // 최종 검사: 모든 단계를 다시 확인하고, 막히면 오류가 있는 첫 단계를 열어 첫 오류 칸으로 초점을 옮깁니다.
  const invalidFields = validateFields(reportFields);
  if (invalidFields.length > 0) {
    const firstInvalid = invalidFields[0];
    const errorStep = stepFields[1].includes(firstInvalid) ? 1 : 2;
    showReportStep(errorStep, false);
    showFormAlert(invalidFields);
    focusField(firstInvalid);
    return;
  }

  // 검사를 통과하면 name이 있는 현재 입력값을 FormData로 모읍니다. (disabled 칸은 빠집니다)
  const data = new FormData(reportForm);
  const report = {
    number: "LF-" + String(getNextReportCount()).padStart(3, "0"),
    category: data.get("category"),
    detail: data.get("detail").trim(),
    mark: data.get("mark") ? data.get("mark").trim() : "",
    place: data.get("place"),
    date: data.get("date"),
    contact: data.get("contact"),
    contactText: getContactText(),
    createdAt: getTimeText(),
    status: "active",
    cancelReason: "",
    canceledAt: ""
  };

  setSubmitState("loading");
  saveReport(report)
    .then(function () {
      setSubmitState("idle");
      completeReport(report);
    })
    .catch(function (error) {
      setSubmitState("error", error.message);
    });
}

// ---------------------------------------------------------------
// 9주차 제출 상태: idle(기본) · loading(접수 중) · error(실패, 다시 시도)
// ---------------------------------------------------------------
function setSubmitState(state, message) {
  isSaving = state === "loading";

  // 접수 중에는 버튼을 잠가 중복 제출을 막습니다. (중복 제출 방지 ②)
  reportSubmitButton.disabled = isSaving;
  confirmSubmitButton.disabled = isSaving;
  reportBack3.disabled = isSaving;
  draftDiscard.disabled = isSaving; // 13주차: 접수 중에는 '처음부터 입력하기'도 잠급니다.
  updateProgressButtons(); // 13주차: 접수 중에는 진행 표시의 단계 이동도 잠급니다.
  reportForm.setAttribute("aria-busy", String(isSaving));
  reportSubmitStatus.classList.remove("is-loading", "is-error");

  if (state === "loading") {
    reportSubmitButton.textContent = "신고 접수 중…";
    reportSubmitStatus.textContent = "신고를 접수하고 있습니다. 잠시만 기다려 주세요.";
    reportSubmitStatus.classList.add("is-loading");
    reportSubmitStatus.focus();
  } else if (state === "error") {
    // 실패: 입력값은 그대로 두고 버튼을 다시 활성화해 같은 내용으로 다시 시도할 수 있게 합니다.
    reportSubmitButton.textContent = "다시 신고하기";
    reportSubmitStatus.textContent = "신고를 접수하지 못했습니다. " + message
      + " 입력한 내용은 그대로 남아 있습니다.";
    reportSubmitStatus.classList.add("is-error");
    reportSubmitButton.focus();
  } else {
    reportSubmitButton.textContent = "이 내용으로 신고하기";
    reportSubmitStatus.textContent = "";
  }
}

function clearSubmitState() {
  setSubmitState("idle");
}

// ---------------------------------------------------------------
// 9주차 저장: 서버 대신 브라우저 저장 공간(localStorage)에 저장합니다.
// 실패 조건 ① 인터넷 연결이 끊긴 상태(navigator.onLine === false)
//          ② 브라우저가 저장을 막은 경우(localStorage.setItem 오류: 저장 공간 부족·저장 차단 등)
// ---------------------------------------------------------------
const STORAGE_KEY = "campusLostReports";

function saveReport(report) {
  return new Promise(function (resolve, reject) {
    setTimeout(function () {
      if (!navigator.onLine) {
        reject(new Error("인터넷 연결이 끊겨 있습니다. 연결을 확인한 뒤 '다시 신고하기'를 눌러 주세요."));
        return;
      }
      try {
        const nextReports = [report].concat(reports);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextReports));
        reports = nextReports;
        resolve();
      } catch (error) {
        reject(new Error("브라우저 저장 공간에 저장할 수 없습니다. 저장 공간이나 사생활 보호 설정을 확인한 뒤 '다시 신고하기'를 눌러 주세요."));
      }
    }, SAVE_DELAY);
  });
}

// 신고 내역 전체를 다시 저장합니다. (신고 취소 등) 실패하면 false.
function storeReports() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    return true;
  } catch (error) {
    return false;
  }
}

function loadReports() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

// 저장된 신고 번호 중 가장 큰 번호 + 1 (새로고침해도 번호가 겹치지 않게)
function getNextReportCount() {
  const max = reports.reduce(function (biggest, report) {
    return Math.max(biggest, Number(report.number.replace("LF-", "")) || 0);
  }, 0);
  return max + 1;
}

// 저장 성공: 신고 번호와 다음 행동을 안내하는 완료 화면으로 이동합니다.
function completeReport(report) {
  reportNumber.textContent = report.number;

  if (report.contact === "email") {
    reportResult.textContent = "비슷한 습득물이 등록되면 " + contactEmail.value.trim().toLowerCase()
      + " 으로 알려드립니다. 그동안 보관 장소도 함께 확인해 보세요.";
  } else {
    reportResult.textContent = "신고 번호를 가지고 보관 장소에 문의하면 더 빨리 찾을 수 있습니다. "
      + "아래 버튼으로 보관 장소와 운영 시간을 확인하세요.";
  }
  reportResult.textContent += " 이 신고는 '내 신고 내역'에서 다시 열어 보거나 취소할 수 있습니다.";

  clearDraft(); // 13주차: 저장에 성공했으므로 임시 보관한 작성 내용을 지웁니다. (다음 신고에 이전 값이 나타나지 않게)
  hideFormAlert();
  showNewReportInHistory(report);
  renderHistory();
  showReportStep(4);
  console.log("분실물 신고 접수:", report);
}

// click(보관 장소 확인하기): 이용 방법의 '보관 장소 안내' 탭을 열고 그 위치로 이동합니다.
function handleReportPlace() {
  const placeTab = document.querySelector("#tab-place");

  selectTab(placeTab, false); // 12주차: 공통 탭 함수
  goToSection("steps", placeTab); // 10주차: 메뉴의 현재 위치도 '이용 방법'으로 바뀝니다.
}

// click(다른 물건 신고하기): 입력값 · 조건부 칸 · 오류 · 상태 문구 · 버튼 상태를 모두 초기화하고 1단계로 돌아갑니다.
function handleReportRestart() {
  clearDraft(); // 13주차: 임시 보관한 작성 내용도 함께 지웁니다.
  reportForm.reset(); // 입력·선택·체크·라디오 값을 처음 상태로

  setConditionalField(hasMark, itemMarkField, itemMark, false);
  setConditionalField(contactEmailRadio, contactEmailField, contactEmail, false);
  reportFields.forEach(function (field) {
    clearFieldError(field);
    updateFieldStatus(field);
  });
  hideFormAlert();
  clearSubmitState();

  reportSummary.textContent = "";
  reportNumber.textContent = "";
  reportResult.textContent = "";

  // 14주차: 비운 양식에서 바로 입력할 수 있게 첫 입력칸(물건 종류)으로 초점을 옮깁니다. ('처음부터 입력하기'도 이 함수를 씁니다.)
  showReportStep(1, false);
  itemCategory.focus();
}

// 미래 날짜는 달력에서 고를 수 없게 막아 둡니다.
lostDate.max = getTodayText();

// 이벤트와 함수를 연결합니다.
reportStartButton.addEventListener("click", handleReportStart);
document.querySelector("#heroReportLink").addEventListener("click", handleHeroReportClick);
reportForm.addEventListener("submit", handleReportFormSubmit);
document.querySelector("#reportNext1").addEventListener("click", handleReportNext1);
document.querySelector("#reportBack2").addEventListener("click", function () {
  showReportStep(1);
});
document.querySelector("#reportNext2").addEventListener("click", handleReportNext2);
reportBack3.addEventListener("click", function () {
  showReportStep(2);
});
reportSubmitButton.addEventListener("click", handleReportSubmit);
document.querySelector("#reportPlace").addEventListener("click", handleReportPlace);
document.querySelector("#reportRestart").addEventListener("click", handleReportRestart);

[itemCategory, lostPlace, lostDate].forEach(function (field) {
  field.addEventListener("change", handleReportFieldInput);
});
[itemDetail, itemMark, contactEmail].forEach(function (field) {
  field.addEventListener("input", handleReportFieldInput);
});
hasMark.addEventListener("change", handleMarkChange);
contactRadios.forEach(function (radio) {
  radio.addEventListener("change", handleContactChange);
});

// ===============================================================
// 중간고사: 내 신고 내역
// 7주차 흐름의 끝(완료 화면)에서 이어집니다.
// 완료한 신고 다시 열기 → 조건으로 찾기(결과 없음 안내) → 신고 취소(사유 검사, 상태 변경)
// ===============================================================

// 1. 필요한 HTML 요소를 선택합니다.
const historyStats = document.querySelector("#historyStats");
const historySearch = document.querySelector("#historySearch");
const historyKeyword = document.querySelector("#historyKeyword");
const filterButtons = document.querySelectorAll(".filter-button"); // 10주차 상태 필터
const historyNotice = document.querySelector("#historyNotice");
const historyResultText = document.querySelector("#historyResultText");
const historyList = document.querySelector("#historyList");
const historyEmpty = document.querySelector("#historyEmpty");
const historyEmptyText = document.querySelector("#historyEmptyText");
const historyEmptyAction = document.querySelector("#historyEmptyAction");

// 2. 상태를 저장할 변수를 만듭니다.
const statusNames = { all: "전체", active: "접수 중", canceled: "취소됨" };
// 9주차: 접수한 신고 (최근 신고가 앞). localStorage에서 불러오므로 새로고침해도 남아 있습니다.
let reports = loadReports();
let appliedKeyword = ""; // 검사를 통과해 실제로 적용된 검색어
let appliedStatus = "all"; // 10주차: 선택한 필터 버튼의 data-filter 값 (all · active · canceled)
let openNumber = ""; // 자세히 보기를 펼친 신고 번호
let cancelingNumber = ""; // 취소 사유를 고르는 중인 신고 번호

// 지금 시각을 "10월 25일 14:05" 형식으로 만듭니다.
function getTimeText() {
  const now = new Date();
  const minute = String(now.getMinutes()).padStart(2, "0");
  return (now.getMonth() + 1) + "월 " + now.getDate() + "일 " + now.getHours() + ":" + minute;
}

function findReport(number) {
  return reports.find(function (report) {
    return report.number === number;
  });
}

// 태그를 만들고 class와 글자를 한 번에 넣습니다. (textContent라 입력값이 HTML로 해석되지 않습니다.)
function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text) {
    element.textContent = text;
  }
  return element;
}

function createActionButton(text, className, action, number) {
  const button = createElement("button", className, text);
  button.type = "button";
  // 11주차: 카드마다 같은 "자세히 보기"·"신고 취소"가 반복되므로, 읽히는 이름에 신고 번호를 붙여 어느 신고의 버튼인지 알립니다.
  // 예: "LF-001 신고 자세히 보기", "LF-001 신고 취소" (보이는 문구가 이름 안에 그대로 들어 있어 음성 명령으로도 누를 수 있습니다.)
  button.setAttribute("aria-label", number + " " + (text.indexOf("신고") === 0 ? text : "신고 " + text));
  button.dataset.action = action;
  button.dataset.number = number;
  return button;
}

// ---------------------------------------------------------------
// 조건 검사: 적용된 검색어와 상태에 맞는 신고만 돌려줍니다.
// ---------------------------------------------------------------
function getFilteredReports() {
  const keyword = appliedKeyword.toLowerCase();

  return reports.filter(function (report) {
    const statusMatch = appliedStatus === "all" || report.status === appliedStatus;
    const text = (report.category + " " + report.detail + " " + report.place).toLowerCase();
    const keywordMatch = keyword === "" || report.number.toLowerCase() === keyword || text.includes(keyword);
    return statusMatch && keywordMatch;
  });
}

// 검색어 검사: LF로 시작하면 신고 번호 형식(LF-001)인지 확인합니다. 문제가 없으면 빈 문자열입니다.
function validateHistoryKeyword(keyword) {
  // /^LF-\d{3}$/i : LF- 뒤에 숫자 세 자리 (대소문자 구분 없음)
  if (keyword.toUpperCase().startsWith("LF") && !/^LF-\d{3}$/i.test(keyword)) {
    return "신고 번호는 LF-001처럼 'LF-'와 숫자 세 자리로 입력해 주세요. 물건 특징으로 찾아도 됩니다.";
  }
  return "";
}

function getConditionText() {
  const parts = [];
  if (appliedKeyword !== "") {
    parts.push("검색어 '" + appliedKeyword + "'");
  }
  if (appliedStatus !== "all") {
    parts.push("상태 '" + statusNames[appliedStatus] + "'");
  }
  return parts.join(" · ");
}

// ---------------------------------------------------------------
// 화면 갱신: 상태(reports · 조건 · 펼침 · 취소 중)에 맞게 목록을 다시 만듭니다.
// ---------------------------------------------------------------
function createHistoryItem(report) {
  const item = createElement("li", "history-item");
  const isCanceled = report.status === "canceled";
  const isOpen = openNumber === report.number;
  item.classList.toggle("is-canceled", isCanceled);
  item.classList.toggle("is-open", isOpen);

  const head = createElement("div", "history-item-head");
  head.append(
    createElement("h3", "history-number", report.number),
    createElement("span", "status-badge", statusNames[report.status])
  );
  item.append(
    head,
    createElement("p", "history-title", report.category + " · " + report.detail),
    createElement("p", "history-meta", report.place + " · " + formatDate(report.date) + " 분실")
  );

  // 자세히 보기: 연락 방법과 접수·취소 정보를 다시 보여 줍니다.
  if (isOpen) {
    const rows = [
      ["연락 방법", report.contactText],
      ["적힌 이름·표시", report.mark || "없음"],
      ["접수 시각", report.createdAt]
    ];
    if (isCanceled) {
      rows.push(["취소 사유", report.cancelReason], ["취소 시각", report.canceledAt]);
    }
    const details = createElement("dl", "report-summary history-details");
    rows.forEach(function (row) {
      details.append(createElement("dt", "", row[0]), createElement("dd", "", row[1]));
    });
    item.append(details);
  }

  // 신고 취소: 사유를 골라야 확정할 수 있습니다.
  if (cancelingNumber === report.number) {
    const box = createElement("div", "cancel-box");
    const field = createElement("div", "report-field");
    const selectId = "cancelReason-" + report.number;
    const label = createElement("label", "", "신고를 취소하는 이유");
    const select = createElement("select");
    const error = createElement("p", "field-error");

    label.htmlFor = selectId;
    select.id = selectId;
    select.setAttribute("aria-describedby", selectId + "Error");
    error.id = selectId + "Error";
    error.setAttribute("role", "alert");
    ["", "물건을 찾았어요", "잘못 신고했어요", "더 이상 찾지 않아요"].forEach(function (reason) {
      const option = createElement("option", "", reason || "이유를 선택하세요");
      option.value = reason;
      select.append(option);
    });
    field.append(label, select, error);

    const boxActions = createElement("div", "step-actions");
    boxActions.append(
      createActionButton("취소하지 않기", "secondary-button", "keep", report.number),
      createActionButton("신고 취소 확정", "danger-button", "confirm-cancel", report.number)
    );
    box.append(
      field,
      createElement("p", "field-help", "취소하면 이 신고로는 습득 알림을 받을 수 없고, 되돌릴 수 없습니다."),
      boxActions
    );
    item.append(box);
  }

  const actions = createElement("div", "step-actions");
  const toggleButton = createActionButton(isOpen ? "접기" : "자세히 보기", "secondary-button", "toggle", report.number);
  toggleButton.setAttribute("aria-expanded", String(isOpen));
  actions.append(toggleButton);
  if (!isCanceled && cancelingNumber !== report.number) {
    actions.append(createActionButton("신고 취소", "danger-button", "cancel", report.number));
  }
  item.append(actions);

  return item;
}

function renderHistory() {
  const activeCount = reports.filter(function (report) {
    return report.status === "active";
  }).length;
  const matches = getFilteredReports();
  const conditionText = getConditionText();

  historyStats.textContent = "전체 " + reports.length + "건 · 접수 중 " + activeCount
    + "건 · 취소 " + (reports.length - activeCount) + "건";
  historyStats.hidden = reports.length === 0;
  historySearch.hidden = reports.length === 0;

  // 10주차: 필터 버튼의 선택 표시(is-active · aria-pressed)와 상태별 건수를 목록과 함께 바꿉니다.
  const counts = { all: reports.length, active: activeCount, canceled: reports.length - activeCount };
  filterButtons.forEach(function (button) {
    const isActive = button.dataset.filter === appliedStatus;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
    button.querySelector(".filter-count").textContent = counts[button.dataset.filter] + "건";
  });

  historyList.textContent = "";
  matches.forEach(function (report) {
    historyList.append(createHistoryItem(report));
  });
  // 결과가 없으면 빈 목록 대신 안내 문구만 보여 줍니다.
  historyList.hidden = matches.length === 0;
  historyEmpty.hidden = matches.length !== 0;

  if (reports.length === 0) {
    // ① 전체 목록이 없는 경우: 어떤 필터를 골랐든 신고부터 하도록 안내합니다.
    historyResultText.textContent = "표시 중인 신고 0건";
    historyEmptyText.textContent = "아직 접수한 신고가 없습니다. 잃어버린 물건이 있다면 먼저 분실물 신고를 해 주세요.";
    historyEmptyAction.textContent = "분실물 신고하러 가기";
  } else if (matches.length === 0) {
    // ② 신고는 있지만 선택한 조건에 맞는 결과만 없는 경우
    historyResultText.textContent = conditionText + " · 전체 " + reports.length + "건 중 0건 표시";
    if (appliedKeyword === "") {
      historyEmptyText.textContent = appliedStatus === "canceled"
        ? "취소한 신고가 없습니다. 접수한 신고 " + reports.length + "건은 모두 '접수 중'입니다."
        : "접수 중인 신고가 없습니다. 접수한 신고 " + reports.length + "건은 모두 취소되었습니다.";
      historyEmptyAction.textContent = "전체 신고 보기";
    } else {
      historyEmptyText.textContent = conditionText + "에 맞는 신고가 없습니다. "
        + "검색어를 줄이거나 '전체' 필터를 눌러 보세요.";
      historyEmptyAction.textContent = "조건 초기화하고 전체 보기";
    }
  } else {
    historyResultText.textContent = (conditionText === "" ? "전체" : conditionText)
      + " · " + matches.length + "건 표시 중 (전체 " + reports.length + "건, 최근 신고가 위)";
  }
}

// 다시 만든 목록에서 특정 신고의 버튼으로 초점을 옮깁니다. 버튼이 없으면 false를 돌려줍니다.
function focusHistoryButton(number, action, options) {
  const button = historyList.querySelector('[data-number="' + number + '"][data-action="' + action + '"]');
  if (button) {
    button.focus(options);
    return true;
  }
  return false;
}

// ---------------------------------------------------------------
// 조건으로 찾기
// ---------------------------------------------------------------
// submit(신고 찾기) · change(상태): 검색어를 검사하고 통과하면 조건을 적용합니다.
function applyHistorySearch() {
  const keyword = historyKeyword.value.trim();
  const errorText = validateHistoryKeyword(keyword);

  if (errorText !== "") {
    setFieldError(historyKeyword, errorText);
    historyKeyword.focus();
    return; // 이전 결과는 그대로 둡니다.
  }

  clearFieldError(historyKeyword);
  appliedKeyword = keyword;
  historyNotice.textContent = "";
  renderHistory();
}

// 10주차 click(상태 필터 버튼): 누른 버튼의 data-filter로 바로 목록을 바꿉니다. (적용된 검색어는 유지)
function handleFilterClick(event) {
  appliedStatus = event.currentTarget.dataset.filter;
  historyNotice.textContent = "";
  renderHistory();
}

function handleHistorySearch(event) {
  event.preventDefault();
  applyHistorySearch();
}

// 검색어·상태·오류를 지우고 전체 목록을 보여 줍니다.
function resetHistorySearch() {
  historyKeyword.value = "";
  clearFieldError(historyKeyword);
  appliedKeyword = "";
  appliedStatus = "all";
  renderHistory();
}

// 14주차: 새 신고를 접수했을 때 지금 고른 조건(상태 필터 · 검색어)에 가려지면,
// 조건을 풀어 '전체'로 바꾸고 이유를 알려 줍니다. (예: '취소됨'을 보던 중 새 신고 → 목록에 새 신고가 없어 보이던 문제)
// 새 신고가 이미 보이는 조건이면 사용자가 고른 조건을 그대로 둡니다.
function showNewReportInHistory(report) {
  if (getFilteredReports().includes(report)) {
    return;
  }
  const conditionText = getConditionText();
  historyKeyword.value = "";
  clearFieldError(historyKeyword);
  appliedKeyword = "";
  appliedStatus = "all";
  historyNotice.textContent = "방금 접수한 신고 " + report.number + "도 보이도록 목록 조건(" + conditionText
    + ")을 풀고 '전체'로 바꿨습니다.";
}

// click(조건 초기화)
function handleHistoryReset() {
  resetHistorySearch();
  historyKeyword.focus();
}

// click(내역 없음·결과 없음 안내 버튼): 상황에 맞는 다음 행동으로 이동합니다.
function handleHistoryEmptyAction() {
  if (reports.length > 0) {
    handleHistoryReset();
    return;
  }

  // 신고가 하나도 없으면 분실물 신고로 이동합니다. (이미 시작했다면 지금 단계 제목으로)
  const target = reportIntro.hidden
    ? document.querySelector(".report-step:not([hidden]) h3")
    : reportStartButton;
  goToSection("report", target); // 10주차: 메뉴의 현재 위치도 '분실물 신고'로 바뀝니다.
}

// ---------------------------------------------------------------
// 목록 안의 버튼: 자세히 보기 · 신고 취소 · 취소하지 않기 · 신고 취소 확정
// ---------------------------------------------------------------
function confirmCancel(number) {
  const reasonSelect = document.querySelector("#cancelReason-" + number);
  const report = findReport(number);

  if (reasonSelect.value === "") {
    setFieldError(reasonSelect, "취소하는 이유를 선택해 주세요. 취소하지 않으려면 '취소하지 않기'를 누르세요.");
    reasonSelect.focus();
    return;
  }

  report.status = "canceled";
  report.cancelReason = reasonSelect.value;
  report.canceledAt = getTimeText();
  cancelingNumber = "";
  openNumber = number;

  historyNotice.textContent = number + " 신고를 취소했습니다.";
  if (report.contact === "email") {
    historyNotice.textContent += " 이 신고에 대한 이메일 알림도 더 이상 보내지 않습니다.";
  }
  if (report.cancelReason === "물건을 찾았어요") {
    historyNotice.textContent += " 물건을 찾으셨다니 다행입니다!";
  }
  // '접수 중'만 보고 있으면 취소한 신고가 목록에서 빠지므로 이유를 알려 줍니다.
  if (appliedStatus === "active") {
    historyNotice.textContent += " 지금은 '접수 중'만 보고 있어 목록에서 빠졌습니다. 위의 '전체' 필터를 누르면 다시 볼 수 있습니다.";
  }
  // 9주차: 취소한 상태도 브라우저 저장 공간에 반영합니다.
  if (!storeReports()) {
    historyNotice.textContent += " (브라우저에 저장하지 못해 새로고침하면 취소 전 상태로 보일 수 있습니다.)";
  }

  renderHistory();
  if (!focusHistoryButton(number, "toggle")) {
    document.querySelector(".filter-button.is-active").focus();
  }
}

function handleHistoryListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }
  const number = button.dataset.number;
  const action = button.dataset.action;

  if (action === "toggle") {
    openNumber = openNumber === number ? "" : number;
    renderHistory();
    focusHistoryButton(number, "toggle");
  } else if (action === "cancel") {
    cancelingNumber = number; // 다른 신고의 취소 창은 닫힙니다.
    historyNotice.textContent = "";
    renderHistory();
    document.querySelector("#cancelReason-" + number).focus();
  } else if (action === "keep") {
    cancelingNumber = "";
    renderHistory();
    focusHistoryButton(number, "cancel");
  } else if (action === "confirm-cancel") {
    confirmCancel(number);
  }
}

// change(취소 사유): 사유를 고르면 오류 표시를 지웁니다.
function handleHistoryListChange(event) {
  if (event.target.matches("select")) {
    clearFieldError(event.target);
  }
}

// click(완료 화면의 내 신고 내역 보기): 조건을 풀고 방금 접수한 신고를 펼쳐서 보여 줍니다.
function handleReportHistory() {
  openNumber = reportNumber.textContent;
  cancelingNumber = "";
  historyNotice.textContent = "";
  resetHistorySearch();
  goToSection("history"); // 10주차: 메뉴의 현재 위치도 '내 신고 내역'으로 바뀝니다.
  focusHistoryButton(openNumber, "toggle", { preventScroll: true });
}

// 처음 화면: 아직 신고가 없다는 안내를 보여 줍니다.
renderHistory();

// 이벤트와 함수를 연결합니다.
document.querySelector("#reportHistory").addEventListener("click", handleReportHistory);
historySearch.addEventListener("submit", handleHistorySearch);
filterButtons.forEach(function (button) {
  button.addEventListener("click", handleFilterClick);
});
historyKeyword.addEventListener("input", function () {
  clearFieldError(historyKeyword);
});
document.querySelector("#historyReset").addEventListener("click", handleHistoryReset);
historyEmptyAction.addEventListener("click", handleHistoryEmptyAction);
historyList.addEventListener("click", handleHistoryListClick);
historyList.addEventListener("change", handleHistoryListChange);

// ===============================================================
// 10주차: 메뉴 이동 · 현재 위치 표시 · 모바일 메뉴
// 메뉴 클릭(hash 변경) · 새로고침 · 뒤로 가기 · 직접 스크롤 · 화면 안 버튼으로 이동한 경우 모두
// 실제로 보고 있는 section의 메뉴에 is-current와 aria-current="page"를 붙입니다.
// ===============================================================

// 1. 필요한 HTML 요소를 선택합니다.
const topBar = document.querySelector(".top-bar");
const mainNav = document.querySelector("#main-nav");
const menuToggle = document.querySelector("#menuToggle");
const navLinks = document.querySelectorAll(".site-nav a");
// 메뉴 순서대로, 각 메뉴가 가리키는 section (href="#history" → <section id="history">)
const navSections = Array.from(navLinks).map(function (link) {
  return document.querySelector(link.getAttribute("href"));
});
// 11주차: 운영체제에서 "동작 줄이기"를 켠 사용자에게는 부드러운 스크롤 대신 바로 이동합니다.
const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
// 메뉴 열기 버튼이 보이는 폭 (style.css의 @media (max-width: 960px)와 같은 값)
const mobileMenuQuery = window.matchMedia("(max-width: 960px)");

// 2. 상태를 저장할 변수를 만듭니다.
let currentSectionId = "";
let scrollLockTimer = 0; // 메뉴·버튼으로 이동하는 동안에는 스크롤 위치로 현재 메뉴를 바꾸지 않습니다.
let isScrollLocked = false;
let scrollFrame = 0;

// 현재 메뉴 표시: 해당 메뉴에만 is-current + aria-current, 나머지는 모두 제거합니다.
function setCurrentNav(sectionId) {
  currentSectionId = sectionId;
  navLinks.forEach(function (link) {
    const isCurrent = link.getAttribute("href") === "#" + sectionId;
    link.classList.toggle("is-current", isCurrent);
    if (isCurrent) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  // 11주차: 브라우저 탭 제목도 현재 메뉴에 맞춥니다. 예: "내 신고 내역 | 캠퍼스 분실물 찾기"
  const currentLink = document.querySelector('.site-nav a[aria-current="page"]');
  const pageName = currentLink ? currentLink.textContent.trim() : "서비스 소개";
  document.title = pageName + " | 캠퍼스 분실물 찾기";
}

// 주소의 #hash가 메뉴 목적지 중 하나면 그 section을, 아니면 null을 돌려줍니다.
function getHashSection() {
  return navSections.find(function (section) {
    return "#" + section.id === window.location.hash;
  }) || null;
}

// 지금 화면에 보이는 section을 찾습니다: 메뉴 막대 아래, 화면 위쪽 1/4 지점의 선을 지난 마지막 section.
function getSectionInView() {
  const line = topBar.offsetHeight + window.innerHeight * 0.25;
  let current = navSections[0];
  navSections.forEach(function (section) {
    if (section.getBoundingClientRect().top <= line) {
      current = section;
    }
  });

  // 페이지 맨 아래에서는 마지막 section(알림 받기)이 위쪽 선까지 올라오지 못하므로 따로 처리합니다.
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  if (atBottom) {
    const hashSection = getHashSection();
    // 메뉴로 고른 곳(hash)이 화면에 보이면 그 메뉴를 유지합니다.
    if (hashSection && navSections.indexOf(hashSection) >= navSections.indexOf(current)
      && hashSection.getBoundingClientRect().top < window.innerHeight) {
      return hashSection;
    }
    return navSections[navSections.length - 1];
  }
  return current;
}

// 스크롤 위치로 현재 메뉴를 맞추고, 주소의 #hash도 같은 값으로 바꿔 둡니다.
// (replaceState라서 방문 기록은 늘어나지 않고, 새로고침해도 같은 위치·같은 메뉴가 표시됩니다.)
function syncNavWithScroll() {
  scrollFrame = 0;
  if (isScrollLocked) {
    return;
  }
  const section = getSectionInView();
  if (section.id !== currentSectionId) {
    setCurrentNav(section.id);
  }
  if (window.location.hash !== "#" + section.id
    && !(window.location.hash === "" && section === navSections[0])) {
    history.replaceState(null, "", "#" + section.id);
  }
}

function handleScroll() {
  if (!scrollFrame) {
    scrollFrame = requestAnimationFrame(syncNavWithScroll);
  }
}

// 이동하는 동안(부드러운 스크롤 포함) 잠시 스크롤 위치 계산을 멈췄다가 다시 맞춥니다.
function lockScrollSync(duration) {
  isScrollLocked = true;
  clearTimeout(scrollLockTimer);
  scrollLockTimer = setTimeout(function () {
    isScrollLocked = false;
    syncNavWithScroll();
  }, duration);
}

// hashchange: 메뉴 클릭 · 본문 링크 클릭 · 뒤로/앞으로 가기로 #hash가 바뀔 때
function handleHashChange() {
  const section = getHashSection();
  if (section) {
    setCurrentNav(section.id);
    lockScrollSync(400);
  }
}

// 화면 안의 버튼(내 신고 내역 보기 · 보관 장소 확인하기 · 분실물 신고하러 가기)으로 이동할 때 사용합니다.
// pushState로 방문 기록을 남겨 뒤로 가기를 누르면 이전 위치와 메뉴로 돌아갑니다.
function goToSection(sectionId, focusTarget) {
  const section = document.querySelector("#" + sectionId);
  if (window.location.hash !== "#" + sectionId) {
    history.pushState(null, "", "#" + sectionId);
  }
  setCurrentNav(sectionId);
  lockScrollSync(1000);
  section.scrollIntoView({ behavior: reduceMotionQuery.matches ? "auto" : "smooth" });
  if (focusTarget) {
    focusTarget.focus({ preventScroll: true });
  }
}

// ---------------------------------------------------------------
// 모바일 메뉴: 실제 표시(is-open) · 버튼 문구 · aria-expanded를 항상 함께 바꿉니다.
// ---------------------------------------------------------------
function setMenuOpen(isOpen) {
  mainNav.classList.toggle("is-open", isOpen);
  menuToggle.textContent = isOpen ? "메뉴 닫기" : "메뉴 열기";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
}

// click(메뉴 열기/닫기)
function handleMenuToggle() {
  setMenuOpen(!mainNav.classList.contains("is-open"));
}

// click(메뉴 항목): 목적지로 이동하면서 펼친 메뉴를 닫습니다. (이동은 a의 기본 동작)
function handleNavLinkClick() {
  setMenuOpen(false);
}

// keydown(Esc): 펼친 메뉴를 닫고 초점을 메뉴 버튼으로 돌려줍니다.
function handleMenuKeydown(event) {
  if (event.key === "Escape" && mainNav.classList.contains("is-open")) {
    setMenuOpen(false);
    menuToggle.focus();
  }
}

// change(화면 폭): 넓은 화면 ↔ 좁은 화면이 바뀌면 메뉴를 닫힌 상태로 맞춥니다.
// (넓은 화면에서는 CSS가 메뉴를 항상 보여 주므로, 좁은 화면으로 돌아왔을 때 펼쳐진 채 남지 않게 합니다.)
function handleMenuQueryChange() {
  setMenuOpen(false);
}

// 처음 화면(새로고침 포함): 주소에 #hash가 있으면 그 메뉴를, 없으면 지금 보이는 section의 메뉴를 표시합니다.
const initialSection = getHashSection();
if (initialSection) {
  setCurrentNav(initialSection.id);
  lockScrollSync(400); // 브라우저가 hash 위치로 스크롤을 옮긴 뒤 다시 맞춥니다.
} else {
  setCurrentNav(getSectionInView().id);
}

// 이벤트와 함수를 연결합니다.
window.addEventListener("hashchange", handleHashChange);
window.addEventListener("scroll", handleScroll, { passive: true });
menuToggle.addEventListener("click", handleMenuToggle);
navLinks.forEach(function (link) {
  link.addEventListener("click", handleNavLinkClick);
});
document.querySelector(".brand").addEventListener("click", handleNavLinkClick);
document.addEventListener("keydown", handleMenuKeydown);
mobileMenuQuery.addEventListener("change", handleMenuQueryChange);

// ===============================================================
// 12주차: 재사용 UI 컴포넌트 — 아코디언 · 모달
// HTML에 data- 속성만 붙이면 같은 함수가 같은 규칙으로 동작합니다.
//   아코디언: data-accordion(묶음) · .accordion-trigger(질문 버튼) · data-accordion-all(모두 펼치기)
//   모달:     data-modal-open="모달 id"(여는 버튼) · data-modal-close(닫는 버튼) · data-modal-initial-focus(처음 초점)
// ===============================================================

// ---------------------------------------------------------------
// 아코디언
// ---------------------------------------------------------------
function getAccordionTriggers(accordion) {
  return Array.from(accordion.querySelectorAll(".accordion-trigger"));
}

// 질문 하나를 펼치거나 접습니다: aria-expanded · 답 영역 hidden · is-open 스타일 · '열기/닫기' 문구를 함께 바꿉니다.
function setAccordionItem(trigger, isOpen) {
  const panel = document.getElementById(trigger.getAttribute("aria-controls"));
  const state = trigger.querySelector(".accordion-state");

  trigger.setAttribute("aria-expanded", String(isOpen));
  panel.hidden = !isOpen;
  trigger.closest(".accordion-item").classList.toggle("is-open", isOpen);
  if (state) {
    state.textContent = isOpen ? "닫기" : "열기";
  }
}

// 펼친 개수 문구와 '모두 펼치기/모두 접기' 버튼 문구를 지금 상태에 맞춥니다.
function updateAccordionSummary(accordion) {
  const triggers = getAccordionTriggers(accordion);
  const openCount = triggers.filter(function (trigger) {
    return trigger.getAttribute("aria-expanded") === "true";
  }).length;
  const status = document.getElementById(accordion.dataset.accordionStatus);
  const allButton = document.querySelector('[data-accordion-all="' + accordion.id + '"]');

  if (status) {
    status.textContent = "질문 " + triggers.length + "개 중 " + openCount + "개 펼침";
  }
  if (allButton) {
    allButton.textContent = openCount === triggers.length ? "모두 접기" : "모두 펼치기";
  }
}

function initAccordion(accordion) {
  // click(질문 버튼): 누른 질문만 반대 상태로 바꿉니다. 여러 질문을 함께 펼쳐 비교할 수 있습니다.
  accordion.addEventListener("click", function (event) {
    const trigger = event.target.closest(".accordion-trigger");
    if (!trigger) {
      return;
    }
    setAccordionItem(trigger, trigger.getAttribute("aria-expanded") !== "true");
    updateAccordionSummary(accordion);
  });

  // keydown(질문 버튼): ↑·↓ 이전·다음 질문, Home·End 처음·마지막 질문으로 초점 이동 (Enter·Space는 버튼 기본 동작)
  accordion.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      return; // 좌우 키는 쓰지 않습니다.
    }
    const triggers = getAccordionTriggers(accordion);
    const index = triggers.indexOf(event.target);
    const nextIndex = getRovingIndex(event.key, index, triggers.length);
    if (index === -1 || nextIndex === -1) {
      return;
    }
    event.preventDefault();
    triggers[nextIndex].focus();
  });

  updateAccordionSummary(accordion);
}

// click(모두 펼치기 / 모두 접기): 하나라도 접혀 있으면 모두 펼치고, 모두 펼쳐져 있으면 모두 접습니다.
function handleAccordionAll(event) {
  const accordion = document.getElementById(event.currentTarget.dataset.accordionAll);
  const triggers = getAccordionTriggers(accordion);
  const shouldOpen = triggers.some(function (trigger) {
    return trigger.getAttribute("aria-expanded") !== "true";
  });

  triggers.forEach(function (trigger) {
    setAccordionItem(trigger, shouldOpen);
  });
  updateAccordionSummary(accordion);
}

document.querySelectorAll("[data-accordion]").forEach(initAccordion);
document.querySelectorAll("[data-accordion-all]").forEach(function (button) {
  button.addEventListener("click", handleAccordionAll);
});

// ---------------------------------------------------------------
// 모달 (dialog)
// 열기: 연 버튼을 기억 → showModal() → 처음 초점 요소로 이동, 뒤 화면 스크롤 잠금
// 닫기: × · 닫기 버튼 · Esc · 바깥 어두운 영역 클릭 → close() → 연 버튼으로 초점 복귀
// ---------------------------------------------------------------
const modalTriggers = new Map(); // 모달별로 마지막에 연 버튼

const modalSkipRestore = new Set(); // 닫은 뒤 초점을 다른 곳으로 옮길 모달 (예: 신고 확정)

function openModal(dialog, trigger) {
  modalTriggers.set(dialog, trigger || document.activeElement);
  modalSkipRestore.delete(dialog);
  dialog.showModal();
  document.body.classList.add("has-modal");

  const firstFocus = dialog.querySelector("[data-modal-initial-focus]");
  if (firstFocus) {
    firstFocus.focus();
  }
}

// restoreFocus가 false면 닫은 뒤 연 버튼으로 초점을 돌려주지 않습니다. (호출한 쪽이 초점을 직접 옮길 때)
function closeModal(dialog, restoreFocus) {
  if (restoreFocus === false) {
    modalSkipRestore.add(dialog);
  }
  if (dialog.open) {
    dialog.close(); // 'close' 이벤트에서 뒷정리합니다. (Esc로 닫혀도 같은 곳을 지납니다.)
  }
}

// close: 어떤 방법으로 닫혔든(버튼 · Esc · 바깥 클릭) 스크롤 잠금을 풀고, 연 버튼으로 초점을 돌려줍니다.
// 브라우저마다 버튼 클릭 시 초점 처리가 달라서(Safari는 클릭해도 버튼에 초점이 가지 않음) 직접 돌려줍니다.
function handleModalClose(event) {
  const dialog = event.currentTarget;
  const trigger = modalTriggers.get(dialog);
  const shouldRestore = !modalSkipRestore.has(dialog);

  modalSkipRestore.delete(dialog);
  if (!document.querySelector("dialog[open]")) {
    document.body.classList.remove("has-modal");
  }
  if (shouldRestore && trigger && document.contains(trigger)) {
    trigger.focus();
  }
}

// keydown(모달 안 Tab): 마지막 요소에서 Tab → 첫 요소, 첫 요소에서 Shift+Tab → 마지막 요소.
// 모달이 열린 동안 초점이 뒤 화면이나 브라우저 주소창으로 빠져나가지 않게 합니다.
function handleModalKeydown(event) {
  if (event.key !== "Tab") {
    return;
  }
  const dialog = event.currentTarget;
  const focusables = Array.from(dialog.querySelectorAll("button, [href], input, select, textarea"))
    .filter(function (element) {
      return !element.disabled && element.offsetParent !== null;
    });
  if (focusables.length === 0) {
    return;
  }
  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

// click(모달 안): 닫기 버튼이거나, 바깥 어두운 영역을 누르면 닫습니다.
// 어두운 영역(::backdrop)을 눌러도 event.target은 dialog 자신이므로, 누른 위치가 상자 밖인지 좌표로 한 번 더 확인합니다.
// (상자 안의 빈 여백을 눌렀을 때 닫히지 않게)
function handleModalClick(event) {
  const dialog = event.currentTarget;
  const box = dialog.getBoundingClientRect();
  const isOutside = event.clientX < box.left || event.clientX > box.right
    || event.clientY < box.top || event.clientY > box.bottom;

  if (event.target.closest("[data-modal-close]") || (event.target === dialog && isOutside)) {
    closeModal(dialog);
  }
}

// 보관 장소 상세 데이터: 버튼의 data-place 값으로 한 건을 골라 모달 내용을 만듭니다.
const placeDetails = {
  center: {
    title: "학생회관 1층 학생지원센터",
    rows: [
      ["위치", "학생회관 정문으로 들어와 오른쪽 첫 번째 창구"],
      ["운영 시간", "평일 09:00 ~ 18:00 (점심시간 12:00 ~ 13:00)"],
      ["보관 물건", "신분증·지갑·카드·전자기기 등 중요한 물건, 단과대학에서 옮겨 온 물건"],
      ["보관 기간", "30일"]
    ],
    note: "신분증이나 지갑을 찾을 때는 본인 확인을 위해 학생증을 꼭 가져와 주세요."
  },
  library: {
    title: "중앙도서관 1층 안내데스크",
    rows: [
      ["위치", "중앙도서관 1층 출입 게이트 바로 옆"],
      ["운영 시간", "매일 09:00 ~ 22:00 (시험 기간에는 24:00까지)"],
      ["보관 물건", "열람실·자료실에서 주운 책·필기구·충전기·우산 등"],
      ["보관 기간", "30일"]
    ],
    note: "중요한 물건은 다음 날 학생지원센터로 옮겨 보관합니다."
  },
  college: {
    title: "각 단과대학 행정실",
    rows: [
      ["위치", "각 단과대학 건물 1층 행정실"],
      ["운영 시간", "평일 09:00 ~ 17:00"],
      ["보관 물건", "그 건물 강의실·복도에서 주운 물건"],
      ["보관 기간", "7일 (이후 학생지원센터로 옮김)"]
    ],
    note: "7일이 지났다면 학생회관 1층 학생지원센터에 문의해 주세요."
  }
};

const placeModal = document.querySelector("#placeModal");

function renderPlaceModal(placeKey) {
  const place = placeDetails[placeKey];
  const info = document.querySelector("#placeModalInfo");

  document.querySelector("#placeModalTitle").textContent = place.title;
  document.querySelector("#placeModalNote").textContent = place.note;
  info.textContent = "";
  place.rows.forEach(function (row) {
    info.append(createElement("dt", "", row[0]), createElement("dd", "", row[1]));
  });
}

// click(data-modal-open 버튼): 문서 전체에 한 번만 연결해, 나중에 추가되는 버튼도 같은 방식으로 모달을 엽니다.
function handleModalOpenClick(event) {
  const trigger = event.target.closest("[data-modal-open]");
  if (!trigger) {
    return;
  }
  const dialog = document.getElementById(trigger.dataset.modalOpen);
  if (dialog === placeModal) {
    renderPlaceModal(trigger.dataset.place);
  }
  openModal(dialog, trigger);
}

document.querySelectorAll("dialog.modal").forEach(function (dialog) {
  dialog.addEventListener("close", handleModalClose);
  dialog.addEventListener("click", handleModalClick);
  dialog.addEventListener("keydown", handleModalKeydown);
});
document.addEventListener("click", handleModalOpenClick);

// ===============================================================
// 13주차: 작성 상태 복구 (분실물 신고)
// 문제(QA): 3단계 '내용 확인'에서 신고 확정 전에 새로고침하면 소개 화면으로 돌아가고,
//           입력·선택한 값 8개와 작성 단계가 모두 사라져 처음부터 다시 입력해야 했습니다.
// 저장: 입력하거나 선택을 바꿀 때(input · change), 1~3단계를 옮길 때 → sessionStorage(이 탭에만 보관)
// 복구: 페이지를 열 때 한 번 → 값 채우기 → 조건부 칸 · 글자 수 · 상태 문구 맞추기 → 작성하던 단계와 안내 표시
// 삭제: '처음부터 입력하기' · '다른 물건 신고하기' · 신고 저장 성공
// (완료한 신고는 9주차부터 localStorage의 '내 신고 내역'에 남고, 작성 중인 값만 sessionStorage에 따로 둡니다.)
// ===============================================================

// 1. 필요한 HTML 요소와 저장 이름
const DRAFT_KEY = "campusLostReportDraft-v1"; // 저장 형식이 바뀌면 v2로 올려 예전 값을 읽지 않게 합니다.
const draftNotice = document.querySelector("#draftNotice");
const draftStatus = document.querySelector("#draftStatus");
const draftDiscard = document.querySelector("#draftDiscard");

// 2. 안내 문구 (색만으로 구분하지 않도록 머리말을 붙입니다)
const draftMessages = {
  saved: "✓ 작성 중인 내용을 이 탭에 임시 보관했어요. 새로고침해도 이어서 쓸 수 있어요.",
  failed: "! 작성 내용을 임시 보관하지 못했어요. 새로고침하면 작성 내용이 사라질 수 있어요.",
  discarded: "처음부터 입력할 수 있어요. 이전에 작성하던 내용은 지웠습니다."
};

function setDraftStatus(text, isError) {
  // 같은 문구를 다시 넣지 않아 글자를 칠 때마다 화면 낭독기가 반복해서 읽지 않게 합니다.
  if (draftStatus.textContent !== text) {
    draftStatus.textContent = text;
  }
  draftNotice.classList.toggle("is-error", isError === true);
}

// ---------------------------------------------------------------
// 값 모으기: 입력값 + 선택값 + 현재 단계
// 숨겨진 조건부 칸(이름·표시, 이메일)의 값도 함께 보관합니다. (9주차와 같이 다시 열면 그대로 보이게)
// ---------------------------------------------------------------
function getDraftValues() {
  return {
    category: itemCategory.value,
    detail: itemDetail.value,
    hasMark: hasMark.checked,
    mark: itemMark.value,
    place: lostPlace.value,
    date: lostDate.value,
    contact: getContactValue(),
    email: contactEmail.value,
    step: currentStep
  };
}

// 아무것도 입력·선택하지 않은 처음 양식은 보관하지 않습니다.
function hasDraftInput(draft) {
  return Boolean(draft.category || draft.detail.trim() || draft.hasMark || draft.mark.trim()
    || draft.place || draft.date || draft.contact || draft.email.trim());
}

// ---------------------------------------------------------------
// 임시 보관 · 삭제
// ---------------------------------------------------------------
function saveDraft() {
  if (currentStep > 3) {
    return; // 완료 화면은 보관하지 않습니다.
  }
  const draft = getDraftValues();
  if (!hasDraftInput(draft)) {
    clearDraft();
    return;
  }
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    setDraftStatus(draftMessages.saved, false);
    draftDiscard.hidden = false;
  } catch (error) {
    // 저장 공간이 막혀도 지금 화면의 입력값은 그대로 남습니다. 새로고침하면 사라질 수 있다고만 알립니다.
    setDraftStatus(draftMessages.failed, true);
  }
}

function clearDraft() {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch (error) {
    // 저장소에 접근할 수 없는 경우: 지울 것도 없으므로 화면 안내만 정리합니다.
  }
  draftDiscard.hidden = true;
  setDraftStatus("", false);
}

// ---------------------------------------------------------------
// 보관값을 안전하게 읽기: 없거나, 읽을 수 없거나, 형식이 다르면 null → 빈 양식(소개 화면)
// ---------------------------------------------------------------
function readDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY));
    if (!draft || typeof draft !== "object" || typeof draft.detail !== "string") {
      return null;
    }
    return draft;
  } catch (error) {
    return null;
  }
}

// 문자열만 받고, 입력칸의 최대 글자 수를 넘으면 자릅니다.
function toDraftText(value, max) {
  return typeof value === "string" ? value.slice(0, max) : "";
}

// select에 실제로 있는 선택지일 때만 고릅니다. (없는 값이면 '선택하세요' 상태)
function selectDraftOption(select, value) {
  const exists = Array.from(select.options).some(function (option) {
    return option.value === value;
  });
  select.value = exists ? value : "";
}

// 단계의 필수값이 모두 조건을 만족하는지 확인합니다. (오류 문구는 띄우지 않음)
function isStepComplete(step) {
  return stepFields[step].every(function (field) {
    return field.disabled || fieldRules[field.id]() === "";
  });
}

// ---------------------------------------------------------------
// 값과 화면 상태를 함께 복구합니다. (페이지를 열 때 한 번)
// ---------------------------------------------------------------
function restoreDraft() {
  const draft = readDraft();
  if (!draft) {
    clearDraft(); // 읽을 수 없는 값은 남겨 두지 않습니다.
    return;
  }

  // ① 입력값 · 선택값 채우기
  selectDraftOption(itemCategory, draft.category);
  itemDetail.value = toDraftText(draft.detail, 30);
  hasMark.checked = draft.hasMark === true;
  itemMark.value = toDraftText(draft.mark, 20);
  selectDraftOption(lostPlace, draft.place);
  lostDate.value = /^\d{4}-\d{2}-\d{2}$/.test(draft.date) ? draft.date : "";
  contactRadios.forEach(function (radio) {
    radio.checked = radio.value === draft.contact;
  });
  contactEmail.value = toDraftText(draft.email, 100);

  // ② 조건부 칸(표시 · disabled · aria-expanded)과 글자 수 · 조건 충족 문구 맞추기
  setConditionalField(hasMark, itemMarkField, itemMark, hasMark.checked);
  setConditionalField(contactEmailRadio, contactEmailField, contactEmail, getContactValue() === "email");
  [itemDetail, itemMark, contactEmail].forEach(updateFieldStatus);

  // ③ 작성 단계: 앞 단계가 모두 채워져 있을 때만 보관한 단계를 엽니다. (아니면 채워야 할 첫 단계)
  let step = [1, 2, 3].includes(draft.step) ? draft.step : 1;
  if (step >= 2 && !isStepComplete(1)) {
    step = 1;
  } else if (step === 3 && !isStepComplete(2)) {
    step = 2;
  }
  if (step === 3) {
    renderReportSummary(); // 확인 화면은 복구한 값으로 다시 만듭니다.
  }

  // ④ 소개 화면 대신 작성하던 단계를 보여 주고 안내합니다. (복구한 값을 다시 저장하지 않도록 saveStep = false)
  reportIntro.hidden = true;
  reportForm.hidden = false;
  showReportStep(step, false, false);
  setDraftStatus("↺ 작성하던 신고를 불러왔어요. " + step + "단계 '" + reportStepNames[step - 1]
    + "'부터 이어서 작성하세요.", false);
  draftDiscard.hidden = false;
}

// click(처음부터 입력하기): 임시 보관한 내용과 입력값을 모두 지우고 빈 1단계를 엽니다. '내 신고 내역'은 그대로입니다.
function handleDraftDiscard() {
  if (isSaving) {
    return;
  }
  handleReportRestart(); // 9주차 초기화(값 · 조건부 칸 · 오류 · 상태 문구 · 버튼)를 그대로 사용 + clearDraft()
  setDraftStatus(draftMessages.discarded, false);
}

// ---------------------------------------------------------------
// 13주차 사용자 테스트 반영 (P01, 1차): "이전 정보를 볼 때 '이전' 버튼 말고 위의 '물건 정보', '장소·연락'을 눌러 돌아가고 싶다"
// → 진행 표시에서 지나온 단계(✓)만 누를 수 있게 합니다. 값은 '이전'과 같이 그대로 남고, 앞으로 건너뛰지는 않습니다.
// ---------------------------------------------------------------
const reportProgress = document.querySelector("#reportProgress");

function updateProgressButtons() {
  reportProgress.querySelectorAll(".progress-step").forEach(function (button) {
    const buttonStep = Number(button.dataset.goStep);
    const canGo = buttonStep < currentStep && currentStep <= 3 && !isSaving;
    button.disabled = !canGo;
    // 보이는 문구(예: 물건 정보)를 그대로 포함한 이름으로, 누르면 무슨 일이 생기는지 알려 줍니다.
    if (canGo) {
      button.setAttribute("aria-label", reportStepNames[buttonStep - 1] + " 단계로 돌아가기 (입력한 값 유지)");
    } else {
      button.removeAttribute("aria-label");
    }
  });
}

// click(진행 표시의 단계 이름): 지나온 단계로 돌아가고 그 단계 제목으로 초점을 옮깁니다.
function handleProgressClick(event) {
  const button = event.target.closest(".progress-step");
  if (!button || button.disabled || isSaving) {
    return;
  }
  showReportStep(Number(button.dataset.goStep));
}

// 이벤트 연결: 폼 안의 모든 입력·선택 변경을 한곳에서 받습니다. (이벤트 위임)
reportProgress.addEventListener("click", handleProgressClick);
reportForm.addEventListener("input", saveDraft);
reportForm.addEventListener("change", saveDraft);
draftDiscard.addEventListener("click", handleDraftDiscard);

// 페이지를 열 때(새로고침 포함) 한 번 복구합니다.
restoreDraft();
