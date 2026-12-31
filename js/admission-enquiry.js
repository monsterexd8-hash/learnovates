(() => {
  const dialog = document.querySelector("[data-enquiry-dialog]");
  if (!dialog) return;
  document.addEventListener("click", event => {
    const trigger = event.target.closest("[data-apply]");
    if (!trigger) return;
    const college = trigger.dataset.college || document.querySelector("[data-page-title]")?.textContent || document.querySelector("[data-college-name]")?.textContent || "";
    const course = trigger.dataset.course || document.querySelector("[data-course-heading]")?.textContent || document.querySelector("[data-page-title]")?.textContent || "";
    const state = trigger.dataset.state || document.querySelector("[data-state-crumb]")?.textContent || document.querySelector("[data-college-location]")?.textContent || "";
    const form = dialog.querySelector("[data-admission-form]");
    form.elements.course.value = course;
    form.elements.state.value = state;
    form.elements.college.value = college;
    dialog.querySelector("[data-enquiry-context]").textContent = [college, state].filter(Boolean).join(" · ");
    dialog.querySelector("[data-form-feedback]").textContent = "";
    dialog.showModal();
    form.elements.name.focus();
  });
  dialog.querySelector("[data-admission-form]").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const number = String(window.LEARNOVATES_CONFIG?.whatsappNumber || "").replace(/\D/g, "");
    const feedback = dialog.querySelector("[data-form-feedback]");
    if (!/^\d{8,15}$/.test(number)) {
      feedback.textContent = "WhatsApp enquiries are not configured yet. Your details were not sent. Please contact Learnovates through the Contact page.";
      return;
    }
    const data = new FormData(form);
    const message = ["Learnovates admission enquiry", ...Array.from(data.entries()).map(([key, value]) => `${key}: ${String(value).trim() || "Not provided"}`)].join("\n");
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
    feedback.textContent = "WhatsApp opened with your enquiry draft. Review and send it in WhatsApp to complete your enquiry.";
  });
})();
