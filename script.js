const root = document.documentElement;
const mast = document.querySelector(".mast");
const menu = document.querySelector("#menu");
const mode = document.querySelector("#mode");
const nav = document.querySelector("#nav");

function updateThemeLabel() {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  mode.setAttribute("aria-label", `Switch to ${next} theme`);
  mode.title = mode.getAttribute("aria-label");
}

mode.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  updateThemeLabel();
});
updateThemeLabel();
mode.hidden = false;

function setMenu(open) {
  mast.classList.toggle("open", open);
  menu.textContent = open ? "Close" : "Menu";
  menu.setAttribute("aria-expanded", String(open));
}

menu.addEventListener("click", () => setMenu(!mast.classList.contains("open")));
nav.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && mast.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
matchMedia("(max-width: 820px)").addEventListener("change", () => setMenu(false));
mast.classList.add("enhanced");
menu.hidden = false;

for (const word of document.querySelectorAll(".headline-word")) {
  word.addEventListener("click", () => {
    word.setAttribute("aria-pressed", String(word.getAttribute("aria-pressed") !== "true"));
  });
  word.addEventListener("blur", () => word.setAttribute("aria-pressed", "false"));
}

const links = [...nav.querySelectorAll("a")];
const landmarks = links.map(link => document.querySelector(link.hash));
const hero = document.querySelector(".hero-grid");
const limit = value => Math.max(0, Math.min(1, value));
let queued = false;
function paintScroll() {
  queued = false;
  const max = root.scrollHeight - innerHeight;
  root.style.setProperty("--read", max > 0 ? limit(scrollY/max) : 0);
  hero.style.setProperty("--hero-scroll", limit(scrollY / hero.offsetHeight));
  const edge = document.querySelector(".bar").offsetHeight + innerHeight * .18;
  let current = -1;
  landmarks.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= edge) current = i;
  });
  if (scrollY > 0 && scrollY >= max - 2) current = links.length - 1;
  links.forEach((link, i) => {
    if (i === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
function requestPaint() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(paintScroll);
}
window.addEventListener("scroll", requestPaint, {passive:true});
window.addEventListener("resize", requestPaint);
window.addEventListener("pageshow", requestPaint);
paintScroll();

for (const surface of document.querySelectorAll(".hero-grid, .cover")) {
  surface.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse") return;
    const rect = surface.getBoundingClientRect();
    surface.style.setProperty("--mx", ((event.clientX - rect.left)/rect.width - .5).toFixed(3));
    surface.style.setProperty("--my", ((event.clientY - rect.top)/rect.height - .5).toFixed(3));
  });
  surface.addEventListener("pointerleave", () => {
    surface.style.removeProperty("--mx");
    surface.style.removeProperty("--my");
  });
}
const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add("arrived");
    reveal.unobserve(entry.target);
  }
}, {threshold: .1});
document.querySelectorAll(".section-head, .project, .history article, .about .statement, .toolkit-section h2, .contact h2")
  .forEach(element => reveal.observe(element));
