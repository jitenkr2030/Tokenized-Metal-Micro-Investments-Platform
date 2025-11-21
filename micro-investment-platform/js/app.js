// ========================================
// MAIN APPLICATION - TOKENIZED METALS PLATFORM
// ========================================

class MicroInvestmentApp {
    constructor() {
        this.currentUser = null;
        this.currentPage = 'dashboard';
        this.portfolio = null;
        this.streak = null;
        this.prices = {};
        this.isInitialized = false;
        this.priceUpdateInterval = null;
        
        this.init();
    }

    async init() {
        try {
            console.log('🚀 Initializing Micro Investment Platform...');
            
            // Show loading screen
            this.showLoadingScreen();
            
            // Initialize components
            await this.initializeComponents();
            
            // Load user data
            await this.loadUserData();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Start data updates
            this.startDataUpdates();
            
            // Hide loading screen
            this.hideLoadingScreen();
            
            this.isInitialized = true;
            console.log('✅ App initialized successfully');
            
            // Track initialization
            this.trackEvent('app_initialized', {
                timestamp: Date.now(),
                user_agent: navigator.userAgent,
                screen_size: `${screen.width}x${screen.height}`
            });
            
        } catch (error) {
            console.error('❌ App initialization failed:', error);
            this.showError('Failed to load application. Please refresh the page.');
        }
    }

    showLoadingScreen() {
        const loadingScreen = DOM.$('#loading-screen');
        if (loadingScreen) {
            DOM.show(loadingScreen);
        }
    }

    hideLoadingScreen() {
        const loadingScreen = DOM.$('#loading-screen');
        const app = DOM.$('#app');
        
        setTimeout(() => {
            if (loadingScreen) DOM.hide(loadingScreen);
            if (app) DOM.show(app);
        }, 2000); // Show loading for 2 seconds minimum
    }

    async initializeComponents() {
        // Initialize theme
        this.initializeTheme();
        
        // Initialize navigation
        this.initializeNavigation();
        
        // Initialize forms
        this.initializeForms();
        
        // Initialize modals
        this.initializeModals();
        
        // Initialize notifications
        this.initializeNotifications();
    }

    initializeTheme() {
        const theme = Storage.get('theme', 'light');
        document.documentElement.setAttribute('data-theme', theme);
        
        const themeToggle = DOM.$('#theme-toggle');
        if (themeToggle) {
            themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
            DOM.on(themeToggle, 'click', () => this.toggleTheme());
        }
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        Storage.set('theme', newTheme);
        
        const themeToggle = DOM.$('#theme-toggle');
        if (themeToggle) {
            themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
        }
        
        this.trackEvent('theme_toggled', { theme: newTheme });
    }

    initializeNavigation() {
        const navItems = DOM.$$('.nav-item');
        navItems.forEach(item => {
            DOM.on(item, 'click', () => {
                const page = item.getAttribute('data-page');
                this.navigateToPage(page);
            });
        });
    }

    navigateToPage(page) {
        // Update navigation
        const navItems = DOM.$$('.nav-item');
        navItems.forEach(item => {
            item.classList.remove('active');
            if (item.getAttribute('data-page') === page) {
                item.classList.add('active');
            }
        });

        // Update page content
        const pages = DOM.$$('.page');
        pages.forEach(pageEl => {
            pageEl.classList.remove('active');
            if (pageEl.id === `${page}-page`) {
                pageEl.classList.add('active');
            }
        });

        this.currentPage = page;
        this.loadPageContent(page);
        
        // Track page view
        this.trackEvent('page_viewed', { page });
    }

    async loadPageContent(page) {
        switch (page) {
            case 'dashboard':
                await this.loadDashboard();
                break;
            case 'portfolio':
                await this.loadPortfolio();
                break;
            case 'invest':
                await this.loadInvestPage();
                break;
            case 'streaks':
                await this.loadStreaksPage();
                break;
            case 'profile':
                await this.loadProfilePage();
                break;
        }
    }

