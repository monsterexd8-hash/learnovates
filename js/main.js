
/* Shared site setup. This file is loaded with defer on every page. */
function setupSite() {
  const config = window.LEARNOVATES_CONFIG || {};
  const currentFile = window.location.pathname.split("/").pop() || "index.html";
  const page = document.body.dataset.page || (currentFile === "index.html" ? "home" : "legal");
  const navItems = [
    ["Home", "index.html", "home"],
    ["About", "about.html", "about"],
    ["Courses", "courses.html", "courses"],
    ["Contact", "contact.html", "contact"]
  ];

  document.querySelectorAll("[data-site-header]").forEach(host => {
    host.innerHTML = `
      <header class="site-header learnovates-nav-header">
        <div class="container nav-container learnovates-nav-container">
          <a class="brand" href="index.html" aria-label="Learnovates home">
            <span class="brand-symbol"><i class="bi bi-mortarboard-fill" aria-hidden="true"></i><b></b></span>
            <span class="brand-word">LEARN<span>OVATES</span><small>YOUR FUTURE. OUR GUIDANCE.</small></span>
          </a>
          <nav class="primary-navigation learnovates-nav-menu" id="primary-navigation" aria-label="Main navigation">
            <ul class="learnovates-nav-capsule"><li class="learnovates-nav-pill" aria-hidden="true"></li>${navItems.map(([label, href, key]) => key === "courses"
              ? `<li class="nav-course-item learnovates-nav-item"><a class="learnovates-nav-link" href="${href}"${page === key ? ' aria-current="page"' : ""}>${label}</a><button class="nav-course-toggle learnovates-nav-course-toggle" type="button" aria-label="Show course menu" aria-expanded="false"><i class="bi bi-chevron-down" aria-hidden="true"></i></button><ul class="course-dropdown" aria-label="All courses">${(window.LEARNOVATES_COURSES || []).map(course => `<li><a href="explore-course.html?course=${encodeURIComponent(window.learnovatesCourseSlug(course.title))}">${course.title}</a></li>`).join("")}</ul></li>`
              : `<li class="learnovates-nav-item"><a class="learnovates-nav-link" href="${href}"${page === key ? ' aria-current="page"' : ""}>${label}</a></li>`).join("")}</ul>
            <a class="button button-gold nav-cta learnovates-nav-cta" href="contact.html#enquiry"><span class="learnovates-nav-cta-label">Book free counselling</span><span class="learnovates-nav-cta-icon"><i class="bi bi-arrow-up-right" aria-hidden="true"></i></span></a>
          </nav>
          <button class="menu-toggle learnovates-nav-menu-toggle" type="button" aria-label="Open menu" aria-controls="primary-navigation" aria-expanded="false"><span></span><span></span><span></span></button>
        </div>
      </header>`;
  });

  const socialLinks = [
    ["instagram", "Instagram", "bi-instagram"],
    ["facebook", "Facebook", "bi-facebook"],
    ["linkedin", "LinkedIn", "bi-linkedin"]
  ];
  const contactBits = [
    config.email ? `<a href="mailto:${encodeURIComponent(config.email)}">${config.email}</a>` : "",
    config.phone ? `<a href="tel:${String(config.phone).replace(/[^+\d]/g, "")}">${config.phone}</a>` : ""
  ].filter(Boolean);

  document.querySelectorAll("[data-site-footer]").forEach(host => {
    host.innerHTML = `
      <footer class="site-footer">
        <div class="container footer-main">
          <div class="footer-brand-column">
            <a class="brand brand-light" href="index.html" aria-label="Learnovates home"><span class="brand-symbol"><i class="bi bi-mortarboard-fill" aria-hidden="true"></i><b></b></span><span class="brand-word">LEARN<span>OVATES</span><small>YOUR FUTURE. OUR GUIDANCE.</small></span></a>
            <p>Thoughtful guidance for students exploring courses, colleges and their next steps.</p>
            <div class="footer-social">${socialLinks.map(([key, label, icon]) => config.social?.[key] ? `<a href="${config.social[key]}" target="_blank" rel="noopener noreferrer" aria-label="Learnovates on ${label}"><i class="bi ${icon}" aria-hidden="true"></i></a>` : "").join("")}</div>
          </div>
          <div class="footer-links"><h3>Explore</h3><a href="about.html">About us</a><a href="courses.html">Courses</a></div>
          <div class="footer-links"><h3>Get started</h3><a href="contact.html">Contact us</a><a href="contact.html#enquiry">Book counselling</a><a href="index.html#admission-process">Admission process</a></div>
          <div class="footer-contact"><h3>Talk to our team</h3><p>Have a question about your options? Start a conversation with us.</p><a class="footer-contact-link" href="contact.html">Contact Learnovates <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a><div class="footer-contact-data">${contactBits.join("") || "Contact details coming soon"}</div></div>
        </div>
        <div class="container footer-bottom"><span>© ${new Date().getFullYear()} Learnovates. All rights reserved.</span><div><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></div><span class="footer-motto">YOUR FUTURE. OUR GUIDANCE.</span></div>
      </footer>`;
  });

  setupSiteControls();
  setupConfiguredContact(config);
  setupStats(config);
  setupCourseContent();
  setupDirectoryContent(config);
  setupReveal();
  setupEnquiryForms(config);
}

