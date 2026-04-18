let targetMax = null;
let targetMin = null;
let gradMode23 = "max";
let gradMode24 = "max";
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

function resizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

/* ===== CONTROL DE CÁMARA ===== */
let scale = 50;
let offsetX = 0;
let offsetY = 0;

let isDragging = false;
let lastX, lastY;

canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    scale *= e.deltaY > 0 ? 0.9 : 1.1;
});

canvas.addEventListener("mousedown", (e) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
});

canvas.addEventListener("mouseup", () => isDragging = false);

canvas.addEventListener("mousemove", (e) => {
    if (isDragging) {
        offsetX += e.clientX - lastX;
        offsetY += e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
    }
});

/* ===== MODO ===== */
let mode = 39;
let x = 4;
let y = 2;
let trail = [];

function setMode(m) {
    mode = m;
    trail = [];

    targetMax = null;
    targetMin = null;

        document.getElementById("controls23").style.display =
        (m === 23) ? "block" : "none";

        document.getElementById("controls24").style.display =
        (m === 24) ? "block" : "none";

    if (m === 39 || m === 40) { x = 4; y = 2; }
    if (m === 41) { x = 3; y = 4; }
    if (m === 23) { x = 0; y = Math.PI / 4; }
    if (m === 24) { x = 5; y = 5; }
}
function setCustomMax() {
    let xVal = parseFloat(document.getElementById("maxX").value);
    let yVal = parseFloat(document.getElementById("maxY").value);

    if (!isNaN(xVal) && !isNaN(yVal)) {
        targetMax = { x: xVal, y: yVal };
        targetMin = null; // opcional: solo uno activo
    }
}

function setCustomMin() {
    let xVal = parseFloat(document.getElementById("minX").value);
    let yVal = parseFloat(document.getElementById("minY").value);

    if (!isNaN(xVal) && !isNaN(yVal)) {
        targetMin = { x: xVal, y: yVal };
        targetMax = null;
    }
}

function setGrad23(value) {
    gradMode23 = value;

    if (mode === 23) {
        x = 0;
        y = Math.PI / 4;
        trail = [];
    }
}

/* ===== CONVERSIÓN ===== */
function toScreen(x, y) {
    return {
        px: canvas.width / 2 + x * scale + offsetX,
        py: canvas.height / 2 - y * scale + offsetY
    };
}

/* ===== GRID ===== */
function drawGrid() {
    ctx.strokeStyle = "#1f2937";

    for (let i = -50; i <= 50; i++) {
        let { px } = toScreen(i, 0);
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, canvas.height);
        ctx.stroke();
    }

    for (let j = -50; j <= 50; j++) {
        let { py } = toScreen(0, j);
        ctx.beginPath();
        ctx.moveTo(0, py);
        ctx.lineTo(canvas.width, py);
        ctx.stroke();
    }
}

/* ===== EJES ===== */
function drawAxes() {
    ctx.strokeStyle = "#94a3b8";

    let { py } = toScreen(0, 0);
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(canvas.width, py);
    ctx.stroke();

    let { px } = toScreen(0, 0);
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, canvas.height);
    ctx.stroke();
}

function drawNumbers() {
    ctx.fillStyle = "#94a3b8";
    ctx.font = "12px Arial";

    // Números en eje X
    for (let i = -50; i <= 50; i++) {
        let { px, py } = toScreen(i, 0);

        if (i % 2 === 0) {
            ctx.fillText(i, px - 5, py + 15);
        }
    }

    // Números en eje Y
    for (let j = -50; j <= 50; j++) {
        let { px, py } = toScreen(0, j);

        if (j % 2 === 0) {
            ctx.fillText(j, px + 5, py + 3);
        }
    }
}

/* ===== GRADIENTES ===== */
function getGradient(x, y) {
    if (targetMax) {
        return {
            dx: -4 * (x - targetMax.x),
            dy: -2 * (y - targetMax.y)
        };
    }

    if (targetMin) {
        return {
            dx: 4 * (x - targetMin.x),
            dy: 2 * (y - targetMin.y)
        };
    }

    if (mode === 23) {
        return {
            dx: 2 * Math.exp(2 * x) * Math.sin(y),
            dy: Math.exp(2 * x) * Math.cos(y)
        };
    }

    if (mode === 24) {
        if (gradMode24 === "max") {
            return { dx: 30, dy: -20 };
        } else {
            return { dx: -30, dy: 20 };
        }
    }      

    if (mode === 39 || mode === 40) {
        return { dx: -4 * x, dy: -2 * y };
    }

    if (mode === 41) {
        return { dx: -12 * x, dy: -8 * y };
    }

    return { dx: 0, dy: 0 };
}

