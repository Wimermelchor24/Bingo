// ====== ESTADO DE LA APLICACIÓN ======
let calledNumbers = [];
let availableNumbers = [];

const LETTERS = ['B', 'I', 'N', 'G', 'O'];
const BINGO_RANGES = {
    'B': { min: 1, max: 15 },
    'I': { min: 16, max: 30 },
    'N': { min: 31, max: 45 },
    'G': { min: 46, max: 60 },
    'O': { min: 61, max: 75 }
};

// ====== INICIALIZACIÓN ======
document.addEventListener('DOMContentLoaded', () => {
    initGame();
    setupEventListeners();
    generateCards(4); // Generar 4 por defecto al inicio
});

function setupEventListeners() {
    document.getElementById('draw-btn').addEventListener('click', drawNumber);
    document.getElementById('reset-game-btn').addEventListener('click', initGame);
    document.getElementById('generate-btn').addEventListener('click', () => {
        const count = parseInt(document.getElementById('card-count').value) || 1;
        generateCards(count);
    });
}

// ====== NAVEGACIÓN ======
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabId).classList.add('active');
    event.currentTarget.classList.add('active');
}

// ====== LÓGICA DEL JUEGO ======
function initGame() {
    calledNumbers = [];
    availableNumbers = [];
    for (let i = 1; i <= 75; i++) {
        availableNumbers.push(i);
    }
    
    // Resetear UI
    document.getElementById('current-letter').innerText = '?';
    document.getElementById('current-number').innerText = '--';
    document.getElementById('recent-list').innerHTML = '';
    
    buildBoard();
}

function buildBoard() {
    const boardContainer = document.getElementById('bingo-board');
    boardContainer.innerHTML = '';
    
    LETTERS.forEach(letter => {
        const row = document.createElement('div');
        row.className = 'board-row';
        
        const letterCell = document.createElement('div');
        letterCell.className = 'row-letter';
        letterCell.innerText = letter;
        row.appendChild(letterCell);
        
        const range = BINGO_RANGES[letter];
        for (let i = range.min; i <= range.max; i++) {
            const cell = document.createElement('div');
            cell.className = `board-cell cell-${i}`;
            cell.innerText = i;
            cell.id = `board-num-${i}`;
            row.appendChild(cell);
        }
        
        boardContainer.appendChild(row);
    });
}

function drawNumber() {
    if (availableNumbers.length === 0) {
        alert("¡Todos los números han sido cantados!");
        return;
    }
    
    // Quitar animaciones recientes anteriores
    document.querySelectorAll('.board-cell.recent').forEach(el => el.classList.remove('recent'));
    
    const randomIndex = Math.floor(Math.random() * availableNumbers.length);
    const number = availableNumbers.splice(randomIndex, 1)[0];
    calledNumbers.unshift(number); // Agregar al inicio
    
    const letter = getLetterForNumber(number);
    
    // Actualizar Ánfora (bola actual)
    document.getElementById('current-letter').innerText = letter;
    document.getElementById('current-number').innerText = number;
    
    // Actualizar Tablero
    const boardCell = document.getElementById(`board-num-${number}`);
    boardCell.classList.add('called');
    boardCell.classList.add('recent');
    
    // Actualizar Historial
    updateRecentList(letter, number);
}

function getLetterForNumber(num) {
    if (num <= 15) return 'B';
    if (num <= 30) return 'I';
    if (num <= 45) return 'N';
    if (num <= 60) return 'G';
    return 'O';
}

function updateRecentList(letter, number) {
    const list = document.getElementById('recent-list');
    const ball = document.createElement('div');
    ball.className = 'recent-ball';
    ball.innerText = `${letter}${number}`;
    
    // Insertar al principio y mantener un máximo de 5-10
    list.insertBefore(ball, list.firstChild);
    
    if (list.children.length > 10) {
        list.removeChild(list.lastChild);
    }
}

// ====== LÓGICA DEL GENERADOR DE CARTILLAS ======

function generateCards(count) {
    const container = document.getElementById('cards-container');
    container.innerHTML = '';
    
    for (let i = 0; i < count; i++) {
        const serialNumber = 'BGO-' + Math.random().toString(36).substr(2, 6).toUpperCase() + '-' + i;
        const cardData = generateCardData();
        const cardElement = createCardElement(cardData, serialNumber);
        container.appendChild(cardElement);
        
        // Generar QR después de añadir al DOM (qrcode.js lo requiere así)
        new QRCode(document.getElementById(`qr-${serialNumber}`), {
            // Este texto/link es lo que lee el QR, puedes cambiarlo si después construyes algo para que validen online.
            text: `https://tusitio.com/verify?id=${serialNumber}`,
            width: 60,
            height: 60,
            colorDark : "#000000",
            colorLight : "#ffffff",
            correctLevel : QRCode.CorrectLevel.L
        });
    }
}

function generateCardData() {
    const card = {};
    LETTERS.forEach(letter => {
        const range = BINGO_RANGES[letter];
        const nums = [];
        // Generar números posibles para esta letra
        for (let i = range.min; i <= range.max; i++) nums.push(i);
        
        // Seleccionar 5 al azar
        const colNums = [];
        for (let j = 0; j < 5; j++) {
            const idx = Math.floor(Math.random() * nums.length);
            colNums.push(nums.splice(idx, 1)[0]);
        }
        card[letter] = colNums.sort((a,b) => a - b);
    });
    return card;
}

function createCardElement(data, serial) {
    const card = document.createElement('div');
    card.className = 'bingo-card';
    
    const headerHTML = `
        <div class="card-header">
            <div class="card-info">
                <strong>BINGO PRO</strong>
                <span>ID: ${serial}</span>
            </div>
            <div id="qr-${serial}" class="qr-code"></div>
        </div>
        <div class="card-title-grid">
            <span>B</span><span>I</span><span>N</span><span>G</span><span>O</span>
        </div>
    `;
    
    let gridHTML = '<div class="card-grid">';
    
    // Las filas y columnas van así: grid-template-columns
    for (let row = 0; row < 5; row++) {
        LETTERS.forEach(letter => {
            if (letter === 'N' && row === 2) {
                // Espacio Libre
                gridHTML += `<div class="card-cell free">FREE</div>`;
            } else {
                gridHTML += `<div class="card-cell">${data[letter][row]}</div>`;
            }
        });
    }
    gridHTML += '</div>';
    
    card.innerHTML = headerHTML + gridHTML;
    return card;
}
