document.addEventListener("DOMContentLoaded", () => {
  // Load roll/course entered on Homepage (or fallback to sample student)
  const demoRoll = sessionStorage.getItem("demo_roll") || "CT-2418";
  const demoCourse = sessionStorage.getItem("demo_course") || "BCA";

  const student = {
    name: demoRoll === "2401001" ? "Aarav Sharma" : "Riya Verma",
    roll: demoRoll,
    course: demoCourse,
    admissionYear: 2024,
    attendance: 84
  };

  // Sample semester data (clearly demo values — NOT official CCSU credits/marks)
  const semesters = [
    {
      label: "2024 · Sem 1",
      year: "2024",
      subjects: [
        { code: "DEMO-101", name: "Programming Fundamentals", marks: 78, credits: 4, gradePoint: 8 },
        { code: "DEMO-102", name: "Computer Organization", marks: 72, credits: 4, gradePoint: 7 },
        { code: "DEMO-103", name: "Mathematics I", marks: 81, credits: 4, gradePoint: 8 },
        { code: "DEMO-104", name: "Business Communication", marks: 76, credits: 3, gradePoint: 8 }
      ]
    },
    {
      label: "2025 · Sem 2",
      year: "2025",
      subjects: [
        { code: "DEMO-201", name: "Data Structures & C", marks: 83, credits: 4, gradePoint: 8 },
        { code: "DEMO-202", name: "Operating Systems", marks: 74, credits: 4, gradePoint: 7 },
        { code: "DEMO-203", name: "Mathematics II", marks: 79, credits: 4, gradePoint: 8 },
        { code: "DEMO-204", name: "Digital Electronics", marks: 70, credits: 3, gradePoint: 7 }
      ]
    },
    {
      label: "2026 · Sem 3",
      year: "2026",
      subjects: [
        { code: "DEMO-301", name: "Object-Oriented Programming", marks: 86, credits: 4, gradePoint: 9 },
        { code: "DEMO-302", name: "Database Management Systems", marks: 80, credits: 4, gradePoint: 8 },
        { code: "DEMO-303", name: "Web Technologies", marks: 88, credits: 4, gradePoint: 9 },
        { code: "DEMO-304", name: "Software Engineering", marks: 75, credits: 3, gradePoint: 8 }
      ]
    }
  ];

  // Proposed 100-Point Performance Assessment Model
  const assessment = [
    { name: "Academic Performance", score: 27, max: 35, color: "#2c6d43", note: "Steady improvement from Sem 1 to Sem 3." },
    { name: "Attendance", score: 17, max: 20, color: "#3b8c58", note: "84% overall attendance across recorded classes." },
    { name: "Participation", score: 11, max: 15, color: "#64ae7c", note: "Active in coding labs and class discussions." },
    { name: "Active Roles", score: 7, max: 10, color: "#8ec69f", note: "Volunteered during college tech seminar." },
    { name: "Discipline", score: 9, max: 10, color: "#b5dbc0", note: "Timely submissions and lab conduct." },
    { name: "Behaviour", score: 9, max: 10, color: "#d5eadb", note: "Respectful and cooperative with peers & faculty." }
  ];

  const achievements = [
    { title: "College Coding Quiz — Participant", date: "Feb 2026", tag: "Participation", cls: "good" },
    { title: "Tech Seminar Volunteer", date: "Nov 2025", tag: "Active Role", cls: "neutral" },
    { title: "Consistent Attendance Recognition", date: "May 2025", tag: "Attendance", cls: "good" }
  ];

  // ---- Calculate SGPI & CGPI using exact formulas ----
  function calcSemesterStats(sem) {
    let totalCredits = 0;
    let weightedSum = 0;
    sem.subjects.forEach((sub) => {
      totalCredits += sub.credits;
      weightedSum += sub.credits * sub.gradePoint;
    });
    const sgpi = totalCredits ? weightedSum / totalCredits : 0;
    return { totalCredits, sgpi };
  }

  let overallWeightedSgpi = 0;
  let overallCredits = 0;
  semesters.forEach((sem) => {
    const stats = calcSemesterStats(sem);
    sem._sgpi = stats.sgpi;
    sem._credits = stats.totalCredits;
    overallWeightedSgpi += stats.sgpi * stats.totalCredits;
    overallCredits += stats.totalCredits;
  });
  const cgpi = overallCredits ? overallWeightedSgpi / overallCredits : 0;
  const totalPoints = assessment.reduce((sum, item) => sum + item.score, 0);

  // ---- Populate Profile & Top Metrics ----
  document.getElementById("studentName").textContent = student.name;
  document.getElementById("studentRoll").textContent = student.roll;
  document.getElementById("studentCourse").textContent = student.course;
  document.getElementById("studentYear").textContent = student.admissionYear;
  document.getElementById("profileLine").textContent = `${student.name} · ${student.course} (${student.admissionYear} Batch)`;

  document.getElementById("metricCgpi").textContent = cgpi.toFixed(2);
  document.getElementById("metricAttendance").textContent = `${student.attendance}%`;
  document.getElementById("metricPoints").textContent = totalPoints;
  document.getElementById("summaryCgpi").textContent = cgpi.toFixed(2);

  // ---- Render Donut Chart (Pure CSS Conic Gradient) ----
  const donut = document.getElementById("assessmentDonut");
  const legend = document.getElementById("assessmentLegend");
  document.getElementById("donutTotal").textContent = totalPoints;

  let currentDeg = 0;
  const gradientStops = [];
  assessment.forEach((item) => {
    const sliceDeg = (item.score / 100) * 360;
    gradientStops.push(`${item.color} ${currentDeg}deg ${currentDeg + sliceDeg}deg`);
    currentDeg += sliceDeg;
  });
  // Remaining empty slice out of 100
  gradientStops.push(`#edf2ee ${currentDeg}deg 360deg`);
  donut.style.background = `conic-gradient(${gradientStops.join(", ")})`;

  legend.innerHTML = assessment
    .map(
      (item) => `
      <div class="legend-item">
        <span class="legend-dot" style="background:${item.color}"></span>
        <span class="legend-name">${item.name}</span>
        <strong>${item.score}/${item.max}</strong>
      </div>`
    )
    .join("");

  // ---- Render Attendance Semi-Circle Gauge ----
  const gauge = document.getElementById("attendanceGauge");
  document.getElementById("gaugePercent").textContent = `${student.attendance}%`;
  const gaugeDeg = (student.attendance / 100) * 180;
  gauge.style.background = `conic-gradient(from 270deg, #3b8c58 0deg ${gaugeDeg}deg, #e3e9e4 ${gaugeDeg}deg 180deg, transparent 180deg 360deg)`;

  // ---- Render Achievements ----
  document.getElementById("achievementList").innerHTML = achievements
    .map(
      (a) => `
      <div class="activity-row">
        <div>
          <div class="activity-title">${a.title}</div>
          <div class="muted-xs">${a.date}</div>
        </div>
        <span class="status-pill ${a.cls}">${a.tag}</span>
      </div>`
    )
    .join("");

  // ---- Render Semester Tabs & Table ----
  const semTabs = document.getElementById("semesterTabs");
  semTabs.innerHTML = semesters
    .map(
      (sem, idx) =>
        `<button type="button" class="sem-tab ${idx === semesters.length - 1 ? "active" : ""}" data-idx="${idx}">${sem.label}</button>`
    )
    .join("");

  function renderSemester(idx) {
    const sem = semesters[idx];
    document.getElementById("semesterTableBody").innerHTML = sem.subjects
      .map(
        (sub) => `
        <tr>
          <td><code>${sub.code}</code></td>
          <td>${sub.name}</td>
          <td>${sub.marks} / 100</td>
          <td>${sub.credits}</td>
          <td><strong>${sub.gradePoint}</strong></td>
        </tr>`
      )
      .join("");
    document.getElementById("selectedSgpi").textContent = sem._sgpi.toFixed(2);
    document.getElementById("selectedCredits").textContent = sem._credits;
  }

  renderSemester(semesters.length - 1);

  semTabs.querySelectorAll(".sem-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      semTabs.querySelectorAll(".sem-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderSemester(Number(btn.dataset.idx));
    });
  });

  // ---- Render Assessment Explanation ----
  document.getElementById("assessmentExplainList").innerHTML = assessment
    .map(
      (item) => `
      <div class="explain-row">
        <div>
          <strong>${item.name}</strong>
          <div class="muted-xs">${item.note}</div>
        </div>
        <span class="status-pill good">${item.score} / ${item.max}</span>
      </div>`
    )
    .join("");

  // ---- Render Academic History Timeline (2024 - 2026) ----
  document.getElementById("academicTimeline").innerHTML = semesters
    .map(
      (sem) => `
      <div class="timeline-item">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <strong>${sem.label}</strong> — Sample SGPI: <strong>${sem._sgpi.toFixed(2)}</strong> (${sem._credits} demo credits)
        </div>
      </div>`
    )
    .join("");

  // ---- Download PDF Button (clean printable report) ----
  const pdfBtn = document.getElementById("downloadPdfBtn");
  if (pdfBtn) {
    pdfBtn.addEventListener("click", () => {
      window.print();
    });
  }
});
