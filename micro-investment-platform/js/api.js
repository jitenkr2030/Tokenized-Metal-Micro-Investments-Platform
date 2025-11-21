// ========================================
// API HANDLER - TOKENIZED METALS PLATFORM
// ========================================

class APIClient {
    constructor() {
        this.baseURL = CONFIG.API.BASE_URL;
        this.timeout = CONFIG.API.TIMEOUT;
        this.retryAttempts = CONFIG.API.RETRY_ATTEMPTS;
        this.retryDelay = CONFIG.API.RETRY_DELAY;
        
        // Request interceptor
        this.setupInterceptors();
    }

    setupInterceptors() {
        // Request interceptor
        this.request = (config) => {
            // Add auth token if available
            const token = localStorage.getItem('auth_token');
            if (token) {
                config.headers = {
                    ...config.headers,
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                };
            }
            return config;
        };

        // Response interceptor
        this.response = {
            success: (response) => response,
            error: async (error) => {
                if (error.response?.status === 401) {
                    // Handle unauthorized
                    this.handleUnauthorized();
                }
                return Promise.reject(error);
            }
        };
    }

    handleUnauthorized() {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        window.location.href = '/login';
    }

    async request(url, options = {}) {
        const config = {
            method: 'GET',
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        };

        return this.retryRequest(url, config, this.retryAttempts);
    }