function setupSiteControls() {
  const header = document.querySelector(".site-header");
  const menu = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".primary-navigation");
  const backToTop = document.querySelector(".back-to-top");
  const whatsapp = document.querySelector("[data-whatsapp]");
  const config = window.LEARNOVATES_CONFIG || {};

  const closeMenu = () => {
    menu?.setAttribute("aria-expanded", "false");
    menu?.setAttribute("aria-label", "Open menu");
    navigation?.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  };
  menu?.addEventListener("click", () => {
    const isOpen = menu.getAttribute("aria-expanded") === "true";
    menu.setAttribute("aria-expanded", String(!isOpen));
    menu.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
    navigation?.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
    if (isOpen) closeCourseMenu();
  });
  const courseToggle = navigation?.querySelector(".nav-course-toggle");
  const courseItem = navigation?.querySelector(".nav-course-item");
  const closeCourseMenu = () => {
    courseToggle?.setAttribute("aria-expanded", "false");
    courseToggle?.setAttribute("aria-label", "Show course menu");
    courseItem?.classList.remove("is-open");
  };
  navigation?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    closeMenu();
    closeCourseMenu();
  }));
  courseToggle?.addEventListener("click", () => {
    const expanded = courseToggle.getAttribute("aria-expanded") === "true";
    courseToggle.setAttribute("aria-expanded", String(!expanded));
    courseToggle.setAttribute("aria-label", expanded ? "Show course menu" : "Hide course menu");
    courseItem?.classList.toggle("is-open", !expanded);
  });

  const mobileNavigation = window.matchMedia("(max-width: 860px), (hover: none) and (pointer: coarse) and (max-width: 1100px)");
  document.addEventListener("pointerdown", event => {
    if (!mobileNavigation.matches || menu?.getAttribute("aria-expanded") !== "true") return;
    if (navigation?.contains(event.target) || menu?.contains(event.target)) return;
    closeMenu();
    closeCourseMenu();
  });
  const handleNavigationBreakpoint = () => {
    closeMenu();
    closeCourseMenu();
  };
  if (mobileNavigation.addEventListener) mobileNavigation.addEventListener("change", handleNavigationBreakpoint);
  else mobileNavigation.addListener?.(handleNavigationBreakpoint);

  const capsule = navigation?.querySelector(".learnovates-nav-capsule");
  const pill = capsule?.querySelector(".learnovates-nav-pill");
  const capsuleItems = capsule ? Array.from(capsule.children).filter(item => item.classList.contains("learnovates-nav-item")) : [];
  const activeNavItem = capsuleItems.find(item => item.querySelector("[aria-current=page]")) || capsuleItems[0];
  const itemForFocus = element => element?.closest(".learnovates-nav-item");
  const moveNavPill = item => {
    if (!capsule || !pill || !item) return;
    const capsuleBounds = capsule.getBoundingClientRect();
    const itemBounds = item.getBoundingClientRect();
    const isInitialPlacement = !capsule.classList.contains("learnovates-nav-ready");
    if (isInitialPlacement) pill.style.transition = "none";
    pill.style.width = `${itemBounds.width}px`;
    pill.style.transform = `translate3d(${itemBounds.left - capsuleBounds.left - 5}px, 0, 0)`;
    capsule.classList.add("learnovates-nav-ready");
    if (isInitialPlacement) {
      pill.getBoundingClientRect();
      requestAnimationFrame(() => pill.style.removeProperty("transition"));
    }
  };
  capsuleItems.forEach(item => item.addEventListener("pointerenter", () => moveNavPill(item)));
  capsule?.addEventListener("focusin", event => moveNavPill(itemForFocus(event.target) || activeNavItem));
  capsule?.addEventListener("pointerleave", () => {
    const focusedItem = itemForFocus(document.activeElement);
    moveNavPill(focusedItem && capsule.contains(focusedItem) ? focusedItem : activeNavItem);
  });
  capsule?.addEventListener("focusout", () => requestAnimationFrame(() => {
    if (!capsule.contains(document.activeElement)) moveNavPill(activeNavItem);
  }));
  const positionNavPill = () => moveNavPill(itemForFocus(document.activeElement) || activeNavItem);
  requestAnimationFrame(positionNavPill);
  window.addEventListener("resize", () => {
    positionNavPill();
    if (window.innerWidth > 860) {
      closeMenu();
      closeCourseMenu();
    }
  }, { passive: true });
  document.fonts?.ready?.then(positionNavPill);
  document.fonts?.addEventListener?.("loadingdone", positionNavPill);

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeMenu();
      closeCourseMenu();
    }
  });

  const updateScrollControls = () => {
    const passed = window.scrollY > 24;
    header?.classList.toggle("is-scrolled", passed);
    backToTop?.classList.toggle("is-visible", window.scrollY > 650);
  };
  window.addEventListener("scroll", updateScrollControls, { passive: true });
  updateScrollControls();
  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  if (whatsapp && /^\d{8,15}$/.test(String(config.whatsappNumber || ""))) {
    whatsapp.href = `https://wa.me/${config.whatsappNumber}`;
    whatsapp.hidden = false;
  }
}

