/* ---------------------------------------------------------------
   Silent auto-translation: EN is the base markup (visible + SEO
   default). If the visitor looks like they're in Indonesia (browser
   language or timezone), swap in the Indonesian copy stored on
   data-i18n-id. No UI toggle — fully automatic, one-way EN -> ID.

   Runs synchronously before the GSAP entrance timelines in main.js,
   so translated text is already in place before anything animates in.
------------------------------------------------------------------ */

(() => {
  const ID_TIMEZONES = [
    "asia/jakarta",
    "asia/pontianak",
    "asia/makassar",
    "asia/jayapura",
  ];

  const lang = (navigator.language || navigator.userLanguage || "").toLowerCase();
  let timezone = "";
  try {
    timezone = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").toLowerCase();
  } catch (e) {
    timezone = "";
  }

  const isIndonesianVisitor = lang.startsWith("id") || ID_TIMEZONES.includes(timezone);

  if (!isIndonesianVisitor) return;

  document.documentElement.lang = "id";

  document.querySelectorAll("[data-i18n-id]").forEach((el) => {
    el.innerHTML = el.getAttribute("data-i18n-id");
  });
})();
