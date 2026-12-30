document.addEventListener("DOMContentLoaded", () => {
  const loginView = document.getElementById("loginView");
  const dashboardView = document.getElementById("dashboardView");
  const loginForm = document.getElementById("teacherLoginForm");
  const loginMessage = document.getElementById("loginMessage");
  const logoutBtn = document.getElementById("logoutBtn");

  // Demo credentials (simulated prototype only)
  const DEMO_EMAIL = "teacher@campustrack.edu";
  const DEMO_PASS = "demo123";

  if (sessionStorage.getItem("demo_teacher_logged_in") === "true") {
    showDashboard();
  }

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = document.getElementById("teacherEmail").value.trim().toLowerCase();
      const pass = document.getElementById("teacherPassword").value;

      if (email === DEMO_EMAIL && pass === DEMO_PASS) {
        sessionStorage.setItem("demo_teacher_logged_in", "true");
        showDashboard();
      } else {
        showMsg(loginMessage, "Invalid demo credentials. Use teacher@campustrack.edu and demo123.", "error");
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem("demo_teacher_logged_in");
      dashboardView.hidden = true;
      loginView.hidden = false;
    });
  }

  function showDashboard() {
    loginView.hidden = true;
    dashboardView.hidden = false;
    renderStudentList("");
  }

  // Action Tab Switching
  const tabBtns = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".action-panel");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.remove("active"));
      panels.forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(targetId).classList.add("active");
    });
  });

  // Strict min/max clamping helper
  const manualMessage = document.getElementById("manualMessage");

  function clampValue(input, customMax) {
    if (!input || input.value === "") return 0;
    const min = input.min !== "" ? Number(input.min) : 0;
    const max = customMax !== undefined ? customMax : (input.max !== "" ? Number(input.max) : 100);
    let val = Number(input.value);

    if (Number.isNaN(val)) {
      input.value = min;
      return min;
    }
    if (val > max) {
      input.value = max;
      showMsg(manualMessage, `Maximum allowed value is ${max}.`, "error");
      return max;
    }
    if (val < min) {
      input.value = min;
      showMsg(manualMessage, `Minimum allowed value is ${min}.`, "error");
      return min;
    }
    return val;
  }

  // ========== SMART ATTENDANCE CALCULATOR ==========
  const daysOpenInput = document.getElementById("daysOpen");
  const daysAttendedInput = document.getElementById("daysAttended");
  const attendanceBadge = document.getElementById("attendanceCalcBadge");
  const scoreAttendanceInput = document.getElementById("scoreAttendance");

  function updateAttendanceCalc() {
    const openDays = clampValue(daysOpenInput, 365);
    let attended = clampValue(daysAttendedInput, openDays > 0 ? openDays : 365);

    if (openDays > 0 && attended > openDays) {
      attended = openDays;
      daysAttendedInput.value = openDays;
      showMsg(manualMessage, `Days attended cannot exceed total days college opened (${openDays}).`, "error");
    }

    const percent = openDays > 0 ? (attended / openDays) * 100 : 0;
    const autoScore = Math.round(((percent / 100) * 20) * 10) / 10;

    if (attendanceBadge) {
      attendanceBadge.textContent = `${percent.toFixed(1)}% · Auto Score: ${autoScore} / 20`;
    }
    if (scoreAttendanceInput && openDays > 0) {
      scoreAttendanceInput.value = Math.min(20, autoScore);
      updateAssessmentTotal();
    }
  }

  if (daysOpenInput && daysAttendedInput) {
    daysOpenInput.addEventListener("input", updateAttendanceCalc);
    daysAttendedInput.addEventListener("input", updateAttendanceCalc);
  }

  // ========== SUBJECTS WITH FIXED DEMO CREDITS & LIVE SGPI ==========
  const subjectListEl = document.getElementById("subjectEntryList");
  const addSubjectBtn = document.getElementById("addSubjectBtn");
  const liveSgpiBadge = document.getElementById("liveSgpiBadge");

  // Sample fixed-credit subject template (marked as demo; official CCSU credits set once in DB)
  const subjects = [
    { name: "Subject 1 (e.g. OOP)", credits: 4, maxMarks: 100, marks: "" },
    { name: "Subject 2 (e.g. DBMS)", credits: 4, maxMarks: 100, marks: "" },
    { name: "Subject 3 (e.g. Web Tech)", credits: 4, maxMarks: 100, marks: "" },
    { name: "Subject 4 (e.g. Software Eng.)", credits: 3, maxMarks: 100, marks: "" },
    { name: "Subject 5 (e.g. Practical Lab)", credits: 2, maxMarks: 100, marks: "" }
  ];

  function marksToDemoGradePoint(marks) {
    if (marks >= 90) return 10;
    if (marks >= 80) return 9;
    if (marks >= 70) return 8;
    if (marks >= 60) return 7;
    if (marks >= 50) return 6;
    if (marks >= 40) return 5;
    return 0;
  }

  function calcLiveSgpi() {
    let totalCredits = 0;
    let weightedSum = 0;

    subjects.forEach((s) => {
      if (s.marks !== "" && !Number.isNaN(Number(s.marks))) {
        const gp = marksToDemoGradePoint(Number(s.marks));
        totalCredits += s.credits;
        weightedSum += s.credits * gp;
      }
    });

    const sgpi = totalCredits > 0 ? weightedSum / totalCredits : 0;
    if (liveSgpiBadge) {
      liveSgpiBadge.textContent = `SGPI: ${sgpi.toFixed(2)}`;
    }
    return sgpi;
  }

  function renderSubjects() {
    if (!subjectListEl) return;
    subjectListEl.innerHTML = subjects
      .map(
        (sub, idx) => `
        <div class="subject-entry-row">
          <input type="text" class="sub-name-input" data-idx="${idx}" value="${sub.name}" aria-label="Subject name" />
          <span class="credit-locked" title="Fixed university syllabus credit">Credit: ${sub.credits} (Fixed)</span>
          <div class="marks-cap-wrap">
            <input type="number" class="sub-marks-input" data-idx="${idx}" min="0" max="${sub.maxMarks}" value="${sub.marks}" placeholder="Marks" />
            <span class="muted-xs">/ ${sub.maxMarks}</span>
          </div>
        </div>`
      )
      .join("");

    subjectListEl.querySelectorAll(".sub-name-input").forEach((inp) => {
      inp.addEventListener("input", () => {
        subjects[Number(inp.dataset.idx)].name = inp.value;
      });
    });

    subjectListEl.querySelectorAll(".sub-marks-input").forEach((inp) => {
      inp.addEventListener("input", () => {
        const idx = Number(inp.dataset.idx);
        const clamped = clampValue(inp, subjects[idx].maxMarks);
        subjects[idx].marks = inp.value === "" ? "" : clamped;
        calcLiveSgpi();
      });
    });
  }

  if (addSubjectBtn) {
    addSubjectBtn.addEventListener("click", () => {
      subjects.push({
        name: `Subject ${subjects.length + 1}`,
        credits: 3,
        maxMarks: 100,
        marks: ""
      });
      renderSubjects();
    });
  }

  renderSubjects();

  // ========== 100-POINT ASSESSMENT CALCULATOR ==========
  const assessInputs = document.querySelectorAll(".assess-input");
  const totalPreview = document.getElementById("assessTotalPreview");
  const manualForm = document.getElementById("manualEntryForm");

  function updateAssessmentTotal() {
    let total = 0;
    assessInputs.forEach((el) => {
      total += clampValue(el);
    });
    total = Math.min(100, Math.round(total * 10) / 10);
    if (totalPreview) totalPreview.textContent = `Total: ${total} / 100`;
    return total;
  }

  assessInputs.forEach((input) => {
    input.addEventListener("input", updateAssessmentTotal);
  });

  if (manualForm) {
    manualForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const roll = document.getElementById("mRoll").value.trim();
      const sem = document.getElementById("mSemester").value;

      if (!roll) {
        showMsg(manualMessage, "Please enter a student roll number first.", "error");
        return;
      }

      const sgpi = calcLiveSgpi();
      const total = updateAssessmentTotal();
      bumpUpdatedCount(`${roll} — ${sem} saved (SGPI ${sgpi.toFixed(2)}, ${total}/100)`);
      showMsg(manualMessage, `Saved demo record for ${roll} (${sem}) · SGPI: ${sgpi.toFixed(2)} · Points: ${total}/100.`, "info");
    });
  }

  // ========== 1. UPLOAD RESULTS SIMULATION ==========
  const extractBtn = document.getElementById("extractResultsBtn");
  const extractedPreview = document.getElementById("extractedPreview");
  const saveExtractedBtn = document.getElementById("saveExtractedBtn");
  const uploadMessage = document.getElementById("uploadMessage");

  if (extractBtn) {
    extractBtn.addEventListener("click", () => {
      extractedPreview.hidden = false;
      showMsg(uploadMessage, "Preview loaded (simulated). Please review before approving.", "info");
    });
  }

  if (saveExtractedBtn) {
    saveExtractedBtn.addEventListener("click", () => {
      bumpUpdatedCount("Batch Upload — 2 demo records verified");
      showMsg(uploadMessage, "Demo records marked as saved. Real database saving will connect via Java/MySQL.", "info");
    });
  }

  // ========== 3. ADMIT CARD SCANNER (SIMULATED OCR) ==========
  const runOcrBtn = document.getElementById("runOcrBtn");
  const ocrResults = document.getElementById("ocrResults");
  const approveOcrBtn = document.getElementById("approveOcrBtn");
  const ocrMessage = document.getElementById("ocrMessage");

  if (runOcrBtn) {
    runOcrBtn.addEventListener("click", () => {
      ocrResults.hidden = false;
      showMsg(ocrMessage, "Simulated OCR complete. Please review the detected fields and duplicate flag.", "info");
    });
  }

  if (approveOcrBtn) {
    approveOcrBtn.addEventListener("click", () => {
      const roll = document.getElementById("ocrRoll").value.trim();
      const name = document.getElementById("ocrName").value.trim();
      bumpUpdatedCount(`${roll} · ${name} — Admit card verified`);
      showMsg(ocrMessage, `Teacher verified and approved ${name} (${roll}) in demo mode.`, "info");
    });
  }

  // ========== 4. EDIT EXISTING RECORDS ==========
  const sampleStudents = [
    { roll: "2401001", name: "Aarav S.", cgpi: "9.18", status: "Updated" },
    { roll: "CT-2409", name: "CT-2409", cgpi: "9.32", status: "Updated" },
    { roll: "CT-2418", name: "Demo Student", cgpi: "7.58", status: "Pending" },
    { roll: "2401006", name: "Priya V.", cgpi: "8.95", status: "Updated" },
    { roll: "2401012", name: "Meera T.", cgpi: "7.74", status: "Pending" }
  ];

  const searchInput = document.getElementById("studentSearch");
  const editList = document.getElementById("studentEditList");
  const historyList = document.getElementById("updateHistoryList");

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      renderStudentList(searchInput.value.trim().toLowerCase());
    });
  }

  function renderStudentList(query) {
    if (!editList) return;
    const filtered = sampleStudents.filter(
      (s) => s.roll.toLowerCase().includes(query) || s.name.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
      editList.innerHTML = `<p class="muted-xs">No matching student found.</p>`;
      return;
    }

    editList.innerHTML = filtered
      .map(
        (s) => `
      <div class="edit-row">
        <div>
          <strong>${s.name}</strong> <span class="muted-xs">(${s.roll})</span>
          <div class="muted-xs">Current CGPI: ${s.cgpi}</div>
        </div>
        <div class="edit-row-actions">
          <span class="status-pill ${s.status === "Updated" ? "good" : "warn"}">${s.status}</span>
          <button type="button" class="btn-small" data-roll="${s.roll}">Mark Updated</button>
        </div>
      </div>`
      )
      .join("");

    editList.querySelectorAll(".btn-small").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = sampleStudents.find((st) => st.roll === btn.dataset.roll);
        if (target && target.status !== "Updated") {
          target.status = "Updated";
          bumpUpdatedCount(`${target.roll} · ${target.name} — Record marked updated`);
          renderStudentList(searchInput ? searchInput.value.trim().toLowerCase() : "");
        }
      });
    });
  }

  function bumpUpdatedCount(logText) {
    const updatedEl = document.getElementById("statRecordsUpdated");
    const pendingEl = document.getElementById("statPendingRecords");
    if (updatedEl) updatedEl.textContent = Number(updatedEl.textContent) + 1;
    if (pendingEl && Number(pendingEl.textContent) > 0) {
      pendingEl.textContent = Number(pendingEl.textContent) - 1;
    }
    if (historyList) {
      const li = document.createElement("li");
      li.innerHTML = `<strong>Just now</strong> — ${logText}`;
      historyList.prepend(li);
    }
  }

  function showMsg(el, text, type) {
    if (!el) return;
    el.textContent = text;
    el.className = `form-message ${type}`;
    el.hidden = false;
  }
});
