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
  });
})();
