
const BOT_ID = "1576593241011265546";
const DASHBOARD = "http://51.68.234.157:20213/";
const INVITE = `https://discord.com/oauth2/authorize?client_id=${BOT_ID}&permissions=8&scope=bot%20applications.commands`;
for (const id of ["invite", "invite2", "invite3"]) { const a = document.getElementById(id); if (a) Object.assign(a, { href: INVITE, target: "_blank", rel: "noopener" }); }
for (const id of ["dash", "dash2"]) { const a = document.getElementById(id); if (a) Object.assign(a, { href: DASHBOARD, target: "_blank", rel: "noopener" }); }
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// bandeau des serveurs + avis : stats.json est mis à jour toutes les heures depuis le bot
(async () => {
  const box = $("#proof"); if (!box) return;
  let d = null;
  for (const u of ["https://raw.githubusercontent.com/n0pty/guardix/main/stats.json", "stats.json"]) {
    try { d = await (await fetch(u, { cache: "no-cache" })).json(); break; } catch {}
  }
  if (!d?.guilds?.length) return;
  const ini = name => esc(name.replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase() || "?");
  const one = d.guilds.map(g => `<span class="sv" title="${esc(g.name)}" data-i="${ini(g.name)}">${g.icon ? `<img src="${esc(g.icon)}" alt="${esc(g.name)}">` : ini(g.name)}</span>`);
  let row = one; while (row.length < 14) row = row.concat(one); // assez d'icônes pour remplir la largeur
  const t = $("#logos"); t.innerHTML = row.join("") + row.join("").replace(/alt="[^"]*"/g, 'alt=""'); t.style.setProperty("--dur", row.length * 2.2 + "s");
  t.querySelectorAll("img").forEach(im => im.onerror = () => { im.parentNode.textContent = im.parentNode.dataset.i; }); // icône introuvable : initiales
  const n = new Intl.NumberFormat("fr-FR");
  $("#pServers").innerHTML = `<b>${n.format(d.servers)}</b> serveur${d.servers > 1 ? "s" : ""} et <b>${n.format(d.members)}</b> membres protégés`;
  const r = d.reviews || {}, star = k => `<span class="stars" aria-hidden="true">${"★".repeat(k)}<span class="off">${"★".repeat(5 - k)}</span></span>`;
  $("#pRate").innerHTML = r.count ? `${star(Math.round(r.avg))} <b>${String(r.avg).replace(".", ",")}/5</b> · ${r.count} avis` : `Donne ton avis avec <code>/avis</code>`;
  box.hidden = false;
  if (r.list?.length) {
    $("#reviews").innerHTML = r.list.map(x => `<div class="rv">${star(x.stars)}<span class="sr-only">${x.stars} sur 5</span><p>${esc(x.text)}</p><div class="who">${x.avatar ? `<img src="${esc(x.avatar)}" alt="">` : ""}${esc(x.name)}</div></div>`).join("");
    $("#avisSec").hidden = false;
  }
})();
