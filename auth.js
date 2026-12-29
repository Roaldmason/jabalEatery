// auth.js

// --- Elements ---
const authOverlay = document.getElementById('authOverlay');
const authModal = document.getElementById('authModal');

const signinBtn = document.getElementById('signin');
const goToSignup = document.getElementById('goToSignup');
const goToSignin = document.getElementById('goToSignin');

const signinForm = document.getElementById('signinForm');
const signupForm = document.getElementById('signupForm');

const emailLoginBtn = document.getElementById('emailLoginBtn');
const otpLoginBtn = document.getElementById('otpLoginBtn');
const emailFields = document.querySelector('.email-login-fields');
const otpFields = document.querySelector('.otp-login-fields');

const signupPassword = document.getElementById('signupPassword');
const signupConfirm = document.getElementById('signupConfirm');

// --- Open / Close Modal ---
signinBtn.addEventListener('click', () => {
    authOverlay.style.display = 'block';
    authModal.style.display = 'block';
    signinForm.classList.add('active');
    signupForm.classList.remove('active');
});

authOverlay.addEventListener('click', () => {
    authOverlay.style.display = 'none';
    authModal.style.display = 'none';
});

// --- Switch Forms ---
goToSignup.addEventListener('click', () => {
    signinForm.classList.remove('active');
    signupForm.classList.add('active');
});

goToSignin.addEventListener('click', () => {
    signupForm.classList.remove('active');
    signinForm.classList.add('active');
});

// --- Toggle Email / OTP login ---
emailLoginBtn.addEventListener('click', () => {
    emailLoginBtn.classList.add('active');
    otpLoginBtn.classList.remove('active');
    emailFields.style.display = 'block';
    otpFields.style.display = 'none';
});

otpLoginBtn.addEventListener('click', () => {
    otpLoginBtn.classList.add('active');
    emailLoginBtn.classList.remove('active');
    emailFields.style.display = 'none';
    otpFields.style.display = 'block';
});

// --- Sign Up Validation ---
signupForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (signupPassword.value !== signupConfirm.value) {
        alert("Passwords do not match!");
        return;
    }

    if (!document.getElementById('agreeTerms').checked) {
        alert("You must agree to the Terms & Conditions");
        return;
    }

    // Here you would handle sign up (e.g., send to backend)
    alert(`Account created for ${document.getElementById('signupName').value}`);
    signupForm.reset();
    signupForm.classList.remove('active');
    signinForm.classList.add('active');
});

// --- Sign In Validation ---
signinForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Check if OTP login is active
    if (otpFields.style.display === 'block') {
        const otpCode = document.getElementById('otpCode').value;
        if (!otpCode) {
            alert("Please enter the OTP sent to your phone");
            return;
        }
        alert("OTP Verified! You are logged in.");
    } else {
        const email = document.getElementById('signinEmail').value;
        const password = document.getElementById('signinPassword').value;
        if (!email || !password) {
            alert("Please fill in both email and password");
            return;
        }
        alert(`Logged in as ${email}`);
    }

    // Optionally handle Remember Me checkbox
    const rememberMe = document.getElementById('rememberMe').checked;
    if (rememberMe) {
        console.log("Remember me checked");
    }

    signinForm.reset();
    authOverlay.style.display = 'none';
    authModal.style.display = 'none';
});

// --- OTP Send Placeholder ---
const sendOtpBtn = document.getElementById('sendOtp');
sendOtpBtn.addEventListener('click', () => {
    const phone = document.getElementById('signinPhone').value;
    if (!phone) {
        alert("Please enter your phone number to receive OTP");
        return;
    }
    alert(`OTP sent to ${phone}`);
});

// --- Google Login Placeholder ---
const googleBtns = document.querySelec
