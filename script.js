const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Keyboard actions stay instant; only pointer actions animate.
let usingPointer = false;
addEventListener("pointerdown", () => { usingPointer = true; }, true);
addEventListener("keydown", () => { usingPointer = false; }, true);
const canAnimate = () => usingPointer && !reducedMotion.matches;


/* Tuition picker */

const tuition = {
  "kg-5": {
    label: "KG to V",
    subjects: ["English", "Mathematics", "EVS"],
    languages: "Languages: Tamil and Hindi",
    approach: "Foundation support for reading, writing, numbers, homework and regular practice habits.",
    program: "", // the form splits this into KG and I–V, so the parent chooses
  },
  "6-8": {
    label: "VI to VIII",
    subjects: ["Mathematics", "Science", "English", "Social Studies"],
    languages: "Languages: Tamil and Hindi",
    approach: "Strong basics, worksheets, homework support and weekly practice checks.",
    program: "Classes VI–VIII",
  },
  "9-10": {
    label: "IX to X",
    subjects: ["Mathematics", "Science", "English", "Social Science"],
    languages: "Languages: Tamil and Hindi",
    approach: "Concept-first teaching, chapter tests and exam-oriented revision.",
    program: "Classes IX–X",
  },
  "11-12": {
    label: "XI to XII",
    streams: {
      science: ["Physics", "Chemistry", "Mathematics", "Biology"],
      commerce: ["Accountancy", "Business Studies", "Economics", "Mathematics"],
    },
    languages: "",
    approach: "Stream-wise depth, board-pattern practice, scheduled tests and doubt clarification.",
    program: "Classes XI–XII",
  },
};

const needs = {
  clarity: "Concept clarity through smaller steps and guided practice, to strengthen the foundations.",
  practice: "Consistent lessons with homework support, regular worksheets and chapter drills.",
  exam: "Revision planning, tests and answer-writing practice for exam confidence.",
  attention: "Individual guidance based on pace and learning gaps.",
  doubts: "Targeted doubt clarification and difficult-topic support.",
};

const subjectDoodles = {
  English: "book", Mathematics: "ruler", EVS: "plant", Science: "flask",
  "Social Studies": "globe", "Social Science": "globe",
  Physics: "atom", Chemistry: "test-tube", Biology: "dna",
  Accountancy: "calculator", "Business Studies": "certificate", Economics: "blackboard",
};

const picker = $("#picker");
const resultBody = $("#result-body");

function pickerLabel() {
  const choice = new FormData(picker);
  const isSenior = choice.get("class") === "11-12";
  const stream = choice.get("stream") === "science" ? "Science" : "Commerce";
  return tuition[choice.get("class")].label + (isSenior ? ` ${stream}` : "") + `, ${choice.get("board")}`;
}

function updatePicker() {
  const choice = new FormData(picker);
  const data = tuition[choice.get("class")];
  const subjects = data.streams ? data.streams[choice.get("stream")] : data.subjects;

  $("#stream-wrap").hidden = !data.streams;
  $("#tuition-label").textContent = pickerLabel();
  $("#subject-list").replaceChildren(...subjects.map((subject) => {
    const item = document.createElement("li");
    const doodle = new Image(44, 44);
    doodle.src = `assets/decorations/${subjectDoodles[subject]}.svg`;
    doodle.alt = "";
    item.append(doodle, subject);
    return item;
  }));
  $("#languages").textContent = data.languages;
  $("#languages").hidden = !data.languages;
  $("#approach-copy").textContent = data.approach;
  $("#need-copy").textContent = needs[choice.get("need")];
}

picker.addEventListener("submit", (event) => event.preventDefault());
picker.addEventListener("change", () => {
  updatePicker();
  if (canAnimate()) {
    resultBody.getAnimations().forEach((animation) => animation.cancel());
    resultBody.animate(
      [{ opacity: 0.4, filter: "blur(2px)" }, { opacity: 1, filter: "blur(0)" }],
      { duration: 180, easing: "ease" }
    );
  }
});
updatePicker(); // browsers restore radio choices on reload


/* Enquiry form */

const form = $("#enquiry-form");
let prefilled = "";

// Carry the picker's choice into the form, but never over the visitor's own words.
$("#use-choice").addEventListener("click", () => {
  const need = picker.querySelector('[name="need"]:checked + span').textContent;
  const text = `${pickerLabel()}. Main need: ${need.toLowerCase()}.`;
  const { program } = tuition[new FormData(picker).get("class")];
  if (!form.message.value.trim() || form.message.value === prefilled) form.message.value = prefilled = text;
  form.program.value = program;
  if (program) showError(form.program, "");
});

const checks = {
  name: (value) => value ? "" : "Enter the parent or student name",
  program: (value) => value ? "" : "Choose the student's class",
  phone: (value) => {
    if (!value) return "Enter a phone number we can reach you on";
    const digits = value.replace(/\D/g, "");
    const valid = /^[+\d\s()-]+$/.test(value) && digits.length >= 10 && digits.length <= 15;
    return valid ? "" : "Enter a phone number with at least 10 digits";
  },
};

function showError(field, message) {
  field.setAttribute("aria-invalid", String(Boolean(message)));
  $(`#e-${field.name}`).textContent = message;
}

