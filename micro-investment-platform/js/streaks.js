// ========================================
// STREAKS & GAMIFICATION - TOKENIZED METALS PLATFORM
// ========================================

class StreakManager {
    constructor() {
        this.currentStreak = 0;
        this.longestStreak = 0;
        this.lastInvestmentDate = null;
        this.achievements = [];
        this.activeChallenges = [];
        this.streakMultiplier = 1.0;
        
        this.init();
    }

    async init() {
        try {
            await this.loadStreakData();
            this.setupEventListeners();
            this.updateStreakDisplay();
            
            console.log('🔥 Streak system initialized');
        } catch (error) {
            console.error('Failed to initialize streak system:', error);
        }
    }

    async loadStreakData() {
        try {
            const streakData = await API.getStreakStatus();
            const achievements = await API.getAchievements();
            const challenges = await API.getChallenges();
            
            this.currentStreak = streakData.current_streak || 0;
            this.longestStreak = streakData.longest_streak || 0;
            this.lastInvestmentDate = streakData.last_investment_date ? new Date(streakData.last_investment_date) : null;
            this.achievements = achievements || [];
            this.activeChallenges = challenges.filter(c => c.active) || [];
            
            this.calculateStreakMultiplier();
            
        } catch (error) {
            console.error('Failed to load streak data:', error);
            // Load from localStorage as fallback
            this.loadFromStorage();
        }
    }

    loadFromStorage() {
        const stored = Storage.get('streak_data', {});
        this.currentStreak = stored.currentStreak || 0;
        this.longestStreak = stored.longestStreak || 0;
        this.lastInvestmentDate = stored.lastInvestmentDate ? new Date(stored.lastInvestmentDate) : null;
        this.achievements = stored.achievements || [];
        this.activeChallenges = stored.activeChallenges || [];
    }

    saveToStorage() {
        const data = {
            currentStreak: this.currentStreak,
            longestStreak: this.longestStreak,
            lastInvestmentDate: this.lastInvestmentDate,
            achievements: this.achievements,
            activeChallenges: this.activeChallenges,
            lastSaved: Date.now()
        };
        
        Storage.set('streak_data', data);
    }

    setupEventListeners() {
        // Listen for investment events
        DOM.on(window, 'investment_completed', (event) => {
            this.handleInvestmentCompleted(event.detail);
        });

        // Check for streak expiration every hour
        setInterval(() => {
            this.checkStreakExpiration();
        }, 3600000);
    }

    async handleInvestmentCompleted(investmentData) {
        try {
            const today = new Date();
            const isConsecutive = this.isConsecutiveDay(today, this.lastInvestmentDate);
            
            if (isConsecutive) {
                this.currentStreak += 1;
            } else {
                // Reset streak if not consecutive
                this.currentStreak = 1;
            }
            
            this.lastInvestmentDate = today;
            
            if (this.currentStreak > this.longestStreak) {
                this.longestStreak = this.currentStreak;
            }
            
            // Calculate new multiplier
            this.calculateStreakMultiplier();
            
            // Check for new achievements
            await this.checkAchievements();
            
            // Update challenge progress
            this.updateChallengeProgress(investmentData);
            
            // Save data
            this.saveToStorage();
            await API.updateStreak({
                current_streak: this.currentStreak,
                longest_streak: this.longestStreak,
                last_investment_date: this.lastInvestmentDate.toISOString(),
                streak_multiplier: this.streakMultiplier
            });
            
            // Show streak update notification
            this.showStreakNotification();
            
            console.log(`🔥 Streak updated: ${this.currentStreak} days`);
            
        } catch (error) {
            console.error('Failed to update streak:', error);
        }
    }

    isConsecutiveDay(current, previous) {
        if (!previous) return true;
        
        const currentDate = new Date(current.getFullYear(), current.getMonth(), current.getDate());
        const previousDate = new Date(previous.getFullYear(), previous.getMonth(), previous.getDate());
        
        const diffTime = currentDate - previousDate;
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        
        return diffDays === 1; // Exactly 1 day difference
    }

