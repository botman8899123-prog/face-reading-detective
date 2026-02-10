#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Game state file
const STATE_FILE = path.join(__dirname, 'progress.json');

// Initialize or load game state
function loadState() {
  if (fs.existsSync(STATE_FILE)) {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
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

function saveState(state) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
}

// Level configurations
const LEVELS = {
  1: {
    name: "Emotion Explorer 🔍",
    emotions: ["happy", "sad", "angry"],
    facesPerEmotion: 5,
    pointsPerCorrect: 10,
    unlockPoints: 50,
    badge: "Emotion Explorer 🔍"
  },
  2: {
    name: "Feeling Finder 🎯",
    emotions: ["happy", "sad", "angry", "surprised", "scared"],
    facesPerEmotion: 3,
    pointsPerCorrect: 15,
    unlockPoints: 120,
    badge: "Feeling Finder 🎯"
  },
  3: {
    name: "Mind Reader 🧠",
    emotions: ["subtle-happy", "subtle-sad", "confused", "worried"],
    facesPerEmotion: 3,
    pointsPerCorrect: 20,
    unlockPoints: 200,
    badge: "Master Detective 🧠"
  }
};

// Display game header
function displayHeader(state) {
  console.clear();
  console.log("═══════════════════════════════════════════════════");
  console.log("       🎮 FACE READING DETECTIVE 🎮");
  console.log("═══════════════════════════════════════════════════");
  console.log(`Level: ${state.level} | Points: ${state.totalPoints} | Badges: ${state.badges.length}`);
  console.log(`Current Streak: ${state.streak} 🔥`);
  console.log("═══════════════════════════════════════════════════\n");
  
  if (state.badges.length > 0) {
    console.log(`Your Badges: ${state.badges.join(' ')}\n`);
  }
}

// Get random face for a level
function getRandomFace(level, emotion) {
  const levelDir = path.join(__dirname, 'images', `level${level}`);
  const files = fs.readdirSync(levelDir).filter(f => 
    f.startsWith(`face-${emotion}-`) && f.endsWith('.png')
  );
  
  if (files.length === 0) {
    throw new Error(`No faces found for emotion: ${emotion} in level ${level}`);
  }
  
  const randomFile = files[Math.floor(Math.random() * files.length)];
  return path.join(levelDir, randomFile);
}

// Ask a question
async function askQuestion(rl, question) {
  return new Promise(resolve => {
    rl.question(question, resolve);
  });
}

// Play a round
async function playRound(state, rl) {
  const level = LEVELS[state.level];
  const emotions = level.emotions;
  
  // Pick a random emotion
  const correctEmotion = emotions[Math.floor(Math.random() * emotions.length)];
  
  // Get the face image path
  const facePath = getRandomFace(state.level, correctEmotion);
  
  console.log(`\n🖼️  Look at this face!\n`);
  console.log(`Image: ${path.basename(facePath)}`);
  console.log(`\nWhat emotion is this person feeling?\n`);
  
  // Show options
  const shuffled = [...emotions].sort(() => Math.random() - 0.5);
  shuffled.forEach((emotion, idx) => {
    const letter = String.fromCharCode(65 + idx);
    console.log(`${letter}) ${emotion.toUpperCase().replace('-', ' ')}`);
  });
  
  const answer = await askQuestion(rl, '\nYour answer (A/B/C...): ');
  const answerIdx = answer.toUpperCase().charCodeAt(0) - 65;
  
  if (answerIdx >= 0 && answerIdx < shuffled.length) {
    const guessedEmotion = shuffled[answerIdx];
    
    if (guessedEmotion === correctEmotion) {
      console.log("\n✅ CORRECT! Well done!\n");
      
      // Award points
      let points = level.pointsPerCorrect;
      state.streak++;
      
      // Streak bonus
      if (state.streak >= 3) {
        points += 10;
        console.log(`🔥 Streak Bonus! +10 points (${state.streak} in a row)\n`);
      }
      
      state.totalPoints += points;
      console.log(`You earned ${points} points! Total: ${state.totalPoints}`);
      
      // Check for level completion
      if (state.totalPoints >= level.unlockPoints && !state[`level${state.level}Complete`]) {
        state[`level${state.level}Complete`] = true;
        state.badges.push(level.badge);
        console.log(`\n🎉 LEVEL ${state.level} COMPLETE!`);
        console.log(`🏆 Badge Unlocked: ${level.badge}\n`);
        
        if (state.level < 3) {
          console.log(`Press ENTER to unlock Level ${state.level + 1}!`);
          await askQuestion(rl, '');
          state.level++;
        } else {
          console.log(`\n🏆 CONGRATULATIONS! You've mastered all levels!`);
          console.log(`You are now a MASTER DETECTIVE! 🧠\n`);
        }
      }
      
    } else {
      console.log(`\n❌ Not quite! The correct answer was: ${correctEmotion.toUpperCase().replace('-', ' ')}\n`);
      console.log(`Tip: Look at the eyes, mouth, and eyebrows to see how people feel.\n`);
      state.streak = 0;
    }
  } else {
    console.log("\n❌ Invalid answer!\n");
    state.streak = 0;
  }
  
  saveState(state);
}

// Main game loop
async function main() {
  const state = loadState();
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  console.log("\n👋 Welcome to Face Reading Detective!\n");
  
  if (state.totalPoints === 0) {
    console.log("Learn to read emotions by looking at people's faces!");
    console.log("Get points for correct answers and unlock new levels!\n");
  } else {
    console.log(`Welcome back! You have ${state.totalPoints} points.\n`);
  }
  
  while (true) {
    displayHeader(state);
    
    console.log("OPTIONS:");
    console.log("1) Play a round");
    console.log("2) View progress");
    console.log("3) Reset progress");
    console.log("4) Quit\n");
    
    const choice = await askQuestion(rl, 'Choose an option: ');
    
    if (choice === '1') {
      try {
        await playRound(state, rl);
        await askQuestion(rl, '\nPress ENTER to continue...');
      } catch (err) {
        console.error(`\n❌ Error: ${err.message}`);
        console.log("Make sure all face images are generated first!\n");
        await askQuestion(rl, 'Press ENTER to continue...');
      }
    } else if (choice === '2') {
      console.log("\n═══════════════════════════════════════");
      console.log("         📊 YOUR PROGRESS");
      console.log("═══════════════════════════════════════");
      console.log(`Current Level: ${state.level}`);
      console.log(`Total Points: ${state.totalPoints}`);
      console.log(`Badges Earned: ${state.badges.join(', ') || 'None yet'}`);
      console.log(`Current Streak: ${state.streak}`);
      console.log("\nLEVEL PROGRESS:");
      console.log(`Level 1: ${state.level1Complete ? '✅ Complete' : '⏳ In Progress'}`);
      console.log(`Level 2: ${state.level2Complete ? '✅ Complete' : state.level >= 2 ? '⏳ In Progress' : '🔒 Locked'}`);
      console.log(`Level 3: ${state.level3Complete ? '✅ Complete' : state.level >= 3 ? '⏳ In Progress' : '🔒 Locked'}`);
      console.log("═══════════════════════════════════════\n");
      await askQuestion(rl, 'Press ENTER to continue...');
    } else if (choice === '3') {
      const confirm = await askQuestion(rl, 'Are you sure you want to reset? (yes/no): ');
      if (confirm.toLowerCase() === 'yes') {
        fs.unlinkSync(STATE_FILE);
        console.log("\n✅ Progress reset!\n");
        process.exit(0);
      }
    } else if (choice === '4') {
      console.log("\n👋 Thanks for playing! See you next time!\n");
      rl.close();
      process.exit(0);
    }
  }
}

main().catch(console.error);
