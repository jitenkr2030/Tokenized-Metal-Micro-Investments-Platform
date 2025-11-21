// ========================================
// UI COMPONENTS - TOKENIZED METALS PLATFORM
// ========================================

class UIComponents {
    static createPortfolioCard(metalData) {
        const { symbol, name, holdings, value, change, icon, color } = metalData;
        const changeClass = change >= 0 ? 'positive' : 'negative';
        const changeSymbol = change >= 0 ? '+' : '';
        
        return DOM.create('div', {
            className: 'portfolio-card fade-in',
            'data-metal': symbol
        }, [
            DOM.create('div', { className: 'portfolio-header' }, [
                DOM.create('div', { 
                    className: 'portfolio-icon',
                    style: `background: ${color}20`
                }, [icon]),
                DOM.create('div', { className: 'portfolio-info' }, [
                    DOM.create('h3', {}, [name]),
                    DOM.create('p', {}, [Format.metal(holdings, name)])
                ])
            ]),
            DOM.create('div', { className: 'portfolio-stats' }, [
                DOM.create('div', { className: 'portfolio-stat' }, [
                    DOM.create('div', { className: 'label' }, ['Current Value']),
                    DOM.create('div', { className: 'value' }, [Format.currency(value)])
                ]),
                DOM.create('div', { className: 'portfolio-stat' }, [
                    DOM.create('div', { className: 'label' }, ['24h Change']),
                    DOM.create('div', { className: `value ${changeClass}` }, [
                        `${changeSymbol}${change.toFixed(2)}%`
                    ])
                ])
            ])
        ]);
    }

    static createStatCard(data) {
        const { icon, title, value, change, type = 'neutral' } = data;
        
        return DOM.create('div', { className: 'stat-card fade-in' }, [
            DOM.create('div', { className: 'stat-icon' }, [icon]),
            DOM.create('div', { className: 'stat-content' }, [
                DOM.create('h3', {}, [title]),
                DOM.create('p', { className: 'stat-value' }, [value]),
                DOM.create('span', { 
                    className: `stat-change ${type}`
                }, [change])
            ])
        ]);
    }

    static createActivityItem(activity) {
        const { type, icon, title, description, amount, time, color } = activity;
        
        return DOM.create('div', { className: 'activity-item slide-up' }, [
            DOM.create('div', { 
                className: 'activity-icon',
                style: `background: ${color}20`
            }, [icon]),
            DOM.create('div', { className: 'activity-content' }, [
                DOM.create('h4', {}, [title]),
                DOM.create('p', {}, [description])
            ]),
            DOM.create('div', { className: 'activity-value' }, [
                amount ? DOM.create('div', { className: 'amount' }, [amount]) : null,
                DOM.create('div', { className: 'time' }, [Format.timeAgo(time)])
            ].filter(Boolean))
        ]);
    }

    static createStreakCounter(streakData) {
        const { current, longest, progress, nextMilestone } = streakData;
        const circumference = 2 * Math.PI * 50; // radius = 50
        const strokeDasharray = `${(progress / 100) * circumference} ${circumference}`;
        
        return DOM.create('div', { className: 'streak-counter' }, [
            DOM.create('div', { className: 'streak-circle' }, [
                DOM.create('div', { className: 'streak-content' }, [
                    DOM.create('div', { className: 'streak-flame' }, ['🔥']),
                    DOM.create('div', { className: 'streak-number' }, [`${current} days`]),
                    DOM.create('div', { className: 'streak-text' }, [
                        `${nextMilestone - current} to go`
                    ])
                ])
            ])
        ]);
    }

    static createAchievementBadge(achievement) {
        const { name, icon, unlocked } = achievement;
        const className = unlocked ? 'achievement-badge' : 'achievement-badge locked';
        
        return DOM.create('div', { 
            className: className,
            'data-achievement': name
        }, [
            DOM.create('div', { className: 'badge-icon' }, [icon]),
            DOM.create('span', {}, [name])
        ]);
    }

    static createChallengeCard(challenge) {
        const { id, name, description, target, duration, progress, reward, active } = challenge;
        const progressPercent = Math.min((progress / (target * duration)) * 100, 100);
        
        return DOM.create('div', { 
            className: `challenge-card ${active ? 'active' : ''} fade-in`
        }, [
            DOM.create('div', { className: 'challenge-header' }, [
                DOM.create('h3', {}, [name]),
                DOM.create('span', { className: 'challenge-reward' }, [`${reward}% bonus`])
            ]),
            DOM.create('p', { className: 'challenge-description' }, [description]),
            DOM.create('div', { className: 'challenge-progress' }, [
                DOM.create('div', { className: 'progress-bar' }, [
                    DOM.create('div', { 
                        className: 'progress-fill',
                        style: `width: ${progressPercent}%`
                    })
                ]),
                DOM.create('div', { className: 'progress-text' }, [
                    `${progress}/${target * duration} actions`
                ])
            ]),
            active ? DOM.create('button', {
                className: 'challenge-action',
                onclick: `app.leaveChallenge('${id}')`
            }, ['Leave Challenge']) : DOM.create('button', {
                className: 'challenge-action',
                onclick: `app.joinChallenge('${id}')`
            }, ['Join Challenge'])
        ]);
    }

