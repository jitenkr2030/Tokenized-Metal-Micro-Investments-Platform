// ========================================
// PAYMENT PROCESSING - TOKENIZED METALS PLATFORM
// ========================================

class PaymentProcessor {
    constructor() {
        this.currentPayment = null;
        this.paymentMethods = new Map();
        this.supportedRegions = ['IN', 'PH', 'ID', 'KE', 'ZA', 'BD', 'PK'];
        this.initializePaymentMethods();
    }

    initializePaymentMethods() {
        // India Payment Methods
        this.paymentMethods.set('upi', {
            id: 'upi',
            name: 'UPI',
            icon: '📱',
            region: 'IN',
            fees: 0,
            processing_time: 'Instant',
            min_amount: 1,
            max_amount: 100000,
            provider: 'razorpay',
            features: ['instant', 'secure', '24x7']
        });

        this.paymentMethods.set('card', {
            id: 'card',
            name: 'Credit/Debit Card',
            icon: '💳',
            region: 'IN',
            fees: 1.9,
            processing_time: '2-5 minutes',
            min_amount: 10,
            max_amount: 500000,
            provider: 'razorpay',
            features: ['international', 'secure']
        });

        this.paymentMethods.set('netbanking', {
            id: 'netbanking',
            name: 'Net Banking',
            icon: '🏦',
            region: 'IN',
            fees: 5,
            processing_time: '5-15 minutes',
            min_amount: 10,
            max_amount: 200000,
            provider: 'razorpay',
            features: ['secure', 'major_banks']
        });

        // Philippines Payment Methods
        this.paymentMethods.set('gcash', {
            id: 'gcash',
            name: 'GCash',
            icon: '💚',
            region: 'PH',
            fees: 0,
            processing_time: 'Instant',
            min_amount: 5,
            max_amount: 100000,
            provider: 'paymaya',
            features: ['mobile_wallet', 'popular_ph']
        });

        this.paymentMethods.set('maya', {
            id: 'maya',
            name: 'Maya',
            icon: '💙',
            region: 'PH',
            fees: 0,
            processing_time: 'Instant',
            min_amount: 5,
            max_amount: 100000,
            provider: 'paymaya',
            features: ['mobile_wallet', 'secure']
        });

        // Indonesia Payment Methods
        this.paymentMethods.set('gopay', {
            id: 'gopay',
            name: 'GoPay',
            icon: '🟢',
            region: 'ID',
            fees: 0,
            processing_time: 'Instant',
            min_amount: 1000, // IDR
            max_amount: 10000000, // IDR
            provider: 'xendit',
            features: ['mobile_wallet', 'popular_id']
        });

        this.paymentMethods.set('dana', {
            id: 'dana',
            name: 'DANA',
            icon: '🔵',
            region: 'ID',
            fees: 0,
            processing_time: 'Instant',
            min_amount: 1000,
            max_amount: 10000000,
            provider: 'xendit',
            features: ['mobile_wallet', 'secure']
        });

        this.paymentMethods.set('ovo', {
            id: 'ovo',
            name: 'OVO',
            icon: '🟣',
            region: 'ID',
            fees: 0,
            processing_time: 'Instant',
            min_amount: 1000,
            max_amount: 10000000,
            provider: 'xendit',
            features: ['mobile_wallet', 'lippo_group']
        });

        // Africa Payment Methods
        this.paymentMethods.set('mpesa', {
            id: 'mpesa',
            name: 'M-Pesa',
            icon: '💛',
            region: 'KE',
            fees: 0,
            processing_time: 'Instant',
            min_amount: 10, // KES
            max_amount: 70000, // KES
            provider: 'flutterwave',
            features: ['mobile_money', 'safaricom', 'popular_ke']
        });

        this.paymentMethods.set('airtel_money', {
            id: 'airtel_money',
            name: 'Airtel Money',
            icon: '🔴',
            region: 'KE',
            fees: 0,
            processing_time: 'Instant',
            min_amount: 10,
            max_amount: 70000,
            provider: 'flutterwave',
            features: ['mobile_money', 'airtel', 'secure']
        });

        // General/International Methods
        this.paymentMethods.set('crypto', {
            id: 'crypto',
            name: 'Cryptocurrency',
            icon: '₿',
            region: 'global',
            fees: 0.5,
            processing_time: '10-30 minutes',
            min_amount: 100,
            max_amount: 1000000,
            provider: 'coinbase',
            features: ['decentralized', 'global', 'fast']
        });

        this.paymentMethods.set('bank_transfer', {
            id: 'bank_transfer',
            name: 'Bank Transfer',
            icon: '🏛️',
            region: 'global',
            fees: 0,
            processing_time: '1-3 business days',
            min_amount: 1000,
            max_amount: 10000000,
            provider: 'swift',
            features: ['international', 'secure', 'large_amounts']
        });
    }

