// Tetris Game Logic
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

const SHAPES = [
    [[1,1,1,1]], // I
    [[1,1],[1,1]], // O
    [[0,1,0],[1,1,1]], // T
    [[1,0,0],[1,1,1]], // L
    [[0,0,1],[1,1,1]], // J
    [[0,1,1],[1,1,0]], // S
    [[1,1,0],[0,1,1]]  // Z
];

const COLORS = [
    '#00ffff', // I - cyan
    '#ffff00', // O - yellow
    '#ff00ff', // T - magenta
    '#ff8800', // L - orange
    '#0000ff', // J - blue
    '#00ff00', // S - green
    '#ff0000'  // Z - red
];

class Tetris {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.nextCanvas = document.getElementById('nextCanvas');
        this.nextCtx = this.nextCanvas.getContext('2d');
        
        this.board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.gameOver = false;
        this.paused = false;
        
        this.currentPiece = null;
        this.nextPiece = null;
        this.dropCounter = 0;
        this.dropInterval = 1000;
        this.lastTime = 0;
        
        this.setupControls();
        this.generatePiece();
        this.generatePiece();
    }
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            if (this.gameOver) return;
            
            if (e.key === 'p' || e.key === 'P') {
                this.paused = !this.paused;
                return;
            }
            
            if (this.paused) return;
            
            switch(e.key) {
                case 'ArrowLeft':
                    this.move(-1);
                    break;
                case 'ArrowRight':
                    this.move(1);
                    break;
                case 'ArrowDown':
                    this.drop();
                    break;
                case 'ArrowUp':
                    this.rotate();
                    break;
                case ' ':
                    this.hardDrop();
                    break;
            }
        });
    }
    
    generatePiece() {
        if (!this.nextPiece) {
            const type = Math.floor(Math.random() * SHAPES.length);
            this.currentPiece = {
                shape: SHAPES[type],
                color: COLORS[type],
                x: Math.floor(COLS / 2) - 1,
                y: 0,
                type: type
            };
        } else {
            this.currentPiece = this.nextPiece;
            this.currentPiece.x = Math.floor(COLS / 2) - 1;
            this.currentPiece.y = 0;
        }
        
        const type = Math.floor(Math.random() * SHAPES.length);
        this.nextPiece = {
            shape: SHAPES[type],
            color: COLORS[type],
            type: type
        };
        
        if (this.collides()) {
            this.gameOver = true;
            document.getElementById('gameOver').classList.remove('hidden');
        }
        
        this.drawNext();
        
        // Notify AI of new piece
        if (window.aiAssistant) {
            window.aiAssistant.onNewPiece(this.currentPiece, this.nextPiece, this.board);
        }
    }
    
    collides(offsetX = 0, offsetY = 0, shape = this.currentPiece.shape) {
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x]) {
                    const newX = this.currentPiece.x + x + offsetX;
                    const newY = this.currentPiece.y + y + offsetY;
                    
                    if (newX < 0 || newX >= COLS || newY >= ROWS) {
                        return true;
                    }
                    if (newY >= 0 && this.board[newY][newX]) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    move(dir) {
        if (!this.collides(dir, 0)) {
            this.currentPiece.x += dir;
        }
    }
    
    rotate() {
        const rotated = this.currentPiece.shape[0].map((_, i) =>
            this.currentPiece.shape.map(row => row[i]).reverse()
        );
        
        if (!this.collides(0, 0, rotated)) {
            this.currentPiece.shape = rotated;
        }
    }
    
    drop() {
        if (!this.collides(0, 1)) {
            this.currentPiece.y++;
            this.dropCounter = 0;
        } else {
            this.merge();
            this.clearLines();
            this.generatePiece();
        }
    }
    
    hardDrop() {
        while (!this.collides(0, 1)) {
            this.currentPiece.y++;
        }
        this.merge();
        this.clearLines();
        this.generatePiece();
    }
    
    merge() {
        this.currentPiece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    const boardY = this.currentPiece.y + y;
                    const boardX = this.currentPiece.x + x;
                    if (boardY >= 0) {
                        this.board[boardY][boardX] = this.currentPiece.color;
                    }
                }
            });
        });
    }
    
    clearLines() {
        let linesCleared = 0;
        
        for (let y = ROWS - 1; y >= 0; y--) {
            if (this.board[y].every(cell => cell !== 0)) {
                this.board.splice(y, 1);
                this.board.unshift(Array(COLS).fill(0));
                linesCleared++;
                y++;
            }
        }
        
        if (linesCleared > 0) {
            this.lines += linesCleared;
            this.score += [40, 100, 300, 1200][linesCleared - 1] * this.level;
            this.level = Math.floor(this.lines / 10) + 1;
            this.dropInterval = Math.max(100, 1000 - (this.level - 1) * 100);
            
            this.updateDisplay();
            
            // Notify AI of line clear
            if (window.aiAssistant) {
                window.aiAssistant.onLinesCleared(linesCleared);
            }
        }
    }
    
    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        document.getElementById('lines').textContent = this.lines;
    }
    
    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw board
        this.board.forEach((row, y) => {
            row.forEach((color, x) => {
                if (color) {
                    this.drawBlock(x, y, color);
                }
            });
        });
        
        // Draw current piece
        if (this.currentPiece) {
            this.currentPiece.shape.forEach((row, y) => {
                row.forEach((value, x) => {
                    if (value) {
                        this.drawBlock(
                            this.currentPiece.x + x,
                            this.currentPiece.y + y,
                            this.currentPiece.color
                        );
                    }
                });
            });
        }
        
        // Draw ghost piece (AI hint)
        if (this.currentPiece && document.getElementById('aiEnabled').checked) {
            let ghostY = this.currentPiece.y;
            while (!this.collides(0, ghostY - this.currentPiece.y + 1)) {
                ghostY++;
            }
            
            this.currentPiece.shape.forEach((row, y) => {
                row.forEach((value, x) => {
                    if (value) {
                        this.drawGhostBlock(
                            this.currentPiece.x + x,
                            ghostY + y
                        );
                    }
                });
            });
        }
    }
    
    drawBlock(x, y, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        this.ctx.strokeStyle = '#333';
        this.ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
    }
    
    drawGhostBlock(x, y) {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
    }
    
    drawNext() {
        this.nextCtx.fillStyle = '#000';
        this.nextCtx.fillRect(0, 0, this.nextCanvas.width, this.nextCanvas.height);
        
        if (this.nextPiece) {
            const offsetX = (4 - this.nextPiece.shape[0].length) / 2;
            const offsetY = (4 - this.nextPiece.shape.length) / 2;
            
            this.nextPiece.shape.forEach((row, y) => {
                row.forEach((value, x) => {
                    if (value) {
                        this.nextCtx.fillStyle = this.nextPiece.color;
                        this.nextCtx.fillRect(
                            (x + offsetX) * 20,
                            (y + offsetY) * 20,
                            20, 20
                        );
                        this.nextCtx.strokeStyle = '#333';
                        this.nextCtx.strokeRect(
                            (x + offsetX) * 20,
                            (y + offsetY) * 20,
                            20, 20
                        );
                    }
                });
            });
        }
    }
    
    update(time = 0) {
        if (this.gameOver || this.paused) {
            requestAnimationFrame((t) => this.update(t));
            return;
        }
        
        const deltaTime = time - this.lastTime;
        this.lastTime = time;
        this.dropCounter += deltaTime;
        
        if (this.dropCounter > this.dropInterval) {
            this.drop();
        }
        
        this.draw();
        requestAnimationFrame((t) => this.update(t));
    }
}

// Global game instance
let game;

function startGame() {
    game = new Tetris();
    game.update();
}

function restartGame() {
    document.getElementById('gameOver').classList.add('hidden');
    startGame();
}

// Start game when page loads
window.addEventListener('load', startGame);
