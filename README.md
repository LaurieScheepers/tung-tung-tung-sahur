# Tung Tung Tung Sahur Game

An endless tap-based reaction game where players must respond when "SAHUR!" appears on screen. Features progressive difficulty scaling, multiple trick variations, adaptive gameplay, and never-ending challenge.

## Features

### Progressive Difficulty System
- **Adaptive Scaling**: Game adjusts difficulty based on player performance
- **7 Difficulty Tiers**: From "Gentle Wake-Up" to "Legendary Drummer"
- **Kid-Friendly Start**: Levels 1-5 designed for young children (3+ second response windows)
- **Expert Challenge**: Levels 30+ feature advanced mechanics and trick combinations

### Gameplay Mechanics
- **Penalty System**: Early clicks count against you (3 penalties = game over)
- **Checkpoint System**: Auto-saves progress every 20 successful taps
- **Combo Multipliers**: Fast consecutive taps increase score exponentially (up to 10x)
- **Fastest Finger**: Track and display personal best reaction times

### Trick Variations (16 Types)
Progressive introduction of gameplay tricks from levels 10-27:
- Delayed text, wrong colors, silent cues
- Reverse psychology ("DON'T TAP!")
- Ghost inputs (subliminal flashes)
- Speed traps (minimum reaction time required)
- Panic mode (rapid-fire sequences)
- Double-tap requirements
- Decoy barrages (multiple fake targets)
- Mirror mode (spatial misdirection)
- Morphing buttons (shape-shifting targets)
- Time dilation (manipulated timer display)
- Plus more...

Levels 30+: Tricks can combine (2-3 simultaneously)

### Audio System
- Dynamic volume scaling (soft to loud)
- Progressive intensity based on level
- Warning sounds for trick detection
- Celebration sounds for combos

### Visual Feedback
- Real-time countdown timer with color-coded urgency
- Difficulty tier badge display
- Combo notifications with floating animations
- Checkpoint save indicators

## Quick Start

### Play Locally
```bash
npm start
```
Opens on `http://localhost:8000`

### Direct Browser
Open `index.html` in any modern web browser.

### Deploy
Compatible with:
- GitHub Pages
- Netlify
- Vercel
- Any static hosting service

## How to Play

1. Click START
2. Wait for "SAHUR!" to appear
3. Tap the button quickly
4. Watch the countdown timer
5. Avoid early clicks (penalties)
6. Watch for trick hints at higher levels

### Win Conditions
- Achieve high scores through fast reactions
- Build combos for multiplier bonuses
- Reach checkpoints to save progress

### Lose Conditions
- 3 misses (failed to tap in time)
- 3 penalties (tapped too early or during "DON'T TAP!")

### Cheat Code
Press `C` three times, enter `tralalala` for extra lives.

## Browser Compatibility

- Chrome/Edge: Full support
- Firefox: Full support  
- Safari: Full support
- Mobile browsers: Touch-optimized

## Technical Stack

- Pure HTML5, CSS3, JavaScript (ES6+)
- Web Audio API for sound generation
- LocalStorage for persistence
- CSS animations and transitions
- No external dependencies

## Game Balance

### Early Game (Levels 1-10)
- 3 second response windows
- 200px button size
- No tricks or deception
- Gentle audio (0.12 volume)
- Suitable for young children

### Mid Game (Levels 11-25)
- Progressive trick introduction
- Adaptive difficulty adjustments
- Combo system activates
- Moderate audio intensity

### Late Game (Levels 26+)
- Multiple trick variations
- Trick combinations possible
- Intense audio (up to 1.0 volume)
- Expert-level challenge

## Customization

### Character Image
Replace the character sprite by updating `IMAGE_URL` in `game.js`:

```javascript
const IMAGE_URL = './your-character-image.png';
```

Image will be cached for offline play. Falls back to SVG if loading fails.

## Project Structure

```
tung-sahur-game/
├── index.html          # Main HTML structure
├── style.css           # Styling and animations
├── game.js             # Game logic and mechanics
├── package.json        # NPM scripts
└── deploy-ngrok.sh     # Deployment script
```

## Development

The codebase is organized into logical sections:
- Configuration and constants
- ImageCache class (offline support)
- Game class (main logic)
  - Difficulty tier system
  - Adaptive scaling
  - Combo/multiplier system
  - Checkpoint management
  - Trick variations
  - Audio engine
  - Resource cleanup

## License

Free to use and modify for personal and educational purposes.

## Version

2.0.0 - November 2025
