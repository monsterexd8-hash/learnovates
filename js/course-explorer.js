(() => {
  const host = document.querySelector("[data-state-grid]");
  if (!host) return;
  const course = window.learnovatesCourseBySlug(new URLSearchParams(location.search).get("course"));
  const title = document.querySelector("[data-course-title]");
  const crumb = document.querySelector("[data-course-crumb]");
  if (!course) {
    title.textContent = "Course";
    crumb.textContent = "Course not found";
    host.innerHTML = '<div class="portal-empty"><h2>We could not find that course</h2><p>Choose a course from the directory to continue.</p><a class="button button-navy" href="courses.html">Browse courses</a></div>';
    return;
  }
  title.textContent = course.title;
  crumb.textContent = course.title;
  const courseSlug = window.learnovatesCourseSlug(course.title);
  const results = window.LEARNOVATES_COLLEGES;
  const search = document.querySelector("[data-state-search]");
  const empty = document.querySelector("[data-state-empty]");
  const render = () => {
    const query = (search.value || "").trim().toLowerCase();
    const states = window.LEARNOVATES_STATES.filter(state => state.toLowerCase().includes(query));
    host.innerHTML = `<a class="state-card state-card-all" href="colleges-list.html?course=${encodeURIComponent(courseSlug)}&state=all-india"><span class="state-icon"><i class="bi bi-globe-asia-australia"></i></span><span class="state-card-copy"><strong>All India</strong><small>Search across all locations</small></span><span class="state-count">${results.filter(item => item.courses[courseSlug]).length} demo colleges</span><span class="state-action">Explore colleges <i class="bi bi-arrow-right"></i></span></a>` + states.map(state => {
      const count = results.filter(item => item.state === state && item.courses[courseSlug]).length;
      return `<a class="state-card" href="colleges-list.html?course=${encodeURIComponent(courseSlug)}&state=${encodeURIComponent(window.learnovatesSlug(state))}"><span class="state-icon"><i class="bi bi-geo-alt"></i></span><span class="state-card-copy"><strong>${state}</strong><small>${state === "Delhi" ? "National Capital Territory" : "India"}</small></span><span class="state-count">${count} demo ${count === 1 ? "college" : "colleges"}</span><span class="state-action">Explore colleges <i class="bi bi-arrow-right"></i></span></a>`;
    }).join("");
    empty.hidden = Boolean(states.length);
  };
  search.addEventListener("input", render);
  render();
})();