    async loadDashboard() {
        try {
            // Update greeting
            this.updateGreeting();
            
            // Load portfolio data
            await this.loadPortfolioData();
            
            // Load recent activity
            await this.loadRecentActivity();
            
            // Update AI tip
            this.updateAITip();
            
        } catch (error) {
            console.error('Failed to load dashboard:', error);
            Notify.error('Failed to load dashboard data');
        }
    }

    async loadPortfolio() {
        try {
            const portfolioContainer = DOM.$('#portfolio-page .portfolio-details');
            if (!portfolioContainer) return;

            if (!this.portfolio) {
                await this.loadPortfolioData();
            }

            portfolioContainer.innerHTML = this.generatePortfolioHTML();
            
        } catch (error) {
            console.error('Failed to load portfolio:', error);
            Notify.error('Failed to load portfolio data');
        }
    }

    async loadInvestPage() {
        try {
            const investContainer = DOM.$('#invest-page .investment-wizard');
            if (!investContainer) return;

            investContainer.innerHTML = this.generateInvestWizardHTML();
            this.initializeInvestmentWizard();
            
        } catch (error) {
            console.error('Failed to load invest page:', error);
            Notify.error('Failed to load investment wizard');
        }
    }

    async loadStreaksPage() {
        try {
            const streaksContainer = DOM.$('#streaks-page .streaks-content');
            if (!streaksContainer) return;

            if (!this.streak) {
                await this.loadStreakData();
            }

            streaksContainer.innerHTML = this.generateStreaksHTML();
            
        } catch (error) {
            console.error('Failed to load streaks page:', error);
            Notify.error('Failed to load streaks data');
        }
    }

    async loadProfilePage() {
        try {
            const profileContainer = DOM.$('#profile-page .profile-content');
            if (!profileContainer) return;

            profileContainer.innerHTML = this.generateProfileHTML();
            this.initializeProfileSettings();
            
        } catch (error) {
            console.error('Failed to load profile page:', error);
            Notify.error('Failed to load profile settings');
        }
    }

    async loadUserData() {
        try {
            // Check for stored user session
            const userData = Storage.get('user_data');
            const authToken = Storage.get('auth_token');
            
            if (userData && authToken) {
                this.currentUser = userData;
                
                // Validate token with backend
                try {
                    const profile = await API.getProfile();
                    this.currentUser = { ...this.currentUser, ...profile };
                    Storage.set('user_data', this.currentUser);
                } catch (error) {
                    console.warn('Token validation failed:', error);
                    this.handleAuthError();
                    return;
                }
            } else {
                // Show login/registration modal
                this.showWelcomeModal();
            }
        } catch (error) {
            console.error('Failed to load user data:', error);
        }
    }

    async loadPortfolioData() {
        try {
            const [portfolio, prices] = await Promise.all([
                API.getPortfolio(),
                API.getLivePrices()
            ]);
            
            this.portfolio = portfolio;
            this.prices = prices;
            
            this.updateDashboardStats();
            this.updatePortfolioGrid();
            
        } catch (error) {
            console.error('Failed to load portfolio:', error);
            throw error;
        }
    }

    updateDashboardStats() {
        if (!this.portfolio) return;
        
        // Total portfolio value
        const totalPortfolioEl = DOM.$('#total-portfolio');
        if (totalPortfolioEl) {
            Animate.countUp(totalPortfolioEl, 0, this.portfolio.total_value);
        }
        
        // Portfolio change
        const changeEl = DOM.$('#portfolio-change');
        if (changeEl && this.portfolio.percentage_change !== undefined) {
            const change = this.portfolio.percentage_change;
            const changeText = `${change >= 0 ? '+' : ''}₹${Math.abs(change).toFixed(2)} (${change >= 0 ? '+' : ''}${change.toFixed(2)}%)`;
            changeEl.textContent = changeText;
            changeEl.className = `stat-change ${change >= 0 ? 'positive' : 'negative'}`;
        }
    }