    static createPriceAlert(alert) {
        const { metal, targetPrice, currentPrice, condition } = alert;
        const isTriggered = condition === 'below' ? currentPrice <= targetPrice : currentPrice >= targetPrice;
        
        return DOM.create('div', { 
            className: `price-alert ${isTriggered ? 'triggered' : ''}`
        }, [
            DOM.create('div', { className: 'alert-icon' }, ['🔔']),
            DOM.create('div', { className: 'alert-content' }, [
                DOM.create('h4', {}, [`${metal} Price Alert`]),
                DOM.create('p', {}, [
                    `Alert when ${metal.toLowerCase()} is ${condition} ₹${targetPrice}/g`
                ])
            ]),
            DOM.create('div', { className: 'alert-status' }, [
                DOM.create('span', { 
                    className: `alert-indicator ${isTriggered ? 'active' : ''}`
                })
            ]),
            DOM.create('button', {
                className: 'alert-remove',
                onclick: `app.removePriceAlert('${alert.id}')`
            }, ['×'])
        ]);
    }

    static createPaymentMethod(method) {
        const { id, name, icon, available, fees } = method;
        const className = available ? 'payment-method' : 'payment-method disabled';
        
        return DOM.create('div', {
            className: className,
            'data-method': id
        }, [
            DOM.create('div', { className: 'payment-icon' }, [icon]),
            DOM.create('span', {}, [name]),
            fees ? DOM.create('div', { className: 'payment-fee' }, [
                `${fees}% fee`
            ]) : null
        ].filter(Boolean));
    }

    static createNotificationBell(count = 0) {
        const bell = DOM.create('div', { className: 'notification-bell', id: 'notifications-btn' }, [
            DOM.create('span', {}, ['🔔'])
        ]);
        
        if (count > 0) {
            bell.appendChild(DOM.create('div', {
                className: 'notification-badge'
            }, [count.toString()]));
        }
        
        return bell;
    }

    static createMetalPriceWidget(prices) {
        return DOM.create('div', { className: 'metal-prices-widget' }, [
            DOM.create('h3', {}, ['Live Metal Prices']),
            ...Object.entries(prices).map(([metal, price]) => {
                const metalData = {
                    gold: { name: 'Gold', icon: '🥇', color: '#FFD700' },
                    silver: { name: 'Silver', icon: '🥈', color: '#C0C0C0' },
                    platinum: { name: 'Platinum', icon: '💎', color: '#E5E4E2' }
                };
                
                const data = metalData[metal];
                if (!data) return null;
                
                return DOM.create('div', { className: 'price-row' }, [
                    DOM.create('div', { className: 'metal-info' }, [
                        DOM.create('span', { className: 'metal-icon' }, [data.icon]),
                        DOM.create('span', { className: 'metal-name' }, [data.name])
                    ]),
                    DOM.create('div', { className: 'price-info' }, [
                        DOM.create('span', { className: 'current-price' }, [`₹${price.toFixed(2)}/g`]),
                        DOM.create('button', {
                            className: 'price-alert-btn',
                            onclick: `app.setPriceAlert('${metal}', ${price})`
                        }, ['🔔'])
                    ])
                ]);
            }).filter(Boolean)
        ]);
    }