    // ===========================
    // PAYMENT FLOW MANAGEMENT
    // ===========================

    async processPayment(paymentData) {
        try {
            const { amount, method, region, metadata = {} } = paymentData;
            
            // Validate payment method
            const paymentMethod = this.getPaymentMethod(method, region);
            if (!paymentMethod) {
                throw new Error(`Payment method ${method} not supported in ${region}`);
            }

            // Validate amount
            if (amount < paymentMethod.min_amount || amount > paymentMethod.max_amount) {
                throw new Error(`Amount must be between ${paymentMethod.min_amount} and ${paymentMethod.max_amount}`);
            }

            // Create payment record
            const payment = {
                id: Utils.id(),
                amount: amount,
                method: method,
                region: region,
                status: 'initiated',
                created_at: new Date().toISOString(),
                metadata: metadata,
                fees: this.calculateFees(amount, method),
                processing_time: paymentMethod.processing_time
            };

            this.currentPayment = payment;

            // Process based on method type
            let result;
            switch (method) {
                case 'upi':
                    result = await this.processUPIPayment(payment);
                    break;
                case 'gcash':
                case 'maya':
                    result = await this.processPHWalletPayment(payment);
                    break;
                case 'gopay':
                case 'dana':
                case 'ovo':
                    result = await this.processIDWalletPayment(payment);
                    break;
                case 'mpesa':
                case 'airtel_money':
                    result = await this.processKEWalletPayment(payment);
                    break;
                case 'crypto':
                    result = await this.processCryptoPayment(payment);
                    break;
                case 'card':
                case 'netbanking':
                    result = await this.processCardPayment(payment);
                    break;
                default:
                    result = await this.processGenericPayment(payment);
            }

            payment.status = 'processing';
            payment.provider_response = result;

            // Start payment monitoring
            this.startPaymentMonitoring(payment.id);

            return payment;

        } catch (error) {
            console.error('Payment processing failed:', error);
            throw error;
        }
    }

    // ===========================
    // REGIONAL PAYMENT PROCESSORS
    // ===========================

    async processUPIPayment(payment) {
        try {
            // In a real app, this would integrate with Razorpay UPI SDK
            const collectRequest = await API.getUPICollectRequest(
                payment.amount,
                `INV_${payment.id}`
            );

            return {
                method: 'upi_collect',
                vpa: collectRequest.vpa,
                transaction_id: collectRequest.transaction_id,
                qr_code: collectRequest.qr_code,
                status_url: collectRequest.status_url
            };

        } catch (error) {
            console.error('UPI payment failed:', error);
            throw new Error('UPI payment initialization failed');
        }
    }

    async processPHWalletPayment(payment) {
        try {
            const provider = payment.method === 'gcash' ? 'gcash' : 'maya';
            
            // In a real app, this would integrate with PayMaya SDK
            const paymentRequest = {
                amount: payment.amount,
                currency: 'PHP',
                description: `Gold Investment - ₹${payment.amount}`,
                metadata: {
                    investment_id: payment.metadata.investment_id
                }
            };

            return {
                method: provider,
                payment_url: `https://checkout.${provider}.com/pay`,
                callback_url: window.location.origin + '/payment/callback',
                status_tracking: true
            };

        } catch (error) {
            console.error('PH wallet payment failed:', error);
            throw new Error(`${payment.method} payment initialization failed`);
        }
    }

    async processIDWalletPayment(payment) {
        try {
            // In a real app, this would integrate with Xendit SDK
            const paymentRequest = {
                amount: this.convertCurrency(payment.amount, 'INR', 'IDR'),
                currency: 'IDR',
                payment_type: payment.method,
                description: `Investasi Emas - Rp ${this.convertCurrency(payment.amount, 'INR', 'IDR')}`,
                metadata: {
                    original_amount: payment.amount,
                    original_currency: 'INR',
                    investment_id: payment.metadata.investment_id
                }
            };

            return {
                method: payment.method,
                payment_url: 'https://checkout.xendit.co/web',
                callback_url: window.location.origin + '/payment/callback',
                expiration_time: new Date(Date.now() + 30 * 60 * 1000).toISOString() // 30 minutes
            };

        } catch (error) {
            console.error('ID wallet payment failed:', error);
            throw new Error(`${payment.method} payment initialization failed`);
        }
    }

