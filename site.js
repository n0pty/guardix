
const BOT_ID = "1576593241011265546";
const DASHBOARD = "http://51.68.234.157:20213/";
const INVITE = `https://discord.com/oauth2/authorize?client_id=${BOT_ID}&permissions=8&scope=bot%20applications.commands`;
for (const id of ["invite", "invite2", "invite3"]) { const a = document.getElementById(id); if (a) Object.assign(a, { href: INVITE, target: "_blank", rel: "noopener" }); }
for (const id of ["dash", "dash2"]) { const a = document.getElementById(id); if (a) Object.assign(a, { href: DASHBOARD, target: "_blank", rel: "noopener" }); }
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
