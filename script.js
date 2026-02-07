// Game State
let gameState = {
    currentPosition: 0,
    targetPosition: 0,
    moves: 0,
    gameActive: false,
    visitedPositions: new Set([0]),
    path: [0],
};

// Dynamic Programming Solution
class FrogJumpDP {
    constructor(n) {
        this.n = n;
        this.minJumps = Array(n).fill(Infinity);
        this.ways = Array(n).fill(0);
        this.compute();
    }

    compute() {
        this.minJumps[0] = 0;
        this.ways[0] = 1;

        for (let i = 1; i < this.n; i++) {
            // Can reach position i from i-1 or i-2
            if (i >= 1 && this.minJumps[i - 1] !== Infinity) {
                this.minJumps[i] = Math.min(
                    this.minJumps[i],
                    this.minJumps[i - 1] + 1,
                );
            }

            if (i >= 2 && this.minJumps[i - 2] !== Infinity) {
                this.minJumps[i] = Math.min(
                    this.minJumps[i],
                    this.minJumps[i - 2] + 1,
                );
            }

            // Count ways to reach position i
            if (i >= 1) {
                this.ways[i] += this.ways[i - 1];
            }
            if (i >= 2) {
                this.ways[i] += this.ways[i - 2];
            }
        }
    }

    getMinJumpsToReach(position) {
        return this.minJumps[position] === Infinity
            ? -1
            : this.minJumps[position];
    }

    getWaysToReach(position) {
        return this.ways[position];
    }

    getOptimalPath() {
        const path = [this.n - 1];
        let current = this.n - 1;

        while (current > 0) {
            if (
                current >= 1 &&
                this.minJumps[current - 1] < this.minJumps[current]
            ) {
                current = current - 1;
            } else if (
                current >= 2 &&
                this.minJumps[current - 2] < this.minJumps[current]
            ) {
                current = current - 2;
            } else if (current >= 1) {
                current = current - 1;
            } else {
                current = current - 2;
            }
            path.unshift(current);
        }

        return path;
    }
}

let dpSolver = null;

// Initialize the game
function initGame() {
    const numSteps = parseInt(document.getElementById("numSteps").value);

    if (numSteps < 2) {
        alert("Please enter at least 2 lily pads");
        return;
    }

    gameState = {
        currentPosition: 0,
        targetPosition: numSteps - 1,
        moves: 0,
        gameActive: true,
        visitedPositions: new Set([0]),
        path: [0],
    };

    dpSolver = new FrogJumpDP(numSteps);

    renderGame();
    updateDPTable();
    updateGameInfo();
    updateButtonStates();

    document.getElementById("gameStatus").textContent = "🎮 Playing...";
    document.getElementById("gameStatus").style.color = "#4CAF50";
}

// Render the game board
function renderGame() {
    const gameBoard = document.getElementById("gameBoard");
    gameBoard.innerHTML = "";

    for (let i = 0; i <= gameState.targetPosition; i++) {
        const pad = document.createElement("div");
        pad.className = "lily-pad";
        pad.textContent = i;
        pad.id = `lily-pad-${i}`;

        if (i === gameState.currentPosition) {
            pad.classList.add("current");
        } else if (gameState.visitedPositions.has(i)) {
            pad.classList.add("visited");
        }

        if (i === gameState.targetPosition) {
            pad.classList.add("goal");
            pad.textContent = "🎯";
        }

        // Show reachable positions
        if (gameState.gameActive && i !== gameState.currentPosition) {
            const reachable1 = gameState.currentPosition + 1 === i;
            const reachable2 = gameState.currentPosition + 2 === i;

            if ((reachable1 || reachable2) && i <= gameState.targetPosition) {
                pad.classList.add("reachable");
            }
        }

        pad.addEventListener("click", () => handleLilyPadClick(i));
        gameBoard.appendChild(pad);
    }

    // Update frog position
    const frogPos = document.getElementById("frogPosition");
    const currentPad = document.getElementById(
        `lily-pad-${gameState.currentPosition}`,
    );
    if (currentPad) {
        const rect = currentPad.getBoundingClientRect();
        const container = document.getElementById("gameBoard").parentElement;
        const containerRect = container.getBoundingClientRect();
        frogPos.style.left = rect.left - containerRect.left + 15 + "px";
    }
}

