// Voice Narration System
class VoiceNarrator {
    constructor() {
        this.synth = window.speechSynthesis;
        this.voice = null;
        this.isReading = false;
        this.shouldStop = false;
        this.initVoice();
    }

    initVoice() {
        // Wait for voices to load
        const setVoice = () => {
            const voices = this.synth.getVoices();
            // Try to find a kid-friendly voice
            this.voice = voices.find(v => 
                v.name.toLowerCase().includes('child') ||
                v.name.toLowerCase().includes('female') ||
                v.name.toLowerCase().includes('samantha') ||
                v.name.toLowerCase().includes('karen')
            ) || voices[0]; // fallback to first voice
            console.log('🎤 Voice selected:', this.voice?.name);
        };
        
        if (this.synth.getVoices().length > 0) {
            setVoice();
        } else {
            this.synth.addEventListener('voiceschanged', setVoice);
        }
    }

    speak(text, onComplete = null) {
        return new Promise((resolve) => {
            if (this.shouldStop) {
                resolve();
                return;
            }

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.voice = this.voice;
            utterance.rate = 0.9; // Moderate speed for kids
            utterance.pitch = 1.0;
            utterance.volume = 1.0;
            
            utterance.onend = () => {
                if (onComplete) onComplete();
                resolve();
            };
            
            utterance.onerror = (error) => {
                console.error('Speech error:', error);
                resolve();
            };
            
            this.synth.speak(utterance);
        });
    }

    async speakWithHighlight(text, buttonElement) {
        if (!buttonElement) {
            await this.speak(text);
            return;
        }

        // Add visual highlight
        buttonElement.classList.add('speaking');
        
        // Speak the text
        await this.speak(text);
        
        // Remove highlight
        buttonElement.classList.remove('speaking');
        
        // Brief pause between buttons
        await this.delay(300);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    stop() {
        this.shouldStop = true;
        this.synth.cancel();
        this.isReading = false;
        
        // Remove all speaking highlights
        document.querySelectorAll('.speaking').forEach(el => {
            el.classList.remove('speaking');
        });
    }

    async readQuestion() {
        this.shouldStop = false;
        this.isReading = true;
        
        // Speak the question
        await this.speak("What emotion is this person feeling?");
        
        if (this.shouldStop) {
            this.isReading = false;
            return;
        }
        
        // Brief pause
        await this.delay(500);
        
        // Read each answer button
        const buttons = Array.from(document.querySelectorAll('.answer-btn'));
        for (const button of buttons) {
            if (this.shouldStop) break;
            
            const text = button.textContent.trim();
            // Extract letter and emotion (e.g., "A) Happy" -> "A... Happy")
            const [letter, ...emotionParts] = text.split(')');
            const emotion = emotionParts.join(')').trim();
            const speechText = `${letter}... ${emotion}`;
            
            await this.speakWithHighlight(speechText, button);
        }
        
        this.isReading = false;
    }

    async readResult(isCorrect, correctEmotion) {
        this.shouldStop = false;
        
        if (isCorrect) {
            await this.speak("Correct! Well done!");
        } else {
            const formatted = correctEmotion
                .replace(/-/g, ' ')
                .split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
            await this.speak(`Not quite. The answer was ${formatted}. Look at the eyes, mouth, and eyebrows to see how people feel.`);
        }
    }
}

// Sound Effects System
class SoundManager {
    constructor() {
        this.audioContext = null;
        this.isMuted = localStorage.getItem('soundMuted') === 'true';
        this.initAudioContext();
    }

    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }

    playTone(frequency, duration, type = 'sine') {
        if (this.isMuted || !this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = type;
        
        gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        oscillator.start(this.audioContext.currentTime);
        oscillator.stop(this.audioContext.currentTime + duration);
    }

    click() {
        this.playTone(800, 0.05, 'sine');
    }

    correct() {
        // Happy chime (ascending notes)
        this.playTone(523.25, 0.1, 'sine'); // C
        setTimeout(() => this.playTone(659.25, 0.1, 'sine'), 80); // E
        setTimeout(() => this.playTone(783.99, 0.15, 'sine'), 160); // G
    }

    incorrect() {
        // Gentle descending tone
        this.playTone(400, 0.1, 'sine');
        setTimeout(() => this.playTone(300, 0.15, 'sine'), 100);
    }

    levelUp() {
        // Celebration fanfare
        this.playTone(523.25, 0.12, 'square'); // C
        setTimeout(() => this.playTone(659.25, 0.12, 'square'), 100); // E
        setTimeout(() => this.playTone(783.99, 0.12, 'square'), 200); // G
        setTimeout(() => this.playTone(1046.50, 0.25, 'square'), 300); // C (higher)
    }

    badgeUnlock() {
        // Achievement fanfare with harmony
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                this.playTone(523.25, 0.15, 'triangle'); // C
                this.playTone(659.25, 0.15, 'triangle'); // E
                this.playTone(783.99, 0.15, 'triangle'); // G
            }, i * 200);
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        localStorage.setItem('soundMuted', this.isMuted);
        return this.isMuted;
    }
}

