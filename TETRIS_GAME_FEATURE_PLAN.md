# 🎮 Tetris Game Feature - Stardust Rewards System

## 📋 Executive Summary

This document outlines the complete plan for implementing a Tetris game feature that allows users to earn Stardust points through gameplay. The game will feature multiple difficulty levels, each offering random Stardust point rewards upon completion.

---

## 🎯 Objectives

1. **Engagement**: Provide users with an entertaining way to earn Stardust points
2. **Retention**: Increase user engagement and time spent on the platform
3. **Reward System**: Integrate gameplay rewards with the existing Stardust points system
4. **User Experience**: Create a fun, accessible game that doesn't require registration

---

## 🎮 Game Mechanics

### Core Gameplay

**Classic Tetris Rules:**
- 10x20 game board (10 columns, 20 rows)
- 7 different tetromino pieces (I, O, T, S, Z, J, L)
- Pieces fall from top to bottom
- Players can rotate, move left/right, and soft drop pieces
- Lines clear when a complete horizontal line is filled
- Game ends when pieces reach the top of the board

### Difficulty Levels

#### Level 1: Beginner (Easy)
- **Speed**: Slow fall rate (1 block per 800ms)
- **Starting Height**: Empty board
- **Reward Range**: 50-150 Stardust points
- **Completion Criteria**: Clear 10 lines
- **Description**: Perfect for new players to learn the game

#### Level 2: Intermediate (Medium)
- **Speed**: Medium fall rate (1 block per 500ms)
- **Starting Height**: 3 rows of random blocks
- **Reward Range**: 150-300 Stardust points
- **Completion Criteria**: Clear 20 lines
- **Description**: Moderate challenge with some starting obstacles

#### Level 3: Advanced (Hard)
- **Speed**: Fast fall rate (1 block per 300ms)
- **Starting Height**: 5 rows of random blocks
- **Reward Range**: 300-500 Stardust points
- **Completion Criteria**: Clear 30 lines
- **Description**: Fast-paced gameplay for experienced players

#### Level 4: Expert (Very Hard)
- **Speed**: Very fast fall rate (1 block per 200ms)
- **Starting Height**: 7 rows of random blocks
- **Reward Range**: 500-1000 Stardust points
- **Completion Criteria**: Clear 40 lines
- **Description**: Extreme challenge for Tetris masters

#### Level 5: Master (Extreme)
- **Speed**: Ultra fast fall rate (1 block per 100ms)
- **Starting Height**: 9 rows of random blocks
- **Reward Range**: 1000-2000 Stardust points
- **Completion Criteria**: Clear 50 lines
- **Description**: Ultimate challenge - only for the bravest players

### Scoring System

**Base Scoring:**
- Single line clear: 100 points
- Double line clear: 300 points
- Triple line clear: 500 points
- Tetris (4 lines): 800 points
- Soft drop: 1 point per block
- Hard drop: 2 points per block

**Score Multipliers:**
- Level 1: 1x multiplier
- Level 2: 1.5x multiplier
- Level 3: 2x multiplier
- Level 4: 2.5x multiplier
- Level 5: 3x multiplier

**Combo System:**
- Consecutive line clears: +50 points per combo
- Max combo bonus: +500 points

### Stardust Reward Calculation

**Base Reward Formula:**
```
Base Reward = (Level Base Reward) + (Score Bonus) + (Combo Bonus) + (Random Bonus)
```

**Components:**
1. **Level Base Reward**: Fixed range based on level (e.g., Level 1: 50-150)
2. **Score Bonus**: Score / 1000 (capped at 200 points)
3. **Combo Bonus**: (Max Combo × 10) (capped at 100 points)
4. **Random Bonus**: Random value between 0-50 points
5. **Completion Bonus**: +50 points for completing the level

**Example Calculation:**
- Level: 2 (Intermediate)
- Score: 15,000
- Max Combo: 5
- Random Bonus: 25

