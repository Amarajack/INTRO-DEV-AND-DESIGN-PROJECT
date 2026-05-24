document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const cardWrapper = document.getElementById('card-wrapper');
    const registerToggle = document.getElementById('register-toggle-btn');
    const loginToggle = document.getElementById('login-toggle-btn');
    
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    const loginEmail = document.getElementById('login-email');
    const loginPassword = document.getElementById('login-password');
    
    const registerName = document.getElementById('register-name');
    const registerEmail = document.getElementById('register-email');
    const registerPassword = document.getElementById('register-password');
    const termsCheckbox = document.getElementById('terms-checkbox');
    const termsError = document.getElementById('terms-error-message');
    
    const toggleLoginPass = document.getElementById('toggle-login-pass');
    const toggleRegisterPass = document.getElementById('toggle-register-pass');
    
    const toastContainer = document.getElementById('toast-container');
    const authCards = document.querySelectorAll('.auth-card');

    // SVGs for Password Toggle
    const eyeOpenSVG = `
        <svg class="eye-open" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
        </svg>
    `;
    const eyeClosedSVG = `
        <svg class="eye-closed" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a10.025 10.025 0 014.132-5.4M9.88 9.88a3 3 0 104.24 4.24M10.73 5.085A10.16 10.16 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.4M3 3l18 18"/>
        </svg>
    `;

    // Regular Expressions
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // Password rules: At least 8 chars, 1 letter, 1 number
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d\S]{8,}$/;

    /* =========================================================================
       1. Mode Switcher (Flip transition)
       ========================================================================= */
    const resetFormStates = (form) => {
        form.reset();
        const groups = form.querySelectorAll('.input-group');
        groups.forEach(g => {
            g.classList.remove('success', 'error');
        });
        if (termsError) {
            termsError.style.display = 'none';
            termsCheckbox.closest('.remember-me').classList.remove('error');
        }
        
        // Reset passwords input back to password type and eye open
        const passInputs = form.querySelectorAll('input[type="text"]');
        passInputs.forEach(input => {
            if (input.id.includes('password')) {
                input.type = 'password';
                const toggler = input.parentNode.querySelector('.password-toggle');
                if (toggler) toggler.innerHTML = eyeOpenSVG;
            }
        });
    };

    registerToggle.addEventListener('click', () => {
        cardWrapper.classList.add('flipped');
        resetFormStates(loginForm);
    });

    loginToggle.addEventListener('click', () => {
        cardWrapper.classList.remove('flipped');
        resetFormStates(registerForm);
    });


    /* =========================================================================
       2. Mouse Glow Tracking
       ========================================================================= */
    authCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            card.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
            card.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);
        });
    });


    /* =========================================================================
       3. Password Visibility Toggle
       ========================================================================= */
    const initPasswordToggle = (toggleBtn, inputEl) => {
        toggleBtn.innerHTML = eyeOpenSVG;
        toggleBtn.addEventListener('click', () => {
            if (inputEl.type === 'password') {
                inputEl.type = 'text';
                toggleBtn.innerHTML = eyeClosedSVG;
            } else {
                inputEl.type = 'password';
                toggleBtn.innerHTML = eyeOpenSVG;
            }
        });
    };

    initPasswordToggle(toggleLoginPass, loginPassword);
    initPasswordToggle(toggleRegisterPass, registerPassword);


    /* =========================================================================
       4. Real-time Form Validation
       ========================================================================= */
    const setSuccess = (element) => {
        const group = element.closest('.input-group');
        group.classList.remove('error');
        group.classList.add('success');
    };

    const setError = (element) => {
        const group = element.closest('.input-group');
        group.classList.remove('success');
        
        // Quick shake effect reset
        group.classList.remove('error');
        void group.offsetWidth; // Trigger reflow to restart animation
        group.classList.add('error');
    };

    const clearValidation = (element) => {
        const group = element.closest('.input-group');
        group.classList.remove('success', 'error');
    };

    // Live validation check functions
    const validateEmailField = (input) => {
        if (input.value.trim() === '') {
            clearValidation(input);
            return false;
        }
        if (emailRegex.test(input.value.trim())) {
            setSuccess(input);
            return true;
        } else {
            setError(input);
            return false;
        }
    };

    const validateLoginPassword = (input) => {
        if (input.value.length > 0) {
            setSuccess(input);
            return true;
        } else {
            setError(input);
            return false;
        }
    };

    const validateRegisterName = (input) => {
        if (input.value.trim() === '') {
            clearValidation(input);
            return false;
        }
        if (input.value.trim().length >= 2) {
            setSuccess(input);
            return true;
        } else {
            setError(input);
            return false;
        }
    };

    const validateRegisterPassword = (input) => {
        if (input.value === '') {
            clearValidation(input);
            return false;
        }
        if (passwordRegex.test(input.value)) {
            setSuccess(input);
            return true;
        } else {
            setError(input);
            return false;
        }
    };

    // Attach Event Listeners for live validation
    loginEmail.addEventListener('input', () => validateEmailField(loginEmail));
    loginEmail.addEventListener('blur', () => validateEmailField(loginEmail));

    loginPassword.addEventListener('input', () => {
        if (loginPassword.value.length > 0) {
            setSuccess(loginPassword);
        } else {
            clearValidation(loginPassword);
        }
    });
    loginPassword.addEventListener('blur', () => validateLoginPassword(loginPassword));

    registerName.addEventListener('input', () => validateRegisterName(registerName));
    registerName.addEventListener('blur', () => validateRegisterName(registerName));

    registerEmail.addEventListener('input', () => validateEmailField(registerEmail));
    registerEmail.addEventListener('blur', () => validateEmailField(registerEmail));

    registerPassword.addEventListener('input', () => validateRegisterPassword(registerPassword));
    registerPassword.addEventListener('blur', () => validateRegisterPassword(registerPassword));

    termsCheckbox.addEventListener('change', () => {
        if (termsCheckbox.checked) {
            termsError.style.display = 'none';
            termsCheckbox.closest('.remember-me').classList.remove('error');
        }
    });


    /* =========================================================================
       5. Dynamic Toast Alerts
       ========================================================================= */
    const showToast = (title, message, type = 'success', duration = 4000) => {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.style.setProperty('--duration', `${duration}ms`);
        
        let iconMarkup = '';
        if (type === 'success') {
            iconMarkup = `
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
            `;
        } else {
            iconMarkup = `
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
            `;
        }

        toast.innerHTML = `
            <div class="toast-icon" aria-hidden="true">
                ${iconMarkup}
            </div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-desc">${message}</div>
            </div>
            <button class="toast-close" aria-label="Close alert">
                <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
            </button>
            <div class="toast-progress"></div>
        `;

        toastContainer.appendChild(toast);

        // Force reflow and show
        setTimeout(() => toast.classList.add('show'), 10);

        // Auto remove function
        const autoRemoveTimer = setTimeout(() => {
            dismissToast(toast);
        }, duration);

        // Close button action
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            clearTimeout(autoRemoveTimer);
            dismissToast(toast);
        });
    };

    const dismissToast = (toast) => {
        toast.classList.remove('show');
        toast.addEventListener('transitionend', () => {
            toast.remove();
        });
    };


    /* =========================================================================
       6. Mock Submit Handler
       ========================================================================= */
    const setFormLoading = (form, submitBtn, isLoading) => {
        const inputs = form.querySelectorAll('input, button:not(.submit-btn)');
        if (isLoading) {
            submitBtn.classList.add('loading');
            inputs.forEach(input => input.disabled = true);
        } else {
            submitBtn.classList.remove('loading');
            inputs.forEach(input => input.disabled = false);
        }
    };

    // --- LOGIN FORM SUBMISSION ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Perform final check
        const isEmailValid = validateEmailField(loginEmail);
        const isPasswordValid = validateLoginPassword(loginPassword);

        if (!isEmailValid || !isPasswordValid) {
            showToast('Authentication Error', 'Please check validation highlights.', 'error');
            
            // Focus first error field
            if (!isEmailValid) loginEmail.focus();
            else if (!isPasswordValid) loginPassword.focus();
            return;
        }

        // Mock loading API response
        const submitBtn = document.getElementById('btn-login');
        setFormLoading(loginForm, submitBtn, true);

        setTimeout(() => {
            setFormLoading(loginForm, submitBtn, false);
            
            // Simulating a successful login
            showToast(
                'Access Granted', 
                `Welcome back! Session initialized for ${loginEmail.value.trim()}`, 
                'success'
            );
            console.log('Login credentials verified:', {
                email: loginEmail.value.trim(),
                rememberMe: document.getElementById('remember-me-checkbox').checked
            });
            
            // Reset form
            resetFormStates(loginForm);
        }, 2200);
    });

    // --- REGISTRATION FORM SUBMISSION ---
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // Perform validation checks
        const isNameValid = validateRegisterName(registerName);
        const isEmailValid = validateEmailField(registerEmail);
        const isPasswordValid = validateRegisterPassword(registerPassword);
        const isTermsAccepted = termsCheckbox.checked;

        if (!isTermsAccepted) {
            termsError.style.display = 'block';
            termsCheckbox.closest('.remember-me').classList.add('error');
        }

        if (!isNameValid || !isEmailValid || !isPasswordValid || !isTermsAccepted) {
            showToast('Registration Error', 'Please satisfy all checklist items.', 'error');
            
            if (!isNameValid) registerName.focus();
            else if (!isEmailValid) registerEmail.focus();
            else if (!isPasswordValid) registerPassword.focus();
            return;
        }

        // Mock loading API response
        const submitBtn = document.getElementById('btn-register');
        setFormLoading(registerForm, submitBtn, true);

        setTimeout(() => {
            setFormLoading(registerForm, submitBtn, false);
            
            // Simulating successful account creation
            showToast(
                'Account Created', 
                `Portal credentials successfully set up for ${registerName.value.trim()}`, 
                'success'
            );
            console.log('Registered New User:', {
                name: registerName.value.trim(),
                email: registerEmail.value.trim()
            });

            // Flip back to login card and reset
            setTimeout(() => {
                cardWrapper.classList.remove('flipped');
                resetFormStates(registerForm);
                // Pre-populate login email field
                loginEmail.value = registerEmail.value.trim();
                loginEmail.focus();
                // trigger floating label shift
                validateEmailField(loginEmail);
            }, 1000);
            
        }, 2200);
    });
});