    updatePortfolioGrid() {
        const portfolioGrid = DOM.$('#portfolio-grid');
        if (!portfolioGrid || !this.portfolio) return;

        const metals = [
            { symbol: 'GOLD', name: 'Gold', icon: '🥇', color: '#FFD700' },
            { symbol: 'SILVER', name: 'Silver', icon: '🥈', color: '#C0C0C0' },
            { symbol: 'PLATINUM', name: 'Platinum', icon: '💎', color: '#E5E4E2' }
        ];

        portfolioGrid.innerHTML = metals.map(metal => {
            const holdings = this.portfolio[`${metal.symbol.toLowerCase()}_holdings`] || 0;
            const price = this.prices[metal.symbol.toLowerCase()] || 0;
            const value = holdings * price;
            const change = this.portfolio[`${metal.symbol.toLowerCase()}_change`] || 0;
            
            return this.generatePortfolioCardHTML(metal, holdings, value, change);
        }).join('');

        // Add click listeners to portfolio cards
        const cards = DOM.$$('.portfolio-card');
        cards.forEach(card => {
            DOM.on(card, 'click', () => {
                const metal = card.getAttribute('data-metal');
                this.showMetalDetails(metal);
            });
        });
    }

    generatePortfolioCardHTML(metal, holdings, value, change) {
        const changeClass = change >= 0 ? 'positive' : 'negative';
        const changeSymbol = change >= 0 ? '+' : '';
        
        return `
            <div class="portfolio-card" data-metal="${metal.symbol}">
                <div class="portfolio-header">
                    <div class="portfolio-icon" style="background: ${metal.color}20">
                        ${metal.icon}
                    </div>
                    <div class="portfolio-info">
                        <h3>${metal.name}</h3>
                        <p>${Format.metal(holdings, metal.name)}</p>
                    </div>
                </div>
                <div class="portfolio-stats">
                    <div class="portfolio-stat">
                        <div class="label">Current Value</div>
                        <div class="value">${Format.currency(value)}</div>
                    </div>
                    <div class="portfolio-stat">
                        <div class="label">24h Change</div>
                        <div class="value ${changeClass}">${changeSymbol}${change.toFixed(2)}%</div>
                    </div>
                </div>
            </div>
        `;
    }

    updateGreeting() {
        const greetingEl = DOM.$('#greeting');
        if (!greetingEl) return;
        
        const timeOfDay = DateTime.timeOfDay();
        const messages = {
            morning: 'Good morning! 👋',
            afternoon: 'Good afternoon! 🌞',
            evening: 'Good evening! 🌙'
        };
        
        greetingEl.textContent = messages[timeOfDay];
    }

    async loadRecentActivity() {
        try {
            const activityList = DOM.$('#activity-list');
            if (!activityList) return;

            // Mock activity data - in real app, this would come from API
            const activities = [
                {
                    type: 'investment',
                    metal: 'GOLD',
                    amount: 5,
                    time: new Date(Date.now() - 2 * 60 * 60 * 1000),
                    icon: '⚡'
                },
                {
                    type: 'streak',
                    message: '7-day gold streak achieved!',
                    time: new Date(Date.now() - 24 * 60 * 60 * 1000),
                    icon: '🔥'
                },
                {
                    type: 'achievement',
                    message: 'First ₹100 invested milestone',
                    time: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                    icon: '🏆'
                }
            ];

            activityList.innerHTML = activities.map(activity => {
                const timeText = Format.timeAgo(activity.time);
                
                if (activity.type === 'investment') {
                    return `
                        <div class="activity-item">
                            <div class="activity-icon" style="background: #FFD70020">
                                ${activity.icon}
                            </div>
                            <div class="activity-content">
                                <h4>Investment Created</h4>
                                <p>Invested ₹${activity.amount} in ${activity.metal}</p>
                            </div>
                            <div class="activity-value">
                                <div class="amount">${Format.currency(activity.amount)}</div>
                                <div class="time">${timeText}</div>
                            </div>
                        </div>
                    `;
                } else {
                    return `
                        <div class="activity-item">
                            <div class="activity-icon" style="background: #00B89420">
                                ${activity.icon}
                            </div>
                            <div class="activity-content">
                                <h4>Achievement Unlocked</h4>
                                <p>${activity.message}</p>
                            </div>
                            <div class="activity-value">
                                <div class="time">${timeText}</div>
                            </div>
                        </div>
                    `;
                }
            }).join('');
            
        } catch (error) {
            console.error('Failed to load activity:', error);
        }
    }

