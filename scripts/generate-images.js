const fs = require("fs");
const path = require("path");

const colors = [
  "#ff6b9d", "#c48cf2", "#4cc9f0", "#feca57", "#ff9ff3",
  "#54a0ff", "#5f27cd", "#48dbfb", "#ff9ff3", "#ff6b9d",
  "#54a0ff", "#c48cf2", "#4cc9f0", "#feca57", "#ff9ff3",
  "#5f27cd", "#48dbfb", "#ff6b9d", "#c48cf2", "#4cc9f0",
  "#feca57", "#ff9ff3", "#54a0ff", "#5f27cd", "#48dbfb",
  "#ff6b9d", "#c48cf2", "#4cc9f0", "#feca57", "#ff9ff3",
];

const dir = path.join(process.cwd(), "public", "images");
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

for (let i = 1; i <= 30; i++) {
  const color = colors[(i - 1) % colors.length];
  const initials = String.fromCharCode(65 + ((i - 1) % 26)) + String.fromCharCode(65 + ((i + 5) % 26));
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <rect width="800" height="800" fill="${color}"/>
  <circle cx="400" cy="400" r="260" fill="rgba(255,255,255,0.2)"/>
  <text x="400" y="430" font-family="system-ui, sans-serif" font-size="140" font-weight="900" fill="rgba(255,255,255,0.95)" text-anchor="middle">${initials}</text>
</svg>
`.trim();
  fs.writeFileSync(path.join(dir, `profile-${String(i).padStart(2, "0")}.svg`), svg);
}
console.log("Generated 30 placeholder profile images");
