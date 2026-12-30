document.addEventListener("DOMContentLoaded", () => {
  // Active demo student identifier (falls back to CT-2418 for prototype preview)
  const storedRoll = sessionStorage.getItem("demo_roll");
  const currentStudentId = storedRoll ? storedRoll : "CT-2418";

  // Sample dataset (14 students) — privacy-safe display names / anonymized IDs
  const performanceData = [
    { id: "2401001", name: "Aarav S.", label: "Approved Name", score: 94 },
    { id: "CT-2409", name: "CT-2409", label: "Anonymized ID", score: 91 },
    { id: "2401003", name: "Neha K.", label: "Approved Name", score: 89 },
    { id: "2401004", name: "Rohan M.", label: "Approved Name", score: 87 },
    { id: "CT-2414", name: "CT-2414", label: "Anonymized ID", score: 85 },
    { id: "2401006", name: "Priya V.", label: "Approved Name", score: 83 },
    { id: "2401007", name: "Kabir R.", label: "Approved Name", score: 81 },
    { id: "CT-2404", name: "CT-2404", label: "Anonymized ID", score: 79 },
    { id: "2401009", name: "Sneha D.", label: "Approved Name", score: 77 },
    { id: "2401010", name: "Ankit P.", label: "Approved Name", score: 75 },
    { id: "CT-2411", name: "CT-2411", label: "Anonymized ID", score: 73 },
    { id: "2401012", name: "Meera T.", label: "Approved Name", score: 71 },
    { id: "CT-2418", name: "You (Demo Student)", label: "Anonymized ID · CT-2418", score: 69 },
    { id: "2401014", name: "Dev B.", label: "Approved Name", score: 66 }
  ];

  const cgpiData = [
    { id: "CT-2409", name: "CT-2409", label: "Anonymized ID", score: 9.32 },
    { id: "2401001", name: "Aarav S.", label: "Approved Name", score: 9.18 },
    { id: "2401006", name: "Priya V.", label: "Approved Name", score: 8.95 },
    { id: "2401003", name: "Neha K.", label: "Approved Name", score: 8.82 },
    { id: "CT-2414", name: "CT-2414", label: "Anonymized ID", score: 8.64 },
    { id: "2401004", name: "Rohan M.", label: "Approved Name", score: 8.51 },
    { id: "2401009", name: "Sneha D.", label: "Approved Name", score: 8.38 },
    { id: "2401007", name: "Kabir R.", label: "Approved Name", score: 8.20 },
    { id: "CT-2404", name: "CT-2404", label: "Anonymized ID", score: 8.05 },
    { id: "2401010", name: "Ankit P.", label: "Approved Name", score: 7.92 },
    { id: "2401012", name: "Meera T.", label: "Approved Name", score: 7.74 },
    { id: "CT-2418", name: "You (Demo Student)", label: "Anonymized ID · CT-2418", score: 7.58 },
    { id: "CT-2411", name: "CT-2411", label: "Anonymized ID", score: 7.40 },
    { id: "2401014", name: "Dev B.", label: "Approved Name", score: 7.12 }
  ];

  renderLeaderboard("performanceRankingList", performanceData, "points", currentStudentId);
  renderLeaderboard("cgpiRankingList", cgpiData, "cgpi", currentStudentId);

  function renderLeaderboard(containerId, items, type, myId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Sort highest score first
    const sorted = [...items].sort((a, b) => b.score - a.score);
    const top10 = sorted.slice(0, 10);

    // Find current student's rank
    const myIndex = sorted.findIndex((item) => item.id === myId);
    const inTop10 = myIndex !== -1 && myIndex < 10;

    let html = top10
      .map((item, index) => buildRow(item, index + 1, type, item.id === myId))
      .join("");

    // Show "My Ranking" at the bottom only if NOT in Top 10
    if (!inTop10) {
      const myItem =
        myIndex !== -1
          ? sorted[myIndex]
          : sorted.find((item) => item.id === "CT-2418") || sorted[sorted.length - 1];
      const myRank = myIndex !== -1 ? myIndex + 1 : sorted.indexOf(myItem) + 1;

      html += `
        <div class="my-rank-divider">
          <span>My Ranking</span>
        </div>
        ${buildRow(myItem, myRank, type, true)}
      `;
    }

    container.innerHTML = html;
  }

  function buildRow(item, rank, type, isMe) {
    const scoreText = type === "points" ? `${item.score} / 100` : item.score.toFixed(2);
    const percent = type === "points" ? item.score : (item.score / 10) * 100;
    const topClass = rank <= 3 ? `rank-top rank-${rank}` : "";
    const meClass = isMe ? "is-me" : "";
    const displayName = isMe && !item.name.includes("You") ? `${item.name} (You)` : item.name;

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
});
