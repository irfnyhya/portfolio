/* Lapan Selipar: demo homestay site with a guest booking and an owner view.
   Everything stays in this browser (localStorage). Nothing is sent anywhere, and the
   WhatsApp message is only shown on screen, so a test booking never reaches a real person. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var STORE = "lapan-selipar-demo-v1", PIN = "1234";
  var RATES = { weekday: 320, weekend: 420, festive: 520 };
  var FESTIVE = [["2027-02-05", "2027-02-08"], ["2027-03-09", "2027-03-14"]];
  var MAX = 8, MAX_NIGHTS = 14, MONTHS = 6;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function get(store, k) { try { return JSON.parse(store.getItem(k)); } catch (e) { return null; } }
  function put(store, k, v) { try { store.setItem(k, JSON.stringify(v)); } catch (e) {} }

  // ---- Dates: plain YYYY-MM-DD strings, UTC maths ----
  function date(s) { return new Date(s + "T00:00:00Z"); }
  function iso(d) { return d.toISOString().slice(0, 10); }
  function plus(s, n) { var d = date(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
  function span(a, b) { var r = []; for (var d = a; d < b && r.length < 60; d = plus(d, 1)) r.push(d); return r; }
  var now = new Date();
  var TODAY = iso(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
  var LAST = (function () { var d = date(TODAY); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + MONTHS); d.setUTCDate(0); return iso(d); })();
  function kind(s) {
    if (FESTIVE.some(function (f) { return s >= f[0] && s <= f[1]; })) return "festive";
    var w = date(s).getUTCDay(); return w === 5 || w === 6 ? "weekend" : "weekday";
  }
  function sum(nights) { return nights.reduce(function (a, d) { return a + RATES[kind(d)]; }, 0); }
  function monthOf(s) { var a = date(TODAY), b = date(s); return (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth(); }
  function firstOf(i) { var d = date(TODAY); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + i); return iso(d); }

  // ---- Words ----
  function en() { return root.lang === "en"; }
  function t(ms, e) { return en() ? e : ms; }
  var DAY = [["Ahad", "Sun"], ["Isnin", "Mon"], ["Selasa", "Tue"], ["Rabu", "Wed"], ["Khamis", "Thu"], ["Jumaat", "Fri"], ["Sabtu", "Sat"]];
  var MON = [["Januari", "January"], ["Februari", "February"], ["Mac", "March"], ["April", "April"], ["Mei", "May"], ["Jun", "June"], ["Julai", "July"], ["Ogos", "August"], ["September", "September"], ["Oktober", "October"], ["November", "November"], ["Disember", "December"]];
  function L(p) { return p[en() ? 1 : 0]; }
  function nice(s) { var d = date(s); return L(DAY[d.getUTCDay()]) + ", " + d.getUTCDate() + " " + L(MON[d.getUTCMonth()]); }
  function rm(n) { return "RM " + n.toLocaleString("en-MY"); }
  function nights(n) { return t(n + " malam", n + (n > 1 ? " nights" : " night")); }
  function people(n) { return t(n + " orang", n + (n > 1 ? " people" : " person")); }

  // ---- Data ----
  function seed() {
    function b(ref, a, n, guests, name, status) { return { ref: ref, from: plus(TODAY, a), to: plus(TODAY, a + n), guests: guests, name: name, phone: "01x xxx xxxx", status: status }; }
    return { bookings: [
      b("LS-2041", 1, 2, 6, "Keluarga Contoh A", "confirmed"), b("LS-2057", 8, 2, 8, "Keluarga Contoh B", "confirmed"),
      b("LS-2063", 15, 3, 4, "Rombongan Contoh C", "new"), b("LS-2070", 29, 2, 7, "Keluarga Contoh D", "new")],
      closed: [plus(TODAY, 21), plus(TODAY, 22)] };
  }
  var data = get(localStorage, STORE);
  if (!data || !Array.isArray(data.bookings) || !Array.isArray(data.closed)) { data = seed(); save(); }
  function save() { put(localStorage, STORE, data); }
  function takenBy(s) { return data.bookings.filter(function (b) { return b.status !== "cancelled" && s >= b.from && s < b.to; })[0]; }
  function full(s) { return data.closed.indexOf(s) > -1 || !!takenBy(s); }

  // ---- The drawn house ----
  var SLIP = ["#2459d6", "#e8362a", "#0e8fb0", "#f2a900", "#e0559b", "#0c8f63", "#7b4bd1", "#ef6a1f"];
  function slipper(x, y, c, k) { // one pair from above, k = size
    function one(dx, r) {
      return '<g transform="translate(' + dx + ' 0) rotate(' + r + ')"><path d="M-15 -20C-15 -40 -9 -48 0 -48S15 -40 15 -20C15 -4 11 4 11 16C11 36 7 44 0 44S-11 36 -11 16C-11 4 -15 -4 -15 -20Z" fill="#fff"/>' +
        '<path d="M-10 -20C-10 -35 -6 -42 0 -42S10 -35 10 -20C10 -6 7 2 7 15C7 32 4 38 0 38S-7 32 -7 15C-7 2 -10 -6 -10 -20Z" fill="' + c + '" opacity=".16"/>' +
        '<path d="M-13 -2C-12 -16 -6 -26 0 -31C6 -26 12 -16 13 -2" fill="none" stroke="' + c + '" stroke-width="7" stroke-linecap="round"/></g>';
    }
    return '<g transform="translate(' + x + " " + y + ") scale(" + k + ')">' + one(-18, -5) + one(18, 5) + "</g>";
  }
  var HAIR = ["#1c1512", "#d9d6d0", "#2b1a12", "#1c1512", "#3a2416", "#1c1512", "#2b1a12", "#1c1512"];
  var SKIN = ["#c98d62", "#d9a47a", "#b87850", "#e0ad83", "#c98d62", "#d9a47a", "#b87850", "#e0ad83"];
  function head(x, y, i, r) {
    var long = i % 2 === 1;
    return '<g class="who" data-who="' + (i + 1) + '"><g transform="translate(' + x + " " + y + ") scale(" + r + ')">' +
      (long ? '<path d="M-23 18C-27 -8 -18 -24 0 -24S27 -8 23 18Z" fill="' + HAIR[i] + '"/>' : "") +
      '<circle r="18" fill="' + SKIN[i] + '"/><path d="M-19 1C-21 -14 -12 -22 0 -22S21 -14 19 1C13 -4 9 -9 5 -11C-2 -7 -12 -7 -19 1Z" fill="' + HAIR[i] + '"/>' +
      '<path d="M-11 4q4 4 8 0M3 4q4 4 8 0" fill="none" stroke="#1c1512" stroke-width="2" stroke-linecap="round"/></g></g>';
  }
  function bed(x, floor, w, a, pat, r) {
    var c = x + w / 2, top = floor - 62;
    return '<rect x="' + (x - 6) + '" y="' + (floor - 104) + '" width="' + (w + 12) + '" height="98" rx="10" fill="#7a4526"/>' +
      '<rect x="' + (x + 6) + '" y="' + (floor - 92) + '" width="' + (w / 2 - 10) + '" height="42" rx="12" fill="#fff"/><rect x="' + (c + 4) + '" y="' + (floor - 92) + '" width="' + (w / 2 - 10) + '" height="42" rx="12" fill="#fff"/>' +
      head(x + w * .27, floor - 73, a, r) + head(x + w * .73, floor - 73, a + 1, r) +
      '<path d="M' + x + " " + (floor - 6) + "V" + (top + 12) + "q" + w / 4 + " -20 " + w / 2 + " 0q" + w / 4 + " -20 " + w / 2 + " 0V" + (floor - 6) + 'Z" fill="url(#' + pat + ')"/>' +
      '<path d="M' + x + " " + floor + "v-8h" + w + 'v8" fill="#5b321a"/>';
  }
  function room(id, x, w, wall, inner) {
    return '<g><rect x="' + x + '" y="196" width="' + w + '" height="166" fill="' + wall + '"/>' + inner +
      '<rect class="dark" data-dark="' + id + '" x="' + x + '" y="196" width="' + w + '" height="166" fill="#0b2a24"/></g>';
  }
  function win(x, y) { return '<rect x="' + x + '" y="' + y + '" width="46" height="42" fill="#0f3d33"/><circle cx="' + (x + 32) + '" cy="' + (y + 14) + '" r="6" fill="#fff3c4"/><path d="M' + (x + 23) + " " + y + 'v42" stroke="#fff" stroke-width="4"/>'; }
  function ac(x, y) { return '<rect x="' + x + '" y="' + y + '" width="52" height="16" rx="4" fill="#fff"/><path d="M' + (x + 6) + " " + (y + 11) + 'h40" stroke="#a9c9c0" stroke-width="3"/>'; }
  function car(cls, x, y, c) {
    return '<g class="' + cls + '"><g transform="translate(' + x + " " + y + ')"><path d="M4 -22C2 -44 8 -52 28 -55L52 -84C56 -89 62 -91 70 -91H122C131 -91 137 -88 143 -81L164 -56C176 -53 180 -46 180 -34V-22C180 -17 177 -14 172 -14H12C7 -14 4 -17 4 -22Z" fill="' + c + '"/>' +
      '<path d="M44 -56L63 -79H90V-56ZM98 -56V-79H122C127 -79 130 -77 133 -74L148 -56Z" fill="#0f3d33"/><path d="M6 -40h12v9H5ZM170 -42h9v11h-9Z" fill="#fff3c4"/>' +
      '<circle cx="42" cy="-15" r="16" fill="#1a1a1a"/><circle cx="42" cy="-15" r="7" fill="#d5ded9"/><circle cx="142" cy="-15" r="16" fill="#1a1a1a"/><circle cx="142" cy="-15" r="7" fill="#d5ded9"/></g></g>';
  }
  function drawHouse() {
    var s = '<svg viewBox="0 0 940 720" aria-hidden="true" focusable="false"><defs>' +
      '<pattern id="p1" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#a3221b"/><path d="M0 6h26M0 17h26" stroke="#f2a900" stroke-width="3"/><path d="M6 0v26M17 0v26" stroke="#fff" stroke-width="2" opacity=".7"/></pattern>' +
      '<pattern id="p2" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#1c479f"/><path d="M0 8h26M8 0v26" stroke="#bfe3d8" stroke-width="5"/><path d="M0 20h26M20 0v26" stroke="#fff" stroke-width="2"/></pattern>' +
      '<pattern id="p3" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" fill="#0c7a56"/><path d="M0 7h26M7 0v26" stroke="#f7d65b" stroke-width="3"/><path d="M0 19h26M19 0v26" stroke="#083f2d" stroke-width="5"/></pattern>' +
      '<pattern id="p4" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#e0559b"/><circle cx="8" cy="8" r="4" fill="#fff"/><circle cx="23" cy="22" r="4" fill="#f7d65b"/></pattern></defs>';
    // palm behind, roof, shell
    s += '<path d="M862 566C858 430 862 330 846 236" stroke="#6a4a2c" stroke-width="15" fill="none"/><g fill="#0c7a56"><path d="M846 238C820 190 780 186 748 208C786 206 818 220 846 238Z"/><path d="M846 238C838 180 868 150 900 146C880 172 866 206 846 238Z"/><path d="M846 238C816 170 788 150 760 146C796 142 838 176 846 238Z"/><path d="M846 238C868 208 908 212 930 250C902 232 872 230 846 238Z"/><path d="M846 238C812 238 786 262 780 292C800 266 824 248 846 238Z"/></g>';
    s += '<path d="M236 190L330 66H760L862 190Z" fill="#c2412d"/><path d="M299 107H794M268 148H828" stroke="#a3331f" stroke-width="7"/><path d="M318 62h456v15H318Z" fill="#8f2b1b"/>';
    s += '<rect x="262" y="186" width="574" height="380" fill="#fff"/>';
    // upstairs
    s += room("a", 272, 182, "#ffd97a", ac(290, 212) + win(388, 212) + bed(296, 362, 134, 0, "p1", 1));
    s += room("b", 462, 182, "#ffc9b8", ac(480, 212) + win(578, 212) + bed(486, 362, 134, 2, "p2", 1));
    s += room("c", 652, 174, "#bfe3d8", ac(668, 212) + win(764, 212) + bed(672, 362, 134, 4, "p3", .82));
    // downstairs: living room and kitchen
    s += '<rect x="272" y="374" width="348" height="186" fill="#ffe9ad"/><rect x="628" y="374" width="198" height="186" fill="#cfeadf"/>';
    s += '<path d="M446 374v34" stroke="#0f3d33" stroke-width="3"/><path d="M414 440C414 418 428 406 446 406S478 418 478 440Z" fill="#c98a3a"/><path d="M424 432h44M432 420h28" stroke="#8f5b1f" stroke-width="3"/>';
    s += '<rect x="290" y="458" width="84" height="54" rx="4" fill="#0f3d33"/><path d="M298 504l20-26 14 15 10-11 24 22Z" fill="#6cc3a8"/>';
    s += '<rect x="286" y="516" width="92" height="38" fill="#7a4526"/><path d="M332 522v26M286 556h12M366 556h12" stroke="#5b321a" stroke-width="4"/><path d="M392 556h84" stroke="#c2412d" stroke-width="8"/>';
    s += '<g class="sofa"><rect x="500" y="452" width="112" height="60" rx="14" fill="#0c7a56"/><rect x="488" y="484" width="136" height="54" rx="14" fill="#0f5e46"/><path d="M500 538v18M610 538v18" stroke="#5b321a" stroke-width="7"/></g>';
    s += '<g class="toto" data-toto><rect x="290" y="520" width="186" height="34" rx="12" fill="#fff"/><rect x="296" y="500" width="62" height="32" rx="12" fill="#fff"/><rect x="408" y="500" width="62" height="32" rx="12" fill="#fff"/>' + head(327, 512, 6, .95) + head(439, 512, 7, .8) + '<path d="M290 556v-18q46 -20 93 0q46 -20 93 0v18Z" fill="url(#p4)"/></g>';
    s += '<rect x="766" y="430" width="50" height="126" rx="6" fill="#fff"/><path d="M766 474h50M776 444v18M776 486v26" stroke="#8fb8ac" stroke-width="4"/>';
    s += '<rect x="638" y="496" width="118" height="60" fill="#c98a3a"/><rect x="632" y="488" width="128" height="10" fill="#7a4526"/><path d="M697 504v46" stroke="#7a4526" stroke-width="4"/><rect x="652" y="456" width="44" height="32" rx="9" fill="#fff"/><path d="M660 456q14 -14 28 0" fill="#e8362a"/><circle cx="674" cy="474" r="5" fill="#e8362a"/><path d="M712 488v-22h30v22ZM742 472h10" fill="#1c479f" stroke="#1c479f" stroke-width="4"/>';
    s += '<g class="steam"><path d="M667 444q-6 -10 0 -18t0 -18M682 444q-6 -10 0 -18t0 -18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>';
    s += '<path d="M638 394h112v8H638Z" fill="#7a4526"/><rect x="648" y="376" width="16" height="18" fill="#e8362a"/><rect x="670" y="380" width="22" height="14" fill="#f2a900"/><rect x="700" y="374" width="14" height="20" fill="#0c7a56"/>';
    // porch
    s += '<path d="M6 392H266V412H6Z" fill="#c2412d"/><path d="M20 412h12v154H20Z" fill="#fff"/>';
    s += car("car2", 6, 552, "#f5f5f0") + car("car1", 74, 568, "#e8362a");
    // step and slippers
    s += '<rect y="560" width="940" height="160" fill="#0f3d33"/><path d="M262 560h574v14H262Z" fill="#8fb8ac"/>';
    for (var i = 0; i < 8; i++) s += '<g class="slip" data-slip="' + (i + 1) + '" style="--i:' + i + '">' + slipper(70 + i * 114, 644 + (i % 2) * 8, SLIP[i], [1, .94, 1, .92, .74, .8, .96, .7][i]) + "</g>";
    $("#house").innerHTML = s + "</svg>";
    var f = '<svg viewBox="30 0 846 110">'; for (i = 0; i < 8; i++) f += slipper(66 + i * 110, 56, SLIP[i], 1); $("[data-foot-slip]").innerHTML = f + "</svg>";
  }

  // ---- State ----
  var draft = get(sessionStorage, STORE) || {};
  var from = draft.from || "", to = draft.to || "", guests = draft.guests || 4;
  if (from && (from < TODAY || (to && span(from, to).some(full)))) { from = ""; to = ""; }
  var picking = !!from && !to, view = from ? monthOf(from) : monthOf(plus(TODAY, 4)), focusDay = from, result = null, errs = {}, formErr = "";

  function problem() {
    if (!from) return t("Pilih malam pertama dalam kalendar.", "Pick your first night in the calendar.");
    if (!to) return t("Sekarang pilih hari keluar.", "Now pick the day you leave.");
    var n = span(from, to);
    if (n.some(full)) return t("Ada malam yang sudah penuh. Pilih tarikh lain.", "Some of those nights are taken. Pick other dates.");
    if (n.length > MAX_NIGHTS) return t("Paling lama " + MAX_NIGHTS + " malam.", MAX_NIGHTS + " nights at most.");
    return "";
  }
  function fitText(n) {
    var cars = n > 4 ? t("Dua kereta muat dalam pagar.", "Two cars fit inside the gate.") : t("Parkir dalam pagar.", "Park inside the gate.");
    var s = [
      t("Bilik utama untuk anda. Rumah ini besar sikit untuk seorang.", "The main bedroom is yours. It’s a big house for one."),
      t("Berdua di bilik utama. Dua bilik lagi kosong.", "Two in the main bedroom. The other two stay empty."),
      t("Dua di bilik utama, seorang di bilik dua.", "Two in the main bedroom, one in bedroom two."),
      t("Dua bilik penuh. Bilik tiga boleh letak beg.", "Two bedrooms full. Use the third for bags."),
      t("Seorang dapat bilik tiga sendiri.", "One gets bedroom three to themselves."),
      t("Tiga bilik penuh. Semua dapat katil.", "All three bedrooms full. Everyone gets a bed."),
      t("Semua katil penuh, seorang tidur atas toto di ruang tamu.", "Every bed is taken, and one sleeps on a toto in the living room."),
      t("Penuh! Enam di katil, dua atas toto di ruang tamu.", "Full house! Six in beds, two on totos in the living room.")][n - 1];
    return s + " " + cars;
  }

  function draw() {
    // house
    $$("[data-slip]").forEach(function (g) { g.classList.toggle("on", Number(g.dataset.slip) <= guests); });
    $$("[data-who]").forEach(function (g) { g.classList.toggle("on", Number(g.dataset.who) <= guests); });
    $$("[data-dark]").forEach(function (g) { g.classList.toggle("off", guests > { a: 0, b: 2, c: 4 }[g.dataset.dark]); });
    $("[data-toto]").classList.toggle("on", guests > 6); $(".car2").classList.toggle("on", guests > 4);
    $("#house").setAttribute("aria-label", t("Rumah dipotong separuh. ", "A house cut open. ") + fitText(guests));
    $("[data-fit]").textContent = fitText(guests);
    $("[data-hero-book]").textContent = t("Tempah untuk " + people(guests), "Book for " + people(guests));
    $$("[data-guests]").forEach(function (o) { o.textContent = guests; });
    $$("[data-less]").forEach(function (b) { b.disabled = guests <= 1; b.setAttribute("aria-label", t("Kurang seorang", "One fewer")); });
    $$("[data-more]").forEach(function (b) { b.disabled = guests >= MAX; b.setAttribute("aria-label", t("Tambah seorang", "One more")); });

    // booking panel
    var bad = problem(), n = bad ? [] : span(from, to), when = $("[data-when]"), lines = $("[data-lines]");
    when.replaceChildren();
    [[t("Masuk", "In"), from, t("dari 3 petang", "from 3 pm")], [t("Keluar", "Out"), to, t("sebelum 12 tengah hari", "by 12 noon")]].forEach(function (r) {
      var d = el("div"); d.append(el("dt", "", r[0]), el("dd", "", r[1] ? nice(r[1]) : t("Belum pilih", "Not chosen"))); if (r[1]) d.append(el("dd", "sm", r[2])); when.append(d);
    });
    lines.replaceChildren();
    if (!bad) {
      var names = { weekday: t("biasa", "weekday"), weekend: t("hujung minggu", "weekend"), festive: t("perayaan", "festive") };
      ["weekday", "weekend", "festive"].forEach(function (k) {
        var c = n.filter(function (d) { return kind(d) === k; }).length; if (!c) return;
        var p = el("p"); p.append(el("span", "", nights(c) + " " + names[k] + " × " + rm(RATES[k])), el("span", "", rm(c * RATES[k]))); lines.append(p);
      });
      var s = el("p", "sum"); s.append(el("span", "", t("Jumlah contoh", "Sample total")), el("span", "", rm(sum(n)))); lines.append(s);
    } else if (from && to) lines.append(el("p", "err", bad));
    $("[data-send]").textContent = bad ? t("Pilih tarikh dulu", "Pick dates first") : t("Hantar tempahan", "Send booking");
    $$("[data-err]").forEach(function (p) {
      var k = p.dataset.err, m = k === "form" ? formErr : !errs[k] ? "" : k === "name" ? t("Tulis nama anda.", "Enter your name.") : t("Semak nombor ini, contoh 012 345 6789.", "Check this number, for example 012 345 6789.");
      p.textContent = m; if (k !== "form") $("[data-form]").elements[k].setAttribute("aria-invalid", String(!!m));
    });
    var dock = $("[data-dock]"); dock.replaceChildren();
    if (bad) dock.append(el("strong", "", t("Dari ", "From ") + rm(RATES.weekday)), el("span", "", t("semalam, satu rumah", "a night, whole house")));
    else dock.append(el("strong", "", rm(sum(n))), el("span", "", nights(n.length) + ", " + people(guests)));
    $("[data-dock-btn]").textContent = t("Tempah", "Book");
    put(sessionStorage, STORE, { from: from, to: to, guests: guests });
  }
  function setGuests(n) { guests = Math.min(MAX, Math.max(1, n)); draw(); }

  // ---- Calendars ----
  function grid(i, cell) {
    var first = firstOf(i), d0 = date(first), box = el("div", "month"), g = el("div", "days");
    box.append(el("h3", "", L(MON[d0.getUTCMonth()]) + " " + d0.getUTCFullYear()), g);
    t("Is Se Ra Kh Ju Sa Ah", "Mo Tu We Th Fr Sa Su").split(" ").forEach(function (d) { var s = el("span", "", d); s.setAttribute("aria-hidden", "true"); g.append(s); });
    var count = new Date(Date.UTC(d0.getUTCFullYear(), d0.getUTCMonth() + 1, 0)).getUTCDate();
    for (var k = 0; k < count; k++) {
      var b = el("button", "", k + 1), s = plus(first, k); b.type = "button"; b.dataset.day = s; b.tabIndex = -1;
      if (!k) b.style.gridColumnStart = (d0.getUTCDay() + 6) % 7 + 1;
      cell(b, s); g.append(b);
    }
    return box;
  }
  // You may leave on the morning of a taken night, if every night before it is free.
  function canEnd(s) { return picking && s > from && s <= LAST && !span(from, s).some(full); }
  function seen(box) { return $$("[data-day]", box).filter(function (b) { return b.offsetParent !== null; }); }
  function rove(box, move, want) {
    var list = seen(box), x = list.filter(function (b) { return b.dataset.day === want; })[0] || list.filter(function (b) { return b.getAttribute("aria-disabled") !== "true"; })[0] || list[0];
    if (x) { x.tabIndex = 0; if (move) x.focus({ preventScroll: true }); }
  }
  function arrows(b, p, n, v) {
    p.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'; n.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    p.disabled = v <= 0; n.disabled = v >= MONTHS - 1;
    p.setAttribute("aria-label", t("Bulan sebelum", "Previous month")); n.setAttribute("aria-label", t("Bulan depan", "Next month"));
  }
  function calendar(move) {
    var box = $("[data-months]"); view = Math.min(view, MONTHS - 1);
    function cell(b, s) {
      var past = s < TODAY || s > LAST, f = full(s), end = s === from || s === to;
      b.classList.toggle("past", past); b.classList.toggle("full", f && !past); b.classList.toggle("end", end);
      b.classList.toggle("mid", !!to && s > from && s < to); b.classList.toggle("fest", !past && !f && kind(s) === "festive");
      if (!past && !f) b.append(el("small", "", RATES[kind(s)]));
      if (past || (f && !canEnd(s))) b.setAttribute("aria-disabled", "true");
      if (end) b.setAttribute("aria-pressed", "true");
      b.setAttribute("aria-label", nice(s) + (past ? "" : f ? t(", penuh", ", taken") : ", " + rm(RATES[kind(s)])));
    }
    box.replaceChildren(grid(view, cell)); if (view + 1 < MONTHS) box.append(grid(view + 1, cell));
    rove(box, move, focusDay); arrows(null, $("[data-prev]"), $("[data-next]"), view);
    $("[data-hint]").textContent = picking ? t("Hari keluar?", "Leaving on?") : from ? t("Tekan tarikh lain untuk tukar", "Tap another date to change") : t("Malam pertama?", "First night?");
  }
  function pick(s) {
    if (s < TODAY || s > LAST) return;
    if (canEnd(s)) { to = s; picking = false; } else if (!full(s)) { from = s; to = ""; picking = true; } else return;
    focusDay = s; formErr = ""; draw(); calendar(true);
  }
  function keys(box, go) {
    box.addEventListener("keydown", function (e) {
      var b = e.target.closest("[data-day]"), st = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!b || !st) return;
      e.preventDefault(); var n = plus(b.dataset.day, st); if (n >= TODAY && n <= LAST) go(n);
    });
  }
  function toCalendar() { $("#tempah").scrollIntoView(); var x = $('[data-months] [tabindex="0"]'); if (x) x.focus({ preventScroll: true }); }

  // ---- Send a booking ----
  var wrong = { name: function (v) { return v.trim().length < 2; }, phone: function (v) { var n = v.replace(/\D/g, "").length; return !/^\+?[\d\s()-]+$/.test(v.trim()) || n < 9 || n > 13; } };
  function submit(e) {
    e.preventDefault(); var f = $("[data-form]").elements;
    if (problem()) { formErr = problem(); draw(); return toCalendar(); }
    errs = { name: wrong.name(f.name.value), phone: wrong.phone(f.phone.value) }; formErr = "";
    if (errs.name || errs.phone) { draw(); f[errs.name ? "name" : "phone"].focus(); return; }
    var ref; do { ref = "LS-" + (3000 + Math.floor(Math.random() * 6999)); } while (data.bookings.some(function (b) { return b.ref === ref; }));
    result = { ref: ref, from: from, to: to, guests: guests, name: f.name.value.trim(), phone: f.phone.value.trim(), status: "new" };
    data.bookings.push(result); save(); $("[data-form]").reset(); from = to = focusDay = ""; picking = false;
    draw(); calendar(); done(); var d = $("[data-done]"); d.focus({ preventScroll: true }); d.scrollIntoView({ block: "start" });
  }
  function message(b) {
    var n = span(b.from, b.to), cars = b.guests > 4 ? 2 : 1;
    return t("Salam, saya nak tempah Lapan Selipar.", "Hi, I’d like to book Lapan Selipar.") + "\n" + t("Masuk: ", "In: ") + nice(b.from) + "\n" + t("Keluar: ", "Out: ") + nice(b.to) + "\n" + people(b.guests) + ", " + t(cars + " kereta", cars + (cars > 1 ? " cars" : " car")) + "\n" + t("Jumlah: ", "Total: ") + rm(sum(n)) + "\n" + t("Rujukan: ", "Reference: ") + b.ref + "\n" + b.name;
  }
  function done() {
    var box = $("[data-done]"); $("[data-form]").hidden = !!result; box.hidden = !result; box.replaceChildren(); if (!result) return;
    var again = el("button", "btn", t("Buat tempahan lain", "Make another booking")), own = el("a", "text-link", t("Tengok di paparan tuan rumah", "See it in the owner view")); own.href = "#tuan-rumah"; again.type = "button";
    again.addEventListener("click", function () { result = null; done(); toCalendar(); });
    var r = el("p", "ref", t("Nombor tempahan ", "Booking number ")); r.append(el("strong", "", result.ref));
    box.append(el("h3", "", t("Tarikh anda dipegang", "Your dates are held")), r, el("p", "", t("Mesej WhatsApp ini sudah siap ditulis. Ini demo, jadi ia tidak dihantar.", "This WhatsApp message is ready to go. This is a demo, so it isn’t sent.")), el("p", "bubble", message(result)), again, own);
  }

  // ---- Owner view ----
  var oview = monthOf(plus(TODAY, 4)), ofocus = "", oerr = false;
  function owner(move) {
    var box = $("#owner"); box.replaceChildren();
    if (!get(sessionStorage, STORE + "-in")) {
      var f = el("form", "pin"), lab = el("label", "field"), inp = el("input"); inp.type = "password"; inp.inputMode = "numeric"; inp.maxLength = 4; inp.autocomplete = "off"; inp.name = "pin";
      lab.append(el("span", "", "PIN"), inp); var er = el("p", "err", oerr ? t("PIN salah. Cuba 1234.", "Wrong PIN. Try 1234.") : ""); er.setAttribute("role", "alert");
      f.append(el("h1", "", t("Tuan rumah", "Owner")), el("p", "", t("Ini demo. PIN ialah 1234.", "This is a demo. The PIN is 1234.")), lab, er, el("button", "btn big", t("Masuk", "Open")));
      f.addEventListener("submit", function (e) { e.preventDefault(); if (inp.value === PIN) { put(sessionStorage, STORE + "-in", 1); oerr = false; } else oerr = true; owner(); var x = $("#owner h1, #owner input"); if (oerr) $("#owner input").focus(); else { x.tabIndex = -1; x.focus(); } });
      box.append(f); return;
    }
    var live = data.bookings.filter(function (b) { return b.status !== "cancelled" && b.to > TODAY; }).sort(function (a, b) { return a.status !== b.status ? (a.status === "new" ? -1 : 1) : a.from < b.from ? -1 : 1; }); // new ones first: they need an answer
    var fresh = live.filter(function (b) { return b.status === "new"; }).length;
    var headr = el("div", "o-head"), out = el("button", "text-link", t("Keluar", "Log out")), rs = el("button", "text-link", t("Reset demo", "Reset demo"));
    out.type = rs.type = "button"; out.addEventListener("click", function () { sessionStorage.removeItem(STORE + "-in"); location.hash = "#mula"; });
    rs.addEventListener("click", function () { data = seed(); save(); result = null; done(); draw(); calendar(); owner(); });
    headr.append(el("h1", "", fresh ? t(fresh + " tempahan tunggu jawapan", fresh + (fresh > 1 ? " bookings to answer" : " booking to answer")) : t("Semua sudah dijawab", "All answered")), rs, out);

    var list = el("section", "o-list"); list.append(el("h2", "", t("Siapa datang", "Who’s coming")));
    if (!live.length) list.append(el("p", "", t("Belum ada tempahan.", "No bookings yet.")));
    live.forEach(function (b) {
      var a = el("article", b.status), n = span(b.from, b.to), slips = el("div", "o-slips"), act = el("div", "o-act");
      var s = '<svg viewBox="0 0 440 60" aria-hidden="true">'; for (var i = 0; i < b.guests; i++) s += slipper(28 + i * 54, 31, SLIP[i], .54); slips.innerHTML = s + "</svg>";
      a.append(el("p", "o-status", b.status === "new" ? t("Baru", "New") : t("Disahkan", "Confirmed")), el("h3", "", nice(b.from)), el("p", "", nights(n.length) + ", " + people(b.guests) + ", " + rm(sum(n))), slips, el("p", "sm", b.name + ", " + b.phone), el("p", "sm", b.ref), act);
      function button(cls, text, st) { var x = el("button", cls, text); x.type = "button"; x.setAttribute("aria-label", text + ", " + b.name); x.addEventListener("click", function () { b.status = st; save(); draw(); calendar(); owner(); var h = $("#owner h1"); h.tabIndex = -1; h.focus({ preventScroll: true }); }); act.append(x); }
      if (b.status === "new") button("btn", t("Sahkan", "Confirm"), "confirmed"); button("text-link", t("Batalkan", "Cancel"), "cancelled"); list.append(a);
    });

    var c = el("section", "o-cal"), hd = el("div", "cal-head"), p = el("button"), nx = el("button"), m = el("div", "months one"); p.type = nx.type = "button";
    arrows(null, p, nx, oview); hd.append(p, el("p", "", t("Tekan tarikh untuk tutup atau buka", "Tap a date to close or open it")), nx);
    m.append(grid(oview, function (x, s) {
      var b = takenBy(s), shut = data.closed.indexOf(s) > -1, past = s < TODAY || s > LAST;
      x.classList.toggle("past", past); x.classList.toggle("o-booked", !!b && !past); x.classList.toggle("o-shut", shut && !past);
      if (!past) x.append(el("small", "", b ? people(b.guests).replace(" orang", " org").replace(/ (people|person)/, " ppl") : shut ? t("tutup", "closed") : "")); if (past || b) x.setAttribute("aria-disabled", "true"); x.setAttribute("aria-pressed", String(shut));
      x.setAttribute("aria-label", nice(s) + ", " + (b ? t("ditempah ", "booked by ") + b.name : shut ? t("ditutup", "closed") : t("buka", "open")));
    }));
    p.addEventListener("click", function () { oview--; owner(); }); nx.addEventListener("click", function () { oview++; owner(); });
    m.addEventListener("click", function (e) {
      var x = e.target.closest("[data-day]"); if (!x) return; var s = x.dataset.day; if (s < TODAY || s > LAST || takenBy(s)) return;
      var i = data.closed.indexOf(s); if (i > -1) data.closed.splice(i, 1); else data.closed.push(s);
      if (from && to && span(from, to).some(full)) { from = to = ""; picking = false; } save(); draw(); calendar(); ofocus = s; owner(true);
    });
    keys(m, function (n) { ofocus = n; oview = monthOf(n); owner(true); });
    c.append(el("h2", "", t("Kalendar", "Calendar")), hd, m, el("p", "note", t("Tarikh yang ditutup terus nampak penuh di halaman tetamu.", "Dates you close show as taken on the guest page at once.")));
    var back = el("a", "text-link", t("Kembali ke halaman tetamu", "Back to the guest page")); back.href = "#mula"; c.append(back);
    box.append(headr, list, c); rove(m, move, ofocus);
  }

  // ---- Moving between guest and owner view (works with back and refresh) ----
  function route() {
    var o = location.hash === "#tuan-rumah"; $("#owner").hidden = !o; $("#guest").hidden = o;
    $$("[data-guest-only]").forEach(function (e) { e.hidden = o; }); var k = $("[data-owner-link]"); k.href = o ? "#mula" : "#tuan-rumah"; k.dataset.ms = o ? "Halaman tetamu" : "Paparan tuan rumah"; k.dataset.en = o ? "Guest page" : "Owner view"; k.textContent = t(k.dataset.ms, k.dataset.en);
    if (o) { owner(); scrollTo(0, 0); } else { calendar(); var x = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (x && wasOwner) x.scrollIntoView(); }
    wasOwner = o;
  }
  var wasOwner = false;

  function setLang(l) {
    root.lang = l; put(localStorage, STORE + "-lang", l);
    $$("[data-en]").forEach(function (e) { if (e.dataset.ms == null) e.dataset.ms = e.textContent; e.textContent = l === "en" ? e.dataset.en : e.dataset.ms; });
    $$("[data-en-alt]").forEach(function (e) { if (e.dataset.msAlt == null) e.dataset.msAlt = e.alt; e.alt = l === "en" ? e.dataset.enAlt : e.dataset.msAlt; });
    $$("[data-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === l)); });
    document.title = t("Lapan Selipar, homestay di Melaka (demo)", "Lapan Selipar, a homestay in Melaka (demo)");
    draw(); calendar(); done(); if (!$("#owner").hidden) owner();
  }

  // ---- Wire up ----
  drawHouse(); $("#house").getBoundingClientRect(); // lay the empty house out first, so the first guests walk in
  $$("[data-less]").forEach(function (b) { b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>'; b.addEventListener("click", function () { setGuests(guests - 1); }); });
  $$("[data-more]").forEach(function (b) { b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>'; b.addEventListener("click", function () { setGuests(guests + 1); }); });
  $("[data-prev]").addEventListener("click", function () { view--; calendar(); });
  $("[data-next]").addEventListener("click", function () { view++; calendar(); });
  $("[data-months]").addEventListener("click", function (e) { var b = e.target.closest("[data-day]"); if (b) pick(b.dataset.day); });
  keys($("[data-months]"), function (n) { focusDay = n; var m = monthOf(n), shown = $$("[data-months] .month").filter(function (x) { return x.offsetParent !== null; }).length; if (m < view) view = m; else if (m >= view + shown) view = m - shown + 1; calendar(true); });
  $("[data-form]").addEventListener("submit", submit);
  ["name", "phone"].forEach(function (k) { $("[data-form]").elements[k].addEventListener("input", function (e) { if (errs[k] && !wrong[k](e.target.value)) { errs[k] = false; draw(); } }); });
  $$("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); }); });
  addEventListener("hashchange", route);
  var q = new URLSearchParams(location.search).get("lang");
  setLang(q === "en" || q === "ms" ? q : get(localStorage, STORE + "-lang") === "en" ? "en" : "ms"); route();
  if (matchMedia("(max-width: 899px)").addEventListener) matchMedia("(max-width: 899px)").addEventListener("change", function () { calendar(); });

  // The phone bar steps aside while the hero button or the booking form is on screen.
  if ("IntersectionObserver" in window) {
    var on = []; var io = new IntersectionObserver(function (es) { es.forEach(function (e) { on = on.filter(function (x) { return x !== e.target; }); if (e.isIntersecting) on.push(e.target); }); $(".dock").classList.toggle("away", on.length > 0); });
    [$("[data-hero-book]"), $("#tempah"), $("footer")].forEach(function (e) { io.observe(e); });
  }
  setTimeout(function () { root.classList.add("ready"); }, 900);
})();