// Particle Effects System
class ParticleEffects {
    createParticle(emoji, x, y) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = emoji;
        particle.style.left = `${x}px`;
        particle.style.top = `${y}px`;
        
        const container = document.getElementById('particles');
        container.appendChild(particle);
        
        setTimeout(() => particle.remove(), 1500);
    }

    celebrate(count = 15) {
        const emojis = ['🎉', '⭐', '✨', '🌟', '💫', '🎊'];
        const container = document.getElementById('particles');
        
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const emoji = emojis[Math.floor(Math.random() * emojis.length)];
                const x = Math.random() * window.innerWidth;
                const y = Math.random() * (window.innerHeight / 2);
                this.createParticle(emoji, x, y);
            }, i * 80);
        }
    }

    correctAnswer() {
        const emojis = ['✨', '⭐', '💚', '👍'];
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        
        for (let i = 0; i < 8; i++) {
            setTimeout(() => {
                const emoji = emojis[Math.floor(Math.random() * emojis.length)];
                const angle = (i / 8) * Math.PI * 2;
                const distance = 100;
                const x = centerX + Math.cos(angle) * distance;
                const y = centerY + Math.sin(angle) * distance;
                this.createParticle(emoji, x, y);
            }, i * 50);
        }
    }
}

// Game Configuration
const LEVELS = {
    1: {
        name: "Emotion Explorer 🔍",
        emotions: ["happy", "sad", "angry"],
        facesPerEmotion: 5,
        pointsPerCorrect: 10,
        unlockPoints: 50,
        badge: "🔍 Emotion Explorer"
    },
    2: {
        name: "Feeling Finder 🎯",
        emotions: ["happy", "sad", "angry", "surprised", "scared"],
        facesPerEmotion: 3,
        pointsPerCorrect: 15,
        unlockPoints: 120,
        badge: "🎯 Feeling Finder"
    },
    3: {
        name: "Mind Reader 🧠",
        emotions: ["subtle-happy", "subtle-sad", "confused", "worried"],
        facesPerEmotion: 3,
        pointsPerCorrect: 20,
        unlockPoints: 200,
        badge: "🧠 Master Detective"
    }
};

// Game State
class FaceReadingGame {
    constructor() {
        this.state = this.loadState();
        this.currentQuestion = null;
        this.sounds = new SoundManager();
        this.particles = new ParticleEffects();
        this.narrator = new VoiceNarrator();
        this.init();
    }

    // Initialize game
    init() {
        this.showScreen('welcome-screen');
        this.updateWelcomeBadges();
        this.updateVolumeButton();
    }

    // Toggle Mute
    toggleMute() {
        const isMuted = this.sounds.toggleMute();
        this.updateVolumeButton();
        
        // Play a test sound if unmuting
        if (!isMuted) {
            this.sounds.click();
        }
    }

    // Update Volume Button
    updateVolumeButton() {
        const btn = document.getElementById('volume-btn');
        if (this.sounds.isMuted) {
            btn.textContent = '🔇';
            btn.classList.add('muted');
            btn.title = 'Sound Off (Click to Enable)';
        } else {
            btn.textContent = '🔊';
            btn.classList.remove('muted');
            btn.title = 'Sound Effects On (Click to Mute)';
        }
    }

    // State Management
    loadState() {
        const saved = localStorage.getItem('faceReadingProgress');
        if (saved) {
            return JSON.parse(saved);
        }
        return {
            level: 1,
            totalPoints: 0,
            badges: [],
            streak: 0,
            level1Complete: false,
            level2Complete: false,
            level3Complete: false
        };
    }

    saveState() {
        localStorage.setItem('faceReadingProgress', JSON.stringify(this.state));
    }

    // Screen Management
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    // Start Game
    startGame() {
        this.sounds.click();
        this.showScreen('game-screen');
        this.updateGameHeader();
        this.updateProgressBar();
        this.updateBadgesDisplay();
        this.loadNewQuestion();
    }

