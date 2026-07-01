// Shared Client Logic - Clap Cafe

document.addEventListener("DOMContentLoaded", () => {
  // 1. Sticky Navigation Scroll Effect
  const nav = document.querySelector("nav");
  if (nav) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 20) {
        nav.classList.add("shadow-bloom", "py-2");
        nav.classList.remove("py-3");
      } else {
        nav.classList.remove("shadow-bloom");
        nav.classList.add("py-3");
        nav.classList.remove("py-2");
      }
    });
  }

  // 2. Set Active Nav Link Indicator
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll("nav a");
  
  navLinks.forEach(link => {
    const href = link.getAttribute("href");
    if (!href) return;
    
    // Normalize path checks
    const isHome = currentPath === "/" || currentPath === "/index.html" || currentPath === "/index";
    
    if (href === "index.html" || href === "/" || href === "#") {
      if (isHome) {
        link.classList.add("nav-active");
        link.classList.remove("text-on-surface-variant");
      }
    } else if (currentPath.includes(href) && href !== "#") {
      link.classList.add("nav-active");
      link.classList.remove("text-on-surface-variant");
    }
  });

  // 3. Intersection Observer for Scroll Animations (.fade-in-up)
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.05,
    rootMargin: "0px 0px -20px 0px"
  });

  document.querySelectorAll('.fade-in-up').forEach((el) => {
    observer.observe(el);
  });

  // 4. Mobile Menu Navigation Logic
  const mobileToggle = document.getElementById("mobile-menu-toggle");
  const mobileMenu = document.getElementById("mobile-menu");

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener("click", () => {
      const isHidden = mobileMenu.classList.contains("hidden");
      if (isHidden) {
        mobileMenu.classList.remove("hidden");
        mobileToggle.querySelector("span").textContent = "close";
      } else {
        mobileMenu.classList.add("hidden");
        mobileToggle.querySelector("span").textContent = "menu";
      }
    });
  }
});
