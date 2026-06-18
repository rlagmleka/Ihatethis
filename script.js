// HTML 요소를 JavaScript에서 사용할 수 있도록 가져옵니다.
const projectForm = document.querySelector("#projectForm");
const projectNameInput = document.querySelector("#projectName");
const projectDescriptionInput = document.querySelector("#projectDescription");
const difficultyInput = document.querySelector("#difficulty");
const durationInput = document.querySelector("#duration");
const statusInput = document.querySelector("#status");
const progressInput = document.querySelector("#progress");
const progressValue = document.querySelector("#progressValue");
const projectList = document.querySelector("#projectList");
const searchInput = document.querySelector("#searchInput");
const resultText = document.querySelector("#resultText");
const totalCount = document.querySelector("#totalCount");
const averageProgress = document.querySelector("#averageProgress");
const doneCount = document.querySelector("#doneCount");
const darkModeButton = document.querySelector("#darkModeButton");
const darkModeIcon = document.querySelector("#darkModeIcon");

// localStorage에 저장할 때 사용할 이름입니다.
const PROJECT_STORAGE_KEY = "clubProjects";
const DARK_MODE_STORAGE_KEY = "clubProjectDarkMode";

// 저장된 프로젝트가 있으면 불러오고, 없으면 빈 배열로 시작합니다.
let projects = JSON.parse(localStorage.getItem(PROJECT_STORAGE_KEY)) || [];

// 저장된 다크모드 설정이 있으면 화면에 바로 적용합니다.
const savedDarkMode = localStorage.getItem(DARK_MODE_STORAGE_KEY) === "true";
document.body.classList.toggle("dark", savedDarkMode);
darkModeIcon.textContent = savedDarkMode ? "☀" : "☾";

// 프로젝트 배열을 localStorage에 저장하는 함수입니다.
function saveProjects() {
  localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(projects));
}

// 난이도와 진행률을 보고 추천 문장을 만들어 주는 함수입니다.
function makeRecommendation(difficulty, progress) {
  if (progress === 100) {
    return "완성된 프로젝트입니다. 발표 자료나 시연 준비를 시작해도 좋습니다.";
  }

  if (difficulty === "어려움" && progress < 40) {
    return "난이도가 높고 아직 초반입니다. 기능을 작은 단위로 나누어 진행해 보세요.";
  }

  if (difficulty === "쉬움" && progress >= 70) {
    return "마무리가 가까워졌습니다. 디자인과 오류 점검을 해보면 좋습니다.";
  }

  if (progress < 30) {
    return "아직 시작 단계입니다. 오늘 할 일 1가지를 정해서 진행해 보세요.";
  }

  if (progress >= 70) {
    return "완성이 가까워지고 있습니다. 테스트와 피드백을 받아보세요.";
  }

  return "좋은 속도로 진행 중입니다. 현재 계획을 유지해 보세요.";
}

// 상태 이름에 들어 있는 공백을 CSS 클래스에 쓰기 좋게 바꿉니다.
function makeStatusClass(status) {
  return `status-${status.replaceAll(" ", "")}`;
}

// 사용자가 입력한 특수 문자를 HTML이 아니라 일반 글자로 보여주기 위한 함수입니다.
function escapeHTML(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// 프로젝트 카드들을 화면에 그리는 함수입니다.
function renderProjects() {
  const keyword = searchInput.value.trim().toLowerCase();

  // 검색어가 있으면 이름 또는 설명에 검색어가 포함된 프로젝트만 보여줍니다.
  const filteredProjects = projects.filter((project) => {
    const name = project.name.toLowerCase();
    const description = project.description.toLowerCase();
    return name.includes(keyword) || description.includes(keyword);
  });

  projectList.innerHTML = "";

  if (filteredProjects.length === 0) {
    projectList.innerHTML = '<div class="empty">조건에 맞는 프로젝트가 없습니다.</div>';
  }

  filteredProjects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "project-card";

    card.innerHTML = `
      <div class="project-card-header">
        <div>
          <h3>${escapeHTML(project.name)}</h3>
          <div class="badges">
            <span class="badge">난이도 ${project.difficulty}</span>
            <span class="badge">예상 ${escapeHTML(project.duration)}</span>
            <span class="badge ${makeStatusClass(project.status)}">${project.status}</span>
          </div>
        </div>
        <button class="delete-button" type="button" data-id="${project.id}">삭제</button>
      </div>
      <p class="description">${escapeHTML(project.description)}</p>
      <div class="progress-row">
        <div class="progress-bar" aria-label="진행률">
          <div class="progress-fill" style="width: ${project.progress}%"></div>
        </div>
        <span class="progress-number">${project.progress}%</span>
      </div>
      <p class="recommendation">${makeRecommendation(project.difficulty, project.progress)}</p>
    `;

    projectList.appendChild(card);
  });

  updateSummary(filteredProjects.length);
}

// 전체 개수, 평균 진행률, 완성 프로젝트 개수를 계산해서 보여줍니다.
function updateSummary(filteredCount) {
  const total = projects.length;
  const progressSum = projects.reduce((sum, project) => sum + project.progress, 0);
  const average = total === 0 ? 0 : Math.round(progressSum / total);
  const done = projects.filter((project) => project.status === "완성").length;

  totalCount.textContent = `${total}개`;
  averageProgress.textContent = `${average}%`;
  doneCount.textContent = `${done}개`;

  if (total === 0) {
    resultText.textContent = "등록된 프로젝트가 없습니다.";
  } else if (searchInput.value.trim() === "") {
    resultText.textContent = `총 ${total}개의 프로젝트가 있습니다.`;
  } else {
    resultText.textContent = `검색 결과 ${filteredCount}개를 보여주는 중입니다.`;
  }
}

// 진행률 슬라이더를 움직일 때 현재 값을 글자로 보여줍니다.
progressInput.addEventListener("input", () => {
  progressValue.textContent = `${progressInput.value}%`;
});

// 등록 버튼을 누르면 새 프로젝트를 배열에 추가합니다.
projectForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const newProject = {
    id: Date.now(),
    name: projectNameInput.value.trim(),
    description: projectDescriptionInput.value.trim(),
    difficulty: difficultyInput.value,
    duration: durationInput.value.trim(),
    status: statusInput.value,
    progress: Number(progressInput.value)
  };

  projects.unshift(newProject);
  saveProjects();
  renderProjects();

  projectForm.reset();
  progressInput.value = 50;
  progressValue.textContent = "50%";
});

// 삭제 버튼은 프로젝트 카드 안에 있기 때문에 목록 영역에서 클릭을 감지합니다.
projectList.addEventListener("click", (event) => {
  if (!event.target.classList.contains("delete-button")) {
    return;
  }

  const projectId = Number(event.target.dataset.id);
  projects = projects.filter((project) => project.id !== projectId);
  saveProjects();
  renderProjects();
});

// 검색창에 글자를 입력할 때마다 목록을 다시 보여줍니다.
searchInput.addEventListener("input", renderProjects);

// 다크모드 버튼을 누르면 body에 dark 클래스를 켜고 끕니다.
darkModeButton.addEventListener("click", () => {
  const isDarkMode = document.body.classList.toggle("dark");
  localStorage.setItem(DARK_MODE_STORAGE_KEY, isDarkMode);
  darkModeIcon.textContent = isDarkMode ? "☀" : "☾";
});

// 페이지를 처음 열었을 때 저장된 프로젝트를 화면에 보여줍니다.
renderProjects();
