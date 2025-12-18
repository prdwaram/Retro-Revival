# Design Document: AI-Enhanced Tetris with Win95 Styling

## Overview

This system implements a browser-based Tetris game that combines classic gameplay mechanics with modern AI assistance, all wrapped in an authentic Windows 95 user interface. The architecture separates game logic, AI analysis, rendering, and user input into distinct modules to ensure maintainability and testability.

The AI component analyzes the game board in real-time, evaluating potential piece placements using heuristics common in Tetris AI systems (minimizing holes, height, and bumpiness while maximizing line clears). Players can toggle AI hints on/off and track how closely their placements match AI recommendations.

## Architecture

The system follows a modular architecture with clear separation of concerns:

```
┌─────────────────────────────────────────────────────────┐
│                     index.html                          │
│                   (UI Structure)                        │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    tetris.js                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Game State   │  │ Game Logic   │  │  Renderer    │  │
│  │  Manager     │◄─┤   Engine     │◄─┤   (Canvas)   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│         ▲                 ▲                             │
│         │                 │                             │
│         ▼                 ▼                             │
│  ┌──────────────┐  ┌──────────────┐                    │
│  │ Input        │  │ Collision    │                    │
│  │ Handler      │  │ Detection    │                    │
│  └──────────────┘  └──────────────┘                    │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                  ai-assistant.js                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Board        │  │ Placement    │  │ Suggestion   │  │
│  │ Analyzer     │─►│ Evaluator    │─►│ Generator    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                          │
│  ┌──────────────┐                                       │
│  │ Accuracy     │                                       │
│  │ Tracker      │                                       │
│  └──────────────┘                                       │
└─────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    styles.css                           │
│              (Win95 Visual Styling)                     │
└─────────────────────────────────────────────────────────┘
```

**Technology Stack:**
- HTML5 Canvas for game rendering
- Vanilla JavaScript (ES6+) for game logic and AI
- CSS3 for Win95 styling
- No external dependencies for maximum compatibility

## Components and Interfaces

### Game State Manager

Maintains the complete game state including board configuration, active piece, score, and level.

```javascript
class GameState {
  board: number[][]           // 20x10 grid, 0 = empty, 1-7 = piece colors
  currentPiece: Piece         // Active falling piece
  nextPiece: Piece            // Preview piece
  score: number               // Current score
  level: number               // Current level (affects speed)
  lines: number               // Total lines cleared
  gameOver: boolean           // Game over flag
  paused: boolean             // Pause state
  aiEnabled: boolean          // AI hints toggle
}

class Piece {
  type: string                // 'I', 'O', 'T', 'S', 'Z', 'J', 'L'
  shape: number[][]           // 2D array representing piece shape
  x: number                   // Board x position
  y: number                   // Board y position
  color: number               // Color index (1-7)
}
```

### Game Logic Engine

Handles core Tetris mechanics including piece movement, rotation, collision detection, and line clearing.

```javascript
interface GameEngine {
  // Piece movement
  movePiece(dx: number, dy: number): boolean
  rotatePiece(): boolean
  hardDrop(): void
  
  // Game progression
  tick(): void                // Called on timer for gravity
  lockPiece(): void           // Lock piece and spawn next
  clearLines(): number        // Check and clear completed lines
  
  // Collision detection
  isValidPosition(piece: Piece, x: number, y: number): boolean
  
  // Scoring
  updateScore(linesCleared: number): void
  updateLevel(): void
}
```

### Renderer

Draws the game state to the HTML5 canvas with Win95 styling.

```javascript
interface Renderer {
  // Main rendering
  render(gameState: GameState): void
  
  // Component rendering
  drawBoard(board: number[][]): void
  drawPiece(piece: Piece): void
  drawGhostPiece(piece: Piece, ghostY: number): void
  drawNextPiece(piece: Piece): void
  drawAIHint(optimalPlacement: Placement): void
  
  // UI rendering
  drawScore(score: number, level: number, lines: number): void
  drawAIStats(accuracy: number): void
  drawPauseOverlay(): void
  drawGameOverOverlay(): void
}
```

### Input Handler

Processes keyboard input and maps to game actions.

```javascript
interface InputHandler {
  handleKeyDown(event: KeyboardEvent): void
  handleKeyUp(event: KeyboardEvent): void
  
  // Action mapping
  moveLeft(): void
  moveRight(): void
  moveDown(): void
  rotate(): void
  hardDrop(): void
  togglePause(): void
  toggleAI(): void
  restart(): void
}
```

### AI Board Analyzer

Evaluates board state using standard Tetris AI heuristics.

