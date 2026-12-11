/* Share sheet + Instagram story (9:16) / post (4:5) cards for /sukur and /yol.
   Phone: Instagram buttons open the device share sheet with the card image (Instagram → Story/Post).
   Other networks: their own share links. Desktop without file sharing: the card is saved, link copied. */
(function () {
  const $ = s => document.querySelector(s);
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';
  document.body.insertAdjacentHTML("beforeend", `<div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="shT"><div class="sh">
<header><b id="shT">Paylaş</b><button class="x" type="button" id="shX" aria-label="Kapat">×</button></header>
<div class="fmt" role="group" aria-label="Biçim"><button type="button" data-f="story" aria-pressed="true">Hikâye 9:16</button><button type="button" data-f="post" aria-pressed="false">Gönderi 4:5</button></div>
<div class="pvw"><img id="shImg" alt="Paylaşım kartı"></div>
<div class="ig"><button type="button" id="igS">${IG}Instagram Hikâye</button><button type="button" id="igP">${IG}Instagram Gönderi</button></div>
<div class="net" id="net"></div><p class="shn" id="shn" role="status"></p></div></div>`);

  function wrap(g, text, max) { const w = text.split(" "), out = []; let l = ""; for (const x of w) { const t = l ? l + " " + x : x; if (g.measureText(t).width > max && l) { out.push(l); l = x } else l = t } if (l) out.push(l); return out }
  function fit(g, text, max, lines, start, min, font) { for (let s = start; s >= min; s -= 4) { g.font = font(s); const ls = wrap(g, text, max); if (ls.length <= lines) return [s, ls] } g.font = font(min); return [min, wrap(g, text, max)] }

  async function draw(o, fmt) {
    try { await document.fonts.load('italic 500 60px "Cormorant Garamond"'); await document.fonts.load('600 30px Inter') } catch (e) { }
    const W = 1080, H = fmt === "story" ? 1920 : 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d");
    const serif = s => `italic 500 ${s}px "Cormorant Garamond", Georgia, serif`, sans = (s, w = 500) => `${w} ${s}px Inter, system-ui, sans-serif`;
    const r = rnd(97 + (o.main || "").length * 31 + H), story = fmt === "story";
    if (o.theme === "dawn") {
      const im = await img(story ? "/img/adv-sky-tall.jpg" : "/img/adv-sky-wide.jpg");
      if (im) { const sc = Math.max(W / im.width, H / im.height); g.drawImage(im, (W - im.width * sc) / 2, (H - im.height * sc) * .35, im.width * sc, im.height * sc) } else { g.fillStyle = "#0B1230"; g.fillRect(0, 0, W, H) }
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(8,12,34,.6)"); gr.addColorStop(.45, "rgba(40,30,80,.28)"); gr.addColorStop(.75, "rgba(214,120,92,.45)"); gr.addColorStop(1, "rgba(28,18,34,.93)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H * .5, s = 1.5 + r() * 3.5, h = g.createRadialGradient(x, y, 0, x, y, s * 6); h.addColorStop(0, "rgba(255,214,150,.45)"); h.addColorStop(1, "rgba(255,214,150,0)"); g.fillStyle = h; g.beginPath(); g.arc(x, y, s * 6, 0, 7); g.fill(); g.fillStyle = "rgba(255,246,226,.95)"; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill() }
    } else {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#120C24"); gr.addColorStop(.6, "#22132A"); gr.addColorStop(1, "#2C1A1A"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 22; i++) { const x = r() * W, y = r() * H, s = 14 + r() * 60, h = g.createRadialGradient(x, y, 0, x, y, s); h.addColorStop(0, `rgba(255,196,120,${.08 + r() * .14})`); h.addColorStop(1, "rgba(255,196,120,0)"); g.fillStyle = h; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill() }
      const cx = W / 2, cy = H - (story ? 560 : 380), hg = g.createRadialGradient(cx, cy - 40, 0, cx, cy - 40, 260); hg.addColorStop(0, "rgba(255,200,120,.5)"); hg.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = hg; g.beginPath(); g.arc(cx, cy - 40, 260, 0, 7); g.fill();
      g.fillStyle = "#FFB347"; g.beginPath(); g.moveTo(cx, cy - 110); g.bezierCurveTo(cx + 30, cy - 70, cx + 28, cy - 38, cx, cy - 30); g.bezierCurveTo(cx - 28, cy - 38, cx - 30, cy - 70, cx, cy - 110); g.fill();
      g.fillStyle = "#FFF4D6"; g.beginPath(); g.moveTo(cx, cy - 78); g.bezierCurveTo(cx + 12, cy - 60, cx + 12, cy - 44, cx, cy - 40); g.bezierCurveTo(cx - 12, cy - 44, cx - 12, cy - 60, cx, cy - 78); g.fill();
      g.fillStyle = "#3A2A1C"; g.fillRect(cx - 2, cy - 30, 4, 18);
      g.fillStyle = "#F6EBD7"; g.beginPath(); if (g.roundRect) g.roundRect(cx - 70, cy - 12, 140, story ? 300 : 200, 14); else g.rect(cx - 70, cy - 12, 140, story ? 300 : 200); g.fill();
    }
    g.textAlign = "center"; const top = story ? 250 : 130;
    g.fillStyle = "#FFC46B"; g.font = serif(56); g.fillText(o.title, W / 2, top);
    let y = top + (story ? 170 : 100);
    if (o.eyebrow) { g.fillStyle = "rgba(247,235,221,.85)"; g.font = sans(32); for (const l of wrap(g, o.eyebrow, 860)) { g.fillText(l, W / 2, y); y += 46 } y += 40 }
    const [s, ls] = fit(g, "“" + o.main + "”", 880, story ? 8 : 6, o.theme === "dawn" && !o.ref ? 92 : 80, 44, serif); g.fillStyle = "#FBF3E6"; g.font = serif(s);
    const lh = s * 1.25; if (!o.eyebrow) y = (story ? H * .42 : H * .4) - ls.length * lh / 2 + s;
    for (const l of ls) { g.fillText(l, W / 2, y); y += lh }
    if (o.ref) { y += 24; g.font = sans(30); g.fillStyle = "#FFC46B"; g.fillText(o.ref, W / 2, y) }
    if (o.sub) { y += 44; g.font = serif(36); g.fillStyle = "rgba(247,235,221,.8)"; for (const l of wrap(g, "“" + o.sub + "”", 820).slice(0, story ? 4 : 3)) { g.fillText(l, W / 2, y); y += 44 } if (o.subRef) { g.font = sans(26); g.fillStyle = "#FFC46B"; g.fillText(o.subRef, W / 2, y + 6) } }
    g.font = sans(28); g.fillStyle = "rgba(251,243,230,.92)"; g.fillText("Uluslara Işık Kilisesi · " + o.link.replace(/^https?:\/\//, ""), W / 2, H - (story ? 120 : 70));
    return new Promise(res => c.toBlob(b => res(b), "image/png"));
  }

  let cur = null, fmt = "story", files = {}, urls = {};
  const note = t => $("#shn").textContent = t;
  function show() { $("#shImg").src = urls[fmt] || ""; document.querySelectorAll("#sheet .fmt button").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === fmt)) }
  async function open(o) {
    cur = o; fmt = "story"; files = {}; Object.values(urls).forEach(u => URL.revokeObjectURL(u)); urls = {}; note("Kart hazırlanıyor…"); $("#shImg").removeAttribute("src");
    const link = o.link, e = encodeURIComponent, txt = o.text + " " + link;
    $("#net").innerHTML = [["WhatsApp", `https://wa.me/?text=${e(txt)}`], ["Threads", `https://www.threads.net/intent/post?text=${e(txt)}`], ["X", `https://x.com/intent/post?text=${e(txt)}`], ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${e(link)}`], ["Telegram", `https://t.me/share/url?url=${e(link)}&text=${e(o.text)}`]]
      .map(([n, h]) => `<a href="${h}" target="_blank" rel="noopener">${n}</a>`).join("") + `<button type="button" id="cp">Bağlantıyı kopyala</button>`;
    $("#sheet").classList.add("on"); $("#shX").focus();
    for (const f of ["story", "post"]) { const b = await draw(o, f); if (cur !== o) return; files[f] = new File([b], `uluslaraisik-${f}.png`, { type: "image/png" }); urls[f] = URL.createObjectURL(b); if (f === fmt) show() }
    note("");
  }
  async function ig(f) {
    fmt = f; show(); const file = files[f]; if (!file) { note("Kart hazırlanıyor, bir saniye…"); return }
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return } } catch (e) { if (e && e.name === "AbortError") return }
    const a = document.createElement("a"); a.href = urls[f]; a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
    try { await navigator.clipboard.writeText(cur.link) } catch (e) { }
    note("Kart kaydedildi ve bağlantı kopyalandı. Instagram'da hikâye ya da gönderi olarak paylaşabilirsin.");
  }
  const close = () => $("#sheet").classList.remove("on");
  $("#shX").addEventListener("click", close);
  $("#sheet").addEventListener("click", e => { if (e.target.id === "sheet") close() });
  addEventListener("keydown", e => { if (e.key === "Escape") close() });
  $("#sheet .fmt").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { fmt = b.dataset.f; show() } });
  $("#igS").addEventListener("click", () => ig("story")); $("#igP").addEventListener("click", () => ig("post"));
  $("#net").addEventListener("click", async e => { if (e.target.id !== "cp") return; try { await navigator.clipboard.writeText(cur.link); note("Bağlantı kopyalandı.") } catch { note(cur.link) } });
  window.Paylas = { open };
})();