```
Base Reward: 150-300 (random: 225)
Score Bonus: min(15000/1000, 200) = 15
Combo Bonus: min(5×10, 100) = 50
Random Bonus: 25
Completion Bonus: 50
Total: 225 + 15 + 50 + 25 + 50 = 365 Stardust points
```

### Game Controls

**Keyboard Controls:**
- **Arrow Left / A**: Move piece left
- **Arrow Right / D**: Move piece right
- **Arrow Down / S**: Soft drop (faster fall)
- **Arrow Up / W**: Rotate piece clockwise
- **Space**: Hard drop (instant drop)
- **P**: Pause/Resume game
- **R**: Restart game (if game over)

**Touch Controls (Mobile):**
- **Swipe Left**: Move left
- **Swipe Right**: Move right
- **Swipe Down**: Soft drop
- **Tap**: Rotate
- **Long Press**: Hard drop

---

## 🗄️ Database Schema

### New Tables

#### 1. `tetris_game_sessions`

Tracks individual game sessions and their results.

```sql
CREATE TABLE tetris_game_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ip_address TEXT NOT NULL,
    level INTEGER NOT NULL CHECK (level >= 1 AND level <= 5),
    score INTEGER NOT NULL DEFAULT 0,
    lines_cleared INTEGER NOT NULL DEFAULT 0,
    max_combo INTEGER NOT NULL DEFAULT 0,
    game_duration INTEGER NOT NULL, -- Duration in seconds
    stardust_earned INTEGER NOT NULL DEFAULT 0,
    completed BOOLEAN NOT NULL DEFAULT false,
    game_state JSONB, -- Store final game state for replay/analysis
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_tetris_sessions_ip ON tetris_game_sessions(ip_address);
CREATE INDEX idx_tetris_sessions_created ON tetris_game_sessions(created_at DESC);
CREATE INDEX idx_tetris_sessions_level ON tetris_game_sessions(level);
```

#### 2. `stardust_transactions`

Tracks all Stardust point transactions (earned from games, spent on generations, etc.).

```sql
CREATE TABLE stardust_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ip_address TEXT NOT NULL,
    transaction_type TEXT NOT NULL CHECK (transaction_type IN ('earned', 'spent', 'reset')),
    amount INTEGER NOT NULL, -- Positive for earned, negative for spent
    source TEXT, -- 'tetris_level_1', 'tetris_level_2', etc., or 'generation', 'reset'
    reference_id UUID, -- Reference to game_session_id or generation_id
    balance_after INTEGER NOT NULL, -- Balance after this transaction
    metadata JSONB, -- Additional transaction metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_stardust_transactions_ip ON stardust_transactions(ip_address);
CREATE INDEX idx_stardust_transactions_created ON stardust_transactions(created_at DESC);
CREATE INDEX idx_stardust_transactions_type ON stardust_transactions(transaction_type);
```

#### 3. `stardust_balances`

Tracks current Stardust balance per IP address (separate from generation_points).

```sql
CREATE TABLE stardust_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ip_address TEXT NOT NULL UNIQUE,
    balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
    total_earned INTEGER NOT NULL DEFAULT 0,
    total_spent INTEGER NOT NULL DEFAULT 0,
    last_transaction_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX idx_stardust_balances_ip ON stardust_balances(ip_address);
```

### Modified Tables

#### 4. Update `generation_points` table

Add optional integration with Stardust system (for future use).

```sql
-- Optional: Add column to link generation_points with stardust_balances
ALTER TABLE generation_points 
ADD COLUMN IF NOT EXISTS stardust_balance_id UUID REFERENCES stardust_balances(id);
```

### Database Functions

#### Function: Calculate Stardust Reward

