/**
 * FIFA Match Day Prediction Arena - Interactive JS Logic
 */

// Global state for live votes
let votesData = {
    argentina: 6934,
    england: 5908,
    total: 12842
};

let countdownSeconds = 3 * 3600 + 14 * 60 + 28; // 3h 14m 28s

document.addEventListener('DOMContentLoaded', () => {
    initCountdown();
    initLiveTicker();
    updateProgressUI();
});

/**
 * 1. Live Countdown Clock
 */
function initCountdown() {
    const timerElement = document.getElementById('countdown-timer');
    if (!timerElement) return;

    setInterval(() => {
        if (countdownSeconds > 0) {
            countdownSeconds--;
            const hours = Math.floor(countdownSeconds / 3600);
            const minutes = Math.floor((countdownSeconds % 3600) / 60);
            const seconds = countdownSeconds % 60;

            timerElement.textContent = `${padZero(hours)}:${padZero(minutes)}:${padZero(seconds)}`;
        }
    }, 1000);
}

function padZero(num) {
    return num.toString().padStart(2, '0');
}

/**
 * 2. Team Quick Selection & Form Sync
 */
function selectTeamQuick(team) {
    const radioBtn = document.getElementById(`radio-${team}`);
    if (radioBtn) {
        radioBtn.checked = true;
        syncSelection(team);
        
        // Scroll smoothly to form
        const formSection = document.getElementById('predict-section');
        if (formSection) {
            formSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }
}

function syncSelection(team) {
    const argCard = document.getElementById('card-argentina');
    const engCard = document.getElementById('card-england');

    if (team === 'argentina') {
        argCard.style.boxShadow = '0 0 40px rgba(0, 210, 255, 0.6)';
        argCard.style.borderColor = 'var(--arg-primary)';
        engCard.style.boxShadow = '';
        engCard.style.borderColor = '';
    } else if (team === 'england') {
        engCard.style.boxShadow = '0 0 40px rgba(255, 30, 86, 0.6)';
        engCard.style.borderColor = 'var(--eng-primary)';
        argCard.style.boxShadow = '';
        argCard.style.borderColor = '';
    }
}

/**
 * 3. Update Community Progress UI
 */
function updateProgressUI() {
    const argPercentElem = document.getElementById('arg-percent');
    const engPercentElem = document.getElementById('eng-percent');
    const argProgress = document.getElementById('arg-progress');
    const engProgress = document.getElementById('eng-progress');
    const totalCountElem = document.getElementById('total-count');

    const total = votesData.argentina + votesData.england;
    const argPercent = Math.round((votesData.argentina / total) * 100);
    const engPercent = 100 - argPercent;

    if (argPercentElem) argPercentElem.textContent = `${argPercent}%`;
    if (engPercentElem) engPercentElem.textContent = `${engPercent}%`;
    if (argProgress) argProgress.style.width = `${argPercent}%`;
    if (engProgress) engProgress.style.width = `${engPercent}%`;
    if (totalCountElem) totalCountElem.textContent = `Total Votes: ${total.toLocaleString()}`;
}

/**
 * 4. Handle Form Submission & Generate VIP Ticket
 */
function handleFormSubmit(event) {
    event.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const phoneNumber = document.getElementById('phoneNumber').value.trim();
    const winnerChoice = document.querySelector('input[name="winnerChoice"]:checked')?.value;
    const argScore = document.getElementById('argScore')?.value || '2';
    const engScore = document.getElementById('engScore')?.value || '1';

    if (!fullName || !phoneNumber || !winnerChoice) {
        alert('Please fill out all required fields and select a winner.');
        return;
    }

    // Increment simulated vote count
    if (winnerChoice === 'argentina') {
        votesData.argentina += 1;
    } else {
        votesData.england += 1;
    }
    votesData.total += 1;
    updateProgressUI();

    // Add vote to live ticker
    appendTickerItem(fullName, winnerChoice, `${argScore}-${engScore}`);

    // Populate Modal Ticket
    const ticketName = document.getElementById('ticket-name');
    const ticketPhone = document.getElementById('ticket-phone');
    const ticketWinner = document.getElementById('ticket-winner');
    const ticketScore = document.getElementById('ticket-score');
    const ticketId = document.getElementById('ticket-id');
    const ticketBox = document.getElementById('vip-ticket-box');

    if (ticketName) ticketName.textContent = fullName;
    if (ticketPhone) {
        // Mask phone number slightly for VIP feel
        const masked = phoneNumber.length > 6 
            ? phoneNumber.slice(0, 4) + ' •••• ' + phoneNumber.slice(-4) 
            : phoneNumber;
        ticketPhone.textContent = masked;
    }
    if (ticketScore) ticketScore.textContent = `${argScore} - ${engScore}`;
    if (ticketId) ticketId.textContent = `ID: #FP-${Math.floor(1000 + Math.random() * 9000)}`;

    if (winnerChoice === 'argentina') {
        if (ticketWinner) ticketWinner.textContent = 'Argentina 🇦🇷';
        if (ticketBox) ticketBox.classList.remove('eng-theme');
    } else {
        if (ticketWinner) ticketWinner.textContent = 'England 🏴󠁧󠁢󠁥󠁮󠁧󠁿';
        if (ticketBox) ticketBox.classList.add('eng-theme');
    }

    // Launch Confetti Celebration
    launchConfetti();

    // Show Modal
    const modal = document.getElementById('ticket-modal');
    if (modal) {
        modal.classList.add('active');
    }
}

function closeModal() {
    const modal = document.getElementById('ticket-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

/**
 * 5. Live Prediction Stream Ticker
 */
const sampleNames = ["Marcus T.", "Elena V.", "Liam P.", "Santiago M.", "Chloe K.", "Gabriel F.", "Victoria S.", "James R."];
function initLiveTicker() {
    setInterval(() => {
        const randomName = sampleNames[Math.floor(Math.random() * sampleNames.length)];
        const randomTeam = Math.random() > 0.45 ? 'argentina' : 'england';
        const randomScore = randomTeam === 'argentina' 
            ? `${Math.floor(2 + Math.random()*2)}-${Math.floor(Math.random()*2)}`
            : `${Math.floor(Math.random()*2)}-${Math.floor(2 + Math.random()*2)}`;

        appendTickerItem(randomName, randomTeam, randomScore);
    }, 5500);
}

function appendTickerItem(name, team, score) {
    const ticker = document.getElementById('prediction-ticker');
    if (!ticker) return;

    const item = document.createElement('div');
    const isArg = team === 'argentina';
    item.className = `ticker-item ${isArg ? 'arg-item' : 'eng-item'}`;
    item.innerHTML = `
        <span class="ticker-avatar">${isArg ? '🇦🇷' : '🏴󠁧󠁢󠁥󠁮󠁧󠁿'}</span>
        <span class="ticker-text"><strong>${name}</strong> predicted <strong>${isArg ? 'Argentina' : 'England'}</strong> to win (${score})</span>
        <span class="ticker-time">Just now</span>
    `;

    ticker.insertBefore(item, ticker.firstChild);

    // Keep ticker items under 15
    if (ticker.children.length > 15) {
        ticker.removeChild(ticker.lastChild);
    }
}

/**
 * 6. Lightweight Canvas Confetti Celebration
 */
function launchConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#00d2ff', '#ff1e56', '#ffd700', '#ffffff', '#38bdf8'];

    for (let i = 0; i < 150; i++) {
        particles.push({
            x: canvas.width / 2,
            y: canvas.height / 2,
            vx: (Math.random() - 0.5) * 16,
            vy: (Math.random() - 0.7) * 16,
            size: Math.random() * 8 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            alpha: 1,
            rotation: Math.random() * 360,
            vRot: (Math.random() - 0.5) * 10
        });
    }

    function render() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let activeParticles = 0;

        particles.forEach(p => {
            if (p.alpha <= 0) return;
            activeParticles++;

            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.3; // Gravity
            p.alpha -= 0.008;
            p.rotation += p.vRot;

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rotation * Math.PI) / 180);
            ctx.globalAlpha = Math.max(p.alpha, 0);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            ctx.restore();
        });

        if (activeParticles > 0) {
            requestAnimationFrame(render);
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    render();
}

// Close modal on escape key
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
});
