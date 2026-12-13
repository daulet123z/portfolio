{
  const dlg = document.createElement("dialog");
  dlg.innerHTML = '<button type="button" aria-label="Закрыть">✕</button><img alt="">';
  document.body.append(dlg);
  const big = dlg.querySelector("img");
  dlg.querySelector("button").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
  for (const im of document.querySelectorAll("img.zoom")) {
    im.addEventListener("click", () => { big.src = im.src; big.alt = im.alt; dlg.showModal(); });
  }
  for (const nav of document.querySelectorAll(".galnav")) {
    const gal = nav.nextElementSibling;
    const go = d => gal.scrollBy({left: d * gal.clientWidth * 0.8, behavior: "smooth"});
    nav.querySelector(".prev").addEventListener("click", () => go(-1));
    nav.querySelector(".nxt").addEventListener("click", () => go(1));
    gal.tabIndex = 0;
    gal.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") { go(1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { go(-1); e.preventDefault(); }
    });
  }
}
