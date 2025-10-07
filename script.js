document.addEventListener('DOMContentLoaded', () => {
    const puzzleContainer = document.getElementById('puzzle-container');
    const newGameBtn = document.getElementById('new-game-btn');
    const bgMusic = document.getElementById('bg-music');
    const moveSound = document.getElementById('move-sound');
    const invalidSound = document.getElementById('invalid-sound');

    const boardSize = 4; // For a 4x4 puzzle, 15 tiles + 1 empty space
    let currentBoardState = []; // This will hold the values (alphabets or empty string) in their current order
    let emptyTileCurrentIndex; // The index of the empty spot in currentBoardState

    // --- Sound Management ---
    let hasInteracted = false;
    document.body.addEventListener('click', () => {
        if (!hasInteracted) {
            bgMusic.volume = 0.3;
            bgMusic.play().catch(e => console.log("Background music play failed:", e));
            hasInteracted = true;
        }
    }, { once: true });

    function playMoveSound() {
        moveSound.currentTime = 0;
        moveSound.play().catch(e => console.log("Move sound play failed:", e));
    }

    function playInvalidSound() {
        invalidSound.currentTime = 0;
        invalidSound.play().catch(e => console.log("Invalid sound play failed:", e));
    }

 function generateRandomAlphabets(count) {
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        if (count > alphabet.length) {
            console.error("Cannot generate more alphabets than available in the alphabet!");
            return [];
        }

        // Determine a random starting index for our sequential set
        // We need 'count' alphabets, so the starting index cannot be too close to the end
        const maxStartIndex = alphabet.length - count;
        const startIndex = Math.floor(Math.random() * (maxStartIndex + 1));

        let chosenAlphabets = [];
        for (let i = 0; i < count; i++) {
            chosenAlphabets.push(alphabet[startIndex + i]);
        }
        return chosenAlphabets;
    }
    function createPuzzle() {
        puzzleContainer.innerHTML = ''; // Clear previous tiles

        const alphabetValues = generateRandomAlphabets(boardSize * boardSize - 1);
        let tileValues = [...alphabetValues, '']; // Add empty space

        // Fisher-Yates shuffle
        for (let i = tileValues.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [tileValues[i], tileValues[j]] = [tileValues[j], tileValues[i]];
        }

        currentBoardState = tileValues; // Store the shuffled state
        renderPuzzle(); // Render based on this state
    }

    function renderPuzzle() {
        puzzleContainer.innerHTML = ''; // Clear previous DOM elements

        currentBoardState.forEach((value, index) => {
            const tile = document.createElement('div');
            tile.classList.add('puzzle-tile');
            tile.textContent = value;
            tile.dataset.value = value; // Store the alphabet value
            tile.dataset.currentPosition = index; // Store its current position in the array

            // Calculate CSS position based on its current index
            tile.style.left = `${(index % boardSize) * 100}px`;
            tile.style.top = `${Math.floor(index / boardSize) * 100}px`;

            if (value === '') {
                tile.classList.add('empty-tile');
                emptyTileCurrentIndex = index; // Keep track of the empty spot's current index
            } else {
                // Attach click listener, passing its *current* position
                tile.addEventListener('click', () => handleTileClick(index));
            }
            puzzleContainer.appendChild(tile);
        });
    }

    // --- Game Logic ---
    function isValidMove(clickedTileIndex) {
        const rowClicked = Math.floor(clickedTileIndex / boardSize);
        const colClicked = clickedTileIndex % boardSize;
        const rowEmpty = Math.floor(emptyTileCurrentIndex / boardSize);
        const colEmpty = emptyTileCurrentIndex % boardSize;

        const isHorizontal = rowClicked === rowEmpty && Math.abs(colClicked - colEmpty) === 1;
        const isVertical = colClicked === colEmpty && Math.abs(rowClicked - rowEmpty) === 1;

        return isHorizontal || isVertical;
    }

    function handleTileClick(clickedTileIndex) {
        if (isValidMove(clickedTileIndex)) {
            // Logically swap the values in the currentBoardState array
            [currentBoardState[clickedTileIndex], currentBoardState[emptyTileCurrentIndex]] =
            [currentBoardState[emptyTileCurrentIndex], currentBoardState[clickedTileIndex]];

            // Update empty tile index
            emptyTileCurrentIndex = clickedTileIndex;

            // Re-render the puzzle to reflect the new state and trigger CSS transitions
            renderPuzzle();
            playMoveSound();
            // TODO: Check for win condition
        } else {
            playInvalidSound();
        }
    }

    // --- Event Listeners ---
    newGameBtn.addEventListener('click', () => {
        createPuzzle();
        if (hasInteracted && bgMusic.paused) {
            bgMusic.play().catch(e => console.log("Background music play failed on new game:", e));
        }
    });

    // Initial setup
    createPuzzle();
});