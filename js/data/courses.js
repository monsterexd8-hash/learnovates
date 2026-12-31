/* Pathway directory; this is guidance content, not a promise of availability. */
const pathwayCourses = [
  ["medical", "MBBS"], ["medical", "BDS"], ["medical", "BAMS"],
  ["medical", "BHMS"], ["medical", "BUMS"], ["medical", "BVSc"],
  ["medical", "B.Sc Nursing"], ["medical", "B.Pharm"], ["medical", "D.Pharm"],
  ["engineering", "B.Tech"], ["engineering", "BE"], ["engineering", "Diploma"], ["engineering", "M.Tech"],
  ["management", "MBA"], ["management", "BBA"], ["management", "PGDM"],
  ["computer applications", "BCA"], ["computer applications", "MCA"],
  ["law", "LLB"], ["science", "B.Sc"], ["commerce", "B.Com"], ["arts", "BA"]
].map(([category, title]) => ({
  category,
  title,
  description: `Explore ${title} pathways, compare college options and review the questions to ask before applying.`
}));
const configuredPathways = Array.isArray(window.LEARNOVATES_CONFIG?.courses) ? window.LEARNOVATES_CONFIG.courses
  .filter(course => course && typeof course.title === "string" && course.title.trim())
  .map(course => ({ category: course.category || "Other pathways", title: course.title.trim(), description: course.description || `Explore ${course.title.trim()} pathways and review institution-specific admission requirements.` })) : [];
const knownPathwaySlugs = new Set(pathwayCourses.map(course => course.title.toLowerCase()));
window.LEARNOVATES_COURSES = [...pathwayCourses, ...configuredPathways.filter(course => !knownPathwaySlugs.has(course.title.toLowerCase()))];

window.LEARNOVATES_COURSE_SLUGS = {
  "bvsc": "bvsc", "b.sc nursing": "bsc-nursing", "b.pharm": "bpharm",
  "d.pharm": "dpharm", "b.tech": "btech", "b.com": "bcom", "b.sc": "bsc"
};

window.learnovatesCourseSlug = function (title) {
  const value = String(title || "").trim().toLowerCase();
  return window.LEARNOVATES_COURSE_SLUGS[value] || value.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
};

window.learnovatesCourseBySlug = function (slug) {
  const normalized = String(slug || "").toLowerCase();
  return window.LEARNOVATES_COURSES.find(course => window.learnovatesCourseSlug(course.title) === normalized);
};