    updateAITip() {
        const tipEl = DOM.$('#ai-tip');
        const tipActionBtn = DOM.$('.tip-action');
        
        if (!tipEl || !tipActionBtn) return;
        
        const messages = [
            'Invest ₹5 more to complete your 7-day gold streak!',
            'Gold prices dipped 2% today - perfect buying opportunity!',
            'You\'re 3 days away from a 10% bonus multiplier!',
            'Complete your daily ₹10 challenge for extra rewards!',
            'Micro-investments add up: ₹1 today could be ₹10 tomorrow!'
        ];
        
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        tipEl.textContent = randomMessage;
        
        DOM.on(tipActionBtn, 'click', () => {
            this.handleAITipAction(randomMessage);
        });
    }

    handleAITipAction(message) {
        if (message.includes('streak')) {
            this.navigateToPage('invest');
            DOM.$('#invest-amount').value = '5';
        } else if (message.includes('challenge')) {
            this.navigateToPage('streaks');
        } else {
            this.navigateToPage('invest');
        }
        
        this.trackEvent('ai_tip_accepted', { message });
    }

    // ===========================
    // INVESTMENT FUNCTIONALITY
    // ===========================

    initializeInvestmentWizard() {
        // Investment amount input
        const amountInput = DOM.$('#invest-amount');
        const quickAmountBtns = DOM.$$('.quick-amount');
        
        if (amountInput) {
            DOM.on(amountInput, 'input', (e) => {
                this.updateInvestmentBreakdown(e.target.value);
            });
            
            // Set default amount
            amountInput.value = CONFIG.INVESTMENT.DEFAULT_AMOUNT;
            this.updateInvestmentBreakdown(CONFIG.INVESTMENT.DEFAULT_AMOUNT);
        }

        // Quick amount buttons
        quickAmountBtns.forEach(btn => {
            DOM.on(btn, 'click', (e) => {
                const amount = parseFloat(e.target.getAttribute('data-amount'));
                if (amountInput) {
                    amountInput.value = amount;
                    this.updateInvestmentBreakdown(amount);
                }
                
                // Visual feedback
                e.target.style.background = 'var(--primary-green-light)';
                setTimeout(() => {
                    e.target.style.background = '';
                }, 200);
            });
        });

        // Invest button
        const investBtn = DOM.$('#invest-now');
        if (investBtn) {
            DOM.on(investBtn, 'click', () => {
                this.handleInvestment();
            });
        }
    }

    updateInvestmentBreakdown(amount) {
        const breakdownEl = DOM.$('#investment-breakdown');
        if (!breakdownEl || !amount) return;
        
        const allocation = Calc.allocation(amount);
        const fees = Calc.fees(amount);
        const metals = [
            { name: 'Gold', symbol: 'GOLD', amount: allocation.GOLD, grams: Calc.grams(allocation.GOLD, 'GOLD'), icon: '🥇' },
            { name: 'Silver', symbol: 'SILVER', amount: allocation.SILVER, grams: Calc.grams(allocation.SILVER, 'SILVER'), icon: '🥈' },
            { name: 'Platinum', symbol: 'PLATINUM', amount: allocation.PLATINUM, grams: Calc.grams(allocation.PLATINUM, 'PLATINUM'), icon: '💎' }
        ];

        breakdownEl.innerHTML = `
            <h4>Investment Breakdown</h4>
            ${metals.map(metal => `
                <div class="breakdown-item">
                    <div class="metal">
                        <span class="metal-icon">${metal.icon}</span>
                        <span>${metal.name}</span>
                    </div>
                    <div class="amount">
                        ₹${metal.amount.toFixed(2)} (${metal.grams.toFixed(4)}g)
                    </div>
                </div>
            `).join('')}
            <div class="breakdown-item">
                <div>Fees</div>
                <div class="amount">${Format.currency(fees.total)}</div>
            </div>
            <div class="breakdown-item">
                <div><strong>Total Investment</strong></div>
                <div class="amount"><strong>${Format.currency(amount + fees.total)}</strong></div>
            </div>
        `;
    }