```sql
CREATE OR REPLACE FUNCTION calculate_stardust_reward(
    p_level INTEGER,
    p_score INTEGER,
    p_max_combo INTEGER,
    p_completed BOOLEAN
) RETURNS INTEGER AS $$
DECLARE
    base_min INTEGER;
    base_max INTEGER;
    base_reward INTEGER;
    score_bonus INTEGER;
    combo_bonus INTEGER;
    random_bonus INTEGER;
    completion_bonus INTEGER;
    total_reward INTEGER;
BEGIN
    -- Set base reward range based on level
    CASE p_level
        WHEN 1 THEN base_min := 50; base_max := 150;
        WHEN 2 THEN base_min := 150; base_max := 300;
        WHEN 3 THEN base_min := 300; base_max := 500;
        WHEN 4 THEN base_min := 500; base_max := 1000;
        WHEN 5 THEN base_min := 1000; base_max := 2000;
        ELSE base_min := 50; base_max := 150;
    END CASE;
    
    -- Random base reward within range
    base_reward := base_min + floor(random() * (base_max - base_min + 1));
    
    -- Score bonus (capped at 200)
    score_bonus := LEAST(p_score / 1000, 200);
    
    -- Combo bonus (capped at 100)
    combo_bonus := LEAST(p_max_combo * 10, 100);
    
    -- Random bonus (0-50)
    random_bonus := floor(random() * 51);
    
    -- Completion bonus
    completion_bonus := CASE WHEN p_completed THEN 50 ELSE 0 END;
    
    -- Calculate total
    total_reward := base_reward + score_bonus + combo_bonus + random_bonus + completion_bonus;
    
    RETURN total_reward;
END;
$$ LANGUAGE plpgsql;
```

#### Function: Award Stardust

```sql
CREATE OR REPLACE FUNCTION award_stardust(
    p_ip_address TEXT,
    p_amount INTEGER,
    p_source TEXT,
    p_reference_id UUID DEFAULT NULL
) RETURNS INTEGER AS $$
DECLARE
    v_balance_id UUID;
    v_new_balance INTEGER;
    v_transaction_id UUID;
BEGIN
    -- Get or create balance record
    INSERT INTO stardust_balances (ip_address, balance, total_earned)
    VALUES (p_ip_address, p_amount, p_amount)
    ON CONFLICT (ip_address) 
    DO UPDATE SET 
        balance = stardust_balances.balance + p_amount,
        total_earned = stardust_balances.total_earned + p_amount,
        last_transaction_at = now(),
        updated_at = now()
    RETURNING id, balance INTO v_balance_id, v_new_balance;
    
    -- Create transaction record
    INSERT INTO stardust_transactions (
        ip_address,
        transaction_type,
        amount,
        source,
        reference_id,
        balance_after
    ) VALUES (
        p_ip_address,
        'earned',
        p_amount,
        p_source,
        p_reference_id,
        v_new_balance
    ) RETURNING id INTO v_transaction_id;
    
    RETURN v_new_balance;
END;
$$ LANGUAGE plpgsql;
```

---

## 🏗️ Technical Architecture

### File Structure

```
app/
├── games/
│   ├── tetris/
│   │   ├── page.tsx                 # Main Tetris game page
│   │   └── components/
│   │       ├── TetrisGame.tsx       # Main game component
│   │       ├── GameBoard.tsx         # Game board rendering
│   │       ├── Tetromino.tsx         # Tetromino piece component
│   │       ├── GameStats.tsx         # Score, level, lines display
│   │       ├── GameControls.tsx      # Control instructions
│   │       ├── LevelSelector.tsx     # Level selection screen
│   │       ├── GameOverModal.tsx     # Game over screen with rewards
│   │       └── RewardDisplay.tsx     # Stardust reward animation
│
components/
├── games/
│   ├── tetris/
│   │   ├── useTetrisGame.ts         # Main game logic hook
│   │   ├── useGameControls.ts       # Keyboard/touch controls hook
│   │   ├── useGamePhysics.ts        # Piece movement and collision
│   │   ├── useLineClearing.ts       # Line clearing logic
│   │   └── useStardustRewards.ts    # Reward calculation hook
│
app/
├── api/
│   ├── tetris/
│   │   ├── start-game/
│   │   │   └── route.ts             # Start new game session
│   │   ├── end-game/
│   │   │   └── route.ts             # End game and award rewards
│   │   └── leaderboard/
│   │       └── route.ts             # Get leaderboard data
│
app/
├── actions/
│   └── tetris-actions.ts            # Server actions for Tetris
│
types/
├── tetris.ts                        # Tetris game types
├── stardust.ts                      # Stardust system types
```

