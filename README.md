# 🎮 Face Reading Detective

An interactive emotion recognition game for your 6-year-old son to practice reading facial expressions.

## How It Works

The game shows your son photos of real people's faces and asks him to identify the emotion. He earns points for correct answers and unlocks new levels with more challenging emotions.

## Features

- **3 Progressive Levels** - Start easy, get harder
- **Badge System** - Earn badges for completing levels
- **Streak Bonuses** - Get extra points for consecutive correct answers
- **Progress Tracking** - Saves progress between sessions
- **Real Faces** - Photorealistic images (not cartoons or emojis)

## Levels

### Level 1: Emotion Explorer 🔍
- **Emotions:** Happy, Sad, Angry
- **Points per correct:** 10
- **Unlock requirement:** 50 points
- **Badge:** Emotion Explorer 🔍

### Level 2: Feeling Finder 🎯
- **Emotions:** Happy, Sad, Angry, Surprised, Scared
- **Points per correct:** 15
- **Unlock requirement:** 120 points
- **Badge:** Feeling Finder 🎯

### Level 3: Mind Reader 🧠
- **Emotions:** Subtle emotions, Confused, Worried
- **Points per correct:** 20
- **Unlock requirement:** 200 points
- **Badge:** Master Detective 🧠

## How to Run

```bash
cd /Users/golem/.openclaw/workspace/face-reading-game
node game.mjs
```

Or just:
```bash
./game.mjs
```

## Usage Tips

**First Session:**
- Sit with your son
- Read the prompts aloud if needed
- Let him pick the answers (A, B, C, D)
- Celebrate correct answers together!

**Follow-Up:**
- Play 5-10 minutes per day
- Reference it in real life: "Remember the game? What emotion is this?"
- Praise when you see him applying it IRL

## Scoring System

- **Correct answer:** 10-20 points (depending on level)
- **3+ streak:** +10 bonus points
- **Level completion:** Unlock badge + next level

## Progress File

Progress is saved to `progress.json` in the game directory. If you want to reset progress, either delete this file or use the in-game reset option.

## Game Structure

```
face-reading-game/
├── game.mjs           # Main game engine
├── progress.json      # Saved progress (auto-created)
├── images/
│   ├── level1/        # Basic emotions
│   ├── level2/        # More emotions (to be generated)
│   └── level3/        # Subtle expressions (to be generated)
└── README.md          # This file
```

## Current Status

- ✅ **Level 1 faces:** Being generated (15 total: 5 happy, 5 sad, 5 angry)
- ⏳ **Level 2 faces:** Will generate after Level 1 approval
- ⏳ **Level 3 faces:** Will generate after Level 2 approval

## Next Steps

1. Wait for Sonnet to finish generating Level 1 faces (~5-10 minutes)
2. Test the game with your son
3. Give feedback on what works/what doesn't
4. Iterate and improve based on his response
5. Generate Level 2 & 3 faces if he likes it

## Notes

- Images are photorealistic (DALL-E 3 generated)
- Diverse representation (different ethnicities, ages 5-7)
- Clear, obvious expressions for easy learning
- Can be extended with more emotions or difficulty levels

---

Built with ❤️ by Jon for Jack's son
