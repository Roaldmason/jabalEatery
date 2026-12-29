/* ============================================================
   JABAL EATERY — shared final pass (loaded last on every page)
   - Prices always GH₵ 300.00, centred (CSS handles alignment)
   - Cart icon works on EVERY page (product detail, favourites…)
   - Back button injected where asked
   - Card BIN detection (Visa / Mastercard) + Luhn check
   - Paystack verification helper (no fake "I've paid" confirm)
   - Google Maps (real key from config.js) with Leaflet fallback
   ============================================================ */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function money(n) { return Number(n || 0).toFixed(2); }
  function cfg() { window.JABAL_CONFIG = window.JABAL_CONFIG || {}; return window.JABAL_CONFIG; }

  /* ---------- Prices: GH₵ 300.00 ---------- */
  function formatPrices() {
    document.querySelectorAll(".price").forEach(function (el) {
      if (el.querySelector("span")) return; // discounted price (strikethrough + new price) — leave as-is
      var raw = el.textContent.replace(/[^0-9.]/g, "");
      var v = parseFloat(raw);
      if (!isNaN(v)) el.textContent = "GH₵ " + money(v);
    });
    var pd = $("productPrice");
    if (pd) { var v2 = parseFloat((pd.textContent || "").replace(/[^0-9.]/g, "")); if (!isNaN(v2)) pd.textContent = "GH₵ " + money(v2); }
  }
  document.addEventListener("DOMContentLoaded", function () {
    formatPrices();
    setTimeout(formatPrices, 600); setTimeout(formatPrices, 1800); // admin-injected cards
  });
  window.addEventListener("jabalCartUpdated", formatPrices);

  /* ---------- Cart icon: works everywhere ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    function openCart() {
      var sb = $("cartSidebar"), ov = $("cartOverlay");
      if (sb) { sb.classList.add("active"); if (ov) ov.style.display = "block"; if (ov) ov.classList.add("active"); }
      else if (sb) sb.classList.add("active");
      // Pages without a drawer (none should remain) fall back to menu cart state.
      if (window.jabalRenderCart) { try { window.jabalRenderCart(); } catch (e) {} }
    }
    document.querySelectorAll("#cartIcon, .floating-cart").forEach(function (el) {
      if (el.dataset.jabalCartBound) return; el.dataset.jabalCartBound = "1";
      el.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); openCart(); });
    });
    var close = $("closeCart");
    if (close && !close.dataset.jabalBound) {
      close.dataset.jabalBound = "1";
      close.addEventListener("click", function () {
        var sb = $("cartSidebar"), ov = $("cartOverlay");
        if (sb) sb.classList.remove("active"); if (ov) { ov.classList.remove("active"); ov.style.display = "none"; }
      });
    }
    var ov = $("cartOverlay");
    if (ov && !ov.dataset.jabalBound) { ov.dataset.jabalBound = "1"; ov.addEventListener("click", function () { var sb = $("cartSidebar"); if (sb) sb.classList.remove("active"); ov.classList.remove("active"); ov.style.display = "none"; }); }
    // Checkout buttons inside drawers on pages whose own JS did not bind them
    var co = $("checkoutBtn");
    if (co && co.tagName === "BUTTON" && !co.dataset.jabalBound) {
      co.dataset.jabalBound = "1";
      co.addEventListener("click", function () { if ((JSON.parse(localStorage.getItem("cart") || "[]") || []).length) window.location.href = "checkout.html"; });
    }
  });

  /* ---------- Back button: EXACTLY ONE per page ----------
     Any pre-existing back control (.back-link / .jabal-back-btn /
     .settings-back) counts, so nothing is ever injected next to it.
     Extra ones are removed — the item page used to show two.        */
  var BACK_SELECTOR = ".jabal-back-btn, .back-link, .settings-back";
  function existingBackControls(root) {
    return (root || document).querySelectorAll(BACK_SELECTOR);
  }
  function pruneBackButtons(root) {
    var list = existingBackControls(root);
    for (var i = 1; i < list.length; i++) {
      // keep the first (top-most) back control, drop the duplicates
      if (list[i].getAttribute("data-jabal-injected") === "1") list[i].remove();
      else list[i].style.display = "none";
    }
  }
  function addBackButton(targetId, href) {
    var t = targetId ? $(targetId) : document.querySelector(".product-detail-main, .favorites-page, .wallet-page");
    if (!t || existingBackControls(t).length) return;
    var a = document.createElement(href ? "a" : "button");
    a.className = "jabal-back-btn"; a.innerHTML = '<i class="fa-solid fa-arrow-left"></i> Back';
    a.setAttribute("data-jabal-injected", "1");
    if (href) a.href = href; else a.type = "button";
    a.addEventListener("click", function (e) { if (!href) { e.preventDefault(); if (history.length > 1) history.back(); else location.href = "home.html"; } });
    t.insertBefore(a, t.firstChild);
    a.style.margin = "14px 0 10px";
  }
  document.addEventListener("DOMContentLoaded", function () {
    var p = location.pathname;
    if (/favorites/.test(p)) addBackButton(null, "home.html");          // replaces the removed Home tab
    if (/wallet|order-history|update-profile|checkout/.test(p)) {
      var hdr = document.querySelector(".main-header nav, .main-header .navigate, .ck-topnav, .wallet-topnav");
      // never inject a second back control: count anything already on the page
      var pageAlreadyHasBack = false;
      document.querySelectorAll(BACK_SELECTOR).forEach(function (el) {
        if (!el.closest("header")) pageAlreadyHasBack = true;   // one in the page body
      });
      if (document.querySelector("header " + BACK_SELECTOR)) pageAlreadyHasBack = true;
      if (hdr && !pageAlreadyHasBack) {
        var a = document.createElement("a"); a.className = "jabal-back-btn"; a.href = "home.html";
        a.setAttribute("data-jabal-injected", "1");
        a.innerHTML = '<i class="fa-solid fa-arrow-left"></i> Back'; hdr.insertBefore(a, hdr.firstChild);
      }
    }
    // item detail page: header nav links + a single in-page back link only
    if (/product-detail/.test(p)) {
      var dupes = document.querySelectorAll(".jabal-back-btn");
      for (var i = 0; i < dupes.length; i++) dupes[i].remove();
      var links = document.querySelectorAll(".back-link");
      for (var j = 1; j < links.length; j++) links[j].remove();
    }
    pruneBackButtons(document);
  });

  /* ---------- Profile/balance pills: only after login/signup ---------- */
  function syncLoginPills() {
    var user = null;
    try { user = JSON.parse(localStorage.getItem("jabalUser") || "null"); } catch (e) {}
    var logged = !!user;
    document.body.classList.toggle("jabal-logged-in", logged);
    ["userBalance"].forEach(function (id) {
      var el = $(id); if (!el) return;
      el.classList.toggle("show-balance", logged);
      if (!logged) el.style.display = "none";
    });
    var prof = $("userProfile");
    if (prof && !logged) prof.style.display = "none";
    // Avatar content: photo when the account has one, otherwise initials.
    var pic = $("profilePic");
    if (pic && logged) {
      var want = (user.name || user.email || "U").trim();
      var initials = want.split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase();
      if (user.photo || user.photoURL) {
        if (!pic.querySelector("img")) {
          pic.textContent = "";
          var img = document.createElement("img");
          img.src = user.photo || user.photoURL;
          img.alt = user.name || "You";
          img.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:50%;";
          img.onerror = function () { pic.textContent = initials; };
          pic.appendChild(img);
        }
      } else if (!pic.querySelector("img") && pic.textContent.trim() !== initials) {
        pic.textContent = initials;
      }
    }
  }
  document.addEventListener("DOMContentLoaded", function () {
    syncLoginPills();
    setInterval(syncLoginPills, 1500);
    window.addEventListener("storage", syncLoginPills);
  });
  window.addEventListener("jabalCartUpdated", syncLoginPills);

  /* ---------- Auth modal: freeze the page so NO scrollbar shows on signup ---------- */
  function authIsOpen() {
    var m = $("authModal");
    if (!m) return false;
    var st = m.style.display;
    return st === "block" || st === "flex";
  }
  function syncAuthScroll() {
    var open = authIsOpen();
    document.body.classList.toggle("auth-open", open);
    var overlay = $("authOverlay");
    if (overlay && open) overlay.style.overflow = "hidden";
  }
  document.addEventListener("DOMContentLoaded", function () {
    var m = $("authModal");
    if (!m) return;
    syncAuthScroll();
    // the modal is shown by setting an inline style, so watch for that
    new MutationObserver(syncAuthScroll).observe(m, { attributes: true, attributeFilter: ["style", "class"] });
  });

  /* ---------- Cart button: guarantee it exists in the header ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    var hdrNav = document.querySelector(".main-header nav, .main-header .navigate, #mainNav, .ck-topnav, .wallet-topnav, .fav-topnav, .settings-topnav");
    if (hdrNav && !hdrNav.querySelector("#cartIcon, .floating-cart")) {
      var pill = document.createElement("div");
      pill.className = "floating-cart"; pill.id = "cartIcon"; pill.title = "View cart";
      pill.innerHTML = '<i class="fa-solid fa-cart-shopping"></i><span id="cartCount">0</span>';
      // Insert before dark toggle / sign-in so it sits inline like Home
      var anchor = hdrNav.querySelector("#signin, #darkToggle, .signin-btn") || hdrNav.firstChild;
      hdrNav.insertBefore(pill, anchor);
      pill.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); var sb = $("cartSidebar"); if (sb) sb.classList.add("active"); });
    }
    relocateCartPill();
  });

  /* On narrow screens the nav collapses behind the hamburger. The cart pill is
     a child of that nav, so it disappeared with it — this moves the pill up into
     the header bar itself so it stays visible, and back again on wide screens. */
  function relocateCartPill() {
    var header = document.querySelector(".main-header, header.main-header");
    if (!header) return;
    var nav = header.querySelector("nav, .navigate, #mainNav");
    var pill = document.getElementById("cartIcon") || header.querySelector(".floating-cart");
    if (!nav || !pill) return;
    var narrow = window.matchMedia("(max-width: 640px)").matches;
    if (narrow && pill.parentElement !== header) header.appendChild(pill);
    else if (!narrow && pill.parentElement === header) {
      var anchor = nav.querySelector("#signin, .signin-btn, #userProfile, #darkToggle") || nav.firstChild;
      nav.insertBefore(pill, anchor);
    }
  }
  window.addEventListener("resize", relocateCartPill);

  /* ---------- Order history: remove balance pill ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    if (/order-history/.test(location.pathname)) { var b = $("userBalance"); if (b) b.remove(); document.body.classList.add("page-order-history"); }
  });

  /* ---------- Profile: only phone editable ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    if (!/update-profile/.test(location.pathname)) return;
    ["editNameBtn", "editEmailBtn"].forEach(function (id) { var b = $(id); if (b) b.remove(); });
    ["editName", "editEmail"].forEach(function (id) { var i = $(id); if (i) { i.readOnly = true; i.disabled = true; } });
    var card = document.querySelector(".settings-card");
    if (card && !card.querySelector(".profile-lock-note")) {
      var note = document.createElement("p"); note.className = "profile-lock-note";
      note.textContent = "For security, only your phone number can be changed here. To change your name or email, please contact support.";
      card.appendChild(note);
    }
  });

  /* ---------- Cards: Visa / Mastercard BIN + Luhn ---------- */
  function luhnOk(digits) {
    var s = 0, alt = false;
    for (var i = digits.length - 1; i >= 0; i--) { var d = +digits[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; }
    return digits.length >= 13 && s % 10 === 0;
  }
  function detectBrand(d) {
    if (/^4/.test(d)) return "Visa";
    if (/^(5[1-5]|2[2-7])/.test(d)) return "Mastercard";
    return "";
  }
  window.JabalCards = { luhnOk: luhnOk, detectBrand: detectBrand, isValid: function (d) { return !!detectBrand(d) && luhnOk(d); } };
  var VISA_SVG = '<svg viewBox="0 0 48 16" aria-label="Visa"><text x="0" y="13" font-size="15" font-weight="900" font-style="italic" fill="#1a1f71" font-family="Calibri">VISA</text></svg>';
  var MC_SVG = '<svg viewBox="0 0 40 24" aria-label="Mastercard"><circle cx="15" cy="12" r="9" fill="#eb001b"/><circle cx="25" cy="12" r="9" fill="#f79e1b" fill-opacity="0.85"/></svg>';
  window.JabalCardLogos = { Visa: VISA_SVG, Mastercard: MC_SVG };

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("#cardNumber").forEach(function (num) {
      var host = num.closest(".ck-field") || num.parentElement;
      var chip = host ? host.querySelector(".card-brand-chip") : null;
      if (!chip && host) { chip = document.createElement("p"); chip.className = "card-brand-chip"; host.appendChild(chip); }
      function paint() {
        var d = num.value.replace(/\D/g, "");
        var brand = detectBrand(d);
        num.value = d.slice(0, 16).replace(/(.{4})/g, "$1 ").trim();
        if (!chip) return;
        if (!d) { chip.innerHTML = ""; chip.className = "card-brand-chip"; return; }
        if (!brand) { chip.textContent = "Only Visa and Mastercard cards are accepted."; chip.className = "card-brand-chip bad"; return; }
        var ok = luhnOk(d) && d.length === 16;
        chip.innerHTML = (brand === "Visa" ? VISA_SVG : MC_SVG) + " <span>" + brand + (d.length < 16 ? " — keep typing…" : ok ? " ✓ valid card number" : " ✗ this card number looks incorrect") + "</span>";
        chip.className = "card-brand-chip " + (ok ? "ok" : (d.length === 16 ? "bad" : ""));
        // Spotify-style preview sync (wallet)
        var pv = $("payCardNum"); if (pv) pv.textContent = num.value || "•••• •••• •••• ••••";
        var pb = $("payCardBrand"); if (pb) pb.innerHTML = brand ? (brand === "Visa" ? VISA_SVG : MC_SVG) : "";
      }
      num.addEventListener("input", paint); paint();
    });
    var nm = $("cardName");
    if (nm) nm.addEventListener("input", function () { var el = $("payCardName"); if (el) el.textContent = nm.value.toUpperCase() || "YOUR NAME"; });
  });

  /* ---------- Paystack: verify BEFORE confirming ---------- */
  // Calls the server (server.js) which checks the transaction with the
  // Paystack SECRET key: status=success AND amount == expected AND GHS.
  // Never resolves true on a local/clicked confirmation.
  window.JabalPaystack = {
    verify: function (reference, expectedAmountGhs) {
      var base = (cfg().smsApiBase || "").replace(/\/$/, "");
      if (!base) return Promise.reject(new Error("Payment verification server is not configured. Set smsApiBase in config.js to your deployed server (which holds PAYSTACK_SECRET_KEY), then verify again."));
      return fetch(base + "/api/payments/paystack/verify", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: reference, expectedAmount: Number(expectedAmountGhs) })
      }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.success) throw new Error(j.error || "Payment could not be verified."); return j; }); });
    },
    // Load Google Maps only when a real key is in config.js
    loadGoogleMaps: function () {
      var key = cfg().googleMapsApiKey || cfg().googleMapApiKey || "";
      if (!key || window.google || window.__gmapsLoading) return;
      window.__gmapsLoading = true;
      var s = document.createElement("script");
      s.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(key) + "&libraries=places&callback=__jabalGmapsReady";
      s.async = true; document.head.appendChild(s);
    }
  };
  window.__jabalGmapsReady = function () { document.dispatchEvent(new Event("jabalGoogleMapsReady")); };
  document.addEventListener("DOMContentLoaded", function () {
    if (/checkout|order-history/.test(location.pathname)) window.JabalPaystack.loadGoogleMaps();
  });

  /* ---------- Checkout: live map picker (Google if key, else Leaflet/OSM) ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    var mapEl = $("checkoutMap"); if (!mapEl) return;
    var rest = (cfg().restaurant || { lat: 5.6037, lng: -0.1870 });
    function setAddressFromCoords(lat, lng, label) {
      window.__jabalDeliveryCoords = { lat: lat, lng: lng };
      var addr = $("deliveryAddress");
      if (addr && (!addr.value.trim() || /^GPS:/.test(addr.value))) addr.value = label || ("Lat " + lat.toFixed(5) + ", Lng " + lng.toFixed(5));
      var hint = $("coordsHint"); if (hint) { hint.style.display = "block"; hint.textContent = "📍 Pin set on the map — " + addr.value; }
      var feeEl = $("coordsHint");
      if (window.JabalTracking && JabalTracking.haversineKm) {
        var km = JabalTracking.haversineKm(rest, { lat: lat, lng: lng });
        if (feeEl) feeEl.textContent += " · approx. " + km.toFixed(1) + " km from Jabal Eatery (East Legon).";
      }
      document.dispatchEvent(new CustomEvent("jabalLocationPicked", { detail: { lat: lat, lng: lng } }));
    }
    window.JabalSetDeliveryCoords = setAddressFromCoords;
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = pos.coords.latitude, lng = pos.coords.longitude;
      function initGoogle() {
        var map = new google.maps.Map(mapEl, { center: { lat: lat, lng: lng }, zoom: 14 });
        var marker = new google.maps.Marker({ position: { lat: lat, lng: lng }, map: map, draggable: true, title: "Delivery point" });
        setAddressFromCoords(lat, lng);
        marker.addListener("dragend", function () { var p = marker.getPosition(); setAddressFromCoords(p.lat(), p.lng()); });
        map.addListener("click", function (e) { marker.setPosition(e.latLng); setAddressFromCoords(e.latLng.lat(), e.latLng.lng()); });
      }
      function initLeaflet() {
        if (!window.L) { mapEl.innerHTML = '<p style="padding:14px;">Live map could not load — type your address or use “Use my location”.</p>'; return; }
        var map = L.map(mapEl).setView([lat, lng], 14);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap", maxZoom: 19 }).addTo(map);
        L.marker([rest.lat, rest.lng]).addTo(map).bindPopup("<strong>Jabal Eatery</strong><br>East Legon, Accra");
        var m = L.marker([lat, lng], { draggable: true }).addTo(map).bindPopup("<strong>Your delivery point</strong><br>Drag me to your exact spot").openPopup();
        L.polyline([[rest.lat, rest.lng], [lat, lng]], { color: "#ff0000", weight: 4 }).addTo(map);
        try { map.fitBounds(L.latLngBounds([rest.lat, rest.lng], [lat, lng]).pad(0.25)); } catch (e) {}
        setAddressFromCoords(lat, lng);
        m.on("dragend", function () { var p = m.getLatLng(); setAddressFromCoords(p.lat, p.lng); });
        map.on("click", function (e) { m.setLatLng(e.latlng); setAddressFromCoords(e.latlng.lat, e.latlng.lng); });
        setTimeout(function () { map.invalidateSize(); }, 300);
      }
      if (window.google && google.maps) initGoogle();
      else {
        var s = document.createElement("script"); s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(l); s.onload = initLeaflet; s.onerror = initLeaflet; document.head.appendChild(s);
        document.addEventListener("jabalGoogleMapsReady", function () { try { initGoogle(); } catch (e) {} }, { once: true });
      }
    }, function () { mapEl.innerHTML = '<p style="padding:14px;">Allow location access to pick your delivery point on the live map, or type your address below.</p>'; }, { timeout: 8000 });
  });
})();