### Component Architecture

#### 1. **TetrisGame Component** (Main Game Container)
- Manages game state
- Handles game loop and timing
- Coordinates between game logic and UI
- Manages level progression

#### 2. **GameBoard Component**
- Renders the 10x20 game grid
- Displays current piece, placed pieces, and ghost piece
- Handles visual effects (line clearing animation, etc.)

#### 3. **Tetromino Component**
- Renders individual tetromino pieces
- Handles piece rotation visualization
- Displays piece colors and shapes

#### 4. **GameStats Component**
- Displays current score, level, lines cleared
- Shows next piece preview
- Displays combo counter

#### 5. **LevelSelector Component**
- Level selection interface
- Shows level difficulty, rewards, and requirements
- Displays user's best scores per level

#### 6. **GameOverModal Component**
- Displays game over screen
- Shows final score and statistics
- Animates Stardust reward display
- Provides "Play Again" and "Back to Home" options

#### 7. **RewardDisplay Component**
- Animated Stardust points display
- Shows reward breakdown (base + bonuses)
- Confetti/celebration animation

### Custom Hooks

#### 1. **useTetrisGame Hook**
```typescript
interface UseTetrisGameReturn {
    board: number[][];
    currentPiece: Tetromino | null;
    nextPiece: Tetromino | null;
    score: number;
    level: number;
    linesCleared: number;
    combo: number;
    maxCombo: number;
    isPaused: boolean;
    isGameOver: boolean;
    startGame: (level: number) => void;
    pauseGame: () => void;
    resumeGame: () => void;
    resetGame: () => void;
    movePiece: (direction: 'left' | 'right' | 'down') => void;
    rotatePiece: () => void;
    hardDrop: () => void;
}
```

#### 2. **useGameControls Hook**
- Handles keyboard input
- Handles touch/swipe gestures
- Prevents default browser behavior
- Manages control state

#### 3. **useGamePhysics Hook**
- Piece falling logic
- Collision detection
- Piece placement
- Line clearing detection

#### 4. **useStardustRewards Hook**
- Calculates rewards based on game performance
- Calls API to award Stardust
- Handles reward display animation
- Updates balance display

---

## 🔌 API Endpoints

### 1. Start Game Session

**Endpoint:** `POST /api/tetris/start-game`

**Request Body:**
```typescript
{
    level: number; // 1-5
}
```

**Response:**
```typescript
{
    success: boolean;
    sessionId: string;
    level: number;
    startingHeight: number;
    fallSpeed: number;
}
```

### 2. End Game Session

**Endpoint:** `POST /api/tetris/end-game`

**Request Body:**
```typescript
{
    sessionId: string;
    score: number;
    linesCleared: number;
    maxCombo: number;
    gameDuration: number; // seconds
    completed: boolean;
    gameState: {
        board: number[][];
        finalLevel: number;
    };
}
```

**Response:**
```typescript
{
    success: boolean;
    stardustEarned: number;
    newBalance: number;
    rewardBreakdown: {
        baseReward: number;
        scoreBonus: number;
        comboBonus: number;
        randomBonus: number;
        completionBonus: number;
        total: number;
    };
}
```

### 3. Get Leaderboard

**Endpoint:** `GET /api/tetris/leaderboard?level=1&limit=10`

