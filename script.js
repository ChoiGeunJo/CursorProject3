const CATEGORY_LABELS = {
  science: "과학·연구",
  art: "예술·창작",
  animal: "동물",
  food: "음식",
  weird: "기묘함",
};

const grid = document.getElementById("cards-grid");
const overlay = document.getElementById("modal-overlay");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modal-body");
const modalClose = document.getElementById("modal-close");
const shuffleBtn = document.getElementById("shuffle-btn");

let currentFilter = "all";

function renderWeirdness(level) {
  return Array.from({ length: 5 }, (_, i) =>
    `<span class="${i < level ? "filled" : ""}"></span>`
  ).join("");
}

function renderCards(jobs) {
  grid.innerHTML = jobs
    .map(
      (job, i) => `
    <article
      class="job-card"
      style="--card-color: ${job.color}; animation-delay: ${i * 0.06}s"
      data-id="${job.id}"
      tabindex="0"
      role="button"
      aria-label="${job.title} 자세히 보기"
    >
      <span class="card-emoji">${job.emoji}</span>
      <div class="card-category">${CATEGORY_LABELS[job.category]}</div>
      <h3 class="card-title">${job.title}</h3>
      <p class="card-tagline">"${job.tagline}"</p>
      <div class="card-meta">
        <span>📍 ${job.country}</span>
        <div class="weirdness" title="기묘함 지수 ${job.weirdness}/5">
          ${renderWeirdness(job.weirdness)}
        </div>
      </div>
    </article>
  `
    )
    .join("");

  grid.querySelectorAll(".job-card").forEach((card) => {
    card.addEventListener("click", () => openModal(Number(card.dataset.id)));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(Number(card.dataset.id));
      }
    });
  });
}

function openModal(id) {
  const job = JOBS.find((j) => j.id === id);
  if (!job) return;

  modalBody.innerHTML = `
    <div class="modal-emoji">${job.emoji}</div>
    <h2 class="modal-title">${job.title}</h2>
    <p class="modal-tagline">"${job.tagline}"</p>
    <div class="modal-info-grid">
      <div class="modal-info-item">
        <label>국가</label>
        <span>${job.country}</span>
      </div>
      <div class="modal-info-item">
        <label>예상 연봉</label>
        <span>${job.salary}</span>
      </div>
      <div class="modal-info-item">
        <label>카테고리</label>
        <span>${CATEGORY_LABELS[job.category]}</span>
      </div>
      <div class="modal-info-item">
        <label>기묘함 지수</label>
        <span>${"●".repeat(job.weirdness)}${"○".repeat(5 - job.weirdness)}</span>
      </div>
    </div>
    <p class="modal-description">${job.description}</p>
    <div class="modal-fun-fact">
      <strong>재미있는 사실</strong>
      ${job.funFact}
    </div>
  `;

  overlay.classList.add("open");
  document.body.style.overflow = "hidden";
  modalClose.focus();
}

function closeModal() {
  overlay.classList.remove("open");
  document.body.style.overflow = "";
}

function filterJobs(category) {
  currentFilter = category;
  const filtered =
    category === "all" ? JOBS : JOBS.filter((j) => j.category === category);
  renderCards(filtered);
}

function shuffleRecommend() {
  const random = JOBS[Math.floor(Math.random() * JOBS.length)];
  filterJobs("all");
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === "all");
  });

  setTimeout(() => {
    const card = grid.querySelector(`[data-id="${random.id}"]`);
    if (card) {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      card.classList.add("highlight");
      setTimeout(() => card.classList.remove("highlight"), 1500);
      setTimeout(() => openModal(random.id), 600);
    }
  }, 100);
}

document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    filterJobs(btn.dataset.filter);
  });
});

modalClose.addEventListener("click", closeModal);
overlay.addEventListener("click", (e) => {
  if (e.target === overlay) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

shuffleBtn.addEventListener("click", shuffleRecommend);

document.getElementById("job-count").textContent = JOBS.length;
renderCards(JOBS);
