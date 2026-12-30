document.addEventListener("DOMContentLoaded", () => {
  if (!window.CampusStore) return;
  const store = window.CampusStore;

  const requestedRoll = sessionStorage.getItem("demo_roll") || "CT-2418";
  const student = store.findByRoll(requestedRoll) || store.findByRoll("CT-2418") || store.loadStudents()[0];
  if (!student) return;

  const notFoundBanner = student.roll.toLowerCase() !== requestedRoll.toLowerCase();
  const attendancePct = store.calcAttendancePercent(student);
  const cgpi = store.calcCgpi(student);
  const totalPoints = store.calcAssessmentTotal(student.assessment);

  // Profile
  document.getElementById("studentName").textContent = student.name;
  document.getElementById("studentRoll").textContent = student.roll;
  document.getElementById("studentCourse").textContent = student.course;
  document.getElementById("studentYear").textContent = student.admissionYear;
  document.getElementById("profileLine").textContent = notFoundBanner
    ? `Roll "${requestedRoll}" not found yet — showing sample student ${student.name} (${student.roll}).`
    : `${student.name} · ${student.course} (${student.admissionYear} Batch)`;

  // Snapshot metrics
  document.getElementById("metricCgpi").textContent = cgpi.toFixed(2);
  document.getElementById("metricAttendance").textContent = `${attendancePct}%`;
  document.getElementById("metricPoints").textContent = totalPoints;
  document.getElementById("summaryCgpi").textContent = cgpi.toFixed(2);

  const standingEl = document.getElementById("standingPill");
  if (standingEl) {
    if (cgpi >= 8.5) {
      standingEl.textContent = "Excelling";
      standingEl.className = "status-pill good";
    } else if (cgpi >= 7.0) {
      standingEl.textContent = "On Track";
      standingEl.className = "status-pill good";
    } else {
      standingEl.textContent = "Needs Focus";
      standingEl.className = "status-pill warn";
    }
  }

  // Degree progress (based on recorded semesters out of 6)
  const semCount = (student.semesters || []).length;
  const degreePct = Math.min(100, Math.round((semCount / 6) * 100));
  document.getElementById("degreeProgressText").textContent = `${degreePct}% completed (${semCount}/6 sem)`;
  document.getElementById("degreeProgressFill").style.width = `${degreePct}%`;

  // 100-Point Assessment Donut Chart
  const a = student.assessment || {};
  const assessmentItems = [
    { name: "Academic Performance", score: Number(a.academic) || 0, max: 35, color: "#2c6d43" },
    { name: "Attendance", score: Number(a.attendance) || 0, max: 20, color: "#3b8c58" },
    { name: "Participation", score: Number(a.participation) || 0, max: 15, color: "#64ae7c" },
    { name: "Active Roles", score: Number(a.activeRoles) || 0, max: 10, color: "#8ec69f" },
    { name: "Discipline", score: Number(a.discipline) || 0, max: 10, color: "#b5dbc0" },
    { name: "Behaviour", score: Number(a.behaviour) || 0, max: 10, color: "#d5eadb" }
  ];

  const donut = document.getElementById("assessmentDonut");
  const legend = document.getElementById("assessmentLegend");
  document.getElementById("donutTotal").textContent = totalPoints;

  let deg = 0;
  const stops = [];
  assessmentItems.forEach((item) => {
    const slice = (item.score / 100) * 360;
    stops.push(`${item.color} ${deg}deg ${deg + slice}deg`);
    deg += slice;
  });
  stops.push(`#edf2ee ${deg}deg 360deg`);
  donut.style.background = `conic-gradient(${stops.join(", ")})`;

  legend.innerHTML = assessmentItems
    .map(
      (item) => `
      <div class="legend-item">
        <span class="legend-dot" style="background:${item.color}"></span>
        <span class="legend-name">${item.name}</span>
        <strong>${item.score}/${item.max}</strong>
      </div>`
    )
    .join("");

  // Attendance Gauge
  const gauge = document.getElementById("attendanceGauge");
  document.getElementById("gaugePercent").textContent = `${attendancePct}%`;
  const gaugeDeg = (Math.min(100, attendancePct) / 100) * 180;
  gauge.style.background = `conic-gradient(from 270deg, #3b8c58 0deg ${gaugeDeg}deg, #e3e9e4 ${gaugeDeg}deg 180deg, transparent 180deg 360deg)`;

  // Achievements
  const ach = student.achievements && student.achievements.length
    ? student.achievements
    : [{ title: "No achievements recorded yet", date: "—", tag: "Pending", cls: "neutral" }];

  document.getElementById("achievementList").innerHTML = ach
    .map(
      (item) => `
      <div class="activity-row">
        <div>
          <div class="activity-title">${item.title}</div>
          <div class="muted-xs">${item.date}</div>
        </div>
        <span class="status-pill ${item.cls || "good"}">${item.tag || "Activity"}</span>
      </div>`
    )
    .join("");

  // Semesters & Dynamic SGPI
  const semesters = student.semesters || [];
  const semTabs = document.getElementById("semesterTabs");
  semTabs.innerHTML = semesters
    .map(
      (sem, idx) =>
        `<button type="button" class="sem-tab ${idx === semesters.length - 1 ? "active" : ""}" data-idx="${idx}">${sem.label}</button>`
    )
    .join("");

  function renderSemester(idx) {
    const sem = semesters[idx];
    if (!sem) return;
    const stats = store.calcSemesterStats(sem);
    document.getElementById("semesterTableBody").innerHTML = (sem.subjects || [])
      .map((sub) => {
        const gp = sub.gradePoint !== undefined ? sub.gradePoint : store.marksToGradePoint(sub.marks || 0);
        return `
        <tr>
          <td><code>${sub.code || "SUB"}</code></td>
          <td>${sub.name}</td>
          <td>${sub.marks} / ${sub.maxMarks || 100}</td>
          <td>${sub.credits}</td>
          <td><strong>${gp}</strong></td>
        </tr>`;
      })
      .join("");
    document.getElementById("selectedSgpi").textContent = stats.sgpi.toFixed(2);
    document.getElementById("selectedCredits").textContent = stats.totalCredits;
  }

  if (semesters.length) renderSemester(semesters.length - 1);

  semTabs.querySelectorAll(".sem-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      semTabs.querySelectorAll(".sem-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderSemester(Number(btn.dataset.idx));
    });
  });

  // Assessment explanation notes
  const explainNote = a.explanation || "Updated by authorized teacher.";
  document.getElementById("assessmentExplainList").innerHTML = assessmentItems
    .map(
      (item) => `
      <div class="explain-row">
        <div>
          <strong>${item.name}</strong>
          <div class="muted-xs">${explainNote}</div>
        </div>
        <span class="status-pill good">${item.score} / ${item.max}</span>
      </div>`
    )
    .join("");

  // Timeline
  document.getElementById("academicTimeline").innerHTML = semesters
    .map((sem) => {
      const st = store.calcSemesterStats(sem);
      return `
      <div class="timeline-item">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <strong>${sem.label}</strong> — SGPI: <strong>${st.sgpi.toFixed(2)}</strong> (${st.totalCredits} demo credits)
        </div>
      </div>`;
    })
    .join("");

  // Print PDF
  const pdfBtn = document.getElementById("downloadPdfBtn");
  if (pdfBtn) pdfBtn.addEventListener("click", () => window.print());
});
