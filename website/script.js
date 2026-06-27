const canvas = document.getElementById("neural-canvas");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
let particles = [];
const pointer = { x: -9999, y: -9999 };

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.min(120, Math.max(54, Math.floor((width * height) / 15000)));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.42,
    vy: (Math.random() - 0.5) * 0.42,
    r: Math.random() * 1.6 + 0.6,
  }));
}

function drawParticles() {
  ctx.clearRect(0, 0, width, height);

  for (const particle of particles) {
    particle.x += particle.vx;
    particle.y += particle.vy;

    if (particle.x < 0 || particle.x > width) particle.vx *= -1;
    if (particle.y < 0 || particle.y > height) particle.vy *= -1;

    const pointerDistance = Math.hypot(pointer.x - particle.x, pointer.y - particle.y);
    if (pointerDistance < 130) {
      particle.x += (particle.x - pointer.x) * 0.004;
      particle.y += (particle.y - pointer.y) * 0.004;
    }

    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(158, 219, 255, 0.76)";
    ctx.fill();
  }

  for (let i = 0; i < particles.length; i += 1) {
    for (let j = i + 1; j < particles.length; j += 1) {
      const a = particles[i];
      const b = particles[j];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);

      if (distance < 135) {
        const alpha = (1 - distance / 135) * 0.2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(96, 189, 255, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(drawParticles);
}

const chatStream = document.getElementById("chat-stream");
const messages = [
  { type: "user", text: "Turn on my room light." },
  { type: "ai", text: "Sure. Turning on your room light." },
  { type: "device", text: "ESP32: Light turns on." },
  { type: "user", text: "What is my favorite team?" },
  { type: "ai", text: "Your favorite team is Argentina." },
  { type: "user", text: "Voice Note" },
  { type: "ai", text: "Voice reply generated." },
];

function playChatDemo() {
  if (!chatStream) return;
  chatStream.innerHTML = "";

  messages.forEach((message, index) => {
    window.setTimeout(() => {
      const bubble = document.createElement("div");
      bubble.className = `message ${message.type}`;
      bubble.textContent = message.text;
      chatStream.appendChild(bubble);
      chatStream.scrollTop = chatStream.scrollHeight;
    }, index * 880);
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const demoObserver = new IntersectionObserver(
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      playChatDemo();
    }
  },
  { threshold: 0.42 }
);

const demoSection = document.getElementById("demo");
if (demoSection) demoObserver.observe(demoSection);

window.addEventListener("resize", resizeCanvas);
window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
});
window.addEventListener("pointerleave", () => {
  pointer.x = -9999;
  pointer.y = -9999;
});

resizeCanvas();
drawParticles();
playChatDemo();
