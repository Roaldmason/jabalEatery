# Jabal Eatery — Setup Guide (Google / Apple / Email coded / SMS / Maps / Paystack / Admin)

Your original blueprint is kept everywhere: **Arial**, white surfaces, brand red `#c41e3a`,
black text. `jabal-fix.css` / `jabal-fix.js` (loaded last on every page) enforce it and
fix the nav, prices (`GH₵ 300.00`, centred), red pill “Add to Cart”, menu headings
(centred, black, short red underline), contact app-links, cart icon + back buttons,
vertical liquid-glass checkout (red text), wallet card preview, and phone-only profile editing.

## 1. Admin login (merged — no demo account)
`admin.html` is now the single sign-in; it sends you to `admin-dashboard.html`.
Set YOUR OWN credentials in `.env` (see `.env.example`), restart `node server.js`:
```
ADMIN_USERNAME=your_admin_name
ADMIN_PASSWORD=choose_a_strong_password
ADMIN_TOKEN_SECRET=any_long_random_string
```
There is **no built-in/demo admin password anywhere in the code**. The dashboard
redirects back to `admin.html` unless a server-issued session exists.
Also set `smsApiBase` in `config.js` to your server URL so the browser can reach `/api/admin/login`.

## 2. Paystack — payments are verified, never click-confirmed
1. Paystack Dashboard → Settings → API Keys: copy `pk_test_…` into `config.js → paystackPublicKey`,
   and the `sk_test_…` secret into server `.env → PAYSTACK_SECRET_KEY`.
2. The amount is fixed in the Paystack page (checkout total / top-up amount — the customer
   cannot type over it). Order/deposit completes **only** when the server-verified callback
   (`POST /api/payments/paystack/verify`) confirms: status `success`, currency `GHS`, **exact amount**.
   Paste-reference flow works the same way. A wrong/partial amount or a closed popup credits nothing.
3. Optional but recommended: Paystack Dashboard → Settings → Webhooks → `https://YOURDOMAIN/api/payments/paystack/webhook`.

## 3. Google sign-in
1. Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client ID (Web application).
2. Authorized JavaScript origins: your site origin(s), e.g. `https://yourdomain.com` (and `http://localhost:5000` while testing).
3. Put the client ID in **both** places so they always match: `config.js → googleClientId`
   and server `.env → GOOGLE_CLIENT_ID`. Restart the server. The button in the auth modal then works.

## 4. Apple sign-in
1. Apple Developer → Certificates, Identifiers & Profiles: create a **Services ID**
   (e.g. `com.jabaleatery.web`) → enable Sign In with Apple → add your domain + return URL
   (`https://yourdomain.com/apple-callback.html`).
2. Create an Apple ID key, download the `.p8`, note Key ID + Team ID.
3. Set in `.env`: `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY`
   (paste the `.p8` contents), and in `config.js`: `appleClientId` + `appleRedirectUri`.
   Domain verification file must be reachable at `/.well-known/apple-developer-domain-association.txt`.
   Note: token verification on `server.js` currently reports “not configured” until these are set.

## 5. Email verification codes (EmailJS — already wired)
Sign-up/sign-in codes are sent with EmailJS (`service_rgour2a` / OTP template in `auth-ui.js`,
public key `ExDGCnG3oUz1NCkSb`). To own it fully:
1. emailjs.com → create your service (Gmail/SMTP) + an OTP template with variables
   `{{to_email}}`, `{{otp}}`, `{{from_name}}` in subject/body.
2. Put YOUR IDs in `auth-ui.js` (`EJSVC`, `EJSTPL`, `emailjs.init publicKey`) and in `checkout.js` admin-notification send.
3. Server mail (order notifications) uses `.env` SMTP keys in `emailService.js` (`SMTP_HOST/PORT/USER/PASS`, `ADMIN_EMAIL`).

## 6. SMS verification — free/trial options (honest note)
There is no permanent free SMS; these give free trial credit / pay-as-you-go (Ghana-friendly):
- **Twilio** trial credit — already supported: set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` in `.env`; `ALLOW_SMS_DEMO=false`.
- **Hubtel** (Ghana) — pay-as-you-go SMS; keys `HUBTEL_CLIENT_ID/SECRET` are in `.env.example` (wire in `server.js` `/api/auth/sms/send`).
- **Africa’s Talking** trial credit — another Ghana-friendly option.
Until a provider is set, the server refuses to pretend-send (501) unless `ALLOW_SMS_DEMO=true` for local testing.

## 7. Live Google Map (delivery picker + tracking)
1. Google Cloud Console → enable **Maps JavaScript API** (+ Places if you want autocomplete) → create key.
2. **Restrict** the key: HTTP referrers = your domains only.
3. Put it in `config.js → googleMapsApiKey` (browser-safe when restricted) and/or server `.env → GOOGLE_MAPS_API_KEY`.
Without a key the app uses OpenStreetMap/Leaflet tiles (no key needed) — same UX, real map from
your live GPS point to Jabal Eatery in East Legon (5.6037, −0.1870).

## 8. Contact links
Email opens the visitor’s mail app (Gmail on most phones), phone opens the dialler (`tel:`),
WhatsApp opens `wa.me`, location opens Google Maps at East Legon — all are real links in `contact-us.html`.