    calculateStreakMultiplier() {
        const multipliers = CONFIG.STREAKS.STREAK_MULTIPLIERS;
        this.streakMultiplier = 1.0; // Base multiplier
        
        Object.keys(multipliers).forEach(days => {
            if (this.currentStreak >= parseInt(days)) {
                this.streakMultiplier = Math.max(this.streakMultiplier, multipliers[days]);
            }
        });
    }

    async checkAchievements() {
        const newAchievements = [];
        
        // First Investment Achievement
        if (this.currentStreak === 1 && !this.hasAchievement('FIRST_INVESTMENT')) {
            newAchievements.push('FIRST_INVESTMENT');
        }
        
        // Week Streak Achievement
        if (this.currentStreak === 7 && !this.hasAchievement('WEEK_STREAK')) {
            newAchievements.push('WEEK_STREAK');
        }
        
        // Month Streak Achievement
        if (this.currentStreak === 30 && !this.hasAchievement('MONTH_STREAK')) {
            newAchievements.push('MONTH_STREAK');
        }
        
        // Hundred Streak Achievement
        if (this.currentStreak === 100 && !this.hasAchievement('HUNDRED_STREAK')) {
            newAchievements.push('HUNDRED_STREAK');
        }
        
        // Thousand Invested Achievement (would need portfolio check)
        if (this.getTotalInvested() >= 1000 && !this.hasAchievement('THOUSAND_INVESTED')) {
            newAchievements.push('THOUSAND_INVESTED');
        }
        
        // Process new achievements
        for (const achievementId of newAchievements) {
            await this.unlockAchievement(achievementId);
        }
    }

    hasAchievement(achievementId) {
        return this.achievements.some(a => a.id === achievementId);
    }

    async unlockAchievement(achievementId) {
        const achievementConfig = CONFIG.STREAKS.ACHIEVEMENTS[achievementId];
        if (!achievementConfig) return;
        
        const achievement = {
            id: achievementId,
            name: achievementConfig.name,
            reward: achievementConfig.reward,
            unlockedAt: new Date().toISOString()
        };
        
        this.achievements.push(achievement);
        
        // Show achievement notification
        this.showAchievementNotification(achievement);
        
        // Apply reward (bonus percentage to future investments)
        Notify.success(`🏆 Achievement Unlocked: ${achievement.name} (+${achievement.reward}% bonus)`);
        
        this.trackEvent('achievement_unlocked', {
            achievement_id: achievementId,
            achievement_name: achievement.name,
            reward: achievement.reward
        });
    }

    updateChallengeProgress(investmentData) {
        this.activeChallenges.forEach(challenge => {
            challenge.current_progress = (challenge.current_progress || 0) + 1;
            
            // Check if challenge is completed
            if (challenge.current_progress >= challenge.target * challenge.duration) {
                this.completeChallenge(challenge);
            }
        });
    }

    async completeChallenge(challenge) {
        // Apply challenge rewards
        const multiplier = challenge.multiplier || 1.0;
        
        Notify.success(`🎯 Challenge Completed: ${challenge.name} (+${((multiplier - 1) * 100).toFixed(1)}% bonus)`);
        
        // Remove from active challenges
        this.activeChallenges = this.activeChallenges.filter(c => c.id !== challenge.id);
        
        this.trackEvent('challenge_completed', {
            challenge_id: challenge.id,
            challenge_name: challenge.name,
            reward_multiplier: multiplier
        });
    }

    checkStreakExpiration() {
        if (!this.lastInvestmentDate) return;
        
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        
        // If more than 1 day has passed since last investment, reset streak
        if (this.lastInvestmentDate < yesterday) {
            const expiredStreak = this.currentStreak;
            this.currentStreak = 0;
            
            this.saveToStorage();
            this.updateStreakDisplay();
            
            Notify.warning(`😔 Streak expired after ${expiredStreak} days. Start a new one!`);
            
            this.trackEvent('streak_expired', {
                expired_streak: expiredStreak,
                longest_streak: this.longestStreak
            });
        }
    }

