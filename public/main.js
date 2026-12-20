for (const opener of document.querySelectorAll("[data-open]")) {
  opener.onclick = () =>
    document.getElementById(opener.dataset.open).showModal();
}
for (const dialog of document.querySelectorAll("dialog")) {
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclick = (event) => {
    const box = dialog.getBoundingClientRect();
    if (
      event.target === dialog &&
      (event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom)
    )
      dialog.close();
  };
}
const videos = document.querySelectorAll("video");
for (const v of videos)
  v.onplay = () =>
    videos.forEach((other) => {
      if (other !== v) other.pause();
    });
for (const img of document.querySelectorAll(".online img")) {
  const hide = () => (img.hidden = true);
  img.onerror = hide;
  if (img.complete && !img.naturalWidth) hide();
}
for (const block of document.querySelectorAll(".online")) {
  const link = block.querySelector("a");
  const btn = document.createElement("button");
  btn.className = "trailer";
  const name = link.querySelector("strong").textContent;
  btn.setAttribute("aria-label", "Воспроизвести трейлер «" + name + "»");
  btn.append(link.querySelector("img"), link.querySelector("span"));
  link.prepend("Открыть на YouTube ");
  block.prepend(btn);
  btn.onclick = () => {
    videos.forEach((v) => v.pause());
    const frame = document.createElement("iframe");
    frame.src =
      "https://www.youtube-nocookie.com/embed/" +
      block.dataset.id +
      "?autoplay=1";
    frame.allow = "autoplay; fullscreen; picture-in-picture";
    frame.title = "Трейлер «" + name + "»";
    btn.replaceWith(frame);
    frame.focus();
  };
}

const zoom = document.querySelector("#zoom");
const full = new Image();
full.onclick = () => zoom.close();
for (const img of document.querySelectorAll(".story figure:not(.online) img")) {
  const button = document.createElement("button");
  button.className = "enlarge";
  button.setAttribute("aria-label", "Увеличить изображение. " + img.alt);
  img.before(button);
  button.append(img);
  button.onclick = () => {
    zoom.append(full);
    full.src = img.src;
    full.alt = img.alt;
    zoom.showModal();
  };
}

for (const v of videos) {
  const play = document.createElement("button");
  play.className = "start";
  play.setAttribute(
    "aria-label",
    "Воспроизвести. " + v.getAttribute("aria-label"),
  );
  v.after(play);
  v.controls = false;
  play.onclick = () => {
    v.controls = true;
    v.play().catch(() => {
      v.controls = true;
    });
    v.focus();
    play.hidden = true;
  };
  v.addEventListener("play", () => {
    play.hidden = true;
    v.controls = true;
  });
  v.addEventListener("ended", () => {
    play.hidden = false;
    v.controls = false;
  });
}
