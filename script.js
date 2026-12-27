const $ = (id) => document.getElementById(id);
const root = document.documentElement;

// theme (remembers choice)
try {
  if (localStorage.getItem("theme") === "light") root.classList.add("light");
} catch (e) {}
$("theme").onclick = () => {
  const light = root.classList.toggle("light");
  try {
    localStorage.setItem("theme", light ? "light" : "dark");
  } catch (e) {}
};

// mobile menu
const setMenu = (open) => {
  $("nav").classList.toggle("open", open);
  $("menu").setAttribute("aria-expanded", open);
};
$("menu").onclick = () => setMenu(!$("nav").classList.contains("open"));
$("nav").onclick = () => setMenu(false);

// scroll animation
if ("IntersectionObserver" in window) {
  root.classList.add("js");
  const seen = new IntersectionObserver((list) =>
    list.forEach((x) => {
      if (x.isIntersecting) {
        x.target.classList.add("show");
        seen.unobserve(x.target);
      }
    }),
  );
  document.querySelectorAll(".reveal").forEach((el) => seen.observe(el));
}

$("year").textContent = new Date().getFullYear();

// contact form -> email via FormSubmit
$("form").onsubmit = async (e) => {
  e.preventDefault();
  const form = e.target,
    button = form.querySelector("button");
  const data = Object.fromEntries(new FormData(form));
  if (data._honey) return;
  button.disabled = true;
  $("status").textContent = "Sending…";
  try {
    const res = await fetch("https://formsubmit.co/ajax/amaaz5315@gmail.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        ...data,
        _subject: "New message from your portfolio",
      }),
    });
    const out = await res.json();
    if (!res.ok || String(out.success) !== "true") throw new Error();
    form.reset();
    $("status").textContent = "Thank you! Your message has been sent.";
  } catch (err) {
    $("status").textContent =
      "Message not sent. Please use WhatsApp or email instead.";
  }
  button.disabled = false;
};

// tab icon
document.head.insertAdjacentHTML(
  "beforeend",
  `<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%230066cc'/><text x='16' y='22' font-size='16' font-family='Arial' fill='white' text-anchor='middle'>MK</text></svg>">`,
);

// highlight current section in menu + back to top button
const top_ = document.createElement("a");
top_.href = "#home";
top_.className = "to-top";
top_.textContent = "↑";
top_.setAttribute("aria-label", "Back to top");
document.body.append(top_);
const onScroll = () => {
  let current = "home";
  document.querySelectorAll("main section[id]").forEach((s) => {
    if (s.getBoundingClientRect().top < 140) current = s.id;
  });
  if (innerHeight + scrollY >= document.body.scrollHeight - 4)
    current = "contact";
  document
    .querySelectorAll("#nav a")
    .forEach((a) => a.classList.toggle("active", a.hash === "#" + current));
  top_.classList.toggle("show", scrollY > 500);
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Escape closes mobile menu
addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});

// projects swipe slider: full photo cards, front card swipes left
const row = document.querySelector(".projects");
if (row) {
  const cards = [...row.children],
    n = cards.length,
    half = Math.floor(n / 2);
  let active = half,
    locked = false,
    paused = false,
    startX = null,
    dragged = false;
  const draw = () => {
    const width = cards[0].offsetWidth;
    const gap = Math.max(
      20,
      Math.min(250, (row.clientWidth - width * 0.7) / 2 / (half || 1)),
    );
    cards.forEach((card, i) => {
      const d = ((i - active + half + n) % n) - half,
        k = Math.abs(d);
      card.style.setProperty("--x", d * gap + "px");
      card.style.setProperty("--s", 1 - k * 0.12);
      card.style.zIndex = 10 - k;
      card.style.opacity = k === 0 ? 1 : k === 1 ? 0.6 : 0.3;
      card.classList.toggle("front", k === 0);
    });
  };
  const show = (i) => {
    const next = (i + n) % n;
    if (locked || next === active) return;
    locked = true;
    const old = cards[active];
    const left = (next - active + n) % n <= half;
    old.classList.add(left ? "swipe-left" : "swipe-right");
    setTimeout(() => {
      old.classList.remove("swipe-left", "swipe-right");
      active = next;
      draw();
    }, 320);
    setTimeout(() => (locked = false), 900);
  };
  cards.forEach((card, i) => {
    card.addEventListener("mouseenter", () => {
      if (i !== active) show(i);
    });
    card.addEventListener("focusin", () => show(i));
    card.addEventListener("click", (e) => {
      if (dragged || i !== active) {
        e.preventDefault();
        if (!dragged) show(i);
      }
    });
  });
  row.addEventListener("pointerdown", (e) => {
    startX = e.clientX;
    dragged = false;
  });
  addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const move = e.clientX - startX;
    startX = null;
    if (Math.abs(move) > 50) {
      dragged = true;
      show(active + (move < 0 ? 1 : -1));
    }
  });
  addEventListener("pointercancel", () => (startX = null));
  const controls = document.createElement("div");
  controls.className = "slide-controls";
  controls.innerHTML =
    '<button class="icon" aria-label="Previous project">←</button><button class="icon" aria-label="Next project">→</button>';
  row.after(controls);
  controls.children[0].onclick = () => show(active - 1);
  controls.children[1].onclick = () => show(active + 1);
  const box = row.parentElement;
  box.addEventListener("mouseenter", () => (paused = true));
  box.addEventListener("mouseleave", () => (paused = false));
  box.addEventListener("focusin", () => (paused = true));
  box.addEventListener("focusout", () => (paused = false));
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => {
      const r = row.getBoundingClientRect();
      if (!paused && !document.hidden && r.top < innerHeight && r.bottom > 0)
        show(active + 1);
    }, 3500);
  }
  addEventListener("resize", draw);
  draw();
}

