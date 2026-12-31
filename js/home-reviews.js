(() => {
  const viewport = document.querySelector("[data-reviews-viewport]");
  const track = document.querySelector("[data-reviews-track]");
  if (!viewport || !track) return;

  // Replace these illustrative records with genuine, permissioned student feedback when available.
  const reviews = [
    { name: "Aarav Sharma", course: "MBBS", date: "18 December 2026", dateISO: "2026-12-18", text: "The counselling experience was excellent. The team explained different medical colleges, eligibility requirements and admission procedures in a simple and professional manner." },
    { name: "Priya Verma", course: "B.Tech", date: "12 December 2026", dateISO: "2026-12-12", text: "Learnovates helped me understand the different engineering courses and college options available. The guidance made my admission journey much easier." },
    { name: "Rahul Singh", course: "MBA", date: "04 December 2026", dateISO: "2026-12-04", text: "I received helpful guidance regarding MBA specializations, college selection and fee structures. The counselling process was very informative." },
    { name: "Ananya Gupta", course: "B.Sc Nursing", date: "25 November 2026", dateISO: "2026-11-25", text: "The team patiently answered all my questions about nursing courses, eligibility and admission requirements. It was a very supportive experience." },
    { name: "Rohan Kumar", course: "BDS", date: "16 November 2026", dateISO: "2026-11-16", text: "I was confused about choosing the right dental college. The counselling session helped me understand my options and make a more informed decision." },
    { name: "Sneha Patel", course: "MBBS Abroad", date: "08 November 2026", dateISO: "2026-11-08", text: "The guidance regarding international medical education, documentation and university options was clear and easy to understand." },
    { name: "Aditya Mishra", course: "BBA", date: "29 October 2026", dateISO: "2026-10-29", text: "The team helped me explore different management courses and understand their future career opportunities. The entire process was professional." },
    { name: "Ishita Roy", course: "BAMS", date: "17 October 2026", dateISO: "2026-10-17", text: "I appreciated the detailed explanation of course requirements, college options and the admission process. The counsellors were very approachable." },
    { name: "Karan Mehta", course: "BCA", date: "06 October 2026", dateISO: "2026-10-06", text: "Learnovates provided helpful information about computer application courses and college selection. The counselling experience was smooth and informative." },
    { name: "Riya Choudhary", course: "BHMS", date: "24 September 2026", dateISO: "2026-09-24", text: "The team explained the available educational pathways and helped me understand the admission requirements. I appreciated their friendly approach." }
  ];

  const initials = name => name.split(/\s+/).map(part => part[0]).slice(0, 2).join("").toUpperCase();
  const makeCard = (review, index, clone = false) => {
    const card = document.createElement("article");
    card.className = "learnovates-reviews-card";
    card.setAttribute("role", "group");
    card.setAttribute("aria-roledescription", "slide");
    card.setAttribute("aria-label", `${index + 1} of ${reviews.length}: ${review.name}, ${review.course}`);
    if (clone) {
      card.setAttribute("aria-hidden", "true");
      card.inert = true;
    }
    card.innerHTML = `
      <div class="learnovates-reviews-card-top">\n        <span class="learnovates-reviews-avatar" aria-hidden="true">${initials(review.name)}</span>\n        <div class="learnovates-reviews-student">\n          <h3>${review.name}</h3>\n          <div class="learnovates-reviews-meta"><span>${review.course}</span><span aria-hidden="true">·</span><time datetime="${review.dateISO}">${review.date}</time></div>\n        </div>\n        <span class="learnovates-reviews-quote-icon" aria-hidden="true"><i class="bi bi-quote"></i></span>\n      </div>\n      <div class="learnovates-reviews-rating" role="img" aria-label="5 out of 5 stars">${Array.from({ length: 5 }, (_, star) => `<i class="bi bi-star-fill" aria-hidden="true" style="--learnovates-reviews-star-index:${star}"></i>`).join("")}</div>\n      <div class="learnovates-reviews-copy-wrap"><p class="learnovates-reviews-copy">${review.text}</p></div>\n      <button class="learnovates-reviews-read-more" type="button" aria-expanded="false">Read more</button>`;
    const copy = card.querySelector(".learnovates-reviews-copy");
    const more = card.querySelector(".learnovates-reviews-read-more");
    requestAnimationFrame(() => {
      if (copy.scrollHeight <= copy.clientHeight + 2) more.hidden = true;
    });
    more.addEventListener("click", () => {
      const expanded = more.getAttribute("aria-expanded") === "true";
      more.setAttribute("aria-expanded", String(!expanded));
      more.textContent = expanded ? "Read more" : "Read less";
      if (expanded) {
        copy.style.maxHeight = `${copy.scrollHeight}px`;
        requestAnimationFrame(() => {
          card.classList.remove("learnovates-reviews-expanded");
          copy.style.maxHeight = "4.65em";
        });
      } else {
        card.classList.add("learnovates-reviews-expanded");
        copy.style.maxHeight = `${copy.scrollHeight}px`;
      }
    });
    return card;
  };

  reviews.forEach((review, index) => track.append(makeCard(review, index, true)));
  reviews.forEach((review, index) => track.append(makeCard(review, index)));
  reviews.forEach((review, index) => track.append(makeCard(review, index, true)));

  const section = viewport.closest(".learnovates-reviews-section");
  const previous = section.querySelector("[data-reviews-previous]");
  const next = section.querySelector("[data-reviews-next]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const originalStart = track.children[reviews.length];
  const firstCard = originalStart;
  let loopDistance = 0;
  let position = null;
  let frame = 0;
  let previousTime = 0;
  let hoverPaused = false;
  let focusPaused = false;
  let reducedMotionPaused = reduceMotion.matches;
  let renderedPaused = null;
  let manualTimer = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartPosition = 0;
  let dragged = false;
  let suppressClick = false;

  const wrapPosition = value => {
    while (value < loopDistance) value += loopDistance;
    while (value >= loopDistance * 2) value -= loopDistance;
    return value;
  };
  const measure = () => {
    loopDistance = originalStart.getBoundingClientRect().left - track.children[0].getBoundingClientRect().left;
    if (!loopDistance) loopDistance = firstCard.getBoundingClientRect().width * reviews.length;
    position = position === null ? loopDistance : wrapPosition(position);
    track.style.transform = `translate3d(${-position}px, 0, 0)`;
    track.querySelectorAll(".learnovates-reviews-card").forEach(card => {
      const copy = card.querySelector(".learnovates-reviews-copy");
      const button = card.querySelector(".learnovates-reviews-read-more");
      if (button.getAttribute("aria-expanded") !== "true") button.hidden = copy.scrollHeight <= copy.clientHeight + 2;
    });
  };
  const setPausedState = () => {
    const paused = reducedMotionPaused || hoverPaused || focusPaused || document.hidden;
    if (renderedPaused !== paused) {
      viewport.dataset.reviewsPaused = String(paused);
      renderedPaused = paused;
    }
    return paused;
  };
  const finishManualMove = () => {
    window.clearTimeout(manualTimer);
    manualTimer = window.setTimeout(() => {
      track.style.transition = "";
      previousTime = 0;
    }, 460);
  };
  const moveByCard = direction => {
    const step = firstCard.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || "0");
    position = wrapPosition(position + step * direction);
    track.style.transition = "transform 420ms cubic-bezier(.2,.72,.2,1)";
    track.style.transform = `translate3d(${-position}px, 0, 0)`;
    finishManualMove();
  };

  const tick = time => {
    if (setPausedState()) {
      previousTime = 0;
      frame = requestAnimationFrame(tick);
      return;
    }
    if (previousTime && !dragging && !manualTimer) {
      const delta = Math.min((time - previousTime) / 1000, 0.05);
      position += delta * 22;
      if (position >= loopDistance * 2) position -= loopDistance;
      track.style.transform = `translate3d(${-position}px, 0, 0)`;
    }
    previousTime = time;
    frame = requestAnimationFrame(tick);
  };

  previous.addEventListener("click", () => moveByCard(-1));
  next.addEventListener("click", () => moveByCard(1));
  viewport.addEventListener("pointerenter", () => { hoverPaused = true; });
  viewport.addEventListener("pointerleave", () => { hoverPaused = false; });
  viewport.addEventListener("focusin", () => { focusPaused = true; });
  viewport.addEventListener("focusout", event => {
    if (!viewport.contains(event.relatedTarget)) focusPaused = false;
  });
  viewport.addEventListener("pointerdown", event => {
    if (event.target.closest("a, button")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragging = true;
    dragged = false;
    dragStartX = event.clientX;
    dragStartPosition = position;
    viewport.setPointerCapture(event.pointerId);
  });
  viewport.addEventListener("pointermove", event => {
    if (!dragging) return;
    const delta = event.clientX - dragStartX;
    if (Math.abs(delta) > 6) dragged = true;
    if (dragged) {
      position = wrapPosition(dragStartPosition - delta);
      track.style.transform = `translate3d(${-position}px, 0, 0)`;
    }
  });
  const finishDrag = event => {
    if (!dragging) return;
    dragging = false;
    if (dragged) {
      suppressClick = true;
      window.setTimeout(() => { suppressClick = false; }, 0);
    }
    previousTime = 0;
    if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
  };
  viewport.addEventListener("pointerup", finishDrag);
  viewport.addEventListener("pointercancel", finishDrag);
  viewport.addEventListener("click", event => {
    if (!suppressClick) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  reduceMotion.addEventListener?.("change", () => { reducedMotionPaused = reduceMotion.matches; previousTime = 0; });
  document.addEventListener("visibilitychange", () => { previousTime = 0; });

  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(viewport);
  else window.addEventListener("resize", measure, { passive: true });
  measure();
  frame = requestAnimationFrame(tick);
  window.addEventListener("pagehide", () => cancelAnimationFrame(frame), { once: true });
})();
