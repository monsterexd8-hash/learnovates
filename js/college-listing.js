(() => {
  const resultsHost = document.querySelector("[data-college-results]");
  if (!resultsHost) return;
  const params = new URLSearchParams(location.search);
  const course = window.learnovatesCourseBySlug(params.get("course"));
  const stateSlug = params.get("state") || "";
  const state = stateSlug === "all-india" ? "All India" : window.learnovatesStateBySlug(stateSlug);
  const pageTitle = document.querySelector("[data-page-title]");
  const courseCrumb = document.querySelector("[data-course-crumb]");
  const stateCrumb = document.querySelector("[data-state-crumb]");
  const courseLink = document.querySelector("[data-course-link]");
  const form = document.querySelector("[data-filters]");
  const empty = document.querySelector("[data-list-empty]");
  const loadMore = document.querySelector("[data-load-more]");
  const count = document.querySelector("[data-result-count]");
  const compareBadge = document.querySelector("[data-compare-count]");
  const perPage = 6;
  let visible = perPage;
  const selectedCompare = () => {
    try { return JSON.parse(localStorage.getItem("learnovatesCompare") || "[]").filter(item => item && item.id && item.course); }
    catch { return []; }
  };
  const updateBadge = () => { compareBadge.textContent = String(selectedCompare().length); };
  const currency = window.learnovatesMoney;

  if (!course || !state) {
    pageTitle.textContent = "College listings unavailable";
    courseCrumb.textContent = "Invalid course";
    stateCrumb.textContent = "Invalid location";
    resultsHost.innerHTML = '<div class="portal-empty"><h2>Choose a valid course and location</h2><p>We could not read the requested course or state. Start again from the course directory.</p><a class="button button-navy" href="courses.html">Browse courses</a></div>';
    return;
  }
  pageTitle.textContent = `${course.title} Colleges in ${state}`;
  courseCrumb.textContent = course.title;
  courseLink.href = `explore-course.html?course=${encodeURIComponent(window.learnovatesCourseSlug(course.title))}`;
  stateCrumb.textContent = state;
  document.title = `${course.title} Colleges in ${state} | Learnovates`;
  const stateSelect = form.elements.state;
  stateSelect.innerHTML = `<option value="all-india">All India</option>${window.LEARNOVATES_STATES.map(item => `<option value="${window.learnovatesSlug(item)}">${item}</option>`).join("")}`;
  stateSelect.value = stateSlug;
  const courseSelect = form.elements.course;
  courseSelect.innerHTML = window.LEARNOVATES_COURSES.map(item => `<option value="${window.learnovatesCourseSlug(item.title)}">${item.title}</option>`).join("");
  courseSelect.value = window.learnovatesCourseSlug(course.title);
  const available = window.LEARNOVATES_COLLEGES.filter(college => window.learnovatesCourseFee(college, window.learnovatesCourseSlug(course.title)));
  const entranceSelect = form.elements.entrance;
  [...new Set(available.map(college => college.courses[window.learnovatesCourseSlug(course.title)].entrance))].forEach(exam => entranceSelect.insertAdjacentHTML("beforeend", `<option value="${exam}">${exam}</option>`));

  const card = college => {
    const fee = window.learnovatesCourseFee(college, window.learnovatesCourseSlug(course.title));
    const totals = window.learnovatesFeeTotals(fee);
    const isCompared = selectedCompare().some(item => item.id === college.id && item.course === window.learnovatesCourseSlug(course.title));
    const detailUrl = `college-details.html?id=${encodeURIComponent(college.id)}&course=${encodeURIComponent(window.learnovatesCourseSlug(course.title))}`;
    return `<article class="college-card"><div class="college-card-image"><img src="${college.image}" alt="Illustrative campus image for ${college.name}" loading="lazy"><span class="demo-pill">Demo data</span><span class="college-type">${college.type}</span></div><div class="college-card-body"><div class="college-card-title"><span class="college-logo"><i class="bi ${college.logo}"></i></span><div><h2>${college.name}</h2><p><i class="bi bi-geo-alt"></i> ${college.city}, ${college.state}</p></div></div><div class="college-facts"><span><small>Course</small><strong>${course.title}</strong></span><span><small>Duration</small><strong>${fee.duration}</strong></span><span><small>Annual tuition</small><strong>${currency(fee.tuition)}</strong></span><span><small>Total estimated fee</small><strong>${currency(totals.total)}</strong></span></div><p class="college-eligibility"><strong>Eligibility:</strong> ${fee.eligibility}</p><div class="college-meta"><span><i class="bi bi-journal-check"></i> ${fee.entrance}</span><span><i class="bi bi-house-heart"></i> ${fee.hostel ? "Hostel options" : "Ask about hostel"}</span></div><div class="college-card-actions"><a class="button button-navy" href="${detailUrl}">View details</a><a class="button button-outline" href="${detailUrl}#fees">View fee structure</a><button class="button button-compare ${isCompared ? "is-selected" : ""}" type="button" data-compare="${college.id}" data-course="${window.learnovatesCourseSlug(course.title)}">${isCompared ? "Added to compare" : "Compare"}</button><button class="button button-gold" type="button" data-apply data-college="${college.name}" data-course="${course.title}" data-state="${college.state}">Apply now</button></div></div></article>`;
  };
  const render = () => {
    const data = new FormData(form);
    let matches = available.filter(college => {
      const fee = college.courses[window.learnovatesCourseSlug(course.title)];
      const query = String(data.get("search") || "").toLowerCase().trim();
      const locationMatch = data.get("state") === "all-india" || window.learnovatesSlug(college.state) === data.get("state");
      return locationMatch && (!query || `${college.name} ${college.city} ${college.state}`.toLowerCase().includes(query)) && (!String(data.get("city") || "").trim() || college.city.toLowerCase().includes(String(data.get("city")).trim().toLowerCase())) && (!data.get("type") || college.type === data.get("type")) && (!data.get("entrance") || fee.entrance === data.get("entrance")) && (!data.get("feeMin") || fee.tuition >= Number(data.get("feeMin"))) && (!data.get("feeMax") || fee.tuition <= Number(data.get("feeMax"))) && (!data.get("hostel") || fee.hostel > 0);
    });
    const sort = data.get("sort");
    if (sort === "fee-asc" || sort === "fee-desc") matches.sort((a, b) => (a.courses[window.learnovatesCourseSlug(course.title)].tuition - b.courses[window.learnovatesCourseSlug(course.title)].tuition) * (sort === "fee-asc" ? 1 : -1));
    else matches.sort((a, b) => a.name.localeCompare(b.name) * (sort === "name-desc" ? -1 : 1));
    count.textContent = `${matches.length} ${matches.length === 1 ? "sample college" : "sample colleges"} · ${course.title} · ${state}`;
    empty.hidden = Boolean(matches.length);
    resultsHost.innerHTML = matches.slice(0, visible).map(card).join("");
    loadMore.hidden = matches.length <= visible;
  };
  form.addEventListener("input", () => { visible = perPage; render(); });
  form.addEventListener("change", event => {
    if (event.target === courseSelect) {
      location.href = `colleges-list.html?course=${encodeURIComponent(courseSelect.value)}&state=${encodeURIComponent(stateSlug)}`;
      return;
    }
    if (event.target === stateSelect) {
      location.href = `colleges-list.html?course=${encodeURIComponent(window.learnovatesCourseSlug(course.title))}&state=${encodeURIComponent(stateSelect.value)}`;
      return;
    }
    visible = perPage;
    render();
  });
  form.addEventListener("reset", () => setTimeout(() => { stateSelect.value = stateSlug; courseSelect.value = window.learnovatesCourseSlug(course.title); visible = perPage; render(); }, 0));
  loadMore.addEventListener("click", () => { visible += perPage; render(); });
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-compare]");
    if (!button) return;
    const id = button.dataset.compare;
    const selected = selectedCompare();
    const index = selected.findIndex(item => item.id === id && item.course === button.dataset.course);
    if (index >= 0) selected.splice(index, 1);
    else if (selected.length >= 3) { window.alert("You can compare up to three colleges. Remove one from your comparison first."); return; }
    else selected.push({ id, course: button.dataset.course });
    localStorage.setItem("learnovatesCompare", JSON.stringify(selected));
    updateBadge();
    render();
  });
  updateBadge();
  render();
})();
