// ========================================
// UTILITY FUNCTIONS - TOKENIZED METALS PLATFORM
// ========================================

// ===========================
// DOM UTILITIES
// ===========================

const DOM = {
    // Get element by selector
    $(selector) {
        return document.querySelector(selector);
    },

    // Get elements by selector
    $$(selector) {
        return document.querySelectorAll(selector);
    },

    // Create element with attributes
    create(tag, attributes = {}, children = []) {
        const element = document.createElement(tag);
        Object.entries(attributes).forEach(([key, value]) => {
            if (key === 'className') {
                element.className = value;
            } else if (key === 'innerHTML') {
                element.innerHTML = value;
            } else {
                element.setAttribute(key, value);
            }
        });

        children.forEach(child => {
            if (typeof child === 'string') {
                element.appendChild(document.createTextNode(child));
            } else if (child) {
                element.appendChild(child);
            }
        });

        return element;
    },

    // Show element
    show(element) {
        if (typeof element === 'string') {
            element = this.$(element);
        }
        if (element) {
            element.classList.remove('hidden');
        }
    },

    // Hide element
    hide(element) {
        if (typeof element === 'string') {
            element = this.$(element);
        }
        if (element) {
            element.classList.add('hidden');
        }
    },

    // Toggle element visibility
    toggle(element) {
        if (typeof element === 'string') {
            element = this.$(element);
        }
        if (element) {
            element.classList.toggle('hidden');
        }
    },

    // Add event listener with auto-cleanup
    on(element, event, handler, options = {}) {
        if (typeof element === 'string') {
            element = this.$(element);
        }
        if (element) {
            element.addEventListener(event, handler, options);
            return () => element.removeEventListener(event, handler, options);
        }
    },

    // Debounce function calls
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Throttle function calls
    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
};

// ===========================
// FORMAT UTILITIES
// ===========================

const Format = {
    // Format currency
    currency(amount, currency = 'INR') {
        if (typeof amount !== 'number') amount = parseFloat(amount) || 0;
        
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: amount < 1 ? 4 : 2,
            maximumFractionDigits: amount < 1 ? 4 : 2
        }).format(amount);
    },

    // Format metal amount
    metal(grams, metal) {
        const precision = grams < 0.1 ? 4 : 3;
        return `${grams.toFixed(precision)}g ${metal}`;
    },

    // Format percentage
    percentage(value, decimals = 2) {
        if (typeof value !== 'number') value = parseFloat(value) || 0;
        return `${value.toFixed(decimals)}%`;
    },

    // Format large numbers with K, M, B suffixes
    compact(num) {
        if (typeof num !== 'number') num = parseFloat(num) || 0;
        
        return new Intl.NumberFormat('en-IN', {
            notation: 'compact',
            compactDisplay: 'short'
        }).format(num);
    },

    // Format date
    date(date, options = {}) {
        if (!date) return '';
        
        const defaultOptions = {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        };
        
        return new Intl.DateTimeFormat('en-IN', { ...defaultOptions, ...options })
            .format(new Date(date));
    },

    // Format time ago
    timeAgo(date) {
        if (!date) return '';
        
        const now = new Date();
        const then = new Date(date);
        const diffInSeconds = Math.floor((now - then) / 1000);
        
        const intervals = {
            year: 31536000,
            month: 2592000,
            week: 604800,
            day: 86400,
            hour: 3600,
            minute: 60
        };
        
        for (const [unit, seconds] of Object.entries(intervals)) {
            const interval = Math.floor(diffInSeconds / seconds);
            if (interval >= 1) {
                return `${interval} ${unit}${interval > 1 ? 's' : ''} ago`;
            }
        }
        
        return 'Just now';
    },

    // Format phone number
    phone(phone) {
        if (!phone) return '';
        return phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3');
    }
};

// ===========================
// CALCULATION UTILITIES
// ===========================

const Calc = {
    // Calculate metal allocation for investment
    allocation(amount, metals = ['GOLD', 'SILVER', 'PLATINUM']) {
        const allocation = {};
        const ratios = CONFIG.INVESTMENT.ALLOCATION;
        
        metals.forEach(metal => {
            const ratio = ratios[metal] || 0;
            allocation[metal] = amount * ratio;
        });
        
        return allocation;
    },

    // Calculate metal grams from amount
    grams(amount, metal) {
        const price = CONFIG.utils.getCurrentPrice(metal);
        return amount / price;
    },

    // Calculate total value of holdings
    portfolioValue(holdings) {
        let total = 0;
        
        Object.entries(holdings).forEach(([metal, grams]) => {
            if (grams > 0) {
                const price = CONFIG.utils.getCurrentPrice(metal);
                total += grams * price;
            }
        });
        
        return total;
    },

    // Calculate percentage change
    percentageChange(oldValue, newValue) {
        if (oldValue === 0) return 0;
        return ((newValue - oldValue) / oldValue) * 100;
    },

    // Calculate compound interest
    compound(principal, rate, time, frequency = 1) {
        return principal * Math.pow(1 + rate / frequency, frequency * time);
    },

    // Calculate fees for investment
    fees(amount, region = 'IN') {
        return CONFIG.utils.calculateFees(amount, region);
    },

    // Calculate streak multiplier
    streakMultiplier(streak) {
        return CONFIG.utils.getStreakMultiplier(streak);
    }
};

