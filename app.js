const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const spacingEl = document.getElementById("spacing");
const centerEl = document.getElementById("center");
const itersEl = document.getElementById("iters");
const countEl = document.getElementById("count");
const errorEl = document.getElementById("error");

let nodes = [];
let running = true;
let dragging = null;

function addNode() {
  nodes.push({
    id: crypto.randomUUID().slice(0, 6),
    x: 80 + Math.random() * (canvas.width - 160),
    y: 80 + Math.random() * (canvas.height - 160),
    vx: 0,
    vy: 0,
    r: 20 + Math.random() * 12,
    color: `hsl(${Math.random() * 360} 70% 62%)`
  });
  countEl.textContent = String(nodes.length);
}

function relax() {
  const desired = Number(spacingEl.value);
  const centerPull = Number(centerEl.value) / 1000;
  let err = 0;

  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i];
      const b = nodes[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 0.0001;
      const diff = desired - d;

      const force = diff * 0.004;
      const fx = (dx / d) * force;
      const fy = (dy / d) * force;

      a.vx -= fx;
      a.vy -= fy;
      b.vx += fx;
      b.vy += fy;

      err += Math.abs(diff);
    }
  }

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  nodes.forEach((n) => {
    n.vx += (cx - n.x) * centerPull;
    n.vy += (cy - n.y) * centerPull;

    n.vx *= 0.92;
    n.vy *= 0.92;

    if (dragging && dragging.id === n.id) {
      n.vx = 0;
      n.vy = 0;
      return;
    }

    n.x += n.vx;
    n.y += n.vy;

    n.x = Math.max(n.r, Math.min(canvas.width - n.r, n.x));
    n.y = Math.max(n.r, Math.min(canvas.height - n.r, n.y));
  });

  errorEl.textContent = err.toFixed(1);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#101918";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i];
      const b = nodes[j];
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      const alpha = Math.max(0.06, Math.min(0.5, 180 / Math.max(d, 1) * 0.08));
      ctx.strokeStyle = `rgba(170,220,210,${alpha})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  }

  nodes.forEach((n) => {
    ctx.beginPath();
    ctx.fillStyle = n.color;
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0c1514";
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    ctx.fillText(n.id, n.x, n.y + 4);
  });
}

function loop() {
  if (running) {
    for (let i = 0; i < Number(itersEl.value); i += 1) relax();
  }
  draw();
  requestAnimationFrame(loop);
}

function pick(x, y) {
  return nodes.findLast((n) => Math.hypot(n.x - x, n.y - y) <= n.r);
}

canvas.addEventListener("pointerdown", (e) => {
  const r = canvas.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * canvas.width;
  const y = ((e.clientY - r.top) / r.height) * canvas.height;
  dragging = pick(x, y);
});
canvas.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const r = canvas.getBoundingClientRect();
  dragging.x = ((e.clientX - r.left) / r.width) * canvas.width;
  dragging.y = ((e.clientY - r.top) / r.height) * canvas.height;
});
canvas.addEventListener("pointerup", () => (dragging = null));
canvas.addEventListener("pointerleave", () => (dragging = null));

document.getElementById("add").addEventListener("click", addNode);
document.getElementById("shuffle").addEventListener("click", () => {
  nodes.forEach((n) => {
    n.x = 80 + Math.random() * (canvas.width - 160);
    n.y = 80 + Math.random() * (canvas.height - 160);
    n.vx = 0;
    n.vy = 0;
  });
});
document.getElementById("toggle").addEventListener("click", (e) => {
  running = !running;
  e.target.textContent = running ? "Pause" : "Resume";
});

for (let i = 0; i < 9; i += 1) addNode();
loop();