```javascript
interface BoardAnalyzer {
  // Metrics calculation
  calculateHoles(board: number[][]): number
  calculateHeight(board: number[][]): number
  calculateBumpiness(board: number[][]): number
  calculateCompletedLines(board: number[][]): number
  
  // Aggregate analysis
  analyzeBoard(board: number[][]): BoardMetrics
}

interface BoardMetrics {
  holes: number               // Count of empty cells with blocks above
  maxHeight: number           // Highest occupied row
  avgHeight: number           // Average column height
  bumpiness: number           // Sum of height differences between adjacent columns
  completedLines: number      // Number of lines that would be cleared
}
```

### Placement Evaluator

Evaluates all possible placements for a given piece and determines the optimal one.

```javascript
interface PlacementEvaluator {
  // Evaluation
  evaluatePlacement(board: number[][], piece: Piece, x: number, y: number, rotation: number): number
  findOptimalPlacement(board: number[][], piece: Piece): Placement
  
  // Scoring function
  scorePlacement(metrics: BoardMetrics): number
}

interface Placement {
  x: number                   // Column position
  y: number                   // Row position
  rotation: number            // Rotation state (0-3)
  score: number               // Evaluation score
}
```

### Suggestion Generator

Generates human-readable strategic advice based on board analysis.

```javascript
interface SuggestionGenerator {
  generateAdvice(gameState: GameState, optimalPlacement: Placement): string
  detectDangers(board: number[][]): string[]
}
```

### Accuracy Tracker

Tracks how closely player placements match AI recommendations.

```javascript
interface AccuracyTracker {
  recordPlacement(playerPlacement: Placement, optimalPlacement: Placement): void
  getAccuracy(): number       // Returns percentage (0-100)
  reset(): void
}
```

## Data Models

### Tetromino Definitions

Standard Tetris pieces with rotation states:

```javascript
const PIECES = {
  I: {
    shape: [
      [[0,0,0,0], [1,1,1,1], [0,0,0,0], [0,0,0,0]],  // 0°
      [[0,0,1,0], [0,0,1,0], [0,0,1,0], [0,0,1,0]],  // 90°
      [[0,0,0,0], [0,0,0,0], [1,1,1,1], [0,0,0,0]],  // 180°
      [[0,1,0,0], [0,1,0,0], [0,1,0,0], [0,1,0,0]]   // 270°
    ],
    color: 1  // Cyan
  },
  O: {
    shape: [
      [[0,1,1,0], [0,1,1,0], [0,0,0,0], [0,0,0,0]]   // All rotations same
    ],
    color: 2  // Yellow
  },
  T: {
    shape: [
      [[0,1,0,0], [1,1,1,0], [0,0,0,0], [0,0,0,0]],  // 0°
      [[0,1,0,0], [0,1,1,0], [0,1,0,0], [0,0,0,0]],  // 90°
      [[0,0,0,0], [1,1,1,0], [0,1,0,0], [0,0,0,0]],  // 180°
      [[0,1,0,0], [1,1,0,0], [0,1,0,0], [0,0,0,0]]   // 270°
    ],
    color: 3  // Purple
  },
  // S, Z, J, L pieces follow similar pattern...
};
```

### Board Representation

The game board is a 2D array where:
- 0 represents an empty cell
- 1-7 represent locked blocks of different colors
- Dimensions: 10 columns × 20 rows

### Color Palette

Win95-inspired color scheme:

