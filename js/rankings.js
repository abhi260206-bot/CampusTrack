document.addEventListener("DOMContentLoaded", () => {
  if (!window.CampusStore) return;

  const store = window.CampusStore;
  const currentRoll = (sessionStorage.getItem("demo_roll") || "CT-2418").trim().toLowerCase();
  const filterSelect = document.getElementById("rankingCourseFilter");

  function renderAll() {
    const course = filterSelect ? filterSelect.value : "ALL";
    let students = store.loadStudents();

    if (course && course !== "ALL") {
      students = students.filter((s) => s.course === course);
    }

    const perfItems = students.map((s) => ({
      roll: s.roll,
      name: store.getPublicLabel(s),
      label: `${s.course} · ${s.showNameInRanking ? "Approved Name" : "Anonymized ID"}`,
      score: store.calcAssessmentTotal(s.assessment)
    }));

    const cgpiItems = students.map((s) => ({
      roll: s.roll,
      name: store.getPublicLabel(s),
      label: `${s.course} · ${s.showNameInRanking ? "Approved Name" : "Anonymized ID"}`,
      score: store.calcCgpi(s)
    }));

    renderLeaderboard("performanceRankingList", perfItems, "points", currentRoll);
    renderLeaderboard("cgpiRankingList", cgpiItems, "cgpi", currentRoll);
  }

  function renderLeaderboard(containerId, items, type, myRollLower) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (items.length === 0) {
      container.innerHTML = `<p class="muted-xs">No students found for this course yet.</p>`;
      return;
    }

    const sorted = [...items].sort((a, b) => b.score - a.score);
    const top10 = sorted.slice(0, 10);
    const myIndex = sorted.findIndex((i) => i.roll.toLowerCase() === myRollLower);
    const inTop10 = myIndex !== -1 && myIndex < 10;

    let html = top10
      .map((item, idx) => buildRow(item, idx + 1, type, item.roll.toLowerCase() === myRollLower))
      .join("");

    if (myIndex !== -1 && !inTop10) {
      html += `
        <div class="my-rank-divider">
          <span>My Ranking</span>
        </div>
        ${buildRow(sorted[myIndex], myIndex + 1, type, true)}
      `;
    }

    container.innerHTML = html;
  }

  function buildRow(item, rank, type, isMe) {
    const scoreText = type === "points" ? `${item.score} / 100` : item.score.toFixed(2);
    const percent = type === "points" ? Math.min(100, item.score) : Math.min(100, (item.score / 10) * 100);
    const topClass = rank <= 3 ? `rank-top rank-${rank}` : "";
    const meClass = isMe ? "is-me" : "";
    const displayName = isMe ? `${item.name} (You)` : item.name;

    return `
      <div class="ranking-row ${meClass}">
        <div class="rank-badge ${topClass}">#${rank}</div>
        <div class="rank-info">
          <div class="rank-name">${displayName}</div>
          <div class="rank-meta">${item.label}</div>
          <div class="mini-progress">
            <div class="mini-progress-fill" style="width: ${percent}%"></div>
          </div>
        </div>
        <div class="rank-score">${scoreText}</div>
      </div>
    `;
  }

  if (filterSelect) {
    filterSelect.addEventListener("change", renderAll);
  }

  renderAll();
});
