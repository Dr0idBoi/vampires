const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const verticalTimeline = matchMedia("(max-width: 760px)");
const scaleStage = document.querySelector("[data-scale-stage]");
const silhouette = scaleStage.querySelector(".kaiju-outline");
const dorsalFin = scaleStage.querySelector(".dorsal-fin");
const scaleDescription = scaleStage.querySelector("desc");
const archiveCredit = document.querySelector("#archive-montage");

function openArchiveCredit() {
  if (location.hash === "#archive-montage") archiveCredit.open = true;
}
window.addEventListener("hashchange", openArchiveCredit);
document.querySelector('a[href="#archive-montage"]').addEventListener("click", () => {
  archiveCredit.open = true;
});
openArchiveCredit();

document.querySelectorAll("[data-editions]").forEach(exhibit => {
  const list = exhibit.querySelector(".edition-list");
  const tabs = Array.from(list.querySelectorAll("a"));
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  const isScale = exhibit.hasAttribute("data-scale");
  const isShared = exhibit.closest(".shared-history");
  let selectedIndex = -1;
  list.setAttribute("role", "tablist");
  list.setAttribute("aria-label", exhibit.getAttribute("aria-label"));

  function setOrientation() {
    list.setAttribute("aria-orientation", isShared && verticalTimeline.matches ? "vertical" : "horizontal");
  }
  setOrientation();
  verticalTimeline.addEventListener("change", setOrientation);

  function choose(index, focus = false) {
    const previous = selectedIndex;
    selectedIndex = index;
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.tabIndex = selected ? 0 : -1;
      tab.setAttribute("aria-selected", selected);
      panels[position].hidden = !selected;
    });

    if (isScale) {
      const {height, fin, year} = panels[index].dataset;
      silhouette.style.transform = `scale(${Number(height) / 40})`;
      dorsalFin.setAttribute("transform", `translate(${fin})`);
      scaleDescription.textContent = `Версия ${year} года, ${height.replace(".", ",")} метра.`;
    }

    if (previous >= 0 && previous !== index && !reducedMotion.matches) {
      const direction = index > previous ? 1 : -1;
      const photo = panels[index].querySelector("img");
      const copy = panels[index].querySelector(".edition-copy") || panels[index];
      if (photo) {
        photo.getAnimations().forEach(animation => animation.cancel());
        photo.animate(
          [{opacity: .45, clipPath: direction > 0 ? "inset(0 0 0 16%)" : "inset(0 16% 0 0)", scale: "1.055"}, {opacity: 1, clipPath: "inset(0)", scale: "1"}],
          {duration: 520, easing: "cubic-bezier(.16, 1, .3, 1)"},
        );
      }
      copy.getAnimations().forEach(animation => animation.cancel());
      copy.animate([{opacity: .58}, {opacity: 1}], {duration: 280, easing: "ease-out"});
    }

    if (focus) tabs[index].focus();
    else if (isShared && list.scrollWidth > list.clientWidth) {
      const left = tabs[index].offsetLeft - list.offsetLeft;
      if (left < list.scrollLeft || left + tabs[index].offsetWidth > list.scrollLeft + list.clientWidth) {
        list.scrollLeft = left;
      }
    }
  }

  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.id = `${panel.id}-tab`;
    tab.parentElement.setAttribute("role", "presentation");
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    panel.tabIndex = 0;
    tab.addEventListener("click", event => {
      event.preventDefault();
      choose(index);
    });
    tab.addEventListener("keydown", event => {
      const vertical = list.getAttribute("aria-orientation") === "vertical";
      const moves = vertical ? {ArrowDown: 1, ArrowUp: -1} : {ArrowRight: 1, ArrowLeft: -1};
      let next;
      if (event.key in moves) next = (index + moves[event.key] + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else if (event.key === " ") next = index;
      else return;
      event.preventDefault();
      choose(next, true);
    });
  });

  function revealHash() {
    const index = tabs.findIndex(tab => tab.hash === location.hash);
    if (index >= 0) choose(index);
    return index;
  }

  exhibit.dataset.enhanced = "";
  if (revealHash() < 0) choose(0);
  if (isScale) scaleStage.hidden = false;
  window.addEventListener("hashchange", revealHash);
});