    static createSuccessModal(data) {
        const { title, message, amount, metals, nextSteps } = data;
        
        return DOM.create('div', { className: 'modal-content success-modal' }, [
            DOM.create('div', { className: 'success-icon' }, ['🎉']),
            DOM.create('h3', {}, [title]),
            DOM.create('p', { className: 'success-message' }, [message]),
            amount ? DOM.create('div', { className: 'success-amount' }, [
                DOM.create('strong', {}, [`₹${amount} invested successfully!`])
            ]) : null,
            metals ? DOM.create('div', { className: 'success-metals' }, [
                DOM.create('h4', {}, ['Your Metal Allocation:']),
                ...metals.map(metal => DOM.create('div', { className: 'metal-allocation' }, [
                    DOM.create('span', { className: 'metal-icon' }, [metal.icon]),
                    DOM.create('span', { className: 'metal-name' }, [metal.name]),
                    DOM.create('span', { className: 'metal-amount' }, [
                        `₹${metal.amount} (${metal.grams}g)`
                    ])
                ]))
            ]) : null,
            nextSteps ? DOM.create('div', { className: 'success-next-steps' }, [
                DOM.create('h4', {}, ['What\'s Next?']),
                ...nextSteps.map(step => DOM.create('div', { className: 'next-step' }, [
                    DOM.create('span', { className: 'step-number' }, [`${nextSteps.indexOf(step) + 1}.`]),
                    DOM.create('span', {}, [step])
                ]))
            ]) : null,
            DOM.create('div', { className: 'success-actions' }, [
                DOM.create('button', {
                    className: 'btn-primary',
                    onclick: 'app.closeSuccessModal()'
                }, ['Continue'])
            ])
        ]);
    }

    static createErrorAlert(message, retryCallback = null) {
        return DOM.create('div', { className: 'error-alert' }, [
            DOM.create('div', { className: 'error-icon' }, ['⚠️']),
            DOM.create('div', { className: 'error-content' }, [
                DOM.create('p', {}, [message]),
                retryCallback ? DOM.create('button', {
                    className: 'retry-btn',
                    onclick: retryCallback
                }, ['Retry']) : null
            ].filter(Boolean))
        ]);
    }

    static createLoadingSkeleton(type = 'card') {
        const skeletonClass = `loading-skeleton ${type}`;
        
        switch (type) {
            case 'card':
                return DOM.create('div', { className: skeletonClass }, [
                    DOM.create('div', { className: 'skeleton-header' }),
                    DOM.create('div', { className: 'skeleton-content' }),
                    DOM.create('div', { className: 'skeleton-stats' })
                ]);
            
            case 'list':
                return DOM.create('div', { className: skeletonClass }, [
                    ...Array(3).fill().map(() => DOM.create('div', { className: 'skeleton-item' }, [
                        DOM.create('div', { className: 'skeleton-avatar' }),
                        DOM.create('div', { className: 'skeleton-text' }, [
                            DOM.create('div', { className: 'skeleton-line' }),
                            DOM.create('div', { className: 'skeleton-line short' })
                        ])
                    ]))
                ]);
            
            default:
                return DOM.create('div', { className: skeletonClass });
        }
    }

    static createTooltip(content, position = 'top') {
        return DOM.create('div', {
            className: `tooltip tooltip-${position}`,
            'data-tooltip': content
        });
    }

    static createProgressRing(data) {
        const { progress, size = 100, strokeWidth = 8, color = 'var(--primary-green)' } = data;
        const radius = (size - strokeWidth) / 2;
        const circumference = radius * 2 * Math.PI;
        const strokeDasharray = `${(progress / 100) * circumference} ${circumference}`;
        
        return DOM.create('div', { 
            className: 'progress-ring',
            style: `width: ${size}px; height: ${size}px`
        }, [
            DOM.create('svg', {
                width: size,
                height: size,
                className: 'progress-ring-svg'
            }, [
                DOM.create('circle', {
                    cx: size / 2,
                    cy: size / 2,
                    r: radius,
                    className: 'progress-ring-bg',
                    strokeWidth: strokeWidth
                }),
                DOM.create('circle', {
                    cx: size / 2,
                    cy: size / 2,
                    r: radius,
                    className: 'progress-ring-fill',
                    strokeWidth: strokeWidth,
                    style: `stroke-dasharray: ${strokeDasharray}; stroke: ${color}`
                })
            ]),
            DOM.create('div', { className: 'progress-ring-text' }, [
                `${Math.round(progress)}%`
            ])
        ]);
    }

    // ===========================
    // INTERACTIVE COMPONENTS
    // ===========================

    static initializeInteractiveComponents() {
        // Add ripple effect to buttons
        this.addRippleEffect();
        
        // Add hover effects to cards
        this.addCardHoverEffects();
        
        // Initialize tooltips
        this.initializeTooltips();
        
        // Add keyboard navigation
        this.addKeyboardNavigation();
    }

    static addRippleEffect() {
        const buttons = DOM.$$('.btn-primary, .btn-secondary, .btn-outline');
        
        buttons.forEach(button => {
            DOM.on(button, 'click', (e) => {
                const ripple = DOM.create('span', { className: 'ripple' });
                const rect = button.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.width = ripple.style.height = size + 'px';
                ripple.style.left = x + 'px';
                ripple.style.top = y + 'px';
                
                button.appendChild(ripple);
                
                setTimeout(() => ripple.remove(), 600);
            });
        });
    }