    async processKEWalletPayment(payment) {
        try {
            // In a real app, this would integrate with Flutterwave SDK
            const paymentRequest = {
                tx_ref: `INV_${payment.id}`,
                amount: this.convertCurrency(payment.amount, 'INR', 'KES'),
                currency: 'KES',
                redirect_url: window.location.origin + '/payment/success',
                customer: {
                    email: payment.metadata.email,
                    phone_number: payment.metadata.phone,
                    name: payment.metadata.name
                },
                customizations: {
                    title: '₹1 Gold Investment',
                    description: 'Precious metals micro-investment platform'
                },
                payment_type: payment.method
            };

            return {
                method: payment.method,
                payment_url: 'https://checkout.flutterwave.com/v3/hosted/pay',
                authorization_url: paymentRequest.redirect_url
            };

        } catch (error) {
            console.error('KE wallet payment failed:', error);
            throw new Error(`${payment.method} payment initialization failed`);
        }
    }

    async processCryptoPayment(payment) {
        try {
            // In a real app, this would integrate with Coinbase Commerce
            const cryptoRequest = {
                amount: this.convertToCrypto(payment.amount, 'USD'),
                currency: 'USDC', // Using USDC for stability
                name: `Gold Investment - ₹${payment.amount}`,
                description: 'Precious metals tokenized investment',
                metadata: {
                    investment_id: payment.metadata.investment_id,
                    original_amount: payment.amount,
                    original_currency: 'INR'
                }
            };

            return {
                method: 'crypto',
                payment_url: 'https://commerce.coinbase.com/charges/',
                hosted_url: cryptoRequest.redirect_url,
                expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString() // 1 hour
            };

        } catch (error) {
            console.error('Crypto payment failed:', error);
            throw new Error('Cryptocurrency payment initialization failed');
        }
    }

    async processCardPayment(payment) {
        try {
            // In a real app, this would integrate with Razorpay/Stripe
            const cardRequest = {
                amount: payment.amount * 100, // Convert to paise
                currency: 'INR',
                receipt: `INV_${payment.id}`,
                description: 'Gold Investment',
                customer: {
                    email: payment.metadata.email,
                    contact: payment.metadata.phone
                },
                notes: {
                    investment_id: payment.metadata.investment_id,
                    region: payment.region
                }
            };

            return {
                method: 'card',
                order_id: cardRequest.receipt,
                key_id: 'rzp_test_key', // This would come from config
                payment_url: 'https://rzp.io/card-checkout'
            };

        } catch (error) {
            console.error('Card payment failed:', error);
            throw new Error('Card payment initialization failed');
        }
    }

    async processGenericPayment(payment) {
        // Fallback for other payment methods
        return {
            method: payment.method,
            status: 'pending',
            message: 'Payment method not fully implemented yet'
        };
    }

    // ===========================
    // PAYMENT MONITORING
    // ===========================

    startPaymentMonitoring(paymentId) {
        const checkPayment = async () => {
            try {
                const status = await API.verifyPayment(paymentId);
                
                if (status.status === 'completed') {
                    this.handlePaymentSuccess(paymentId, status);
                } else if (status.status === 'failed') {
                    this.handlePaymentFailure(paymentId, status);
                } else if (status.status === 'expired') {
                    this.handlePaymentExpiration(paymentId, status);
                } else {
                    // Continue monitoring for pending payments
                    setTimeout(() => checkPayment(), 10000); // Check every 10 seconds
                }
                
            } catch (error) {
                console.error('Payment verification failed:', error);
                // Continue monitoring despite errors
                setTimeout(() => checkPayment(), 30000); // Check every 30 seconds on error
            }
        };

        // Initial check after 5 seconds
        setTimeout(checkPayment, 5000);
        
        // Also check immediately
        checkPayment();
    }

    async handlePaymentSuccess(paymentId, status) {
        console.log(`✅ Payment successful: ${paymentId}`);
        
        // Update payment status
        if (this.currentPayment && this.currentPayment.id === paymentId) {
            this.currentPayment.status = 'completed';
            this.currentPayment.completed_at = new Date().toISOString();
        }
        
        // Notify user
        Notify.success('Payment completed successfully! 🎉');
        
        // Trigger investment completion
        const event = new CustomEvent('payment_completed', {
            detail: { paymentId, status }
        });
        window.dispatchEvent(event);
        
        this.trackPaymentEvent('payment_success', paymentId, status);
    }

    async handlePaymentFailure(paymentId, status) {
        console.log(`❌ Payment failed: ${paymentId}`);
        
        if (this.currentPayment && this.currentPayment.id === paymentId) {
            this.currentPayment.status = 'failed';
            this.currentPayment.failed_at = new Date().toISOString();
        }
        
        Notify.error('Payment failed. Please try again.');
        this.trackPaymentEvent('payment_failure', paymentId, status);
    }

