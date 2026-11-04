const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const navLinks = [...document.querySelectorAll('.primary-nav a[href^="#"]')];
const languageButtons = [...document.querySelectorAll(".language-option")];
const languageStatus = document.getElementById("language-status");
const githubStatus = document.getElementById("github-status");
const githubFields = {
  repos: document.getElementById("github-repos"),
  followers: document.getElementById("github-followers"),
  gists: document.getElementById("github-gists"),
};
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const scrollProgress = document.querySelector(".scroll-progress");
const backToTop = document.querySelector(".back-to-top");
const languageStorageKey = "alex-cortell-language";
const contactEmail = "alexcortell45@gmail.com";
let currentLanguage = "en";
let githubProfile = null;
let githubStatusType = "loading";

function getPreferredLanguage() {
  try {
    const savedLanguage = window.localStorage.getItem(languageStorageKey);
    if (savedLanguage === "en" || savedLanguage === "es") return savedLanguage;
  } catch {
    // Continue with the browser language when storage is unavailable.
  }

  const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return browserLanguages.some((language) => language?.toLowerCase().startsWith("es")) ? "es" : "en";
}

function translate(key, values = {}) {
  const template = window.portfolioMessages[currentLanguage][key] ?? window.portfolioMessages.en[key] ?? key;
  return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ""));
}

function renderGithubStatus() {
  if (githubStatusType === "profile" && githubProfile) {
    githubStatus.textContent = translate("githubLoaded", { login: githubProfile.login });
  } else {
    githubStatus.textContent = translate(githubStatusType === "unavailable" ? "githubUnavailable" : "githubLoading");
  }
}

function renderFormStatus() {
  formStatus.textContent = translate(formStatus.dataset.status === "opening" ? "formOpening" : "formHint");
}

function updateContactValidationMessages() {
  contactForm.querySelectorAll("input, textarea").forEach((field) => {
    field.setCustomValidity("");
    const { validity, name, type } = field;
    let message = "";

    if (validity.valueMissing) message = translate("validationRequired");
    else if (validity.typeMismatch && type === "email") message = translate("validationEmail");
    else if (validity.tooShort && name === "name") message = translate("validationNameLength");
    else if (validity.tooShort && name === "message") message = translate("validationMessageLength");

    field.setCustomValidity(message);
  });
}

function applyLanguage(language, { persist = true, announce = false } = {}) {
  if (language !== "en" && language !== "es") return;
  currentLanguage = language;
  document.documentElement.lang = language;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = translate(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-html]").forEach((element) => {
    element.innerHTML = translate(element.dataset.i18nHtml);
  });
  document.querySelectorAll("[data-i18n-attr]").forEach((element) => {
    element.dataset.i18nAttr.split(",").forEach((entry) => {
      const [attribute, key] = entry.split(":");
      if (attribute && key) element.setAttribute(attribute, translate(key));
    });
  });

  languageButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  });

  document.title = translate("pageTitle");
  document.querySelectorAll('meta[data-i18n-attr="content:pageTitle"]').forEach((meta) => {
    meta.setAttribute("content", translate("pageTitle"));
  });
  document.querySelectorAll('meta[data-i18n-attr="content:metaDescription"]').forEach((meta) => {
    meta.setAttribute("content", translate("metaDescription"));
  });

  const open = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-label", translate(open ? "menuCloseLabel" : "menuOpenLabel"));
  if (githubProfile) {
    for (const [key, element] of Object.entries(githubFields)) {
      const value = githubProfile[{ repos: "public_repos", followers: "followers", gists: "public_gists" }[key]];
      element.textContent = new Intl.NumberFormat(language).format(value);
    }
  }
  renderGithubStatus();
  renderFormStatus();
  if (contactForm.dataset.validationShown === "true") updateContactValidationMessages();

  if (persist) {
    try {
      window.localStorage.setItem(languageStorageKey, language);
    } catch {
      // The selected language remains active for the current visit.
    }
  }
  if (announce && languageStatus) {
    languageStatus.textContent = translate(language === "es" ? "languageSelectedSpanish" : "languageSelectedEnglish");
  }

  document.documentElement.dataset.languageChanging = "true";
  window.setTimeout(() => delete document.documentElement.dataset.languageChanging, 160);
}

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", translate(isExpanded ? "menuOpenLabel" : "menuCloseLabel"));
  primaryNav.classList.toggle("is-open", !isExpanded);
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", translate("menuOpenLabel"));
    primaryNav.classList.remove("is-open");
  });
});

languageButtons.forEach((button) => {
  button.addEventListener("click", () => applyLanguage(button.dataset.language, { announce: true }));
});

applyLanguage(getPreferredLanguage(), { persist: false });

let scrollUpdatePending = false;
function updateScrollNavigation() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? Math.min(window.scrollY / scrollableHeight, 1) : 0;
  scrollProgress.style.transform = `scaleX(${progress})`;

  const shouldShowBackToTop = window.scrollY > 560;
  backToTop.classList.toggle("is-visible", shouldShowBackToTop);
  backToTop.setAttribute("aria-hidden", String(!shouldShowBackToTop));
  backToTop.tabIndex = shouldShowBackToTop ? 0 : -1;
  scrollUpdatePending = false;
}

function requestScrollNavigationUpdate() {
  if (scrollUpdatePending) return;
  scrollUpdatePending = true;
  window.requestAnimationFrame(updateScrollNavigation);
}

window.addEventListener("scroll", requestScrollNavigationUpdate, { passive: true });
window.addEventListener("resize", requestScrollNavigationUpdate);
updateScrollNavigation();

contactForm.addEventListener("input", () => {
  if (contactForm.dataset.validationShown === "true") updateContactValidationMessages();
});

const observedSections = ["about", "work", "skills", "journey", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
        link.classList.toggle("is-active", isCurrent);
      });
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  observedSections.forEach((section) => sectionObserver.observe(section));

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll(".section-kicker, .intro-layout, .about-strip, .project, .skills-intro, .skills-categories, .skill-category, .focus-list > div, .timeline-entry, .github-data, .contact-form")
    .forEach((element) => {
      element.classList.add("reveal");
      revealObserver.observe(element);
    });
  document.documentElement.classList.add("reveal-ready");
}

async function loadGithubProfile() {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch("https://api.github.com/users/alex-cortell", {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const profile = await response.json();
    for (const [key, element] of Object.entries(githubFields)) {
      const value = profile[{ repos: "public_repos", followers: "followers", gists: "public_gists" }[key]];
      if (!Number.isInteger(value)) throw new Error(`GitHub profile is missing ${key} data`);
      element.textContent = new Intl.NumberFormat(currentLanguage).format(value);
    }
    githubProfile = profile;
    githubStatusType = "profile";
  } catch (error) {
    githubStatusType = "unavailable";
  } finally {
    window.clearTimeout(timeout);
  }
  renderGithubStatus();
}

loadGithubProfile();
document.getElementById("current-year").textContent = String(new Date().getFullYear());

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.classList.remove("is-error");
  contactForm.dataset.validationShown = "true";
  updateContactValidationMessages();

  if (!contactForm.reportValidity()) return;

  const formData = new FormData(contactForm);
  const name = String(formData.get("name")).trim();
  const email = String(formData.get("email")).trim();
  const message = String(formData.get("message")).trim();
  const subject = translate("emailSubject", { name });
  const body = translate("emailBody", { name, email, message });
  const mailto = `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  formStatus.dataset.status = "opening";
  renderFormStatus();
  window.location.href = mailto;
});
