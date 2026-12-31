const $ = (selector) => document.querySelector(selector);
const search = $("#search"),
  account = $("#owner"),
  access = $("#access");
const filters = [...document.querySelectorAll("[data-category]")];
const groups = [...document.querySelectorAll(".group")].map((group) => ({
  group,
  rows: [...group.querySelectorAll("tbody tr")].map((row) => ({
    row,
    text: row.textContent.toLowerCase(),
  })),
}));
let category = "";
function filter() {
  const query = search.value.trim().toLowerCase();
  let total = 0;
  for (const { group, rows } of groups) {
    let count = 0;
    for (const { row, text } of rows) {
      row.hidden = Boolean(
        (category && category !== group.dataset.group) ||
        (account.value && row.dataset.owner !== account.value) ||
        (access.value && row.dataset.access !== access.value) ||
        !text.includes(query),
      );
      if (!row.hidden) count++;
    }
    group.hidden = !count;
    group.querySelector("output").value = count;
    total += count;
  }
  for (const button of filters)
    button.setAttribute("aria-pressed", button.dataset.category === category);
  $("#results").value = total
    ? total +
      " of " +
      document.querySelectorAll("#library tbody tr").length +
      " entries"
    : "No matches. Try another term or clear filters.";
  $("#clear").hidden = !(category || query || account.value || access.value);
}
function reset(query = "") {
  search.value = query;
  category = account.value = access.value = "";
  filter();
}
$("#controls").hidden = false;
for (const button of filters)
  button.onclick = () => {
    category = button.dataset.category;
    filter();
  };
search.oninput = account.onchange = access.onchange = filter;
$("#clear").onclick = () => {
  reset();
  search.focus();
};
for (const link of document.querySelectorAll("[data-example]")) {
  link.onclick = () => reset(link.dataset.example);
}
filter();
const zoom = $("#zoom"),
  film = $("#film"),
  video = $("video");
$("#library").onclick = (event) => {
  const button = event.target.closest(".visual");
  if (!button) return;
  const row = button.closest("tr");
  const image = button.querySelector("img").cloneNode();
  image.loading = "eager";
  $("#art").replaceChildren(image);
  $("#caption").textContent = row.querySelector("strong").textContent;
  $("#zoom p").textContent = row.querySelector(".desc").firstChild.textContent;
  zoom.showModal();
};
$("#watch").onclick = () => {
  film.showModal();
  video.play().catch(() => {
    /* Native controls still allow manual playback. */
  });
};
film.onclose = () => video.pause();
for (const dialog of [zoom, film])
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const motion = document.querySelector("#motion");
const preference = matchMedia("(prefers-reduced-motion: reduce)");
let paused = preference.matches,
  visible = true,
  frame,
  last = 0,
  time = 0;
const tau = Math.PI * 2;
const { sin, cos } = Math;
// Trace a torus knot with a bundle of parallel, twisting filaments.
function draw(t) {
  ctx.clearRect(0, 0, 1100, 1100);
  ctx.save();
  ctx.translate(550, 550);
  ctx.rotate(-0.38 + 0.13 * sin(t));
  ctx.strokeStyle = "#b699ff33";
  ctx.setLineDash([3, 12]);
  for (const radius of [458, 515]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, tau);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "lighter";
  const hue = ctx.createLinearGradient(-410, -300, 390, 290);
  ["#3affd7", "#429aff", "#8561ff", "#fc5db9", "#ffb66b"].forEach((color, i) =>
    hue.addColorStop(i / 4, color),
  );
  ctx.fillStyle = hue;
  for (let j = 0; j < 76; j++) {
    const phase = (j * tau) / 76;
    ctx.globalAlpha = 0.38 + 0.25 * cos(phase + t);
    ctx.beginPath();
    for (let i = 0; i < 440; i++) {
      const a = ((i + t * 6) * tau) / 440;
      const v = 3 * a + 0.45 * sin(t * 0.7);
      const r = 297 + 111 * cos(v) + 75 * cos(phase + v);
      const x = r * cos(2 * a);
      const y = r * sin(2 * a) * 0.8 + 104 * sin(v) + 65 * sin(phase + v);
      const size = 2.3 + 1.4 * cos(v + phase);
      ctx.rect(x, y, size, size);
    }
    ctx.fill();
  }
  ctx.restore();
}
function animate(now) {
  if (now - last >= 33) {
    time += Math.min(now - last, 50) / 1600;
    draw(time);
    last = now;
  }
  frame = requestAnimationFrame(animate);
}
function sync() {
  cancelAnimationFrame(frame);
  document.body.classList.toggle("paused", paused);
  motion.textContent = paused ? "▷" : "Ⅱ";
  motion.setAttribute(
    "aria-label",
    paused ? "Play animation" : "Pause animation",
  );
  if (!paused && visible && !document.hidden)
    frame = requestAnimationFrame(animate);
}
motion.onclick = () => {
  paused = !paused;
  sync();
};
preference.onchange = () => {
  paused = preference.matches;
  sync();
};
document.addEventListener("visibilitychange", sync);
draw(0);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  sync();
}).observe(canvas);
sync();
