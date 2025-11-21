// ========================================
// CONFIGURATION - TOKENIZED METALS PLATFORM
// ========================================

const CONFIG = {
    // API Configuration
    API: {
        BASE_URL: 'http://localhost:3001/api', // BGT backend API
        TIMEOUT: 10000,
        RETRY_ATTEMPTS: 3,
        RETRY_DELAY: 1000
    },

    // Blockchain Configuration
    BLOCKCHAIN: {
        NETWORK: 'INDI_CHAIN_MAINNET',
        CHAIN_ID: 1337,
        RPC_URL: 'http://localhost:8545',
        EXPLORER_URL: 'https://explorer.indi-chain.com',
        
        // Token Contracts
        TOKENS: {
            BGT: {
                ADDRESS: '0x...', // BGT Contract Address
                DECIMALS: 18,
                SYMBOL: 'BGT',
                NAME: 'Bharat Gold Token'
            },
            BST: {
                ADDRESS: '0x...', // BST Contract Address  
                DECIMALS: 18,
                SYMBOL: 'BST',
                NAME: 'Bharat Silver Token'
            },
            BPT: {
                ADDRESS: '0x...', // BPT Contract Address
                DECIMALS: 18,
                SYMBOL: 'BPT',
                NAME: 'Bharat Platinum Token'
            }
        }
    },

    // Price Configuration
    PRICES: {
        GOLD_RATE: 6200, // ₹ per gram (24K)
        SILVER_RATE: 75, // ₹ per gram
        PLATINUM_RATE: 2800, // ₹ per gram
        CURRENCY: 'INR',
        UPDATE_INTERVAL: 30000, // 30 seconds
        FEED_SOURCES: [
            'https://api.metals.live/v1/spot/gold',
            'https://api.exchangerate-api.com/v4/latest/INR',
            'https://api.coindesk.com/v1/bpi/currentprice.json'
        ]
    },

    // Investment Configuration
    INVESTMENT: {
        MIN_AMOUNT: 1, // ₹1 minimum
        MAX_AMOUNT: 10000, // ₹10,000 maximum
        DEFAULT_AMOUNT: 5,
        QUICK_AMOUNTS: [1, 5, 10, 25, 50, 100],
        
        // Allocation Strategy for ₹1 investments
        ALLOCATION: {
            GOLD: 0.62,      // 62% - Primary metal
            SILVER: 0.35,    // 35% - Secondary metal  
            PLATINUM: 0.03   // 3% - Premium metal
        },
        
        // Transaction Fees
        FEES: {
            MICRO_TRANSACTION: 0.20, // ₹0.20 per transaction
            PERCENTAGE_FEE: 0.002,   // 0.2% of investment amount
            VAULT_STORAGE: 0.10,     // ₹0.10 per month
            FX_FEE: 0.015            // 1.5% for cross-border
        }
    },

    // Payment Methods by Region
    PAYMENT_METHODS: {
        INDIA: ['upi', 'card', 'netbanking', 'wallet'],
        PHILIPPINES: ['gcash', 'maya', 'card'],
        INDONESIA: ['gopay', 'dana', 'ovo', 'card'],
        AFRICA: ['mpesa', 'airtel_money', 'card'],
        GENERAL: ['crypto', 'bank_transfer']
    },

    // Gamification Configuration
    STREAKS: {
        MIN_INVESTMENT: 1, // ₹1 minimum for streak
        STREAK_MULTIPLIERS: {
            7: 1.01,    // 1% bonus
            14: 1.025,  // 2.5% bonus
            30: 1.05,   // 5% bonus
            60: 1.075,  // 7.5% bonus
            100: 1.10   // 10% bonus
        },
        
        ACHIEVEMENTS: {
            FIRST_INVESTMENT: { name: 'First Step', reward: 0.5 },
            WEEK_STREAK: { name: 'Week Warrior', reward: 1.0 },
            MONTH_STREAK: { name: 'Monthly Master', reward: 2.5 },
            HUNDRED_STREAK: { name: 'Century Club', reward: 5.0 },
            THOUSAND_INVESTED: { name: 'Thousand Club', reward: 10.0 }
        },
        
        CHALLENGES: [
            {
                id: 'daily_5',
                name: 'Daily ₹5',
                description: 'Invest ₹5 every day for 7 days',
                target: 5,
                duration: 7,
                reward: 1.0,
                multiplier: 1.02
            },
            {
                id: 'weekly_50',
                name: 'Weekly ₹50',
                description: 'Invest ₹50 every week for 4 weeks',
                target: 50,
                duration: 28,
                reward: 2.5,
                multiplier: 1.05
            },
            {
                id: 'micro_master',
                name: 'Micro Master',
                description: 'Make 100 micro-investments (₹1-₹5)',
                target: 1,
                duration: 30,
                min_amount: 1,
                max_amount: 5,
                count: 100,
                reward: 5.0,
                multiplier: 1.08
            }
        ]
    },

    // AI Configuration
    AI: {
        BEHAVIORAL_TRIGGERS: {
            LOW_BALANCE: 100, // ₹100 balance triggers tip
            MISSED_DAY: 24 * 60 * 60 * 1000, // 24 hours
            STREAK_NEAR: 3, // 3 days away from milestone
            OPPORTUNITY: 'price_drop' // Price drop opportunity
        },
        
        MESSAGES: {
            GREETING: {
                morning: 'Good morning! ☀️ Ready to start your gold journey?',
                afternoon: 'Good afternoon! 🌞 Afternoon gold boost?',
                evening: 'Good evening! 🌙 End your day with smart investing'
            },
            ENCOURAGEMENT: [
                'Every ₹1 is a step towards financial freedom! 💪',
                'Small investments today, big wealth tomorrow! 🚀',
                'Your streak is glowing! Keep the momentum! ✨',
                'Consistency beats perfection. You\'re doing great! 🎯',
                'Today\'s ₹1 investment could be worth ₹10 tomorrow! 💰'
            ],
            URGENCY: [
                'Gold prices are down! Perfect time to invest! 📉',
                'Limited time: Double streak multiplier active! ⏰',
                'Weekend challenge: Invest extra ₹10 today! 🎪',
                'Monthly target: 80% complete, push for 100%! 🎯'
            ]
        },
        
        NOTIFICATION_SCHEDULE: {
            MORNING: '09:00',
            AFTERNOON: '15:00', 
            EVENING: '21:00'
        }
    },

    // Analytics Configuration
    ANALYTICS: {
        EVENTS: {
            INVESTMENT_CREATED: 'investment.created',
            INVESTMENT_COMPLETED: 'investment.completed',
            STREAK_UPDATED: 'streak.updated',
            ACHIEVEMENT_UNLOCKED: 'achievement.unlocked',
            CHALLENGE_STARTED: 'challenge.started',
            CHALLENGE_COMPLETED: 'challenge.completed',
            PORTFOLIO_VIEWED: 'portfolio.viewed',
            PRICE_ALERT_SET: 'price.alert.set'
        },
        
        METRICS: [
            'total_invested',
            'total_earnings',
            'active_streak',
            'portfolio_value',
            'monthly_investment',
            'achievement_count',
            'challenge_completion_rate'
        ]
    },

    // Security Configuration
    SECURITY: {
        SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
        MAX_LOGIN_ATTEMPTS: 5,
        LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
        PASSWORD_MIN_LENGTH: 8,
        TWO_FACTOR_ENABLED: false,
        BIOMETRIC_ENABLED: true
    },

    // Regional Configuration
    REGIONS: {
        INDIA: {
            CODE: 'IN',
            CURRENCY: 'INR',
            LANGUAGE: 'hi', // Hindi
            PAYMENT_METHODS: ['upi', 'card', 'netbanking'],
            MOBILE_CODES: ['+91'],
            TIMEZONE: 'Asia/Kolkata'
        },
        PHILIPPINES: {
            CODE: 'PH',
            CURRENCY: 'PHP',
            LANGUAGE: 'en',
            PAYMENT_METHODS: ['gcash', 'maya', 'card'],
            MOBILE_CODES: ['+63'],
            TIMEZONE: 'Asia/Manila'
        },
        INDONESIA: {
            CODE: 'ID', 
            CURRENCY: 'IDR',
            LANGUAGE: 'id',
            PAYMENT_METHODS: ['gopay', 'dana', 'ovo', 'card'],
            MOBILE_CODES: ['+62'],
            TIMEZONE: 'Asia/Jakarta'
        },
        KENYA: {
            CODE: 'KE',
            CURRENCY: 'KES', 
            LANGUAGE: 'en',
            PAYMENT_METHODS: ['mpesa', 'airtel_money', 'card'],
            MOBILE_CODES: ['+254'],
            TIMEZONE: 'Africa/Nairobi'
        }
    },

    // Feature Flags
    FEATURES: {
        STREAKS: true,
        ACHIEVEMENTS: true,
        CHALLENGES: true,
        AI_TIPS: true,
        SOCIAL_SHARING: true,
        REFERRAL_PROGRAM: true,
        PRICE_ALERTS: true,
        PORTFOLIO_ANALYTICS: true,
        CROSS_BORDER: true,
        VAULT_INTEGRATION: true
    },

    // Performance Configuration
    PERFORMANCE: {
        CACHE_DURATION: 5 * 60 * 1000, // 5 minutes
        PRELOAD_IMAGES: true,
        LAZY_LOAD: true,
        SERVICE_WORKER: true,
        WEB_PUSH_NOTIFICATIONS: true
    },

    // Development Configuration
    DEBUG: {
        ENABLED: process.env.NODE_ENV === 'development',
        LOG_LEVEL: process.env.LOG_LEVEL || 'info',
        MOCK_DATA: false,
        SIMULATE_PAYMENTS: false
    }
};