    static addCardHoverEffects() {
        const cards = DOM.$$('.stat-card, .portfolio-card, .activity-item');
        
        cards.forEach(card => {
            DOM.on(card, 'mouseenter', () => {
                card.style.transform = 'translateY(-4px)';
            });
            
            DOM.on(card, 'mouseleave', () => {
                card.style.transform = 'translateY(0)';
            });
        });
    }

    static initializeTooltips() {
        const tooltips = DOM.$$('.tooltip');
        
        tooltips.forEach(tooltip => {
            DOM.on(tooltip, 'mouseenter', () => {
                this.showTooltip(tooltip);
            });
            
            DOM.on(tooltip, 'mouseleave', () => {
                this.hideTooltip(tooltip);
            });
        });
    }

    static showTooltip(tooltip) {
        const content = tooltip.getAttribute('data-tooltip');
        const tooltipEl = DOM.create('div', { className: 'tooltip-popup' }, [content]);
        
        document.body.appendChild(tooltipEl);
        
        const rect = tooltip.getBoundingClientRect();
        tooltipEl.style.left = rect.left + rect.width / 2 - tooltipEl.offsetWidth / 2 + 'px';
        tooltipEl.style.top = rect.top - tooltipEl.offsetHeight - 8 + 'px';
        
        setTimeout(() => tooltipEl.classList.add('show'), 10);
    }

    static hideTooltip(tooltip) {
        const popup = document.querySelector('.tooltip-popup');
        if (popup) {
            popup.classList.remove('show');
            setTimeout(() => popup.remove(), 300);
        }
    }

    static addKeyboardNavigation() {
        const focusableElements = DOM.$$(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        
        focusableElements.forEach((element, index) => {
            DOM.on(element, 'keydown', (e) => {
                if (e.key === 'Tab') {
                    if (e.shiftKey) {
                        // Shift + Tab (previous)
                        if (index === 0) {
                            e.preventDefault();
                            focusableElements[focusableElements.length - 1].focus();
                        }
                    } else {
                        // Tab (next)
                        if (index === focusableElements.length - 1) {
                            e.preventDefault();
                            focusableElements[0].focus();
                        }
                    }
                }
            });
        });
    }

    // ===========================
    // ANIMATION HELPERS
    // ===========================

    static animateValue(element, start, end, duration = 1000, formatter = null) {
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const current = start + (end - start) * progress;
            element.textContent = formatter ? formatter(current) : current.toFixed(2);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        requestAnimationFrame(animate);
    }

    static staggerAnimation(elements, delay = 100) {
        elements.forEach((element, index) => {
            setTimeout(() => {
                element.classList.add('fade-in');
            }, index * delay);
        });
    }

    static createCounterAnimation(target, duration = 2000) {
        const startValue = 0;
        const endValue = parseFloat(target.textContent.replace(/[^\d.-]/g, ''));
        
        this.animateValue(target, startValue, endValue, duration, (value) => {
            return Format.currency(value);
        });
    }

    // ===========================
    // RESPONSIVE HELPERS
    // ===========================

    static adaptLayout() {
        const isMobile = Utils.isMobile();
        const isTablet = window.innerWidth >= 768 && window.innerWidth < 1024;
        
        if (isMobile) {
            this.enableMobileLayout();
        } else if (isTablet) {
            this.enableTabletLayout();
        } else {
            this.enableDesktopLayout();
        }
    }

    static enableMobileLayout() {
        // Hide non-essential elements
        const nonEssential = DOM.$$('.desktop-only');
        nonEssential.forEach(el => el.style.display = 'none');
        
        // Simplify navigation
        const navItems = DOM.$$('.nav-item');
        navItems.forEach(item => {
            const label = item.querySelector('.nav-label');
            if (label) {
                label.style.display = 'none';
            }
        });
    }

    static enableTabletLayout() {
        // Show more information
        const tooltips = DOM.$$('.tooltip');
        tooltips.forEach(tooltip => {
            tooltip.setAttribute('data-tooltip', '');
        });
    }

    static enableDesktopLayout() {
        // Show all elements
        const hidden = DOM.$$('.hidden-on-desktop');
        hidden.forEach(el => el.style.display = '');
        
        // Full navigation
        const navLabels = DOM.$$('.nav-label');
        navLabels.forEach(label => label.style.display = '');
    }
}

// Initialize components when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        UIComponents.initializeInteractiveComponents();
    });
} else {
    UIComponents.initializeInteractiveComponents();
}

// Make components globally available
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIComponents;
} else {
    window.UIComponents = UIComponents;
}