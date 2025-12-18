# Implementation Plan

- [ ] 1. Set up project structure and tetromino definitions
  - Create tetromino shape definitions with all rotation states for I, O, T, S, Z, J, L pieces
  - Define color palette constants for Win95 styling and piece colors
  - Set up game constants (board dimensions, scoring values, level speeds)
  - _Requirements: 1.1, 4.2_

- [ ] 2. Implement core game state management
  - [ ] 2.1 Create game state object with board, pieces, score, level, lines, and flags
    - Initialize 20x10 board array
    - Implement piece spawning logic that selects random tetromino and positions at top center
    - Create next piece queue system
    - _Requirements: 1.1, 1.2, 3.1_

  - [ ]* 2.2 Write property test for piece spawning
    - **Property 1: Valid piece spawning**
    - **Validates: Requirements 1.1, 1.2, 3.1**

- [ ] 3. Implement collision detection and piece movement
  - [ ] 3.1 Create collision detection function to check if piece position is valid
    - Check board boundaries (0-9 columns, 0-19 rows)
    - Check for overlap with locked blocks
    - Handle piece shape array iteration
    - _Requirements: 1.3, 1.4_

  - [ ] 3.2 Implement piece movement functions (left, right, down)
    - Validate movement with collision detection
    - Update piece position only if valid
    - Return boolean indicating success/failure
    - _Requirements: 1.3, 1.5_

  - [ ]* 3.3 Write property test for valid movement
    - **Property 2: Valid movement preserves board integrity**
    - **Validates: Requirements 1.3, 1.5**

  - [ ] 3.4 Implement piece rotation function
    - Cycle through rotation states (0-3 for most pieces, 0 for O piece)
    - Validate rotation with collision detection
    - Implement wall kick if needed
    - _Requirements: 1.4_

  - [ ]* 3.5 Write property test for rotation
    - **Property 3: Rotation cycles correctly**
    - **Validates: Requirements 1.4**

  - [ ] 3.6 Implement hard drop function
    - Move piece down until collision detected
    - Lock piece at final position
    - _Requirements: 1.6_

  - [ ]* 3.7 Write property test for hard drop
    - **Property 4: Hard drop reaches lowest valid position**
    - **Validates: Requirements 1.6**

- [ ] 4. Implement piece locking and line clearing
  - [ ] 4.1 Create piece locking function
    - Transfer piece blocks to board array
    - Spawn new piece
    - Check for game over condition
    - _Requirements: 1.8, 9.1_

  - [ ]* 4.2 Write property test for piece locking
    - **Property 5: Piece locking triggers spawn**
    - **Validates: Requirements 1.8**

  - [ ] 4.3 Implement line clearing logic
    - Detect complete rows (all cells filled)
    - Remove complete rows
    - Shift rows above downward
    - Return count of cleared lines
    - _Requirements: 2.1_

  - [ ]* 4.4 Write property test for line clearing
    - **Property 6: Line clearing removes complete rows**
    - **Validates: Requirements 2.1**

- [ ] 5. Implement scoring and level progression
  - [ ] 5.1 Create scoring function
    - Calculate points based on lines cleared: 1=100, 2=300, 3=500, 4=800
    - Multiply by current level
    - Update score in game state
    - _Requirements: 2.2_

  - [ ]* 5.2 Write property test for scoring
    - **Property 7: Scoring follows Tetris rules**
    - **Validates: Requirements 2.2**

  - [ ] 5.3 Implement level progression
    - Track total lines cleared
    - Increment level every 10 lines
    - Update fall speed based on level
    - _Requirements: 2.3, 2.4_

  - [ ]* 5.4 Write property test for level progression
    - **Property 8: Level progression at line thresholds**
    - **Validates: Requirements 2.3**

  - [ ]* 5.5 Write property test for fall speed
    - **Property 9: Level affects fall speed**
    - **Validates: Requirements 2.4**

- [ ] 6. Implement ghost piece calculation
  - [ ] 6.1 Create ghost piece position calculator
    - Take current piece position and shape
    - Find lowest valid position by simulating downward movement
    - Return ghost Y coordinate
    - _Requirements: 3.2, 3.3_

  - [ ]* 6.2 Write property test for ghost piece
    - **Property 10: Ghost piece shows landing position**
    - **Validates: Requirements 3.2, 3.3**

