/* =========================================================
   EMDADUL DYNAMICS — Full-Page Rising Underwater Micro-Bubbles
   Lightweight HiDPI ambient canvas (pointer-events: none)
   ========================================================= */

(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.className = "underwater-canvas";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let w = window.innerWidth;
  let h = window.innerHeight;
  const BUBBLE_COUNT = 38;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function makeBubble(randomY = false) {
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h + 12 + Math.random() * 60,
      r: 1.5 + Math.random() * 4.8,
      vy: 0.25 + Math.random() * 0.65,
      swayAmp: 0.35 + Math.random() * 0.85,
      swayFreq: 0.6 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.14 + Math.random() * 0.26
    };
  }

  const bubbles = Array.from({ length: BUBBLE_COUNT }, () => makeBubble(true));

  function tick(now) {
    const t = now * 0.001;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < bubbles.length; i++) {
      const b = bubbles[i];
      b.y -= b.vy;
      b.x += Math.sin(t * b.swayFreq + b.phase) * b.swayAmp * 0.55;

      if (b.y < -18) {
        bubbles[i] = makeBubble(false);
        continue;
      }

      // Soft translucent ring
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(14, 116, 144, ${b.alpha.toFixed(3)})`;
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // Tiny specular highlight dot inside bubble
      ctx.beginPath();
      ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, Math.max(0.6, b.r * 0.22), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${(b.alpha * 1.9).toFixed(3)})`;
      ctx.fill();
    }

    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(tick);
})();
