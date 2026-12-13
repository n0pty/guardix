(async () => {
  const d = await STATS, r = d?.reviews;
  if (!r?.count) { $("#empty").hidden = false; return; }
  $("#avg").textContent = String(r.avg).replace(".", ",");
  $("#avgStars").innerHTML = starRow(Math.round(r.avg)) + `<span class="sr-only">Note moyenne : ${r.avg} sur 5</span>`;
  $("#cnt").textContent = `${r.count} avis`;
  const dist = r.dist || [1, 2, 3, 4, 5].map(k => r.list.filter(x => x.stars === k).length);
  $("#dist").innerHTML = [5, 4, 3, 2, 1].map(k => `<div class="bar"><span>${k} ★</span><i><em style="width:${r.count ? dist[k - 1] / r.count * 100 : 0}%"></em></i><span>${dist[k - 1]}</span></div>`).join("");
  $("#sum").hidden = false;
  let only = 0;
  const draw = () => {
    const l = r.list.filter(x => !only || x.stars === only);
    $("#all").innerHTML = l.length ? l.map(reviewCard).join("") : `<p class="none">Aucun avis à ${only} étoile${only > 1 ? "s" : ""}.</p>`;
    $("#filters").innerHTML = [0, 5, 4, 3, 2, 1].map(k => `<button type="button" data-k="${k}" aria-pressed="${k === only}">${k ? k + " ★" : "Tous"}</button>`).join("");
  };
  $("#filters").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { only = +b.dataset.k; draw(); } });
  $("#filters").hidden = false; draw();
})();
