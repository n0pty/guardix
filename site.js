
const BOT_ID = "1576593241011265546";
const DASHBOARD = "http://51.68.234.157:20213/";
const INVITE = `https://discord.com/oauth2/authorize?client_id=${BOT_ID}&permissions=8&scope=bot%20applications.commands`;
for (const id of ["invite", "invite2", "invite3"]) { const a = document.getElementById(id); if (a) Object.assign(a, { href: INVITE, target: "_blank", rel: "noopener" }); }
for (const id of ["dash", "dash2"]) { const a = document.getElementById(id); if (a) Object.assign(a, { href: DASHBOARD, target: "_blank", rel: "noopener" }); }
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// serveurs + avis : stats.json est une copie des infos publiques du bot
const STATS = (async () => {
  for (const u of ["https://raw.githubusercontent.com/n0pty/guardix/main/stats.json", "stats.json"]) {
    try { return await (await fetch(u, { cache: "no-cache" })).json(); } catch {}
  }
  return null;
})();
const starRow = k => `<span class="stars" aria-hidden="true">${"★".repeat(k)}<span class="off">${"★".repeat(5 - k)}</span></span>`;
const reviewCard = x => `<div class="rv">${starRow(x.stars)}<span class="sr-only">${x.stars} sur 5</span>${x.text ? `<p>${esc(x.text)}</p>` : ""}<div class="who">${x.avatar ? `<img src="${esc(x.avatar)}" alt="">` : ""}${esc(x.name)}${x.t ? `<time datetime="${new Date(x.t).toISOString()}">${new Date(x.t).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</time>` : ""}</div></div>`;

(async () => {
  const box = $("#proof"); if (!box) return;
  const d = await STATS;
  if (!d?.guilds?.length) return;
  const ini = name => esc(name.replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase() || "?");
  const one = d.guilds.map(g => `<span class="sv" title="${esc(g.name)}" data-i="${ini(g.name)}">${g.icon ? `<img src="${esc(g.icon)}" alt="${esc(g.name)}">` : ini(g.name)}</span>`);
  let row = one; while (row.length < 14) row = row.concat(one); // assez d'icônes pour remplir la largeur
  const t = $("#logos"); t.innerHTML = row.join("") + row.join("").replace(/alt="[^"]*"/g, 'alt=""'); t.style.setProperty("--dur", row.length * 2.2 + "s");
  t.querySelectorAll("img").forEach(im => im.onerror = () => { im.parentNode.textContent = im.parentNode.dataset.i; }); // icône introuvable : initiales
  const n = new Intl.NumberFormat("fr-FR");
  $("#pServers").innerHTML = `<b>${n.format(d.servers)}</b> serveur${d.servers > 1 ? "s" : ""} et <b>${n.format(d.members)}</b> membres protégés`;
  const r = d.reviews || {};
  $("#pRate").innerHTML = r.count ? `<a class="rate" href="avis.html">${starRow(Math.round(r.avg))} <b>${String(r.avg).replace(".", ",")}/5</b> · ${r.count} avis</a>` : `<a class="rate" href="avis.html">Donne ton avis avec <code>/avis</code></a>`;
  box.hidden = false;
  const withText = (r.list || []).filter(x => x.text).slice(0, 6);
  if (withText.length) {
    $("#reviews").innerHTML = withText.map(reviewCard).join("");
    $("#avisSec").hidden = false;
  }
})();