// ===========================
// STORAGE UTILITIES
// ===========================

const Storage = {
    // Set item in localStorage
    set(key, value) {
        try {
            const serialized = JSON.stringify(value);
            localStorage.setItem(key, serialized);
            return true;
        } catch (error) {
            console.error('Storage set error:', error);
            return false;
        }
    },

    // Get item from localStorage
    get(key, defaultValue = null) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : defaultValue;
        } catch (error) {
            console.error('Storage get error:', error);
            return defaultValue;
        }
    },

    // Remove item from localStorage
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Storage remove error:', error);
            return false;
        }
    },

    // Clear all localStorage
    clear() {
        try {
            localStorage.clear();
            return true;
        } catch (error) {
            console.error('Storage clear error:', error);
            return false;
        }
    },

    // Session storage methods
    session: {
        set(key, value) {
            try {
                const serialized = JSON.stringify(value);
                sessionStorage.setItem(key, serialized);
                return true;
            } catch (error) {
                console.error('Session storage set error:', error);
                return false;
            }
        },

        get(key, defaultValue = null) {
            try {
                const item = sessionStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            } catch (error) {
                console.error('Session storage get error:', error);
                return defaultValue;
            }
        },

        remove(key) {
            try {
                sessionStorage.removeItem(key);
                return true;
            } catch (error) {
                console.error('Session storage remove error:', error);
                return false;
            }
        }
    }
};

// ===========================
// VALIDATION UTILITIES
// ===========================

const Validate = {
    // Validate email
    email(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    // Validate phone number
    phone(phone) {
        const re = /^\+?[\d\s\-\(\)]{10,}$/;
        return re.test(phone);
    },

    // Validate investment amount
    amount(amount) {
        const num = parseFloat(amount);
        return num >= CONFIG.INVESTMENT.MIN_AMOUNT && 
               num <= CONFIG.INVESTMENT.MAX_AMOUNT;
    },

    // Validate UPI ID
    upi(upiId) {
        const re = /^[\w\.\-]+@[\w\.\-]+$/;
        return re.test(upiId);
    },

    // Validate OTP
    otp(otp) {
        const re = /^\d{6}$/;
        return re.test(otp);
    },

    // Validate required fields
    required(data, fields) {
        const errors = [];
        fields.forEach(field => {
            if (!data[field] || data[field].toString().trim() === '') {
                errors.push(`${field} is required`);
            }
        });
        return errors;
    }
};

// ===========================
// NOTIFICATION UTILITIES
// ===========================

const Notify = {
    // Show success notification
    success(message, duration = 3000) {
        this.show(message, 'success', duration);
    },

    // Show error notification
    error(message, duration = 5000) {
        this.show(message, 'error', duration);
    },

    // Show warning notification
    warning(message, duration = 4000) {
        this.show(message, 'warning', duration);
    },

    // Show info notification
    info(message, duration = 3000) {
        this.show(message, 'info', duration);
    },

    // Show notification
    show(message, type = 'info', duration = 3000) {
        // Create notification element
        const notification = DOM.create('div', {
            className: `notification notification-${type}`
        }, [
            DOM.create('div', { className: 'notification-content' }, [
                DOM.create('span', { className: 'notification-icon' }, [
                    this.getIcon(type)
                ]),
                DOM.create('span', { className: 'notification-message' }, [message])
            ]),
            DOM.create('button', { 
                className: 'notification-close',
                onclick: 'this.parentElement.remove()'
            }, ['×'])
        ]);

        // Add to DOM
        document.body.appendChild(notification);

        // Auto remove
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, duration);

        return notification;
    },

    // Get icon for notification type
    getIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return icons[type] || icons.info;
    },

    // Show browser notification
    browser(title, options = {}) {
        if ('Notification' in window) {
            if (Notification.permission === 'granted') {
                new Notification(title, options);
            } else if (Notification.permission !== 'denied') {
                Notification.requestPermission().then(permission => {
                    if (permission === 'granted') {
                        new Notification(title, options);
                    }
                });
            }
        }
    }
};

// ===========================
// ANIMATION UTILITIES
// ===========================

