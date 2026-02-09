import "./styles.css";

const loadPartial = async (path) => {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to load ${path}`);
  }
  return response.text();
};

const render = async () => {
  const navbar = document.getElementById("navbar");
  const app = document.getElementById("app");
  const footer = document.getElementById("footer");

  const [navbarHtml, footerHtml] = await Promise.all([
    loadPartial("/src/partials/navbar.html"),
    loadPartial("/src/partials/footer.html")
  ]);

  navbar.innerHTML = navbarHtml;
  footer.innerHTML = footerHtml;

  const sections = [
    "hero",
    "trust",
    "services",
    "industries",
    "case-studies",
    "insights",
    "metrics",
    "testimonials",
    "faq",
    "contact",
    "careers"
  ];

  const sectionHtml = await Promise.all(
    sections.map((name) => loadPartial(`/src/partials/${name}.html`))
  );

  app.innerHTML = sectionHtml.join("\n");

  initInteractions();
};

const initInteractions = () => {
  const header = document.getElementById("site-header");
  const mobileToggle = document.getElementById("mobile-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileOverlay = document.getElementById("mobile-overlay");
  const mobileClose = document.getElementById("mobile-close");
  const dropdownToggle = document.getElementById("services-toggle");
  const dropdownMenu = document.getElementById("services-menu");

  const navLinks = Array.from(document.querySelectorAll("[data-nav-link][href^='#']"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  const setMobileOpen = (isOpen) => {
    if (!mobileDrawer || !mobileOverlay || !mobileToggle) return;
    mobileDrawer.classList.toggle("translate-x-full", !isOpen);
    mobileOverlay.classList.toggle("hidden", !isOpen);
    mobileToggle.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      mobileDrawer.classList.add("translate-x-0");
    } else {
      mobileDrawer.classList.remove("translate-x-0");
    }
  };

  mobileToggle?.addEventListener("click", () => setMobileOpen(true));
  mobileClose?.addEventListener("click", () => setMobileOpen(false));
  mobileOverlay?.addEventListener("click", () => setMobileOpen(false));

  const setDropdownOpen = (isOpen) => {
    if (!dropdownToggle || !dropdownMenu) return;
    dropdownToggle.setAttribute("aria-expanded", String(isOpen));
    dropdownMenu.classList.toggle("hidden", !isOpen);
    dropdownMenu.setAttribute("aria-hidden", String(!isOpen));
  };

  dropdownToggle?.addEventListener("click", (event) => {
    event.preventDefault();
    const isOpen = dropdownToggle.getAttribute("aria-expanded") === "true";
    setDropdownOpen(!isOpen);
  });

  dropdownToggle?.addEventListener("keydown", (event) => {
    if (!dropdownMenu) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const isOpen = dropdownToggle.getAttribute("aria-expanded") === "true";
      setDropdownOpen(!isOpen);
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setDropdownOpen(true);
      const firstItem = dropdownMenu.querySelector("a[role='menuitem']");
      firstItem?.focus();
    }
    if (event.key === "Escape") {
      setDropdownOpen(false);
    }
  });

  dropdownMenu?.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setDropdownOpen(false);
      dropdownToggle?.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!dropdownToggle || !dropdownMenu) return;
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (dropdownMenu.contains(target) || dropdownToggle.contains(target)) return;
    setDropdownOpen(false);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return;
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      setMobileOpen(false);
      setDropdownOpen(false);
    });
  });

  window.addEventListener("scroll", () => {
    if (!header) return;
    if (window.scrollY > 12) {
      header.classList.add("nav-shadow");
    } else {
      header.classList.remove("nav-shadow");
    }
  });

  if (sections.length) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              const href = link.getAttribute("href");
              if (href === `#${id}`) {
                link.classList.add("text-blue-700");
                link.classList.remove("text-slate-700");
              } else if (link.classList.contains("text-blue-700")) {
                link.classList.remove("text-blue-700");
                link.classList.add("text-slate-700");
              }
            });
          }
        });
      },
      { threshold: 0.55 }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  const counterSection = document.querySelector("[data-counter-section]");
  const counters = document.querySelectorAll("[data-counter]");
  let countersStarted = false;

  const animateCounter = (counter) => {
    const target = Number(counter.getAttribute("data-target"));
    const duration = 1500;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.floor(progress * target);
      counter.textContent = value.toString();
      if (progress < 1) requestAnimationFrame(tick);
      else counter.textContent = target.toString();
    };
    requestAnimationFrame(tick);
  };

  if (counterSection && counters.length) {
    const counterObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !countersStarted) {
        countersStarted = true;
        counters.forEach(animateCounter);
      }
    });
    counterObserver.observe(counterSection);
  }

  const slides = Array.from(document.querySelectorAll(".testimonial-slide"));
  const nextButton = document.getElementById("testimonial-next");
  const prevButton = document.getElementById("testimonial-prev");
  let activeIndex = 0;

  const showSlide = (index) => {
    slides.forEach((slide, i) => {
      slide.classList.toggle("hidden", i !== index);
    });
  };

  if (slides.length > 0) {
    nextButton?.addEventListener("click", () => {
      activeIndex = (activeIndex + 1) % slides.length;
      showSlide(activeIndex);
    });
    prevButton?.addEventListener("click", () => {
      activeIndex = (activeIndex - 1 + slides.length) % slides.length;
      showSlide(activeIndex);
    });
    setInterval(() => {
      activeIndex = (activeIndex + 1) % slides.length;
      showSlide(activeIndex);
    }, 9000);
  }

  document.querySelectorAll("#faq button[aria-controls]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;
      const isOpen = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!isOpen));
      panel.classList.toggle("hidden", isOpen);
      const icon = btn.querySelector("span");
      if (icon) icon.textContent = isOpen ? "+" : "–";
    });
  });

  const form = document.getElementById("contact-form");
  const formMessage = document.getElementById("form-message");
  if (form && formMessage) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const name = String(formData.get("name") || "").trim();
      const email = String(formData.get("email") || "").trim();
      const company = String(formData.get("company") || "").trim();
      const message = String(formData.get("message") || "").trim();
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !email || !company || !message) {
        formMessage.textContent = "Please complete all required fields.";
        formMessage.classList.add("text-red-600");
        return;
      }
      if (!emailValid) {
        formMessage.textContent = "Please enter a valid work email address.";
        formMessage.classList.add("text-red-600");
        return;
      }
      formMessage.textContent = "Thank you. A Corezent consultant will respond within one business day.";
      formMessage.classList.remove("text-red-600");
      formMessage.classList.add("text-green-700");
      form.reset();
    });
  }
};

render().catch((error) => {
  console.error(error);
  const app = document.getElementById("app");
  if (app) {
    app.innerHTML = "<div class='mx-auto max-w-3xl px-6 py-12 text-red-700'>Unable to load page content.</div>";
  }
});
