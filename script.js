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
  `<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%239e4e09'/><text x='16' y='22' font-size='16' font-family='Arial' fill='white' text-anchor='middle'>MK</text></svg>">`,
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

// projects: one row, the touched card stays raised
const row = document.querySelector(".shelf");
if (row) {
  const cards = [...row.children];
  let picked = false;
  const step = () => cards[0].offsetWidth + 22;
  const move = (dir) => {
    const end = row.scrollLeft + row.clientWidth >= row.scrollWidth - 10;
    if (dir > 0 && end) row.scrollTo({ left: 0, behavior: "smooth" });
    else row.scrollBy({ left: dir * step(), behavior: "smooth" });
  };
  const raise = (card) => {
    picked = true;
    cards.forEach((c) => c.classList.toggle("up", c === card));
  };
  cards.forEach((card) => {
    card.addEventListener("pointerenter", () => raise(card));
    card.addEventListener("focusin", (e) => {
      if (e.target.matches(":focus-visible")) raise(card); // keyboard only
    });
    const lower = () => {
      card.classList.remove("up");
      picked = false;
    };
    // mouse moves away (or finger lifts elsewhere): card goes back down
    card.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "mouse") lower();
    });
    card.addEventListener("focusout", (e) => {
      if (!card.contains(e.relatedTarget)) lower();
    });
    document.addEventListener("pointerdown", (e) => {
      if (!card.contains(e.target) && card.classList.contains("up")) lower();
    });
  });
  const controls = document.createElement("div");
  controls.className = "slide-controls";
  controls.innerHTML =
    '<button class="icon" aria-label="Previous project">←</button><button class="icon" aria-label="Next project">→</button>';
  row.after(controls);
  controls.children[0].onclick = () => move(-1);
  controls.children[1].onclick = () => move(1);
  // moves on its own until a card is touched
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setInterval(() => {
      const r = row.getBoundingClientRect();
      if (!picked && !document.hidden && r.top < innerHeight && r.bottom > 0)
        move(1);
    }, 3500);
  }
}

// Cisco badge: themed card instead of the white Credly frame
const badge = document.querySelector("#badges .badge");
if (badge) {
  badge.innerHTML =
    '<img src="images/badge.png" alt="C++ Essentials 1 badge"><div><h3>C++ Essentials 1</h3><dl><div><dt>Issued by</dt><dd>Cisco Networking Academy</dd></div><div><dt>Developed with</dt><dd>OpenEDG C++ Institute</dd></div><div><dt>Studied through</dt><dd>Virtual University of Pakistan</dd></div><div><dt>Level</dt><dd>Beginner</dd></div><div><dt>Topics</dt><dd>Compilation, variables, data types, operators, flow control</dd></div></dl><a class="btn small" target="_blank" rel="noopener" href="https://www.credly.com/badges/8992bc1e-1fca-4167-8123-8567c3c93b9a">Verify on Credly</a></div>';
  const pic = badge.querySelector("img");
  pic.onerror = () => pic.remove();
}