    async retryRequest(url, config, attemptsLeft) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), this.timeout);
            
            const response = await fetch(`${this.baseURL}${url}`, {
                ...config,
                signal: controller.signal
            });
            
            clearTimeout(timeoutId);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            return data;
            
        } catch (error) {
            if (attemptsLeft > 1 && this.shouldRetry(error)) {
                console.log(`Retrying request (${this.retryAttempts - attemptsLeft + 1}/${this.retryAttempts})...`);
                await this.delay(this.retryDelay);
                return this.retryRequest(url, config, attemptsLeft - 1);
            }
            
            throw error;
        }
    }

    shouldRetry(error) {
        return error.name === 'AbortError' || 
               error.code === 'NETWORK_ERROR' ||
               error.message.includes('fetch');
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // ===========================
    // AUTHENTICATION METHODS
    // ===========================
    
    async login(credentials) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
    }

    async register(userData) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    async verifyOTP(phone, otp) {
        return this.request('/auth/verify-otp', {
            method: 'POST',
            body: JSON.stringify({ phone, otp })
        });
    }

    async refreshToken() {
        return this.request('/auth/refresh', {
            method: 'POST'
        });
    }

    // ===========================
    // USER PROFILE METHODS
    // ===========================
    
    async getProfile() {
        return this.request('/user/profile');
    }

    async updateProfile(data) {
        return this.request('/user/profile', {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    }

    async getKYCStatus() {
        return this.request('/user/kyc/status');
    }

    async submitKYC(data) {
        return this.request('/user/kyc/submit', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    // ===========================
    // PORTFOLIO METHODS
    // ===========================
    
    async getPortfolio() {
        return this.request('/portfolio');
    }

    async getPortfolioHistory(period = '30d') {
        return this.request(`/portfolio/history?period=${period}`);
    }

    async getHoldings() {
        return this.request('/portfolio/holdings');
    }

    async getMetalBalance(metal) {
        return this.request(`/portfolio/balance/${metal}`);
    }

    // ===========================
    // INVESTMENT METHODS
    // ===========================
    
    async createInvestment(investmentData) {
        return this.request('/investments', {
            method: 'POST',
            body: JSON.stringify(investmentData)
        });
    }

    async getInvestments(filters = {}) {
        const queryParams = new URLSearchParams(filters).toString();
        return this.request(`/investments?${queryParams}`);
    }

    async getInvestment(id) {
        return this.request(`/investments/${id}`);
    }

    async cancelInvestment(id) {
        return this.request(`/investments/${id}/cancel`, {
            method: 'PUT'
        });
    }

    // ===========================
    // PAYMENT METHODS
    // ===========================
    
    async initiatePayment(paymentData) {
        return this.request('/payments/initiate', {
            method: 'POST',
            body: JSON.stringify(paymentData)
        });
    }

    async verifyPayment(paymentId) {
        return this.request(`/payments/verify/${paymentId}`);
    }

    async getPaymentMethods(region = 'IN') {
        return this.request(`/payments/methods/${region}`);
    }

    async getUPICollectRequest(amount, reference) {
        return this.request('/payments/upi/collect', {
            method: 'POST',
            body: JSON.stringify({ amount, reference })
        });
    }

    // ===========================
    // BLOCKCHAIN METHODS
    // ===========================
    
    async getWalletAddress() {
        return this.request('/wallet/address');
    }

    async getTransactionHistory(limit = 50) {
        return this.request(`/wallet/transactions?limit=${limit}`);
    }

    async getTokenBalance(token) {
        return this.request(`/wallet/balance/${token}`);
    }

    async getNetworkStatus() {
        return this.request('/blockchain/status');
    }

    async getGasPrice() {
        return this.request('/blockchain/gas-price');
    }

    // ===========================
    // STREAKS & GAMIFICATION
    // ===========================
    
    async getStreakStatus() {
        return this.request('/streaks/status');
    }

    async getAchievements() {
        return this.request('/streaks/achievements');
    }

    async getChallenges() {
        return this.request('/streaks/challenges');
    }

    async startChallenge(challengeId) {
        return this.request(`/streaks/challenges/${challengeId}/start`, {
            method: 'POST'
        });
    }

    async updateStreak(investmentData) {
        return this.request('/streaks/update', {
            method: 'POST',
            body: JSON.stringify(investmentData)
        });
    }

    // ===========================
    // PRICE & MARKET DATA
    // ===========================
    
    async getLivePrices() {
        return this.request('/prices/live');
    }

    async getPriceHistory(metal, period = '24h') {
        return this.request(`/prices/history/${metal}?period=${period}`);
    }

    async setPriceAlert(alertData) {
        return this.request('/prices/alerts', {
            method: 'POST',
            body: JSON.stringify(alertData)
        });
    }

    async getPriceAlerts() {
        return this.request('/prices/alerts');
    }

    async deletePriceAlert(alertId) {
        return this.request(`/prices/alerts/${alertId}`, {
            method: 'DELETE'
        });
    }

    // ===========================
    // REDEMPTION METHODS
    // ===========================
    
    async initiateRedemption(redemptionData) {
        return this.request('/redemption/initiate', {
            method: 'POST',
            body: JSON.stringify(redemptionData)
        });
    }

    async getRedemptionHistory() {
        return this.request('/redemption/history');
    }

    async trackRedemption(redemptionId) {
        return this.request(`/redemption/track/${redemptionId}`);
    }

    async getVaultPartners() {
        return this.request('/vault/partners');
    }

    // ===========================
    // ANALYTICS & INSIGHTS
    // ===========================
    
    async getAnalytics(period = '30d') {
        return this.request(`/analytics?period=${period}`);
    }

    async getPerformanceMetrics() {
        return this.request('/analytics/performance');
    }

    async getInsights() {
        return this.request('/analytics/insights');
    }

    async getRecommendations() {
        return this.request('/analytics/recommendations');
    }

    // ===========================
    // NOTIFICATIONS
    // ===========================
    
    async getNotifications() {
        return this.request('/notifications');
    }

    async markNotificationRead(notificationId) {
        return this.request(`/notifications/${notificationId}/read`, {
            method: 'PUT'
        });
    }

    async updateNotificationSettings(settings) {
        return this.request('/notifications/settings', {
            method: 'PUT',
            body: JSON.stringify(settings)
        });
    }

    // ===========================
    // SUPPORT & HELP
    // ===========================
    
    async getFAQ() {
        return this.request('/support/faq');
    }

    async submitSupportTicket(ticketData) {
        return this.request('/support/tickets', {
            method: 'POST',
            body: JSON.stringify(ticketData)
        });
    }

    async getSupportTickets() {
        return this.request('/support/tickets');
    }

    // ===========================
    // CROSS-BORDER FEATURES
    // ===========================
    
    async getExchangeRates() {
        return this.request('/exchange/rates');
    }

    async convertCurrency(amount, from, to) {
        return this.request(`/exchange/convert?amount=${amount}&from=${from}&to=${to}`);
    }

    async getRegionalOffers(region) {
        return this.request(`/offers/regional/${region}`);
    }

    // ===========================
    // REFERRAL PROGRAM
    // ===========================
    
    async getReferralCode() {
        return this.request('/referral/code');
    }

    async getReferralStats() {
        return this.request('/referral/stats');
    }

    async getReferralHistory() {
        return this.request('/referral/history');
    }

    // ===========================
    // VAULT INTEGRATION
    // ===========================
    
    async getVaultBalance() {
        return this.request('/vault/balance');
    }

    async getVaultTransactions() {
        return this.request('/vault/transactions');
    }

    async transferToVault(transferData) {
        return this.request('/vault/transfer', {
            method: 'POST',
            body: JSON.stringify(transferData)
        });
    }

    async withdrawFromVault(withdrawalData) {
        return this.request('/vault/withdraw', {
            method: 'POST',
            body: JSON.stringify(withdrawalData)
        });
    }
}

// Create global API instance
const API = new APIClient();

// Mock data for development
if (CONFIG.DEBUG.ENABLED && CONFIG.DEBUG.MOCK_DATA) {
    const mockData = {
        portfolio: {
            total_value: 1250.75,
            total_invested: 1200.00,
            total_earnings: 50.75,
            gold_holdings: 0.192,
            silver_holdings: 1.245,
            platinum_holdings: 0.031,
            daily_change: 12.50,
            percentage_change: 1.01
        },
        streak: {
            current_streak: 7,
            longest_streak: 23,
            last_investment: new Date().toISOString(),
            streak_multiplier: 1.01,
            next_milestone: 14
        },
        prices: {
            gold: 6200,
            silver: 75.50,
            platinum: 2800.25,
            last_updated: new Date().toISOString()
        }
    };

    // Override API methods with mock responses
    Object.keys(mockData).forEach(key => {
        const originalMethod = API[key];
        if (originalMethod && typeof originalMethod === 'function') {
            API[key] = async () => {
                await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
                return mockData[key];
            };
        }
    });
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { API, APIClient };
} else {
    window.API = API;
    window.APIClient = APIClient;
}