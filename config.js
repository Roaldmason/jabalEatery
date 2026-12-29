/* ============================================================
   JABAL EATERY — Front-end configuration
   ------------------------------------------------------------
   Fill in your real keys here (or leave empty for DEMO mode).
   When a key is empty the app runs in clearly-labelled demo
   mode so every screen still works while you set up providers.

   Where to get each key:
   - googleClientId : Google Cloud Console → APIs & Services →
                      Credentials → OAuth 2.0 Client ID (Web).
                      Add your site origin to "Authorized
                      JavaScript origins".  See CHANGES_DOCUMENTATION.md
   - appleClientId  : Apple Developer → Identifiers → Services ID
                      (used by "Sign in with Apple" on the web).
   - googleMapsApiKey : Google Cloud Console → Maps JavaScript API key (restrict to your domains).
   - paystackPublicKey : Paystack Dashboard → Settings → API Keys
                      (the pk_live_… / pk_test_… public key).
   - smsApiBase     : Base URL of your backend (server.js) once it
                      is deployed, e.g. "https://api.yourdomain.com".
                      Leave empty to use the built-in SMS demo.
   ============================================================ */
window.JABAL_CONFIG = {
  googleClientId: "",          // e.g. "123456789012-abc….apps.googleusercontent.com"
  appleClientId: "",           // e.g. "com.jabaleatery.web"
  appleRedirectUri: "",        // e.g. "https://yourdomain.com/apple-callback.html"
  paystackPublicKey: "",       // e.g. "pk_test_xxxxxxxxxxxxxxxxxxxxxxxx"
  googleMapsApiKey: "",        // Google Maps JS API key — real live map/location picker (restrict by HTTP referrer)       // e.g. "pk_test_xxxxxxxxxxxxxxxxxxxxxxxx"
  smsApiBase: "",              // e.g. "https://api.yourdomain.com"
  // Payment-page fallback used in demo mode (Admin → Settings can also set this)
  paystackPaymentPage: "https://paystack.shop/pay/paymentsuraj",
  // Restaurant location (Accra) — used for delivery distance + live tracking map
  restaurant: { lat: 5.6037, lng: -0.1870, name: "Jabal Eatery" }
};