/* ===== MOVIMIENTO ===== */
function step() {
    let g = getGradient(x, y);
    let speed = 0.01;

    // 🔥 LIMITE DE VELOCIDAD (opción 3)
    let magnitude = Math.sqrt(g.dx * g.dx + g.dy * g.dy);
    let maxMag = 5;

    if (magnitude > maxMag) {
        g.dx = (g.dx / magnitude) * maxMag;
        g.dy = (g.dy / magnitude) * maxMag;
    }

    // ===== MOVIMIENTO =====
    if (mode === 23) {

        if (gradMode23 === "max") {
            x += g.dx * speed;
            y += g.dy * speed;
        } else {
            x -= g.dx * speed;
            y -= g.dy * speed;
        }

    } else if (mode === 24) {

        x += g.dx * speed;
        y += g.dy * speed;

    } else {
        x += g.dx * speed;
        y += g.dy * speed;
    }

    // 🔥 LIMITE DE POSICIÓN (opción 1)
    const limit = 10;

    x = Math.max(-limit, Math.min(limit, x));
    y = Math.max(-limit, Math.min(limit, y));

    // trail
    trail.push({ x, y });
    if (trail.length > 500) trail.shift();
}

/* ===== DIBUJOS ===== */
function drawTrail() {
    ctx.strokeStyle = "#22c55e";
    ctx.beginPath();

    trail.forEach((p, i) => {
        let { px, py } = toScreen(p.x, p.y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    });

    ctx.stroke();
}

function drawFly() {
    let { px, py } = toScreen(x, y);
    ctx.font = "20px Arial";
    ctx.fillText("🪰", px - 10, py + 10);
}

function drawGradientText() {
    let g = getGradient(x, y);

    let { px, py } = toScreen(x, y);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "14px Arial";

    let text = `∇f = (${g.dx.toFixed(2)}, ${g.dy.toFixed(2)})`;

    ctx.fillText(text, px + 15, py - 15);
}

function drawExplanation() {

    if (mode === 23 ) {
    ctx.fillText("Punto 24:", 20, 30);
    ctx.fillText("f(x,y) = e²x sen y ", 20, 50);
    ctx.fillText("Punto inicial: (0,π/4) ", 20, 70);
    ctx.fillText("Gradiente maximo: (1.41,0.71)", 20, 90);
    ctx.fillText("El mínimo está en (-1.41,-0.71)", 20, 110);
    }

    if (mode === 24 ) {
    ctx.fillText("Punto 23:", 20, 30);
    ctx.fillText("f(x,y)=xye x−y ", 20, 50);
    ctx.fillText("Punto inicial: (5,5) ", 20, 70);
    ctx.fillText("Gradiente maximo: (30, -20)", 20, 90);
    ctx.fillText("El mínimo está en (-30, 20)", 20, 110);
    }

    if (mode === 39 || mode === 40) {
    ctx.fillText("Punto 39/40:", 20, 30);
    ctx.fillText("t(x,y) = 5 + 2x² + y²", 20, 50);
    ctx.fillText("Punto inicial: (4,2)", 20, 70);
    ctx.fillText("Gradiente inicial: (16,4)", 20, 90);
    ctx.fillText("Se usa descenso por gradiente", 20, 110);
    ctx.fillText("El mínimo está en (0,0)", 20, 130);
    }

    if (mode !== 41) return;

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "14px Arial";

    let startX = 20;
    let startY = 30;

    // Gradiente inicial en (3,4)
    let g0x = -4 * 3;
    let g0y = -2 * 4;

    ctx.fillText("Punto 41:", startX, startY);
    ctx.fillText("t(x,y) = 100 - 2x² - y²", startX, startY + 20);
    ctx.fillText("Punto inicial: (3,4)", startX, startY + 40);
    ctx.fillText(`Gradiente inicial: (${g0x}, ${g0y})`, startX, startY + 60);
    ctx.fillText("El insecto sigue el gradiente hasta (0,0) que es el punto máximo del gradiente", startX, startY + 80);
}

/* ===== LOOP ===== */
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    step();

    drawGrid();
    drawAxes();
    drawNumbers();
    drawTrail();
    drawFly();
    drawGradientText();
    drawExplanation();

    requestAnimationFrame(animate);
}

setMode(39);
animate();