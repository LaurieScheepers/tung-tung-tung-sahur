# 🥁 Tung Tung Sahur Game

An addictive tap-based reaction game where players must tap when they see "SAHUR!" appear on screen. Don't miss 3 times or Tung Sahur will come!

## 🎮 Features

- **🎯 Gradual Difficulty Curve** (Perfect for 4.5 year olds → Adults!)
  - **Levels 1-5**: Very easy and kid-friendly
    - Large button (200px)
    - Generous 3-second response window
    - Slow pace (3.5 seconds between calls)
    - No moving parts or tricks
  
  - **Levels 6-10**: Moderate challenge
    - Button starts moving after each tap
    - Slight button shrinking
    - Button invisibility begins
    - Response window shortens gradually
  
  - **Levels 11-20**: Advanced difficulty
    - Fake button decoys appear (10-20% chance)
    - Screen fading effects
    - Faster reactions required
    - Higher sound intensity
  
  - **Level 21+**: "Elden Ring" mode - Adult difficulty!
    - Ultra-fast response times (600ms minimum)
    - 40% fake button chance
    - Aggressive screen fading
    - LOUD and INTENSE sounds putting on PRESSURE
    - Small button (100px minimum)

- **⚠️ NEW: Penalty System**
  - Clicking before "SAHUR!" appears = penalty
  - Max 3 penalties allowed
  - Visual warnings with danger indicators
  - Harsh buzzer sound for early clicks

- **⏱️ NEW: Pressure Timer**
  - Real-time countdown display (shows seconds with 2 decimals)
  - Color-coded urgency:
    - 🟢 Green: Safe (>60% remaining)
    - 🟡 Yellow/Orange: Warning (<60% remaining)
    - 🔴 Red: CRITICAL (<30% remaining)
  - Pulsing and shaking effects at critical levels
  - Creates psychological pressure as it counts down

- **🎵 Dynamic Sound System**
  - **Soft and Gentle** at low levels (volume: 0.12)
  - **Gradually Intensifies** with each level
  - **LOUD and INTENSE** at high levels (volume: 1.0)
  - Bass gets deeper and more powerful
  - Additional harmonics and dissonance at advanced levels
  - Extra "pressure hits" at level 16+

- **Scoring System**
  - Points scale with level (10 points × level)
  - Coin rewards (1 coin per level)
  - High score tracking (saved locally)
  - Level up every 50 points

- **⚡ Fastest Finger Tracking**
  - Real-time reaction time measurement
  - Tracks your personal best in milliseconds
  - Golden animation when you break your record
  - Gamification element to improve your skills

- **🎮 Cheat Code System**
  - Press `C` three times to open cheat input
  - Enter `tralalala` to get +3 lives
  - Reduces misses and penalties by 3
  - Persists across game restarts

- **🎭 Better Fake Button Hints**
  - Red "FAKE!" indicator appears briefly
  - Easier to spot the twist dynamic
  - Only shows when fake buttons appear (level 10+)
  - Helps kids learn the mechanic

- **Offline Support**
  - Custom character images are cached
  - Works offline after first load
  - SVG fallback if image fails

## 🚀 Quick Start

### Option 1: Deploy to Ngrok (Mobile Testing!)
```bash
# Deploy to your custom domain
npm run ngrok
```

Game will be live at: **https://codetonight.ngrok.app**

Perfect for testing on your phone! 📱

See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed ngrok setup.

### Option 2: Local Development
```bash
npm start
# Opens on http://localhost:8000
```

### Option 3: Open Directly
1. Download all files to a folder
2. Open `index.html` in any modern web browser
3. Click START to play!

## 🎨 Customizing the Character Image

To use your own Tung Sahur character image:

### Step 1: Host Your Image
Upload your image to one of these services:
- **Imgur**: https://imgur.com (easy, free)
- **GitHub**: Add to a public repository
- **Your own server**: Any web host with CORS enabled

### Step 2: Get Direct Image URL
Make sure the URL ends with an image extension:
- ✅ `https://i.imgur.com/abc123.png`
- ✅ `https://raw.githubusercontent.com/user/repo/main/image.jpg`
- ❌ `https://imgur.com/abc123` (not direct link)

### Step 3: Update Configuration
Open `game.js` and find this line (around line 10):
```javascript
const IMAGE_URL = 'https://raw.githubusercontent.com/user/repo/main/tung-sahur.png';
```

Replace it with your image URL:
```javascript
const IMAGE_URL = 'https://i.imgur.com/YOUR_IMAGE.png';
```

### Step 4: Test
Refresh the game in your browser. Your custom image should load!

**Note**: If the image fails to load, the game automatically falls back to an SVG character.

## 📦 Project Structure

```
tung-sahur-game/
│
├── index.html          # Main HTML structure
├── style.css           # All game styling and animations
├── game.js             # Game logic and mechanics
└── README.md           # This file
```

## 🌐 Deploying to the Web