    // Update Welcome Screen Badges
    updateWelcomeBadges() {
        const badgesDiv = document.getElementById('welcome-badges');
        if (this.state.badges.length > 0) {
            badgesDiv.innerHTML = this.state.badges.join(' ');
        } else {
            badgesDiv.innerHTML = 'No badges yet - start playing to earn them!';
            badgesDiv.style.fontSize = '1.2em';
        }
    }

    // Update Game Header
    updateGameHeader() {
        document.getElementById('level-display').textContent = this.state.level;
        document.getElementById('points-display').textContent = this.state.totalPoints;
        document.getElementById('streak-display').textContent = this.state.streak > 0 ? `${this.state.streak} 🔥` : '0';
    }

    // Update Progress Bar
    updateProgressBar() {
        const level = LEVELS[this.state.level];
        const progress = Math.min(100, (this.state.totalPoints / level.unlockPoints) * 100);
        document.getElementById('progress-bar').style.width = `${progress}%`;
        document.getElementById('progress-text').textContent = `${this.state.totalPoints} / ${level.unlockPoints}`;
    }

    // Update Badges Display
    updateBadgesDisplay() {
        const badgesDiv = document.getElementById('badges-display');
        if (this.state.badges.length > 0) {
            badgesDiv.innerHTML = this.state.badges.join(' ');
        } else {
            badgesDiv.innerHTML = 'Earn badges by completing levels!';
            badgesDiv.style.fontSize = '1.2em';
        }
    }

