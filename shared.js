/* Shared utilities - Dark mode, cart count sync */
(function() {
  function initDarkMode() {
    const darkToggle = document.getElementById("darkToggle");
    const body = document.body;
    if (!darkToggle) return;
    if (localStorage.getItem("darkMode") === "enabled") {
      body.classList.add("dark");
      darkToggle.textContent = "☀️";
    } else {
      darkToggle.textContent = "🌙";
    }
    darkToggle.addEventListener("click", function(e) {
      e.preventDefault();
      e.stopPropagation();
      body.classList.toggle("dark");
      const isDark = body.classList.contains("dark");
      localStorage.setItem("darkMode", isDark ? "enabled" : "disabled");
      darkToggle.textContent = isDark ? "☀️" : "🌙";
    });
  }

  function syncCartCount() {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const count = cart.reduce((s, i) => s + i.quantity, 0);
    const el = document.getElementById("cartCount");
    if (el) el.textContent = count;
  }

  function initGlobalWalletBadge() {
    const user = JSON.parse(localStorage.getItem("jabalUser") || "null");
    if (!user) return;
    function balanceKey(id) {
      return id ? "jabalBalance_" + id : "jabalBalance_guest";
    }
    const bal = Number(localStorage.getItem(balanceKey(user.id)) || 0);
    let badge = document.getElementById("userBalance");
    if (!badge) {
      const headerNav =
        document.querySelector(".header-nav") || document.querySelector(".navigat");
      if (!headerNav) return;
      badge = document.createElement("div");
      badge.id = "userBalance";
      badge.className = "user-balance user-balance-black";
      badge.innerHTML = '💳 GH₵ <span id="balanceAmount">0.00</span>';
      headerNav.insertBefore(badge, headerNav.firstChild);
    }
    const amountSpan = badge.querySelector("#balanceAmount");
    if (amountSpan) amountSpan.textContent = bal.toFixed(2);
    badge.style.display = "inline-flex";
  }

  document.addEventListener("DOMContentLoaded", function() {
    initDarkMode();
    syncCartCount();
    initGlobalWalletBadge();
    window.addEventListener("jabalCartUpdated", syncCartCount);
    // Remove the loading overlay immediately so UI becomes interactive.
    try {
      document.body.classList.remove("page-loading");
    } catch (e) {
      console.warn('Could not remove page-loading class', e);
    }

    // Ensure loader is removed even if an error occurs later
    window.addEventListener('error', () => document.body.classList.remove('page-loading'));

    // Broken-photo fallback: the repo does not ship an img/ folder, so
    // show a clean placeholder instead of a broken-image icon.
    var PLACEHOLDER = "data:image/svg+xml;utf8," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200">' +
      '<rect width="100%" height="100%" fill="#f3e8ea"/>' +
      '<text x="50%" y="50%" font-family="sans-serif" font-size="15" fill="#b5122f" text-anchor="middle" dominant-baseline="middle">Jabal Eatery</text>' +
      "</svg>"
    );
    document.querySelectorAll("img").forEach(function (img) {
      if (img.complete && img.naturalWidth === 0 && img.src && img.src !== PLACEHOLDER) img.src = PLACEHOLDER;
      img.addEventListener("error", function () {
        if (img.src !== PLACEHOLDER) img.src = PLACEHOLDER;
      }, { once: false });
    });
  });
})();
