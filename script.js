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
    card.addEventListener("focusin", () => raise(card));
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

// background: 3D particle wave
(() => {
  const c = document.createElement("canvas"),
    x = c.getContext("2d");
  c.id = "net";
  c.setAttribute("aria-hidden", "true");
  document.body.prepend(c);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let mouse = 0, t = 0;
  const frame = () => {
    const w = c.width, h = c.height;
    const light = root.classList.contains("light");
    x.clearRect(0, 0, w, h);
    const cols = w < 700 ? 34 : 64, rows = 26;
    x.fillStyle = x.strokeStyle = light ? "#0066cc" : "#38e8ff";
    for (let r = rows - 1; r >= 0; r--) {
      const depth = 1 + r * 0.14,
        fade = 1 - r / rows;
      x.beginPath();
      const pts = [];
      for (let i = 0; i < cols; i++) {
        const px = w / 2 + ((i / (cols - 1) - 0.5) * w * 2.4 + mouse * 60) / depth;
        const wave = Math.sin(i * 0.28 + t) * 34 + Math.cos(r * 0.45 + t * 0.8) * 26;
        const py = h * 0.42 + (h * 0.62 - wave) / depth;
        pts.push([px, py]);
        i ? x.lineTo(px, py) : x.moveTo(px, py);
      }
      x.globalAlpha = fade * 0.18;
      x.stroke();
      x.globalAlpha = fade * 0.75;
      pts.forEach(([px, py]) => x.fillRect(px - 1.5 * fade, py - 1.5 * fade, 1 + 3 * fade, 1 + 3 * fade));
    }
    if (!still) {
      t += 0.018;
      requestAnimationFrame(frame);
    }
  };
  const size = () => {
    c.width = innerWidth;
    c.height = innerHeight;
    if (still) frame();
  };
  addEventListener("resize", size);
  addEventListener("mousemove", (e) => (mouse = e.clientX / innerWidth - 0.5));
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