    showStreakNotification() {
        const isNewRecord = this.currentStreak === this.longestStreak;
        const message = isNewRecord 
            ? `🔥 New record! ${this.currentStreak} day streak!`
            : `🔥 ${this.currentStreak} day streak! Keep it going!`;
        
        const icon = this.getStreakIcon(this.currentStreak);
        Notify.success(`${icon} ${message}`);
        
        if (this.streakMultiplier > 1.0) {
            Notify.info(`💎 Streak bonus: ${((this.streakMultiplier - 1) * 100).toFixed(1)}% extra on investments!`);
        }
    }

    showAchievementNotification(achievement) {
        const celebration = this.createCelebrationAnimation();
        document.body.appendChild(celebration);
        
        setTimeout(() => celebration.remove(), 3000);
        
        // Browser notification
        Notify.browser('Achievement Unlocked!', {
            body: `${achievement.name} - You've earned ${achievement.reward}% bonus!`,
            icon: '/achievement-icon.png',
            badge: '/badge-icon.png'
        });
    }

    createCelebrationAnimation() {
        const container = DOM.create('div', { className: 'celebration-container' });
        
        // Create confetti effect
        for (let i = 0; i < 50; i++) {
            const confetti = DOM.create('div', { className: 'confetti' });
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.animationDelay = Math.random() * 2 + 's';
            confetti.style.backgroundColor = this.getRandomColor();
            container.appendChild(confetti);
        }
        
        // Achievement message
        const message = DOM.create('div', { className: 'achievement-message' }, [
            DOM.create('h2', {}, ['🎉 Achievement Unlocked! 🎉'])
        ]);
        container.appendChild(message);
        
        return container;
    }

