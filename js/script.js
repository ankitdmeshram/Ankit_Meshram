const menuBtn = document.getElementById("menu-btn");
const menu = document.getElementById("menu");

function setMenu(open) {
  menu.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
}

menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});

document.getElementById("year").textContent = Math.max(2027, new Date().getFullYear());

// Dark and light mode: follow the device until the visitor picks one
const root = document.documentElement;
const themeBtn = document.getElementById("theme-btn");
const deviceDark = matchMedia("(prefers-color-scheme: dark)");
const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : deviceDark.matches);

function updateThemeBtn() {
  themeBtn.classList.toggle("is-dark", isDark());
  themeBtn.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
}

themeBtn.addEventListener("click", () => {
  const next = isDark() ? "light" : "dark";
  root.classList.add("theme-fade");
  setTimeout(() => root.classList.remove("theme-fade"), 350);
  root.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch {}
});
deviceDark.addEventListener("change", updateThemeBtn);
new MutationObserver(updateThemeBtn).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
updateThemeBtn();

// Keep the total time at Acies up to date (counts the current month, like LinkedIn)
const total = document.getElementById("acies-total");
const [startYear, startMonth] = total.dataset.start.split("-").map(Number);
const today = new Date();
const months = (today.getFullYear() - startYear) * 12 + today.getMonth() + 1 - startMonth + 1;
const plural = (count, unit) => (count ? `${count} ${unit}${count === 1 ? "" : "s"}` : "");
total.textContent = [plural(Math.floor(months / 12), "year"), plural(months % 12, "month")].filter(Boolean).join(" ");

// Scroll progress bar under the navbar
const progress = document.getElementById("progress");
function updateProgress() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
}
addEventListener("scroll", updateProgress, { passive: true });
addEventListener("resize", updateProgress);
updateProgress();

// Highlight the current section in the navbar
const sectionObserver = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    const link = menu.querySelector(`a[href="#${entry.target.id}"]`);
    if (link) link.classList.toggle("active", entry.isIntersecting);
  }
}, { rootMargin: "-45% 0px -54% 0px" });
document.querySelectorAll("main section").forEach((section) => sectionObserver.observe(section));

// Split code blocks into lines so CSS can type them one by one
function splitLines(pre, ending = "") {
  pre.innerHTML = pre.innerHTML.split("\n")
    .map((line, i, all) => `<span class="line" style="--i:${i}">${line}${i === all.length - 1 ? ending : ""}</span>`)
    .join("");
}
splitLines(document.querySelector(".code pre"), '<span class="cursor"></span>');
document.querySelectorAll(".term pre").forEach((pre) => splitLines(pre));

// Development lifecycle: show one stage at a time
const stages = document.getElementById("stages");
const stageTabs = [...stages.children];
const stagePanels = [...document.querySelectorAll(".stage-panel")];

function showStage(index, focus = false) {
  stageTabs.forEach((tab, i) => {
    tab.setAttribute("aria-selected", i === index);
    tab.tabIndex = i === index ? 0 : -1;
    tab.classList.toggle("done", i < index);
    stagePanels[i].classList.toggle("active", i === index);
  });
  stages.style.setProperty("--progress", index / (stageTabs.length - 1));
  if (focus) stageTabs[index].focus({ preventScroll: true });
}

stageTabs.forEach((tab, i) => {
  const last = stageTabs.length - 1;
  tab.addEventListener("click", () => showStage(i));
  tab.addEventListener("keydown", (event) => {
    const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    showStage(next, true);
  });
  stagePanels[i].querySelector(".next-stage").addEventListener("click", () => showStage(i === last ? 0 : i + 1, true));
});
document.getElementById("stage-panels").classList.add("ready");
showStage(0);

// Copy the email address
const copyBtn = document.getElementById("copy-email");
copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(copyBtn.dataset.email);
    copyBtn.textContent = "Copied!";
  } catch {
    copyBtn.textContent = "Couldn't copy";
  }
  setTimeout(() => { copyBtn.textContent = "Copy email"; }, 2000);
});

// Reveal content on scroll
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  function reveal(element, animate) {
    revealObserver.unobserve(element);
    element.style.opacity = "";
    delete element.dataset.hidden;
    if (!animate) return;
    const order = [...element.parentElement.children].indexOf(element);
    element.animate(
      [{ opacity: 0, transform: "translateY(32px)" }, { opacity: 1, transform: "none" }],
      { duration: 600, delay: (order % 4) * 90, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }
    );
  }

  const revealObserver = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) if (isIntersecting) reveal(target, true);
  }, { rootMargin: "0px 0px -8% 0px" });

  document.querySelectorAll(".section h2, .about-text p, .quick-facts div, .section-intro, .stages, .stage-panels, .card, .job-head, .roles > li, .edu-list > li, .cert-list li, .contact-cta, .contact-list li")
    .forEach((element) => {
      element.style.opacity = "0";
      element.dataset.hidden = "";
      revealObserver.observe(element);
    });

  // A very fast scroll can jump past items, so show anything already above the screen
  addEventListener("scroll", () => {
    document.querySelectorAll("[data-hidden]").forEach((element) => {
      if (element.getBoundingClientRect().bottom < 0) reveal(element, false);
    });
  }, { passive: true });
}
