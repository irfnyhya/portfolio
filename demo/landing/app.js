/* Sejuk Balik: demo landing page for an aircond service.
   One idea: tap the problem, see the part that usually causes it, the service and the price.
   Nothing is sent. The WhatsApp message is only shown on screen. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var root = document.documentElement, KEY = "sejuk-balik-demo";

  var HAL = {
    bocor: { say: "menitis air", part: "tray", label: "Saluran air", cause: "Saluran air tersumbat", why: "Habuk dan lendir sumbat saluran. Air tak dapat keluar ke paip, jadi ia menitis dari depan.", service: "Cuci biasa", price: 90, temp: "26°" },
    panas: { say: "tak sejuk", part: "filter", label: "Penapis", cause: "Penapis penuh habuk", why: "Angin tak lepas, jadi bilik lambat sejuk. Kalau dah cuci pun masih panas, baru kami semak gas.", service: "Cuci biasa", price: 90, temp: "31°" },
    bau: { say: "berbau", part: "fan", label: "Kipas dalam", cause: "Kulat pada kipas dalam", why: "Bahagian ini sentiasa lembap. Lap dari luar tak sampai, kena buka dan cuci.", service: "Chemical wash", price: 150, temp: "25°" },
    bising: { say: "bising", part: "fan", label: "Kipas dalam", cause: "Kipas dalam tak seimbang", why: "Habuk tebal sebelah atau skru longgar buat kipas bergegar. Kami periksa dulu sebelum tukar apa-apa.", service: "Periksa rosak", price: 60, temp: "25°" },
    mati: { say: "tak hidup", part: "board", label: "Papan litar", cause: "Mungkin papan litar", why: "Cuba tukar bateri remote dan semak suis dulu. Kalau masih mati, kami uji papan litarnya.", service: "Periksa rosak", price: 60, temp: "" }
  };
  var TOWNS = ["Shah Alam", "Klang", "Petaling Jaya", "Subang Jaya", "Puchong", "Cheras", "Ampang", "Kajang", "Gombak", "Sungai Buloh"];
  var st = { hal: "bocor", n: 1, town: "", after: false };
  try { var old = JSON.parse(sessionStorage.getItem(KEY)); if (old && HAL[old.hal]) st = { hal: old.hal, n: Math.min(9, Math.max(1, old.n | 0)), town: TOWNS.indexOf(old.town) > -1 ? old.town : "", after: false }; } catch (e) {}

  // ---- The unit, drawn at two proportions: long on a desktop, stubby on a phone ----
  function part(k, w) { // the four parts, also used in the comparison table
    var i, s = "";
    if (k === "filter") { s = '<rect width="' + w + '" height="62" rx="4" fill="#33505f"/><path d="'; for (i = 9; i < w; i += 9) s += "M" + i + " 3v56"; for (i = 9; i < 62; i += 9) s += "M3 " + i + "h" + (w - 6); s += '" stroke="#86a4b3" stroke-width="1.6"/><path d="M' + w / 2 + ' 0v62" stroke="#dfe9ee" stroke-width="6"/>'; }
    if (k === "coil") { s = '<rect width="' + w + '" height="62" fill="#c3ced4"/><path d="'; for (i = 4; i < w; i += 6) s += "M" + i + " 0v62"; s += '" stroke="#7e909a" stroke-width="2"/><path d="M0 16h' + w + "M0 46h" + w + '" stroke="#c8752f" stroke-width="6"/>'; }
    if (k === "fan") { s = '<rect width="' + w + '" height="36" rx="18" fill="#4a5a64"/><path d="'; for (i = 14; i < w - 8; i += 11) s += "M" + i + " 5l-7 26"; s += '" stroke="#a7b7c0" stroke-width="4"/>'; }
    if (k === "tray") s = '<path d="M0 0h' + w + 'v7q0 5 -5 5H5q-5 0 -5 -5Z" fill="#e6eef2"/><path d="M5 2h' + (w - 10) + 'v3H5Z" fill="#1684e0"/>';
    if (k === "board") s = '<rect width="54" height="102" rx="3" fill="#1b8457"/><rect x="8" y="10" width="22" height="22" fill="#101820"/><rect x="36" y="10" width="10" height="34" fill="#ffc400"/><path d="M8 44h20M8 52h20M8 60h32M8 68h26" stroke="#8fe0bb" stroke-width="3"/><circle cx="16" cy="86" r="7" fill="#c3ced4"/><circle cx="38" cy="86" r="7" fill="#c3ced4"/>';
    return s;
  }
  function drawUnit() {
    var wide = matchMedia("(min-width: 760px)").matches, W = wide ? 1100 : 400, H = wide ? 246 : 256, B = W - 98, h = HAL[st.hal], i, s;
    function put(k, x, y, w, hgt) { return '<g class="part" data-p="' + k + '" transform="translate(' + x + " " + y + ')">' + part(k, w) + '<rect class="hot" x="-3" y="-3" width="' + (w + 6) + '" height="' + (hgt + 6) + '" rx="5"/></g>'; }
    s = '<svg viewBox="0 0 ' + W + " " + H + '" aria-hidden="true" focusable="false"><g class="body"><path d="M6 0h' + (W - 12) + "v168q0 18 -18 18H24q-18 0 -18 -18Z" + '" fill="#fff"/><rect x="16" y="10" width="' + (W - 32) + '" height="138" fill="#101820"/>';
    s += put("filter", 24, 18, B * .5 - 6, 62) + put("coil", 24 + B * .5 + 4, 18, B * .5 - 10, 62) + put("fan", 24, 88, B - 6, 36) + put("tray", 22, 132, B - 2, 12) + put("board", W - 78, 20, 54, 102);
    s += '<g class="cover"><path d="M6 0h' + (W - 12) + 'v150H6Z" fill="#fff"/><path d="M6 0h' + (W - 12) + 'v16H6Z" fill="#dfe8ec"/><path d="M6 142h' + (W - 12) + 'v8H6Z" fill="#dfe8ec"/><text class="brand" x="' + (W - 28) + '" y="126" text-anchor="end">Sejuk Balik</text></g>';
    s += '<rect x="30" y="160" width="' + (W - 130) + '" height="13" rx="6" fill="#101820"/><rect x="' + (W - 84) + '" y="154" width="60" height="26" rx="3" fill="#101820"/><text class="temp" x="' + (W - 54) + '" y="174" text-anchor="middle"></text></g>';
    // what comes out of it
    var air = "";
    for (i = 0; i < (wide ? 12 : 5); i++) { var x = 52 + i * ((W - 190) / (wide ? 11 : 4)); air += '<path style="--i:' + i % 4 + '" d="M' + x + " 194c0 18 -8 26 -8 " + (wide ? 40 : 46) + '"/>'; }
    s += '<g class="fx cool">' + air + "</g>";
    s += '<g class="fx bocor">' + [.2, .34, .62].map(function (f, k) { return '<g transform="translate(' + W * f + ' 190)"><path style="--i:' + k + '" d="M0 0C8 12 11 17 11 23A11 11 0 0 1 -11 23C-11 17 -8 12 0 0Z"/></g>'; }).join("") + "</g>";
    s += '<g class="fx bau">' + [.18, .36, .54, .7].map(function (f, k) { return '<path style="--i:' + k + '" d="M' + W * f + " 194q-14 11 0 22t0 22t0 " + (wide ? 18 : 22) + '"/>'; }).join("") + "</g>";
    s += '<g class="fx panas">' + [.2, .42, .64].map(function (f, k) { return '<path style="--i:' + k + '" d="M' + W * f + ' 196q6 8 0 16t0 14"/>'; }).join("") + "</g>";
    s += '<g class="fx bising">' + [.16, .44, .72].map(function (f, k) { return '<path style="--i:' + k + '" d="M' + (W * f - 26) + ' 214l13 -14l13 22l13 -22l13 14"/>'; }).join("") + "</g>";
    // name tag on the part
    var at = { filter: [30, 34], coil: [24 + B * .5 + 10, 34], fan: [44, 90], tray: [wide ? 60 : 44, 96], board: [W - 88, 52] }[h.part], tw = h.label.length * 9.6 + 22;
    if (h.part === "board") at[0] -= tw;
    s += '<g class="tag" transform="translate(' + at[0] + " " + at[1] + ')"><rect width="' + tw + '" height="32" fill="#c81e0a"/><text x="' + tw / 2 + '" y="22" text-anchor="middle">' + h.label + "</text></g>";
    $("#unit").innerHTML = s + "</svg>";
  }

  function rm(n) { return "RM " + n.toLocaleString("en-MY"); }
  function message() {
    var h = HAL[st.hal];
    return "Salam, aircond saya " + h.say + ".\nServis: " + h.service + "\nBilangan: " + st.n + " unit\nHarga di laman: " + rm(h.price * st.n) + "\nKawasan: " + (st.town || "belum pilih");
  }
  function draw() {
    var h = HAL[st.hal], total = rm(h.price * st.n), u = $("#unit");
    root.classList.toggle("after", st.after);
    u.dataset.hal = st.hal; $$("#unit .part").forEach(function (g) { g.classList.toggle("on", g.dataset.p === h.part); });
    $("#unit .temp").textContent = st.after ? "24°" : h.temp;
    u.setAttribute("aria-label", st.after ? "Aircond selepas servis, angin sejuk keluar, 24 darjah" : "Aircond " + h.say + ". Penutup terbuka, " + h.label.toLowerCase() + " ditanda merah");
    $("[data-cause]").textContent = h.cause; $("[data-why]").textContent = h.why; $("[data-service]").textContent = $("[data-dock-service]").textContent = h.service;
    $("[data-total]").textContent = $("[data-dock-total]").textContent = total; $("[data-n]").textContent = st.n;
    $("[data-last]").textContent = h.say.charAt(0).toUpperCase() + h.say.slice(1) + ": " + h.service.toLowerCase() + ", " + st.n + " unit, " + total + ". Harga contoh.";
    $("[data-less]").disabled = st.n < 2; $("[data-more]").disabled = st.n > 8;
    $("[data-h1]").textContent = st.after ? "Sejuk balik." : "Aircond buat hal?";
    var a = $("[data-after]"); a.setAttribute("aria-pressed", String(st.after)); a.textContent = st.after ? "Tengok masalah semula" : "Tengok lepas servis";
    $$("[name=hal]").forEach(function (r) { r.checked = r.value === st.hal; });
    $("[data-chat-1]").textContent = "Salam, aircond saya " + h.say + ". " + st.n + " unit, di " + (st.town || "Shah Alam") + ".";
    $("[data-chat-2]").textContent = "Salam. " + h.service + " untuk " + st.n + " unit, " + total + ". Sabtu pagi atau Ahad petang boleh?";
    $$("[data-towns] button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.textContent === st.town)); });
    $("[data-town-say]").textContent = st.town ? st.town + " sudah masuk dalam mesej anda." : "Tekan kawasan anda. Ia masuk terus dalam mesej.";
    $("[data-town-select]").value = st.town; $("[data-message]").textContent = message();
    try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }
  function redraw() { drawUnit(); $("#unit").getBoundingClientRect(); draw(); }

  // ---- Wire up ----
  $("[data-less]").innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>'; $("[data-more]").innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>';
  $$("[name=hal]").forEach(function (r) { r.addEventListener("change", function () { st.hal = r.value; st.after = false; redraw(); }); });
  $("[data-less]").addEventListener("click", function () { st.n--; draw(); }); $("[data-more]").addEventListener("click", function () { st.n++; draw(); });
  $("[data-after]").addEventListener("click", function () { st.after = !st.after; draw(); if (st.after && $("#unit").getBoundingClientRect().top < 60) $("#masalah").scrollIntoView(); }); // on a phone the unit is above the button: go and watch it cool
  TOWNS.forEach(function (t) {
    var b = document.createElement("button"); b.type = "button"; b.textContent = t; b.addEventListener("click", function () { st.town = st.town === t ? "" : t; draw(); }); $("[data-towns]").append(b);
    $("[data-town-select]").append(new Option(t, t));
  });
  $("[data-town-select]").prepend(new Option("Pilih kawasan", "")); $("[data-town-select]").addEventListener("change", function (e) { st.town = e.target.value; draw(); });
  $$("[data-part]").forEach(function (r) { var k = r.dataset.part; r.querySelector("th").insertAdjacentHTML("afterbegin", '<svg viewBox="' + (k === "tray" ? "0 -8 60 18" : k === "fan" ? "0 -4 150 44" : "0 9 150 44") + '" aria-hidden="true">' + part(k, k === "tray" ? 60 : 150) + "</svg>"); });

  var dlg = $("#wa"), copy = $("[data-copy]");
  $$("[data-wa]").forEach(function (b) { b.addEventListener("click", function () { copy.textContent = "Salin mesej"; draw(); dlg.showModal(); }); });
  $("[data-close]").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
  copy.addEventListener("click", function () {
    (navigator.clipboard ? navigator.clipboard.writeText(message()) : Promise.reject()).then(function () { copy.textContent = "Sudah disalin"; }, function () { copy.textContent = "Tekan lama untuk salin"; });
  });
  matchMedia("(min-width: 760px)").addEventListener("change", redraw);

  // The phone bar steps aside while the result, the last button or the footer is on screen.
  if ("IntersectionObserver" in window) {
    var on = [], io = new IntersectionObserver(function (es) { es.forEach(function (e) { on = on.filter(function (x) { return x !== e.target; }); if (e.isIntersecting) on.push(e.target); }); $(".dock").classList.toggle("away", on.length > 0); });
    [$(".hero"), $(".last"), $("footer")].forEach(function (e) { io.observe(e); });
  }
  redraw();
})();
