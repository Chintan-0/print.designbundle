const assets = {
    neutral: "https://designbundle.co.uk/wp-content/uploads/2025/12/printbot_neutral.jpg",
    happy: "https://designbundle.co.uk/wp-content/uploads/2025/12/printbot_happy.jpg",
    angry: "https://designbundle.co.uk/wp-content/uploads/2025/12/printbot_angry.jpg",
    shy: "https://designbundle.co.uk/wp-content/uploads/2025/12/printbot_shy.jpg"
};

// Restore Body Visibility
document.addEventListener('DOMContentLoaded', () => {
    document.body.style.visibility = 'visible';
    document.body.style.opacity = '1';

    // Re-initialize elements after body load
    const mascotImage = document.getElementById('mascot-image');
    const dialogueTitle = document.getElementById('dialogue-title');
    const dialogueText = document.getElementById('dialogue-text');
    const dialogueBox = document.getElementById('mascot-dialogue');

    if (mascotImage) mascotImage.src = assets.neutral;
});

const mascotImage = document.getElementById('mascot-image');
const dialogueTitle = document.getElementById('dialogue-title');
const dialogueText = document.getElementById('dialogue-text');
const dialogueBox = document.getElementById('mascot-dialogue');

// Initial Image Load
if (mascotImage) mascotImage.src = assets.neutral;

// Interactive Background Logic
document.addEventListener('DOMContentLoaded', () => {
    const bgContainer = document.querySelector('.bg-secondary');
    if (!bgContainer) return;

    const colors = ['#00FFFF', '#FF00FF', '#FFFF00', '#000000']; // CMYK

    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.classList.add('absolute', 'rounded-full', 'opacity-20');
        const size = Math.random() * 20 + 5;
        particle.style.width = `${size}px`;
        particle.style.height = `${size}px`;
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;

        // Random float animation
        const duration = Math.random() * 10 + 5;
        particle.style.transition = `transform ${duration}s linear`;

        bgContainer.appendChild(particle);

        // Animate
        setInterval(() => {
            const x = (Math.random() - 0.5) * 100;
            const y = (Math.random() - 0.5) * 100;
            particle.style.transform = `translate(${x}px, ${y}px)`;
        }, duration * 1000);
    }

    // Mouse Parallax for Mascot
    bgContainer.addEventListener('mousemove', (e) => {
        if (!mascotImage) return;
        const x = (e.clientX / window.innerWidth - 0.5) * 20;
        const y = (e.clientY / window.innerHeight - 0.5) * 20;
        mascotImage.style.transform = `translate(${x}px, ${y}px)`;
    });
});

function setMascot(mood, title, text) {
    console.log('setMascot called:', mood, title, text);
    // Update Image
    if (assets[mood] && mascotImage) {
        mascotImage.src = assets[mood];
    }

    // Animation effect
    if (mascotImage) {
        mascotImage.style.transform = 'scale(1.05)';
        setTimeout(() => {
            mascotImage.style.transform = 'scale(1)';
        }, 200);
    }

    // Update Text if provided
    if (title && text) {
        if (dialogueTitle) dialogueTitle.innerText = title;
        if (dialogueText) dialogueText.innerText = text;
    } else if (mood === 'neutral') {
        if (dialogueTitle) dialogueTitle.innerText = "Standing By";
        if (dialogueText) dialogueText.innerText = "Ready to process your order!";
    }
}

function validateField(input, type) {
    const value = input.value;
    if (!value) return; // Don't validate empty on blur immediately unless strict

    let isValid = true;
    let errorMsg = "";

    if (type === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        isValid = emailRegex.test(value);
        errorMsg = "That email format looks glitchy!";
    } else if (type === 'password') {
        isValid = value.length >= 6;
        errorMsg = "Password too short! Needs 6+ chars.";
    }

    if (isValid) {
        setMascot('happy', "Looks Good!", "System checks passed. Ready to print!");
        input.classList.remove('border-red-500', 'focus:ring-red-500');
        input.classList.add('border-green-500', 'focus:ring-green-500');
    } else {
        setMascot('angry', "Error!", errorMsg);
        input.classList.add('border-red-500', 'focus:ring-red-500');
        input.classList.remove('border-green-500', 'focus:ring-green-500');

        // Shake animation
        if (dialogueBox) {
            dialogueBox.classList.add('shake');
            setTimeout(() => dialogueBox.classList.remove('shake'), 500);
        }
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const result = await Auth.login(email, password);

    if (result.success) {
        setMascot('happy', "Welcome Back!", "Loading your dashboard...");
        setTimeout(() => {
            if (result.role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'dashboard.html';
            }
        }, 1000);
    } else {
        setMascot('angry', "Access Denied", result.message);
        // Shake animation
        if (dialogueBox) {
            dialogueBox.classList.add('shake');
            setTimeout(() => dialogueBox.classList.remove('shake'), 500);
        }
    }
    return false;
}

async function handleRegister(e) {
    console.log('handleRegister called');
    e.preventDefault();
    const name = document.getElementById('reg-name').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    if (!name || !email || !password) {
        setMascot('angry', "Missing Info", "Please fill in all fields.");
        return false;
    }

    const result = await Auth.register(name, email, password);
    console.log('Auth.register result:', result);

    if (result.success) {
        setMascot('happy', "Welcome Aboard!", "Account created successfully.");
        console.log('Redirecting in 1s...');
        setTimeout(() => {
            console.log('Redirecting NOW');
            window.location.href = 'dashboard.html';
        }, 1000);
    } else {
        setMascot('angry', "Registration Failed", result.message);
    }
    return false;
}

function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    const icon = btn.querySelector('svg');

    if (input.type === 'password') {
        input.type = 'text';
        setMascot('shy', "Don't Look!", "I'm closing my eyes while you type.");
        // Change icon to 'eye-off' (Slash)
        icon.innerHTML = `<g class="group-hover:animate-eye-slash-group"><path class="group-hover:animate-eye-arc" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></g>`;
    } else {
        input.type = 'password';
        setMascot('neutral', "Standing By", "Ready to process your order!");
        // Change icon back to 'eye' (Open)
        icon.innerHTML = `<g class="group-hover:animate-eye-open-group"><path class="group-hover:animate-eye-arc" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path class="group-hover:animate-eye-arc" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></g>`;
    }
}

function toggleForms() {
    console.log('toggleForms called');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (loginForm.classList.contains('hidden')) {
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        setMascot('neutral', "Welcome Back", "Please login to continue.");
    } else {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
        setMascot('neutral', "New User?", "Let's get you set up!");
    }
}