- [ ] 7. Implement AI board analyzer
  - [ ] 7.1 Create board metrics calculation functions
    - Implement hole detection (empty cells with blocks above)
    - Calculate maximum height (highest occupied row)
    - Calculate bumpiness (sum of height differences between adjacent columns)
    - Calculate average height
    - _Requirements: 5.1_

  - [ ]* 7.2 Write property test for board metrics
    - **Property 11: Board metrics calculation accuracy**
    - **Validates: Requirements 5.1**

- [ ] 8. Implement AI placement evaluator
  - [ ] 8.1 Create placement evaluation function
    - Simulate placing piece at given position and rotation
    - Calculate resulting board metrics
    - Score placement using weighted heuristic (minimize holes and height, maximize line clears)
    - _Requirements: 5.2_

  - [ ] 8.2 Implement optimal placement finder
    - Iterate through all valid positions (0-9 columns)
    - Test all rotation states (0-3)
    - Find lowest valid Y for each combination
    - Return placement with best score
    - _Requirements: 5.2_

  - [ ]* 8.3 Write property test for AI placement evaluation
    - **Property 12: AI evaluates all valid placements**
    - **Validates: Requirements 5.2**

- [ ] 9. Implement AI suggestion and warning system
  - [ ] 9.1 Create danger detection function
    - Check if maximum height exceeds threshold (e.g., 15 rows)
    - Generate warning messages for dangerous conditions
    - _Requirements: 5.4_

  - [ ]* 9.2 Write property test for danger warnings
    - **Property 13: Dangerous conditions trigger warnings**
    - **Validates: Requirements 5.4**

  - [ ] 9.3 Implement strategic advice generator
    - Analyze current board state and optimal placement
    - Generate human-readable advice strings
    - Consider next piece in recommendations
    - _Requirements: 5.5_

- [ ] 10. Implement AI accuracy tracking
  - [ ] 10.1 Create accuracy tracker
    - Maintain counters for total and optimal placements
    - Compare player placement to AI recommendation (position and rotation within tolerance)
    - Calculate accuracy percentage
    - Provide reset function
    - _Requirements: 6.1, 6.2, 6.3, 6.4_

  - [ ]* 10.2 Write property test for accuracy tracking
    - **Property 14: Accuracy tracking correctness**
    - **Validates: Requirements 6.1, 6.2, 6.3, 6.4**

- [ ] 11. Implement game control features
  - [ ] 11.1 Create AI toggle function
    - Toggle aiEnabled flag in game state
    - Preserve all other game state (board, score, pieces)
    - _Requirements: 7.1, 7.2, 7.3_

  - [ ]* 11.2 Write property test for AI toggle
    - **Property 15: AI toggle preserves game state**
    - **Validates: Requirements 7.1, 7.2, 7.3**

  - [ ] 11.3 Implement pause/resume functionality
    - Toggle paused flag
    - Prevent game updates while paused
    - Allow resume to restore normal gameplay
    - _Requirements: 8.1, 8.2, 8.4_

  - [ ]* 11.4 Write property test for pause
    - **Property 16: Pause prevents game updates**
    - **Validates: Requirements 8.1, 8.2, 8.4**

  - [ ] 11.5 Implement game over detection
    - Check if new piece overlaps existing blocks on spawn
    - Set gameOver flag and stop gameplay
    - _Requirements: 9.1, 9.2_

  - [ ]* 11.6 Write property test for game over
    - **Property 17: Game over detection**
    - **Validates: Requirements 9.1, 9.2**

  - [ ] 11.7 Implement game reset function
    - Clear board to empty state
    - Reset score to 0, level to 1, lines to 0
    - Reset AI accuracy counters
    - Spawn initial pieces
    - _Requirements: 9.4_

  - [ ]* 11.8 Write property test for game reset
    - **Property 18: Game reset restores initial state**
    - **Validates: Requirements 9.4**

