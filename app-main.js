// Core front-end logic for Jabal Eatery
// - Local users + OTP-only login
// - Wallet + referrals + admin discount
// - Cart, checkout, favorites

document.addEventListener("DOMContentLoaded", () => {
  try {
    /* ---------- BASIC STATE ---------- */
    const ADMIN_EMAIL = "admin@gmail.com";
    const ADMIN_PASS = "#Dollart1";

    let cart = JSON.parse(localStorage.getItem("cart") || "[]");
    let currentUser = JSON.parse(localStorage.getItem("jabalUser") || "null");
    let isLoggedIn = !!currentUser;

    /* ---------- USER STORAGE & REFERRALS ---------- */
    function loadUsers() {
      return JSON.parse(localStorage.getItem("jabalUsers") || "[]");
    }
    function saveUsers(users) {
      localStorage.setItem("jabalUsers", JSON.stringify(users));
    }
    function ensureAdminUser() {
      const users = loadUsers();
      let admin = users.find(u => u.email === ADMIN_EMAIL);
      if (!admin) {
        admin = {
          id: "admin-1",
          name: "Jabal Admin",
          email: ADMIN_EMAIL,
          phone: "0000000000",
          password: ADMIN_PASS,
          isAdmin: true
        };
        users.push(admin);
        saveUsers(users);
      }
    }
    function generateReferralId(allUsers) {
      const used = new Set(allUsers.map(u => u.referralId).filter(Boolean));
      let id;
      do {
        id =
          "JAB" +
          Date.now().toString(36).toUpperCase().slice(-4) +
          Math.random().toString(36).toUpperCase().slice(2, 4);
      } while (used.has(id));
      return id;
    }
    function ensureReferralIds() {
      const users = loadUsers();
      let changed = false;
      users.forEach(u => {
        if (!u.referralId) {
          u.referralId = generateReferralId(users);
          changed = true;
        }
      });
      if (changed) saveUsers(users);
    }
    ensureAdminUser();
    ensureReferralIds();

    function setAuthState(user) {
      currentUser = user;
      isLoggedIn = true;
      localStorage.setItem("jabalUser", JSON.stringify(user));
    }
    function clearAuthState() {
      currentUser = null;
      isLoggedIn = false;
      localStorage.removeItem("jabalUser");
    }
    function isAdmin() {
      const adminFlag = JSON.parse(localStorage.getItem("jabalAdmin") || "null");
      return !!(adminFlag && adminFlag.isAdmin) || !!currentUser?.isAdmin;
    }

    /* ---------- DOM ---------- */
    const cartIcon = document.getElementById("cartIcon");
    const cartSidebar = document.getElementById("cartSidebar");
    const cartOverlay = document.getElementById("cartOverlay");
    const closeCart = document.getElementById("closeCart");
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    const cartCount = document.getElementById("cartCount");

    const checkoutModal = document.getElementById("checkoutModal");
    const closeCheckout = document.getElementById("closeCheckout");
    const checkoutForm = document.getElementById("checkoutForm");
    const orderSummary = document.getElementById("orderSummary");
    const checkoutSubtotal = document.getElementById("checkoutSubtotal");
    const checkoutTotal = document.getElementById("checkoutTotal");
    const discountRow = document.getElementById("discountRow");
    const discountAmount = document.getElementById("discountAmount");
    const deliveryRow = document.getElementById("deliveryRow");
    const deliveryFeeAmount = document.getElementById("deliveryFeeAmount");

    const authModal = document.getElementById("authModal");
    const authOverlay = document.getElementById("authOverlay");
    const signinBtn = document.getElementById("signin");
    const signinForm = document.getElementById("signinForm");
    const signupForm = document.getElementById("signupForm");
    const forgotPasswordForm = document.getElementById("forgotPasswordForm");
    const signinEmail = document.getElementById("signinEmail");
    const sendOtpSignin = document.getElementById("sendOtpSignin");
    const signinOtpBoxes = document.getElementById("signinOtpBoxes");
    const otpLoginSection = document.getElementById("otpLoginSection");
    const otpPhone = document.getElementById("otpPhone");
    const sendOtpBtn = document.getElementById("sendOtpBtn");
    const otpVerificationSection = document.getElementById("otpVerificationSection");
    const otpCode = document.getElementById("otpCode");
    const verifyOtpBtn = document.getElementById("verifyOtpBtn");
    const emailLoginBtn = document.getElementById("emailLoginBtn");
    const otpLoginBtn = document.getElementById("otpLoginBtn");
    const goToSignup = document.getElementById("goToSignup");
    const goToSignin = document.getElementById("goToSignin");
    const goToEmailLogin = document.getElementById("goToEmailLogin");
    const goToSignupFromOtp = document.getElementById("goToSignupFromOtp");
    const forgotPassword = document.getElementById("forgotPassword");
    const backToSignin = document.getElementById("backToSignin");
    const resetEmail = document.getElementById("resetEmail");
    const googleBtns = document.querySelectorAll(".google-login-btn");

    const signupName = document.getElementById("signupName");
    const signupEmail = document.getElementById("signupEmail");
    const signupPhone = document.getElementById("signupPhone");
    const signupPassword = document.getElementById("signupPassword");
    const signupConfirm = document.getElementById("signupConfirm");
    const signupReferralCode = document.getElementById("signupReferralCode");
    const referralCodeStatus = document.getElementById("referralCodeStatus");
    const agreeTerms = document.getElementById("agreeTerms");

    const userProfile = document.getElementById("userProfile");
    const profilePic = document.getElementById("profilePic");
    const profileMenu = document.getElementById("profileMenu");
    const logoutBtn = document.getElementById("logoutBtn");
    const myOrdersBtn = document.getElementById("myOrders");
    const walletLink = document.getElementById("walletLink");
    const favoritesLink = document.getElementById("favoritesLink");
    const changePasswordBtn = document.getElementById("changePassword");
    const updateProfileBtn = document.getElementById("updateProfilePic");

    const userBalance = document.getElementById("userBalance");
    const balanceAmount = document.getElementById("balanceAmount");
    const balanceModal = document.getElementById("balanceModal");
    const closeBalance = document.getElementById("closeBalance");
    const modalBalanceAmount = document.getElementById("modalBalanceAmount");
    const transactionHistoryBtn = document.getElementById("transactionHistoryBtn");
    const historyPanel = document.getElementById("historyPanel");
    const historyList = document.getElementById("historyList");

    const searchInput = document.getElementById("productSearch");
    const hamburgerBtn = document.getElementById("hamburgerBtn");
    const mainNav = document.getElementById("mainNav");
    const orderTypeRadios = document.querySelectorAll('input[name="orderType"]');
    const deliveryAddress = document.getElementById("deliveryAddress");
    const locationSection = document.getElementById("locationSection");
    const useLocationBtn = document.getElementById("useLocationBtn");
    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    const paymentFields = document.getElementById("paymentFields");
    const couponCodeInput = document.getElementById("couponCode");
    const applyCouponBtn = document.getElementById("applyCouponBtn");
    const couponMessage = document.getElementById("couponMessage");

    /* ---------- WALLET HELPERS ---------- */
    function balanceKey() {
      return currentUser?.id ? `jabalBalance_${currentUser.id}` : "jabalBalance_guest";
    }
    function historyKey() {
      return currentUser?.id
        ? `jabalBalanceHistory_${currentUser.id}`
        : "jabalBalanceHistory_guest";
    }
    function getBalance() {
      return Number(localStorage.getItem(balanceKey()) || 0);
    }
    function setBalance(v) {
      localStorage.setItem(balanceKey(), Number(v).toFixed(2));
    }
    function addHistory(type, amount) {
      const list = JSON.parse(localStorage.getItem(historyKey()) || "[]");
      list.unshift({ type, amount: Number(amount), date: new Date().toISOString() });
      localStorage.setItem(historyKey(), JSON.stringify(list.slice(0, 50)));
    }
    // Helpers to credit any user (used for referral rewards, admin payouts, etc.)
    function getBalanceForUser(userId) {
      if (!userId) return 0;
      return Number(localStorage.getItem(`jabalBalance_${userId}`) || 0);
    }
    function setBalanceForUser(userId, value) {
      if (!userId) return;
      localStorage.setItem(`jabalBalance_${userId}`, Number(value).toFixed(2));
    }
    function addHistoryForUser(userId, type, amount) {
      if (!userId) return;
      const key = `jabalBalanceHistory_${userId}`;
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      list.unshift({ type, amount: Number(amount), date: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(list.slice(0, 50)));
    }
    function renderHistory() {
      if (!historyList) return;
      const list = JSON.parse(localStorage.getItem(historyKey()) || "[]");
      if (!list.length) {
        historyList.innerHTML = '<p class="balance-empty">No transactions yet.</p>';
        return;
      }
      historyList.innerHTML = list
        .map(item => {
          const date = new Date(item.date).toLocaleString();
          const sign = item.type === "deposit" ? "+" : "-";
          return `<div class="balance-history-item">
            <span class="balance-history-type ${item.type}">${item.type}</span>
            <span class="balance-history-amount">${sign}GH₵ ${item.amount.toFixed(
              2
            )}</span>
            <span class="balance-history-date">${date}</span>
          </div>`;
        })
        .join("");
    }
    function updateBalanceUI() {
      if (!userBalance || !balanceAmount || !modalBalanceAmount) return;
      if (!currentUser) {
        userBalance.style.display = "none";
        return;
      }
      userBalance.style.display = "inline-flex";
      const bal = getBalance();
      balanceAmount.textContent = bal.toFixed(2);
      modalBalanceAmount.textContent = bal.toFixed(2);
    }

    /* ---------- HAMBURGER NAV ---------- */
    if (hamburgerBtn && mainNav) {
      hamburgerBtn.addEventListener("click", () => {
        mainNav.classList.toggle("open");
      });
    }

    /* ---------- SEARCH ---------- */
    const noResultsBox = document.getElementById("noResults");
    const noResultsQuery = document.getElementById("noResultsQuery");
    const searchBanner = document.getElementById("searchResultsBanner");

    function updateSearchBanner(term, count) {
      if (!searchBanner) return;
      const clean = (term || "").trim();
      if (!clean) {
        searchBanner.classList.remove("visible");
        searchBanner.textContent = "";
        return;
      }
      const message = count
        ? `Showing ${count} meal${count === 1 ? "" : "s"} for “${clean}”`
        : `No meals found for “${clean}”`;
      searchBanner.textContent = "";
      const label = document.createElement("span");
      label.textContent = message;
      const clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.id = "searchClearBtn";
      clearBtn.className = "search-clear-btn";
      clearBtn.textContent = "Clear search";
      clearBtn.addEventListener("click", () => resetProductView());
      searchBanner.append(label, clearBtn);
      searchBanner.classList.add("visible");
    }

    function handleSearch(term) {
      const clean = (term || "").trim();
      const t = clean.toLowerCase();
      let visibleCount = 0;

      document.querySelectorAll(".product-details").forEach(card => {
        const title = card.querySelector("h2")?.textContent.toLowerCase() || "";
        const desc = card.querySelector(".subtitle")?.textContent.toLowerCase() || "";
        const price = card.querySelector(".price")?.textContent.toLowerCase() || "";
        const category = (card.getAttribute("data-category") || "").toLowerCase();
        const dataName = (card.getAttribute("data-name") || "").toLowerCase();
        const dataDesc = (card.getAttribute("data-description") || "").toLowerCase();
        const haystack = [title, desc, price, category, dataName, dataDesc];
        const matches = !t || haystack.some(v => v.includes(t));
        card.style.display = matches ? "flex" : "none";
        if (matches) visibleCount++;
      });

      // Hide/show each wrapper and its own heading based on visible cards
      document.querySelectorAll(".product-wrapper").forEach(wrapper => {
        const cards = Array.from(wrapper.querySelectorAll(".product-details"));
        const hasVisibleCard = cards.some(c => c.style.display !== "none");
        wrapper.style.display = hasVisibleCard || (!t && cards.length > 0) ? "" : "none";
        const heading = wrapper.previousElementSibling;
        if (heading && heading.classList && (heading.classList.contains("dessert") || heading.classList.contains("section-title"))) {
          heading.style.display = wrapper.style.display === "none" ? "none" : "";
        }
      });
      // Home page sections: hide the whole section when nothing inside matches
      document.querySelectorAll(".product-section").forEach(section => {
        const visible = Array.from(section.querySelectorAll(".product-wrapper")).some(
          w => w.style.display !== "none"
        );
        section.style.display = visible ? "" : "none";
      });

      if (noResultsBox) {
        noResultsBox.style.display = t && visibleCount === 0 ? "block" : "none";
        if (noResultsQuery) noResultsQuery.textContent = term;
      }
      updateSearchBanner(term, visibleCount);
    }
    if (searchInput) {
      searchInput.addEventListener("input", e => handleSearch(e.target.value));
      searchInput.addEventListener("search", e => handleSearch(e.target.value));
      searchInput.addEventListener("keydown", e => {
        if (e.key === "Enter") {
          e.preventDefault();
          handleSearch(searchInput.value || "");
          const firstVisible = Array.from(document.querySelectorAll(".product-details")).find(
            c => c.style.display !== "none"
          );
          const target = firstVisible || searchBanner;
          if (target && target.scrollIntoView) target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
      window.searchProducts = () => handleSearch(searchInput.value || "");
    }
    window.filterProducts = category => {
      document.querySelectorAll(".product-details").forEach(card => {
        if (category === "all") card.style.display = "flex";
        else
          card.style.display =
            card.getAttribute("data-category") === category ? "flex" : "none";
      });
    };

    /* ---------- "ALL" tab + "Show All" (no-results) links ---------- */
    const filterAllLink = document.getElementById("filterAll");
    const clearSearchLink = document.getElementById("clearSearch");
    function resetProductView() {
      if (searchInput) searchInput.value = "";
      handleSearch("");
    }
    if (filterAllLink) {
      filterAllLink.addEventListener("click", e => {
        e.preventDefault();
        resetProductView();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
    if (clearSearchLink) {
      clearSearchLink.addEventListener("click", e => {
        e.preventDefault();
        resetProductView();
      });
    }

    /* No-op: cart uses document-level event delegation — works for all cards including dynamic ones */
    window.jabalInitCartBtns = function() {};

    /* Render star ratings on product cards from user reviews */
    window.jabalRenderRatings = function() {
      const orders = JSON.parse(localStorage.getItem("jabalOrders") || "[]");
      // Build map: productName → [star ratings]
      const ratingMap = {};
      orders.forEach(function(o) {
        const key = "jabalReview_" + (o.userId || "guest") + "_" + o.orderId;
        let r;
        try { r = JSON.parse(localStorage.getItem(key) || "null"); } catch(e) {}
        if (!r) return;
        const stars = r.rating || r.stars || 0;
        if (!stars) return;
        (o.items || []).forEach(function(item) {
          if (!ratingMap[item.name]) ratingMap[item.name] = [];
          ratingMap[item.name].push(stars);
        });
      });
      // Apply to all product cards
      document.querySelectorAll(".product-details").forEach(function(card) {
        const name = card.dataset.name || card.querySelector("h2")?.textContent?.trim();
        if (!name || !ratingMap[name]) return;
        const arr = ratingMap[name];
        const avg = arr.reduce((a,b)=>a+b,0) / arr.length;
        const rounded = Math.round(avg);
        const stars = "★".repeat(rounded) + "☆".repeat(5-rounded);
        let ratingEl = card.querySelector(".product-rating");
        if (!ratingEl) {
          ratingEl = document.createElement("div");
          ratingEl.className = "product-rating";
          ratingEl.style.cssText = "color:#ff9800;font-size:0.8rem;margin:4px 0;";
          const infoEl = card.querySelector(".product-info");
          if (infoEl) {
            const priceEl = infoEl.querySelector(".price");
            if (priceEl) infoEl.insertBefore(ratingEl, priceEl);
            else infoEl.appendChild(ratingEl);
          }
        }
        ratingEl.textContent = stars + " (" + arr.length + ")";
      });
    };

    // Run ratings display on load and whenever reviews change
    document.addEventListener("DOMContentLoaded", function() {
      setTimeout(window.jabalRenderRatings, 300); // after dynamic items injected
    });
    window.addEventListener("storage", function(e) {
      if (e.key && e.key.startsWith("jabalReview")) window.jabalRenderRatings();
    });

    /* ---------- CART ---------- */
    function updateCart() {
      cart = JSON.parse(localStorage.getItem("cart") || "[]");
      if (!cartItems) return;
      cartItems.innerHTML = "";
      let subtotal = 0;
      let count = 0;
      cart.forEach((item, i) => {
        const ep = effectivePrice(item.price);
        subtotal += ep * item.quantity;
        count += item.quantity;
        const row = document.createElement("div");
        row.className = "cart-item";
        const priceDisplay = ep !== item.price
          ? `<span style="text-decoration:line-through;color:#aaa;font-size:0.8em;">GH₵${item.price}</span> GH₵${ep.toFixed(0)}`
          : `GH₵ ${ep}`;
        row.innerHTML = `
          <div class="cart-item-info">
            <strong>${item.name}</strong>
            <div>${priceDisplay} x ${item.quantity}</div>
          </div>
          <div class="quantity-controls">
            <button class="qty-btn" data-i="${i}" data-d="-1">-</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" data-i="${i}" data-d="1">+</button>
            <button class="remove-btn" data-i="${i}">✖</button>
          </div>`;
        cartItems.appendChild(row);
      });
      if (cartTotal) cartTotal.textContent = subtotal.toFixed(2);
      if (cartCount) cartCount.textContent = count;
      localStorage.setItem("cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("jabalCartUpdated"));
    }
    document.addEventListener("click", e => {
      const btn = e.target.closest(".cart-btn");
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const card = btn.closest(".product-details");
      if (!card) return;
      const name =
        card.querySelector("h2")?.textContent.trim() ||
        card.getAttribute("data-name") ||
        "Product";
      const price = Number(card.getAttribute("data-price") || 0) || 0;
      const image =
        card.getAttribute("data-image") || card.querySelector("img")?.src || "";
      cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const existing = cart.find(i => i.name === name);
      if (existing) existing.quantity += 1;
      else cart.push({ name, price, quantity: 1, image });
      localStorage.setItem("cart", JSON.stringify(cart));
      updateCart();
    });
    if (cartItems) {
      cartItems.addEventListener("click", e => {
        const qtyBtn = e.target.closest(".qty-btn");
        const remBtn = e.target.closest(".remove-btn");
        cart = JSON.parse(localStorage.getItem("cart") || "[]");
        if (qtyBtn) {
          const i = Number(qtyBtn.dataset.i);
          const d = Number(qtyBtn.dataset.d);
          if (cart[i]) {
            cart[i].quantity += d;
            if (cart[i].quantity <= 0) cart.splice(i, 1);
          }
        } else if (remBtn) {
          const i = Number(remBtn.dataset.i);
          cart.splice(i, 1);
        } else return;
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCart();
      });
    }
    function openCartSidebar() {
      if (cartSidebar) cartSidebar.classList.add("active");
      if (cartOverlay) cartOverlay.classList.add("active");
    }
    function closeCartSidebar() {
      if (cartSidebar) cartSidebar.classList.remove("active");
      if (cartOverlay) cartOverlay.classList.remove("active");
    }
    if (cartIcon) cartIcon.addEventListener("click", openCartSidebar);
    if (closeCart) closeCart.addEventListener("click", closeCartSidebar);
    if (cartOverlay) cartOverlay.addEventListener("click", closeCartSidebar);

    /* ---------- PRICING / DISCOUNTS ---------- */
    function isFriday() {
      return new Date().getDay() === 5;
    }
    function effectivePrice(base) {
      if (isAdmin()) return base * 0.1; // 90% discount for admin
      let p = base;
      if (isFriday()) p *= 0.9;
      return p;
    }
    let couponApplied = false;
    let couponDiscountValue = 0;
    function updateCheckoutSummary() {
      if (!orderSummary) return;
      cart = JSON.parse(localStorage.getItem("cart") || "[]");
      orderSummary.innerHTML = "";
      cart.forEach(item => {
        const p = effectivePrice(item.price);
        const row = document.createElement("div");
        row.style.cssText = "display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid #eee;font-size:0.9rem;";
        const original = p !== item.price ? `<span style="text-decoration:line-through;color:#aaa;font-size:0.8em;margin-right:4px;">GH₵${item.price}</span>` : "";
        row.innerHTML = `<span>${item.name} × ${item.quantity}</span><span>${original}GH₵ ${(p * item.quantity).toFixed(2)}</span>`;
        orderSummary.appendChild(row);
      });

      const isPickup = document.querySelector('input[name="orderType"]:checked')?.value === "pickup";
      const distanceInput = document.getElementById("deliveryDistance");
      const km = distanceInput ? Math.max(1, Number(distanceInput.value) || 1) : 1;
      const deliveryFee = isPickup ? 0 : km * 10;
      const subtotal = cart.reduce((s, item) => s + effectivePrice(item.price) * item.quantity, 0);
      const tax = subtotal * 0.01;
      const discount = couponApplied ? couponDiscountValue : 0;
      const total = Math.max(0, subtotal + tax + deliveryFee - discount);

      // Update all display elements — safe even if some elements don't exist on this page
      const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      set("checkoutSubtotal", subtotal.toFixed(2));
      set("taxAmount", tax.toFixed(2));
      set("checkoutTotal", total.toFixed(2));
      set("deliveryFeeAmount", deliveryFee.toFixed(2));
      set("discountAmount", discount.toFixed(2));

      if (deliveryRow) deliveryRow.style.display = isPickup ? "none" : "";
      if (discountRow) discountRow.style.display = couponApplied ? "" : "none";
    }
    if (applyCouponBtn && couponCodeInput && couponMessage) {
      applyCouponBtn.addEventListener("click", () => {
        const code = couponCodeInput.value.trim().toUpperCase();
        if (!code) return;
        const coupons = JSON.parse(localStorage.getItem("jabalCoupons") || "[]");
        const c = coupons.find(x => x.code === code);
        if (!c) {
          couponApplied = false;
          couponDiscountValue = 0;
          couponMessage.textContent = "Invalid coupon code";
          couponMessage.className = "coupon-msg error";
          updateCheckoutSummary();
          return;
        }
        if (!currentUser) {
          couponMessage.textContent = "Please sign in before using a coupon.";
          couponMessage.className = "coupon-msg error";
          return;
        }
        const usageKey = "jabalCouponUsage_" + currentUser.id;
        const used = JSON.parse(localStorage.getItem(usageKey) || "[]");
        if (used.includes(code)) {
          couponApplied = false;
          couponDiscountValue = 0;
          couponMessage.textContent = "That coupon has already been used.";
          couponMessage.className = "coupon-msg error";
          updateCheckoutSummary();
          return;
        }
        const subtotal = cart.reduce(
          (s, item) => s + effectivePrice(item.price) * item.quantity,
          0
        );
        if (c.discount) couponDiscountValue = subtotal * (c.discount / 100);
        else couponDiscountValue = c.value || 0;
        couponApplied = true;
        couponMessage.textContent = "Coupon applied!";
        couponMessage.className = "coupon-msg success";
        localStorage.setItem(usageKey, JSON.stringify([...used, code]));
        updateCheckoutSummary();
      });
    }

    /* ---------- CHECKOUT FLOW ---------- */
    function updatePaymentFields() {
      if (!paymentFields) return;
      const sel = document.querySelector('input[name="payment"]:checked');
      const val = sel ? sel.value : "";
      if (val === "mastercard") {
        paymentFields.innerHTML = `
          <input type="text" placeholder="Card Number" maxlength="16" required>
          <div style="display:flex;gap:10px;margin-top:8px;">
            <input type="text" placeholder="MM/YY" maxlength="5" style="flex:1;" required>
            <input type="text" placeholder="CVC" maxlength="4" style="flex:1;" required>
          </div>`;
      } else if (val === "mobile") {
        paymentFields.innerHTML = `
          <p style="padding:12px;background:#f0f7ff;border-radius:8px;margin-top:8px;">
            You will be redirected to our secure Paystack mobile money page to complete payment.
          </p>`;
      } else if (val === "balance") {
        const bal = getBalance();
        paymentFields.innerHTML = `<p style="padding:12px;background:#fff5f6;border-radius:8px;margin-top:8px;border:1px solid #f3b7c1;">Wallet balance: <strong>GH₵ ${bal.toFixed(
          2
        )}</strong></p>`;
      } else {
        paymentFields.innerHTML = "";
      }
    }
    if (paymentRadios.length && paymentFields) {
      paymentRadios.forEach(r =>
        r.addEventListener("change", () => {
          updatePaymentFields();
          updateCheckoutSummary();
        })
      );
      updatePaymentFields();
    }
    if (orderTypeRadios.length && deliveryAddress && locationSection) {
      orderTypeRadios.forEach(r =>
        r.addEventListener("change", () => {
          const isPickup =
            document.querySelector('input[name="orderType"]:checked')?.value ===
            "pickup";
          deliveryAddress.required = !isPickup;
          locationSection.style.display = isPickup ? "none" : "block";
          updateCheckoutSummary();
        })
      );
    }
    if (useLocationBtn && deliveryAddress) {
      useLocationBtn.addEventListener("click", () => {
        if (!navigator.geolocation) {
          alert("Geolocation not supported.");
          return;
        }
        useLocationBtn.textContent = "Getting location...";
        navigator.geolocation.getCurrentPosition(
          pos => {
            const { latitude, longitude } = pos.coords;
            deliveryAddress.value = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
            useLocationBtn.textContent = "📍 Use My Location";
          },
          () => {
            alert("Could not get location. Enter it manually.");
            useLocationBtn.textContent = "📍 Use My Location";
          }
        );
      });
    }
    function prefillCheckout() {
      if (!currentUser) return;
      const nameEl = document.getElementById("checkoutName");
      const emailEl = document.getElementById("checkoutEmail");
      const phoneEl = document.getElementById("checkoutPhone");
      if (nameEl) nameEl.value = currentUser.name || "";
      if (emailEl) emailEl.value = currentUser.email || "";
      if (phoneEl) phoneEl.value = currentUser.phone || "";
    }
    // Checkout now lives on its own page (checkout.html).
    // The old modal was scrapped — keep the sign-in / empty-cart gates here.
    document.addEventListener(
      "click",
      e => {
        const btn = e.target.closest("#checkoutBtn");
        if (!btn) return;
        cart = JSON.parse(localStorage.getItem("cart") || "[]");
        if (!cart.length) {
          e.preventDefault();
          alert("Your cart is empty. Add something tasty first!");
          return;
        }
        if (!isLoggedIn) {
          e.preventDefault();
          alert("Please sign in to checkout.");
          showAuth("signin");
          return;
        }
        e.preventDefault();
        window.location.href = "checkout.html";
      },
      true
    );
    if (closeCheckout && checkoutModal) {
      closeCheckout.addEventListener("click", () =>
        checkoutModal.classList.remove("active")
      );
      checkoutModal.addEventListener("click", e => {
        if (e.target === checkoutModal) checkoutModal.classList.remove("active");
      });
    }
    function newOrderId() {
      return (
        "ORD-" +
        Date.now().toString(36).toUpperCase() +
        "-" +
        Math.random().toString(36).substring(2, 8).toUpperCase()
      );
    }
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", e => {
        e.preventDefault();
        if (!currentUser) {
          alert("Please sign in first.");
          return;
        }
        const isPickup =
          document.querySelector('input[name="orderType"]:checked')?.value ===
          "pickup";
        const paySel = document.querySelector('input[name="payment"]:checked');
        const method = paySel ? paySel.value : "cash";
        const distanceInput = document.getElementById("deliveryDistance");
        const km = distanceInput ? Math.max(1, Number(distanceInput.value) || 1) : 1;
        const deliveryFee = isPickup ? 0 : km * 10;
        const subtotal = cart.reduce(
          (s, item) => s + effectivePrice(item.price) * item.quantity,
          0
        );
        const tax = subtotal * 0.01;
        const total = Math.max(
          0,
          subtotal + tax + deliveryFee - (couponApplied ? couponDiscountValue : 0)
        );

        if (!isPickup && method === "balance") {
          const bal = getBalance();
          if (total > bal) {
            alert("Insufficient wallet balance. Please deposit funds.");
            return;
          }
          setBalance(bal - total);
          addHistory("withdraw", total);
          updateBalanceUI();
        }
        if (!isPickup && method === "mobile") {
          window.location.href = "https://paystack.shop/pay/paymentsuraj";
        }

        const order = {
          orderId: newOrderId(),
          userId: currentUser.id,
          items: cart.map(i => ({ ...i })),
          total,
          subtotal,
          couponUsed: couponApplied,
          paymentMethod: isPickup ? "pay_on_pickup" : method,
          address: deliveryAddress?.value || "",
          date: new Date().toISOString(),
          status: "ordered"
        };
        const orders = JSON.parse(localStorage.getItem("jabalOrders") || "[]");
        orders.push(order);
        localStorage.setItem("jabalOrders", JSON.stringify(orders));

        // Send order notification email to admin — roaldmason@gmail.com
        try {
          if (window.emailjs) {
            const itemsList = cart.map(i =>
              i.name + " x" + i.quantity + " = GH₵" + (effectivePrice(i.price) * i.quantity).toFixed(2)
            ).join(" | ");

            const orderMsg =
              "ORDER ID: " + order.orderId + "\n" +
              "DATE: " + new Date().toLocaleString() + "\n\n" +
              "--- CUSTOMER ---\n" +
              "Name: " + (currentUser.name || "N/A") + "\n" +
              "Email: " + (currentUser.email || "N/A") + "\n" +
              "Phone: " + (order.phone || currentUser.phone || "N/A") + "\n\n" +
              "--- ITEMS ---\n" +
              itemsList + "\n\n" +
              "--- TOTALS ---\n" +
              "Subtotal: GH₵" + subtotal.toFixed(2) + "\n" +
              "Tax (1%): GH₵" + (subtotal * 0.01).toFixed(2) + "\n" +
              (isPickup ? "Pickup (no delivery fee)\n" : "Delivery Fee: GH₵" + deliveryFee.toFixed(2) + "\n") +
              (couponApplied ? "Coupon Discount: -GH₵" + couponDiscountValue.toFixed(2) + "\n" : "") +
              "TOTAL: GH₵" + total.toFixed(2) + "\n\n" +
              "--- DELIVERY ---\n" +
              (isPickup ? "Pickup at store" : "Address: " + (order.address || "N/A")) + "\n" +
              "Payment: " + order.paymentMethod.toUpperCase();

            emailjs.send("service_rgour2a", "template_mcvnz2d", {
              to_email:  "roaldmason@gmail.com",
              to_name:   "Roald (Admin)",
              otp:       orderMsg,
              from_name: "🍽️ Jabal Eatery — New Order " + order.orderId
            }).catch(function(err) { console.warn("Admin notify failed:", err); });
          }
        } catch(e) {}

        cart = [];
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCart();
        checkoutModal.classList.remove("active");
        closeCartSidebar();
        alert(
          isPickup
            ? `Order placed! Pay GH₵${total.toFixed(
                2
              )} when you arrive at the pickup location.`
            : `Order placed successfully. Order ID: ${order.orderId}`
        );
      });
    }

    /* ---------- AUTH + OTP (LOCAL) ---------- */
    function showAuth(mode) {
      if (!authModal || !authOverlay) return;
      authOverlay.style.display = "block";
      authModal.style.display = "block";
      const title = document.getElementById("authModalTitle");
      const map = {
        signin: "WELCOME BACK",
        signup: "CREATE ACCOUNT",
        forgot: "RESET PASSWORD"
      };
      if (title) title.textContent = map[mode] || map.signin;
      [signinForm, signupForm, forgotPasswordForm].forEach(f => {
        if (f) {
          f.classList.remove("active");
          f.style.display = "none";
        }
      });
      if (otpLoginSection) {
        otpLoginSection.style.display = "none";
        otpLoginSection.classList.remove("active");
      }
      if (mode === "signin" && signinForm) {
        signinForm.style.display = "flex";
        signinForm.classList.add("active");
      } else if (mode === "signup" && signupForm) {
        signupForm.style.display = "flex";
        signupForm.classList.add("active");
      } else if (mode === "forgot" && forgotPasswordForm) {
        forgotPasswordForm.style.display = "flex";
        forgotPasswordForm.classList.add("active");
      }
    }
    function hideAuth() {
      if (authModal) authModal.style.display = "none";
      if (authOverlay) authOverlay.style.display = "none";
    }
    if (signinBtn) signinBtn.addEventListener("click", () => showAuth("signin"));
    if (goToSignup) goToSignup.addEventListener("click", () => showAuth("signup"));
    if (goToSignin) goToSignin.addEventListener("click", () => showAuth("signin"));
    if (forgotPassword) {
      forgotPassword.addEventListener("click", e => {
        e.preventDefault();
        showAuth("forgot");
      });
    }
    if (backToSignin)
      backToSignin.addEventListener("click", () => showAuth("signin"));
    if (authOverlay) authOverlay.addEventListener("click", hideAuth);
    if (emailLoginBtn && otpLoginBtn) {
      emailLoginBtn.addEventListener("click", () => {
        emailLoginBtn.classList.add("active");
        otpLoginBtn.classList.remove("active");
        if (signinForm) {
          signinForm.style.display = "flex";
          signinForm.classList.add("active");
        }
        if (otpLoginSection) {
          otpLoginSection.style.display = "none";
          otpLoginSection.classList.remove("active");
        }
      });
      otpLoginBtn.addEventListener("click", () => {
        otpLoginBtn.classList.add("active");
        emailLoginBtn.classList.remove("active");
        if (signinForm) {
          signinForm.style.display = "none";
          signinForm.classList.remove("active");
        }
        if (otpLoginSection) {
          otpLoginSection.style.display = "flex";
          otpLoginSection.classList.add("active");
        }
      });
    }
    if (goToEmailLogin)
      goToEmailLogin.addEventListener("click", () => showAuth("signin"));
    if (goToSignupFromOtp)
      goToSignupFromOtp.addEventListener("click", () => showAuth("signup"));

    // Referral validity hint (local)
    if (signupReferralCode && referralCodeStatus) {
      signupReferralCode.addEventListener("input", () => {
        const code = signupReferralCode.value.trim().toUpperCase();
        referralCodeStatus.textContent = "";
        referralCodeStatus.className = "referral-status";
        if (!code) return;
        const users = loadUsers();
        const ok = users.some(u => u.referralId === code);
        referralCodeStatus.textContent = ok ? "✓" : "✗";
        referralCodeStatus.className = "referral-status " + (ok ? "valid" : "invalid");
      });
    }

    // OTP storage (demo only)
    function loadOtps() {
      return JSON.parse(localStorage.getItem("jabalOtps") || "{}");
    }
    function saveOtps(map) {
      localStorage.setItem("jabalOtps", JSON.stringify(map));
    }
    function genOtp() {
      return Math.floor(100000 + Math.random() * 900000).toString();
    }
    function createOtp(contact) {
      const map = loadOtps();
      const code = genOtp();
      map[contact] = { code, exp: Date.now() + 5 * 60 * 1000 };
      saveOtps(map);
      alert(
        `Your one-time code is ${code}.\nFor now it is shown here. In production it would be sent via Gmail/Twilio.`
      );
    }
    function checkOtp(contact, code) {
      const map = loadOtps();
      const entry = map[contact];
      const ok = !!entry && entry.code === code && Date.now() < entry.exp;
      if (ok) {
        delete map[contact];
        saveOtps(map);
      }
      return ok;
    }

    // Sign-up (local users)
    if (signupForm) {
      signupForm.addEventListener("submit", e => {
        e.preventDefault();
        const name = signupName?.value.trim();
        const email = signupEmail?.value.trim().toLowerCase();
        const phoneRaw = signupPhone?.value.trim();
        const pw = signupPassword?.value;
        const confirm = signupConfirm?.value;
        const ref = signupReferralCode?.value.trim().toUpperCase() || null;
        if (!name || !email || !phoneRaw || !pw || !confirm) {
          alert("Please fill all fields.");
          return;
        }
        if (!agreeTerms?.checked) {
          alert("You must agree to the Terms & Conditions.");
          return;
        }
        if (pw !== confirm) {
          alert("Passwords do not match.");
          return;
        }
        if (pw.length < 8) {
          alert("Password must be at least 8 characters.");
          return;
        }
        const phoneDigits = phoneRaw.replace(/\D/g, "");
        if (phoneDigits.length < 9 || phoneDigits.length > 10) {
          alert("Please enter a valid phone number (9 or 10 digits).");
          return;
        }
        const phone = phoneDigits.startsWith("0") ? phoneDigits : "0" + phoneDigits;
        const users = loadUsers();
        if (users.some(u => u.email === email || u.phone === phone)) {
          alert("Account with this email or phone already exists.");
          return;
        }
        const u = {
          id: "u-" + Date.now().toString(36),
          name,
          email,
          phone,
          password: pw,
          isAdmin: false
        };
        u.referralId = generateReferralId(users.concat(u));
        // Referral rewards:
        // - Referrer gets 30 cedis
        // - New user gets 50 cedis
        let newUserBonus = 0;
        let referrerBonus = 0;
        let referrerId = null;
        if (ref) {
          const trimmed = ref.replace(/\s+/g, "").toUpperCase();
          const refUser = users.find(x => x.referralId === trimmed);
          if (refUser) {
            referrerId = refUser.id;
            u.referredBy = refUser.id;
            newUserBonus = 50;
            referrerBonus = 30;
          }
        }
        // Expose the completion function globally
        window.jabalCompleteSignup = function(payload) {
          const { u, users, newUserBonus, referrerId, referrerBonus } = payload || {};
          const allUsers = users || loadUsers();
          allUsers.push(u);
          saveUsers(allUsers);
          setAuthState(u);
          if (newUserBonus > 0) {
            const bal = getBalanceForUser(u.id) + newUserBonus;
            setBalanceForUser(u.id, bal);
            addHistoryForUser(u.id, "deposit", newUserBonus);
          }
          if (referrerId && referrerBonus > 0) {
            const balRef = getBalanceForUser(referrerId) + referrerBonus;
            setBalanceForUser(referrerId, balRef);
            addHistoryForUser(referrerId, "deposit", referrerBonus);
          }
          updateBalanceUI();
          applyUserHeader();
          alert("✅ Account created! Welcome, " + u.name + ".");
          hideAuth();
          signupForm.reset();
        };

        // Try to send email verification via EmailJS
        const doSignup = () => {
          if (window.sendVerificationEmail) {
            const submitBtn = signupForm.querySelector("[type=submit]");
            if (submitBtn) { submitBtn.textContent = "Sending code..."; submitBtn.disabled = true; }
            window.sendVerificationEmail(email, name)
              .then(() => {
                if (submitBtn) { submitBtn.textContent = "Create Account"; submitBtn.disabled = false; }
                window.pendingJabalSignup = { u, users: loadUsers(), newUserBonus, referrerId, referrerBonus };
                document.dispatchEvent(new CustomEvent("jabalSignupReady", { detail: { name, email } }));
              })
              .catch(() => {
                if (submitBtn) { submitBtn.textContent = "Create Account"; submitBtn.disabled = false; }
                // Fallback: create directly
                window.jabalCompleteSignup({ u, users: loadUsers(), newUserBonus, referrerId, referrerBonus });
              });
          } else {
            // EmailJS not loaded yet, create directly
            window.jabalCompleteSignup({ u, users: loadUsers(), newUserBonus, referrerId, referrerBonus });
          }
        };
        doSignup();
      });
    }

    // Sign-in OTP — handled by home.html EmailJS script (clones the elements after this runs)
    // We keep OTP box navigation init here for convenience
    if (signinOtpBoxes) {
      const boxes = signinOtpBoxes.querySelectorAll(".otp-box");
      boxes.forEach((box, i) => {
        box.addEventListener("input", e => {
          const v = e.target.value.replace(/\D/g, "").slice(-1);
          e.target.value = v;
          if (v && i < boxes.length - 1) boxes[i + 1].focus();
        });
        box.addEventListener("keydown", e => {
          if (e.key === "Backspace" && !e.target.value && i > 0)
            boxes[i - 1].focus();
        });
      });
      // Allow pasting a full 6‑digit code
      signinOtpBoxes.addEventListener("paste", e => {
        e.preventDefault();
        const text = (e.clipboardData || window.clipboardData)
          .getData("text")
          .replace(/\D/g, "")
          .slice(0, boxes.length);
        boxes.forEach((box, idx) => {
          box.value = text[idx] || "";
        });
      });
    }
    // signinForm submit is handled by home.html EmailJS inline script
    // (it clones signinForm after app-main.js runs, clearing our listener)

    // Separate phone OTP section
    let currentOtpPhone = null;
    if (sendOtpBtn && otpPhone) {
      sendOtpBtn.addEventListener("click", () => {
        const raw = otpPhone.value.trim();
        if (!raw) {
          alert("Enter your phone number.");
          return;
        }
        const phone = raw.startsWith("0") ? raw : "0" + raw;
        const users = loadUsers();
        const user = users.find(u => u.phone === phone);
        if (!user) {
          alert("No account found for that number.");
          return;
        }
        currentOtpPhone = phone;
        createOtp(phone);
        if (otpVerificationSection)
          otpVerificationSection.style.display = "block";
      });
    }
    if (verifyOtpBtn && otpCode) {
      verifyOtpBtn.addEventListener("click", () => {
        const code = otpCode.value.trim();
        if (!currentOtpPhone || !code) {
          alert("Enter the OTP sent to your phone.");
          return;
        }
        const users = loadUsers();
        const user = users.find(u => u.phone === currentOtpPhone);
        if (!user) {
          alert("Account not found.");
          return;
        }
        if (!checkOtp(currentOtpPhone, code)) {
          alert("Invalid or expired code.");
          return;
        }
        setAuthState(user);
        updateBalanceUI();
        applyUserHeader();
        if (otpVerificationSection)
          otpVerificationSection.style.display = "none";
        otpCode.value = "";
        hideAuth();
        alert(`Welcome back, ${user.name}!`);
      });
    }

    // Forgot password — sends a reset e-mail (auth-ui.js); no prompt() boxes.
    if (forgotPasswordForm && resetEmail) {
      forgotPasswordForm.addEventListener("submit", e => {
        e.preventDefault();
        const email = resetEmail.value.trim().toLowerCase();
        if (!email) { alert("Enter your registered email."); return; }
        const users = loadUsers();
        const user = users.find(u => u.email === email);
        if (!user) { alert("No account found with that email."); return; }
        if (window.jabalSendResetLink) {
          window.jabalSendResetLink(email, user.name)
            .then(() => alert("Password reset link sent to " + email + ". Check your inbox & spam. Note: finishing the reset page needs the backend — see CHANGES_DOCUMENTATION.md."))
            .catch(() => alert("Could not send the reset email right now. Please try again."));
        } else {
          alert("Email service is not loaded on this page yet.");
        }
      });
    }

    // Google / Apple sign-in are handled by auth-ui.js (real SDK flows
    // when config.js keys are set). This old prompt()-based mock was removed.

    /* ---------- HEADER PROFILE & WALLET ---------- */
    function applyUserHeader() {
      if (!signinBtn || !userProfile) return;
      if (currentUser) {
        signinBtn.style.display = "none";
        userProfile.style.display = "block";
        const cp = document.querySelector(".change-pwd-item");
        if (cp) cp.style.display = currentUser.googleAccount ? "none" : "";
        if (profilePic) {
          const stored =
            localStorage.getItem("jabalUserPhoto_" + currentUser.id) ||
            currentUser.profilePhoto;
          if (stored) {
            profilePic.innerHTML = "";
            const img = document.createElement("img");
            img.src = stored;
            img.alt = currentUser.name;
            img.style.cssText =
              "width:100%;height:100%;border-radius:50%;object-fit:cover;";
            profilePic.appendChild(img);
          } else {
            const initials = (currentUser.name || "?")
              .split(" ")
              .map(n => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2);
            profilePic.textContent = initials;
          }
        }
      } else {
        signinBtn.style.display = "inline-block";
        userProfile.style.display = "none";
      }
    }
    applyUserHeader();
    updateBalanceUI();

    if (logoutBtn) {
      logoutBtn.addEventListener("click", e => {
        e.stopPropagation();
        const doLogout = () => {
          clearAuthState();
          localStorage.removeItem("jabalAdmin");
          applyUserHeader();
          updateBalanceUI();
        };
        if (window.jabalConfirmLogout) window.jabalConfirmLogout(doLogout);
        else if (confirm("Log out of Jabal Eatery?")) doLogout();
      });
    }
    if (userProfile && profileMenu) {
      userProfile.addEventListener("click", e => {
        e.stopPropagation();
        profileMenu.style.display =
          profileMenu.style.display === "block" ? "none" : "block";
      });
      document.addEventListener("click", () => {
        profileMenu.style.display = "none";
      });
    }
    if (myOrdersBtn)
      myOrdersBtn.addEventListener(
        "click",
        () => (window.location.href = "order-history.html")
      );
    if (walletLink)
      walletLink.addEventListener(
        "click",
        () => (window.location.href = "wallet.html")
      );
    if (favoritesLink)
      favoritesLink.addEventListener(
        "click",
        () => (window.location.href = "favorites.html")
      );
    if (changePasswordBtn)
      changePasswordBtn.addEventListener(
        "click",
        () => (window.location.href = "update-profile.html")
      );
    if (updateProfileBtn)
      updateProfileBtn.addEventListener(
        "click",
        () => (window.location.href = "update-profile.html")
      );

    const downloadHistoryBtn = document.getElementById("downloadHistoryBtn");

    if (userBalance) {
      userBalance.addEventListener("click", () => {
        if (!currentUser) {
          alert("Please sign in to view your wallet.");
          showAuth("signin");
          return;
        }
        window.location.href = "wallet.html";
      });
    }
    if (balanceModal) {
      if (closeBalance)
        closeBalance.addEventListener("click", () =>
          balanceModal.classList.remove("active")
        );
      balanceModal.addEventListener("click", e => {
        if (e.target === balanceModal) balanceModal.classList.remove("active");
      });
      if (transactionHistoryBtn && historyPanel) {
        transactionHistoryBtn.addEventListener("click", () => {
          historyPanel.style.display =
            historyPanel.style.display === "block" ? "none" : "block";
          if (historyPanel.style.display === "block") renderHistory();
        });
      }
      if (downloadHistoryBtn) {
        downloadHistoryBtn.addEventListener("click", () => {
          const history = JSON.parse(localStorage.getItem(historyKey()) || "[]");
          if (!history.length) {
            alert("No transactions to download yet.");
            return;
          }
          const lines = [];
          lines.push("JABAL EATERY - WALLET HISTORY");
          lines.push("");
          history.forEach(item => {
            lines.push(
              `${item.type.toUpperCase()} | GH₵ ${Number(item.amount || 0).toFixed(
                2
              )} | ${new Date(item.date).toLocaleString()}`
            );
          });
          const blob = new Blob([lines.join("\n")], { type: "text/plain" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "wallet_history.txt";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        });
      }
    }

    /* ---------- FAVORITES (bookmark icon) ---------- */
    const BOOKMARK_SVG =
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="__FILL__" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z"/></svg>';
    function favKey() {
      // Re-read the user each time so favourites follow sign-in/out
      const u = JSON.parse(localStorage.getItem("jabalUser") || "null");
      return "jabalFavorites_" + (u?.id || currentUser?.id || "guest");
    }
    function getFavs() {
      try { return JSON.parse(localStorage.getItem(favKey()) || "[]"); } catch (e) { return []; }
    }
    function setFavs(list) {
      localStorage.setItem(favKey(), JSON.stringify(list));
    }
    function paintFavBtn(btn, saved) {
      btn.classList.toggle("saved", saved);
      btn.setAttribute("aria-pressed", saved ? "true" : "false");
      btn.title = saved ? "Saved to favourites" : "Save to favourites";
      btn.innerHTML = BOOKMARK_SVG.replace("__FILL__", saved ? "currentColor" : "none");
    }
    // Idempotent: safe to call again for cards injected later (admin items)
    window.jabalInitFavBtns = function () {
      const favs = getFavs();
      document.querySelectorAll(".product-details").forEach(card => {
        const name =
          card.getAttribute("data-name") ||
          card.querySelector("h2")?.textContent.trim();
        if (!name) return;
        let btn = card.querySelector(".fav-bookmark-btn");
        if (!btn) {
          btn = document.createElement("button");
          btn.type = "button";
          btn.className = "fav-bookmark-btn";
          const imgWrap = card.querySelector(".product-image") || card;
          imgWrap.appendChild(btn);
        }
        paintFavBtn(btn, favs.includes(name));
      });
    };
    window.jabalInitFavBtns();
    document.addEventListener("click", e => {
      const btn = e.target.closest(".fav-bookmark-btn, .fav-heart-btn");
      if (!btn) return;
      e.preventDefault();
      e.stopPropagation();
      const card = btn.closest(".product-details");
      if (!card) return;
      const name =
        card.getAttribute("data-name") ||
        card.querySelector("h2")?.textContent.trim();
      if (!name) return;
      let favs = getFavs();
      if (favs.includes(name)) favs = favs.filter(x => x !== name);
      else favs.push(name);
      setFavs(favs);
      document.querySelectorAll(".product-details").forEach(c => {
        const n = c.getAttribute("data-name") || c.querySelector("h2")?.textContent.trim();
        const b = c.querySelector(".fav-bookmark-btn");
        if (b && n === name) paintFavBtn(b, favs.includes(n));
      });
    });

    /* ---------- PRODUCT CARD NAV (delegated: works for admin-injected cards too) ---------- */
    document.addEventListener("click", e => {
      const el = e.target.closest(".product-clickable");
      if (el) {
        if (e.target.closest(".fav-bookmark-btn, .fav-heart-btn") || e.target.closest(".cart-btn")) return;
        const card = el.closest(".product-details");
        if (!card) return;
        const name = encodeURIComponent(
          card.getAttribute("data-name") || card.querySelector("h2")?.textContent || ""
        );
        const price = card.getAttribute("data-price") || "";
        const img = encodeURIComponent(
          card.getAttribute("data-image") || card.querySelector("img")?.src || ""
        );
        const desc = encodeURIComponent(
          card.getAttribute("data-description") || ""
        );
        if (name) {
          window.location.href = `product-detail.html?name=${name}&price=${price}&image=${img}&desc=${desc}`;
        }
      }
    });

    /* ---------- KEYBOARD ESC ---------- */
    document.addEventListener("keydown", e => {
      if (e.key === "Escape") {
        hideAuth();
        if (checkoutModal) checkoutModal.classList.remove("active");
        closeCartSidebar();
        if (balanceModal) balanceModal.classList.remove("active");
      }
    });

    /* ---------- INITIAL ---------- */
    updateCart();
  } catch (err) {
    console.error("Fatal error in app-main.js", err);
    try {
      document.body.classList.remove("page-loading");
    } catch (_) {}
  }
});

