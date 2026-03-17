# Shadow Workout System

## Current State
New project with no existing functionality.

## Requested Changes (Diff)

### Add
- User stats: Level and XP tracked in backend
- XP gain of 10 per completed workout
- Level up every 100 XP
- XP progress bar
- Three workout tasks: Pushups, Squats, Situps
- Complete buttons for each workout (+10 XP each)
- AI Coach panel with message based on level:
  - Level < 3: "You are still weak. Keep training."
  - Level 3-5: "You're improving. Don't stop."
  - Level > 5: "You are becoming stronger like Jin-Woo."
- Penalty system: if user skips a day, show "Penalty: Do 20 extra squats"
- Dark theme, purple glow UI, anime Solo Leveling style
- Mobile-friendly layout

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Generate Motoko backend with user XP/Level storage and completeWorkout/getStats queries
2. Build mobile-friendly React frontend with dark/purple glow theme
3. Wire AI Coach logic on frontend based on current level
4. Add penalty detection (if last workout was >24h ago, show penalty)