    async handleInvestment() {
        const amountInput = DOM.$('#invest-amount');
        if (!amountInput) return;
        
        const amount = parseFloat(amountInput.value);
        
        if (!Validate.amount(amount)) {
            Notify.error(`Investment amount must be between ₹${CONFIG.INVESTMENT.MIN_AMOUNT} and ₹${CONFIG.INVESTMENT.MAX_AMOUNT}`);
            return;
        }

        try {
            // Show loading state
            const investBtn = DOM.$('#invest-now');
            if (investBtn) {
                investBtn.classList.add('button-loading');
                investBtn.disabled = true;
            }

            // Create investment
            const investment = await API.createInvestment({
                amount: amount,
                allocation: Calc.allocation(amount),
                payment_method: 'upi' // Default payment method
            });

            // Show payment modal
            this.showPaymentModal(investment);
            
            this.trackEvent('investment_initiated', {
                amount: amount,
                investment_id: investment.id
            });

        } catch (error) {
            console.error('Investment failed:', error);
            Notify.error('Investment failed. Please try again.');
        } finally {
            // Reset button state
            const investBtn = DOM.$('#invest-now');
            if (investBtn) {
                investBtn.classList.remove('button-loading');
                investBtn.disabled = false;
            }
        }
    }

    showPaymentModal(investment) {
        const modal = DOM.$('#payment-modal');
        if (!modal) return;
        
        DOM.show(modal);
        
        // Payment method selection
        const paymentMethods = DOM.$$('.payment-method');
        paymentMethods.forEach(method => {
            DOM.on(method, 'click', (e) => {
                paymentMethods.forEach(m => m.classList.remove('selected'));
                method.classList.add('selected');
                
                const paymentMethod = method.getAttribute('data-method');
                this.processPayment(investment, paymentMethod);
            });
        });

        // Modal close
        const closeBtn = modal.querySelector('.modal-close');
        if (closeBtn) {
            DOM.on(closeBtn, 'click', () => DOM.hide(modal));
        }
    }

    async processPayment(investment, paymentMethod) {
        try {
            const payment = await API.initiatePayment({
                investment_id: investment.id,
                amount: investment.amount,
                method: paymentMethod
            });

            if (payment.method === 'upi') {
                this.handleUPIPayment(payment);
            } else {
                this.handleGenericPayment(payment);
            }

            DOM.hide(DOM.$('#payment-modal'));
            
        } catch (error) {
            console.error('Payment failed:', error);
            Notify.error('Payment failed. Please try again.');
        }
    }

    handleUPIPayment(payment) {
        // In a real app, this would integrate with UPI SDK
        Notify.info(`Please complete UPI payment of ₹${payment.amount} to ${payment.vpa}`);
        
        // Simulate payment success after 3 seconds (for demo)
        setTimeout(() => {
            this.completeInvestment(payment.investment_id);
        }, 3000);
    }

    handleGenericPayment(payment) {
        // Redirect to payment gateway or show payment form
        window.open(payment.payment_url, '_blank');
    }

    async completeInvestment(investmentId) {
        try {
            // Verify payment
            await API.verifyPayment(investmentId);
            
            // Update local data
            await this.loadPortfolioData();
            
            // Show success message
            Notify.success('Investment completed successfully! 🎉');
            
            this.trackEvent('investment_completed', {
                investment_id: investmentId
            });

        } catch (error) {
            console.error('Investment verification failed:', error);
            Notify.error('Investment verification failed. Please check your portfolio.');
        }
    }

    // ===========================
    // DATA UPDATES & POLLING
    // ===========================

    startDataUpdates() {
        // Update prices every 30 seconds
        this.priceUpdateInterval = setInterval(() => {
            this.updatePrices();
        }, 30000);

        // Update streak status every 60 seconds
        setInterval(() => {
            this.updateStreakStatus();
        }, 60000);

        // Check for notifications
        setInterval(() => {
            this.checkNotifications();
        }, 300000); // 5 minutes
    }

    async updatePrices() {
        try {
            const prices = await API.getLivePrices();
            this.prices = prices;
            
            // Update price displays
            this.updatePriceDisplays();
            
        } catch (error) {
            console.error('Price update failed:', error);
        }
    }

