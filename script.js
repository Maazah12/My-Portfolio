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
