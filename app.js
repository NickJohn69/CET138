"use strict";

const byId = (id) => document.getElementById(id);
const onClick = (id, handler) => byId(id).addEventListener("click", handler);
const show = (id, text) => (byId(id).textContent = text);

// Storage can be blocked by browser settings; the page must still work.
function load(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function save(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

/* ---------- Dark mode ---------- */
const root = document.documentElement;
const themeButtons = document.querySelectorAll("[data-theme-toggle]");

function setTheme(theme) {
  root.dataset.bsTheme = theme;
  themeButtons.forEach((button) => (button.textContent = theme === "dark" ? "Light mode" : "Dark mode"));
}

setTheme(load("theme") ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
themeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setTheme(root.dataset.bsTheme === "dark" ? "light" : "dark");
    save("theme", root.dataset.bsTheme);
  });
});

/* ---------- Like button ---------- */
let liked = load("liked") === "true";

function showLike() {
  show("state", liked ? "Liked" : "Not liked");
  show("like", liked ? "Unlike" : "Like");
}

showLike();
onClick("like", () => {
  liked = !liked;
  save("liked", liked);
  showLike();
});

/* ---------- Like walkthrough ---------- */
const steps = [
  "1. You press the Like button.",
  "2. The browser raises a click event.",
  "3. A JavaScript function flips liked between true and false.",
  "4. The new value is saved in localStorage.",
  "5. The text on screen changes to match.",
];
let step = -1;

onClick("flow-next", () => {
  step = (step + 1) % steps.length;
  document.querySelectorAll("#flow li").forEach((item, i) => item.classList.toggle("active", i === step));
  show("flow-text", steps[step]);
  show("flow-next", step === steps.length - 1 ? "Restart" : "Next step");
});

/* ---------- Counter and coin toss ---------- */
let count = 0;
const setCount = (value) => show("count-value", (count = value));
onClick("down", () => setCount(count - 1));
onClick("count-up", () => setCount(count + 1));
onClick("count-reset", () => setCount(0));
onClick("toss", () => show("coin", Math.random() < 0.5 ? "Heads" : "Tails"));

/* ---------- Calculator ---------- */
function calculate(a, op, b) {
  if (op === "/" && b === 0) return "You cannot divide by zero";
  const result = { "+": a + b, "-": a - b, "*": a * b, "/": a / b }[op];
  // toPrecision hides rounding noise such as 0.1 + 0.2 = 0.30000000000000004
  return Number.isFinite(result) ? Number(result.toPrecision(14)) : "That number is too large";
}

byId("calc").addEventListener("input", () => show("answer", ""));
byId("calc").addEventListener("submit", (event) => {
  event.preventDefault();
  show("answer", calculate(byId("a").valueAsNumber, byId("op").value, byId("b").valueAsNumber));
});

/* ---------- Show and hide ---------- */
onClick("toggle-btn", () => {
  const visible = !byId("hidden-text").classList.toggle("d-none");
  show("toggle-btn", visible ? "Hide text" : "Show text");
  byId("toggle-btn").setAttribute("aria-expanded", visible);
});

/* ---------- Name check ---------- */
onClick("validator-btn", () => {
  const name = byId("validator-input").value.trim();
  show("validator-msg", name ? `Thanks, ${name}.` : "Please type a name first.");
  byId("validator-msg").className = `mt-3 mb-0 ${name ? "text-success" : "text-danger"}`;
});

/* ---------- Contact form (nothing is sent) ---------- */
const form = byId("contact-form");
const formStatus = byId("form-status");

// The browser's own rules accept spaces only, so check the trimmed text too.
function validate() {
  const { name, message } = form.elements;
  name.setCustomValidity(name.value.trim() ? "" : "Add your name");
  message.setCustomValidity(message.value.trim().length < 10 ? "Write at least 10 characters" : "");
}

form.addEventListener("input", () => {
  validate();
  formStatus.textContent = "";
  formStatus.className = "mt-3";
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  validate();
  if (!form.checkValidity()) {
    form.classList.add("was-validated");
    formStatus.textContent = "Some fields need another look.";
    form.querySelector(":invalid").focus();
    return;
  }
  formStatus.textContent = `All good, ${form.elements.name.value.trim()}. Nothing was actually sent.`;
  formStatus.className = "alert alert-success mt-3";
  form.reset();
  form.classList.remove("was-validated");
});

/* ---------- CSS demos ---------- */
byId("width").addEventListener("input", (event) => {
  const width = `${event.target.value}%`;
  document.querySelector(".badge-row").style.width = width;
  show("percent", width);
});

new IntersectionObserver(([entry], observer) => {
  if (!entry.isIntersecting) return;
  entry.target.classList.add("animate");
  observer.disconnect();
}, { threshold: 0.3 }).observe(document.querySelector(".skills"));

/* ---------- Bootstrap demos ---------- */
function measureGrid() {
  const cards = [...document.querySelectorAll("#bootstrap .row > div")];
  const inFirstRow = cards.filter((card) => card.offsetTop === cards[0].offsetTop).length;
  show("grid-size", `${innerWidth} px viewport · ${inFirstRow} ${inFirstRow === 1 ? "card" : "cards"} in the first row`);
}

addEventListener("resize", measureGrid);
addEventListener("load", measureGrid);
document.querySelectorAll("#bootstrap .gap-2 button").forEach((button) => {
  button.addEventListener("click", () => show("variant", button.className));
});

/* ---------- Close the mobile menu after choosing a link ---------- */
document.querySelectorAll("#mainNav a").forEach((link) => {
  link.addEventListener("click", () => {
    if (!byId("mainNav").classList.contains("show")) return;
    bootstrap.Collapse.getOrCreateInstance(byId("mainNav"), { toggle: false }).hide();
    const target = document.querySelector(link.hash);
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  });
});

show("year", new Date().getFullYear());