// Cisco badge: themed card instead of the white Credly frame
const badge = document.querySelector("#badges .badge");
if (badge) {
  badge.innerHTML =
    '<img src="badge.png" alt="C++ Essentials 1 badge"><div><h3>C++ Essentials 1</h3><dl><div><dt>Issued by</dt><dd>Cisco Networking Academy</dd></div><div><dt>Developed with</dt><dd>OpenEDG C++ Institute</dd></div><div><dt>Studied through</dt><dd>Virtual University of Pakistan</dd></div><div><dt>Level</dt><dd>Beginner</dd></div><div><dt>Topics</dt><dd>Compilation, variables, data types, operators, flow control</dd></div></dl><a class="btn small" target="_blank" rel="noopener" href="https://www.credly.com/badges/8992bc1e-1fca-4167-8123-8567c3c93b9a">Verify on Credly</a></div>';
  const pic = badge.querySelector("img");
  pic.onerror = () => pic.remove();
}

// background: moving dots joined by lines
(() => {
  const c = document.createElement("canvas"),
    x = c.getContext("2d");
  c.id = "net";
  c.setAttribute("aria-hidden", "true");
  document.body.prepend(c);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let dots = [],
    mouse = null;
  const size = () => {
    c.width = innerWidth;
    c.height = innerHeight;
    const n = Math.min(90, Math.floor((innerWidth * innerHeight) / 16000));
    dots = Array.from({ length: n }, () => ({
      x: Math.random() * c.width,
      y: Math.random() * c.height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
    }));
  };
  const line = (a, b, max) => {
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d > max) return;
    x.globalAlpha = (1 - d / max) * 0.5;
    x.beginPath();
    x.moveTo(a.x, a.y);
    x.lineTo(b.x, b.y);
    x.stroke();
  };
  const frame = () => {
    x.clearRect(0, 0, c.width, c.height);
    x.strokeStyle = x.fillStyle = root.classList.contains("light")
      ? "#0066cc"
      : "#38e8ff";
    dots.forEach((p, i) => {
      if (!still) {
        p.x += p.vx;
        p.y += p.vy;
      }
      if (p.x < 0 || p.x > c.width) p.vx *= -1;
      if (p.y < 0 || p.y > c.height) p.vy *= -1;
      x.globalAlpha = 0.7;
      x.beginPath();
      x.arc(p.x, p.y, 1.8, 0, 7);
      x.fill();
      for (let j = i + 1; j < dots.length; j++) line(p, dots[j], 130);
      if (mouse) line(p, mouse, 180);
    });
    if (!still) requestAnimationFrame(frame);
  };
  addEventListener("resize", () => {
    size();
    if (still) frame();
  });
  addEventListener(
    "mousemove",
    (e) => (mouse = { x: e.clientX, y: e.clientY }),
  );
  document.addEventListener("mouseleave", () => (mouse = null));
  size();
  frame();
})();

// second Cisco badge
if (badge) {
  const second = document.createElement("div");
  second.className = "badge";
  second.style.marginTop = "24px";
  second.innerHTML =
    '<img src="badge_2.png" alt="C++ Essentials 2 badge"><div><h3>C++ Essentials 2</h3><dl><div><dt>Issued by</dt><dd>Cisco Networking Academy</dd></div><div><dt>Study mode</dt><dd>Self-paced</dd></div><div><dt>Level</dt><dd>Intermediate</dd></div><div><dt>Topics</dt><dd>Object-oriented programming, classes, inheritance, exceptions</dd></div></dl></div>';
  badge.after(second);
  const intro = document.querySelector("#badges .lead");
  if (intro) intro.textContent = "C++ Essentials 1 and 2, verified digital badges.";
}

// use the Essentials 2 link already in index.html, then remove the duplicate section
if (badge) {
  const first = "8992bc1e-1fca-4167-8123-8567c3c93b9a";
  const found = document.body.innerHTML.matchAll(
    /(?:data-share-badge-id="|credly\.com\/(?:embedded_badge|badges)\/)([0-9a-f-]{36})/g,
  );
  const id = [...found].map((m) => m[1]).find((v) => v !== first);
  const card = badge.nextElementSibling;
  if (id && card) {
    card
      .querySelector("dl")
      .insertAdjacentHTML(
        "afterend",
        `<a class="btn small" target="_blank" rel="noopener" href="https://www.credly.com/badges/${id}">Verify on Credly</a>`,
      );
    const main = badge.closest("section");
    document.querySelectorAll("main section").forEach((s) => {
      const title = s.querySelector("h2");
      if (s !== main && title && title.textContent.includes("Cisco")) s.remove();
    });
  }
}