function setupConfiguredContact(config) {
  document.querySelectorAll("[data-contact-email]").forEach(node => {
    if (config.email) {
      node.textContent = config.email;
      if (node.parentElement) node.parentElement.href = `mailto:${config.email}`;
    }
  });
  document.querySelectorAll("[data-contact-phone]").forEach(node => {
    if (config.phone) {
      node.textContent = config.phone;
      if (node.parentElement) node.parentElement.href = `tel:${String(config.phone).replace(/[^+\d]/g, "")}`;
    }
  });
  document.querySelectorAll("[data-social]").forEach(link => {
    const href = config.social?.[link.dataset.social];
    if (href) {
      link.href = href;
      link.hidden = false;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  });
}

function setupStats(config) {
  const host = document.querySelector("[data-stats]");
  const items = config.statistics?.items;
  if (!host || !Array.isArray(items)) return;
  host.innerHTML = items.map(item => `<div class="stat-item"><strong>${Number(item.value) || 0}${item.suffix || ""}</strong><span>${item.label || ""}</span></div>`).join("");
  if (config.statistics.approvalStatus !== "approved") {
    const note = document.createElement("p");
    note.className = "stats-note";
    note.textContent = "Draft figures shown for review; confirm before publication.";
    host.insertAdjacentElement("afterend", note);
  }
}

function setupCourseContent() {
  const tabs = document.querySelector("[data-course-tabs]");
  const featured = document.querySelector("[data-featured-courses]");
  const allCourses = document.querySelector("[data-all-courses]");
  const courses = window.LEARNOVATES_COURSES || [];
  const featuredCourses = [
    { category: "Medicine", title: "MBBS", description: "Explore medical study pathways, eligibility questions and institution options.", course: "mbbs" },
    { category: "Medicine", title: "BDS & Allied Health", description: "Compare dental and healthcare study routes with guidance on next steps.", course: "bds" },
    { category: "Engineering", title: "B.Tech", description: "Explore engineering disciplines and the requirements set by institutions.", course: "btech" },
    { category: "Management", title: "MBA", description: "Consider management study pathways that fit your background and goals.", course: "mba" },
    { category: "Management", title: "BBA", description: "Explore undergraduate business and management education options.", course: "bba" },
    { category: "Other pathways", title: "Law, Science & More", description: "Discuss other course interests and identify the right questions to research.", course: null }
  ];
  const categories = ["All", ...new Set(featuredCourses.map(course => course.category))];
  if (tabs && featured) {
    tabs.innerHTML = categories.map((category, index) => `<button type="button" role="tab" aria-selected="${index === 0}" class="${index === 0 ? "active" : ""}" data-course-category="${category}">${category}</button>`).join("");
    const render = category => {
      const cards = featuredCourses.filter(course => category === "All" || course.category === category);
      featured.innerHTML = cards.map(course => `<article class="course-card"><span class="eyebrow">${course.category}</span><h3>${course.title}</h3><p>${course.description}</p><a class="text-link" href="${course.course ? `explore-course.html?course=${encodeURIComponent(course.course)}` : "courses.html"}">${course.course ? "Explore this path" : "Explore more courses"} <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a></article>`).join("");
      tabs.querySelectorAll("[role=tab]").forEach(button => {
        const selected = button.dataset.courseCategory === category;
        button.classList.toggle("active", selected);
        button.setAttribute("aria-selected", String(selected));
      });
    };
    tabs.addEventListener("click", event => {
      const button = event.target.closest("[data-course-category]");
      if (button) render(button.dataset.courseCategory);
    });
    render("All");
  }
  if (allCourses) {
    const grouped = [...new Set(courses.map(course => course.category))];
    allCourses.innerHTML = grouped.map(category => `<section class="course-category"><div class="category-heading"><h3>${category}</h3></div><div class="course-grid">${courses.filter(course => course.category === category).map(course => `<article class="course-card"><span class="eyebrow">${category}</span><h3>${course.title}</h3><p>${course.description}</p><a class="text-link" href="explore-course.html?course=${encodeURIComponent(window.learnovatesCourseSlug(course.title))}">Explore this path <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a></article>`).join("")}</div></section>`).join("");
  }
}

function setupDirectoryContent(config) {
  const universities = document.querySelector("[data-universities]");
  if (universities) {
    const items = Array.isArray(config.universities) ? config.universities : [];
    if (!items.length) {
      universities.innerHTML = '<p class="empty-state">The directory is being prepared. Please contact us to discuss institutions for your course.</p>';
    } else {
      universities.innerHTML = items.map(item => `<article class="university-card"><h3>${item.name || "Institution"}</h3><p>${item.location || ""}</p></article>`).join("");
    }
  }
  const destinations = document.querySelector("[data-destinations]");
  if (destinations) destinations.innerHTML = '<p class="empty-state">Study destination guidance is available through a counselling conversation. Ask us about current options for your course and profile.</p>';
}

function setupReveal() {
  const elements = document.querySelectorAll("[data-reveal]");
  if (!elements.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    elements.forEach(element => element.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  elements.forEach(element => observer.observe(element));
}

function setupEnquiryForms(config) {
  document.querySelectorAll("[data-enquiry-form]").forEach(form => {
    form.addEventListener("submit", event => {
      event.preventDefault();
      const feedback = form.querySelector(".form-feedback");
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (!/^\d{8,15}$/.test(String(config.whatsappNumber || ""))) {
        if (feedback) feedback.textContent = "Our contact details are being finalized. Please check back soon.";
        return;
      }
      const data = new FormData(form);
      const message = [
        `Name: ${data.get("name") || ""}`,
        `Phone: ${data.get("phone") || ""}`,
        `Email: ${data.get("email") || "Not provided"}`,
        `Course: ${data.get("course") || "Not specified"}`,
        `Location: ${data.get("location") || "Not specified"}`,
        `NEET score: ${data.get("neetScore") || "Not provided"}`,
        `Message: ${data.get("message") || "Not provided"}`
      ].join("\n");
      window.open(`https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
      if (feedback) feedback.textContent = "WhatsApp opened with your draft. Review and send it there to complete your enquiry.";
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupSite, { once: true });
} else {
  setupSite();
}
