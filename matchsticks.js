const matchsticksPile = document.getElementById('matchsticks-pile');
const matchsticksCount = document.getElementById('matchsticks-count');
const matchsticksStatus = document.getElementById('matchsticks-status');
const matchsticksMode = document.getElementById('matchsticks-mode');
const takeStickButtons = document.querySelectorAll('.take-stick-btn');
const restartMatchsticksButton = document.getElementById('restart-matchsticks');

const matchsticksGame = {
    remaining: 21,
    currentPlayer: 'human',
    mode: 'ai',
    twoPlayerTurn: 1,
    gameOver: false
};

function renderMatchsticksGame() {
    matchsticksCount.textContent = matchsticksGame.remaining;
    matchsticksPile.innerHTML = '';

    for (let i = 0; i < matchsticksGame.remaining; i += 1) {
        const stick = document.createElement('span');
        stick.className = 'matchstick';
        stick.setAttribute('aria-hidden', 'true');
        stick.style.setProperty('--stick-rotation', `${(i % 5) * 2 - 4}deg`);
        matchsticksPile.appendChild(stick);
    }

    const isHumanTurn = matchsticksGame.currentPlayer === 'human';
    takeStickButtons.forEach(button => {
        const amount = Number(button.dataset.take);
        button.disabled = matchsticksGame.gameOver || !isHumanTurn || amount > matchsticksGame.remaining;
    });
}

function setMatchsticksStatus(message) {
    matchsticksStatus.textContent = message;
}

function resetMatchsticksGame() {
    matchsticksGame.remaining = 21;
    matchsticksGame.currentPlayer = 'human';
    matchsticksGame.mode = matchsticksMode.value;
    matchsticksGame.twoPlayerTurn = 1;
    matchsticksGame.gameOver = false;
    setMatchsticksStatus('À toi de jouer. Retire 1 à 3 allumettes.');
    renderMatchsticksGame();
}

function finishMatchsticksGame(winner) {
    matchsticksGame.gameOver = true;
    setMatchsticksStatus(
        winner === 'human'
            ? 'Bravo, tu as gagné !'
            : winner === 'player2'
                ? 'Le joueur 2 a gagné !'
                : 'L’ordinateur a gagné. Recommence pour retenter ta chance.'
    );
    renderMatchsticksGame();
}

function computerMatchsticksTurn() {
    if (matchsticksGame.gameOver || matchsticksGame.remaining <= 0) return;

    const strategicMove = matchsticksGame.remaining % 4;
    const amount = Math.min(
        matchsticksGame.remaining,
        strategicMove === 0 ? Math.floor(Math.random() * 3) + 1 : strategicMove
    );

    matchsticksGame.remaining -= amount;
    if (matchsticksGame.remaining === 0) {
        finishMatchsticksGame('computer');
        return;
    }

    matchsticksGame.currentPlayer = 'human';
    setMatchsticksStatus(`L’ordinateur a retiré ${amount} allumette${amount > 1 ? 's' : ''}. À toi.`);
    renderMatchsticksGame();
}

function takeMatchsticks(amount) {
    if (matchsticksGame.gameOver || matchsticksGame.currentPlayer !== 'human') return;
    if (!Number.isInteger(amount) || amount < 1 || amount > 3 || amount > matchsticksGame.remaining) return;

    const winner = matchsticksGame.twoPlayerTurn === 2 ? 'player2' : 'human';
    matchsticksGame.remaining -= amount;
    if (matchsticksGame.remaining === 0) {
        finishMatchsticksGame(matchsticksGame.mode === 'two' ? winner : 'human');
        return;
    }

    if (matchsticksGame.mode === 'two') {
        matchsticksGame.twoPlayerTurn = matchsticksGame.twoPlayerTurn === 1 ? 2 : 1;
        setMatchsticksStatus(`Tour du ${matchsticksGame.twoPlayerTurn === 2 ? 'deuxième' : 'premier'} joueur.`);
        renderMatchsticksGame();
        return;
    }

    matchsticksGame.currentPlayer = 'computer';
    setMatchsticksStatus('L’ordinateur réfléchit…');
    renderMatchsticksGame();
    window.setTimeout(computerMatchsticksTurn, 550);
}

takeStickButtons.forEach(button => {
    button.addEventListener('click', () => takeMatchsticks(Number(button.dataset.take)));
});

restartMatchsticksButton.addEventListener('click', resetMatchsticksGame);
matchsticksMode.addEventListener('change', resetMatchsticksGame);
resetMatchsticksGame();