export {};

interface Object3Api {
  onDrawVector: (callback: (vector: number[]) => void) => void;
}

declare global {
  interface Window {
    object3Api: Object3Api;
  }
}

const canvas = document.getElementById("chart-canvas") as HTMLCanvasElement;
const chartInfo = document.getElementById("chart-info")!;
const ctx = canvas.getContext("2d")!;

const TEXT = "#7a5c70";
const GRID = "#f3d9e8";
const LINE = "#c95ba8";

function drawChart(vector: number[]): void {
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.font = "11px Segoe UI";

  if (vector.length < 2) {
    ctx.fillStyle = TEXT;
    ctx.font = "14px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText("Недостатньо даних для графіка", w / 2, h / 2);
    return;
  }

  const padL = 52,
    padR = 24,
    padT = 24,
    padB = 36;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const minVal = Math.min(...vector);
  const maxVal = Math.max(...vector);
  const span = maxVal - minVal || 1;
  const toX = (i: number) => padL + (i / (vector.length - 1)) * plotW;
  const toY = (v: number) => padT + plotH - ((v - minVal) / span) * plotH;

  ctx.strokeStyle = GRID;
  ctx.lineWidth = 1;
  ctx.fillStyle = TEXT;
  ctx.textAlign = "right";
  const gridLines = 5;
  for (let g = 0; g <= gridLines; g++) {
    const y = padT + (g / gridLines) * plotH;
    ctx.beginPath();
    ctx.moveTo(padL, y);
    ctx.lineTo(w - padR, y);
    ctx.stroke();
    ctx.fillText((maxVal - (g / gridLines) * span).toFixed(2), padL - 6, y + 4);
  }

  if (minVal < 0 && maxVal > 0) {
    ctx.strokeStyle = "#d98bb8";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, toY(0));
    ctx.lineTo(w - padR, toY(0));
    ctx.stroke();
    ctx.setLineDash([]);
  }

  const tracePath = () =>
    vector.forEach((v, i) =>
      i ? ctx.lineTo(toX(i), toY(v)) : ctx.moveTo(toX(i), toY(v)),
    );

  const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
  grad.addColorStop(0, "rgba(232, 150, 213, 0.36)");
  grad.addColorStop(1, "rgba(245, 201, 232, 0.04)");
  ctx.beginPath();
  tracePath();
  ctx.lineTo(toX(vector.length - 1), padT + plotH);
  ctx.lineTo(toX(0), padT + plotH);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = LINE;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  tracePath();
  ctx.stroke();

  ctx.lineWidth = 2;
  vector.forEach((v, i) => {
    ctx.beginPath();
    ctx.arc(toX(i), toY(v), 4, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();
  });

  ctx.fillStyle = TEXT;
  ctx.textAlign = "center";
  const stepX = Math.max(1, Math.floor(vector.length / 8));
  for (let i = 0; i < vector.length; i += stepX)
    ctx.fillText(String(i), toX(i), h - 12);
}

window.object3Api.onDrawVector((vector) => {
  chartInfo.textContent = vector.length
    ? `Зчитано з Clipboard: ${vector.length} точок (min: ${Math.min(...vector).toFixed(2)}, max: ${Math.max(...vector).toFixed(2)})`
    : "Clipboard порожній або не містить чисел";
  drawChart(vector);
});