    updatePriceDisplays() {
        const priceElements = DOM.$$('.price-display');
        priceElements.forEach(el => {
            const metal = el.getAttribute('data-metal');
            if (metal && this.prices[metal]) {
                const price = this.prices[metal];
                el.textContent = `₹${price.toFixed(2)}/g`;
            }
        });
    }

    async updateStreakStatus() {
        try {
            const streak = await API.getStreakStatus();
            this.streak = streak;
            
            // Update streak displays
            this.updateStreakDisplays();
            
        } catch (error) {
            console.error('Streak update failed:', error);
        }
    }

    updateStreakDisplays() {
        const streakEl = DOM.$('#current-streak');
        if (streakEl && this.streak) {
            streakEl.textContent = `${this.streak.current_streak} days`;
        }
    }

    async checkNotifications() {
        try {
            const notifications = await API.getNotifications();
            
            notifications.forEach(notification => {
                if (!notification.read) {
                    this.showNotification(notification);
                }
            });
            
        } catch (error) {
            console.error('Notification check failed:', error);
        }
    }

    showNotification(notification) {
        const options = {
            body: notification.message,
            icon: '/favicon.ico',
            badge: '/badge-icon.png'
        };
        
        Notify.browser(notification.title, options);
    }

    // ===========================
    // EVENT HANDLERS & LISTENERS
    // ===========================

    setupEventListeners() {
        // Investment modal
        const investmentModal = DOM.$('#investment-modal');
        const modalCloseBtns = investmentModal?.querySelectorAll('.modal-close, .btn-secondary');
        
        modalCloseBtns?.forEach(btn => {
            DOM.on(btn, 'click', () => DOM.hide(investmentModal));
        });

        // Payment modal
        const paymentModal = DOM.$('#payment-modal');
        const paymentCloseBtns = paymentModal?.querySelectorAll('.modal-close');
        
        paymentCloseBtns?.forEach(btn => {
            DOM.on(btn, 'click', () => DOM.hide(paymentModal));
        });

        // Window events
        DOM.on(window, 'beforeunload', () => {
            this.cleanup();
        });

        // Keyboard shortcuts
        DOM.on(document, 'keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + I = Invest
        if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
            e.preventDefault();
            this.navigateToPage('invest');
        }
        
        // Ctrl/Cmd + P = Portfolio
        if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
            e.preventDefault();
            this.navigateToPage('portfolio');
        }
        
        // Escape = Close modals
        if (e.key === 'Escape') {
            const modals = DOM.$$('.modal');
            modals.forEach(modal => {
                if (!modal.classList.contains('hidden')) {
                    DOM.hide(modal);
                }
            });
        }
    }

    // ===========================
    // ERROR HANDLING
    // ===========================

    handleAuthError() {
        Storage.remove('auth_token');
        Storage.remove('user_data');
        this.currentUser = null;
        this.showWelcomeModal();
    }

    showError(message) {
        Notify.error(message);
        console.error('Application Error:', message);
    }

    // ===========================
    // ANALYTICS & TRACKING
    // ===========================

    trackEvent(eventName, properties = {}) {
        // In a real app, this would send to analytics service
        console.log('📊 Event:', eventName, properties);
        
        // Store locally for debugging
        const events = Storage.get('app_events', []);
        events.push({
            name: eventName,
            properties: properties,
            timestamp: Date.now()
        });
        
        // Keep only last 100 events
        if (events.length > 100) {
            events.splice(0, events.length - 100);
        }
        
        Storage.set('app_events', events);
    }

    // ===========================
    // CLEANUP
    // ===========================

    cleanup() {
        if (this.priceUpdateInterval) {
            clearInterval(this.priceUpdateInterval);
        }
        
        // Remove event listeners
        // This would be more comprehensive in a real implementation
    }
}

// ===========================
// APPLICATION INITIALIZATION
// ===========================

let app;

// Wait for DOM to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

function initializeApp() {
    // Initialize the application
    app = new MicroInvestmentApp();
    
    // Make app globally available for debugging
    window.MicroInvestmentApp = MicroInvestmentApp;
    window.app = app;
}

// Service Worker registration for PWA
if ('serviceWorker' in navigator && CONFIG.PERFORMANCE.SERVICE_WORKER) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}