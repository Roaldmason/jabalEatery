/* ============================================================
   Jabal Eatery — SMS OTP helper (shared by Auth + Settings)
   ------------------------------------------------------------
   window.JabalSMS.send(phone)  -> Promise<{demoCode:string|null}>
   window.JabalSMS.verify(phone, code) -> Promise<boolean>

   • If config.smsApiBase is set, the code is sent through your
     backend (server.js → POST /api/auth/sms/send) which talks to
     Twilio/Hubtel/etc.  The code itself never leaves the server.
   • If smsApiBase is empty we run in DEMO mode: the code is shown
     to the tester in a clearly labelled alert and stored locally
     for 5 minutes.  Replace demo mode by setting TWILIO_* keys on
     the server and putting your backend URL in config.js.
   ============================================================ */
(function () {
  var OTP_KEY = "jabalOtps";

  function cfg() { return window.JABAL_CONFIG || {}; }
  function loadOtps() { try { return JSON.parse(localStorage.getItem(OTP_KEY) || "{}"); } catch (e) { return {}; } }
  function saveOtps(m) { localStorage.setItem(OTP_KEY, JSON.stringify(m)); }
  function genOtp() { return String(Math.floor(100000 + Math.random() * 900000)); }
  function normalize(phone) {
    var d = String(phone || "").replace(/\D/g, "");
    if (d.startsWith("233") && d.length === 12) d = "0" + d.slice(3);
    if (d && !d.startsWith("0") && d.length === 9) d = "0" + d;
    return d;
  }

  window.JabalSMS = {
    normalize: normalize,

    send: function (phone) {
      phone = normalize(phone);
      var base = cfg().smsApiBase;
      if (base) {
        return fetch(base.replace(/\/$/, "") + "/api/auth/sms/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: phone })
        }).then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (!r.ok) throw new Error(j.error || "SMS service error");
            return { demoCode: j.demoCode || null };
          });
        });
      }
      // --- DEMO MODE ---
      var code = genOtp();
      var map = loadOtps();
      map[phone] = { code: code, exp: Date.now() + 5 * 60 * 1000 };
      saveOtps(map);
      alert(
        "📱 DEMO SMS MODE\n\n" +
        "Your Jabal Eatery verification code is: " + code + "\n\n" +
        "In demo mode the code is shown here instead of texted.\n" +
        "Connect Twilio (server.js + config.js) to send real SMS."
      );
      return Promise.resolve({ demoCode: code });
    },

    verify: function (phone, code) {
      phone = normalize(phone);
      code = String(code || "").trim();
      var base = cfg().smsApiBase;
      if (base) {
        return fetch(base.replace(/\/$/, "") + "/api/auth/sms/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: phone, code: code })
        }).then(function (r) { return r.ok; }).catch(function () { return false; });
      }
      var map = loadOtps();
      var entry = map[phone];
      var ok = !!entry && entry.code === code && Date.now() < entry.exp;
      if (ok) { delete map[phone]; saveOtps(map); }
      return Promise.resolve(ok);
    }
  };
})();
