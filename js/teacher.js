document.addEventListener("DOMContentLoaded", () => {
  const store = window.CampusStore;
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
    injectCreateStudentBox();
    refreshStats();
    renderStudentList("");
    renderHistory();
  }

  // Action Tab Switching
  const tabBtns = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".action-panel");

  function switchTab(tabId) {
    tabBtns.forEach((b) => b.classList.toggle("active", b.dataset.tab === tabId));
    panels.forEach((p) => p.classList.toggle("active", p.id === tabId));
  }

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  // Live Stat Counters from CampusStore
  function refreshStats() {
    if (!store) return;
    const list = store.loadStudents();
    const updated = list.filter((s) => s.status === "Updated").length;
    const pending = list.length - updated;

    const totalEl = document.getElementById("statTotalStudents");
    const updEl = document.getElementById("statRecordsUpdated");
    const pendEl = document.getElementById("statPendingRecords");
    if (totalEl) totalEl.textContent = list.length;
    if (updEl) updEl.textContent = updated;
    if (pendEl) pendEl.textContent = pending;
  }

  // ========== INJECT "CREATE NEW STUDENT ID" BOX ==========
  function injectCreateStudentBox() {
    if (!store || document.getElementById("createStudentBox")) return;
    const editPanel = document.getElementById("editPanel");
    if (!editPanel) return;

    const courseOpts = store.COURSES.map((c) => `<option value="${c}">${c}</option>`).join("");
    const box = document.createElement("div");
    box.id = "createStudentBox";
    box.style.cssText = "background:#f5f9f6;border:1px solid #d5e6da;border-radius:14px;padding:16px;margin-bottom:20px;";
    box.innerHTML = `
      <h3 style="font-size:1rem;margin-bottom:4px;">+ Create New Student ID</h3>
      <p class="muted-xs" style="margin-bottom:12px;">Add a student in any course. They'll immediately appear in Rankings and Student Dashboard.</p>
      <div class="manual-grid">
        <div class="form-group">
          <label for="newRoll">Roll Number</label>
          <input type="text" id="newRoll" placeholder="e.g. 2402001" />
        </div>
        <div class="form-group">
          <label for="newName">Full Name</label>
          <input type="text" id="newName" placeholder="e.g. Aman Verma" />
        </div>
        <div class="form-group">
          <label for="newCourse">Course</label>
          <select id="newCourse">${courseOpts}</select>
        </div>
        <div class="form-group">
          <label for="newYear">Admission Year</label>
          <input type="number" id="newYear" min="2020" max="2030" value="2024" />
        </div>
        <div class="form-group full-row" style="flex-direction:row;align-items:center;gap:8px;">
          <input type="checkbox" id="newShowName" style="width:18px;height:18px;" />
          <label for="newShowName" style="margin:0;font-weight:500;">Show name publicly in Rankings (otherwise anonymized roll ID)</label>
        </div>
        <div class="full-row">
          <button type="button" id="createStudentBtn" class="btn btn-primary">Create Student ID</button>
        </div>
      </div>
      <div id="createStudentMsg" class="form-message" hidden></div>
    `;

    editPanel.insertBefore(box, editPanel.querySelector(".form-group"));

    document.getElementById("createStudentBtn").addEventListener("click", () => {
      const roll = document.getElementById("newRoll").value.trim();
      const name = document.getElementById("newName").value.trim();
      const course = document.getElementById("newCourse").value;
      const year = Number(document.getElementById("newYear").value) || 2024;
      const showName = document.getElementById("newShowName").checked;
      const msgEl = document.getElementById("createStudentMsg");

      if (!roll || !name) {
        showMsg(msgEl, "Please enter both Roll Number and Full Name.", "error");
        return;
      }
      if (store.findByRoll(roll)) {
        showMsg(msgEl, `Roll number "${roll}" already exists. Use Edit below to update it.`, "error");
        return;
      }

      const newStudent = {
        roll,
        name,
        displayName: showName ? name : roll,
        showNameInRanking: showName,
        course,
        admissionYear: year,
        daysOpen: 90,
        daysAttended: 0,
        status: "Pending",
        assessment: {
          academic: 0,
          attendance: 0,
          participation: 0,
          activeRoles: 0,
          discipline: 0,
          behaviour: 0,
          explanation: "New student profile created. Awaiting teacher evaluation."
        },
        achievements: [],
        semesters: [
          {
            label: `${year} · Sem 1`,
            subjects: [
              { code: "DEMO-101", name: "Subject 1", credits: 4, maxMarks: 100, marks: 0, gradePoint: 0 },
              { code: "DEMO-102", name: "Subject 2", credits: 4, maxMarks: 100, marks: 0, gradePoint: 0 },
              { code: "DEMO-103", name: "Subject 3", credits: 4, maxMarks: 100, marks: 0, gradePoint: 0 },
              { code: "DEMO-104", name: "Subject 4", credits: 3, maxMarks: 100, marks: 0, gradePoint: 0 },
              { code: "DEMO-105", name: "Subject 5 (Lab)", credits: 2, maxMarks: 100, marks: 0, gradePoint: 0 }
            ]
          }
        ]
      };

      store.upsertStudent(newStudent);
      store.addLog(`Created new student ${roll} · ${name} (${course})`);
      refreshStats();
      renderStudentList("");
      renderHistory();
      showMsg(msgEl, `Created ${name} (${roll}, ${course})! Tap "Edit" below to enter marks & attendance.`, "info");
      document.getElementById("newRoll").value = "";
      document.getElementById("newName").value = "";
    });
  }

  // ========== STRICT MIN/MAX CLAMPING ==========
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

  // ========== ATTENDANCE AUTO-CALC ==========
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

  // ========== SUBJECTS WITH FIXED CREDITS & LIVE SGPI ==========
  const subjectListEl = document.getElementById("subjectEntryList");
  const addSubjectBtn = document.getElementById("addSubjectBtn");
  const liveSgpiBadge = document.getElementById("liveSgpiBadge");

  let subjects = [
    { code: "DEMO-101", name: "Subject 1", credits: 4, maxMarks: 100, marks: "" },
    { code: "DEMO-102", name: "Subject 2", credits: 4, maxMarks: 100, marks: "" },
    { code: "DEMO-103", name: "Subject 3", credits: 4, maxMarks: 100, marks: "" },
    { code: "DEMO-104", name: "Subject 4", credits: 3, maxMarks: 100, marks: "" },
    { code: "DEMO-105", name: "Subject 5 (Lab)", credits: 2, maxMarks: 100, marks: "" }
  ];

  function calcLiveSgpi() {
    let totalCredits = 0;
    let weightedSum = 0;
    subjects.forEach((s) => {
      if (s.marks !== "" && !Number.isNaN(Number(s.marks))) {
        const gp = store ? store.marksToGradePoint(Number(s.marks)) : 0;
        totalCredits += Number(s.credits);
        weightedSum += Number(s.credits) * gp;
      }
    });
    const sgpi = totalCredits > 0 ? weightedSum / totalCredits : 0;
    if (liveSgpiBadge) liveSgpiBadge.textContent = `SGPI: ${sgpi.toFixed(2)}`;
    return sgpi;
  }

  function renderSubjects() {
    if (!subjectListEl) return;
    subjectListEl.innerHTML = subjects
      .map(
        (sub, idx) => `
        <div class="subject-entry-row">
          <input type="text" class="sub-name-input" data-idx="${idx}" value="${sub.name}" aria-label="Subject name" />
          <span class="credit-locked">Credit: ${sub.credits} (Fixed)</span>
          <div class="marks-cap-wrap">
            <input type="number" class="sub-marks-input" data-idx="${idx}" min="0" max="${sub.maxMarks || 100}" value="${sub.marks}" placeholder="Marks" />
            <span class="muted-xs">/ ${sub.maxMarks || 100}</span>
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
        const clamped = clampValue(inp, subjects[idx].maxMarks || 100);
        subjects[idx].marks = inp.value === "" ? "" : clamped;
        calcLiveSgpi();
      });
    });
  }

  if (addSubjectBtn) {
    addSubjectBtn.addEventListener("click", () => {
      subjects.push({
        code: `DEMO-${101 + subjects.length}`,
        name: `Subject ${subjects.length + 1}`,
        credits: 3,
        maxMarks: 100,
        marks: ""
      });
      renderSubjects();
    });
  }

  renderSubjects();

  // ========== 100-POINT ASSESSMENT TOTAL ==========
  const assessInputs = document.querySelectorAll(".assess-input");
  const totalPreview = document.getElementById("assessTotalPreview");
  const manualForm = document.getElementById("manualEntryForm");

  function updateAssessmentTotal() {
    let total = 0;
    assessInputs.forEach((el) => { total += clampValue(el); });
    total = Math.min(100, Math.round(total * 10) / 10);
    if (totalPreview) totalPreview.textContent = `Total: ${total} / 100`;
    return total;
  }

  assessInputs.forEach((input) => input.addEventListener("input", updateAssessmentTotal));

  // Load any student into Manual Entry form
  function loadStudentIntoForm(student) {
    if (!student) return;
    document.getElementById("mRoll").value = student.roll;
    if (daysOpenInput) daysOpenInput.value = student.daysOpen || 90;
    if (daysAttendedInput) daysAttendedInput.value = student.daysAttended || 0;

    const a = student.assessment || {};
    document.getElementById("scoreAcademic").value = a.academic || 0;
    document.getElementById("scoreAttendance").value = a.attendance || 0;
    document.getElementById("scoreParticipation").value = a.participation || 0;
    document.getElementById("scoreRoles").value = a.activeRoles || 0;
    document.getElementById("scoreDiscipline").value = a.discipline || 0;
    document.getElementById("scoreBehaviour").value = a.behaviour || 0;
    document.getElementById("mExplanation").value = a.explanation || "";

    const lastSem = student.semesters && student.semesters[student.semesters.length - 1];
    if (lastSem && lastSem.subjects && lastSem.subjects.length) {
      subjects = lastSem.subjects.map((sub) => ({ ...sub }));
      renderSubjects();
    }

    updateAttendanceCalc();
    calcLiveSgpi();
    updateAssessmentTotal();
    switchTab("manualPanel");
    showMsg(manualMessage, `Loaded ${student.name} (${student.roll} · ${student.course}). Make changes and tap Save.`, "info");
  }

  // Save Manual Entry directly to CampusStore!
  if (manualForm && store) {
    manualForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const roll = document.getElementById("mRoll").value.trim();
      const semLabel = document.getElementById("mSemester").value;
      const achText = document.getElementById("mAchievement").value.trim();

      if (!roll) {
        showMsg(manualMessage, "Please enter a Roll Number (or tap Edit on a student first).", "error");
        return;
      }

      let student = store.findByRoll(roll);
      if (!student) {
        showMsg(manualMessage, `Student "${roll}" not found. Create their Student ID in Tab 4 first!`, "error");
        return;
      }

      student.daysOpen = clampValue(daysOpenInput, 365) || 90;
      student.daysAttended = clampValue(daysAttendedInput, student.daysOpen);
      student.status = "Updated";
      student.assessment = {
        academic: clampValue(document.getElementById("scoreAcademic"), 35),
        attendance: clampValue(document.getElementById("scoreAttendance"), 20),
        participation: clampValue(document.getElementById("scoreParticipation"), 15),
        activeRoles: clampValue(document.getElementById("scoreRoles"), 10),
        discipline: clampValue(document.getElementById("scoreDiscipline"), 10),
        behaviour: clampValue(document.getElementById("scoreBehaviour"), 10),
        explanation: document.getElementById("mExplanation").value.trim() || "Updated by teacher."
      };

      const savedSubjects = subjects.map((sub, i) => {
        const m = sub.marks === "" ? 0 : Number(sub.marks);
        return {
          code: sub.code || `DEMO-${101 + i}`,
          name: sub.name || `Subject ${i + 1}`,
          credits: Number(sub.credits) || 3,
          maxMarks: Number(sub.maxMarks) || 100,
          marks: m,
          gradePoint: store.marksToGradePoint(m)
        };
      });

      const existingSemIdx = (student.semesters || []).findIndex((s) => s.label.includes(semLabel));
      if (existingSemIdx >= 0) {
        student.semesters[existingSemIdx].subjects = savedSubjects;
      } else {
        student.semesters = student.semesters || [];
        student.semesters.push({ label: `${student.admissionYear} · ${semLabel}`, subjects: savedSubjects });
      }

      if (achText) {
        student.achievements = student.achievements || [];
        student.achievements.unshift({ title: achText, date: new Date().getFullYear().toString(), tag: "Activity", cls: "good" });
        document.getElementById("mAchievement").value = "";
      }

      store.upsertStudent(student);
      sessionStorage.setItem("demo_roll", student.roll);

      const sgpi = store.calcCgpi(student);
      const pts = store.calcAssessmentTotal(student.assessment);
      store.addLog(`Updated ${student.roll} · ${student.name} (CGPI ${sgpi.toFixed(2)}, ${pts}/100)`);

      refreshStats();
      renderStudentList(document.getElementById("studentSearch")?.value.trim().toLowerCase() || "");
      renderHistory();

      showMsg(manualMessage, `Saved ${student.name} (${student.roll})! Live Rankings & Student Dashboard are now updated.`, "info");
    });
  }

  // Upload & OCR demo handlers
  const extractBtn = document.getElementById("extractResultsBtn");
  if (extractBtn) {
    extractBtn.addEventListener("click", () => {
      document.getElementById("extractedPreview").hidden = false;
      showMsg(document.getElementById("uploadMessage"), "Preview loaded (simulated). Please review before approving.", "info");
    });
  }
  const saveExtBtn = document.getElementById("saveExtractedBtn");
  if (saveExtBtn) {
    saveExtBtn.addEventListener("click", () => {
      store?.addLog("Reviewed simulated batch upload");
      renderHistory();
      showMsg(document.getElementById("uploadMessage"), "Approved in demo mode. Live DB import runs on Java/MySQL.", "info");
    });
  }

  const runOcrBtn = document.getElementById("runOcrBtn");
  if (runOcrBtn) {
    runOcrBtn.addEventListener("click", () => {
      document.getElementById("ocrResults").hidden = false;
      showMsg(document.getElementById("ocrMessage"), "Simulated OCR complete. Review detected fields before saving.", "info");
    });
  }
  const approveOcrBtn = document.getElementById("approveOcrBtn");
  if (approveOcrBtn) {
    approveOcrBtn.addEventListener("click", () => {
      const roll = document.getElementById("ocrRoll").value.trim();
      const name = document.getElementById("ocrName").value.trim();
      store?.addLog(`Verified OCR admit card for ${roll} · ${name}`);
      renderHistory();
      showMsg(document.getElementById("ocrMessage"), `Teacher verified ${name} (${roll}) in demo mode.`, "info");
    });
  }

  // ========== EDIT RECORDS LIST (ALL STUDENTS & COURSES) ==========
  const searchInput = document.getElementById("studentSearch");
  const editList = document.getElementById("studentEditList");
  const historyList = document.getElementById("updateHistoryList");

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      renderStudentList(searchInput.value.trim().toLowerCase());
    });
  }

  function renderStudentList(query) {
    if (!editList || !store) return;
    const filtered = store.loadStudents().filter(
      (s) =>
        s.roll.toLowerCase().includes(query) ||
        s.name.toLowerCase().includes(query) ||
        s.course.toLowerCase().includes(query)
    );

    if (filtered.length === 0) {
      editList.innerHTML = `<p class="muted-xs">No matching student found. Create a new ID above!</p>`;
      return;
    }

    editList.innerHTML = filtered
      .map(
        (s) => `
      <div class="edit-row">
        <div>
          <strong>${s.name}</strong> <span class="muted-xs">(${s.roll} · ${s.course})</span>
          <div class="muted-xs">CGPI: ${store.calcCgpi(s).toFixed(2)} · Points: ${store.calcAssessmentTotal(s.assessment)}/100</div>
        </div>
        <div class="edit-row-actions">
          <span class="status-pill ${s.status === "Updated" ? "good" : "warn"}">${s.status}</span>
          <button type="button" class="btn-small" data-edit-roll="${s.roll}">Edit</button>
        </div>
      </div>`
      )
      .join("");

    editList.querySelectorAll("[data-edit-roll]").forEach((btn) => {
      btn.addEventListener("click", () => {
        loadStudentIntoForm(store.findByRoll(btn.dataset.editRoll));
      });
    });
  }

  function renderHistory() {
    if (!historyList || !store) return;
    const logs = store.getLogs();
    if (!logs.length) return;
    historyList.innerHTML = logs
      .map((l) => `<li><strong>${l.time}</strong> — ${l.text}</li>`)
      .join("");
  }

  function showMsg(el, text, type) {
    if (!el) return;
    el.textContent = text;
    el.className = `form-message ${type}`;
    el.hidden = false;
  }
});
