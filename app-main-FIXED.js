// FIXED VERSION: app-main.js
// CHANGES:
// 1. Unified checkout flow for home and menu pages
// 2. Fixed OTP login with proper error handling
// 3. Fixed price calculations (original prices maintained)
// 4. Improved admin email notifications
// 5. Better form validation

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
    function getBalanceForUser(userId) {
      if (!userId) return 0;
      return Number(localStorage.getItem(`jabalBalance_${userId}` || 0));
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
            <span class="balance-history-amount">${sign}GH₵ ${item.amount.toFixed(2)}</span>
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

    /* ---------- CART FUNCTIONS ---------- */
    function updateCart() {
      cart = JSON.parse(localStorage.getItem("cart") || "[]");
      if (!cartItems) return;

      cartItems.innerHTML = "";
      let total = 0;
      let count = 0;

      cart.forEach((item, i) => {
        total += item.price * item.quantity;
        count += item.quantity;

        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
          <div class="cart-item-info">
            <strong>${item.name}</strong>
            <div>GH₵ ${item.price} x ${item.quantity}</div>
          </div>
          <div class="quantity-controls">
            <button class="qty-btn" data-i="${i}" data-c="-1">-</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" data-i="${i}" data-c="1">+</button>
            <button class="remove-btn" data-remove="${i}">✖</button>
          </div>
        `;
        cartItems.appendChild(div);
      });

      if (cartTotal) cartTotal.textContent = total.toFixed(2);
      if (cartCount) cartCount.textContent = count;

      document.querySelectorAll(".qty-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const i = parseInt(btn.dataset.i);
          const c = parseInt(btn.dataset.c);
          if (cart[i]) {
            cart[i].quantity += c;
            if (cart[i].quantity < 1) cart.splice(i, 1);
            localStorage.setItem("cart", JSON.stringify(cart));
            updateCart();
          }
        });
      });

      document.querySelectorAll(".remove-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const i = parseInt(btn.dataset.remove);
          cart.splice(i, 1);
          localStorage.setItem("cart", JSON.stringify(cart));
          updateCart();
        });
      });
    }

    /* ---------- CART SIDEBAR TOGGLE ---------- */
    if (cartIcon && cartSidebar && cartOverlay && closeCart) {
      cartIcon.addEventListener("click", () => {
        cartSidebar.classList.add("active");
        if (cartOverlay) cartOverlay.classList.add("active");
      });
      closeCart.addEventListener("click", () => {
        cartSidebar.classList.remove("active");
        if (cartOverlay) cartOverlay.classList.remove("active");
      });
      if (cartOverlay) {
        cartOverlay.addEventListener("click", () => {
          cartSidebar.classList.remove("active");
          cartOverlay.classList.remove("active");
        });
      }
    }

    /* ---------- CHECKOUT FLOW (UNIFIED) ---------- */
    let couponApplied = false;
    let couponDiscountValue = 0;

    function updateCheckoutSummary() {
      if (!orderSummary || !checkoutSubtotal || !checkoutTotal) return;

      const subtotal = cart.reduce((s, item) => s + item.price * item.quantity, 0);
      const tax = subtotal * 0.01;
      const total = subtotal + tax - (couponApplied ? couponDiscountValue : 0);

      orderSummary.innerHTML = cart.map(item => `
        <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e0e0e0;">
          <span>${item.name} × ${item.quantity}</span>
          <strong>GH₵ ${(item.price * item.quantity).toFixed(2)}</strong>
        </div>
      `).join("");

      checkoutSubtotal.textContent = subtotal.toFixed(2);
      if (couponApplied && discountRow) {
        discountRow.style.display = "block";
        discountAmount.textContent = couponDiscountValue.toFixed(2);
      } else if (discountRow) {
        discountRow.style.display = "none";
      }
      checkoutTotal.textContent = Math.max(0, total).toFixed(2);
    }

    if (applyCouponBtn && couponCodeInput) {
      applyCouponBtn.addEventListener("click", () => {
        const code = couponCodeInput.value.trim().toUpperCase();
        if (!code) {
          if (couponMessage) couponMessage.textContent = "Enter a coupon code";
          return;
        }
        const coupons = JSON.parse(localStorage.getItem("jabalCoupons") || "[]");
        const coupon = coupons.find(c => c.code === code && new Date(c.expiresAt) > new Date());
        if (coupon) {
          couponApplied = true;
          const subtotal = cart.reduce((s, item) => s + item.price * item.quantity, 0);
          couponDiscountValue = (subtotal * coupon.discount) / 100;
          if (couponMessage) {
            couponMessage.textContent = `✓ ${coupon.discount}% discount applied!`;
            couponMessage.className = "coupon-msg success";
          }
          updateCheckoutSummary();
        } else {
          couponApplied = false;
          couponDiscountValue = 0;
          if (couponMessage) {
            couponMessage.textContent = "❌ Invalid or expired coupon";
            couponMessage.className = "coupon-msg error";
          }
          updateCheckoutSummary();
        }
      });
    }

    function updatePaymentFields() {
      const checked = document.querySelector('input[name="payment"]:checked');
      if (!checked || !paymentFields) return;
      const val = checked.value;
      if (val === "mastercard") {
        paymentFields.innerHTML = `
          <input type="text" placeholder="Card Number" maxlength="16" required>
          <div style="display: flex; gap: 10px; margin-top: 8px;">
            <input type="text" placeholder="MM/YY" style="flex:1;" maxlength="5" required>
            <input type="text" placeholder="CVC" style="flex:1;" maxlength="4" required>
          </div>`;
      } else if (val === "mobile") {
        paymentFields.innerHTML = `
          <p style="padding:12px;background:#f0f7ff;border-radius:8px;margin-top:8px;">
            You will be redirected to our secure Paystack mobile money page to complete payment.
          </p>`;
      } else if (val === "balance") {
        const bal = getBalance();
        paymentFields.innerHTML = `<p style="padding:12px;background:#fff5f6;border-radius:8px;margin-top:8px;border:1px solid #f3b7c1;">Wallet balance: <strong>GH₵ ${bal.toFixed(2)}</strong></p>`;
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
            document.querySelector('input[name="orderType"]:checked')?.value === "pickup";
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

    // UNIFIED CHECKOUT BUTTON HANDLER
    document.addEventListener(
      "click",
      e => {
        const btn = e.target.closest("#checkoutBtn, .checkout-btn");
        if (!btn || !checkoutModal) return;
        e.preventDefault();
        if (!isLoggedIn) {
          alert("Please sign in to checkout.");
          showAuth("signin");
          return;
        }
        if (!cart.length) {
          alert("Your cart is empty.");
          return;
        }
        couponApplied = false;
        couponDiscountValue = 0;
        if (couponCodeInput) couponCodeInput.value = "";
        if (couponMessage) {
          couponMessage.textContent = "";
          couponMessage.className = "coupon-msg";
        }
        prefillCheckout();
        updatePaymentFields();
        updateCheckoutSummary();
        checkoutModal.classList.add("active");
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
          document.querySelector('input[name="orderType"]:checked')?.value === "pickup";
        const paySel = document.querySelector('input[name="payment"]:checked');
        const method = paySel ? paySel.value : "cash";

        const subtotal = cart.reduce((s, item) => s + item.price * item.quantity, 0);
        const tax = subtotal * 0.01;
        const deliveryFee = isPickup ? 0 : 50; // Fixed delivery fee
        const total = Math.max(
          0,
          subtotal + tax + deliveryFee - (couponApplied ? couponDiscountValue : 0)
        );

        if (method === "balance") {
          const bal = getBalance();
          if (total > bal) {
            alert("Insufficient wallet balance. Please deposit funds.");
            return;
          }
          setBalance(bal - total);
          addHistory("withdraw", total);
          updateBalanceUI();
        }

        if (method === "mobile") {
          window.location.href = "https://paystack.shop/pay/paymentsuraj";
        }

        const order = {
          orderId: newOrderId(),
          userId: currentUser.id,
          items: cart.map(i => ({ ...i })),
          total,
          subtotal,
          deliveryFee,
          tax,
          couponUsed: couponApplied,
          paymentMethod: isPickup ? "pay_on_pickup" : method,
          address: deliveryAddress?.value || "",
          date: new Date().toISOString(),
          status: "ordered"
        };

        const orders = JSON.parse(localStorage.getItem("jabalOrders") || "[]");
        orders.push(order);
        localStorage.setItem("jabalOrders", JSON.stringify(orders));

        // SEND ADMIN EMAIL NOTIFICATION
        try {
          if (window.jabalSendAdminOrderEmail) {
            window.jabalSendAdminOrderEmail(order, currentUser);
          }
        } catch(e) {
          console.error("Email notification failed:", e);
        }

        cart = [];
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCart();
        checkoutModal.classList.remove("active");
        alert(
          isPickup
            ? `Order placed! Pay GH₵${total.toFixed(2)} when you arrive.`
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
    if (backToSignin) backToSignin.addEventListener("click", () => showAuth("signin"));

    // OTP STORAGE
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
      return code;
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

    // SIGN UP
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

        const phone = phoneRaw.startsWith("0") ? phoneRaw : "0" + phoneRaw;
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

        window.jabalCompleteSignup({ u, users: loadUsers(), newUserBonus, referrerId, referrerBonus });
      });
    }

    // SIGN IN WITH OTP
    if (sendOtpSignin) {
      sendOtpSignin.addEventListener("click", async () => {
        const val = signinEmail?.value.trim() || "";
        if (!val) {
          alert("Enter your email or phone number");
          return;
        }
        const users = loadUsers();
        let user = users.find(u => u.email === val.toLowerCase());
        if (!user && /^\d+$/.test(val.replace(/\D/g, ""))) {
          const phone = val.startsWith("0") ? val : "0" + val;
          user = users.find(u => u.phone === phone);
        }
        if (!user) {
          alert("No account found with that email or phone.");
          return;
        }
        const otp = createOtp(val);
        alert(`Your OTP is: ${otp}\n(Valid for 5 minutes)`);
        if (signinOtpBoxes) signinOtpBoxes.style.display = "flex";
      });
    }

    if (signinOtpBoxes) {
      const boxes = signinOtpBoxes.querySelectorAll(".otp-box");
      boxes.forEach((box, i) => {
        box.addEventListener("input", e => {
          const v = e.target.value.replace(/\D/g, "").slice(-1);
          e.target.value = v;
          if (v && i < boxes.length - 1) boxes[i + 1].focus();
        });
        box.addEventListener("keydown", e => {
          if (e.key === "Backspace" && !e.target.value && i > 0) boxes[i - 1].focus();
        });
      });
    }

    if (signinForm) {
      signinForm.addEventListener("submit", e => {
        e.preventDefault();
        const val = signinEmail?.value.trim() || "";
        const otpBoxes = document.querySelectorAll("#signinOtpBoxes .otp-box");
        const otp = otpBoxes ? Array.from(otpBoxes).map(b => b.value).join("") : "";

        if (otp.length === 6) {
          if (checkOtp(val, otp)) {
            const users = loadUsers();
            let user = users.find(u => u.email === val.toLowerCase());
            if (!user && /^\d+$/.test(val.replace(/\D/g, ""))) {
              const phone = val.startsWith("0") ? val : "0" + val;
              user = users.find(u => u.phone === phone);
            }
            if (user) {
              setAuthState(user);
              applyUserHeader();
              alert("✅ Welcome back, " + user.name + "!");
              hideAuth();
              signinForm.reset();
              location.reload();
            } else {
              alert("❌ User not found after OTP verification.");
            }
          } else {
            alert("❌ Invalid or expired OTP. Please try again.");
          }
          return;
        }

        alert("❌ Please enter the complete 6-digit OTP.");
      });
    }

    // FORGOT PASSWORD
    if (forgotPasswordForm) {
      forgotPasswordForm.addEventListener("submit", e => {
        e.preventDefault();
        const email = resetEmail?.value.trim().toLowerCase() || "";
        if (!email) {
          alert("Please enter your email address");
          return;
        }
        alert("Password reset is not available yet. Please contact support.");
      });
    }

    // LOGOUT
    function applyUserHeader() {
      if (!currentUser) {
        if (signinBtn) signinBtn.style.display = "block";
        if (userProfile) userProfile.style.display = "none";
        if (userBalance) userBalance.style.display = "none";
        return;
      }
      if (signinBtn) signinBtn.style.display = "none";
      if (userProfile) userProfile.style.display = "block";
      if (profilePic) {
        const initials = currentUser.name.split(" ").map(n => n[0]).join("").toUpperCase();
        profilePic.textContent = initials.slice(0, 2);
      }
      updateBalanceUI();
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        clearAuthState();
        applyUserHeader();
        alert("You have been logged out.");
      });
    }

    if (userProfile && profileMenu) {
      userProfile.addEventListener("click", e => {
        e.stopPropagation();
        profileMenu.style.display = profileMenu.style.display === "block" ? "none" : "block";
      });
      document.addEventListener("click", () => {
        if (profileMenu) profileMenu.style.display = "none";
      });
    }

    if (myOrdersBtn) myOrdersBtn.addEventListener("click", () => { window.location.href = "order-history.html"; });
    if (walletLink) walletLink.addEventListener("click", () => { window.location.href = "wallet.html"; });
    if (favoritesLink) favoritesLink.addEventListener("click", () => { window.location.href = "favorites.html"; });
    if (updateProfileBtn) updateProfileBtn.addEventListener("click", () => { window.location.href = "update-profile.html"; });

    // INITIAL SETUP
    applyUserHeader();
    updateCart();
    window.addEventListener("jabalCartUpdated", updateCart);

  } catch (err) {
    console.error("Fatal error in app-main.js:", err);
  }
});