```javascript
const COLORS = {
  background: '#008080',      // Teal (classic Win95 desktop)
  windowGray: '#C0C0C0',      // Silver gray
  darkShadow: '#808080',      // Dark gray for shadows
  lightHighlight: '#FFFFFF',  // White for highlights
  titleBar: '#000080',        // Navy blue
  
  // Tetromino colors
  pieces: [
    '#00FFFF',  // Cyan (I)
    '#FFFF00',  // Yellow (O)
    '#800080',  // Purple (T)
    '#00FF00',  // Green (S)
    '#FF0000',  // Red (Z)
    '#0000FF',  // Blue (J)
    '#FFA500'   // Orange (L)
  ]
};
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Valid piece spawning
*For any* game state, spawning a new piece should produce one of the seven valid tetromino types positioned at the top center of the board, and a valid next piece should be queued.
**Validates: Requirements 1.1, 1.2, 3.1**

### Property 2: Valid movement preserves board integrity
*For any* piece and board state, when a valid move (left, right, down) is executed, the piece position should change by exactly one cell in the intended direction, and invalid moves should leave the piece position unchanged.
**Validates: Requirements 1.3, 1.5**

### Property 3: Rotation cycles correctly
*For any* piece type, rotating four times should return the piece to its original orientation, and invalid rotations should be rejected without changing state.
**Validates: Requirements 1.4**

### Property 4: Hard drop reaches lowest valid position
*For any* piece and board state, executing a hard drop should move the piece to the lowest row where it can legally exist without collision.
**Validates: Requirements 1.6**

### Property 5: Piece locking triggers spawn
*For any* piece that cannot move down further, the game should lock the piece into the board and spawn a new piece.
**Validates: Requirements 1.8**

### Property 6: Line clearing removes complete rows
*For any* board state with one or more completely filled rows, clearing lines should remove those rows and shift all rows above downward by the appropriate number of positions.
**Validates: Requirements 2.1**

### Property 7: Scoring follows Tetris rules
*For any* number of lines cleared simultaneously (1-4), the score increase should match the standard Tetris scoring formula: (100, 300, 500, or 800) × current level.
**Validates: Requirements 2.2**

### Property 8: Level progression at line thresholds
*For any* game state, when the total lines cleared reaches a multiple of 10, the level should increment by one.
**Validates: Requirements 2.3**

### Property 9: Level affects fall speed
*For any* two game states with different levels, the higher level should have a shorter tick interval (faster falling speed).
**Validates: Requirements 2.4**

### Property 10: Ghost piece shows landing position
*For any* active piece and board state, the ghost piece position should be at the lowest valid row where the piece would land if hard dropped.
**Validates: Requirements 3.2, 3.3**

### Property 11: Board metrics calculation accuracy
*For any* board state, the calculated metrics (holes, height, bumpiness) should accurately reflect the board structure: holes are empty cells with blocks above, height is the maximum occupied row, and bumpiness is the sum of absolute height differences between adjacent columns.
**Validates: Requirements 5.1**

### Property 12: AI evaluates all valid placements
*For any* piece and board state, the AI should evaluate all possible combinations of positions and rotations, and the optimal placement should be a valid position on the board.
**Validates: Requirements 5.2**

### Property 13: Dangerous conditions trigger warnings
*For any* board state where the maximum height exceeds a danger threshold (e.g., 15 rows), the AI should generate a warning message.
**Validates: Requirements 5.4**

### Property 14: Accuracy tracking correctness
*For any* sequence of piece placements, the accuracy percentage should equal (optimal placements / total placements) × 100, where optimal placements are those matching the AI recommendation within a tolerance.
**Validates: Requirements 6.1, 6.2, 6.3, 6.4**

### Property 15: AI toggle preserves game state
*For any* game state, toggling the AI hints on or off should not modify the board, score, level, lines, or current piece state.
**Validates: Requirements 7.1, 7.2, 7.3**

### Property 16: Pause prevents game updates
*For any* game state, while paused, no piece movement, timer progression, or board changes should occur, and unpausing should restore normal gameplay.
**Validates: Requirements 8.1, 8.2, 8.4**

### Property 17: Game over detection
*For any* board state, if spawning a new piece would cause it to overlap with existing blocks, the game should enter a game over state and stop all gameplay.
**Validates: Requirements 9.1, 9.2**

### Property 18: Game reset restores initial state
*For any* game state, resetting the game should restore the board to empty, score to 0, level to 1, and lines to 0.
**Validates: Requirements 9.4**

## Error Handling

### Input Validation
- Invalid piece positions are rejected silently (piece remains in previous valid position)
- Out-of-bounds movements are prevented by collision detection
- Keyboard input during game over or pause states is handled appropriately

### AI Robustness
- If AI evaluation fails, the game continues without hints (graceful degradation)
- Invalid board states are detected and logged for debugging
- AI calculations are bounded to prevent infinite loops or excessive computation

### Rendering Errors
- Canvas rendering errors are caught and logged
- Missing or invalid piece types default to a safe fallback
- Color index out of bounds defaults to a neutral color

### Edge Cases
- Empty board: All AI metrics should return 0 or safe default values
- Full board: Game over should trigger before attempting to spawn
- Single cell gaps: AI should correctly identify as holes
- Level overflow: Level capped at reasonable maximum (e.g., 20)

## Testing Strategy

This project will use a dual testing approach combining unit tests and property-based tests to ensure comprehensive coverage.

### Unit Testing

Unit tests will verify specific examples and integration points:

- **Piece rotation examples**: Test that each piece type rotates correctly through all 4 orientations
- **Line clearing examples**: Test clearing 1, 2, 3, and 4 lines simultaneously
- **Scoring examples**: Verify score calculation for specific scenarios
- **Edge cases**: Empty board, full board, single-cell gaps
- **Game state transitions**: Start → Playing → Paused → Game Over → Reset
- **AI integration**: Verify AI functions are called at appropriate times

### Property-Based Testing

Property-based tests will verify universal properties across many randomly generated inputs. We will use **fast-check** (for JavaScript) as our property-based testing library.

**Configuration:**
- Each property test MUST run a minimum of 100 iterations
- Each test MUST be tagged with a comment referencing the design document property
- Tag format: `// Feature: ai-tetris-win95, Property {number}: {property_text}`
- Each correctness property MUST be implemented by a SINGLE property-based test

