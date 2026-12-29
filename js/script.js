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

document.getElementById("year").textContent = new Date().getFullYear();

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

// Split the code card into lines so CSS can type them one by one
const code = document.querySelector(".code pre");
code.innerHTML = code.innerHTML.split("\n")
  .map((line, i, all) => `<span class="line" style="--i:${i}">${line}${i === all.length - 1 ? '<span class="cursor"></span>' : ""}</span>`)
  .join("");

// Reveal content and count up the numbers on scroll
function countUp(element) {
  const [, number, suffix] = element.textContent.match(/^(\d+)(.*)$/);
  const start = performance.now();
  function frame(now) {
    const t = Math.min(Math.max((now - start) / 1000, 0), 1);
    element.textContent = Math.round(number * (1 - (1 - t) ** 3)) + suffix;
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      revealObserver.unobserve(target);
      target.style.opacity = "";
      delete target.dataset.hidden;
      const order = [...target.parentElement.children].indexOf(target);
      target.animate(
        [{ opacity: 0, transform: "translateY(32px)" }, { opacity: 1, transform: "none" }],
        { duration: 600, delay: (order % 4) * 90, easing: "cubic-bezier(.2,.7,.2,1)", fill: "backwards" }
      );
      const number = target.querySelector(".stats strong");
      if (number) countUp(number);
    }
  }, { rootMargin: "0px 0px -8% 0px" });

  document.querySelectorAll(".section h2, .about-grid p, .stats li, .card, .job-head, .roles > li, .list li, #contact .container > p")
    .forEach((element) => {
      element.style.opacity = "0";
      element.dataset.hidden = "";
      revealObserver.observe(element);
    });
}
