(() => {
  const nameNode = document.querySelector("[data-college-name]");
  if (!nameNode) return;
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const course = window.learnovatesCourseBySlug(params.get("course"));
  const college = window.LEARNOVATES_COLLEGES.find(item => item.id === id);
  const fee = course && window.learnovatesCourseFee(college, window.learnovatesCourseSlug(course.title));
  const main = document.querySelector(".detail-main");
  if (!college || !course || !fee) {
    nameNode.textContent = "College profile unavailable";
    document.querySelector("[data-college-location]").textContent = "We could not find this college and course combination.";
    main.innerHTML = '<div class="portal-empty"><h2>This demo profile is unavailable</h2><p>Choose a college from the listings to view a sample profile.</p><a class="button button-navy" href="courses.html">Browse courses</a></div>';
    document.querySelector(".detail-enquiry")?.remove();
    return;
  }
  const courseSlug = window.learnovatesCourseSlug(course.title);
  const totals = window.learnovatesFeeTotals(fee);
  document.title = `${college.name} | Learnovates Demo Profile`;
  nameNode.textContent = college.name;
  document.querySelector("[data-detail-college-crumb]").textContent = college.name;
  document.querySelector("[data-college-location]").textContent = `${college.city}, ${college.state} · ${college.type} · Demo listing`;
  document.querySelector("[data-college-description]").textContent = college.description;
  document.querySelector("[data-detail-course-link]").textContent = course.title;
  document.querySelector("[data-detail-course-link]").href = `explore-course.html?course=${encodeURIComponent(courseSlug)}`;
  const image = document.querySelector("[data-college-image]");
  image.src = college.image;
  image.alt = `Illustrative campus image for ${college.name}`;
  document.querySelector("[data-course-heading]").textContent = course.title;
  const availableCourses = Object.keys(college.courses).map(slug => window.learnovatesCourseBySlug(slug)?.title || slug.toUpperCase()).join(", ");
  document.querySelector("[data-course-facts]").innerHTML = `<div><small>Available courses</small><strong>${availableCourses}</strong></div><div><small>Duration</small><strong>${fee.duration}</strong></div><div><small>Annual tuition</small><strong>${window.learnovatesMoney(fee.tuition)}</strong></div><div><small>Entrance examination</small><strong>${fee.entrance}</strong></div><div><small>Hostel</small><strong>${fee.hostel ? `Illustrative ${window.learnovatesMoney(fee.hostel)} per year` : "Ask the institution"}</strong></div><div><small>Eligibility</small><strong>${fee.eligibility}</strong></div>`;
  const rows = [
    ["Annual tuition fee", fee.tuition, "Recurring yearly"],
    ["Admission fee", fee.admissionFee, "One time"],
    ["Hostel fee", fee.hostel, "Recurring yearly"],
    ["Security deposit", fee.security, "One time"],
    ["Other annual charges", fee.other, "Recurring yearly"]
  ];
  document.querySelector("[data-fee-rows]").innerHTML = rows.map(([label, amount, cadence]) => `<tr><th>${label}</th><td>${window.learnovatesMoney(amount)}</td><td>${cadence}</td></tr>`).join("");
  document.querySelector("[data-fee-totals]").innerHTML = `<tr><th>Estimated first-year fee</th><td>${window.learnovatesMoney(totals.firstYear)}</td><td>Tuition + annual charges + one-time fees</td></tr><tr><th>Total estimated course fee</th><td>${window.learnovatesMoney(totals.total)}</td><td>${totals.years} years · illustrative estimate</td></tr>`;
  document.querySelector("[data-admission-process]").textContent = fee.admission;
  document.querySelector("[data-facilities]").innerHTML = fee.facilities.map(item => `<li>${item}</li>`).join("");
  document.querySelector("[data-documents]").innerHTML = fee.documents.map(item => `<li>${item}</li>`).join("");
  document.querySelector("[data-back-list]").href = `colleges-list.html?course=${encodeURIComponent(courseSlug)}&state=${encodeURIComponent(window.learnovatesSlug(college.state))}`;
  document.querySelectorAll("[data-apply]").forEach(button => { button.dataset.college = college.name; button.dataset.course = course.title; button.dataset.state = college.state; });
  const compareButtons = document.querySelectorAll("[data-compare]");
  const renderCompareButtons = () => {
    let selected = [];
    try { selected = JSON.parse(localStorage.getItem("learnovatesCompare") || "[]"); } catch { selected = []; }
    const has = selected.some(item => item.id === college.id && item.course === courseSlug);
    compareButtons.forEach(button => { button.textContent = has ? "Remove from compare" : "Add to compare"; });
  };
  compareButtons.forEach(button => button.addEventListener("click", () => {
    let selected = [];
    try { selected = JSON.parse(localStorage.getItem("learnovatesCompare") || "[]"); } catch { selected = []; }
    const index = selected.findIndex(item => item.id === college.id && item.course === courseSlug);
    if (index >= 0) selected.splice(index, 1);
    else if (selected.length >= 3) { window.alert("You can compare up to three colleges. Remove one from your comparison first."); return; }
    else selected.push({ id: college.id, course: courseSlug });
    localStorage.setItem("learnovatesCompare", JSON.stringify(selected));
    renderCompareButtons();
  }));
  renderCompareButtons();
})();
