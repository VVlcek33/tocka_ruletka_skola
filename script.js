const wheelCanvas = document.getElementById('wheelCanvas');
const ctx = wheelCanvas.getContext('2d');
const spinBtn = document.getElementById('spinBtn');
const nameInput = document.getElementById('nameInput');
const addNameForm = document.getElementById('addNameForm');
const namesList = document.getElementById('namesList');
const winnerModal = document.getElementById('winnerModal');
const winnerText = document.getElementById('winnerText');
const closeModalBtn = document.getElementById('closeModalBtn');

// Inicializační seznam jmen (aby nebylo kolo prázdné hned zezačátku)
let names = ['Karel', 'Jana', 'Petr', 'Eva', 'Tomáš', 'Lucie'];

// Wild North paleta (polární záře, sníh, led, noční les)
const colors = [
    '#f8fafc', /* Sníh */
    '#7dd3fc', /* Ledově modrá */
    '#0284c7', /* Tmavší modrá */
    '#0ea5e9', /* Tyrkys */
    '#22d3ee', /* Polární modrá */
    '#e2e8f0', /* Světle šedá */
    '#38bdf8', /* Aurora cyan */
    '#34d399', /* Aurora zelená */
    '#10b981', /* Tmavší zelená */
    '#6366f1', /* Polární fialová */
    '#818cf8', /* Mírná fialová */
    '#bae6fd'  /* Světlá ledová */
];

let currentRotation = 0; // V radiánech
let isSpinning = false;
let animationFrameId;

// Vykreslení celého kola
function drawWheel() {
    const width = wheelCanvas.width;
    const height = wheelCanvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 10; // 10px padding okraje

    // Vyčištění plátna (canvasu)
    ctx.clearRect(0, 0, width, height);

    // Vykreslení pozadí kola (pro hezčí okraje)
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 5, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fill();

    // Pokud nemáme žádná jména: vykreslíme prázdný stav
    if (names.length === 0) {
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(30, 41, 59, 1)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 24px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Přidej jména', 0, 0);
        ctx.restore();

        spinBtn.disabled = true;
        return;
    }

    // Máme-li jména, odblokujeme tlačítko
    spinBtn.disabled = false;

    // Úhel pro zobrazení jedné výseče (360° děleno počtem jmen) v Rad
    const sliceAngle = (2 * Math.PI) / names.length;

    // Smyčka pro všechny výseče
    for (let i = 0; i < names.length; i++) {
        const startAngle = currentRotation + i * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        // Vykreslení jedné výseče ("trojúhelníku")
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();

        // Zvolení barvy z palety 
        const colorIndex = i % colors.length;

        // Přidání jemného gradientu pro každou výseč pro 3D efekt
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        gradient.addColorStop(0, '#ffffff33'); // světlejší střed
        gradient.addColorStop(1, colors[colorIndex]);

        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = '#ffffff'; // bílé tenké okraje mezi dílky
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Vykreslení textu nad výsečí
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(startAngle + sliceAngle / 2); // natočení textu doprostřed výseče

        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        const fontSize = Math.max(16, Math.min(28, 180 / names.length));
        ctx.font = `bold ${fontSize}px Inter, sans-serif`;
        // Decentní stín
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = 3;

        ctx.fillText(names[i], radius - 20, 0);
        ctx.restore();
    }

    // Vnější stínový efekt okraje kola (vnitřní glow)
    const innerShadow = ctx.createRadialGradient(centerX, centerY, radius - 20, centerX, centerY, radius);
    innerShadow.addColorStop(0, 'rgba(0,0,0,0)');
    innerShadow.addColorStop(1, 'rgba(0,0,0,0.4)');

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.fillStyle = innerShadow;
    ctx.fill();

    // Vycentrovací tečka (ledový kovový střed)
    ctx.beginPath();
    ctx.arc(centerX, centerY, 22, 0, 2 * Math.PI);
    ctx.fillStyle = '#0f172a';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 10;
    ctx.fill();

    // Stříbrný prstenec
    ctx.beginPath();
    ctx.arc(centerX, centerY, 15, 0, 2 * Math.PI);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#94a3b8';
    ctx.stroke();

    // Malý čistý vnitřní bod (ledový)
    ctx.beginPath();
    ctx.arc(centerX, centerY, 5, 0, 2 * Math.PI);
    ctx.fillStyle = '#bae6fd';
    ctx.shadowBlur = 0; // reset
    ctx.fill();
}

// Aktualizace seznamu HTML elementů napravo (Seznam jmen)
function updateNamesList() {
    namesList.innerHTML = ''; // smažeme stávající prvky
    names.forEach((name, index) => {
        const li = document.createElement('li');
        li.className = 'name-item';

        const nameText = document.createElement('span');
        nameText.className = 'name-text';
        nameText.textContent = name;

        const removeBtn = document.createElement('button');
        removeBtn.className = 'remove-btn';
        removeBtn.innerHTML = '&times;';
        removeBtn.setAttribute('title', `Odstranit ${name}`);
        // Logika odstranění (jen pokud nestojíme / netočíme se)
        removeBtn.onclick = () => {
            if (!isSpinning) {
                names.splice(index, 1);
                updateNamesList();
                drawWheel();
            }
        };

        li.appendChild(nameText);
        li.appendChild(removeBtn);
        namesList.appendChild(li);
    });
}