// Environment-specific overrides
if (CONFIG.DEBUG.ENABLED) {
    console.log('🔧 Development mode enabled');
    
    // Mock data for development
    if (CONFIG.DEBUG.MOCK_DATA) {
        CONFIG.API.BASE_URL = 'http://localhost:3001/api/mock';
    }
}

// Utility functions for config
CONFIG.utils = {
    getCurrentPrice: (metal) => {
        switch (metal.toUpperCase()) {
            case 'GOLD': return CONFIG.PRICES.GOLD_RATE;
            case 'SILVER': return CONFIG.PRICES.SILVER_RATE;
            case 'PLATINUM': return CONFIG.PRICES.PLATINUM_RATE;
            default: return CONFIG.PRICES.GOLD_RATE;
        }
    },
    
    calculateAllocation: (amount) => {
        const allocation = {};
        Object.keys(CONFIG.INVESTMENT.ALLOCATION).forEach(metal => {
            allocation[metal] = amount * CONFIG.INVESTMENT.ALLOCATION[metal];
        });
        return allocation;
    },
    
    calculateFees: (amount, region = 'IN') => {
        const baseFee = CONFIG.INVESTMENT.FEES.MICRO_TRANSACTION;
        const percentageFee = amount * CONFIG.INVESTMENT.FEES.PERCENTAGE_FEE;
        
        let totalFees = baseFee + percentageFee;
        
        // Add FX fee for cross-border
        if (region !== 'IN') {
            totalFees += amount * CONFIG.INVESTMENT.FEES.FX_FEE;
        }
        
        return {
            base: baseFee,
            percentage: percentageFee,
            fx: region !== 'IN' ? amount * CONFIG.INVESTMENT.FEES.FX_FEE : 0,
            total: totalFees
        };
    },
    
    formatCurrency: (amount, currency = CONFIG.PRICES.CURRENCY) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: amount < 1 ? 4 : 2,
            maximumFractionDigits: amount < 1 ? 4 : 2
        }).format(amount);
    },
    
    formatMetalAmount: (grams, metal) => {
        const precision = grams < 0.1 ? 4 : 3;
        return `${grams.toFixed(precision)}g ${metal}`;
    },
    
    getStreakMultiplier: (streak) => {
        const multipliers = CONFIG.STREAKS.STREAK_MULTIPLIERS;
        let bestMultiplier = 1;
        
        Object.keys(multipliers).forEach(days => {
            if (streak >= parseInt(days)) {
                bestMultiplier = Math.max(bestMultiplier, multipliers[days]);
            }
        });
        
        return bestMultiplier;
    },
    
    getRandomMessage: (category) => {
        const messages = CONFIG.AI.MESSAGES[category];
        return messages[Math.floor(Math.random() * messages.length)];
    },
    
    isFeatureEnabled: (feature) => {
        return CONFIG.FEATURES[feature.toUpperCase()] || false;
    },
    
    getRegionConfig: (countryCode) => {
        return CONFIG.REGIONS[countryCode] || CONFIG.REGIONS.INDIA;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
} else {
    window.CONFIG = CONFIG;
}