/* DETECTA store — cart, catalogue rendering, checkout. No framework, no build step. */
(function () {
  "use strict";
  var KEY = "detecta_cart_v1";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return "\u20B9" + new Intl.NumberFormat("en-IN").format(n); };

  /* ---------- product art (line art, one style, no stock photos) ---------- */
  function art(p, big) {
    var s = big ? 1 : 0.94, a = "#E4572E", k = "#0B1215", g = "#C9D3D8", f = "#FFFFFF";
    var body = {
      handheld:
        '<rect x="62" y="26" width="76" height="132" rx="14" fill="' + f + '" stroke="' + k + '" stroke-width="3"/>' +
        '<rect x="72" y="40" width="56" height="38" rx="5" fill="' + k + '"/>' +
        '<rect x="78" y="47" width="30" height="5" rx="2.5" fill="' + a + '"/>' +
        '<rect x="78" y="57" width="44" height="4" rx="2" fill="#5D6E77"/>' +
        '<rect x="78" y="65" width="20" height="4" rx="2" fill="#5D6E77"/>' +
        '<circle cx="86" cy="96" r="8" fill="' + a + '"/><circle cx="114" cy="96" r="8" fill="none" stroke="' + g + '" stroke-width="3"/>' +
        '<rect x="78" y="116" width="44" height="6" rx="3" fill="' + g + '"/>' +
        '<rect x="78" y="128" width="30" height="6" rx="3" fill="' + g + '"/>' +
        '<path d="M88 26h24v-9a12 12 0 0 0-24 0z" fill="' + a + '"/>',
      fixed:
        '<rect x="66" y="40" width="68" height="104" rx="10" fill="' + f + '" stroke="' + k + '" stroke-width="3"/>' +
        '<circle cx="100" cy="72" r="18" fill="none" stroke="' + a + '" stroke-width="4"/>' +
        '<circle cx="100" cy="72" r="7" fill="' + a + '"/>' +
        '<rect x="82" y="102" width="36" height="6" rx="3" fill="' + g + '"/>' +
        '<rect x="82" y="114" width="24" height="6" rx="3" fill="' + g + '"/>' +
        '<path d="M100 144v18" stroke="' + k + '" stroke-width="3"/><circle cx="100" cy="168" r="6" fill="' + a + '"/>',
      calibration:
        '<rect x="40" y="70" width="120" height="66" rx="8" fill="' + f + '" stroke="' + k + '" stroke-width="3"/>' +
        '<rect x="52" y="82" width="20" height="42" rx="3" fill="#EDF1F3" stroke="' + g + '"/>' +
        '<rect x="78" y="82" width="20" height="42" rx="3" fill="#EDF1F3" stroke="' + g + '"/>' +
        '<rect x="104" y="82" width="20" height="42" rx="3" fill="#EDF1F3" stroke="' + g + '"/>' +
        '<rect x="130" y="82" width="20" height="42" rx="3" fill="' + a + '" opacity=".18" stroke="' + a + '"/>' +
        '<rect x="52" y="52" width="96" height="10" rx="5" fill="' + k + '"/>',
      accessory:
        '<path d="M70 44h60v22H70z" fill="' + f + '" stroke="' + k + '" stroke-width="3"/>' +
        '<path d="M100 66v26" stroke="' + k + '" stroke-width="3"/>' +
        '<path d="M84 92h32l-8 40H92z" fill="' + a + '" opacity=".9"/>' +
        '<path d="M92 132h16v26H92z" fill="' + k + '" opacity=".85"/>' +
        '<circle cx="100" cy="164" r="8" fill="none" stroke="' + a + '" stroke-width="4"/>',
      controller:
        '<rect x="42" y="46" width="116" height="92" rx="8" fill="' + f + '" stroke="' + k + '" stroke-width="3"/>' +
        '<rect x="54" y="58" width="92" height="30" rx="4" fill="' + k + '"/>' +
        '<rect x="60" y="66" width="34" height="5" rx="2.5" fill="' + a + '"/>' +
        '<rect x="60" y="76" width="56" height="4" rx="2" fill="#5D6E77"/>' +
        '<circle cx="64" cy="106" r="7" fill="' + a + '"/><circle cx="88" cy="106" r="7" fill="' + g + '"/>' +
        '<circle cx="112" cy="106" r="7" fill="' + g + '"/><circle cx="136" cy="106" r="7" fill="' + g + '"/>' +
        '<rect x="54" y="122" width="92" height="6" rx="3" fill="#EDF1F3"/>'
    };
    return '<svg viewBox="0 0 200 200" role="img" aria-label="' + p.name + '" xmlns="http://www.w3.org/2000/svg">' +
      '<rect width="200" height="200" fill="none"/>' + (body[p.cat] || body.handheld) + "</svg>";
  }

  /* ---------- cart ---------- */
  function read() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function write(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} paintCount(); }
  function count() { var c = read(), n = 0; for (var k in c) n += c[k]; return n; }
  function items() {
    var c = read(), out = [];
    PRODUCTS.forEach(function (p) { if (c[p.id]) out.push({ p: p, q: c[p.id] }); });
    return out;
  }
  function subtotal() { return items().reduce(function (t, i) { return t + i.p.price * i.q; }, 0); }
  function paintCount() {
    $$(".cart-n").forEach(function (el) {
      var n = count(); el.textContent = n; el.classList.toggle("on", n > 0);
    });
  }
  function toast(msg) {
    var t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("on");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("on"); }, 2200);
  }
  function add(id, q) {
    var c = read(); c[id] = (c[id] || 0) + (q || 1); write(c);
    var p = PRODUCTS.filter(function (x) { return x.id === id; })[0];
    toast((p ? p.name.split(" ")[0] + " added" : "Added") + " to cart");
  }
  function setQty(id, q) {
    var c = read();
    if (q <= 0) delete c[id]; else c[id] = q;
    write(c);
  }

  /* ---------- shared chrome ---------- */
  function paintHeader() {
    paintCount();
    $$("[data-add]").forEach(function (b) {
      b.addEventListener("click", function (e) { e.preventDefault(); add(b.getAttribute("data-add"), 1); });
    });
  }

  /* ---------- product card ---------- */
  function card(p) {
    var low = p.stock <= 6;
    return '<article class="pcard">' +
      '<a class="pcard__art" href="product.html?id=' + p.id + '" aria-label="' + p.name + '">' + art(p) + "</a>" +
      '<div class="pcard__b">' +
        '<span class="pcard__tag">' + p.tag + "</span>" +
        '<h3><a href="product.html?id=' + p.id + '">' + p.name + "</a></h3>" +
        '<p class="pcard__spec">' + p.gases.join(" \u00B7 ") + " \u00B7 " + p.ip + "</p>" +
        '<div class="pcard__foot"><div class="price">' + money(p.price) + (p.mrp ? "<s>" + money(p.mrp) + "</s>" : "") + "</div>" +
        '<button class="btn btn--p btn--sm" data-add="' + p.id + '">Add</button></div>' +
        '<span class="stock' + (low ? " low" : "") + '">' + (low ? "Only " + p.stock + " left" : "In stock") + "</span>" +
      "</div></article>";
  }

  /* ---------- page: shop ---------- */
  function initShop() {
    var grid = $("#shopGrid"), res = $("#shopCount"), sortSel = $("#sortBy");
    if (!grid) return;
    function apply() {
      var cats = $$('input[name="cat"]:checked').map(function (i) { return i.value; });
      var list = PRODUCTS.filter(function (p) { return !cats.length || cats.indexOf(p.cat) > -1; });
      var s = sortSel ? sortSel.value : "rel";
      if (s === "low") list.sort(function (a, b) { return a.price - b.price; });
      if (s === "high") list.sort(function (a, b) { return b.price - a.price; });
      if (s === "name") list.sort(function (a, b) { return a.name.localeCompare(b.name); });
      grid.innerHTML = list.map(card).join("") ||
        '<p style="color:var(--muted);padding:30px 0">No products match those filters.</p>';
      if (res) res.textContent = list.length + " of " + PRODUCTS.length + " products";
      paintHeader();
    }
    var want = new URLSearchParams(location.search).get("cat");
    if (want) $$('input[name="cat"]').forEach(function (i) { if (i.value === want) i.checked = true; });
    $$('input[name="cat"]').forEach(function (i) { i.addEventListener("change", apply); });
    if (sortSel) sortSel.addEventListener("change", apply);
    apply();
  }

  /* ---------- page: home featured ---------- */
  function initFeatured() {
    var host = $("#featured");
    if (!host) return;
    var picks = ["gt40", "fx300", "cal1", "lk2"].map(function (id) {
      return PRODUCTS.filter(function (p) { return p.id === id; })[0];
    }).filter(Boolean);
    host.innerHTML = picks.map(card).join("");
    paintHeader();
  }

  /* ---------- page: product ---------- */
  function initProduct() {
    var host = $("#pd");
    if (!host) return;
    var id = new URLSearchParams(location.search).get("id");
    var p = PRODUCTS.filter(function (x) { return x.id === id; })[0] || PRODUCTS[0];
    document.title = p.name + " \u2014 " + BRAND;
    host.innerHTML =
      '<div class="pd__art">' + art(p, true) + "</div>" +
      "<div>" +
        '<span class="pcard__tag">' + p.tag + "</span>" +
        "<h1>" + p.name + "</h1>" +
        '<p class="pd__sku">SKU ' + p.sku + " \u00B7 " + (p.stock > 6 ? "In stock" : "Only " + p.stock + " left") + "</p>" +
        '<div class="pd__price"><b>' + money(p.price) + "</b>" + (p.mrp ? "<s>" + money(p.mrp) + "</s>" : "") + '<span style="color:var(--dim);font-size:13px">excl. GST</span></div>' +
        '<p class="pd__blurb">' + p.blurb + "</p>" +
        '<div class="pd__buy">' +
          '<div class="qty"><button type="button" id="qm" aria-label="Decrease">\u2212</button>' +
          '<input id="pq" type="number" value="1" min="1" max="' + p.stock + '" aria-label="Quantity">' +
          '<button type="button" id="qp" aria-label="Increase">+</button></div>' +
          '<button class="btn btn--p" id="addBtn">Add to cart</button>' +
          '<a class="btn btn--g" href="checkout.html">Request a quote</a>' +
        "</div>" +
        '<dl class="specs">' +
          "<div><dt>Gases</dt><dd>" + p.gases.join(", ") + "</dd></div>" +
          "<div><dt>Range</dt><dd>" + p.range + "</dd></div>" +
          "<div><dt>Protection</dt><dd>" + p.ip + "</dd></div>" +
          "<div><dt>Power</dt><dd>" + p.battery + "</dd></div>" +
          "<div><dt>Warranty</dt><dd>" + p.warranty + "</dd></div>" +
        "</dl>" +
        '<div class="dl"><a class="btn btn--g btn--sm" href="#" onclick="return false">Datasheet (PDF)</a>' +
        '<a class="btn btn--g btn--sm" href="#" onclick="return false">Quick start guide</a></div>' +
      "</div>";

    var q = $("#pq");
    $("#qp").addEventListener("click", function () { q.value = Math.min(p.stock, (+q.value || 1) + 1); });
    $("#qm").addEventListener("click", function () { q.value = Math.max(1, (+q.value || 1) - 1); });
    $("#addBtn").addEventListener("click", function () { add(p.id, +q.value || 1); });

    var rel = $("#related");
    if (rel) {
      rel.innerHTML = PRODUCTS.filter(function (x) { return x.id !== p.id; }).slice(0, 3).map(card).join("");
      paintHeader();
    }
  }

  /* ---------- page: cart ---------- */
  function initCart() {
    var host = $("#cartLines"), sum = $("#cartSum");
    if (!host) return;
    function paint() {
      var list = items();
      if (!list.length) {
        host.innerHTML = '<div class="empty"><h3>Your cart is empty</h3><p>Add an instrument and it will show up here.</p>' +
          '<a class="btn btn--p" href="shop.html">Browse products</a></div>';
        if (sum) sum.innerHTML = "";
        paintCount(); return;
      }
      host.innerHTML = list.map(function (i) {
        return '<div class="cline"><div class="cline__art">' + art(i.p) + "</div><div>" +
          '<h3><a href="product.html?id=' + i.p.id + '">' + i.p.name + "</a></h3>" +
          '<p class="cline__meta">' + i.p.sku + " \u00B7 " + money(i.p.price) + " each</p>" +
          '<div class="cline__row"><div class="qty"><button type="button" data-dec="' + i.p.id + '" aria-label="Decrease">\u2212</button>' +
          '<input type="number" value="' + i.q + '" min="1" data-q="' + i.p.id + '" aria-label="Quantity for ' + i.p.name + '">' +
          '<button type="button" data-inc="' + i.p.id + '" aria-label="Increase">+</button></div>' +
          '<div class="price">' + money(i.p.price * i.q) + "</div></div>" +
          '<button class="cline__rm" data-rm="' + i.p.id + '">Remove</button>' +
          "</div></div>";
      }).join("");
      var st = subtotal(), ship = st > 5000 ? 0 : 350;
      if (sum) sum.innerHTML =
        "<h3>Order summary</h3>" +
        '<div class="srow"><span>Subtotal</span><span>' + money(st) + "</span></div>" +
        '<div class="srow"><span>Shipping</span><span>' + (ship ? money(ship) : "Free") + "</span></div>" +
        '<div class="srow"><span>GST (18%)</span><span>Added at checkout</span></div>' +
        '<div class="srow srow--tot"><span>Total</span><span>' + money(st + ship) + "</span></div>" +
        '<a class="btn btn--p btn--full" href="checkout.html">Checkout</a>' +
        '<a class="btn btn--g btn--full" style="margin-top:8px" href="shop.html">Keep shopping</a>';
      $$("[data-inc]").forEach(function (b) { b.onclick = function () { var id = b.getAttribute("data-inc"); setQty(id, (read()[id] || 0) + 1); paint(); }; });
      $$("[data-dec]").forEach(function (b) { b.onclick = function () { var id = b.getAttribute("data-dec"); setQty(id, (read()[id] || 0) - 1); paint(); }; });
      $$("[data-rm]").forEach(function (b) { b.onclick = function () { setQty(b.getAttribute("data-rm"), 0); paint(); }; });
      $$("[data-q]").forEach(function (i) { i.onchange = function () { setQty(i.getAttribute("data-q"), Math.max(0, +i.value || 0)); paint(); }; });
      paintCount();
    }
    paint();
  }

  /* ---------- page: checkout ---------- */
  function initCheckout() {
    var form = $("#coForm");
    if (!form) return;
    var sum = $("#coSum");
    function paintSum() {
      var list = items(), st = subtotal(), ship = st > 5000 ? 0 : 350, gst = Math.round(st * 0.18);
      if (!list.length) {
        sum.innerHTML = '<h3>Order summary</h3><p style="color:var(--muted);font-size:14px">Your cart is empty.</p>' +
          '<a class="btn btn--g btn--full" style="margin-top:14px" href="shop.html">Browse products</a>';
        return;
      }
      sum.innerHTML = "<h3>Order summary</h3>" +
        list.map(function (i) { return '<div class="srow"><span>' + i.p.sku + " \u00D7 " + i.q + "</span><span>" + money(i.p.price * i.q) + "</span></div>"; }).join("") +
        '<div class="srow"><span>Shipping</span><span>' + (ship ? money(ship) : "Free") + "</span></div>" +
        '<div class="srow"><span>GST 18%</span><span>' + money(gst) + "</span></div>" +
        '<div class="srow srow--tot"><span>Total</span><span>' + money(st + ship + gst) + "</span></div>";
    }
    paintSum();

    function fail(el, msg) {
      var f = el.closest(".field"); if (f) f.classList.add("bad");
      var e = f && f.querySelector(".err"); if (e && msg) e.textContent = msg;
    }
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var ok = true;
      $$(".field").forEach(function (f) { f.classList.remove("bad"); });
      $$("[required]", form).forEach(function (el) {
        if (!el.value.trim()) { fail(el); ok = false; return; }
        if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value)) { fail(el, "Enter a valid email"); ok = false; }
        if (el.id === "phone" && !/^[0-9+\-\s()]{8,16}$/.test(el.value)) { fail(el, "Enter a valid phone number"); ok = false; }
        if (el.id === "pin" && !/^[1-9][0-9]{5}$/.test(el.value)) { fail(el, "Enter a 6-digit PIN code"); ok = false; }
      });
      if (!ok) { var b = $(".field.bad"); if (b) b.scrollIntoView({ block: "center", behavior: "smooth" }); return; }

      var pay = ($$('input[name="pay"]:checked')[0] || {}).value || "quote";
      var total = subtotal() + (subtotal() > 5000 ? 0 : 350) + Math.round(subtotal() * 0.18);

      if (pay === "online") {
        if (!window.RAZORPAY_KEY) {
          showDone("Payment is not connected yet",
            "This concept build has no live payment keys. On the client's site this button opens Razorpay checkout for " +
            money(total) + ". Add their key id in js/config.js to switch it on.");
          return;
        }
        if (!window.Razorpay) { showDone("Razorpay did not load", "Check the script tag and the network, then try again."); return; }
        var rz = new Razorpay({
          key: window.RAZORPAY_KEY,
          amount: total * 100,
          currency: "INR",
          name: BRAND,
          description: "Order " + Date.now().toString().slice(-6),
          handler: function (r) { showDone("Payment received", "Razorpay payment id " + r.razorpay_payment_id + ". A server webhook must verify it before the order ships."); }
        });
        rz.open();
        return;
      }
      showDone("Quote request ready", "On the live site this posts to the client's email and CRM. Total shown: " + money(total) + " incl. GST.");
    });

    function showDone(title, body) {
      var box = $("#coDone");
      box.style.display = "block";
      box.innerHTML = "<h3>" + title + "</h3><p>" + body + "</p>" +
        '<a class="btn btn--g btn--sm" style="margin-top:14px" href="index.html">Back to the store</a>';
      box.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    paintHeader();
    initFeatured(); initShop(); initProduct(); initCart(); initCheckout();
    $$("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); });
  });

  window.Store = { add: add, money: money, art: art };
})();
