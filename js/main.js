document.addEventListener("DOMContentLoaded", () => {
  // Smooth entrance class
  document.body.classList.add("page-ready");

  // Update footer year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile navigation toggle
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      navToggle.classList.toggle("active", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Smooth page transition for internal links
  const navLinks = document.querySelectorAll('a[href$=".html"]');
  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetUrl = link.getAttribute("href");
      if (!targetUrl || targetUrl.startsWith("http")) return;

      const currentPage = window.location.pathname.split("/").pop() || "index.html";
      if (targetUrl === currentPage) {
        if (mainNav) mainNav.classList.remove("open");
        if (navToggle) {
          navToggle.classList.remove("active");
          navToggle.setAttribute("aria-expanded", "false");
        }
        return;
      }

      event.preventDefault();
      navigateSmoothly(targetUrl);
    });
  });

  function navigateSmoothly(url) {
    if (mainNav) mainNav.classList.remove("open");
    if (navToggle) navToggle.classList.remove("active");
    document.body.classList.add("page-leaving");
    setTimeout(() => {
      window.location.href = url;
    }, 240);
  }

  // Homepage student lookup -> opens Student Dashboard
  const lookupForm = document.getElementById("lookupForm");
  const lookupMessage = document.getElementById("lookupMessage");

  if (lookupForm && lookupMessage) {
    lookupForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const rollNumber = document.getElementById("rollNumber").value.trim();
      const course = document.getElementById("courseSelect").value;

      if (!rollNumber || !course) {
        showMessage(lookupMessage, "Please enter your roll number and select your course.", "error");
        return;
      }

      sessionStorage.setItem("demo_roll", rollNumber);
      sessionStorage.setItem("demo_course", course);

      showMessage(lookupMessage, `Opening demo dashboard for ${rollNumber}...`, "info");
      setTimeout(() => {
        navigateSmoothly("student-dashboard.html");
      }, 450);
    });
  }

  // About & Help correction request form (demo)
  const correctionForm = document.getElementById("correctionForm");
  const correctionMessage = document.getElementById("correctionMessage");

  if (correctionForm && correctionMessage) {
    correctionForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const roll = document.getElementById("cRoll").value.trim();
      const cat = document.getElementById("cCategory").value;
      const details = document.getElementById("cDetails").value.trim();

      if (!roll || !details) {
        showMessage(correctionMessage, "Please enter your roll number and describe the correction.", "error");
        return;
      }

      showMessage(
        correctionMessage,
        `Demo request logged for ${roll} (${cat}). In the Java/MySQL backend, this will notify authorized faculty.`,
        "info"
      );
      correctionForm.reset();
    });
  }

  function showMessage(el, text, type) {
    el.textContent = text;
    el.className = `form-message ${type}`;
    el.hidden = false;
  }

  // Falling leaves animation
  const leafLayer = document.getElementById("leafLayer");
  if (leafLayer) {
    const leafColors = ["#4b9b63", "#5ea374", "#74b88a", "#3b8c58"];
    const leafCount = window.innerWidth < 768 ? 14 : 20;

    for (let i = 0; i < leafCount; i++) {
      const leaf = document.createElement("span");
      leaf.className = "leaf";

      const size = 14 + Math.random() * 10;
      const left = Math.random() * 100;
      const duration = 8 + Math.random() * 7;
      const delay = -Math.random() * duration;
      const drift = (Math.random() > 0.5 ? 1 : -1) * (30 + Math.random() * 50);
      const opacity = (0.55 + Math.random() * 0.3).toFixed(2);

      leaf.style.width = `${size}px`;
      leaf.style.height = `${size * 0.72}px`;
      leaf.style.left = `${left}%`;
      leaf.style.backgroundColor = leafColors[i % leafColors.length];
      leaf.style.animationDuration = `${duration}s`;
      leaf.style.animationDelay = `${delay}s`;
      leaf.style.setProperty("--drift", `${drift}px`);
      leaf.style.setProperty("--leaf-opacity", opacity);

      leafLayer.appendChild(leaf);
    }
  }
});
