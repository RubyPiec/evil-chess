# ~~Evil~~ Chess

It's just chess, actually. Making chess is hard.<br>Made entirely with the base JS canvas for [Mipmap](https://mipmap.hackclub.com)

# Features!

## Pieces

### Pawn
- Moves forward 1 or 2 squares on its first turn
- Moves forward 1 square every turn afterwards
- Captures diagonally 1 square forwards
- When another pawn lands next to it during its first move (and it moves 2 squares forwards), it can perform _en passant_ and capture it

### Knight
- Moves and captures in an L shape
- Jumps over pieces

### Bishop
- Moves and captures diagonally

### Rook
- Moves and captures orthogonally

### Queen
- Moves and captures diagonally and orthogonally

### King 
- Moves and captures 1 square in all 8 directions
- Can _castle_ and move 2 squares if there are no pieces between the king and rook and neither of them have moved this game.<br>The rook will also move to the side of the king once this happens.
- If the king is attacked, it must be protected.

## Other

### Move history
A comprehensive list of every move that's been done so far!

# Non-features

### Checkmate
- The very concept of checkmate has not been implemented. You cannot win. Figuring out whether you're checkmated is an exercise left to the player.

### Draw
- You can't draw either. There is simply no win condition.