// Handle lily pad click
function handleLilyPadClick(position) {
    if (!gameState.gameActive) return;

    const distance = position - gameState.currentPosition;

    if (distance === 1 || distance === 2) {
        jump(distance);
    }
}

// Jump function
function jump(distance) {
    if (!gameState.gameActive) return;

    const newPosition = gameState.currentPosition + distance;

    if (newPosition > gameState.targetPosition) {
        return;
    }

    gameState.currentPosition = newPosition;
    gameState.moves++;
    gameState.visitedPositions.add(newPosition);
    gameState.path.push(newPosition);

    renderGame();
    updateGameInfo();
    updateButtonStates();
    updateCurrentRowHighlight();

    // Check win condition
    if (gameState.currentPosition === gameState.targetPosition) {
        endGame(true);
    }
}

// Update button states
function updateButtonStates() {
    const jump1Btn = document.getElementById("jump1Btn");
    const jump2Btn = document.getElementById("jump2Btn");

    jump1Btn.disabled =
        !gameState.gameActive ||
        gameState.currentPosition + 1 > gameState.targetPosition;
    jump2Btn.disabled =
        !gameState.gameActive ||
        gameState.currentPosition + 2 > gameState.targetPosition;

    jump1Btn.onclick = () => {
        if (gameState.currentPosition + 1 <= gameState.targetPosition) {
            jump(1);
        }
    };

    jump2Btn.onclick = () => {
        if (gameState.currentPosition + 2 <= gameState.targetPosition) {
            jump(2);
        }
    };
}

// End game
function endGame(won) {
    gameState.gameActive = false;

    if (won) {
        const optimalJumps = dpSolver.getMinJumpsToReach(
            gameState.targetPosition,
        );
        const status = document.getElementById("gameStatus");
        status.textContent = `✅ You Won! (${gameState.moves} jumps)`;
        status.style.color = "#4CAF50";

        if (gameState.moves === optimalJumps) {
            status.textContent += " - OPTIMAL! 🏆";
        } else if (gameState.moves < optimalJumps * 1.5) {
            status.textContent += " - Great job! 👏";
        }
    }

    updateButtonStates();
}

// Update game info
function updateGameInfo() {
    document.getElementById("currentPos").textContent =
        gameState.currentPosition;
    document.getElementById("moveCount").textContent = gameState.moves;

    const optimalJumps = dpSolver.getMinJumpsToReach(gameState.targetPosition);
    const optimalPath = dpSolver.getOptimalPath();

    document.getElementById("minJumps").textContent = optimalJumps;
    document.getElementById("optimalPath").textContent =
        optimalPath.join(" → ");
}

// Update DP table
function updateDPTable() {
    const tableBody = document.getElementById("dpTableBody");
    tableBody.innerHTML = "";

    for (let i = 0; i <= gameState.targetPosition; i++) {
        const row = document.createElement("tr");

        if (i === gameState.currentPosition) {
            row.classList.add("current");
        }

        const posCell = document.createElement("td");
        posCell.textContent = i;
        row.appendChild(posCell);

        const minJumpsCell = document.createElement("td");
        const minJumps = dpSolver.getMinJumpsToReach(i);
        minJumpsCell.textContent = minJumps === -1 ? "∞" : minJumps;
        minJumpsCell.style.fontWeight = "bold";
        minJumpsCell.style.color = "#667eea";
        row.appendChild(minJumpsCell);

        const waysCell = document.createElement("td");
        waysCell.textContent = dpSolver.getWaysToReach(i);
        waysCell.style.color = "#764ba2";
        row.appendChild(waysCell);

        tableBody.appendChild(row);
    }
}

// Highlight current row in DP table
function updateCurrentRowHighlight() {
    const rows = document.querySelectorAll(".dp-table tbody tr");
    rows.forEach((row, index) => {
        row.classList.remove("current");
        if (index === gameState.currentPosition) {
            row.classList.add("current");
        }
    });
}

// Event Listeners
document.getElementById("startBtn").addEventListener("click", initGame);

document.getElementById("numSteps").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        initGame();
    }
});

// Initialize on page load
window.addEventListener("DOMContentLoaded", () => {
    const numSteps = parseInt(document.getElementById("numSteps").value);
    dpSolver = new FrogJumpDP(numSteps);
    updateDPTable();
});