    // Preload and verify image exists
    preloadImage(imagePath) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                console.log(`✅ Image preload successful: ${imagePath}`, {
                    width: img.naturalWidth,
                    height: img.naturalHeight,
                    complete: img.complete
                });
                resolve(img);
            };
            img.onerror = (error) => {
                console.error(`❌ Image preload failed: ${imagePath}`, {
                    error: error,
                    fullURL: window.location.origin + '/' + imagePath
                });
                reject(new Error(`Failed to load: ${imagePath}`));
            };
            
            // Add timestamp to bypass cache
            const cacheBuster = `?t=${Date.now()}`;
            console.log(`📡 Preloading: ${window.location.origin}/${imagePath}${cacheBuster}`);
            img.src = imagePath + cacheBuster;
        });
    }

    // Load New Question
    async loadNewQuestion() {
        const level = LEVELS[this.state.level];
        const emotions = level.emotions;
        
        // Pick random emotion
        const correctEmotion = emotions[Math.floor(Math.random() * emotions.length)];
        
        // Get random face for that emotion
        const faceNumber = Math.floor(Math.random() * level.facesPerEmotion) + 1;
        const faceNumberStr = faceNumber.toString().padStart(2, '0');
        const imagePath = `images/level${this.state.level}/face-${correctEmotion}-${faceNumberStr}.png`;
        
        console.log(`🎭 Loading question - Level: ${this.state.level}, Emotion: ${correctEmotion}, Image: ${imagePath}`);
        console.log(`📊 Level ${this.state.level} config:`, {
            emotions: emotions,
            facesPerEmotion: level.facesPerEmotion,
            selectedEmotion: correctEmotion,
            selectedFaceNumber: faceNumber,
            basePath: window.location.pathname,
            fullURL: window.location.origin + window.location.pathname + imagePath
        });
        
        // Store current question
        this.currentQuestion = {
            correctEmotion: correctEmotion,
            imagePath: imagePath
        };
        
        // Display face
        const faceImg = document.getElementById('face-image');
        
        // Clear previous image and add loading indicator
        faceImg.style.opacity = '0.3';
        faceImg.alt = 'Loading face...';
        faceImg.src = ''; // Clear old src
        
        try {
            // Try to preload the image first
            await this.preloadImage(imagePath);
            
            // If successful, set the image
            faceImg.src = imagePath;
            faceImg.style.opacity = '1';
            faceImg.alt = `Face showing ${correctEmotion} emotion`;
            
            console.log(`✅ Image displayed successfully: ${imagePath}`);
            
        } catch (error) {
            // If preload fails, try fallback
            const fallbackPath = `images/level${this.state.level}/face-${correctEmotion}-01.png`;
            console.warn(`⚠️ Primary image failed, trying fallback: ${fallbackPath}`);
            
            try {
                await this.preloadImage(fallbackPath);
                faceImg.src = fallbackPath;
                faceImg.style.opacity = '1';
                faceImg.alt = `Face showing ${correctEmotion} emotion`;
                console.log(`✅ Fallback image loaded: ${fallbackPath}`);
                
            } catch (fallbackError) {
                // Both failed - show error
                console.error(`❌ ALL IMAGE LOADS FAILED:`, {
                    primary: imagePath,
                    fallback: fallbackPath,
                    basePath: window.location.pathname,
                    origin: window.location.origin,
                    error: fallbackError
                });
                
                // Show placeholder
                faceImg.style.opacity = '1';
                faceImg.alt = '❌ Image failed to load';
                faceImg.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="%23f0f0f0"/><text x="200" y="200" text-anchor="middle" font-size="20" fill="%23666">Image not found</text></svg>';
            }
        }
        
        // Generate answer buttons
        this.generateAnswerButtons(emotions, correctEmotion);
        
        // Hide result display
        document.getElementById('result-display').classList.remove('show');
        
        // Auto-start voice narration (unless muted)
        if (!this.sounds.isMuted) {
            // Small delay to let the UI settle
            setTimeout(() => {
                this.narrator.readQuestion();
            }, 500);
        }
    }

    // Generate Answer Buttons
    generateAnswerButtons(emotions, correctEmotion) {
        const buttonsDiv = document.getElementById('answer-buttons');
        buttonsDiv.innerHTML = '';
        
        // Shuffle emotions
        const shuffled = [...emotions].sort(() => Math.random() - 0.5);
        
        // Create buttons
        shuffled.forEach((emotion, idx) => {
            const button = document.createElement('button');
            button.className = 'answer-btn';
            button.textContent = `${String.fromCharCode(65 + idx)}) ${this.formatEmotion(emotion)}`;
            button.onclick = () => this.checkAnswer(emotion);
            
            // Add hover sound effect
            button.addEventListener('mouseenter', () => {
                if (!this.sounds.isMuted) {
                    this.sounds.playTone(600, 0.03, 'sine');
                }
            });
            
            buttonsDiv.appendChild(button);
        });
    }

    // Format emotion for display
    formatEmotion(emotion) {
        return emotion
            .replace(/-/g, ' ')
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    // Check Answer
    checkAnswer(selectedEmotion) {
        this.sounds.click();
        
        // Stop any ongoing narration
        this.narrator.stop();
        
        // Disable all buttons
        document.querySelectorAll('.answer-btn').forEach(btn => {
            btn.disabled = true;
        });
        
        const isCorrect = selectedEmotion === this.currentQuestion.correctEmotion;
        const level = LEVELS[this.state.level];
        
        // Show result
        const resultDisplay = document.getElementById('result-display');
        const resultIcon = document.getElementById('result-icon');
        const resultText = document.getElementById('result-text');
        const resultDetails = document.getElementById('result-details');
        
        if (isCorrect) {
            // Play correct sound and show particles
            this.sounds.correct();
            setTimeout(() => this.particles.correctAnswer(), 100);
            
            // Correct answer
            resultIcon.textContent = '✅';
            resultText.textContent = 'CORRECT!';
            resultText.className = 'result-text correct';
            
            // Calculate points
            let points = level.pointsPerCorrect;
            this.state.streak++;
            
            let detailsHTML = `<strong>You earned ${points} points!</strong><br>`;
            
            // Streak bonus
            if (this.state.streak >= 3) {
                points += 10;
                detailsHTML += `<br>🔥 <strong>Streak Bonus! +10 points</strong> (${this.state.streak} in a row)`;
            }
            
            this.state.totalPoints += points;
            detailsHTML += `<br><br>Total Points: ${this.state.totalPoints}`;
            
            resultDetails.innerHTML = detailsHTML;
            
            // Check for level completion
            if (this.state.totalPoints >= level.unlockPoints && !this.state[`level${this.state.level}Complete`]) {
                this.completeLevel();
            }
            
        } else {
            // Play incorrect sound
            this.sounds.incorrect();
            
            // Incorrect answer
            resultIcon.textContent = '❌';
            resultText.textContent = 'Not Quite!';
            resultText.className = 'result-text incorrect';
            
            const correctFormatted = this.formatEmotion(this.currentQuestion.correctEmotion);
            resultDetails.innerHTML = `The correct answer was: <strong>${correctFormatted}</strong><br><br>
                💡 <em>Tip: Look at the eyes, mouth, and eyebrows to see how people feel.</em>`;
            
            this.state.streak = 0;
        }
        
        resultDisplay.classList.add('show');
        
        // Speak the result (unless muted)
        if (!this.sounds.isMuted) {
            setTimeout(() => {
                this.narrator.readResult(isCorrect, this.currentQuestion.correctEmotion);
            }, 500);
        }
        
        // Save state
        this.saveState();
        this.updateGameHeader();
        this.updateProgressBar();
    }

    // Complete Level
    completeLevel() {
        const level = LEVELS[this.state.level];
        
        this.state[`level${this.state.level}Complete`] = true;
        this.state.badges.push(level.badge);
        
        // Play level up sound
        this.sounds.levelUp();
        
        // Show badge popup
        setTimeout(() => {
            this.showBadgePopup(level);
        }, 1000);
        
        this.updateBadgesDisplay();
        this.saveState();
    }

    // Show Badge Popup
    showBadgePopup(level) {
        // Play badge unlock sound and show celebration particles
        this.sounds.badgeUnlock();
        this.particles.celebrate(20);
        
        const popup = document.getElementById('badge-popup');
        const icon = document.getElementById('badge-unlock-icon');
        const text = document.getElementById('badge-unlock-text');
        const desc = document.getElementById('badge-unlock-desc');
        
        icon.textContent = level.badge;
        text.textContent = `${level.name} Complete!`;
        
        if (this.state.level < 3) {
            desc.innerHTML = `🎉 <strong>Level ${this.state.level + 1} Unlocked!</strong><br><br>Ready for the next challenge?`;
            this.state.level++;
        } else {
            desc.innerHTML = `🏆 <strong>CONGRATULATIONS!</strong><br><br>You've mastered all levels!<br>You are now a MASTER DETECTIVE! 🧠`;
        }
        
        popup.classList.add('show');
        this.saveState();
    }

    // Close Badge Popup
    closeBadgePopup() {
        this.sounds.click();
        const popup = document.getElementById('badge-popup');
        popup.classList.remove('show');
        
        // Update game screen for new level
        this.updateGameHeader();
        this.updateProgressBar();
        this.updateBadgesDisplay();
    }

    // Repeat Narration
    repeatNarration() {
        this.sounds.click();
        if (!this.sounds.isMuted) {
            this.narrator.stop(); // Stop any ongoing narration
            setTimeout(() => {
                this.narrator.readQuestion();
            }, 200);
        }
    }

    // Skip Narration
    skipNarration() {
        this.sounds.click();
        this.narrator.stop();
    }

    // Next Round
    nextRound() {
        this.sounds.click();
        this.narrator.stop(); // Stop any result narration
        this.loadNewQuestion();
    }

    // Back to Menu
    backToMenu() {
        this.sounds.click();
        this.showScreen('welcome-screen');
        this.updateWelcomeBadges();
    }

    // Show Progress
    showProgress() {
        this.sounds.click();
        this.showScreen('progress-screen');
        
        // Update stats
        document.getElementById('progress-level').textContent = this.state.level;
        document.getElementById('progress-points').textContent = this.state.totalPoints;
        document.getElementById('progress-streak').textContent = this.state.streak;
        
        // Update badges collection
        const badgesCollection = document.getElementById('badges-collection');
        badgesCollection.innerHTML = '';
        
        const allBadges = [
            { badge: '🔍 Emotion Explorer', earned: this.state.badges.includes('🔍 Emotion Explorer') },
            { badge: '🎯 Feeling Finder', earned: this.state.badges.includes('🎯 Feeling Finder') },
            { badge: '🧠 Master Detective', earned: this.state.badges.includes('🧠 Master Detective') }
        ];
        
        allBadges.forEach(({ badge, earned }) => {
            const badgeDiv = document.createElement('div');
            badgeDiv.className = `badge-item ${earned ? '' : 'locked'}`;
            badgeDiv.textContent = badge;
            badgesCollection.appendChild(badgeDiv);
        });
        
        // Update level progress
        this.updateLevelProgress('level1-progress', 1);
        this.updateLevelProgress('level2-progress', 2);
        this.updateLevelProgress('level3-progress', 3);
    }

    // Update Level Progress Display
    updateLevelProgress(elementId, level) {
        const element = document.getElementById(elementId);
        const statusSpan = element.querySelector('.level-status');
        
        if (this.state[`level${level}Complete`]) {
            statusSpan.textContent = '✅ Complete';
        } else if (this.state.level >= level) {
            statusSpan.textContent = '⏳ In Progress';
        } else {
            statusSpan.textContent = '🔒 Locked';
        }
    }

    // Reset Progress
    resetProgress() {
        this.sounds.click();
        const confirmed = confirm('Are you sure you want to reset all your progress? This cannot be undone!');
        
        if (confirmed) {
            localStorage.removeItem('faceReadingProgress');
            this.state = this.loadState();
            this.updateWelcomeBadges();
            this.sounds.click();
            alert('✅ Progress reset! Good luck on your new journey!');
        }
    }
}

// Initialize game when page loads
let game;
window.addEventListener('DOMContentLoaded', () => {
    game = new FaceReadingGame();
});
