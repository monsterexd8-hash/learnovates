(() => {
  const host = document.querySelector("[data-compare-table]");
  if (!host) return;
  const empty = document.querySelector("[data-compare-empty]");
  const read = () => {
    try { return JSON.parse(localStorage.getItem("learnovatesCompare") || "[]").slice(0, 3); }
    catch { return []; }
  };
  const render = () => {
    const colleges = read().map(selection => {
      const college = window.LEARNOVATES_COLLEGES.find(item => item.id === selection.id);
      const course = window.learnovatesCourseBySlug(selection.course);
      const fee = course && window.learnovatesCourseFee(college, selection.course);
      return college && course && fee ? { college, course, fee } : null;
    }).filter(Boolean);
    empty.hidden = Boolean(colleges.length);
    host.hidden = !colleges.length;
    if (!colleges.length) { host.innerHTML = ""; return; }
    const rows = [
      ["College name", item => item.college.name],
      ["Course", item => item.course.title],
      ["Location", item => `${item.college.city}, ${item.college.state}`],
      ["College type", item => item.college.type],
      ["Course duration", item => item.fee.duration],
      ["Annual tuition fee", item => window.learnovatesMoney(item.fee.tuition)],
      ["Total estimated fee", item => window.learnovatesMoney(window.learnovatesFeeTotals(item.fee).total)],
      ["Eligibility", item => item.fee.eligibility],
      ["Entrance examination", item => item.fee.entrance],
      ["Hostel availability", item => item.fee.hostel ? `Illustrative option · ${window.learnovatesMoney(item.fee.hostel)}/year` : "Ask institution"],
      ["Campus facilities", item => item.fee.facilities.join(", ")]
    ];
    host.innerHTML = `<table class="compare-table"><thead><tr><th>Compare</th>${colleges.map(item => `<th><span class="demo-pill">Demo</span><button class="compare-remove" type="button" data-remove-id="${item.college.id}" data-remove-course="${window.learnovatesCourseSlug(item.course.title)}" aria-label="Remove ${item.college.name}">Remove ×</button><strong>${item.college.name}</strong></th>`).join("")}</tr></thead><tbody>${rows.map(([label, value]) => `<tr><th>${label}</th>${colleges.map(item => `<td>${value(item)}</td>`).join("")}</tr>`).join("")}<tr><th>Profile</th>${colleges.map(item => `<td><a class="text-link" href="college-details.html?id=${encodeURIComponent(item.college.id)}&course=${encodeURIComponent(window.learnovatesCourseSlug(item.course.title))}">View details <i class="bi bi-arrow-up-right"></i></a></td>`).join("")}</tr></tbody></table>`;
  };
  host.addEventListener("click", event => {
    const button = event.target.closest("[data-remove-id]");
    if (!button) return;
    const remaining = read().filter(item => item.id !== button.dataset.removeId || item.course !== button.dataset.removeCourse);
    localStorage.setItem("learnovatesCompare", JSON.stringify(remaining));
    render();
  });
  render();
})();