    getRandomColor() {
        const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    getStreakIcon(streak) {
        if (streak >= 100) return '💎';
        if (streak >= 30) return '🏆';
        if (streak >= 14) return '🥇';
        if (streak >= 7) return '🥈';
        if (streak >= 3) return '🥉';
        return '🔥';
    }

    getTotalInvested() {
        // This would be calculated from portfolio data
        // For now, return a mock value
        return 500; // ₹500
    }

    // ===========================
    // PUBLIC API METHODS
    // ===========================

    getCurrentStreak() {
        return this.currentStreak;
    }

    getLongestStreak() {
        return this.longestStreak;
    }

    getStreakMultiplier() {
        return this.streakMultiplier;
    }

    getNextMilestone() {
        const milestones = [3, 7, 14, 30, 60, 100];
        return milestones.find(milestone => this.currentStreak < milestone) || null;
    }

    getProgressToNextMilestone() {
        const nextMilestone = this.getNextMilestone();
        if (!nextMilestone) return 100;
        
        return ((this.currentStreak % nextMilestone) / nextMilestone) * 100;
    }

    getAchievements() {
        return this.achievements;
    }

    getActiveChallenges() {
        return this.activeChallenges;
    }

    async startChallenge(challengeId) {
        try {
            const challenge = CONFIG.STREAKS.CHALLENGES.find(c => c.id === challengeId);
            if (!challenge) {
                throw new Error('Challenge not found');
            }
            
            if (this.activeChallenges.some(c => c.id === challengeId)) {
                throw new Error('Challenge already active');
            }
            
            // Add to active challenges
            this.activeChallenges.push({
                ...challenge,
                current_progress: 0,
                started_at: new Date().toISOString(),
                active: true
            });
            
            // Save to backend
            await API.startChallenge(challengeId);
            
            Notify.success(`🎯 Challenge started: ${challenge.name}`);
            
            this.trackEvent('challenge_started', {
                challenge_id: challengeId,
                challenge_name: challenge.name
            });
            
        } catch (error) {
            console.error('Failed to start challenge:', error);
            Notify.error('Failed to start challenge');
        }
    }

    leaveChallenge(challengeId) {
        this.activeChallenges = this.activeChallenges.filter(c => c.id !== challengeId);
        
        Notify.info('Challenge left');
        
        this.trackEvent('challenge_left', { challenge_id: challengeId });
    }

    updateStreakDisplay() {
        const streakElements = {
            current: DOM.$('#current-streak'),
            longest: DOM.$('#longest-streak'),
            progress: DOM.$('#streak-progress'),
            multiplier: DOM.$('#streak-multiplier')
        };
        
        if (streakElements.current) {
            streakElements.current.textContent = `${this.currentStreak} days`;
        }
        
        if (streakElements.longest) {
            streakElements.longest.textContent = `${this.longestStreak} days`;
        }
        
        if (streakElements.progress) {
            const progress = this.getProgressToNextMilestone();
            const progressBar = streakElements.progress.querySelector('.progress-fill');
            if (progressBar) {
                progressBar.style.width = `${progress}%`;
            }
        }
        
        if (streakElements.multiplier && this.streakMultiplier > 1.0) {
            streakElements.multiplier.textContent = `+${((this.streakMultiplier - 1) * 100).toFixed(1)}%`;
            streakElements.multiplier.style.display = '';
        }
    }

    // ===========================
    // ANALYTICS & TRACKING
    // ===========================

    trackEvent(eventName, properties = {}) {
        console.log(`📊 Streak Event: ${eventName}`, properties);
        
        // In a real app, this would send to analytics service
        const events = Storage.get('streak_events', []);
        events.push({
            name: eventName,
            properties: properties,
            timestamp: Date.now()
        });
        
        if (events.length > 50) {
            events.splice(0, events.length - 50);
        }
        
        Storage.set('streak_events', events);
    }

    // ===========================
    // STREAK INSIGHTS
    // ===========================

    getStreakInsights() {
        return {
            current_streak: this.currentStreak,
            longest_streak: this.longestStreak,
            streak_multiplier: this.streakMultiplier,
            next_milestone: this.getNextMilestone(),
            progress_to_milestone: this.getProgressToNextMilestone(),
            achievements_unlocked: this.achievements.length,
            active_challenges: this.activeChallenges.length,
            total_bonus_earned: this.calculateTotalBonusEarned()
        };
    }

    calculateTotalBonusEarned() {
        return this.achievements.reduce((total, achievement) => {
            return total + (achievement.reward || 0);
        }, 0);
    }

    // ===========================
    // EXPORT & IMPORT
    // ===========================

    exportStreakData() {
        const data = {
            currentStreak: this.currentStreak,
            longestStreak: this.longestStreak,
            lastInvestmentDate: this.lastInvestmentDate,
            achievements: this.achievements,
            activeChallenges: this.activeChallenges,
            streakMultiplier: this.streakMultiplier,
            exportedAt: new Date().toISOString()
        };
        
        return JSON.stringify(data, null, 2);
    }

    importStreakData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            this.currentStreak = data.currentStreak || 0;
            this.longestStreak = data.longestStreak || 0;
            this.lastInvestmentDate = data.lastInvestmentDate ? new Date(data.lastInvestmentDate) : null;
            this.achievements = data.achievements || [];
            this.activeChallenges = data.activeChallenges || [];
            this.streakMultiplier = data.streakMultiplier || 1.0;
            
            this.updateStreakDisplay();
            this.saveToStorage();
            
            Notify.success('Streak data imported successfully!');
            
        } catch (error) {
            console.error('Failed to import streak data:', error);
            Notify.error('Invalid streak data format');
        }
    }
}

// ===========================
// STREAK UI COMPONENTS
// ===========================