### GitHub Pages (Free)
1. Create a GitHub account
2. Create a new repository
3. Upload `index.html`, `style.css`, and `game.js`
4. Go to Settings → Pages
5. Select branch and click Save
6. Your game will be live at `https://username.github.io/repo-name`

### Netlify (Free)
1. Sign up at https://netlify.com
2. Drag and drop your game folder
3. Done! You get a live URL instantly

### Vercel (Free)
1. Sign up at https://vercel.com
2. Import your GitHub repo or upload files
3. Deploy with one click

## 🎯 How to Play

1. Click **START** to begin
2. **WAIT** for **"SAHUR!"** to appear on screen
3. **Quickly tap** the **TAP!** button when you see "SAHUR!"
4. **Watch the timer** - it shows how much time you have left!
5. **DON'T tap early** - clicking before "SAHUR!" appears gives you a penalty!
6. Watch for the red **"FAKE!"** hint when fake buttons appear (level 10+)
7. Track your **fastest reaction time** (⚡ in HUD)

**Game Over Conditions:**
- ❌ 3 misses (didn't tap in time)
- ⚠️ 3 penalties (tapped too early)

**Secret Cheat Code:**
- Press `C` three times quickly
- Enter: `tralalala`
- Get +3 extra lives! 🎉

**Tips for Success:**
- Start slow for kids - levels 1-5 are very gentle
- Be patient - don't click too early!
- Watch the timer turn red for urgency
- Try to beat your fastest finger record
- Adults: Can you reach level 40?

## 🔧 Technical Details

### Browser Compatibility
- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ✅ Touch-optimized

### Technologies Used
- Pure HTML5, CSS3, JavaScript (ES6+)
- Web Audio API for sound generation
- Cache API for offline image storage
- LocalStorage for high score persistence
- CSS animations for visual effects

### Game Mechanics

**NEW: VERY GRADUAL Kid-Friendly Difficulty Progression**:
- **Response window**: 3000ms → 600ms (decreases only 15ms per level!)
  - Level 1: 3.0 seconds - Very generous for kids
  - Level 10: 2.85 seconds - Still very comfortable
  - Level 20: 2.7 seconds - Slightly faster
  - Level 40: 2.4 seconds - Getting challenging
  - Level 100+: 1.5 seconds - Adult difficulty
  - Level 160+: 0.6 seconds - Expert mode
  
- **Call delay**: 3500ms → 800ms (decreases only 25ms per level!)
  - Level 1: 3.5 seconds between calls - Very relaxed
  - Level 10: 3.25 seconds - Still slow
  - Level 20: 3.0 seconds - Gentle pace
  - Level 40: 2.5 seconds - Moderate pace
  - Level 100+: 1.0 seconds - Fast pace
  - Level 108+: 0.8 seconds - MAXIMUM pressure
  
- **Button size**: 200px → 100px (shrinks 3px per level)
  - Starts bigger (200px) for easier tapping by kids
  - Gradual shrinking (was 8px, now 3px per level)
  
- **Button invisibility**: Only starts at level 6
  - 0ms → 800ms (increases 80ms per level after level 6)
  
- **Button movement**: Only starts at level 4
  - Stationary for first 3 levels (kid-friendly)
  
- **Screen fading**: Only starts at level 8
  - No fading for early levels
  - Frequency: 12000ms → 4000ms
  
- **Fake buttons**: Start at level 10 (much later!)
  - Level 1-9: No fake buttons
  - Level 10+: 10% → 40% chance (gradual increase)
  
- **Sound intensity**: Gradual volume ramp
  - Level 1: 0.12 (very soft and gentle)
  - Level 10: 0.4 (moderate)
  - Level 20: 0.8 (loud)
  - Level 25+: 1.0 (MAXIMUM PRESSURE)

## 🐛 Troubleshooting

### Custom image not loading?
- Ensure URL is a direct link ending in `.jpg`, `.png`, or `.webp`
- Check browser console for CORS errors
- Try uploading to Imgur instead
- Game will use SVG fallback automatically

### No sound?
- Check browser volume
- Some browsers block autoplay - click START button
- Sound requires user interaction to initialize

### Button too small at high levels?
- This is intentional! The game gets harder
- Minimum button size is 90px

## 📝 License

Free to use and modify for personal and educational purposes.

## 🎮 Tips for High Scores

1. **Stay focused** - Don't get distracted by fake buttons
2. **Anticipate** - Learn the rhythm of calls
3. **React fast** - Higher levels give less time
4. **Track the button** - It moves after each tap
5. **Watch for fades** - Screen gets darker periodically

## 🛠️ Development

### Adding New Features

The code is well-commented and organized into logical sections:
- **Configuration**: Game constants and image URLs
- **ImageCache class**: Handles offline caching
- **Game class**: Main game logic
  - High score management
  - Character image loading
  - Event binding
  - Game flow control
  - Player input handling
  - UI updates
  - Audio/sound effects
  - Game over and restart

Feel free to modify game parameters in the constructor or add new mechanics!

## 👨‍💻 Credits

Created for Luka - Happy playing! 🎉

---

**Version**: 1.0  
**Last Updated**: November 2025