const anatomyLinks = [...document.querySelectorAll(".anatomy-portrait a")];
function updateAnatomy() {
  anatomyLinks.forEach(link => {
    const detail = document.getElementById(link.hash.slice(1));
    if (detail.open) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
}
anatomyLinks.forEach(link => {
  const detail = document.getElementById(link.hash.slice(1));
  detail.addEventListener("toggle", updateAnatomy);
  link.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    detail.open = true;
    detail.querySelector("summary").focus();
  });
  if (location.hash === link.hash) detail.open = true;
});
updateAnatomy();

const menu = document.querySelector(".mobile-contents");
menu.addEventListener("click", event => {
  if (event.target.closest("a")) menu.open = false;
});
menu.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});

const progress = document.querySelector(".masthead progress");
const masthead = progress.closest(".masthead");
const chapterLinks = [...document.querySelectorAll(".masthead nav a")];
const chapterHeadings = [...new Set(chapterLinks.map(link => document.querySelector(link.hash)))];
const scenes = [...document.querySelectorAll("[data-scene]")].map(scene => ({
  scene,
  layer: scene.querySelector("[data-drift]"),
}));
const crowd = document.querySelector(".crowd-stage");
const steps = [...document.querySelectorAll("[data-crowd]")];
const clamp = value => Math.max(0, Math.min(1, value));
let frame = 0;
let lastStep = -1;
let currentChapter = "";

function updateScroll() {
  frame = 0;
  progress.value = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight));
  const active = chapterHeadings.findLast(heading => heading.getBoundingClientRect().top <= 130);
  const chapter = active?.id || "";
  if (chapter !== currentChapter) {
    currentChapter = chapter;
    masthead.dataset.chapter = chapter;
    chapterLinks.forEach(link => {
      if (link.hash === `#${chapter}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  if (reducedMotion.matches) return;
  for (const {scene, layer} of scenes) {
    const bounds = scene.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= innerHeight) continue;
    const pass = clamp((innerHeight - bounds.top) / (innerHeight + bounds.height));
    const travel = verticalTimeline.matches ? 24 : 62;
    layer.style.setProperty("--drift", `${(pass - .5) * travel}px`);
  }

  const first = steps[0].getBoundingClientRect();
  const last = steps.at(-1).getBoundingClientRect();
  if (last.bottom < 0 || first.top > innerHeight) return;
  const firstCenter = first.top + first.height / 2;
  const lastCenter = last.top + last.height / 2;
  const amount = clamp((innerHeight * .54 - firstCenter) / Math.max(1, lastCenter - firstCenter));
  crowd.style.setProperty("--crowd-zoom", 1 + 3.2 * (1 - amount) ** 2);
  const stepIndex = Math.round(amount * (steps.length - 1));
  if (stepIndex !== lastStep) {
    steps[lastStep]?.removeAttribute("data-active");
    steps[stepIndex].setAttribute("data-active", "");
    lastStep = stepIndex;
  }
}

function scheduleUpdate() {
  if (!frame) frame = requestAnimationFrame(updateScroll);
}

const photoReveals = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) continue;
    photoReveals.unobserve(target);
    if (reducedMotion.matches) continue;
    target.animate(
      [
        {clipPath: "inset(5% 0 7% 0)", opacity: .63, scale: "1.045"},
        {clipPath: "inset(0)", opacity: 1, scale: "1"},
      ],
      {duration: 720, easing: "cubic-bezier(.16, 1, .3, 1)"},
    );
  }
}, {threshold: .24});
document.querySelectorAll("[data-photo-reveal]").forEach(photo => photoReveals.observe(photo));

progress.hidden = false;
scheduleUpdate();
reducedMotion.addEventListener("change", scheduleUpdate);
window.addEventListener("scroll", scheduleUpdate, {passive: true});
window.addEventListener("resize", scheduleUpdate);
window.addEventListener("pageshow", scheduleUpdate);