    async handlePaymentExpiration(paymentId, status) {
        console.log(`⏰ Payment expired: ${paymentId}`);
        
        if (this.currentPayment && this.currentPayment.id === paymentId) {
            this.currentPayment.status = 'expired';
            this.currentPayment.expired_at = new Date().toISOString();
        }
        
        Notify.warning('Payment session expired. Please try again.');
        this.trackPaymentEvent('payment_expired', paymentId, status);
    }

    // ===========================
    // UTILITY METHODS
    // ===========================

    getPaymentMethod(methodId, region) {
        const method = this.paymentMethods.get(methodId);
        if (!method) return null;
        
        // Check if method is supported in region
        if (method.region !== 'global' && method.region !== region) {
            return null;
        }
        
        return method;
    }

    getAvailableMethods(region) {
        const methods = [];
        
        this.paymentMethods.forEach((method, id) => {
            if (method.region === 'global' || method.region === region) {
                methods.push(method);
            }
        });
        
        return methods;
    }

    calculateFees(amount, method) {
        const paymentMethod = Array.from(this.paymentMethods.values())
            .find(m => m.id === method);
        
        if (!paymentMethod || paymentMethod.fees === 0) return 0;
        
        return (amount * paymentMethod.fees) / 100;
    }

    convertCurrency(amount, fromCurrency, toCurrency) {
        // In a real app, this would use live exchange rates
        const rates = {
            'INR_TO_IDR': 190.5,  // 1 INR = 190.5 IDR
            'INR_TO_PHP': 0.63,   // 1 INR = 0.63 PHP
            'INR_TO_KES': 1.83,   // 1 INR = 1.83 KES
            'INR_TO_USD': 0.012   // 1 INR = 0.012 USD
        };
        
        const rateKey = `${fromCurrency}_TO_${toCurrency}`;
        return amount * (rates[rateKey] || 1);
    }

    convertToCrypto(amount, cryptoCurrency) {
        // Simplified crypto conversion
        const usdAmount = this.convertCurrency(amount, 'INR', 'USD');
        
        const cryptoRates = {
            'USDC': 1.0,  // 1 USDC = 1 USD
            'BTC': 1/50000, // 1 BTC = $50,000 (example rate)
            'ETH': 1/3000   // 1 ETH = $3,000 (example rate)
        };
        
        return usdAmount * (cryptoRates[cryptoCurrency] || 1);
    }

    // ===========================
    // CROSS-BORDER FEATURES
    // ===========================

    async getExchangeRates() {
        try {
            const rates = await API.getExchangeRates();
            return rates;
        } catch (error) {
            console.error('Failed to fetch exchange rates:', error);
            return this.getCachedExchangeRates();
        }
    }

    getCachedExchangeRates() {
        return Storage.get('exchange_rates', {
            'INR_IDR': 190.5,
            'INR_PHP': 0.63,
            'INR_KES': 1.83,
            'INR_USD': 0.012,
            'last_updated': Date.now()
        });
    }

    getSupportedRegions() {
        return this.supportedRegions;
    }

    detectUserRegion() {
        // In a real app, this would use geolocation APIs
        const stored = Storage.get('user_region');
        if (stored) return stored;
        
        // Default to India for demo
        return 'IN';
    }

    // ===========================
    // ANALYTICS & TRACKING
    // ===========================

    trackPaymentEvent(eventName, paymentId, details) {
        console.log(`💳 Payment Event: ${eventName}`, { paymentId, details });
        
        // In a real app, this would send to analytics service
        const events = Storage.get('payment_events', []);
        events.push({
            name: eventName,
            payment_id: paymentId,
            details: details,
            timestamp: Date.now()
        });
        
        if (events.length > 100) {
            events.splice(0, events.length - 100);
        }
        
        Storage.set('payment_events', events);
    }

    getPaymentAnalytics() {
        const events = Storage.get('payment_events', []);
        const successful = events.filter(e => e.name === 'payment_success');
        const failed = events.filter(e => e.name === 'payment_failure');
        
        return {
            total_attempts: events.length,
            successful_payments: successful.length,
            failed_payments: failed.length,
            success_rate: events.length > 0 ? (successful.length / events.length * 100) : 0,
            total_volume: successful.reduce((sum, event) => sum + (event.details.amount || 0), 0),
            popular_methods: this.getPopularPaymentMethods(events)
        };
    }

