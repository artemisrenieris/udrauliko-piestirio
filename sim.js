const canvas = document.getElementById("simCanvas");
const ctx = canvas.getContext("2d");

const forceSlider = document.getElementById("forceSlider");
const area1Slider = document.getElementById("area1Slider");
const area2Slider = document.getElementById("area2Slider");
const markersBtn = document.getElementById("markersBtn");

const forceValue = document.getElementById("forceValue");
const area1Value = document.getElementById("area1Value");
const area2Value = document.getElementById("area2Value");
const pressureValue = document.getElementById("pressureValue");
const ratioValue = document.getElementById("ratioValue");
const force2Value = document.getElementById("force2Value");
const gainText = document.getElementById("gainText");

const state = {
  forceTarget: Number(forceSlider.value),
  force1: Number(forceSlider.value),
  A1cm2: Number(area1Slider.value),
  A2cm2: Number(area2Slider.value),
  showMarkers: false,
  lastTime: null
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function compute() {
  const A1 = state.A1cm2 * 1e-4;
  const A2 = state.A2cm2 * 1e-4;
  const p = state.force1 / A1;
  const ratio = A2 / A1;
  const F2 = p * A2;
  return { p, ratio, F2 };
}

function updateReadouts() {
  const { p, ratio, F2 } = compute();

  forceValue.textContent = state.forceTarget.toFixed(0);
  area1Value.textContent = state.A1cm2.toFixed(1);
  area2Value.textContent = state.A2cm2.toFixed(1);

  pressureValue.textContent = p.toFixed(0);
  ratioValue.textContent = ratio.toFixed(2);
  force2Value.textContent = F2.toFixed(1);

  gainText.textContent = `F₂ = ${state.force1.toFixed(1)} × ${ratio.toFixed(2)} = ${F2.toFixed(1)} N`;
}

function drawArrow(x, y, dx, dy, color, label) {
  if (Math.hypot(dx, dy) < 1) {
    return;
  }

  const tipX = x + dx;
  const tipY = y + dy;

  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  const angle = Math.atan2(dy, dx);
  const head = 12;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(tipX - head * Math.cos(angle - Math.PI / 6), tipY - head * Math.sin(angle - Math.PI / 6));
  ctx.lineTo(tipX - head * Math.cos(angle + Math.PI / 6), tipY - head * Math.sin(angle + Math.PI / 6));
  ctx.closePath();
  ctx.fill();

  ctx.font = "700 18px Trebuchet MS";
  ctx.fillText(label, tipX + 8, tipY - 8);
}

function formatDelta(value) {
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(1)}`;
}

function drawPositionMarkers(chamberX, chamberW, yInitial, yFinal, delta, tag) {
  const leftEdge = chamberX - chamberW / 2;
  const labelX = leftEdge - 92;

  ctx.save();
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);

  ctx.strokeStyle = "#6c7a89";
  ctx.beginPath();
  ctx.moveTo(leftEdge - 10, yInitial);
  ctx.lineTo(chamberX + chamberW / 2 - 4, yInitial);
  ctx.stroke();

  ctx.strokeStyle = "#d62828";
  ctx.beginPath();
  ctx.moveTo(leftEdge - 10, yFinal);
  ctx.lineTo(chamberX + chamberW / 2 - 4, yFinal);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = "#334155";
  ctx.font = "700 13px Trebuchet MS";
  ctx.fillText("Αρχική", labelX, yInitial - 4);
  ctx.fillStyle = "#b42318";
  ctx.fillText("Τελική", labelX, yFinal - 4);

  ctx.fillStyle = "#0f2745";
  ctx.font = "700 14px Trebuchet MS";
  ctx.fillText(`Δy${tag} = ${formatDelta(delta)} px`, labelX, Math.max(yInitial, yFinal) + 20);
  ctx.restore();
}

function drawScene() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#f2f7ff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const { ratio, F2 } = compute();

  const leftX = 220;
  const rightX = 700;
  const topY = 120;
  const chamberBottom = 392;

  const minW = 70;
  const maxW = 170;
  const w1 = clamp(52 + state.A1cm2 * 9.5, minW, 120);
  const w2 = clamp(55 + state.A2cm2 * 4.2, 120, maxW);

  const pistonH = 16;
  const tubeH = 26;
  const neckW = 26;
  const neckH = 42;
  const tubeY = chamberBottom + neckH - tubeH / 2;

  const travelBase = 150;
  const press = state.force1 / 1000;
  const d1 = press * travelBase;
  const d2 = d1 * (state.A1cm2 / state.A2cm2);
  const restY = topY + 54;
  const y1 = clamp(restY + d1, topY + 14, chamberBottom - pistonH - 8);
  const y2 = clamp(restY - d2, topY + 14, chamberBottom - pistonH - 8);
  const y1InitialBottom = restY + pistonH;
  const y2InitialBottom = restY + pistonH;
  const y1Bottom = y1 + pistonH;
  const y2Bottom = y2 + pistonH;
  const delta1 = y1Bottom - y1InitialBottom;
  const delta2 = y2Bottom - y2InitialBottom;

  const leftFluidTop = y1 + pistonH + 1;
  const rightFluidTop = y2 + pistonH + 1;
  const leftInner = leftX - w1 / 2 + 3;
  const rightInner = rightX - w2 / 2 + 3;
  const leftInnerW = w1 - 6;
  const rightInnerW = w2 - 6;

  ctx.strokeStyle = "#4d6786";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(leftX - w1 / 2, topY);
  ctx.lineTo(leftX - w1 / 2, chamberBottom);
  ctx.lineTo(leftX + w1 / 2, chamberBottom);
  ctx.lineTo(leftX + w1 / 2, topY);
  ctx.moveTo(rightX - w2 / 2, topY);
  ctx.lineTo(rightX - w2 / 2, chamberBottom);
  ctx.lineTo(rightX + w2 / 2, chamberBottom);
  ctx.lineTo(rightX + w2 / 2, topY);
  ctx.stroke();

  // Ενιαίος σωλήνας χωρίς οπτική διακοπή (λαιμοί + οριζόντιος αγωγός).
  const pipeY = tubeY + tubeH / 2;
  const pipeOuter = tubeH + 6;
  const pipeInner = tubeH - 4;

  ctx.save();
  ctx.strokeStyle = "#4d6786";
  ctx.lineWidth = pipeOuter;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(leftX, chamberBottom);
  ctx.lineTo(leftX, pipeY);
  ctx.lineTo(rightX, pipeY);
  ctx.lineTo(rightX, chamberBottom);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "rgba(82, 162, 255, 0.65)";
  ctx.fillRect(leftInner, leftFluidTop, leftInnerW, chamberBottom - leftFluidTop - 2);
  ctx.fillRect(rightInner, rightFluidTop, rightInnerW, chamberBottom - rightFluidTop - 2);
  ctx.save();
  ctx.strokeStyle = "rgba(82, 162, 255, 0.65)";
  ctx.lineWidth = pipeInner;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(leftX, chamberBottom + 2);
  ctx.lineTo(leftX, pipeY);
  ctx.lineTo(rightX, pipeY);
  ctx.lineTo(rightX, chamberBottom + 2);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#3f546f";
  ctx.fillRect(leftX - w1 / 2 + 2, y1, w1 - 4, pistonH);
  ctx.fillRect(rightX - w2 / 2 + 2, y2, w2 - 4, pistonH);

  if (state.showMarkers) {
    drawPositionMarkers(leftX, w1, y1InitialBottom, y1Bottom, delta1, "₁");
    drawPositionMarkers(rightX, w2, y2InitialBottom, y2Bottom, delta2, "₂");
  }

  ctx.fillStyle = "#25364d";
  ctx.fillRect(leftX - 5, y1 - 48, 10, 48);
  ctx.fillRect(rightX - 5, y2 - 48, 10, 48);

  // Σταθερή κλίμακα για να φαίνεται η μεταβολή, με κοινό fit μόνο αν χρειαστεί.
  const FORCE_TO_PX = 0.16;
  const rawF1Len = state.force1 * FORCE_TO_PX;
  const rawF2Len = F2 * FORCE_TO_PX;

  // F1: πάνω από το μικρό έμβολο, με φορά προς τα κάτω.
  const f1TipY = y1 - 6;

  // F2: φορά προς τα πάνω, με μύτη κάτω από το μεγάλο έμβολο (μέσα στο υγρό).
  const f2TipY = y2 + pistonH + 14;
  const maxF1Len = Math.max(8, f1TipY - 16);
  const maxF2Len = Math.max(8, canvas.height - 16 - f2TipY);
  const f1ArrowLen = Math.min(rawF1Len, maxF1Len);
  const f2ArrowLen = Math.min(rawF2Len, maxF2Len);

  drawArrow(leftX, f1TipY - f1ArrowLen, 0, f1ArrowLen, "#e76f51", "");
  drawArrow(rightX, f2TipY + f2ArrowLen, 0, -f2ArrowLen, "#d90429", "");

  // Οι τιμές δυνάμεων έξω και δεξιά από κάθε δοχείο, ακολουθούν το πλάτος τους.
  const f1LabelX = leftX + w1 / 2 + 18;
  const f2LabelX = rightX + w2 / 2 + 18;
  ctx.fillStyle = "#c44536";
  ctx.font = "700 18px Trebuchet MS";
  ctx.fillText(`F₁ = ${state.force1.toFixed(0)} N`, f1LabelX, y1 - 12);
  ctx.fillStyle = "#c1121f";
  ctx.fillText(`F₂ = ${F2.toFixed(0)} N`, f2LabelX, y2 + pistonH + 30);

  ctx.fillStyle = "#1d3557";
  ctx.font = "700 20px Trebuchet MS";
  ctx.fillText(`A₁ = ${state.A1cm2.toFixed(1)} cm²`, leftX - 70, pipeY + tubeH + 46);
  ctx.fillText(`A₂ = ${state.A2cm2.toFixed(1)} cm²`, rightX - 70, pipeY + tubeH + 46);

  ctx.fillStyle = "#0f2745";
  ctx.font = "700 24px Trebuchet MS";
  ctx.fillText(`Πολλαπλασιασμός δύναμης: ×${ratio.toFixed(2)}`, 280, 48);

  const plateY = y2 - 84;
  ctx.fillStyle = "#adb5bd";
  ctx.fillRect(rightX - 70, plateY, 140, 22);
  ctx.fillStyle = "#495057";
  ctx.font = "700 16px Trebuchet MS";
  ctx.fillText("Φορτίο", rightX - 28, plateY + 16);
}

function animate(timestamp) {
  if (state.lastTime === null) {
    state.lastTime = timestamp;
  }

  const dt = Math.min(0.033, (timestamp - state.lastTime) / 1000);
  state.lastTime = timestamp;

  state.force1 = state.forceTarget;

  updateReadouts();
  drawScene();
  requestAnimationFrame(animate);
}

forceSlider.addEventListener("input", () => {
  state.forceTarget = Number(forceSlider.value);
});

area1Slider.addEventListener("input", () => {
  state.A1cm2 = Number(area1Slider.value);
  if (state.A2cm2 < state.A1cm2) {
    state.A2cm2 = state.A1cm2;
    area2Slider.value = state.A2cm2.toFixed(1);
  }
});

area2Slider.addEventListener("input", () => {
  state.A2cm2 = Math.max(Number(area2Slider.value), state.A1cm2);
  area2Slider.value = state.A2cm2.toFixed(1);
});

markersBtn.addEventListener("click", () => {
  state.showMarkers = !state.showMarkers;
  markersBtn.textContent = `Αρχική/Τελική: ${state.showMarkers ? "On" : "Off"}`;
  markersBtn.classList.toggle("on", state.showMarkers);
});
updateReadouts();
drawScene();
requestAnimationFrame(animate);
