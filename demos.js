// ===== moteur de la fausse fenêtre Discord =====
const BOT = { name: "Guardix", bot: true, img: "logo.png" };
const ME = { name: "Toi", color: "#7c3aed" };
const MOD = { name: "Kenza (modo)", color: "#0891b2" };
let S = null, run = 0;
const wait = ms => new Promise((ok, ko) => { const r = run; setTimeout(() => r === run ? ok() : ko("stop"), reduce ? Math.min(ms, 60) : ms); });
const now = () => new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });

function setup(channels, active) {
  S = { channels: channels.map(c => ({ ...c, msgs: [], unread: false })), active, last: null };
  drawSide(); show(active);
}
function chan(name) { return S.channels.find(c => c.name === name); }
function drawSide() {
  let cat = null, h = "";
  for (const c of S.channels) {
    if (c.cat !== cat) { cat = c.cat; h += `<div class="cat">${esc(cat)}</div>`; }
    h += `<div class="ch${c.name === S.active ? " cur" : ""}${c.unread ? " unread" : ""}${c.gone ? " gone" : ""}${c.fresh ? " new" : ""}" data-c="${esc(c.name)}"><span class="hash">${c.voice ? "🔊" : "#"}</span>${esc(c.name)}</div>`;
    c.fresh = false;
  }
  $("#chans").innerHTML = h;
  $("#chans").querySelectorAll(".ch").forEach(el => el.onclick = () => show(el.dataset.c));
}
function show(name) {
  const c = chan(name); if (!c || c.gone) return;
  S.active = name; c.unread = false; $("#chanName").textContent = name;
  $("#msgs").innerHTML = `<div class="spacer"></div>`; S.lastAuthor = null;
  c.msgs.forEach(m => render(m)); drawSide();
  $("#say").placeholder = `Envoyer un message dans #${name}`;
}
function post(name, m) {
  const c = chan(name); m.time = now(); c.msgs.push(m);
  if (S.active === name) render(m); else { c.unread = true; drawSide(); }
  return m;
}
function render(m) {
  const box = $("#msgs"), cont = !m.sys && S.lastAuthor === m.author && !m.embed && !m.card;
  const el = document.createElement("div");
  if (m.sys) { el.className = "m sys"; el.innerHTML = `<div class="av">→</div><div>${m.html}</div>`; S.lastAuthor = null; }
  else {
    const a = m.author;
    el.className = "m" + (cont ? " cont" : "");
    el.innerHTML = `<div class="av" style="background:${a.color || "#5865f2"}">${a.img ? `<img src="${a.img}" alt="">` : esc(a.name[0])}</div><div>
      <div class="who" style="color:${a.bot ? "#fff" : a.color}">${esc(a.name)}${a.bot ? '<span class="tag">APP</span>' : ""}<time>Aujourd'hui à ${m.time}</time></div>
      ${m.html ? `<div class="txt">${m.html}</div>` : ""}${m.eph ? `<div class="eph">👁 Seul toi peux voir ce message</div>` : ""}
      ${m.embed ? `<div class="embed" style="border-color:${m.embed.color || "#5865f2"}">${m.embed.title ? `<b class="t">${m.embed.title}</b>` : ""}<div class="txt">${m.embed.desc || ""}</div>${m.embed.fields ? `<div class="f">${m.embed.fields.map(([k, v]) => `<div><span>${k}</span>${v}</div>`).join("")}</div>` : ""}</div>` : ""}
      ${m.card || ""}
      ${m.buttons ? `<div class="dbtns">${m.buttons.map((b, i) => `<button class="dbtn ${b.style || ""}" data-i="${i}">${b.label}</button>`).join("")}</div>` : ""}</div>`;
    if (m.buttons) el.querySelectorAll(".dbtn").forEach(b => b.onclick = () => m.buttons[b.dataset.i].onclick(b, el));
    S.lastAuthor = m.author;
  }
  m.el = el; box.appendChild(el); box.scrollTop = box.scrollHeight;
}
function kill(m) { m.el?.classList.add("dying"); setTimeout(() => { const c = S.channels.find(c => c.msgs.includes(m)); if (c) c.msgs.splice(c.msgs.indexOf(m), 1); m.el?.remove(); }, 900); }
function controls(html) { $("#controls").innerHTML = html; }
function composer(enabled, onSend) {
  $("#say").disabled = !enabled; $("#compose .send").disabled = !enabled;
  $("#compose").onsubmit = e => { e.preventDefault(); const v = $("#say").value.trim(); if (!v || !enabled) return; $("#say").value = ""; onSend(v); };
  if (!enabled) $("#say").placeholder = "Utilise les boutons sous la fenêtre";
}
const lock = on => $("#lockFlag").classList.toggle("show", on);

// ===== filtre de mots, même logique que le bot =====
const LEET = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", "@": "a", $: "s", "€": "e", "!": "i", "|": "i" };
const normWord = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[0134578@$€!|]/g, c => LEET[c]).replace(/[^a-z\s]/g, " ").replace(/([a-z])\1+/g, "$1").replace(/\s+/g, " ").trim();
function findBadWord(text, list) {
  const n = normWord(text), tokens = n.split(" ").filter(Boolean);
  const dedup = x => x.replace(/([a-z])\1+/g, "$1");
  const singles = n.match(/(?:\b[a-z]\b ?){3,}/g)?.map(x => dedup(x.replace(/ /g, ""))) || [];
  const compact = dedup(n.replace(/ /g, ""));
  for (const w of list.map(normWord)) {
    if (w.length <= 4) { if (tokens.includes(w) || singles.includes(w)) return w; }
    else if (compact.includes(w) || singles.some(s => s.includes(w))) return w;
  }
  return null;
}
const BAD = ["connard", "abruti", "fdp", "ntm", "batard", "encule", "salope"];

// ===== les scénarios =====
const ACCOUNTS = ["xX_n1tr0_Xx", "freeskins4u", "user_88231", "raid.bot.07", "nitro_gift", "user_11873", "aa_spam", "zzzzz_02", "user_40021", "lol_raid"];
const SC = {
  raid: {
    t: "Anti-raid", d: "10 faux comptes débarquent en quelques secondes.",
    async start() {
      setup([{ cat: "Accueil", name: "arrivées" }, { cat: "Accueil", name: "règlement" }, { cat: "Discussion", name: "général" }, { cat: "Staff", name: "logs-staff" }], "arrivées");
      post("arrivées", { sys: 1, html: `<b>Léa</b> vient d'arriver. Bienvenue !` });
      post("arrivées", { author: BOT, html: `👋 Bienvenue <span class="mention">@Léa</span> sur **Nova Gaming** ! Tu es le 412e membre.`.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>") });
      composer(false);
      controls(`<button class="btn blurple" id="go">Lancer un raid</button><span class="hint">Réglages de base : 8 arrivées en 10 secondes = raid.</span>`);
      $("#go").onclick = async () => {
        $("#go").disabled = true; let n = 0;
        try {
          for (const a of ACCOUNTS) {
            n++;
            if (n <= 8) post("arrivées", { sys: 1, html: `<b>${a}</b> vient d'arriver. <span style="color:#f0b232">Compte créé il y a ${2 + n} h</span>` });
            if (n === 8) {
              await wait(500); lock(true);
              post("arrivées", { author: BOT, embed: { color: "#da373c", title: "🚨 Raid détecté", desc: "8 arrivées en 10 secondes. Le serveur est verrouillé pendant 5 minutes : les nouveaux comptes sont expulsés automatiquement et les salons passent en lecture seule." } });
              post("logs-staff", { author: BOT, embed: { color: "#da373c", title: "🛡️ Anti-raid", desc: "Verrouillage automatique déclenché.", fields: [["Arrivées", "8 en 10 s"], ["Durée", "5 minutes"], ["Action", "Expulsion des nouveaux"], ["Fin", "Automatique"]] } });
            }
            if (n > 8) post("arrivées", { author: BOT, html: `👢 <b>${a}</b> expulsé : raid en cours.` });
            await wait(n < 8 ? 420 : 700);
          }
          await wait(900);
          controls(`<button class="btn chalk" id="logs">Voir le salon #logs-staff</button><button class="btn chalk" id="again">Recommencer</button><span class="hint">Le staff peut aussi tout verrouiller à la main avec /lockdown.</span>`);
          $("#logs").onclick = () => show("logs-staff"); $("#again").onclick = () => pick("raid");
        } catch {}
      };
    },
  },
  automod: {
    t: "Automod", d: "Écris une insulte, une pub ou spamme : il nettoie.",
    async start() {
      setup([{ cat: "Discussion", name: "général" }, { cat: "Discussion", name: "memes" }, { cat: "Staff", name: "logs-staff" }], "général");
      post("général", { author: { name: "Léa", color: "#e11d48" }, html: "quelqu'un pour une partie de brawl ?" });
      post("général", { author: { name: "Yanis", color: "#16a34a" }, html: "moi dans 5 min" });
      let warns = 0; const times = [];
      const check = async (v, m) => {
        let why = null;
        const bad = findBadWord(v, BAD);
        if (bad) why = "insulte";
        else if (/discord(\.gg|(app)?\.com\/invite)\//i.test(v)) why = "pub pour un autre serveur";
        else if ((v.match(/@\S+/g) || []).length >= 5) why = "trop de mentions";
        times.push(Date.now()); while (times.length && Date.now() - times[0] > 5000) times.shift();
        const spam = times.length >= 5;
        if (!why && !spam) return;
        await wait(450); kill(m); warns++;
        if (spam) {
          times.length = 0;
          post("général", { author: BOT, html: `🔇 <span class="mention">@Toi</span> est réduit au silence 5 minutes : spam (5 messages en 5 secondes).` });
        } else post("général", { author: BOT, html: `⚠️ <span class="mention">@Toi</span>, ton message a été supprimé : ${why}. Avertissement n°${warns}.` });
        post("logs-staff", { author: BOT, embed: { color: "#f0b232", title: "🧹 Message supprimé", desc: `<b>Membre :</b> Toi\n<b>Raison :</b> ${spam ? "spam" : why}${bad ? `\n<b>Mot détecté :</b> ${bad}` : ""}\n<b>Message :</b> ${esc(v)}` } });
      };
      composer(true, v => { const m = post("général", { author: ME, html: esc(v) }); check(v, m).catch(() => {}); });
      controls(`<div class="chips">${["salut tout le monde !", "t'es un c0nn4rd", "c . o . n . n . a . r . d", "rejoins discord.gg/freenitro", "@a @b @c @d @e"].map(x => `<button class="chip">${esc(x)}</button>`).join("")}</div><span class="hint">Clique sur un exemple ou écris ton propre message. Envoie 5 messages très vite pour tester l'anti-spam.</span>`);
      $("#controls").querySelectorAll(".chip").forEach(c => c.onclick = () => { $("#say").value = c.textContent; $("#compose").requestSubmit(); });
    },
  },
  tickets: {
    t: "Tickets", d: "Un membre a besoin d'aide, le staff répond en privé.",
    async start() {
      setup([{ cat: "Aide", name: "support" }, { cat: "Discussion", name: "général" }, { cat: "Staff", name: "logs-staff" }], "support");
      composer(false);
      controls(`<span class="hint">Clique sur un des boutons dans le message de Guardix.</span>`);
      const open = (type, emoji) => {
        const back = document.createElement("div"); back.className = "modal-back";
        back.innerHTML = `<div class="modal" role="dialog" aria-label="Ouvrir un ticket"><b>${emoji} ${type}</b><label for="q">EXPLIQUE TON PROBLÈME EN QUELQUES MOTS</label><textarea id="q">Je n'arrive pas à avoir le rôle Brawl Stars</textarea><div class="dbtns"><button class="dbtn" id="mc">Annuler</button><button class="dbtn p" id="mo">Envoyer</button></div></div>`;
        $(".chat").appendChild(back); back.querySelector("#q").focus();
        back.querySelector("#mc").onclick = () => back.remove();
        back.querySelector("#mo").onclick = async () => {
          const q = back.querySelector("#q").value || "—"; back.remove();
          S.channels.splice(1, 0, { cat: "Tickets", name: "ticket-0042", msgs: [], fresh: true });
          post("support", { author: BOT, eph: 1, html: `✅ Ton ticket est ouvert : <span class="mention">#ticket-0042</span>` });
          drawSide(); await wait(700).catch(() => {}); show("ticket-0042");
          post("ticket-0042", { author: BOT, html: `<span class="mention">@Toi</span> <span class="mention">@Staff</span>`, embed: { color: "#5865f2", title: `${emoji} Ticket ${type}`, desc: `Salut <span class="mention">@Toi</span> ! Un membre de l'équipe va te répondre très vite.`, fields: [["Explique ton problème", esc(q)], ["Ouvert par", "Toi"]] },
            buttons: [{ label: "🙋 Prendre en charge", style: "s", onclick: async b => { b.disabled = true; post("ticket-0042", { author: BOT, html: `🙋 <b>Kenza (modo)</b> prend ce ticket en charge.` }); await wait(900).catch(() => {}); post("ticket-0042", { author: MOD, html: "Salut ! Va dans #rôles et clique sur le bouton Brawl Stars, ça devrait marcher 👍" }); } },
              { label: "🔒 Fermer", style: "d", onclick: (b, el) => {
                post("ticket-0042", { author: BOT, html: "Tu es sûr de vouloir fermer ce ticket ?", buttons: [{ label: "Oui, fermer", style: "d", onclick: async bb => {
                  bb.disabled = true; post("ticket-0042", { author: BOT, html: "🔒 Ticket fermé. Le salon sera supprimé dans 5 secondes." });
                  await wait(1800).catch(() => {});
                  const t = chan("ticket-0042"); t.gone = true; drawSide(); show("logs-staff");
                  post("logs-staff", { author: BOT, embed: { color: "#64748b", title: "📁 Ticket fermé", desc: "<b>#ticket-0042</b> · Support\nLa copie complète de la conversation est jointe en fichier HTML.", fields: [["Ouvert par", "Toi"], ["Pris par", "Kenza (modo)"]] } });
                  controls(`<button class="btn chalk" id="again">Recommencer</button>`); $("#again").onclick = () => pick("tickets");
                } }] });
              } }] });
        };
      };
      post("support", { author: BOT, embed: { color: "#5865f2", title: "🎫 Besoin d'aide ?", desc: "Clique sur le bouton qui correspond à ta demande. Un salon privé s'ouvre avec l'équipe." },
        buttons: [{ label: "🛠️ Support", style: "p", onclick: () => open("Support", "🛠️") }, { label: "🚩 Signalement", onclick: () => open("Signalement", "🚩") }, { label: "🤝 Partenariat", onclick: () => open("Partenariat", "🤝") }] });
    },
  },
  levels: {
    t: "Niveaux", d: "Parle, gagne de l'XP, passe au niveau suivant.",
    async start() {
      setup([{ cat: "Discussion", name: "général" }, { cat: "Discussion", name: "level-up" }], "général");
      let xp = 0, lvl = 1, total = 0; const need = l => 5 * l * l + 50 * l + 100;
      const lines = ["gg pour hier soir", "quelqu'un a vu le dernier tiktok de Nova ?", "je rush le trophée 30k", "trop fort ce nouveau brawler", "on lance un tournoi ce week-end ?", "go vocal"];
      composer(false);
      controls(`<button class="btn blurple" id="go">Envoyer un message</button><div class="xpbar"><span id="lv">Niveau 1</span><div class="track"><div class="fill" id="fill"></div></div><span id="xpv">0 / ${need(1)} XP</span></div>`);
      const bar = () => { $("#fill").style.width = `${Math.min(100, xp / need(lvl) * 100)}%`; $("#xpv").textContent = `${xp} / ${need(lvl)} XP`; $("#lv").textContent = `Niveau ${lvl}`; };
      $("#go").onclick = () => {
        post("général", { author: ME, html: lines[Math.floor(Math.random() * lines.length)] });
        const g = 15 + Math.floor(Math.random() * 11) + 60; xp += g; total += g; // accéléré pour la démo
        if (xp >= need(lvl)) {
          xp -= need(lvl); lvl++;
          post("général", { author: BOT, html: `🎉 GG <span class="mention">@Toi</span>, tu passes <b>niveau ${lvl}</b> !`,
            card: `<div class="rank"><div class="rav">T</div><div><div class="row"><b>Toi</b><span>NIV. ${lvl}</span></div><div class="track"><i style="width:${xp / need(lvl) * 100}%"></i></div><small>${xp} / ${need(lvl)} XP · rang #3</small></div></div>` });
        }
        bar();
      };
      bar();
      post("général", { author: { name: "Yanis", color: "#16a34a" }, html: "tape /rank pour voir ta carte" });
    },
  },
  nuke: {
    t: "Anti-nuke", d: "Un compte admin piraté commence à tout casser.",
    async start() {
      setup([{ cat: "Infos", name: "annonces" }, { cat: "Infos", name: "règlement" }, { cat: "Discussion", name: "général" }, { cat: "Discussion", name: "memes" }, { cat: "Discussion", name: "clips" }, { cat: "Staff", name: "logs-staff" }], "logs-staff");
      composer(false);
      controls(`<button class="btn blurple" id="go">Simuler un compte admin piraté</button><span class="hint">Réglage de base : 3 actions dangereuses en 60 secondes.</span>`);
      $("#go").onclick = async () => {
        $("#go").disabled = true;
        try {
          for (const [i, name] of ["annonces", "règlement", "général"].entries()) {
            await wait(900); chan(name).gone = true; drawSide();
            post("logs-staff", { author: BOT, html: `🗑️ <b>Ryan (admin)</b> a supprimé le salon <b>#${name}</b>.` });
          }
          await wait(600);
          post("logs-staff", { author: BOT, embed: { color: "#da373c", title: "🛡️ Anti-nuke déclenché", desc: "<b>Ryan (admin)</b> a supprimé 3 salons en 3 secondes. Tous ses rôles lui ont été retirés : il ne peut plus rien casser.", fields: [["Action", "Rôles retirés"], ["Propriétaire", "Prévenu en MP"], ["Salons supprimés", "#annonces, #règlement, #général"], ["Ensuite", "À recréer avec la liste ci-dessus"]] } });
          await wait(1200);
          post("logs-staff", { author: MOD, html: "ouf, il s'est fait hacker son compte, je préviens tout le monde" });
          controls(`<button class="btn chalk" id="again">Recommencer</button><span class="hint">Les bots ajoutés sans autorisation sont aussi expulsés tout de suite.</span>`);
          $("#again").onclick = () => pick("nuke");
        } catch {}
      };
    },
  },
  tiktok: {
    t: "Notifs TikTok", d: "Une vidéo ou un live : le bon salon est prévenu.",
    async start() {
      setup([{ cat: "Créateur", name: "vidéos" }, { cat: "Créateur", name: "lives" }, { cat: "Discussion", name: "général" }], "vidéos");
      composer(false);
      controls(`<button class="btn blurple" id="vid">Poster une vidéo</button><button class="btn blurple" id="live">Lancer un live</button><span class="hint">Vérifié toutes les 2 minutes. Un salon pour les vidéos, un autre pour les lives.</span>`);
      $("#vid").onclick = () => { show("vidéos"); post("vidéos", { author: BOT, html: `🎬 <b>Nouvelle vidéo TikTok !</b> <span class="mention">@Notifs</span>\nLe brawler le plus cheaté du moment 😳 #brawlstars\n<a href="https://www.tiktok.com/@nova.clips" target="_blank" rel="noopener" style="color:#00a8fc">tiktok.com/@nova.clips/video/7581…</a>` }); };
      $("#live").onclick = () => { show("lives"); post("lives", { author: BOT, html: `🔴 <b>nova.clips est en LIVE sur TikTok !</b> <span class="mention">@everyone</span>\nViens vite 👉 <a href="https://www.tiktok.com/@nova.clips/live" target="_blank" rel="noopener" style="color:#00a8fc">tiktok.com/@nova.clips/live</a>` }); };
    },
  },
};
function pick(key) {
  run++; lock(false); $(".modal-back")?.remove();
  document.querySelectorAll("#picker button").forEach(b => b.setAttribute("aria-selected", b.dataset.k === key));
  SC[key].start();
}
$("#picker").innerHTML = Object.entries(SC).map(([k, s]) => `<button role="tab" data-k="${k}" aria-selected="false"><b>${s.t}</b><small>${s.d}</small></button>`).join("");
$("#picker").querySelectorAll("button").forEach(b => b.onclick = () => pick(b.dataset.k));
pick("raid");

