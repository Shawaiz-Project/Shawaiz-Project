const $ = (selector) => document.querySelector(selector);
const cards = [...document.querySelectorAll(".card")];
const search = $("input[type=search]");
let category = "All",
  limit = 9;
function update() {
  const query = search.value.trim().toLowerCase();
  const matches = cards.filter(
    (card) =>
      (category === "All" ||
        category === card.dataset.type ||
        category === card.dataset.access) &&
      card.textContent.toLowerCase().includes(query),
  );
  const showing = new Set(matches.slice(0, limit));
  for (const card of cards) card.hidden = !showing.has(card);
  for (const button of $("#filters").children)
    button.setAttribute("aria-pressed", button.textContent === category);
  $("#results").textContent = matches.length
    ? "Showing " + showing.size + " of " + matches.length + " projects"
    : "No matching projects. Try another search.";
  $("#more").hidden = matches.length <= limit;
  $("#reset").hidden = !query && category === "All";
}
function select(value) {
  category = value;
  limit = 9;
  update();
}
$("#controls").hidden = false;
$("#filters").onclick = (e) => {
  if (e.target.matches("button")) select(e.target.textContent);
};
search.oninput = () => select(category);
$("#more").onclick = () => {
  const first = cards.filter((c) => !c.hidden).length;
  limit += 9;
  update();
  cards
    .filter((c) => !c.hidden)
    [first]?.querySelector("button")
    .focus({ preventScroll: true });
};
$("#reset").onclick = () => {
  search.value = "";
  select("All");
  search.focus();
};
update();
const preview = $("dialog");
$(".grid").onclick = (e) => {
  const visual = e.target.closest(".visual");
  if (!visual) return;
  const card = visual.closest("article");
  $("#art").replaceChildren(visual.firstElementChild.cloneNode(true));
  $("#caption").textContent = card
    .querySelector("h3")
    .textContent.replace(" ↗", "");
  preview.querySelector("p").textContent = card.querySelector("p").textContent;
  preview.showModal();
};
preview.onclick = (e) => {
  if (e.target === preview) preview.close();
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
