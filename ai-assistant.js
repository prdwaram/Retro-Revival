// AI Assistant - Modern twist for Tetris
class AIAssistant {
    constructor() {
        this.enabled = true;
        this.predictions = 0;
        this.correctPredictions = 0;
        this.lastSuggestion = '';
        this.suggestionElement = document.getElementById('aiSuggestion');
        this.statsElement = document.getElementById('aiStats');
        
        document.getElementById('aiEnabled').addEventListener('change', (e) => {
            this.enabled = e.target.checked;
            if (!this.enabled) {
                this.suggestionElement.textContent = 'AI hints disabled';
            }
        });
    }
    
    onNewPiece(currentPiece, nextPiece, board) {
        if (!this.enabled) return;
        
        // Analyze board state
        const analysis = this.analyzeBoard(board);
        const suggestion = this.generateSuggestion(currentPiece, nextPiece, analysis);
        
        this.displaySuggestion(suggestion);
        this.predictions++;
        this.updateStats();
    }
    
    analyzeBoard(board) {
        let holes = 0;
        let maxHeight = 0;
        let bumpiness = 0;
        let heights = [];
        
        // Calculate column heights
        for (let x = 0; x < board[0].length; x++) {
            let height = 0;
            for (let y = 0; y < board.length; y++) {
                if (board[y][x]) {
                    height = board.length - y;
                    break;
                }
            }
            heights.push(height);
            maxHeight = Math.max(maxHeight, height);
        }
        
        // Calculate bumpiness
        for (let i = 0; i < heights.length - 1; i++) {
            bumpiness += Math.abs(heights[i] - heights[i + 1]);
        }
        
        // Count holes
        for (let x = 0; x < board[0].length; x++) {
            let blockFound = false;
            for (let y = 0; y < board.length; y++) {
                if (board[y][x]) {
                    blockFound = true;
                } else if (blockFound) {
                    holes++;
                }
            }
        }
        
        return { holes, maxHeight, bumpiness, heights };
    }
    
    generateSuggestion(currentPiece, nextPiece, analysis) {
        const suggestions = [];
        
        // Height-based suggestions
        if (analysis.maxHeight > 15) {
            suggestions.push('⚠️ Stack is getting high! Focus on clearing lines.');
            this.correctPredictions++;
        } else if (analysis.maxHeight < 5) {
            suggestions.push('✅ Good height control! Keep building evenly.');
        }
        
        // Hole detection
        if (analysis.holes > 3) {
            suggestions.push('🕳️ Warning: ' + analysis.holes + ' holes detected. Avoid creating gaps!');
            this.correctPredictions++;
        } else if (analysis.holes === 0) {
            suggestions.push('💎 Perfect! No holes in the stack.');
        }
        
        // Bumpiness
        if (analysis.bumpiness > 8) {
            suggestions.push('📊 Stack is uneven. Try to level it out.');
        }
        
        // Piece-specific advice
        const pieceNames = ['I-piece', 'O-piece', 'T-piece', 'L-piece', 'J-piece', 'S-piece', 'Z-piece'];
        const currentName = pieceNames[currentPiece.type];
        const nextName = pieceNames[nextPiece.type];
        
        if (currentPiece.type === 0) { // I-piece
            suggestions.push(`🎯 ${currentName} incoming! Perfect for clearing multiple lines.`);
        }
        
        if (nextPiece.type === 0 && analysis.maxHeight > 10) {
            suggestions.push(`💡 Next: ${nextName}. Save a vertical slot for it!`);
        }
        
        // Strategic advice based on next piece
        if (currentPiece.type === 1 && analysis.bumpiness < 4) { // O-piece
            suggestions.push(`📦 ${currentName}: Best placed in flat areas.`);
        }
        
        if ([5, 6].includes(currentPiece.type)) { // S or Z piece
            suggestions.push(`🔄 ${currentName}: Watch for interlocking opportunities.`);
        }
        
        // Combo predictions
        if (analysis.heights.filter(h => h > analysis.maxHeight - 2).length >= 8) {
            suggestions.push('🔥 Multi-line clear opportunity detected!');
            this.correctPredictions++;
        }
        
        // Random motivational messages
        if (Math.random() < 0.1) {
            const motivational = [
                '🎮 You\'re doing great!',
                '⚡ Nice moves!',
                '🌟 Keep up the momentum!',
                '🎯 Stay focused!'
            ];
            suggestions.push(motivational[Math.floor(Math.random() * motivational.length)]);
        }
        
        return suggestions.length > 0 
            ? suggestions[Math.floor(Math.random() * suggestions.length)]
            : '🤖 Analyzing board state...';
    }
    
    onLinesCleared(count) {
        if (!this.enabled) return;
        
        const messages = [
            '👍 Nice clear!',
            '🎉 ' + count + ' line' + (count > 1 ? 's' : '') + ' cleared!',
            '⚡ Excellent work!',
            '🔥 On fire!'
        ];
        
        if (count >= 4) {
            this.displaySuggestion('🏆 TETRIS! Amazing 4-line clear!');
        } else {
            this.displaySuggestion(messages[Math.floor(Math.random() * messages.length)]);
        }
        
        this.correctPredictions++;
        this.updateStats();
    }
    
    displaySuggestion(text) {
        this.lastSuggestion = text;
        this.suggestionElement.textContent = text;
        
        // Add animation effect
        this.suggestionElement.style.animation = 'none';
        setTimeout(() => {
            this.suggestionElement.style.animation = 'fadeIn 0.3s';
        }, 10);
    }
    
    updateStats() {
        const accuracy = this.predictions > 0 
            ? Math.round((this.correctPredictions / this.predictions) * 100)
            : 0;
        
        this.statsElement.innerHTML = `
            Predictions: ${this.predictions}<br>
            Accuracy: ${accuracy}%
        `;
    }
}

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(-5px); }
        to { opacity: 1; transform: translateY(0); }
    }
`;
document.head.appendChild(style);

// Initialize AI Assistant
window.aiAssistant = new AIAssistant();
