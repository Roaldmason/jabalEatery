import { library, icon } from '@fortawesome/fontawesome-svg-core';
import { faCat } from '@fortawesome/free-solid-svg-icons'; // Example icon

document.addEventListener("DOMContentLoaded", () => {
     try {
     /* =========================
         GLOBAL STATE
     ========================= */
    const API_BASE = window.JABAL_API_BASE || "http://localhost:5000/api";
    let cart = JSON.parse(localStorage.getItem("cart")) || [];
    let isLoggedIn = localStorage.getItem("jabalUser") ? true : false;
    let currentUser = localStorage.getItem("jabalUser") ? JSON.parse(localStorage.getItem("jabalUser")) : null;
    let accessToken = localStorage.getItem("jabalAccessToken") || "";

    async function apiFetch(path, options = {}) {
        const config = { method: "GET", headers: {}, credentials: "include", ...options };
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        if (config.body && typeof config.body === "object") {
            config.headers["Content-Type"] = "application/json";
            config.body = JSON.stringify(config.body);
        }
        const res = await fetch(`${API_BASE}${path}`, config);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            const message = data?.message || data?.error || "Request failed";
            throw new Error(message);
        }
        return data;
    }

    function setAuthState(user, token) {
        currentUser = user;
        isLoggedIn = true;
        if (token) {
            accessToken = token;
            localStorage.setItem("jabalAccessToken", token);
        }
        localStorage.setItem("jabalUser", JSON.stringify(user));
    }

    function clearAuthState() {
        currentUser = null;
        isLoggedIn = false;
        accessToken = "";
        localStorage.removeItem("jabalUser");
        localStorage.removeItem("jabalAccessToken");
    }

    /* =========================
       DOM ELEMENTS
    ========================= */
    const body = document.body;
    const darkToggle = document.getElementById("darkToggle");

    // Cart elements
    const cartIcon = document.getElementById("cartIcon");
    const cartSidebar = document.getElementById("cartSidebar");
    const cartOverlay = document.getElementById("cartOverlay");
    const closeCart = document.getElementById("closeCart");
    const cartItems = document.getElementById("cartItems");
    const cartTotal = document.getElementById("cartTotal");
    const cartCount = document.getElementById("cartCount");

    // Checkout elements
    const checkoutBtn = document.querySelector(".checkout-btn");
    const checkoutModal = document.getElementById("checkoutModal");
    const closeCheckout = document.getElementById("closeCheckout");
    const checkoutForm = document.getElementById("checkoutForm");

    // Auth elements
    const authModal = document.getElementById("authModal");
    const authOverlay = document.getElementById("authOverlay");
    const signinBtn = document.getElementById("signin");

    // Forms
    const signinForm = document.getElementById("signinForm");
    const signupForm = document.getElementById("signupForm");
    const forgotPasswordForm = document.getElementById("forgotPasswordForm");

    // Navigation
    const productBarLinks = document.querySelectorAll(".product-bar a");
    const searchInput = document.getElementById("productSearch");

    // User profile
    const userProfile = document.getElementById("userProfile");
    const profilePic = document.getElementById("profilePic");
    const profileMenu = document.getElementById("profileMenu");
    const logoutBtn = document.getElementById("logoutBtn");

    // Balance / wallet
    const userBalance = document.getElementById("userBalance");
    const balanceAmount = document.getElementById("balanceAmount");
    const balanceModal = document.getElementById("balanceModal");
    const closeBalance = document.getElementById("closeBalance");
    const modalBalanceAmount = document.getElementById("modalBalanceAmount");
    const transactionHistoryBtn = document.getElementById("transactionHistoryBtn");
    const historyPanel = document.getElementById("historyPanel");
    const historyList = document.getElementById("historyList");

    // Auth toggles
    const emailLoginBtn = document.getElementById("emailLoginBtn");
    const otpLoginBtn = document.getElementById("otpLoginBtn");
    const goToSignup = document.getElementById("goToSignup");
    const goToSignin = document.getElementById("goToSignin");
    const forgotPassword = document.getElementById("forgotPassword");
    const backToSignin = document.getElementById("backToSignin");

    // OTP elements
    const otpPhone = document.getElementById("otpPhone");
    const sendOtpBtn = document.getElementById("sendOtpBtn");
    const otpVerificationSection = document.getElementById("otpVerificationSection");
    const otpCode = document.getElementById("otpCode");
    const verifyOtpBtn = document.getElementById("verifyOtpBtn");

    // Signup elements
    const signupName = document.getElementById("signupName");
    const signupReferralCode = document.getElementById("signupReferralCode");
    const referralCodeStatus = document.getElementById("referralCodeStatus");
    const signupEmail = document.getElementById("signupEmail");
    const signupPhone = document.getElementById("signupPhone");
    const signupPassword = document.getElementById("signupPassword");
    const signupConfirm = document.getElementById("signupConfirm");
    const agreeTerms = document.getElementById("agreeTerms");

    // Signin elements
    const signinEmail = document.getElementById("signinEmail");
    const signinPassword = document.getElementById("signinPassword");
    const signinPhone = document.getElementById("signinPhone");
    const rememberMe = document.getElementById("rememberMe");

    // Reset password (email only, no OTP)
    const resetEmail = document.getElementById("resetEmail");

    const googleBtns = document.querySelectorAll(".google-login-btn");
    const otpLoginSection = document.getElementById("otpLoginSection");
    const goToEmailLogin = document.getElementById("goToEmailLogin");
    const goToSignupFromOtp = document.getElementById("goToSignupFromOtp");

    /* Dark mode handled by shared.js - avoid duplicate handler */

    /* =========================
       PRODUCT BAR NAVIGATION FIX
    ========================= */
    if (productBarLinks.length > 0) {
        productBarLinks.forEach(link => {
            link.addEventListener("click", (e) => {
                e.preventDefault();
                const targetId = link.getAttribute("href");
                if (targetId && targetId !== "#") {
                    const targetElement = document.querySelector(targetId);
                    if (targetElement) {
                        targetElement.scrollIntoView({ 
                            behavior: "smooth",
                            block: "start"
                        });
                    }
                }
            });
        });
    }

    /* =========================
       SEARCH FUNCTIONALITY
    ========================= */
    function handleSearch(searchTerm) {
        const products = document.querySelectorAll(".product-details");
        
        products.forEach(product => {
            const title = product.querySelector("h2")?.textContent.toLowerCase() || "";
            const desc = product.querySelector(".subtitle")?.textContent.toLowerCase() || "";
            const category = product.getAttribute("data-category") || "";
            
            if (title.includes(searchTerm) || desc.includes(searchTerm) || category.includes(searchTerm) || searchTerm === "") {
                product.style.display = "flex";
            } else {
                product.style.display = "none";
            }
        });
    }

    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            const searchTerm = e.target.value.toLowerCase();
            handleSearch(searchTerm);
        });
    }

    // Make searchProducts available globally for inline handlers
    window.searchProducts = function() {
        const searchInput = document.getElementById("productSearch");
        if (searchInput) {
            const searchTerm = searchInput.value.toLowerCase();
            handleSearch(searchTerm);
        }
    };

    /* =========================
       PRODUCT FILTER FUNCTIONALITY
    ========================= */
    window.filterProducts = function(category) {
        const products = document.querySelectorAll(".product-details");
        
        products.forEach(product => {
            if (category === "all") {
                product.style.display = "flex";
            } else {
                const productCategory = product.getAttribute("data-category");
                if (productCategory === category) {
                    product.style.display = "flex";
                } else {
                    product.style.display = "none";
                }
            }
        });

        // Scroll to top of products section
        const firstProduct = document.querySelector(".product-wrapper");
        if (firstProduct) {
            firstProduct.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    /* =========================
       CART FUNCTIONS
    ========================= */
    function updateCart() {
        cart = JSON.parse(localStorage.getItem("cart")) || [];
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
        localStorage.setItem("cart", JSON.stringify(cart));
    }

    // Add to cart - document delegation so it works on home & menu
    document.addEventListener("click", (e) => {
        const btn = e.target.closest(".cart-btn");
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        const card = btn.closest(".product-details");
        if (!card) return;
        const name = (card.querySelector("h2") || {})?.textContent?.trim() || card.getAttribute("data-name") || "Product";
        const price = Number(card.getAttribute("data-price") || 0) || 0;
        const image = card.getAttribute("data-image") || card.querySelector("img")?.src || "";
        cart = JSON.parse(localStorage.getItem("cart")) || [];
        const existing = cart.find(i => i.name === name);
        if (existing) existing.quantity += 1;
        else cart.push({ name, price, quantity: 1, image });
        localStorage.setItem("cart", JSON.stringify(cart));
        updateCart();
    });

    // Cart item controls - use event delegation with closest for reliability
    if (cartItems) {
        cartItems.addEventListener("click", (e) => {
            e.preventDefault();
            const qtyBtn = e.target.closest(".qty-btn");
            const removeBtn = e.target.closest(".remove-btn");
            
            if (qtyBtn && qtyBtn.dataset.i !== undefined) {
                const i = parseInt(qtyBtn.dataset.i, 10);
                const delta = parseInt(qtyBtn.dataset.c, 10);
                cart = JSON.parse(localStorage.getItem("cart")) || [];
                if (cart[i]) {
                    cart[i].quantity += delta;
                    if (cart[i].quantity <= 0) cart.splice(i, 1);
                    localStorage.setItem("cart", JSON.stringify(cart));
                    updateCart();
                }
            } else if (removeBtn && removeBtn.dataset.remove !== undefined) {
                const i = parseInt(removeBtn.dataset.remove, 10);
                cart = JSON.parse(localStorage.getItem("cart")) || [];
                cart.splice(i, 1);
                localStorage.setItem("cart", JSON.stringify(cart));
                updateCart();
            }
        });
    }

    // Cart sidebar controls
    if (cartIcon) {
        cartIcon.addEventListener("click", () => {
            if (cartSidebar) cartSidebar.classList.add("active");
            if (cartOverlay) cartOverlay.classList.add("active");
        });
    }

    const closeCartSidebar = () => {
        if (cartSidebar) cartSidebar.classList.remove("active");
        if (cartOverlay) cartOverlay.classList.remove("active");
    };

    if (closeCart) closeCart.addEventListener("click", closeCartSidebar);
    if (cartOverlay) cartOverlay.addEventListener("click", closeCartSidebar);

    /* =========================
       CHECKOUT BUTTON - EVENT DELEGATION (GUARANTEED TO WORK)
    ========================= */
    document.addEventListener("click", (e) => {
        const checkoutBtn = e.target.closest("#checkoutBtn, .checkout-btn");
        if (!checkoutBtn) return;
        e.preventDefault();
        e.stopPropagation();
        console.log('[jabal] checkout button clicked via delegation');
        
        cart = JSON.parse(localStorage.getItem("cart")) || [];
        if (!isLoggedIn) {
            alert("Please sign in to checkout");
            const authModal = document.getElementById("authModal");
            if (authModal) {
                console.log('[jabal] showing auth modal');
                showAuthModal("signin");
            }
        } else if (!cart.length) {
            alert("Your cart is empty!");
        } else {
            const checkoutModal = document.getElementById("checkoutModal");
            if (checkoutModal) {
                couponApplied = false;
                checkoutModal.classList.add("active");
                updateCheckoutSummary();
                prefillCheckout();
                if (typeof updatePaymentFields === "function") updatePaymentFields();
                console.log('[jabal] checkout modal opened');
            }
        }
    }, true);

    let couponApplied = false;
    let couponDiscountValue = 0;

    function isFriday() { return new Date().getDay() === 5; }
    function isAdmin() { return !!localStorage.getItem("jabalAdmin") || (currentUser?.roles && currentUser.roles.includes("ADMIN")); }
    function hasReferralDiscount() { return !!currentUser?.referredBy; }

    function getEffectivePrice(basePrice) {
        let p = basePrice * 0.9;
        if (isFriday()) p *= 0.9;
        if (isAdmin()) p *= 0.9;
        if (hasReferralDiscount()) p *= 0.9;
        return p;
    }

    function updateCheckoutSummary() {
        cart = JSON.parse(localStorage.getItem("cart")) || [];
        const orderSummary = document.getElementById("orderSummary");
        if (orderSummary) {
            orderSummary.innerHTML = "";
            cart.forEach(item => {
                const effPrice = getEffectivePrice(item.price);
                const div = document.createElement("div");
                div.style.cssText = "display: flex; justify-content: space-between; padding: 10px; border-bottom: 1px solid #eee;";
                div.innerHTML = `<span>${item.name} x ${item.quantity}</span><span>GH₵ ${(effPrice * item.quantity).toFixed(2)}</span>`;
                orderSummary.appendChild(div);
            });
        }
        let subtotal = cart.reduce((sum, item) => sum + (getEffectivePrice(item.price) * item.quantity), 0);
        const isPickup = document.querySelector('input[name="orderType"]:checked')?.value === "pickup";
        const deliveryFee = isPickup ? 0 : 5;
        const discount = couponApplied ? couponDiscountValue : 0;
        const total = Math.max(0, subtotal + deliveryFee - discount);
        const subEl = document.getElementById("checkoutSubtotal");
        const totalEl = document.getElementById("checkoutTotal");
        const discRow = document.getElementById("discountRow");
        const discAmt = document.getElementById("discountAmount");
        const delRow = document.getElementById("deliveryRow");
        const delAmt = document.getElementById("deliveryFeeAmount");
        if (subEl) subEl.textContent = subtotal.toFixed(2);
        if (totalEl) totalEl.textContent = total.toFixed(2);
        if (discRow) discRow.style.display = couponApplied ? "block" : "none";
        if (discAmt) discAmt.textContent = discount.toFixed(2);
        if (delRow) delRow.style.display = isPickup ? "none" : "flex";
        if (delAmt) delAmt.textContent = deliveryFee.toFixed(2);
    }

    const applyCouponBtn = document.getElementById("applyCouponBtn");
    const couponCodeInput = document.getElementById("couponCode");
    const couponMessage = document.getElementById("couponMessage");
    if (applyCouponBtn && couponCodeInput && couponMessage) {
        applyCouponBtn.addEventListener("click", async () => {
            const code = couponCodeInput.value.trim().toUpperCase();
            if (!code) return;
            try {
                const r = await apiFetch("/coupons/validate", {
                    method: "POST",
                    body: { code, userId: currentUser?.id }
                });
                if (r.data?.valid) {
                    couponApplied = true;
                    couponDiscountValue = r.data.type === "fixed" ? (r.data.value || 50) : 0;
                    if (r.data.type === "percent") {
                        const sub = cart.reduce((s,i)=>s+getEffectivePrice(i.price)*i.quantity,0);
                        couponDiscountValue = sub * (r.data.value/100);
                    }
                    couponMessage.textContent = "GH₵" + couponDiscountValue.toFixed(0) + " coupon applied!";
                    couponMessage.className = "coupon-msg success";
                    updateCheckoutSummary();
                    return;
                }
            } catch (_) {}
            const coupons = JSON.parse(localStorage.getItem("jabalCoupons") || "[]");
            const valid = coupons.find(c => c.code === code);
            if (valid && (valid.value === 50 || valid.discount === 30)) {
                couponApplied = true;
                couponDiscountValue = valid.value || 50;
                if (valid.discount) {
                    const sub = cart.reduce((s,i)=>s+getEffectivePrice(i.price)*i.quantity,0);
                    couponDiscountValue = sub * (valid.discount/100);
                }
                couponMessage.textContent = "Coupon applied!";
                couponMessage.className = "coupon-msg success";
                updateCheckoutSummary();
            } else {
                couponApplied = false;
                couponDiscountValue = 0;
                couponMessage.textContent = "Invalid coupon code";
                couponMessage.className = "coupon-msg error";
                updateCheckoutSummary();
            }
        });
    }

    if (closeCheckout) {
        closeCheckout.addEventListener("click", () => {
            if (checkoutModal) checkoutModal.classList.remove("active");
        });
    }

    if (checkoutModal) {
        checkoutModal.addEventListener("click", (e) => {
            if (e.target === checkoutModal) {
                checkoutModal.classList.remove("active");
            }
        });
    }

    // Generate unique order ID
    function generateOrderId() {
        return "ORD-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    if (checkoutForm) {
        checkoutForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const orderId = generateOrderId();
            const address = document.getElementById("deliveryAddress")?.value || "";
            const paymentChecked = document.querySelector('input[name="payment"]:checked');
            const paymentMethod = paymentChecked ? paymentChecked.value : "cash";
            const isPickup = document.querySelector('input[name="orderType"]:checked')?.value === "pickup";
            const deliveryFee = isPickup ? 0 : 5;
            let subtotal = cart.reduce((s, i) => s + getEffectivePrice(i.price) * i.quantity, 0);
            let total = Math.max(0, subtotal + deliveryFee - (couponApplied ? couponDiscountValue : 0));

            const payOnPickup = isPickup;
            if (!payOnPickup && paymentMethod === "balance") {
                const balance = getBalance();
                if (total > balance) {
                    alert("Insufficient wallet balance. Please deposit funds.");
                    return;
                }
                setBalance(balance - total);
                addHistoryEntry("withdraw", total);
                updateBalanceUI();
            }
            const order = {
                orderId,
                userId: currentUser?.id,
                items: cart.map(i => ({ ...i })),
                total,
                subtotal,
                couponUsed: couponApplied,
                paymentMethod: payOnPickup ? "pay_on_pickup" : paymentMethod,
                address,
                date: new Date().toISOString(),
                status: "ordered"
            });
        }

        } catch (err) {
            console.error('Fatal error in main script:', err);
            // ensure UI isn't blocked by the page loader
            try { document.body.classList.remove('page-loading'); } catch (_) {}
        }
            orders.push(order);
            localStorage.setItem("jabalOrders", JSON.stringify(orders));

            if (payOnPickup) {
                couponApplied = false;
                const cInput = document.getElementById("couponCode");
                const cMsg = document.getElementById("couponMessage");
                if (cInput) cInput.value = "";
                if (cMsg) { cMsg.textContent = ""; cMsg.className = "coupon-msg"; }
                cart = [];
                updateCart();
                if (checkoutModal) checkoutModal.classList.remove("active");
                closeCartSidebar();
                alert("Order placed! Pay GH₵" + total.toFixed(2) + " when you arrive.");
                return;
            }

            if (paymentMethod === "paystack") {
                (async () => {
                    try {
                        const email = currentUser?.email || document.getElementById("checkoutEmail")?.value || "";
                        const result = await apiFetch("/payments/initialize", {
                            method: "POST",
                            body: { email, amount: total }
                        });
                        const authUrl = result?.data?.authorization_url || result?.data?.data?.authorization_url || result?.authorization_url;
                        if (authUrl) {
                            window.location.href = authUrl;
                            return;
                        }
                        alert("Paystack initialization failed. Please try again.");
                    } catch (err) {
                        alert(err.message || "Paystack initialization failed.");
                    }
                })();
            }

            if (paymentMethod !== "paystack") {
                couponApplied = false;
                const cInput = document.getElementById("couponCode");
                const cMsg = document.getElementById("couponMessage");
                if (cInput) cInput.value = "";
                if (cMsg) { cMsg.textContent = ""; cMsg.className = "coupon-msg"; }
                cart = [];
                updateCart();
                if (checkoutModal) checkoutModal.classList.remove("active");
                closeCartSidebar();
                alert("Payment confirmed! Your order has been placed successfully. Order ID: " + orderId);
            }
        });

    // Location feature
    const orderTypeRadios = document.querySelectorAll('input[name="orderType"]');
    const deliveryAddress = document.getElementById("deliveryAddress");
    const locationSection = document.getElementById("locationSection");
    if (orderTypeRadios.length && deliveryAddress && locationSection) {
        orderTypeRadios.forEach(r => {
            r.addEventListener("change", () => {
                const isPickup = document.querySelector('input[name="orderType"]:checked')?.value === "pickup";
                deliveryAddress.required = !isPickup;
                locationSection.style.display = isPickup ? "none" : "block";
            });
        });
    }

    const useLocationBtn = document.getElementById("useLocationBtn");
    if (useLocationBtn && deliveryAddress) {
        useLocationBtn.addEventListener("click", () => {
            if (!navigator.geolocation) {
                alert("Geolocation is not supported by your browser.");
                return;
            }
            useLocationBtn.textContent = "Getting location...";
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const lat = pos.coords.latitude;
                    const lng = pos.coords.longitude;
                    deliveryAddress.value = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
                    useLocationBtn.textContent = "📍 Use My Location";
                },
                () => {
                    alert("Could not get your location. Please enter manually.");
                    useLocationBtn.textContent = "📍 Use My Location";
                }
            );
        });
    }

    // Payment method toggle
    const paymentRadios = document.querySelectorAll('input[name="payment"]');
    const paymentFields = document.getElementById("paymentFields");
    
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
                </div>
            `;
        } else if (val === "mobile") {
            paymentFields.innerHTML = `
                <select required style="width:100%;padding:12px;margin-top:8px;border-radius:8px;border:2px solid #e0e0e0;">
                    <option value="">Select Network</option>
                    <option value="mtn">MTN</option>
                    <option value="telecel">Telecel</option>
                    <option value="airteltigo">Airtel Tigo</option>
                </select>
                <input type="tel" placeholder="Mobile Number (10 digits)" maxlength="10" pattern="[0-9]{10}" required style="width:100%;margin-top:8px;padding:12px;border-radius:8px;border:2px solid #e0e0e0;box-sizing:border-box;">
            `;
        } else if (val === "balance") {
            const bal = getBalance();
            paymentFields.innerHTML = `<p style="padding:12px;background:#fff5f6;border-radius:8px;margin-top:8px;border:1px solid #f3b7c1;">Wallet balance available: <strong>GH₵ ${bal.toFixed(2)}</strong></p>`;
        } else if (val === "paystack") {
            paymentFields.innerHTML = `<p style="padding:12px;background:#f0f7ff;border-radius:8px;margin-top:8px;">You will be redirected to Paystack for secure payment.</p>`;
        } else {
            paymentFields.innerHTML = "";
        }
    }

    if (paymentRadios.length && paymentFields) {
        paymentRadios.forEach(radio => {
            radio.addEventListener("change", updatePaymentFields);
        });
        updatePaymentFields();
    }

    /* =========================
       AUTH MODAL FUNCTIONS
    ========================= */
    function showAuthModal(form = "signin") {
        if (authOverlay) authOverlay.style.display = "block";
        if (authModal) authModal.style.display = "block";
        const titleEl = document.getElementById("authModalTitle");
        const titles = { signin: "WELCOME BACK", signup: "CREATE ACCOUNT", forgot: "RESET PASSWORD" };
        if (titleEl) titleEl.textContent = titles[form] || titles.signin;
        
        [signinForm, signupForm, forgotPasswordForm].forEach(f => { if (f) f.classList.remove("active"); });
        if (otpLoginSection) otpLoginSection.style.display = "none";
        
        if (form === "signin") {
            if (emailLoginBtn) { emailLoginBtn.classList.add("active"); emailLoginBtn.style.display = ""; }
            if (otpLoginBtn) { otpLoginBtn.classList.remove("active"); otpLoginBtn.style.display = ""; }
            if (signinForm) { signinForm.classList.add("active"); signinForm.style.display = "flex"; }
            if (otpLoginSection) otpLoginSection.style.display = "none";
        } else if (form === "signup" && signupForm) {
            signupForm.classList.add("active");
            if (titleEl) titleEl.textContent = "CREATE YOUR ACCOUNT";
        } else if (form === "forgot" && forgotPasswordForm) {
            forgotPasswordForm.classList.add("active");
        }
    }

    function hideAuthModal() {
        if (authOverlay) authOverlay.style.display = "none";
        if (authModal) authModal.style.display = "none";
    }

    if (signinBtn) {
        signinBtn.addEventListener("click", () => showAuthModal("signin"));
    }

    // Navigation between forms
    if (goToSignup) goToSignup.addEventListener("click", () => showAuthModal("signup"));
    if (goToSignin) goToSignin.addEventListener("click", () => showAuthModal("signin"));
    
    if (forgotPassword) {
        forgotPassword.addEventListener("click", (e) => {
            e.preventDefault();
            showAuthModal("forgot");
        });
    }
    
    if (backToSignin) {
        backToSignin.addEventListener("click", () => showAuthModal("signin"));
    }

    if (authOverlay) {
        authOverlay.addEventListener("click", hideAuthModal);
    }

    // Email/OTP toggle - only one visible at a time
    if (emailLoginBtn && otpLoginBtn) {
        emailLoginBtn.addEventListener("click", () => {
            emailLoginBtn.classList.add("active");
            otpLoginBtn.classList.remove("active");
            if (signinForm) { signinForm.style.display = "flex"; signinForm.classList.add("active"); }
            if (otpLoginSection) { otpLoginSection.style.display = "none"; otpLoginSection.classList.remove("active"); }
        });
        otpLoginBtn.addEventListener("click", () => {
            otpLoginBtn.classList.add("active");
            emailLoginBtn.classList.remove("active");
            if (signinForm) { signinForm.style.display = "none"; signinForm.classList.remove("active"); }
            if (otpLoginSection) { otpLoginSection.style.display = "flex"; otpLoginSection.classList.add("active"); }
        });
    }

    if (goToEmailLogin) goToEmailLogin.addEventListener("click", () => showAuthModal("signin"));
    if (goToSignupFromOtp) goToSignupFromOtp.addEventListener("click", () => showAuthModal("signup"));
    const goToSignupFromForgot = document.getElementById("goToSignupFromForgot");
    if (goToSignupFromForgot) goToSignupFromForgot.addEventListener("click", () => showAuthModal("signup"));

    /* Referral code validation - green tick if valid */
    if (signupReferralCode && referralCodeStatus) {
        let debounceTimer;
        signupReferralCode.addEventListener("input", () => {
            clearTimeout(debounceTimer);
            const code = signupReferralCode.value.trim().toUpperCase();
            referralCodeStatus.textContent = "";
            referralCodeStatus.className = "referral-status";
            if (!code) return;
            debounceTimer = setTimeout(async () => {
                try {
                    const r = await apiFetch("/referral/validate/" + encodeURIComponent(code));
                    if (r.data?.valid) {
                        referralCodeStatus.textContent = "✓";
                        referralCodeStatus.className = "referral-status valid";
                    } else if (code.length >= 6) {
                        referralCodeStatus.textContent = "✗";
                        referralCodeStatus.className = "referral-status invalid";
                    }
                } catch (_) {
                    referralCodeStatus.textContent = "";
                }
            }, 400);
        });
    }

    /* =========================
       SIGNUP FUNCTIONALITY - EVENT DELEGATION
    ========================= */
    document.addEventListener("submit", (e) => {
        if (e.target.id !== "signupForm") return;
        e.preventDefault();
        console.log('[jabal] signup form submitted via delegation');
        
        const signupName = document.getElementById("signupName");
        const signupEmail = document.getElementById("signupEmail");
        const signupPhone = document.getElementById("signupPhone");
        const signupPassword = document.getElementById("signupPassword");
        const signupConfirm = document.getElementById("signupConfirm");
        const agreeTerms = document.getElementById("agreeTerms");
        const signupReferralCode = document.getElementById("signupReferralCode");
        
        const name = signupName?.value.trim();
        const email = signupEmail?.value.trim().toLowerCase();
        let phoneRaw = signupPhone?.value.trim();
        const password = signupPassword?.value;
        const confirm = signupConfirm?.value;
        const referralCode = signupReferralCode?.value.trim() || null;

        if (!name || !email || !phoneRaw || !password || !confirm) {
            alert("Please fill all fields");
            return;
        }

        if (!agreeTerms?.checked) {
            alert("You must agree to Terms & Conditions!");
            return;
        }

        if (password !== confirm) {
            alert("Passwords do not match!");
            return;
        }

        if (password.length < 8) {
            alert("Password must be at least 8 characters");
            return;
        }

        const phone = phoneRaw.startsWith("0") ? phoneRaw : "0" + phoneRaw;

        (async () => {
            try {
                const result = await apiFetch("/auth/register", {
                    method: "POST",
                    body: { name, email, phone, password, referralCode }
                });
                const user = result?.data?.user;
                const token = result?.data?.accessToken;
                if (!user) throw new Error("Signup failed");
                loginSuccess(user, token);
                e.target.reset();
                console.log('[jabal] signup successful');
            } catch (err) {
                alert(err.message || "Signup failed. Please try again.");
            }
        })();
    }, false);

    /* Signin: Send OTP button + OTP box navigation */
    const sendOtpSignin = document.getElementById("sendOtpSignin");
    const signinOtpBoxes = document.getElementById("signinOtpBoxes");
    if (sendOtpSignin) {
        sendOtpSignin.addEventListener("click", async () => {
            const val = signinEmail?.value.trim() || "";
            if (!val) { alert("Enter email or phone number"); return; }
            let phone = val;
            if (val.includes("@")) {
                alert("For OTP login, enter your registered phone number.");
                return;
            }
            if (!/^\d+$/.test(phone.replace(/\s/g, ""))) phone = "0" + phone.replace(/\D/g, "");
            else if (phone.length === 10 && !phone.startsWith("0")) phone = "0" + phone;
            try {
                await apiFetch("/auth/otp/request", { method: "POST", body: { phone, purpose: "login" } });
                alert("OTP sent to your phone");
            } catch (err) { alert(err.message || "Failed to send OTP"); }
        });
    }
    if (signinOtpBoxes) {
        signinOtpBoxes.querySelectorAll(".otp-box").forEach((box, i, arr) => {
            box.addEventListener("input", (e) => {
                if (e.target.value && i < arr.length - 1) arr[i + 1].focus();
            });
            box.addEventListener("keydown", (e) => {
                if (e.key === "Backspace" && !e.target.value && i > 0) arr[i - 1].focus();
            });
        });
    }

    /* =========================
       SIGN IN (OTP or Email)
    ========================= */
    if (signinForm) {
        signinForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const val = signinEmail?.value.trim() || "";
            const otpBoxes = document.querySelectorAll("#signinOtpBoxes .otp-box");
            const otp = otpBoxes ? Array.from(otpBoxes).map(b => b.value).join("") : "";

            if (otp.length === 6) {
                let phone = val;
                if (val.includes("@")) { alert("For OTP verify use your phone number."); return; }
                if (!/^\d+$/.test(phone.replace(/\s/g, ""))) phone = "0" + phone.replace(/\D/g, "");
                else if (phone.length === 10 && !phone.startsWith("0")) phone = "0" + phone;
                (async () => {
                    try {
                        const result = await apiFetch("/auth/otp/verify", { method: "POST", body: { phone, code: otp } });
                        const user = result?.data?.user;
                        const token = result?.data?.accessToken;
                        if (!user) throw new Error("Verification failed");
                        loginSuccess(user, token);
                    } catch (err) { alert(err.message || "Invalid OTP"); }
                })();
                return;
            }

            if (val.includes("@")) {
                const password = document.getElementById("signinPassword")?.value;
                if (password) {
                    (async () => {
                        try {
                            const result = await apiFetch("/auth/login", { method: "POST", body: { email: val.toLowerCase(), password } });
                            const user = result?.data?.user;
                            const token = result?.data?.accessToken;
                            if (!user) throw new Error("Login failed");
                            loginSuccess(user, token);
                        } catch (err) { alert(err.message || "Invalid credentials"); }
                    })();
                    return;
                }
            }
            alert("Click Send OTP then enter the 6-digit code.");
        });
    }

    /* =========================
       OTP LOGIN (Phone OTP)
    ========================= */
    let currentOtpPhone = null;

    if (sendOtpBtn) {
        console.log('[jabal] binding sendOtpBtn click');
        sendOtpBtn.addEventListener("click", () => {
            let phoneRaw = otpPhone?.value.trim();
            
            if (!phoneRaw) {
                alert("Please enter your phone number");
                return;
            }
            
            // Format phone number
            const phone = phoneRaw.startsWith("0") ? phoneRaw : "0" + phoneRaw;
            currentOtpPhone = phone;

            (async () => {
                try {
                    await apiFetch("/auth/otp/request", {
                        method: "POST",
                        body: { phone, purpose: "login" }
                    });
                    if (otpVerificationSection) {
                        otpVerificationSection.style.display = "block";
                    }
                    alert("OTP sent successfully. Please check your phone.");
                } catch (err) {
                    alert(err.message || "Failed to send OTP.");
                }
            })();
        });
    }

    if (verifyOtpBtn) {
        verifyOtpBtn.addEventListener("click", () => {
            const inputOtp = otpCode?.value.trim();
            
            if (!inputOtp) {
                alert("Please enter OTP");
                return;
            }

            if (!currentOtpPhone) {
                alert("Please request OTP first.");
                return;
            }

            (async () => {
                try {
                    const result = await apiFetch("/auth/otp/verify", {
                        method: "POST",
                        body: { phone: currentOtpPhone, code: inputOtp }
                    });
                    const user = result?.data?.user;
                    const token = result?.data?.accessToken;
                    if (!user) throw new Error("OTP verification failed");
                    loginSuccess(user, token);
                    if (otpCode) otpCode.value = "";
                    if (otpVerificationSection) otpVerificationSection.style.display = "none";
                } catch (err) {
                    alert(err.message || "Invalid OTP. Please try again.");
                }
            })();
        });
    }

    /* =========================
       FORGOT PASSWORD (Email only, no OTP)
    ========================= */
    if (forgotPasswordForm) {
        forgotPasswordForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = resetEmail?.value.trim().toLowerCase() || "";
            if (!email) {
                alert("Please enter your email address");
                return;
            }
            alert("Password reset is not available yet. Please contact support.");
        });
    }

    /* =========================
       GOOGLE LOGIN (Demo - saves user to allow persistence)
    ========================= */
    if (googleBtns.length) {
        googleBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                window.location.href = `${API_BASE}/auth/google`;
            });
        });
    }

    /* =========================
       BALANCE / WALLET
    ========================= */
    function getBalanceKey() {
        return currentUser?.id ? `jabalBalance_${currentUser.id}` : "jabalBalance_guest";
    }

    function getHistoryKey() {
        return currentUser?.id ? `jabalBalanceHistory_${currentUser.id}` : "jabalBalanceHistory_guest";
    }

    function getBalance() {
        return Number(localStorage.getItem(getBalanceKey()) || 0);
    }

    function setBalance(value) {
        localStorage.setItem(getBalanceKey(), Number(value).toFixed(2));
    }

    function addHistoryEntry(type, amount) {
        const key = getHistoryKey();
        const history = JSON.parse(localStorage.getItem(key) || "[]");
        history.unshift({
            type,
            amount: Number(amount),
            date: new Date().toISOString()
        });
        localStorage.setItem(key, JSON.stringify(history.slice(0, 25)));
    }

    function renderHistory() {
        if (!historyList) return;
        const history = JSON.parse(localStorage.getItem(getHistoryKey()) || "[]");
        if (!history.length) {
            historyList.innerHTML = "<p class=\"balance-empty\">No transactions yet.</p>";
            return;
        }
        historyList.innerHTML = history.map(item => {
            const date = new Date(item.date).toLocaleString();
            const sign = item.type === "deposit" ? "+" : "-";
            return `<div class="balance-history-item">
                <span class="balance-history-type ${item.type}">${item.type}</span>
                <span class="balance-history-amount">${sign}GH₵ ${Number(item.amount).toFixed(2)}</span>
                <span class="balance-history-date">${date}</span>
            </div>`;
        }).join("");
    }

    function updateBalanceUI() {
        if (!userBalance || !balanceAmount || !modalBalanceAmount) return;
        if (currentUser) {
            userBalance.style.display = "inline-flex";
            const balance = getBalance();
            balanceAmount.textContent = balance.toFixed(2);
            modalBalanceAmount.textContent = balance.toFixed(2);
        } else {
            userBalance.style.display = "none";
        }
    }

    function togglePanel(panel) {
        if (historyPanel) historyPanel.style.display = panel === "history" ? "block" : "none";
        if (panel === "history") renderHistory();
    }

    if (userBalance) {
        userBalance.addEventListener("click", () => {
            if (!currentUser) {
                alert("Please sign in to view your balance.");
                showAuthModal("signin");
                return;
            }
            if (balanceModal) balanceModal.classList.add("active");
            updateBalanceUI();
        });
    }

    if (closeBalance && balanceModal) {
        closeBalance.addEventListener("click", () => {
            balanceModal.classList.remove("active");
        });
    }

    if (balanceModal) {
        balanceModal.addEventListener("click", (e) => {
            if (e.target === balanceModal) balanceModal.classList.remove("active");
        });
    }

    if (transactionHistoryBtn) transactionHistoryBtn.addEventListener("click", () => togglePanel("history"));

    /* =========================
       LOGIN SUCCESS FUNCTION
    ========================= */
    function loginSuccess(user, token) {
        setAuthState(user, token);
        
        hideAuthModal();
        
        if (signinBtn) {
            signinBtn.style.display = "none";
        }
        
        // Show user profile
        if (userProfile) {
            userProfile.style.display = "block";
            const cpItem = document.querySelector(".change-pwd-item");
            if (cpItem) cpItem.style.display = user.googleAccount ? "none" : "";
            if (profilePic) {
                const photo = localStorage.getItem("jabalUserPhoto_" + user.id) || user.profilePhoto;
                if (photo) {
                    profilePic.innerHTML = "";
                    const img = document.createElement("img");
                    img.src = photo;
                    img.alt = user.name;
                    img.style.cssText = "width:100%;height:100%;border-radius:50%;object-fit:cover;";
                    profilePic.appendChild(img);
                } else {
                    const initials = user.name.split(" ").map(n => n[0]).join("").toUpperCase();
                    profilePic.textContent = initials.slice(0, 2);
                }
            }
        }
        
        updateBalanceUI();
        alert(`Welcome back, ${user.name || "there"}!`);
    }

    /* =========================
       LOGOUT FUNCTION
    ========================= */
    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            (async () => {
                try {
                    await apiFetch("/auth/logout", { method: "POST" });
                } catch (_) {
                    // Ignore logout errors on client
                }
            })();
            clearAuthState();
            
            if (signinBtn) signinBtn.style.display = "block";
            if (userProfile) userProfile.style.display = "none";
            if (userBalance) userBalance.style.display = "none";
            
            alert("You have been logged out.");
        });
    }

    // Profile menu toggle and navigation
    if (userProfile && profileMenu) {
        userProfile.addEventListener("click", (e) => {
            e.stopPropagation();
            profileMenu.style.display = profileMenu.style.display === "block" ? "none" : "block";
        });
        
        document.addEventListener("click", () => {
            if (profileMenu) profileMenu.style.display = "none";
        });
    }

    const myOrdersBtn = document.getElementById("myOrders");
    const walletLink = document.getElementById("walletLink");
    const changePasswordBtn = document.getElementById("changePassword");
    const updateProfileBtn = document.getElementById("updateProfilePic");
    if (myOrdersBtn) myOrdersBtn.addEventListener("click", () => { window.location.href = "order-history.html"; });
    if (walletLink) walletLink.addEventListener("click", () => { window.location.href = "wallet.html"; });
    const favoritesLink = document.getElementById("favoritesLink");
    if (favoritesLink) favoritesLink.addEventListener("click", () => { window.location.href = "favorites.html"; });
    if (changePasswordBtn) changePasswordBtn.addEventListener("click", () => { window.location.href = "update-profile.html"; });
    if (updateProfileBtn) updateProfileBtn.addEventListener("click", () => { window.location.href = "update-profile.html"; });

    /* =========================
       CHECK LOGIN STATUS ON LOAD
    ========================= */
    if (currentUser && signinBtn) {
        isLoggedIn = true;
        signinBtn.style.display = "none";
        
        if (userProfile) {
            userProfile.style.display = "block";
            const cpItem = document.querySelector(".change-pwd-item");
            if (cpItem) cpItem.style.display = currentUser.googleAccount ? "none" : "";
            if (profilePic) {
                const photo = localStorage.getItem("jabalUserPhoto_" + currentUser.id) || currentUser.profilePhoto;
                if (photo) {
                    profilePic.innerHTML = "";
                    const img = document.createElement("img");
                    img.src = photo;
                    img.alt = currentUser.name;
                    img.style.cssText = "width:100%;height:100%;border-radius:50%;object-fit:cover;";
                    profilePic.appendChild(img);
                } else {
                    const initials = currentUser.name.split(" ").map(n => n[0]).join("").toUpperCase();
                    profilePic.textContent = initials.slice(0, 2);
                }
            }
        }
    }
    updateBalanceUI();

    /* =========================
       ESCAPE KEY HANDLER
    ========================= */
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            hideAuthModal();
            if (checkoutModal) checkoutModal.classList.remove("active");
            closeCartSidebar();
        }
    });

    /* =========================
       PRODUCT CLICK - Go to detail page
    ========================= */
    document.querySelectorAll(".product-clickable").forEach(el => {
        el.addEventListener("click", (e) => {
            if (e.target.classList.contains("cart-btn")) return;
            const card = el.closest(".product-details");
            if (!card) return;
            const name = encodeURIComponent(card.getAttribute("data-name") || card.querySelector("h2")?.textContent || "");
            const price = card.getAttribute("data-price") || "";
            const image = encodeURIComponent(card.getAttribute("data-image") || card.querySelector("img")?.src || "");
            const desc = encodeURIComponent(card.getAttribute("data-description") || "");
            if (name) window.location.href = `product-detail.html?name=${name}&price=${price}&image=${image}&desc=${desc}`;
        });
    });

    /* =========================
       PRE-FILL CHECKOUT WITH USER
    ========================= */
    function prefillCheckout() {
        if (!currentUser) return;
        const nameInput = document.getElementById("checkoutName") || document.getElementById("fullName");
        const emailInput = document.getElementById("checkoutEmail") || document.getElementById("email");
        const phoneInput = document.getElementById("checkoutPhone");
        if (nameInput) nameInput.value = currentUser.name || "";
        if (emailInput) emailInput.value = currentUser.email || "";
        if (phoneInput) phoneInput.value = currentUser.phone || "";
    }

    if (checkoutModal) {
        const observer = new MutationObserver(() => {
            if (checkoutModal.classList.contains("active")) prefillCheckout();
        });
        observer.observe(checkoutModal, { attributes: true, attributeFilter: ["class"] });
    }

    /* =========================
       FRIDAY 10% DISCOUNT DISPLAY
    ========================= */
    function applyFridayDiscountDisplay() {
        if (!isFriday()) return;
        document.querySelectorAll(".product-details").forEach(card => {
            const priceEl = card.querySelector(".price");
            if (!priceEl) return;
            const basePrice = Number((card.getAttribute("data-price") || priceEl.textContent).replace(/[^\d.]/g, "")) || 0;
            const discPrice = basePrice * 0.9;
            priceEl.innerHTML = `<span style="text-decoration:line-through;color:#999;margin-right:8px;">GH₵ ${basePrice}</span><span style="color:#22c55e;">10% off</span> GH₵ ${discPrice.toFixed(0)}`;
        });
    }
    applyFridayDiscountDisplay();

    /* =========================
       FAVORITES (heart button)
    ========================= */
    function getFavs() { return JSON.parse(localStorage.getItem("jabalFavorites_" + (currentUser?.id || "guest")) || "[]"); }
    function setFavs(arr) { localStorage.setItem("jabalFavorites_" + (currentUser?.id || "guest"), JSON.stringify(arr)); }

    document.addEventListener("click", async (e) => {
        const heart = e.target.closest(".fav-heart-btn");
        if (!heart) return;
        e.preventDefault();
        e.stopPropagation();
        const card = heart.closest(".product-details");
        if (!card) return;
        const name = card.getAttribute("data-name") || card.querySelector("h2")?.textContent?.trim() || "";
        if (!name) return;
        let favs = getFavs();
        if (favs.includes(name)) favs = favs.filter(x => x !== name);
        else favs.push(name);
        setFavs(favs);
        heart.textContent = favs.includes(name) ? "😋" : "🤍";
        if (currentUser && accessToken) {
            try {
                await apiFetch("/favorites/toggle", { method: "POST", body: { itemId: name } });
            } catch (_) {}
        }
    });

    document.querySelectorAll(".product-details").forEach(card => {
        const name = card.getAttribute("data-name") || card.querySelector("h2")?.textContent?.trim();
        if (!name) return;
        const favs = getFavs();
        const btn = document.createElement("button");
        btn.className = "fav-heart-btn";
        btn.type = "button";
        btn.textContent = favs.includes(name) ? "fa" : "🤍";
        btn.style.cssText = "position:absolute;top:8px;right:8px;background:rgba(255,255,255,0.9);border:none;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:1.1rem;z-index:2;";
        const imgWrap = card.querySelector(".product-image");
        if (imgWrap && imgWrap.style.position !== "relative") {
            imgWrap.style.position = "relative";
            imgWrap.appendChild(btn);
        }
    });

    /* =========================
       INITIAL CART UPDATE
    ========================= */
    updateCart();
    window.addEventListener("jabalCartUpdated", updateCart);