- [ ] 12. Checkpoint - Ensure all core game logic tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 13. Implement HTML structure with Win95 styling
  - [ ] 13.1 Create HTML layout
    - Build main game window container with Win95 title bar
    - Create canvas element for game board
    - Add next piece preview panel
    - Add score, level, lines display panels
    - Add AI stats panel
    - Add control buttons (New Game, AI Toggle, Pause)
    - _Requirements: 4.1, 4.3, 4.4_

  - [ ] 13.2 Implement Win95 CSS styling
    - Style window chrome with beveled borders
    - Apply Win95 color palette (silver gray, navy blue, white highlights, dark shadows)
    - Style buttons with 3D appearance
    - Style panels with inset borders
    - Add retro fonts (MS Sans Serif or similar)
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

- [ ] 14. Implement canvas rendering system
  - [ ] 14.1 Create board rendering function
    - Draw grid lines
    - Render locked blocks with piece colors
    - Apply Win95-style block appearance with borders
    - _Requirements: 1.1, 4.1_

  - [ ] 14.2 Implement piece rendering
    - Draw active piece at current position
    - Draw ghost piece with reduced opacity
    - Draw next piece in preview panel
    - _Requirements: 1.1, 3.2, 3.4, 3.1_

  - [ ] 14.3 Implement AI hint visualization
    - Highlight optimal placement position
    - Draw suggestion indicators
    - Display strategic advice text
    - Show warning messages for dangerous conditions
    - _Requirements: 5.3, 5.4, 5.5_

  - [ ] 14.4 Implement UI state rendering
    - Display score, level, lines
    - Display AI accuracy percentage
    - Show pause overlay when paused
    - Show game over overlay with final score
    - _Requirements: 2.5, 6.3, 8.3, 9.2_

  - [ ] 14.5 Create main render loop
    - Clear canvas each frame
    - Render all game elements in correct order
    - Update at 60 FPS
    - _Requirements: 4.5_

- [ ] 15. Implement input handling system
  - [ ] 15.1 Create keyboard event handlers
    - Map arrow keys to piece movement and rotation
    - Map space bar to hard drop
    - Map P key to pause toggle
    - Map button clicks to game controls
    - Prevent input during game over or pause (except unpause)
    - _Requirements: 1.3, 1.4, 1.5, 1.6, 8.1_

  - [ ] 15.2 Implement AI toggle button handler
    - Toggle AI enabled state on click
    - Update button visual state
    - _Requirements: 7.1, 7.2_

  - [ ] 15.3 Implement restart button handler
    - Call game reset function
    - Restart game loop
    - _Requirements: 9.3, 9.4_

- [ ] 16. Implement game loop and timing
  - [ ] 16.1 Create game tick function
    - Move piece down based on level speed
    - Lock piece if it can't move down
    - Clear lines and update score
    - Check for game over
    - _Requirements: 1.7, 1.8, 2.1, 2.2_

  - [ ] 16.2 Implement game loop with requestAnimationFrame
    - Call tick at appropriate intervals based on level
    - Call render every frame
    - Update AI suggestions when piece changes
    - Handle pause state
    - _Requirements: 1.7, 2.4, 8.2_

- [ ] 17. Integrate AI assistant with game loop
  - [ ] 17.1 Call AI analysis on game state changes
    - Analyze board when piece locks
    - Find optimal placement when new piece spawns
    - Update suggestions when piece moves (if AI enabled)
    - _Requirements: 5.1, 5.2_

  - [ ] 17.2 Track AI accuracy on piece placement
    - Compare player placement to optimal when piece locks
    - Update accuracy statistics
    - _Requirements: 6.1, 6.2_

  - [ ] 17.3 Conditionally render AI hints
    - Only show hints when AI is enabled
    - Hide hints when AI is disabled
    - _Requirements: 7.1, 7.2_

- [ ] 18. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 19. Polish and final integration
  - [ ] 19.1 Add smooth animations
    - Animate line clearing
    - Add piece lock delay for better feel
    - Smooth ghost piece updates

  - [ ] 19.2 Optimize performance
    - Memoize AI calculations where possible
    - Ensure AI evaluation completes within 50ms
    - Verify 60 FPS rendering

  - [ ] 19.3 Test complete gameplay flow
    - Play through multiple levels
    - Verify all controls work correctly
    - Test AI toggle during gameplay
    - Test pause/resume
    - Test game over and restart
    - _Requirements: All_
