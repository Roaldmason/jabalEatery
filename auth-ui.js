/* ============================================================
   JABAL EATERY — Unified Auth UI (ONE implementation)
   ------------------------------------------------------------
   Used identically by home.html and menu.html (same markup,
   same IDs) so login/sign-up can never conflict between pages.
   The old per-page inline EmailJS scripts were removed.

   Sign-in methods:
     1. Email + password
     2. Email one-time code (EmailJS)
     3. Phone SMS one-time code (JabalSMS → Twilio backend / demo)
     4. Google (Google Identity Services → config.googleClientId)
     5. Apple  (Sign in with Apple JS → config.appleClientId)

   Sign-up itself is handled by app-main.js (validation, referral
   bonuses, e-mail verification modal). This file also provides
   the redesigned logout confirmation: window.jabalConfirmLogout
   ============================================================ */
(function () {
  "use strict";

  var EJSVC = "service_rgour2a";
  var EJSTPL = "template_sa5jqji"; // OTP template (also used for reset links)

  var signinOTP = "";
  var mode = "password"; // password | emailOtp | phoneOtp

  function $(id) { return document.getElementById(id); }
  function cfg() { return window.JABAL_CONFIG || {}; }
  function loadUsers() { try { return JSON.parse(localStorage.getItem("jabalUsers") || "[]"); } catch (e) { return []; } }

  function setStatus(msg, type) {
    ["authStatus", "signupAuthStatus"].forEach(function (id) {
      var el = $(id);
      if (el) { el.textContent = msg || ""; el.className = "auth-status " + (type || ""); }
    });
  }

  function completeLogin(user) {
    localStorage.setItem("jabalUser", JSON.stringify(user));
    if (user.isAdmin) localStorage.setItem("jabalAdmin", JSON.stringify({ isAdmin: true, email: user.email }));
    window.location.reload();
  }

  function findOrCreateSocialUser(provider, profile) {
    var users = loadUsers();
    var user = users.find(function (u) { return u.email && profile.email && u.email.toLowerCase() === profile.email.toLowerCase(); });
    if (!user) {
      user = {
        id: provider + "-" + Date.now().toString(36),
        name: profile.name || "Guest",
        email: (profile.email || "").toLowerCase(),
        phone: "",
        password: "",
        isAdmin: false,
        referralId: "JAB" + Date.now().toString(36).toUpperCase().slice(-4) + Math.random().toString(36).toUpperCase().slice(2, 4)
      };
      users.push(user);
      localStorage.setItem("jabalUsers", JSON.stringify(users));
    }
    user[provider + "Account"] = true;
    if (profile.name && !user.name) user.name = profile.name;
    completeLogin(user);
  }

  /* ---------- Email helpers (EmailJS) ---------- */
  function sendAuthEmail(toEmail, toName, otp, fromLabel) {
    if (!window.emailjs) return Promise.reject(new Error("Email service not loaded"));
    return emailjs.send(EJSVC, EJSTPL, {
      to_email: toEmail, to_name: toName || "there",
      otp: String(otp), from_name: fromLabel || "Jabal Eatery"
    });
  }
  // Used by app-main.js forgot-password flow
  window.jabalSendResetLink = function (email, name) {
    return sendAuthEmail(email, name || "there", "RESET", "Jabal Eatery – Password Reset");
  };

  /* ---------- OTP box wiring (auto-advance + paste) ---------- */
  function wireOtpBoxes(wrap, selector) {
    if (!wrap) return;
    var boxes = wrap.querySelectorAll(selector);
    boxes.forEach(function (box, i) {
      box.addEventListener("input", function (e) {
        e.target.value = e.target.value.replace(/\D/g, "").slice(-1);
        if (e.target.value && i < boxes.length - 1) boxes[i + 1].focus();
      });
      box.addEventListener("keydown", function (e) {
        if (e.key === "Backspace" && !e.target.value && i > 0) boxes[i - 1].focus();
      });
    });
    wrap.addEventListener("paste", function (e) {
      var text = ((e.clipboardData || window.clipboardData).getData("text") || "").replace(/\D/g, "").slice(0, boxes.length);
      boxes.forEach(function (b, idx) { b.value = text[idx] || ""; });
      if (boxes[Math.min(text.length, boxes.length - 1)]) boxes[Math.min(text.length, boxes.length - 1)].focus();
    });
  }
  function readOtp(wrap, selector) {
    if (!wrap) return "";
    var code = "";
    wrap.querySelectorAll(selector).forEach(function (b) { code += b.value; });
    return code;
  }

  /* ---------- Sign-in mode tabs ---------- */
  function setMode(next) {
    mode = next;
    var tabPw = $("tabPassword"), tabPh = $("tabPhoneOtp");
    var pwFields = $("passwordFields"), phFields = $("phoneOtpFields");
    var emailCodeFields = $("emailCodeFields");
    if (tabPw) tabPw.classList.toggle("active", next !== "phoneOtp");
    if (tabPh) tabPh.classList.toggle("active", next === "phoneOtp");
    if (pwFields) pwFields.style.display = next === "phoneOtp" ? "none" : "block";
    if (phFields) phFields.style.display = next === "phoneOtp" ? "block" : "none";
    if (emailCodeFields) emailCodeFields.style.display = next === "emailOtp" ? "block" : "none";
    var pwWrap = $("signinPasswordWrap");
    if (pwWrap) pwWrap.style.display = next === "emailOtp" ? "none" : "block";
    var submit = $("signinSubmitBtn");
    if (submit) submit.textContent = next === "password" ? "Sign In" : "Verify & Sign In";
    setStatus("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    wireOtpBoxes($("signinOtpBoxes"), ".otp-box");
    wireOtpBoxes($("phoneOtpBoxes"), ".phone-otp-box");

    var tabPw = $("tabPassword"), tabPh = $("tabPhoneOtp");
    if (tabPw) tabPw.addEventListener("click", function () { setMode("password"); });
    if (tabPh) tabPh.addEventListener("click", function () { setMode("phoneOtp"); });
    var useEmailCode = $("useEmailCode"), usePassword = $("usePassword");
    if (useEmailCode) useEmailCode.addEventListener("click", function () { setMode("emailOtp"); });
    if (usePassword) usePassword.addEventListener("click", function () { setMode("password"); });
    setMode("password");

    /* ----- Send e-mail OTP ----- */
    var sendBtn = $("sendOtpSignin");
    if (sendBtn) {
      sendBtn.addEventListener("click", function () {
        var email = ($("signinEmail").value || "").trim().toLowerCase();
        if (!email.includes("@")) { setStatus("Enter a valid e-mail address first.", "error"); return; }
        var user = loadUsers().find(function (u) { return u.email && u.email.toLowerCase() === email; });
        if (!user) { setStatus("No account with that e-mail. Please sign up first.", "error"); return; }
        signinOTP = String(Math.floor(100000 + Math.random() * 900000));
        sendBtn.disabled = true; sendBtn.textContent = "Sending…";
        sendAuthEmail(email, user.name, signinOTP, "Jabal Eatery – Sign In")
          .then(function () {
            $("signinOtpBoxes").style.display = "flex";
            var first = $("signinOtpBoxes").querySelector(".otp-box");
            if (first) first.focus();
            sendBtn.textContent = "Resend OTP"; sendBtn.disabled = false;
            setStatus("Code sent to " + email + ". Check your inbox & spam.", "ok");
          })
          .catch(function (err) {
            console.error("Email OTP error", err);
            setStatus("Could not send the code. Please try again.", "error");
            sendBtn.textContent = "Send OTP"; sendBtn.disabled = false;
          });
      });
    }

    /* ----- Send SMS OTP ----- */
    var sendSms = $("sendSmsOtp");
    if (sendSms) {
      sendSms.addEventListener("click", function () {
        var raw = $("otpPhoneInput") ? $("otpPhoneInput").value : "";
        var phone = window.JabalSMS ? JabalSMS.normalize(raw) : raw;
        if (!/^0\d{9}$/.test(phone)) { setStatus("Enter a valid 10-digit phone number starting with 0.", "error"); return; }
        var user = loadUsers().find(function (u) { return JabalSMS.normalize(u.phone || "") === phone; });
        if (!user) { setStatus("No account with that number. Please sign up first.", "error"); return; }
        sendSms.disabled = true; sendSms.textContent = "Sending…";
        JabalSMS.send(phone)
          .then(function () {
            $("phoneOtpBoxes").style.display = "flex";
            var first = $("phoneOtpBoxes").querySelector(".phone-otp-box");
            if (first) first.focus();
            sendSms.textContent = "Resend SMS Code"; sendSms.disabled = false;
            setStatus("Code sent by SMS to " + phone + ".", "ok");
          })
          .catch(function () {
            setStatus("SMS service is not available right now.", "error");
            sendSms.disabled = false; sendSms.textContent = "Send SMS Code";
          });
      });
    }

    /* ----- Sign-in submit (password / e-mail OTP / SMS OTP) ----- */
    var signinForm = $("signinForm");
    if (signinForm) {
      signinForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var email = ($("signinEmail").value || "").trim().toLowerCase();

        if (mode === "phoneOtp") {
          var phoneRaw = $("otpPhoneInput") ? $("otpPhoneInput").value : "";
          var phone = JabalSMS.normalize(phoneRaw);
          var code = readOtp($("phoneOtpBoxes"), ".phone-otp-box");
          if (code.length !== 6) { setStatus("Enter the complete 6-digit SMS code.", "error"); return; }
          JabalSMS.verify(phone, code).then(function (ok) {
            if (!ok) { setStatus("Incorrect or expired SMS code.", "error"); return; }
            var user = loadUsers().find(function (u) { return JabalSMS.normalize(u.phone || "") === phone; });
            if (!user) { setStatus("No account with that number. Please sign up.", "error"); return; }
            completeLogin(user);
          });
          return;
        }

        if (mode === "emailOtp") {
          if (!signinOTP) { setStatus("Tap “Send OTP” first.", "error"); return; }
          var entered = readOtp($("signinOtpBoxes"), ".otp-box");
          if (entered.length !== 6) { setStatus("Enter the complete 6-digit code.", "error"); return; }
          if (entered !== signinOTP) { setStatus("Incorrect code. Please try again.", "error"); return; }
          var otpUser = loadUsers().find(function (u) { return u.email && u.email.toLowerCase() === email; });
          if (!otpUser) { setStatus("No account found. Please sign up first.", "error"); return; }
          signinOTP = "";
          completeLogin(otpUser);
          return;
        }

        // password mode
        var pw = $("signinPassword") ? $("signinPassword").value : "";
        if (!email || !pw) { setStatus("Enter your e-mail and password.", "error"); return; }
        var found = loadUsers().find(function (u) { return u.email && u.email.toLowerCase() === email; });
        if (!found) { setStatus("No account with that e-mail. Please sign up first.", "error"); return; }
        if (found.googleAccount || found.appleAccount) {
          setStatus("This account uses " + (found.googleAccount ? "Google" : "Apple") + " sign-in. Tap the button below.", "error");
          return;
        }
        if (found.password !== pw) { setStatus("Incorrect password. Try again or use “Forgot password?”.", "error"); return; }
        completeLogin(found);
      });
    }

    /* ----- Google sign-in (real GIS flow when configured) ----- */
    document.querySelectorAll(".google-login-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var clientId = cfg().googleClientId;
        if (!clientId) {
          setStatus("Google sign-in is not set up yet — add your Client ID in config.js (see CHANGES_DOCUMENTATION.md).", "error");
          return;
        }
        var holder = document.createElement("div");
        holder.style.cssText = "position:absolute;left:-9999px;top:-9999px;";
        document.body.appendChild(holder);
        if (window.google && google.accounts && google.accounts.id) {
          renderGoogle(clientId, holder);
        } else {
          var s = document.createElement("script");
          s.src = "https://accounts.google.com/gsi/client";
          s.onload = function () { renderGoogle(clientId, holder); };
          document.head.appendChild(s);
        }
      });
    });

    function renderGoogle(clientId, holder) {
      google.accounts.id.initialize({
        client_id: clientId,
        callback: function (resp) {
          try {
            var payload = JSON.parse(atob(resp.credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
            findOrCreateSocialUser("google", { name: payload.name, email: payload.email });
          } catch (err) {
            setStatus("Google sign-in failed. Please try again.", "error");
          }
        }
      });
      google.accounts.id.renderButton(holder, { theme: "outline", size: "large" });
      var rendered = holder.querySelector("iframe, [role='button']");
      setTimeout(function () {
        var target = holder.querySelector("div[role='button'], iframe");
        if (target) target.click ? target.click() : null;
        var btn = holder.querySelector("div[role='button']");
        if (btn) btn.click();
      }, 350);
    }

    /* ----- Apple sign-in (real flow when configured) ----- */
    document.querySelectorAll(".apple-login-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!cfg().appleClientId) {
          setStatus("Apple sign-in is not set up yet — add your Services ID in config.js (see CHANGES_DOCUMENTATION.md).", "error");
          return;
        }
        var init = function () {
          AppleID.auth.init({
            clientId: cfg().appleClientId,
            scope: "name email",
            redirectURI: cfg().appleRedirectUri || window.location.origin + window.location.pathname,
            state: "jabaleatery-" + Date.now(),
            usePopup: true
          });
          AppleID.auth.signIn().then(function (data) {
            var profile = { name: "", email: "" };
            if (data.user) {
              profile.name = ((data.user.name || {}).firstName || "") + " " + ((data.user.name || {}).lastName || "");
              profile.email = data.user.email || "";
            }
            if (data.authorization && data.authorization.id_token) {
              try {
                var p = JSON.parse(atob(data.authorization.id_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
                profile.email = profile.email || p.email || "";
                profile.name = profile.name.trim() || p.email || "Apple User";
              } catch (e) {}
            }
            findOrCreateSocialUser("apple", profile);
          }).catch(function () {
            setStatus("Apple sign-in was cancelled or failed.", "error");
          });
        };
        if (window.AppleID) init();
        else {
          var s = document.createElement("script");
          s.src = "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js";
          s.onload = init;
          document.head.appendChild(s);
        }
      });
    });
  });

  /* ---------- Sign-up e-mail verification (moved from the old
     per-page inline scripts so Home & Menu behave identically) ---------- */
  var signupCode = "";
  var pendingSignup = null;
  if (window.emailjs) { try { emailjs.init({ publicKey: "ExDGCnG3oUz1NCkSb" }); } catch (e) {} }
  window.sendVerificationEmail = function (email, name) {
    signupCode = String(Math.floor(100000 + Math.random() * 900000));
    return sendAuthEmail(email, name, signupCode, "Jabal Eatery – Email Verification");
  };

  document.addEventListener("DOMContentLoaded", function () {
    var modal = document.createElement("div");
    modal.id = "emailVerifyModal";
    modal.style.cssText = "display:none;position:fixed;inset:0;background:rgba(20,8,12,.6);backdrop-filter:blur(6px);z-index:5000;align-items:center;justify-content:center;padding:18px;";
    modal.innerHTML =
      '<div style="background:#fff;border-radius:22px;padding:28px 24px;max-width:380px;width:100%;box-shadow:0 24px 60px rgba(0,0,0,.3);text-align:center;color:#1c1416;">' +
        '<div style="font-size:2.2rem;margin-bottom:6px;">📧</div>' +
        '<h3 style="margin:0 0 6px;font-size:1.2rem;font-weight:800;">Check your email</h3>' +
        '<p style="color:#6b7280;font-size:0.85rem;margin:0 0 18px;line-height:1.5;" id="verifyEmailHint">Enter the 6-digit code we just sent.</p>' +
        '<div style="display:flex;gap:8px;justify-content:center;margin-bottom:18px;" id="verifyOtpBoxes">' +
          [0,1,2,3,4,5].map(function () { return '<input type="text" maxlength="1" inputmode="numeric" autocomplete="one-time-code" style="width:42px;height:50px;border:2px solid #e5e7eb;border-radius:10px;text-align:center;font-size:1.25rem;font-weight:700;font-family:inherit;outline:none;" class="verify-otp-box">'; }).join("") +
        '</div>' +
        '<div id="verifyStatus" class="auth-status" style="text-align:center;"></div>' +
        '<button id="verifyEmailBtn" style="width:100%;padding:13px;background:#c41e3a;color:#fff;border:none;border-radius:12px;font-weight:800;font-size:0.95rem;cursor:pointer;font-family:inherit;margin-bottom:10px;">Verify &amp; Create Account</button>' +
        '<button id="resendVerifyBtn" style="width:100%;padding:10px;background:transparent;border:1.5px solid #e5e7eb;border-radius:10px;color:#4b5563;cursor:pointer;font-family:inherit;font-size:0.84rem;margin-bottom:6px;">Resend Code</button>' +
        '<button id="cancelVerifyBtn" style="width:100%;padding:7px;background:transparent;border:none;color:#9ca3af;cursor:pointer;font-family:inherit;font-size:0.8rem;">Cancel</button>' +
      '</div>';
    document.body.appendChild(modal);
    var boxes = modal.querySelectorAll(".verify-otp-box");
    wireOtpBoxes(modal.querySelector("#verifyOtpBoxes"), ".verify-otp-box");
    boxes.forEach(function (box, i) {
      box.addEventListener("focus", function () { box.style.borderColor = "#c41e3a"; });
      box.addEventListener("blur", function () { box.style.borderColor = "#e5e7eb"; });
    });

    document.addEventListener("jabalSignupReady", function (e) {
      pendingSignup = e.detail;
      modal.querySelector("#verifyEmailHint").textContent =
        "We sent a 6-digit code to " + e.detail.email + ". Check your inbox & spam.";
      modal.style.display = "flex";
      boxes.forEach(function (b) { b.value = ""; });
      if (boxes[0]) boxes[0].focus();
    });

    modal.querySelector("#verifyEmailBtn").addEventListener("click", function () {
      var code = "";
      boxes.forEach(function (b) { code += b.value; });
      var status = modal.querySelector("#verifyStatus");
      if (code.length !== 6) { status.textContent = "Enter the complete 6-digit code."; status.className = "auth-status error"; return; }
      if (code !== signupCode) { status.textContent = "Incorrect code. Please try again."; status.className = "auth-status error"; return; }
      var payload = window.pendingJabalSignup || pendingSignup;
      if (payload && window.jabalCompleteSignup) window.jabalCompleteSignup(payload);
      modal.style.display = "none";
      pendingSignup = null;
      window.pendingJabalSignup = null;
      signupCode = "";
    });

    modal.querySelector("#resendVerifyBtn").addEventListener("click", function () {
      if (!pendingSignup) return;
      var btn = modal.querySelector("#resendVerifyBtn");
      btn.textContent = "Sending…"; btn.disabled = true;
      window.sendVerificationEmail(pendingSignup.email, pendingSignup.name)
        .then(function () { btn.textContent = "Resend Code"; btn.disabled = false; })
        .catch(function () { btn.textContent = "Resend Code"; btn.disabled = false; });
    });

    modal.querySelector("#cancelVerifyBtn").addEventListener("click", function () {
      modal.style.display = "none";
      pendingSignup = null;
      signupCode = "";
    });
  });

  /* ============================================================
     Redesigned logout confirmation
     app-main.js calls window.jabalConfirmLogout(onConfirm)
     ============================================================ */
  window.jabalConfirmLogout = function (onConfirm) {
    var user = null;
    try { user = JSON.parse(localStorage.getItem("jabalUser") || "null"); } catch (e) {}
    var modal = document.getElementById("logoutModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "logoutModal";
      modal.className = "logout-modal";
      modal.innerHTML =
        '<div class="logout-card">' +
          '<div class="logout-avatar" id="logoutAvatar">?</div>' +
          '<h3>Log out of Jabal Eatery?</h3>' +
          '<p id="logoutText">You can sign back in any time.</p>' +
          '<div class="logout-actions">' +
            '<button type="button" class="logout-cancel-btn" id="logoutCancel">Stay logged in</button>' +
            '<button type="button" class="logout-confirm-btn" id="logoutConfirm">Log out</button>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modal);
      modal.addEventListener("click", function (e) { if (e.target === modal) modal.classList.remove("active"); });
      $("logoutCancel").addEventListener("click", function () { modal.classList.remove("active"); });
    }
    var avatar = modal.querySelector("#logoutAvatar");
    var storedPhoto = user ? (localStorage.getItem("jabalUserPhoto_" + user.id) || user.profilePhoto) : null;
    if (storedPhoto) avatar.innerHTML = '<img src="' + storedPhoto + '" alt="">';
    else avatar.textContent = ((user && user.name) || "?").split(" ").map(function (n) { return n[0]; }).join("").toUpperCase().slice(0, 2);
    modal.querySelector("#logoutText").textContent = user
      ? "You are signed in as " + (user.name || user.email) + ". You can sign back in any time."
      : "You can sign back in any time.";
    modal.querySelector("#logoutConfirm").onclick = function () {
      modal.classList.remove("active");
      if (typeof onConfirm === "function") onConfirm();
    };
    modal.classList.add("active");
  };
})();