**Response:**
```typescript
{
    success: boolean;
    leaderboard: Array<{
        rank: number;
        score: number;
        linesCleared: number;
        level: number;
        stardustEarned: number;
        createdAt: string;
    }>;
}
```

### 4. Get Stardust Balance

**Endpoint:** `GET /api/stardust/balance`

**Response:**
```typescript
{
    success: boolean;
    balance: number;
    totalEarned: number;
    totalSpent: number;
    recentTransactions: Array<{
        type: 'earned' | 'spent';
        amount: number;
        source: string;
        createdAt: string;
    }>;
}
```

---

## 🎨 UI/UX Design

### Design Principles

1. **Retro Aesthetic**: Classic Tetris look with modern neon styling
2. **Responsive**: Works on desktop, tablet, and mobile
3. **Accessible**: Keyboard and touch controls
4. **Visual Feedback**: Clear animations and effects
5. **Reward Visibility**: Prominent Stardust reward display

### Color Scheme

- **Background**: Dark theme matching app design
- **Game Board**: Dark gray with neon borders
- **Tetromino Colors**:
  - I-piece: Cyan (#00FFFF)
  - O-piece: Yellow (#FFFF00)
  - T-piece: Purple (#800080)
  - S-piece: Green (#00FF00)
  - Z-piece: Red (#FF0000)
  - J-piece: Blue (#0000FF)
  - L-piece: Orange (#FFA500)
- **Stardust**: Cyan/Green gradient (matching app theme)

### Key Screens

#### 1. Level Selection Screen
- Grid of 5 level cards
- Each card shows:
  - Level number and name
  - Difficulty indicator
  - Reward range
  - Best score (if played before)
  - "Play" button
- Back button to home

#### 2. Game Screen
- Main game board (centered)
- Stats panel (left/right side):
  - Current score
  - Level
  - Lines cleared
  - Combo counter
  - Next piece preview
- Control hints (bottom)
- Pause button (top right)

#### 3. Game Over Screen
- Modal overlay
- Final statistics:
  - Final score
  - Lines cleared
  - Max combo
  - Game duration
- Stardust reward display:
  - Large animated number
  - Reward breakdown
  - Confetti animation
- Action buttons:
  - "Play Again"
  - "Try Different Level"
  - "Back to Home"

#### 4. Reward Animation
- Stardust points count up from 0
- Breakdown appears line by line
- Confetti/particles animation
- Sparkle effects
- Sound effects (optional)

---

## 🔄 Integration with Existing Systems

### Stardust Points Integration

**Current System:**
- Generation points are IP-based and reset hourly
- Used for rate limiting AI generations

**New System:**
- Stardust points are separate from generation points
- Earned through Tetris gameplay
- Can be used for:
  - Future: Purchasing extra generation points
  - Future: Unlocking premium features
  - Future: Special rewards

**Integration Points:**
1. **Display**: Show Stardust balance alongside Generation Points in header
2. **Earning**: Award Stardust after completing Tetris levels
3. **Storage**: Track in `stardust_balances` table
4. **Transactions**: Log all Stardust transactions

### Generation Points Display Update

Update `GenerationPointsDisplay.tsx` to show both:
- Generation Points (current system)
- Stardust Balance (new system)

```typescript
// Example display
<div className="flex items-center gap-4">
    <GenerationPointsDisplay /> {/* Existing */}
    <StardustBalanceDisplay />  {/* New */}
</div>
```

### Landing Page Integration

Update `GameBreakSection.tsx` to include Tetris game:
- Add Tetris game card alongside Space Invaders
- Show "Earn Stardust" badge on Tetris card
- Link to `/games/tetris`

---

## 🚀 Implementation Phases

### Phase 1: Core Game (Week 1-2)
- [ ] Set up database schema
- [ ] Create basic Tetris game component
- [ ] Implement game logic (piece movement, rotation, collision)
- [ ] Implement line clearing
- [ ] Basic UI and controls

### Phase 2: Levels & Rewards (Week 2-3)
- [ ] Implement level system
- [ ] Create level selector UI
- [ ] Implement reward calculation
- [ ] Create API endpoints for game sessions
- [ ] Implement Stardust awarding system

### Phase 3: Polish & Integration (Week 3-4)
- [ ] Add animations and effects
- [ ] Implement reward display
- [ ] Integrate with existing Stardust display
- [ ] Add leaderboard
- [ ] Mobile responsiveness
- [ ] Touch controls

### Phase 4: Testing & Optimization (Week 4)
- [ ] Gameplay testing
- [ ] Performance optimization
- [ ] Bug fixes
- [ ] User testing
- [ ] Documentation

---

## 📊 Success Metrics

### Engagement Metrics
- Number of games played per day
- Average session duration
- Level completion rates
- Return player rate

### Reward Metrics
- Total Stardust earned
- Average Stardust per game
- Distribution of rewards across levels
- Most popular level

### Technical Metrics
- Game load time
- Frame rate (target: 60 FPS)
- API response times
- Error rates

---

## 🔒 Security Considerations

### Anti-Cheat Measures
1. **Server-Side Validation**: All rewards calculated server-side
2. **Score Validation**: Validate scores are achievable
3. **Rate Limiting**: Limit games per IP per hour
4. **Session Validation**: Verify game sessions are legitimate

### Rate Limiting
- Max 10 games per hour per IP
- Max 5 games per level per hour
- Cooldown period after multiple games

### Data Privacy
- Store only IP addresses (no personal data)
- Anonymize leaderboard data
- Clear old game sessions after 30 days

---

## 🎯 Future Enhancements

### Short-term (Post-Launch)
1. **Daily Challenges**: Special challenges with bonus rewards
2. **Achievements**: Unlock achievements for milestones
3. **Power-ups**: Special abilities (slow time, clear line, etc.)
4. **Multiplayer**: Compete with other players

### Long-term
1. **Stardust Shop**: Spend Stardust on features/upgrades
2. **Tournaments**: Weekly/monthly competitions
3. **Custom Themes**: Unlockable game themes
4. **Statistics Dashboard**: Personal stats and progress
5. **Social Features**: Share scores, compete with friends

---

## 📝 Technical Notes

### Performance Optimization
- Use `requestAnimationFrame` for game loop
- Memoize game board rendering
- Optimize collision detection
- Lazy load game assets

### Browser Compatibility
- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Fallback for older browsers

### Accessibility
- Keyboard navigation
- Screen reader support
- High contrast mode
- Adjustable game speed

---

## ✅ Checklist

### Database
- [ ] Create `tetris_game_sessions` table
- [ ] Create `stardust_transactions` table
- [ ] Create `stardust_balances` table
- [ ] Create database functions
- [ ] Set up indexes
- [ ] Configure RLS policies

### Backend
- [ ] Create Tetris API routes
- [ ] Create Stardust API routes
- [ ] Implement server actions
- [ ] Add rate limiting
- [ ] Add validation

### Frontend
- [ ] Create Tetris game component
- [ ] Create game hooks
- [ ] Create UI components
- [ ] Implement controls
- [ ] Add animations
- [ ] Integrate with existing systems

### Testing
- [ ] Unit tests for game logic
- [ ] Integration tests for API
- [ ] E2E tests for game flow
- [ ] Performance testing
- [ ] Security testing

### Documentation
- [ ] API documentation
- [ ] Component documentation
- [ ] User guide
- [ ] Developer guide

---

## 🎉 Conclusion

This Tetris game feature will provide users with an engaging way to earn Stardust points while having fun. The multi-level system with random rewards ensures replayability, and the integration with the existing Stardust system creates a cohesive user experience.

The implementation follows the existing codebase patterns and architecture, ensuring maintainability and scalability for future enhancements.