const Animate = {
    // Fade in element
    fadeIn(element, duration = 300) {
        if (typeof element === 'string') {
            element = DOM.$(element);
        }
        if (!element) return;

        element.style.opacity = '0';
        element.style.display = 'block';
        
        const start = performance.now();
        
        const animate = (timestamp) => {
            const elapsed = timestamp - start;
            const progress = Math.min(elapsed / duration, 1);
            
            element.style.opacity = progress.toString();
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    },

    // Fade out element
    fadeOut(element, duration = 300) {
        if (typeof element === 'string') {
            element = DOM.$(element);
        }
        if (!element) return;

        const start = performance.now();
        const startOpacity = parseFloat(getComputedStyle(element).opacity);
        
        const animate = (timestamp) => {
            const elapsed = timestamp - start;
            const progress = Math.min(elapsed / duration, 1);
            
            element.style.opacity = (startOpacity * (1 - progress)).toString();
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                element.style.display = 'none';
            }
        };
        
        requestAnimationFrame(animate);
    },

    // Slide up element
    slideUp(element, duration = 300) {
        if (typeof element === 'string') {
            element = DOM.$(element);
        }
        if (!element) return;

        element.style.transform = 'translateY(100%)';
        element.style.transition = `transform ${duration}ms ease`;
        
        setTimeout(() => {
            element.style.transform = 'translateY(0)';
        }, 10);
    },

    // Count up animation
    countUp(element, start, end, duration = 1000) {
        if (typeof element === 'string') {
            element = DOM.$(element);
        }
        if (!element) return;

        const startTime = performance.now();
        const difference = end - start;
        
        const animate = (timestamp) => {
            const elapsed = timestamp - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const current = start + (difference * progress);
            element.textContent = Format.currency(current);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                element.textContent = Format.currency(end);
            }
        };
        
        requestAnimationFrame(animate);
    }
};

// ===========================
// DATE/TIME UTILITIES
// ===========================

const DateTime = {
    // Get current date in specific format
    now(format = 'YYYY-MM-DD') {
        const date = new Date();
        return this.format(date, format);
    },

    // Format date
    format(date, format = 'YYYY-MM-DD') {
        if (!date) return '';
        
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        const seconds = String(d.getSeconds()).padStart(2, '0');
        
        return format
            .replace('YYYY', year)
            .replace('MM', month)
            .replace('DD', day)
            .replace('HH', hours)
            .replace('mm', minutes)
            .replace('ss', seconds);
    },

    // Get time of day
    timeOfDay() {
        const hour = new Date().getHours();
        if (hour < 12) return 'morning';
        if (hour < 17) return 'afternoon';
        return 'evening';
    },

    // Check if date is today
    isToday(date) {
        const today = new Date();
        const checkDate = new Date(date);
        return today.toDateString() === checkDate.toDateString();
    },

    // Get days between dates
    daysBetween(start, end) {
        const startDate = new Date(start);
        const endDate = new Date(end);
        const diffTime = Math.abs(endDate - startDate);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
};

// ===========================
// MISCELLANEOUS UTILITIES
// ===========================

const Utils = {
    // Generate unique ID
    id() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // Generate referral code
    referralCode() {
        return Math.random().toString(36).substr(2, 8).toUpperCase();
    },

    // Copy to clipboard
    async copy(text) {
        try {
            await navigator.clipboard.writeText(text);
            Notify.success('Copied to clipboard!');
            return true;
        } catch (err) {
            console.error('Copy failed:', err);
            return false;
        }
    },

    // Download file
    download(data, filename, type = 'application/json') {
        const blob = new Blob([data], { type });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    },

    // Get device info
    device() {
        return {
            userAgent: navigator.userAgent,
            platform: navigator.platform,
            language: navigator.language,
            screenWidth: window.screen.width,
            screenHeight: window.screen.height,
            pixelRatio: window.devicePixelRatio
        };
    },

    // Check if device is mobile
    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    },

    // Check if feature is supported
    supports(feature) {
        const features = {
            webp: () => document.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp') === 0,
            localStorage: () => typeof Storage !== 'undefined',
            serviceWorker: () => 'serviceWorker' in navigator,
            webPush: () => 'Notification' in window && 'serviceWorker' in navigator,
            biometrics: () => 'credentials' in navigator
        };

        return features[feature] ? features[feature]() : false;
    },

    // Deep clone object
    clone(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj.getTime());
        if (obj instanceof Array) return obj.map(item => this.clone(item));
        
        const cloned = {};
        Object.keys(obj).forEach(key => {
            cloned[key] = this.clone(obj[key]);
        });
        return cloned;
    },

    // Merge objects
    merge(target, ...sources) {
        if (!sources.length) return target;
        const source = sources.shift();

        if (this.isObject(target) && this.isObject(source)) {
            for (const key in source) {
                if (this.isObject(source[key])) {
                    if (!target[key]) Object.assign(target, { [key]: {} });
                    this.merge(target[key], source[key]);
                } else {
                    Object.assign(target, { [key]: source[key] });
                }
            }
        }

        return this.merge(target, ...sources);
    },

    // Check if value is object
    isObject(item) {
        return item && typeof item === 'object' && !Array.isArray(item);
    }
};

// Export all utilities
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        DOM, Format, Calc, Storage, Validate, 
        Notify, Animate, DateTime, Utils
    };
} else {
    window.Utils = { ...Utils, DOM, Format, Calc, Storage, Validate, Notify, Animate, DateTime };
}