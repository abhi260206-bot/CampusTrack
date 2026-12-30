/* Shared client-side demo store for CampusTrack (persisted in localStorage) */
window.CampusStore = (function () {
  const KEY = "campustrack_students_v2";
  const LOG_KEY = "campustrack_logs_v2";

  const COURSES = [
    "BCA",
    "BBA",
    "B.Sc (CS)",
    "B.Com",
    "MCA"
  ];

  const DEFAULT_STUDENTS = [
    makeStudent("2401001", "Aarav Sharma", "Aarav S.", true, "BCA", 2024, 90, 84, 94, 9.18, "Updated"),
    makeStudent("2401002", "Ishita Gupta", "CT-2402", false, "BCA", 2024, 90, 82, 91, 9.32, "Updated"),
    makeStudent("2401003", "Neha Kapoor", "Neha K.", true, "BCA", 2024, 90, 80, 89, 8.82, "Updated"),
    makeStudent("2401004", "Rohan Mehta", "Rohan M.", true, "BBA", 2024, 90, 79, 87, 8.51, "Updated"),
    makeStudent("2401005", "Simran Kaur", "CT-2405", false, "B.Sc (CS)", 2024, 90, 77, 85, 8.64, "Updated"),
    makeStudent("2401006", "Priya Verma", "Priya V.", true, "BCA", 2024, 90, 78, 83, 8.95, "Updated"),
    makeStudent("2401007", "Kabir Rathore", "Kabir R.", true, "BBA", 2024, 90, 74, 81, 8.20, "Updated"),
    makeStudent("2401008", "Tanvi Jain", "CT-2408", false, "B.Com", 2024, 90, 72, 79, 8.05, "Updated"),
    makeStudent("2401009", "Sneha Dubey", "Sneha D.", true, "MCA", 2024, 90, 73, 77, 8.38, "Updated"),
    makeStudent("2401010", "Ankit Patel", "Ankit P.", true, "B.Sc (CS)", 2024, 90, 70, 75, 7.92, "Updated"),
    makeStudent("2401011", "Vikram Joshi", "CT-2411", false, "BCA", 2024, 90, 68, 73, 7.40, "Pending"),
    makeStudent("2401012", "Meera Tiwari", "Meera T.", true, "BBA", 2024, 90, 66, 71, 7.74, "Pending"),
    makeStudent("CT-2418", "Riya Verma", "CT-2418", false, "BCA", 2024, 90, 76, 80, 7.58, "Pending"),
    makeStudent("2401014", "Dev Bansal", "Dev B.", true, "B.Com", 2024, 90, 64, 66, 7.12, "Updated")
  ];

  function makeStudent(roll, name, displayName, showName, course, year, daysOpen, daysAttended, targetPoints, targetCgpi, status) {
    const academic = Math.min(35, Math.round(targetPoints * 0.35));
    const attendancePts = Math.min(20, Math.round(((daysAttended / Math.max(daysOpen, 1)) * 20) * 10) / 10);
    const remaining = Math.max(0, Math.round(targetPoints - academic - attendancePts));
    const participation = Math.min(15, Math.round(remaining * 0.36));
    const activeRoles = Math.min(10, Math.round(remaining * 0.22));
    const discipline = Math.min(10, Math.round(remaining * 0.22));
    const behaviour = Math.min(10, Math.max(0, Math.round(remaining - participation - activeRoles - discipline)));

    const gp = Math.min(10, Math.max(5, Math.round(targetCgpi)));
    return {
      roll,
      name,
      displayName: displayName || roll,
      showNameInRanking: showName,
      course,
      admissionYear: year,
      daysOpen,
      daysAttended,
      status,
      assessment: {
        academic,
        attendance: attendancePts,
        participation,
        activeRoles,
        discipline,
        behaviour,
        explanation: "Initial sample demo evaluation (editable by authorized teacher)."
      },
      achievements: [
        { title: "Academic Session Participation", date: String(year + 1), tag: "Participation", cls: "good" }
      ],
      semesters: [
        {
          label: `${year} · Sem 1`,
          subjects: [
            { code: "DEMO-101", name: "Core Subject 1", credits: 4, maxMarks: 100, marks: Math.min(100, Math.round(targetCgpi * 9)), gradePoint: gp },
            { code: "DEMO-102", name: "Core Subject 2", credits: 4, maxMarks: 100, marks: Math.min(100, Math.round(targetCgpi * 8.6)), gradePoint: Math.max(5, gp - 1) },
            { code: "DEMO-103", name: "Core Subject 3", credits: 4, maxMarks: 100, marks: Math.min(100, Math.round(targetCgpi * 9.2)), gradePoint: gp },
            { code: "DEMO-104", name: "Communication / Lab", credits: 3, maxMarks: 100, marks: Math.min(100, Math.round(targetCgpi * 8.8)), gradePoint: gp }
          ]
        }
      ]
    };
  }

  function loadStudents() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        localStorage.setItem(KEY, JSON.stringify(DEFAULT_STUDENTS));
        return [...DEFAULT_STUDENTS];
      }
      return JSON.parse(raw);
    } catch {
      return [...DEFAULT_STUDENTS];
    }
  }

  function saveStudents(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function findByRoll(roll) {
    const clean = String(roll || "").trim().toLowerCase();
    return loadStudents().find((s) => s.roll.toLowerCase() === clean) || null;
  }

  function upsertStudent(student) {
    const list = loadStudents();
    const idx = list.findIndex((s) => s.roll.toLowerCase() === student.roll.toLowerCase());
    if (idx >= 0) {
      list[idx] = student;
    } else {
      list.unshift(student);
    }
    saveStudents(list);
    return student;
  }

  function calcAttendancePercent(s) {
    if (!s.daysOpen || s.daysOpen <= 0) return 0;
    return Math.round(((Math.min(s.daysAttended, s.daysOpen) / s.daysOpen) * 100) * 10) / 10;
  }

  function calcAssessmentTotal(a) {
    return Math.min(
      100,
      Math.round(
        ((Number(a.academic) || 0) +
          (Number(a.attendance) || 0) +
          (Number(a.participation) || 0) +
          (Number(a.activeRoles) || 0) +
          (Number(a.discipline) || 0) +
          (Number(a.behaviour) || 0)) * 10
      ) / 10
    );
  }

  function marksToGradePoint(marks) {
    if (marks >= 90) return 10;
    if (marks >= 80) return 9;
    if (marks >= 70) return 8;
    if (marks >= 60) return 7;
    if (marks >= 50) return 6;
    if (marks >= 40) return 5;
    return 0;
  }

  function calcSemesterStats(sem) {
    let totalCredits = 0;
    let weightedSum = 0;
    (sem.subjects || []).forEach((sub) => {
      const c = Number(sub.credits) || 0;
      const gp = sub.gradePoint !== undefined ? Number(sub.gradePoint) : marksToGradePoint(Number(sub.marks) || 0);
      totalCredits += c;
      weightedSum += c * gp;
    });
    return {
      totalCredits,
      sgpi: totalCredits > 0 ? Math.round((weightedSum / totalCredits) * 100) / 100 : 0
    };
  }

  function calcCgpi(s) {
    let totalCredits = 0;
    let weightedSgpi = 0;
    (s.semesters || []).forEach((sem) => {
      const st = calcSemesterStats(sem);
      totalCredits += st.totalCredits;
      weightedSgpi += st.sgpi * st.totalCredits;
    });
    return totalCredits > 0 ? Math.round((weightedSgpi / totalCredits) * 100) / 100 : 0;
  }

  function getPublicLabel(s) {
    return s.showNameInRanking && s.displayName ? s.displayName : s.roll;
  }

  function getLogs() {
    try {
      return JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function addLog(text) {
    const logs = getLogs();
    logs.unshift({ time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), text });
    localStorage.setItem(LOG_KEY, JSON.stringify(logs.slice(0, 20)));
  }

  function resetDemo() {
    localStorage.removeItem(KEY);
    localStorage.removeItem(LOG_KEY);
  }

  return {
    COURSES,
    loadStudents,
    saveStudents,
    findByRoll,
    upsertStudent,
    calcAttendancePercent,
    calcAssessmentTotal,
    marksToGradePoint,
    calcSemesterStats,
    calcCgpi,
    getPublicLabel,
    getLogs,
    addLog,
    resetDemo
  };
})();
