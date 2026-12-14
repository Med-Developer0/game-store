
const $ = id => document.getElementById(id);
let category = "All";
const games = window.GAMES;
const dialog = $("details");

function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}

function render() {
  const q = $("search").value.toLowerCase().trim();

  const matches = games.filter(g =>
    (category === "All" || g.category === category) &&
    [g.name, g.category, g.description]
      .join(" ").toLowerCase().includes(q)
  );

  $("catalog").replaceChildren();
  $("upcoming").replaceChildren();
  $("empty").hidden = matches.length > 0;

  for (const g of matches) {
    const card = el("article", null, "game");
    const art = el("div", g.symbol, "art " + g.art);

    art.setAttribute("aria-hidden", "true");

    if (g.video) {
      const v = el("video");
      v.dataset.preview = g.video;
      v.poster = g.image;
      v.muted = true;
      v.defaultMuted = true;
      v.loop = true;
      v.playsInline = true;
      v.preload = "none";
      art.replaceChildren(v);
    } else if (g.image) {
      const img = el("img");
      img.src = g.image;
      img.alt = "";
      img.loading = "lazy";
      art.replaceChildren(img);
    }

    const body = el("div", null, "content");

    body.append(
      el("small", g.category, "muted"),
      el("h3", g.name),
      el("p", g.description)
    );

    const b = el("button", "View game →");
    b.onclick = () => show(g, true);
    body.append(b);

    const info = el("a", "Game page");
    info.href = g.id + ".html";
    body.append(info);

    if (!g.links.length) {
      body.append(el("p", "Coming soon", "soon"));
    }

    // Show both platform buttons for Coil Rush only.
    const visibleLinks = g.id === "coil-rush"
      ? g.links
      : g.links.slice(0, 1);

    for (const link of visibleLinks) {
      const play = el(
        "a",
        "Play now on " + link.platform,
        "cta direct"
      );

      play.href = link.url;
      play.target = "_blank";
      play.rel = "noopener noreferrer";
      body.append(play);
    }

    card.append(art, body);
    $(g.links.length ? "catalog" : "upcoming").append(card);
  }
}

function show(g, update) {
  const c = $("detailContent");

  c.replaceChildren(
    el("h2", g.name),
    el("p", g.description)
  );

  if (g.video) {
    const v = el("video", null, "game-preview");
    v.src = g.video;
    v.poster = g.image;
    v.controls = true;
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    v.autoplay = true;
    v.preload = "none";
    v.playsInline = true;
    c.append(v);
  }

  const links = el("div", null, "links");

  for (const l of g.links) {
    try {
      const u = new URL(l.url);
      if (u.protocol !== "https:") continue;

      const a = el("a", "Play on " + l.platform, "cta");
      a.href = u.href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      links.append(a);
    } catch {}
  }

  if (!links.children.length) {
    c.append(
      el("p", "Official play links coming soon.", "muted")
    );
  } else {
    c.append(links);
  }

  if (!dialog.open) dialog.showModal();

  if (update) {
    history.replaceState(null, "", "#game=" + g.id);
  }
}

function filters() {
  $("filters").replaceChildren();

  for (const k of ["All", ...new Set(games.map(g => g.category))]) {
    const b = el("button", k);
    b.setAttribute("aria-pressed", String(k === category));

    b.onclick = () => {
      category = k;
      filters();
      render();
    };

    $("filters").append(b);
  }
}

$("search").oninput = render;
$("close").onclick = () => dialog.close();

dialog.addEventListener("close", () => {
  dialog.querySelectorAll("video").forEach(v => v.pause());

  if (location.hash.startsWith("#game=")) {
    history.replaceState(null, "", "#games");
  }
});

$("theme").onclick = () => {
  document.body.classList.toggle("light");

  try {
    localStorage.setItem(
      "med-theme",
      document.body.classList.contains("light") ? "light" : "dark"
    );
  } catch {}
};

try {
  if (localStorage.getItem("med-theme") === "light") {
    document.body.classList.add("light");
  }
} catch {}

$("year").textContent = new Date().getFullYear();

filters();
render();

function route() {
  const g = games.find(g => location.hash === "#game=" + g.id);
  if (g) show(g, false);
}

window.addEventListener("hashchange", route);
route();