class StreakUI {
    static renderStreakCard(streakData) {
        const { current_streak, longest_streak, next_milestone, progress } = streakData;
        const progressPercent = Math.min(progress, 100);
        
        return DOM.create('div', { className: 'streak-card' }, [
            DOM.create('div', { className: 'streak-header' }, [
                DOM.create('h3', {}, ['Investment Streak']),
                DOM.create('div', { className: 'streak-icon' }, ['🔥'])
            ]),
            DOM.create('div', { className: 'streak-stats' }, [
                DOM.create('div', { className: 'current-streak' }, [
                    DOM.create('span', { className: 'streak-number' }, [current_streak.toString()]),
                    DOM.create('span', { className: 'streak-label' }, ['days'])
                ]),
                DOM.create('div', { className: 'streak-details' }, [
                    DOM.create('span', {}, [`Personal best: ${longest_streak} days`]),
                    next_milestone ? DOM.create('span', {}, [`${next_milestone - current_streak} to next milestone`]) : null
                ].filter(Boolean))
            ]),
            DOM.create('div', { className: 'streak-progress' }, [
                DOM.create('div', { className: 'progress-bar' }, [
                    DOM.create('div', { 
                        className: 'progress-fill',
                        style: `width: ${progressPercent}%`
                    })
                ])
            ])
        ]);
    }

    static renderAchievementsList(achievements) {
        const container = DOM.create('div', { className: 'achievements-list' });
        
        if (achievements.length === 0) {
            container.appendChild(DOM.create('div', { className: 'no-achievements' }, [
                'No achievements yet. Start investing to unlock them!'
            ]));
            return container;
        }
        
        achievements.forEach(achievement => {
            const achievementCard = DOM.create('div', { className: 'achievement-card' }, [
                DOM.create('div', { className: 'achievement-icon' }, ['🏆']),
                DOM.create('div', { className: 'achievement-info' }, [
                    DOM.create('h4', {}, [achievement.name]),
                    DOM.create('p', {}, [`+${achievement.reward}% bonus`]),
                    DOM.create('span', { className: 'achievement-date' }, [
                        `Unlocked: ${Format.date(achievement.unlockedAt)}`
                    ])
                ])
            ]);
            
            container.appendChild(achievementCard);
        });
        
        return container;
    }

    static renderChallengesList(challenges) {
        const container = DOM.create('div', { className: 'challenges-list' });
        
        CONFIG.STREAKS.CHALLENGES.forEach(challenge => {
            const activeChallenge = challenges.find(c => c.id === challenge.id);
            const isActive = !!activeChallenge;
            const progress = activeChallenge ? (activeChallenge.current_progress / (challenge.target * challenge.duration)) * 100 : 0;
            
            const challengeCard = DOM.create('div', { 
                className: `challenge-card ${isActive ? 'active' : ''}`
            }, [
                DOM.create('div', { className: 'challenge-header' }, [
                    DOM.create('h4', {}, [challenge.name]),
                    DOM.create('span', { className: 'challenge-reward' }, [`${challenge.reward}% bonus`])
                ]),
                DOM.create('p', { className: 'challenge-description' }, [challenge.description]),
                DOM.create('div', { className: 'challenge-progress' }, [
                    DOM.create('div', { className: 'progress-bar' }, [
                        DOM.create('div', {
                            className: 'progress-fill',
                            style: `width: ${Math.min(progress, 100)}%`
                        })
                    ]),
                    DOM.create('div', { className: 'progress-text' }, [
                        `${isActive ? activeChallenge.current_progress : 0}/${challenge.target * challenge.duration} actions`
                    ])
                ]),
                DOM.create('div', { className: 'challenge-actions' }, [
                    isActive ? DOM.create('button', {
                        className: 'btn-secondary',
                        onclick: `streakManager.leaveChallenge('${challenge.id}')`
                    }, ['Leave Challenge']) : DOM.create('button', {
                        className: 'btn-primary',
                        onclick: `streakManager.startChallenge('${challenge.id}')`
                    }, ['Join Challenge'])
                ])
            ]);
            
            container.appendChild(challengeCard);
        });
        
        return container;
    }
}

// ===========================
// GLOBAL STREAK MANAGER
// ===========================

let streakManager;

// Initialize streak manager when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        streakManager = new StreakManager();
        window.streakManager = streakManager;
    });
} else {
    streakManager = new StreakManager();
    window.streakManager = streakManager;
}