    getPopularPaymentMethods(events) {
        const methods = {};
        
        events.forEach(event => {
            if (event.details.method) {
                methods[event.details.method] = (methods[event.details.method] || 0) + 1;
            }
        });
        
        return Object.entries(methods)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5);
    }

    // ===========================
    // ERROR HANDLING
    // ===========================

    handlePaymentError(error, payment) {
        console.error('Payment error:', error);
        
        // Log error for analytics
        this.trackPaymentEvent('payment_error', payment?.id, {
            error_message: error.message,
            payment_method: payment?.method,
            amount: payment?.amount
        });
        
        // Show user-friendly error message
        let userMessage = 'Payment failed. Please try again.';
        
        if (error.message.includes('network')) {
            userMessage = 'Network error. Please check your connection and try again.';
        } else if (error.message.includes('insufficient')) {
            userMessage = 'Insufficient balance. Please add funds and try again.';
        } else if (error.message.includes('expired')) {
            userMessage = 'Payment session expired. Please try again.';
        }
        
        Notify.error(userMessage);
    }
}

// ===========================
// PAYMENT UI COMPONENTS
// ===========================

class PaymentUI {
    static renderPaymentMethods(methods, selectedRegion) {
        const container = DOM.create('div', { className: 'payment-methods-grid' });
        
        methods.forEach(method => {
            const methodCard = DOM.create('div', {
                className: 'payment-method-card',
                'data-method': method.id
            }, [
                DOM.create('div', { className: 'method-icon' }, [method.icon]),
                DOM.create('div', { className: 'method-info' }, [
                    DOM.create('h3', {}, [method.name]),
                    DOM.create('p', { className: 'method-fees' }, [
                        method.fees > 0 ? `${method.fees}% fee` : 'No fees'
                    ]),
                    DOM.create('span', { className: 'method-time' }, [method.processing_time])
                ]),
                DOM.create('div', { className: 'method-features' }, [
                    ...method.features.map(feature => DOM.create('span', {
                        className: 'feature-tag'
                    }, [feature]))
                ])
            ]);
            
            DOM.on(methodCard, 'click', () => {
                this.selectPaymentMethod(method);
            });
            
            container.appendChild(methodCard);
        });
        
        return container;
    }

    static selectPaymentMethod(method) {
        // Deselect other methods
        const methodCards = DOM.$$('.payment-method-card');
        methodCards.forEach(card => card.classList.remove('selected'));
        
        // Select current method
        const selectedCard = DOM.$(`.payment-method-card[data-method="${method.id}"]`);
        if (selectedCard) {
            selectedCard.classList.add('selected');
        }
        
        // Emit selection event
        const event = new CustomEvent('payment_method_selected', {
            detail: method
        });
        window.dispatchEvent(event);
    }

    static renderPaymentProgress(payment) {
        return DOM.create('div', { className: 'payment-progress' }, [
            DOM.create('div', { className: 'progress-header' }, [
                DOM.create('h3', {}, ['Processing Payment']),
                DOM.create('span', { className: 'payment-id' }, [`ID: ${payment.id}`])
            ]),
            DOM.create('div', { className: 'progress-steps' }, [
                this.createProgressStep('initiated', 'Payment Initiated', '✅'),
                this.createProgressStep('processing', 'Processing', '⏳', payment.status !== 'initiated'),
                this.createProgressStep('completed', 'Completed', '✅', payment.status === 'completed')
            ]),
            DOM.create('div', { className: 'payment-details' }, [
                DOM.create('div', { className: 'detail-row' }, [
                    DOM.create('span', {}, ['Amount:']),
                    DOM.create('strong', {}, [Format.currency(payment.amount)])
                ]),
                DOM.create('div', { className: 'detail-row' }, [
                    DOM.create('span', {}, ['Method:']),
                    DOM.create('strong', {}, [payment.method])
                ]),
                DOM.create('div', { className: 'detail-row' }, [
                    DOM.create('span', {}, ['Fees:']),
                    DOM.create('strong', {}, [Format.currency(payment.fees)])
                ])
            ])
        ]);
    }

    static createProgressStep(step, label, icon, completed = false) {
        return DOM.create('div', {
            className: `progress-step ${completed ? 'completed' : ''}`
        }, [
            DOM.create('div', { className: 'step-icon' }, [icon]),
            DOM.create('span', { className: 'step-label' }, [label])
        ]);
    }
}

// ===========================
// GLOBAL PAYMENT PROCESSOR
// ===========================

let paymentProcessor;

// Initialize payment processor when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        paymentProcessor = new PaymentProcessor();
        window.paymentProcessor = paymentProcessor;
    });
} else {
    paymentProcessor = new PaymentProcessor();
    window.paymentProcessor = paymentProcessor;
}