**Property Test Coverage:**

1. **Property 1 Test**: Generate random game states, spawn pieces, verify valid type and position
   - Tag: `// Feature: ai-tetris-win95, Property 1: Valid piece spawning`

2. **Property 2 Test**: Generate random pieces and boards, test movement in all directions
   - Tag: `// Feature: ai-tetris-win95, Property 2: Valid movement preserves board integrity`

3. **Property 3 Test**: Generate random piece types, rotate 4 times, verify return to original
   - Tag: `// Feature: ai-tetris-win95, Property 3: Rotation cycles correctly`

4. **Property 4 Test**: Generate random pieces and boards, verify hard drop reaches bottom
   - Tag: `// Feature: ai-tetris-win95, Property 4: Hard drop reaches lowest valid position`

5. **Property 5 Test**: Generate pieces at bottom, verify locking and spawn
   - Tag: `// Feature: ai-tetris-win95, Property 5: Piece locking triggers spawn`

6. **Property 6 Test**: Generate boards with complete rows, verify correct clearing
   - Tag: `// Feature: ai-tetris-win95, Property 6: Line clearing removes complete rows`

7. **Property 7 Test**: Generate random line clear counts (1-4), verify scoring formula
   - Tag: `// Feature: ai-tetris-win95, Property 7: Scoring follows Tetris rules`

8. **Property 8 Test**: Generate random line counts, verify level increments at multiples of 10
   - Tag: `// Feature: ai-tetris-win95, Property 8: Level progression at line thresholds`

9. **Property 9 Test**: Generate different levels, verify fall speed increases
   - Tag: `// Feature: ai-tetris-win95, Property 9: Level affects fall speed`

10. **Property 10 Test**: Generate random pieces and boards, verify ghost position
    - Tag: `// Feature: ai-tetris-win95, Property 10: Ghost piece shows landing position`

11. **Property 11 Test**: Generate random boards, verify metrics calculation
    - Tag: `// Feature: ai-tetris-win95, Property 11: Board metrics calculation accuracy`

12. **Property 12 Test**: Generate random pieces and boards, verify AI finds valid placement
    - Tag: `// Feature: ai-tetris-win95, Property 12: AI evaluates all valid placements`

13. **Property 13 Test**: Generate boards with varying heights, verify warnings at threshold
    - Tag: `// Feature: ai-tetris-win95, Property 13: Dangerous conditions trigger warnings`

14. **Property 14 Test**: Generate random placement sequences, verify accuracy calculation
    - Tag: `// Feature: ai-tetris-win95, Property 14: Accuracy tracking correctness`

15. **Property 15 Test**: Generate random game states, toggle AI, verify state unchanged
    - Tag: `// Feature: ai-tetris-win95, Property 15: AI toggle preserves game state`

16. **Property 16 Test**: Generate random game states, pause, verify no updates occur
    - Tag: `// Feature: ai-tetris-win95, Property 16: Pause prevents game updates`

17. **Property 17 Test**: Generate boards with top rows filled, verify game over detection
    - Tag: `// Feature: ai-tetris-win95, Property 17: Game over detection`

18. **Property 18 Test**: Generate random game states, reset, verify initial values
    - Tag: `// Feature: ai-tetris-win95, Property 18: Game reset restores initial state`

### Test Organization

```
tests/
├── unit/
│   ├── game-logic.test.js
│   ├── ai-assistant.test.js
│   └── rendering.test.js
└── property/
    ├── game-properties.test.js
    ├── ai-properties.test.js
    └── state-properties.test.js
```

### Testing Tools
- **Test Runner**: Jest or Mocha
- **Property Testing**: fast-check
- **Assertions**: Chai or Jest assertions
- **Coverage**: Istanbul/nyc

## Implementation Notes

### Performance Considerations
- AI evaluation should complete within 50ms to avoid gameplay lag
- Canvas rendering should target 60 FPS
- Board analysis should be memoized when possible

### Browser Compatibility
- Target modern browsers with ES6+ support
- Use Canvas API (widely supported)
- No external dependencies for maximum compatibility

### Accessibility
- Keyboard-only controls (no mouse required)
- High contrast Win95 color scheme aids visibility
- Clear visual feedback for all game states

### Future Enhancements
- Configurable AI difficulty (different evaluation weights)
- Replay system to review AI suggestions
- Multiple AI strategies (aggressive vs defensive)
- Touch controls for mobile devices
- Sound effects and music (optional Win95 sounds)