form.noValidate = true;
form.addEventListener("input", ({ target }) => {
  if (target.getAttribute("aria-invalid") === "true") showError(target, checks[target.name](target.value.trim()));
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const failed = Object.keys(checks).filter((key) => {
    const message = checks[key](form.elements[key].value.trim());
    showError(form.elements[key], message);
    return message;
  });
  if (failed.length) {
    form.elements[failed[0]].focus();
    return;
  }

  const value = (key) => form.elements[key].value.trim();
  const message =
    `Hello Lalitha Shree Academy,\n\n` +
    `I would like to enquire about tuition.\n\n` +
    `Name: ${value("name")}\n` +
    `Student class: ${value("program")}\n` +
    `Phone: ${value("phone")}\n` +
    `Message: ${value("message") || "I would like to know more about the tuition programs."}`;

  // Same tab: mobile browsers block window.open here as a popup.
  window.location.href = `https://wa.me/919551677788?text=${encodeURIComponent(message)}`;
});


/* Mobile menu */

const menuButton = $(".menu-toggle");
const setMenu = (open) => menuButton.setAttribute("aria-expanded", String(open));
const menuOpen = () => menuButton.getAttribute("aria-expanded") === "true";

menuButton.addEventListener("click", () => setMenu(!menuOpen()));
document.addEventListener("click", (event) => {
  if (!menuButton.contains(event.target) && !event.target.matches("#site-nav")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuOpen()) {
    setMenu(false);
    menuButton.focus();
  }
});


/* Photo viewer: a native scroll-snap strip, so swiping follows the finger */

const viewer = $("#viewer");
const track = $("#viewer-track");
const photos = $$(".photo-wall a");
let target = 0;
let travelling = false; // a button is moving the strip; ignore the photos it passes

track.append(...photos.map((link) => {
  const ratio = link.dataset.w / link.dataset.h;
  const thumb = link.querySelector("img");
  const slide = document.createElement("li");
  const image = new Image(link.dataset.w, link.dataset.h);
  image.alt = thumb.alt;
  image.style.setProperty("--r", ratio);
  const caption = document.createElement("p");
  caption.textContent = link.dataset.caption;
  slide.append(image, caption);
  return slide;
}));
const slides = [...track.children].map((slide) => slide.firstChild);

function loadSlide(index) {
  const image = slides[index];
  if (!image || image.src) return;
  image.style.backgroundImage = `url("${photos[index].querySelector("img").src}")`; // shows while the large one loads
  image.src = photos[index].href;
}

function showPosition(index) {
  $("#viewer-count").textContent = `${index + 1} of ${photos.length}`;
  $(".viewer-prev").disabled = index === 0;
  $(".viewer-next").disabled = index === photos.length - 1;
  [index, index - 1, index + 1].forEach(loadSlide);
}

const swiped = () => Math.round(track.scrollLeft / track.clientWidth);

function goTo(index, smooth) {
  target = Math.min(Math.max(index, 0), photos.length - 1);
  track.scrollTo({ left: target * track.clientWidth, behavior: smooth ? "smooth" : "instant" });
  travelling = swiped() !== target;
  showPosition(target);
}

photos.forEach((link, index) => {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const from = link.getBoundingClientRect();
    viewer.showModal();
    goTo(index, false);
    if (!canAnimate()) return;

    // Grow the photo from the thumbnail that was tapped.
    const to = slides[index].getBoundingClientRect();
    slides[index].animate(
      [
        { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` },
        { transform: "none" },
      ],
      { duration: 320, easing: "cubic-bezier(0.23, 1, 0.32, 1)" }
    );
  });
});

["pointerdown", "wheel"].forEach((type) => {
  track.addEventListener(type, () => { travelling = false; }, { passive: true });
});
track.addEventListener("scroll", () => {
  if (!viewer.open) return;
  const index = swiped();
  if (travelling) travelling = index !== target;
  else if (index !== target) showPosition(target = index);
}, { passive: true });
addEventListener("resize", () => { if (viewer.open) goTo(target, false); });

$(".viewer-prev").addEventListener("click", () => goTo(target - 1, canAnimate()));
$(".viewer-next").addEventListener("click", () => goTo(target + 1, canAnimate()));
$(".viewer-close").addEventListener("click", () => viewer.close());
track.addEventListener("click", (event) => { if (event.target.matches("li, ul")) viewer.close(); });
viewer.addEventListener("keydown", (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!step) return;
  event.preventDefault();
  goTo(target + step, false);
});


/* Doodles wobble when a child (or parent) pokes them */

document.addEventListener("click", ({ target }) => {
  if (!target.matches(".doodle") || reducedMotion.matches) return;
  target.getAnimations().filter((animation) => animation.id === "poke").forEach((animation) => animation.cancel());
  target.animate(
    [
      { transform: "none" },
      { transform: "scale(0.85) rotate(-12deg)", offset: 0.2 },
      { transform: "scale(1.15) rotate(10deg)", offset: 0.5 },
      { transform: "scale(0.98) rotate(-4deg)", offset: 0.75 },
      { transform: "none" },
    ],
    { duration: 520, easing: "ease-out", id: "poke" }
  );
});


$("#year").textContent = new Date().getFullYear();