// background: sunset in dark mode, sunrise morning in light mode
(() => {
  const c = document.createElement("canvas"), x = c.getContext("2d");
  c.id = "net";
  c.setAttribute("aria-hidden", "true");
  document.body.prepend(c);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let t = 0;
  const grad = (y0, y1, stops) => {
    const g = x.createLinearGradient(0, y0, 0, y1);
    stops.forEach((col, i) => g.addColorStop(i / (stops.length - 1), col));
    return g;
  };
  const frame = () => {
    const w = c.width, h = c.height, light = root.classList.contains("light");
    const sea = h * 0.72, sx = w * (light ? 0.22 : 0.5);
    const R = Math.min(w, h) * 0.17;
    const sy = sea - R * ((light ? 1.8 : 0.45) + 0.2 * Math.sin(t * 0.12));
    // sky
    x.fillStyle = grad(0, sea, light ? ["#8fcdf2", "#c4e6fa", "#ffe9cf", "#ffd49a"] : ["#0d0604", "#1f0f05", "#59300a", "#9e4e09", "#e87309"]);
    x.fillRect(0, 0, w, sea);
    // sun and its glow
    const glow = x.createRadialGradient(sx, sy, R * 0.6, sx, sy, R * 3.5);
    glow.addColorStop(0, light ? "#fff3a6cc" : "#fcbd5c99");
    glow.addColorStop(1, light ? "#fff3a600" : "#e8730900");
    x.fillStyle = glow;
    x.fillRect(0, 0, w, sea);
    x.fillStyle = grad(sy - R, sy + R, light ? ["#fffef0", "#fff0a0", "#ffd24d"] : ["#fff0c9", "#fcbd5c", "#e87309"]);
    x.beginPath();
    x.arc(sx, sy, R, 0, 7);
    x.fill();
    // drifting clouds
    x.fillStyle = light ? "#ffffffdd" : "#1f0f0566";
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 0.23 * w + t * (8 + i * 2)) % (w + 500)) - 250;
      x.beginPath();
      x.ellipse(cx, h * (0.2 + (i % 3) * 0.13), 130 + i * 14, 7 + (i % 3) * 3, 0, 0, 7);
      x.fill();
    }
    // two mountain ranges
    [[0.13, light ? "#8fb8c9" : "#4a2408", 0], [0.08, light ? "#5f9a86" : "#241105", 2]].forEach(([tall, col, seed]) => {
      x.fillStyle = col;
      x.beginPath();
      x.moveTo(0, sea);
      for (let px = 0; px <= w + 12; px += 12) {
        const a = px / w;
        const side = 0.25 + Math.abs(a - sx / w) * 1.8; // lower in front of the sun
        const n = Math.abs(Math.sin(a * 9 + seed) * 0.7 + Math.sin(a * 23 + seed) * 0.3);
        x.lineTo(px, sea - n * h * tall * side);
      }
      x.lineTo(w, sea);
      x.fill();
    });
    // sea
    x.fillStyle = grad(sea, h, light ? ["#8cc9e6", "#c9e8f5", "#eef8fb"] : ["#9e4e09", "#2a1204", "#0d0604"]);
    x.fillRect(0, sea, w, h - sea);
    // shimmering reflection and waves
    for (let i = 0; i < 26; i++) {
      const p = i / 26, y = sea + 3 + p * p * (h - sea);
      const len = R * (1.6 - p) * (0.7 + 0.3 * Math.sin(t * 2 + i * 1.7));
      x.fillStyle = light ? "#ffffffcc" : "#fcbd5c99";
      x.fillRect(sx - len / 2 + Math.sin(t + i) * 12, y, len, 1.5 + p * 2);
      x.fillStyle = light ? "#2f7fa855" : "#e8730940";
      for (let k = 0; k < 4; k++) {
        const wx = ((k * 0.29 + i * 0.137) * w + Math.sin(t * 0.6 + i + k) * 30) % w;
        x.fillRect(wx, y + 4, 30 + p * 60, 1);
      }
    }
    // birds
    x.strokeStyle = light ? "#2b4a5c" : "#0d0604";
    x.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const bx = ((t * 28 + i * 34) % (w + 300)) - 150;
      const by = h * 0.3 + Math.abs(i - 2) * 16 + Math.sin(t + i) * 5;
      const flap = Math.sin(t * 7 + i) * 6;
      x.beginPath();
      x.moveTo(bx - 10, by - flap);
      x.quadraticCurveTo(bx - 4, by - 4, bx, by);
      x.quadraticCurveTo(bx + 4, by - 4, bx + 10, by - flap);
      x.stroke();
    }
    // soft veil so text stays readable
    x.fillStyle = light ? "#ffffff40" : "#0d060455";
    x.fillRect(0, 0, w, h);
    if (!still) {
      t += 0.012;
      requestAnimationFrame(frame);
    }
  };
  const size = () => {
    c.width = innerWidth;
    c.height = innerHeight;
    if (still) frame();
  };
  addEventListener("resize", size);
  new MutationObserver(() => still && frame()).observe(root, { attributeFilter: ["class"] });
  size();
  if (!still) frame();
})();

// second Cisco badge
if (badge) {
  const second = document.createElement("div");
  second.className = "badge";
  second.style.marginTop = "24px";
  second.innerHTML =
    '<img src="images/badge_2.png" alt="C++ Essentials 2 badge"><div><h3>C++ Essentials 2</h3><dl><div><dt>Issued by</dt><dd>Cisco Networking Academy</dd></div><div><dt>Study mode</dt><dd>Self-paced</dd></div><div><dt>Level</dt><dd>Intermediate</dd></div><div><dt>Topics</dt><dd>Object-oriented programming, classes, inheritance, exceptions</dd></div></dl></div>';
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

// VIP cards: 3D tilt with a light that follows the pointer
if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
  const pick = ".card, .highlights > div, #badges .badge, .scard";
  document.addEventListener("pointermove", (e) => {
    const el = e.target.closest(pick);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", px * 100 + "%");
    el.style.setProperty("--my", py * 100 + "%");
    el.style.setProperty("--rx", (0.5 - py) * 8 + "deg");
    el.style.setProperty("--ry", (px - 0.5) * 8 + "deg");
  });
  document.addEventListener("pointerout", (e) => {
    const el = e.target.closest(pick);
    if (el && !el.contains(e.relatedTarget)) {
      el.style.removeProperty("--rx");
      el.style.removeProperty("--ry");
    }
  });
}
