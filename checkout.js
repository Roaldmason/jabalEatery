/* ============================================================
   JABAL EATERY — Checkout page logic (checkout.html)
   ------------------------------------------------------------
   Replaces the scrapped checkout modal. Pricing rules are kept
   from the original blueprint:
     • Friday: 10% off menu prices
     • Admin account: 90% off
     • Tax 1%, delivery GH₵10 per km (min 1 km), free on pickup
     • Percent coupons (admin-generated) discount the subtotal
   Corrections over the old modal flow:
     • Wallet payment now also works for PICKUP orders
       (before, pickup + balance never deducted the balance)
     • Coupon usage is recorded only when the order is placed
       (before, applying a coupon burned it even without ordering)
     • Mobile-money / card go through Paystack properly when a
       public key is configured in config.js; otherwise a clearly
       labelled demo confirmation is used (no silent redirect
       that also created an unpaid order)
     • Delivery fee uses real GPS distance when available
   ============================================================ */
(function () {
  "use strict";

  var user = null;
  try { user = JSON.parse(localStorage.getItem("jabalUser") || "null"); } catch (e) {}
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem("cart") || "[]"); } catch (e) {}

  var appliedCoupon = null;   // {code, discountAmount}
  var savedCoords = null;     // {lat,lng} from "Use my location"
  var pendingPayment = null;  // {method, label} while demo panel is open

  function $(id) { return document.getElementById(id); }
  function money(n) { return Number(n || 0).toFixed(2); }
  function cfg() { return window.JABAL_CONFIG || {}; }
  function isAdmin() {
    var flag = null;
    try { flag = JSON.parse(localStorage.getItem("jabalAdmin") || "null"); } catch (e) {}
    return !!(flag && flag.isAdmin) || !!(user && user.isAdmin);
  }
  function effectivePrice(base) {
    var p = Number(base) || 0;
    if (isAdmin()) return p * 0.1;
    if (new Date().getDay() === 5) p *= 0.9; // Friday
    return p;
  }
  function balanceKey() { return "jabalBalance_" + (user ? user.id : "guest"); }
  function promoKey() { return "jabalPromoBalance_" + (user ? user.id : "guest"); }
  function getCash() { return Number(localStorage.getItem(balanceKey()) || 0); }
  function getPromo() { return Number(localStorage.getItem(promoKey()) || 0); }
  function isPickup() {
    var sel = document.querySelector('input[name="orderType"]:checked');
    return sel && sel.value === "pickup";
  }
  function payMethod() {
    var sel = document.querySelector('input[name="payment"]:checked');
    return sel ? sel.value : "cash";
  }
  function deliveryFee() {
    if (isPickup()) return 0;
    var rest = (cfg().restaurant || { lat: 5.6037, lng: -0.1870 });
    if (savedCoords && window.JabalTracking && JabalTracking.haversineKm) {
      var km = JabalTracking.haversineKm(rest, savedCoords);
      return Math.max(10, Math.round(km * 10 * 100) / 100);
    }
    return 10; // blueprint default: 1 km minimum
  }
  function totals() {
    var subtotal = cart.reduce(function (s, i) { return s + effectivePrice(i.price) * i.quantity; }, 0);
    var tax = subtotal * 0.01;
    var fee = deliveryFee();
    var discount = appliedCoupon ? appliedCoupon.discountAmount : 0;
    var total = Math.max(0, subtotal + tax + fee - discount);
    return { subtotal: subtotal, tax: tax, fee: fee, discount: discount, total: total };
  }
  function setStatus(msg, type) {
    var el = $("checkoutStatus");
    if (el) { el.textContent = msg || ""; el.className = "ck-status " + (type || ""); }
  }

  function renderSummary() {
    var wrap = $("orderSummary");
    wrap.innerHTML = "";
    cart.forEach(function (item) {
      var p = effectivePrice(item.price);
      var row = document.createElement("div");
      var original = p !== item.price
        ? '<span style="text-decoration:line-through;opacity:.55;font-size:.85em;">GH₵' + money(item.price) + "</span> " : "";
      row.innerHTML = "<span>" + item.name + " × " + item.quantity + "</span><span>" + original + "GH₵ " + money(p * item.quantity) + "</span>";
      wrap.appendChild(row);
    });
    var t = totals();
    $("checkoutSubtotal").textContent = money(t.subtotal);
    $("taxAmount").textContent = money(t.tax);
    $("deliveryFeeAmount").textContent = money(t.fee);
    $("discountAmount").textContent = money(t.discount);
    $("deliveryRow").style.display = isPickup() ? "none" : "";
    $("discountRow").style.display = appliedCoupon ? "" : "none";
    $("checkoutTotal").textContent = money(t.total);
    $("payNowAmount").textContent = money(t.total);
    var note = $("balanceTileNote");
    if (note) note.textContent = "GH₵ " + money(getCash() + getPromo()) + " available";
  }

  function renderPaymentFields() {
    var wrap = $("paymentFields");
    var method = payMethod();
    if (method === "mobile") {
      wrap.innerHTML =
        '<div class="ck-field"><label for="momoPhone">Mobile Money Number</label>' +
        '<input type="tel" id="momoPhone" placeholder="0241234567" maxlength="10" inputmode="tel" value="' + (user && user.phone ? user.phone : "") + '"></div>' +
        '<div class="ck-field"><label for="momoNetwork">Network</label>' +
        '<select id="momoNetwork"><option value="MTN">MTN MoMo</option><option value="Telecel">Telecel Cash</option><option value="AT">AT Money</option></select></div>' +
        '<p class="ck-note">You will approve the payment on your phone (Paystack). Make sure the number is on the selected network.</p>';
    } else if (method === "mastercard") {
      wrap.innerHTML =
        '<div class="ck-field"><label for="cardName">Name on card</label>' +
        '<input type="text" id="cardName" placeholder="e.g. Ama Serwaa" autocomplete="cc-name"></div>' +
        '<div class="ck-field"><label for="cardNumber">Card number</label>' +
        '<input type="text" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19" inputmode="numeric" autocomplete="cc-number">' +
        '<p class="ck-brand" id="cardBrand"></p></div>' +
        '<div class="ck-card-row">' +
          '<div class="ck-field"><label for="cardExpiry">Expiry (MM/YY)</label><input type="text" id="cardExpiry" placeholder="MM/YY" maxlength="5" inputmode="numeric" autocomplete="cc-exp"></div>' +
          '<div class="ck-field"><label for="cardCvc">CVC</label><input type="password" id="cardCvc" placeholder="123" maxlength="4" inputmode="numeric" autocomplete="cc-csc"></div>' +
        "</div>" +
        '<p class="ck-note">Card payments are processed by Paystack — your card details never touch our servers.</p>';
      var num = $("cardNumber");
      num.addEventListener("input", function () {
        var v = num.value.replace(/\D/g, "").slice(0, 16);
        num.value = v.replace(/(.{4})/g, "$1 ").trim();
        var brand = $("cardBrand");
        brand.textContent = v.startsWith("4") ? "Visa" : (v.startsWith("5") ? "Mastercard" : "");
      });
      var exp = $("cardExpiry");
      exp.addEventListener("input", function () {
        var v = exp.value.replace(/\D/g, "").slice(0, 4);
        if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2);
        exp.value = v;
      });
    } else if (method === "balance") {
      wrap.innerHTML =
        '<p class="ck-note wallet">Wallet balance: <strong>GH₵ ' + money(getCash()) + "</strong>" +
        (getPromo() > 0 ? ' · Promo credit (food only): <strong>GH₵ ' + money(getPromo()) + "</strong>" : "") +
        "<br>Promo credit is spent first and can only be used to buy food — it cannot be withdrawn.</p>";
    } else {
      wrap.innerHTML = '<p class="ck-note">Pay with cash when your ' + (isPickup() ? "order is ready at the counter" : "rider arrives") + ".</p>";
    }
  }

  /* ---------- Coupon ---------- */
  function applyCoupon() {
    var msg = $("couponMessage");
    var code = ($("couponCode").value || "").trim().toUpperCase();
    appliedCoupon = null;
    if (!code) { msg.textContent = ""; renderSummary(); return; }
    if (!user) { msg.textContent = "Please sign in before using a coupon."; msg.className = "coupon-msg error"; return; }
    var coupons = [];
    try { coupons = JSON.parse(localStorage.getItem("jabalCoupons") || "[]"); } catch (e) {}
    var c = coupons.find(function (x) { return x.code === code; });
    if (!c) { msg.textContent = "Invalid coupon code."; msg.className = "coupon-msg error"; renderSummary(); return; }
    if (c.expiresAt && new Date(c.expiresAt) < new Date()) { msg.textContent = "This coupon has expired."; msg.className = "coupon-msg error"; renderSummary(); return; }
    if (c.type === "credit" || c.value) {
      msg.textContent = "This is a wallet-credit code — redeem it on the Wallet page, then pay with Wallet Balance.";
      msg.className = "coupon-msg error"; renderSummary(); return;
    }
    var usageKey = "jabalCouponUsage_" + user.id;
    var used = [];
    try { used = JSON.parse(localStorage.getItem(usageKey) || "[]"); } catch (e) {}
    if (used.includes(code)) { msg.textContent = "That coupon has already been used."; msg.className = "coupon-msg error"; renderSummary(); return; }
    var subtotal = cart.reduce(function (s, i) { return s + effectivePrice(i.price) * i.quantity; }, 0);
    var discount = c.discount ? subtotal * (Number(c.discount) / 100) : 0;
    appliedCoupon = { code: code, discountAmount: discount };
    msg.textContent = "Coupon applied — GH₵ " + money(discount) + " off.";
    msg.className = "coupon-msg success";
    renderSummary();
  }

  /* ---------- Place order ---------- */
  function newOrderId() {
    return "ORD-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).substring(2, 8).toUpperCase();
  }
  function addHistory(type, amount) {
    var key = "jabalBalanceHistory_" + user.id;
    var list = [];
    try { list = JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) {}
    list.unshift({ type: type, amount: Number(amount), date: new Date().toISOString() });
    localStorage.setItem(key, JSON.stringify(list.slice(0, 50)));
  }

  function placeOrder(paymentStatus) {
    var t = totals();
    var method = isPickup() ? "pay_on_pickup" : payMethod();
    var finalMethod = isPickup() && payMethod() !== "balance" ? "pay_on_pickup" : payMethod();

    // Wallet: spend promo credit first (food only), then cash top-up.
    // (Fix: this now also runs for pickup orders.)
    if (payMethod() === "balance") {
      var remaining = t.total;
      var promo = getPromo();
      var fromPromo = Math.min(promo, remaining);
      remaining -= fromPromo;
      var cash = getCash();
      localStorage.setItem(promoKey(), money(promo - fromPromo));
      localStorage.setItem(balanceKey(), money(cash - remaining));
      if (fromPromo > 0) addHistory("promo", fromPromo);
      if (remaining > 0) addHistory("withdraw", remaining);
    }

    if (appliedCoupon) {
      var usageKey = "jabalCouponUsage_" + user.id;
      var used = [];
      try { used = JSON.parse(localStorage.getItem(usageKey) || "[]"); } catch (e) {}
      if (!used.includes(appliedCoupon.code)) {
        used.push(appliedCoupon.code);
        localStorage.setItem(usageKey, JSON.stringify(used));
      }
    }

    var order = {
      orderId: newOrderId(),
      userId: user.id,
      items: cart.map(function (i) { return Object.assign({}, i); }),
      subtotal: t.subtotal, tax: t.tax, deliveryFee: t.fee,
      discount: t.discount, total: t.total,
      couponUsed: !!appliedCoupon,
      couponCode: appliedCoupon ? appliedCoupon.code : "",
      paymentMethod: method === "pay_on_pickup" && finalMethod !== "balance" ? "pay_on_pickup" : finalMethod,
      paymentStatus: paymentStatus,
      customerName: $("checkoutName").value.trim(),
      customerPhone: $("checkoutPhone").value.trim(),
      address: isPickup() ? "Pickup at Jabal Eatery" : ($("deliveryAddress").value.trim() || ""),
      coords: (window.__jabalDeliveryCoords || savedCoords),
      orderType: isPickup() ? "pickup" : "delivery",
      date: new Date().toISOString(),
      status: "ordered"
    };
    var orders = [];
    try { orders = JSON.parse(localStorage.getItem("jabalOrders") || "[]"); } catch (e) {}
    orders.push(order);
    localStorage.setItem("jabalOrders", JSON.stringify(orders));

    // Admin e-mail notification (same EmailJS setup as before)
    try {
      if (window.emailjs && window.emailjs.init) {
        emailjs.init({ publicKey: "ExDGCnG3oUz1NCkSb" });
        var itemsList = cart.map(function (i) { return i.name + " x" + i.quantity + " = GH₵" + money(effectivePrice(i.price) * i.quantity); }).join(" | ");
        emailjs.send("service_rgour2a", "template_mcvnz2d", {
          to_email: "roaldmason@gmail.com", to_name: "Roald (Admin)",
          otp: "ORDER " + order.orderId + "\n" + itemsList + "\nTOTAL: GH₵" + money(t.total) + "\n" + order.paymentMethod.toUpperCase() + " (" + paymentStatus + ")",
          from_name: "Jabal Eatery — New Order " + order.orderId
        }).catch(function () {});
      }
    } catch (e) {}

    localStorage.setItem("cart", "[]");
    window.dispatchEvent(new Event("jabalCartUpdated"));
    window.location.href = "order-history.html";
  }

  function paystackLink() {
    var pricing = {};
    try { pricing = JSON.parse(localStorage.getItem("jabalPricing") || "{}"); } catch (e) {}
    return pricing.paystackLink || cfg().paystackPaymentPage || "";
  }

  function startPaystack(method, t) {
    var channels = method === "mobile" ? ["mobile_money"] : ["card"];
    var script = document.createElement("script");
    script.src = "https://js.paystack.co/v1/inline.js";
    script.onload = function () {
      var handler = window.PaystackPop.setup({
        key: cfg().paystackPublicKey,
        email: user.email || "customer@jabaleatery.com",
        amount: Math.round(t.total * 100),
        currency: "GHS",
        ref: "JE-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
        channels: channels,
        callback: function (response) {
          var ref = (response && response.reference) || "";
          setStatus("Verifying payment of GH\u20b5 " + money(t.total) + " with Paystack\u2026", "");
          window.JabalPaystack.verify(ref, t.total).then(function () {
            setStatus("Payment verified \u2713 Placing your order\u2026", "success");
            placeOrder("paid");
          }).catch(function (err) {
            setStatus(err.message + " Your order has NOT been placed.", "error");
          });
        },
        onClose: function () { setStatus("Payment window closed — order not placed.", "error"); }
      });
      handler.openIframe();
    };
    document.head.appendChild(script);
  }

  function startDemoPayment(method, t) {
    pendingPayment = { method: method, total: t.total };
    $("demoPayTitle").textContent = method === "mobile" ? "Complete your Mobile Money payment" : "Complete your card payment";
    $("demoPayText").textContent =
      "You are paying GH₵ " + money(t.total) + " to Jabal Eatery via Paystack. " +
      "When the payment page opens, the amount is already set to GH₵ " + money(t.total) + " — you cannot change it. " +
      "Pay there, then paste your Paystack reference below and tap “Verify payment”. Your order is placed only after Paystack confirms the correct amount was paid.";
    var st = $("demoPayVerifyStatus"); if (st) st.textContent = "";
    var refIn = $("demoPayRef"); if (refIn) refIn.value = "";
    $("demoPayPanel").style.display = "block";
    $("demoPayPanel").scrollIntoView({ behavior: "smooth", block: "center" });
    if (paystackLink()) window.open(paystackLink(), "_blank");
  }

  function validateCards() {
    var num = $("cardNumber");
    if (!num) return true;
    var digits = num.value.replace(/\D/g, "");
    var brand = window.JabalCards ? JabalCards.detectBrand(digits) : "";
    if (!brand) { setStatus("We accept Visa and Mastercard only — please check the card number.", "error"); num.focus(); return false; }
    if (digits.length !== 16 || !(window.JabalCards && JabalCards.luhnOk(digits))) { setStatus("That " + brand + " number looks incorrect — please check it and try again.", "error"); num.focus(); return false; }
    if (!$("cardName").value.trim()) { setStatus("Enter the name on the card.", "error"); $("cardName").focus(); return false; }
    var expV = $("cardExpiry").value;
    if (!/^\d{2}\/\d{2}$/.test(expV)) { setStatus("Enter the card expiry (MM/YY).", "error"); $("cardExpiry").focus(); return false; }
    var mm = parseInt(expV.slice(0, 2), 10), yy = 2000 + parseInt(expV.slice(3, 5), 10);
    if (mm < 1 || mm > 12 || new Date(yy, mm, 0) < new Date()) { setStatus("That card has expired — please use a valid card.", "error"); $("cardExpiry").focus(); return false; }
    if ($("cardCvc").value.replace(/\D/g, "").length < 3) { setStatus("Enter the 3-digit CVC.", "error"); $("cardCvc").focus(); return false; }
    return true;
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!user) { $("authGate").style.display = "block"; return; }
    if (!cart.length) { $("emptyCart").style.display = "block"; return; }
    $("checkoutMain").style.display = "block";

    $("checkoutName").value = user.name || "";
    $("checkoutPhone").value = user.phone || "";
    $("balanceTileNote").textContent = "GH₵ " + money(getCash() + getPromo()) + " available";

    renderPaymentFields();
    renderSummary();

    function paintTiles() {
      document.querySelectorAll(".ck-tile").forEach(function (tile) {
        var input = tile.querySelector("input");
        tile.classList.toggle("selected", !!(input && input.checked));
      });
    }
    paintTiles();

    document.querySelectorAll('input[name="orderType"]').forEach(function (r) {
      r.addEventListener("change", function () {
        var pickup = isPickup();
        $("locationSection").style.display = pickup ? "none" : "block";
        $("deliveryAddress").required = !pickup;
        renderPaymentFields(); renderSummary(); paintTiles();
      });
    });
    document.querySelectorAll('input[name="payment"]').forEach(function (r) {
      r.addEventListener("change", function () { renderPaymentFields(); setStatus(""); paintTiles(); });
    });

    $("applyCouponBtn").addEventListener("click", applyCoupon);
    $("couponCode").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); applyCoupon(); } });

    $("useLocationBtn").addEventListener("click", function () {
      var btn = $("useLocationBtn");
      if (!navigator.geolocation) { setStatus("Geolocation is not supported on this device.", "error"); return; }
      btn.textContent = "Locating…";
      navigator.geolocation.getCurrentPosition(function (pos) {
        savedCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        var hint = $("coordsHint");
        hint.style.display = "block";
        hint.textContent = "📍 Location captured — delivery fee updated. Add your street address below.";
        if (!$("deliveryAddress").value.trim()) {
          $("deliveryAddress").value = "GPS: " + savedCoords.lat.toFixed(5) + ", " + savedCoords.lng.toFixed(5);
        }
        btn.innerHTML = '<i class="fa-solid fa-location-dot"></i> Use my location';
        if (window.JabalSetDeliveryCoords) JabalSetDeliveryCoords(savedCoords.lat, savedCoords.lng);
        renderSummary();
      }, function () {
        btn.innerHTML = '<i class="fa-solid fa-location-dot"></i> Use my location';
        setStatus("Could not get your location. Type your address instead.", "error");
      });
    });

    $("demoPayConfirm").addEventListener("click", function () {
      if (!pendingPayment) return;
      var ref = ($("demoPayRef").value || "").trim();
      var st = $("demoPayVerifyStatus");
      if (!ref) { if (st) st.textContent = "Enter your Paystack payment reference first."; return; }
      if (st) st.textContent = "Verifying GH\u20b5 " + money(pendingPayment.total) + " with Paystack\u2026";
      window.JabalPaystack.verify(ref, pendingPayment.total).then(function () {
        $("demoPayPanel").style.display = "none";
        pendingPayment = null;
        placeOrder("paid");
      }).catch(function (err) {
        if (st) st.textContent = err.message + " Your order has NOT been placed.";
      });
    });
    $("demoPayCancel").addEventListener("click", function () {
      pendingPayment = null;
      $("demoPayPanel").style.display = "none";
      setStatus("Payment cancelled — your cart is unchanged.", "error");
    });

    $("checkoutForm").addEventListener("submit", function (e) {
      e.preventDefault();
      setStatus("");
      var name = $("checkoutName").value.trim();
      var phone = $("checkoutPhone").value.trim();
      if (!name) { setStatus("Please enter your full name.", "error"); $("checkoutName").focus(); return; }
      if (!/^0\d{9}$/.test(phone.replace(/\D/g, ""))) { setStatus("Enter a valid 10-digit phone number starting with 0.", "error"); $("checkoutPhone").focus(); return; }
      if (!isPickup() && !$("deliveryAddress").value.trim()) { setStatus("Enter your delivery address (or tap “Use my location”).", "error"); $("deliveryAddress").focus(); return; }

      var method = payMethod();
      var t = totals();

      if (method === "balance") {
        if (t.total > getCash() + getPromo()) {
          setStatus("Insufficient wallet balance (GH₵ " + money(getCash() + getPromo()) + "). Top up on the Wallet page.", "error");
          return;
        }
        placeOrder("paid");
        return;
      }
      if (method === "mobile") {
        var momo = $("momoPhone");
        if (!momo || !/^0\d{9}$/.test(momo.value.replace(/\D/g, ""))) { setStatus("Enter the Mobile Money number to pay from.", "error"); if (momo) momo.focus(); return; }
      }
      if (method === "mastercard" && !validateCards()) return;

      if (method === "mobile" || method === "mastercard") {
        if (cfg().paystackPublicKey) startPaystack(method, t);
        else startDemoPayment(method, t);
        return;
      }
      placeOrder("pay-on-delivery");
    });
  });
})();