// Handler pro modální HTML okno a input
function addName(e) {
    e.preventDefault();
    const newName = nameInput.value.trim();
    if (newName && !isSpinning) {
        names.push(newName);
        nameInput.value = '';
        updateNamesList();
        drawWheel();

        // Zarotování automaticky na konec pro lepší ux
        namesList.scrollTop = namesList.scrollHeight;
    }
}

// Easing pro efekt točení (čtvrtá mocnina => velmi pozvolný a dlouhý dojezd)
function easeOutQuart(t) {
    return 1 - (--t) * t * t * t;
}

// Výpočet kdo vyhrál na základě úhlu otočení v radiánech ("šipka je nahoře" 270stupňů => 1,5 Pi)
function getWinnerIndex(rotationRadians) {
    // Normalizované natočení
    let normalizedRotation = rotationRadians % (2 * Math.PI);
    if (normalizedRotation < 0) normalizedRotation += 2 * Math.PI;

    const sliceAngle = (2 * Math.PI) / names.length;
    const pointerAngle = 1.5 * Math.PI; // Ukazatel na "12 hodinách"

    // Zpětný výpočet pozice výseče k šipce
    let offsetAngle = pointerAngle - normalizedRotation;
    if (offsetAngle < 0) offsetAngle += 2 * Math.PI;

    const winnerIndex = Math.floor(offsetAngle / sliceAngle);
    return winnerIndex;
}

// Zpět radostné konfety
function fireConfetti() {
    if (typeof confetti === 'function') {
        const duration = 3000;
        const end = Date.now() + duration;

        (function frame() {
            confetti({
                particleCount: 5,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: colors.slice(0, 4)
            });
            confetti({
                particleCount: 5,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: colors.slice(0, 4)
            });

            if (Date.now() < end) {
                requestAnimationFrame(frame);
            }
        }());
    }
}

// Funkce na start rotace
function spin() {
    if (names.length === 0 || isSpinning) return;

    isSpinning = true;
    spinBtn.disabled = true;
    spinBtn.textContent = 'Točí se...';

    // Zablokování úprav během rotace
    nameInput.disabled = true;
    document.querySelectorAll('.remove-btn').forEach(btn => btn.disabled = true);

    // Náhodná délka (5-7 vteřin) a počet otáček (5-10)
    const spinDuration = 5000 + Math.random() * 2000;
    const spinSpins = 5 + Math.random() * 5;
    const totalRotation = spinSpins * 2 * Math.PI + Math.random() * 2 * Math.PI; // celé otočky a kousek 1 navíc

    const startRotation = currentRotation;
    const startTime = performance.now();

    // Loop
    function animate(currentTime) {
        const elapsed = currentTime - startTime;
        let progress = Math.min(elapsed / spinDuration, 1);

        // Přidání Easing animace na plynulost
        const easeProgress = easeOutQuart(progress);

        currentRotation = startRotation + (easeProgress * totalRotation);
        drawWheel(); // vykreslíme každý posun

        if (progress < 1) {
            animationFrameId = requestAnimationFrame(animate);
        } else {
            finishSpin();
        }
    }

    // Odstartujeme animaci
    animationFrameId = requestAnimationFrame(animate);
}

let currentWinnerIndex = -1;

// Konec rotace
function finishSpin() {
    isSpinning = false;
    spinBtn.disabled = false;
    spinBtn.textContent = 'Roztočit';
    nameInput.disabled = false;
    document.querySelectorAll('.remove-btn').forEach(btn => btn.disabled = false);

    // Kdo to vyhrál?
    const winnerIndex = getWinnerIndex(currentRotation);
    const winner = names[winnerIndex];
    currentWinnerIndex = winnerIndex;

    // Malé zpoždění modálního okna po dojezdu, wow dramatický efekt
    setTimeout(() => {
        winnerText.textContent = winner;
        winnerModal.classList.remove('hidden');
        fireConfetti();
    }, 400);
}

// Zavření modálu
function closeModal() {
    winnerModal.classList.add('hidden');

    if (currentWinnerIndex !== -1) {
        // Zabráníme animaci smazaného prvku, list se radši jen rovnou aktualizuje
        names.splice(currentWinnerIndex, 1);
        updateNamesList();
        drawWheel();
        currentWinnerIndex = -1;
    }
}

// Propojení událostí a tlačítek v prohlížeči
addNameForm.addEventListener('submit', addName);
spinBtn.addEventListener('click', spin);
closeModalBtn.addEventListener('click', closeModal);

// První naběhnutí render a zobrazení jmen na seznamu
updateNamesList();
drawWheel();
