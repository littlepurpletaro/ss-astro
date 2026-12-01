// src/modules/moonPhase.js
// โมดูล 2: เฟสดวงจันทร์ & เกมนักสืบจับผิดพยาน (16-Bit Enhanced Edition)

const PHASES = [
  { deg: 0, name: 'เดือนดับ (แรม 15 ค่ำ)', rise: '06:00', set: '18:00' },
  { deg: 45, name: 'จันทร์เสี้ยวข้างขึ้น (ขึ้น 4 ค่ำ)', rise: '09:00', set: '21:00' },
  { deg: 90, name: 'ครึ่งดวงข้างขึ้น (ขึ้น 8 ค่ำ)', rise: '12:00', set: '00:00' },
  { deg: 135, name: 'จันทร์ค่อนดวงข้างขึ้น (ขึ้น 11 ค่ำ)', rise: '15:00', set: '03:00' },
  { deg: 180, name: 'จันทร์เต็มดวง (ขึ้น 15 ค่ำ)', rise: '18:00', set: '06:00' },
  { deg: 225, name: 'จันทร์ค่อนดวงข้างแรม (แรม 4 ค่ำ)', rise: '21:00', set: '09:00' },
  { deg: 270, name: 'ครึ่งดวงข้างแรม (แรม 8 ค่ำ)', rise: '00:00', set: '12:00' },
  { deg: 315, name: 'จันทร์เสี้ยวข้างแรม (แรม 11 ค่ำ)', rise: '03:00', set: '15:00' },
];

// รูป Portrait พยานสไตล์ 16-bit (SVG 16x16 Crisp Pixel)
const PORTRAITS = {
  guard: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" style="width:68px;height:68px;background:#1a2240;border:3px solid #f4c542;flex-shrink:0;">
    <rect x="4" y="2" width="8" height="2" fill="#233b7a"/><rect x="3" y="4" width="10" height="1" fill="#111b38"/><rect x="7" y="2" width="2" height="1" fill="#f4c542"/>
    <rect x="5" y="5" width="6" height="5" fill="#f5c6a5"/><rect x="6" y="6" width="1" height="1" fill="#090b14"/><rect x="9" y="6" width="1" height="1" fill="#090b14"/>
    <rect x="6" y="8" width="4" height="1" fill="#3b2820"/><rect x="3" y="10" width="10" height="6" fill="#2c4a99"/><rect x="7" y="10" width="2" height="6" fill="#182b5c"/>
    <rect x="4" y="12" width="2" height="1" fill="#f4c542"/>
  </svg>`,
  student: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" style="width:68px;height:68px;background:#1a2240;border:3px solid #8ecae6;flex-shrink:0;">
    <rect x="4" y="2" width="8" height="3" fill="#1b1b26"/><rect x="3" y="4" width="2" height="4" fill="#1b1b26"/><rect x="11" y="4" width="2" height="4" fill="#1b1b26"/>
    <rect x="5" y="5" width="6" height="5" fill="#fbd3b6"/><rect x="6" y="6" width="1" height="1" fill="#090b14"/><rect x="9" y="6" width="1" height="1" fill="#090b14"/>
    <rect x="7" y="8" width="2" height="1" fill="#d97b7b"/><rect x="3" y="10" width="10" height="6" fill="#f4f6fc"/><rect x="6" y="10" width="4" height="2" fill="#233b7a"/>
    <rect x="7" y="12" width="2" height="2" fill="#f6a6c1"/>
  </svg>`,
  vendor: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" style="width:68px;height:68px;background:#1a2240;border:3px solid #ff9f43;flex-shrink:0;">
    <rect x="4" y="3" width="8" height="2" fill="#e65c4f"/><rect x="3" y="4" width="10" height="1" fill="#f4f6fc"/>
    <rect x="5" y="5" width="6" height="5" fill="#e8b28e"/><rect x="6" y="6" width="1" height="1" fill="#090b14"/><rect x="9" y="6" width="1" height="1" fill="#090b14"/>
    <rect x="7" y="8" width="2" height="1" fill="#8c4a3e"/><rect x="3" y="10" width="10" height="6" fill="#8be9c6"/><rect x="5" y="11" width="6" height="5" fill="#f4f6fc"/>
  </svg>`,
  runner: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" style="width:68px;height:68px;background:#1a2240;border:3px solid #8be9c6;flex-shrink:0;">
    <rect x="4" y="2" width="8" height="3" fill="#4a3222"/><rect x="4" y="4" width="8" height="1" fill="#f6a6c1"/>
    <rect x="5" y="5" width="6" height="5" fill="#f5c6a5"/><rect x="6" y="6" width="1" height="1" fill="#090b14"/><rect x="9" y="6" width="1" height="1" fill="#090b14"/>
    <rect x="7" y="8" width="2" height="1" fill="#c96a5b"/><rect x="3" y="10" width="10" height="6" fill="#ff9f43"/><rect x="6" y="10" width="4" height="6" fill="#f4f6fc"/>
  </svg>`,
  spy: `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" style="width:68px;height:68px;background:#1a2240;border:3px solid #cdb4db;flex-shrink:0;">
    <rect x="3" y="2" width="10" height="2" fill="#382c4d"/><rect x="2" y="4" width="12" height="1" fill="#231a33"/>
    <rect x="5" y="5" width="6" height="5" fill="#f5c6a5"/><rect x="5" y="6" width="6" height="2" fill="#090b14"/><rect x="7" y="6" width="2" height="1" fill="#8ecae6"/>
    <rect x="3" y="10" width="10" height="6" fill="#4f3e6e"/><rect x="6" y="10" width="4" height="6" fill="#2b2140"/>
  </svg>`,
};

const CASES = [
  {
    id: 1,
    portrait: 'guard',
    witness: 'ยามหน้าโรงเรียนเสิงสาง',
    statement: '“เมื่อคืนตอนเที่ยงคืน (00:00) ผมเห็นจันทร์เสี้ยวข้างขึ้น (ขึ้น 4 ค่ำ) ลอยเด่นอยู่กลางศีรษะพอดีเลยครับ!”',
    isLie: true,
    explain: 'โกหก! ขึ้น 4 ค่ำ ตกทางทิศตะวันตกไปตั้งแต่ประมาณ 21:00 น. แล้ว เที่ยงคืนไม่มีทางเห็นบนท้องฟ้าได้',
  },
  {
    id: 2,
    portrait: 'student',
    witness: 'นักเรียนชุมนุมดาราศาสตร์',
    statement: '“ตอน 6 โมงเย็น (18:00) ดวงอาทิตย์กำลังตกทางทิศตะวันตก ผมหันไปทางทิศตะวันออกเห็นจันทร์เต็มดวง (ขึ้น 15 ค่ำ) กำลังขึ้นพอดีครับ”',
    isLie: false,
    explain: 'ความจริง! วันเพ็ญขึ้น 15 ค่ำ ดวงจันทร์อยู่ตรงข้ามดวงอาทิตย์พอดี จึงขึ้นทางทิศตะวันออกตอน 18:00 น.',
  },
  {
    id: 3,
    portrait: 'vendor',
    witness: 'พ่อค้าขายลูกชิ้นหน้าโรงเรียน',
    statement: '“ตอนเที่ยงวัน (12:00) ผมเงยหน้ามองฟ้า เห็นดวงจันทร์ครึ่งดวงข้างแรม (แรม 8 ค่ำ) กำลังขึ้นทางทิศตะวันออกครับ!”',
    isLie: true,
    explain: 'โกหก! แรม 8 ค่ำ ขึ้นตั้งแต่เที่ยงคืน (00:00) พอถึงเที่ยงวัน (12:00) มันกำลังจะ "ตก" ทางทิศตะวันตกต่างหาก',
  },
  {
    id: 4,
    portrait: 'runner',
    witness: 'นักวิ่งตอนเช้า',
    statement: '“เช้าตรู่ตอน 6 โมงเช้า (06:00) ผมเงยหน้ามองฟ้า เห็นดวงจันทร์ครึ่งดวงข้างแรม (แรม 8 ค่ำ) ลอยอยู่กลางศีรษะพอดีเลย!”',
    isLie: false,
    explain: 'ความจริง! แรม 8 ค่ำ ขึ้นตอน 00:00 น. ลอยสูงสุดกลางศีรษะตอน 06:00 น. และตกตอน 12:00 น.',
  },
  {
    id: 5,
    portrait: 'spy',
    witness: 'สายสืบจำเป็น',
    statement: '“ตอน 3 ทุ่ม (21:00) ผมเห็นดวงจันทร์ครึ่งดวงข้างขึ้น (ขึ้น 8 ค่ำ) กำลังโผล่ขึ้นจากขอบฟ้าทิศตะวันออกครับ!”',
    isLie: true,
    explain: 'โกหก! ขึ้น 8 ค่ำ ขึ้นตั้งแต่เที่ยงวัน (12:00) พอถึง 21:00 น. มันคล้อยต่ำใกล้จะตกทางทิศตะวันตกแล้ว',
  },
];

// สุ่มดาวและแถบทางช้างเผือกฝั่งขวา (162..320)
const SKY_STARS = Array.from({ length: 85 }, (_, i) => ({
  x: 164 + ((i * 53 + 17) % 152),
  y: 16 + ((i * 37 + 11) % 102),
  big: i % 9 === 0,
  phase: i * 0.7,
}));

const MW_DOTS = Array.from({ length: 140 }, (_, i) => {
  const t = (i / 140) * 156;
  const x = 164 + t;
  const spread = (((i * 29) % 100) / 100 - 0.5) * 28;
  const y = 92 - t * 0.45 + spread;
  return { x: Math.floor(x), y: Math.floor(y) };
}).filter((p) => p.y > 14 && p.y < 120);

function normalizeAngle(deg) {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return a;
}

function getPhaseInfo(deg) {
  const idx = Math.round((deg % 360) / 45) % 8;
  return PHASES[idx];
}

function formatTime(hourFloat) {
  const h = Math.floor(hourFloat) % 24;
  const m = Math.floor((hourFloat - Math.floor(hourFloat)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} น.`;
}

export function renderMoonPhaseModule(container, navigate) {
  let phaseDeg = 90;
  let timeHour = 18.5; // เริ่มตอนพลบค่ำให้เห็นฉากภูเขากับท้องฟ้าสวยๆ
  let isPlaying = false;
  let mode = 'detective'; // เปิดมาเจอโหมดนักสืบเลย หรือสลับเป็นจานหมุนอิสระได้

  let caseIdx = 0;
  let hp = 3;
  let score = 0;
  let caseAnswered = false;
  let lastResult = null;
  let shakeFrames = 0;
  let animId = null;

  container.innerHTML = `
    <div class="container">
      <div class="module-topbar">
        <div>
          <span class="pixel-font" style="font-size: 0.72rem; color: var(--gold);">STATION 02 // MOON PHASE DETECTIVE</span>
          <h2 style="font-size: 1.4rem;">เฟสดวงจันทร์และเวลาขึ้น-ตก</h2>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button class="pixel-btn ghost" id="mode-lab">🔬 จานหมุนอิสระ</button>
          <button class="pixel-btn active" id="mode-detective">🕵️ โหมดจับผิดพยาน</button>
          <button class="pixel-btn secondary" id="back-hub">◀ กลับหน้าแผนที่</button>
        </div>
      </div>

      <!-- หน้าจอเกม 16-bit เต็มความกว้าง (ซ้าย: อวกาศ, ขวา: ท้องฟ้าโรงเรียนเสิงสาง) -->
      <div class="canvas-frame" id="canvas-wrap" style="margin-bottom: 18px;">
        <canvas id="moon-canvas" width="320" height="175" style="display:block;width:100%;height:auto;aspect-ratio:320/175;image-rendering:pixelated;"></canvas>
      </div>

      <!-- แถวล่าง: ซ้ายคือกล่องข้อความพยาน (RPG), ขวาคือแผงควบคุมจานหมุน -->
      <div class="scanner-layout">
        <div class="dialogue-box" id="bottom-panel" style="margin-top: 0;"></div>

        <aside class="pixel-box">
          <div class="control-group">
            <span class="control-label">1. หมุนตำแหน่งดวงจันทร์ (เฟส)</span>
            <input type="range" id="phase-slider" min="0" max="359" value="${phaseDeg}" style="width:100%; accent-color: var(--gold); cursor:pointer;" />
            <div style="display:flex; justify-content:space-between; font-size:0.9rem; color:var(--pastel-sky); margin-top:4px;">
              <span id="phase-label" style="font-weight:700;"></span>
              <span class="pixel-font" style="font-size:0.65rem;" id="phase-deg-label"></span>
            </div>
            <div class="btn-grid" style="margin-top:10px;" id="quick-phases">
              <button class="pixel-btn ghost" data-deg="0" style="padding:6px; font-size:0.85rem;">แรม 15 ค่ำ</button>
              <button class="pixel-btn ghost" data-deg="90" style="padding:6px; font-size:0.85rem;">ขึ้น 8 ค่ำ</button>
              <button class="pixel-btn ghost" data-deg="180" style="padding:6px; font-size:0.85rem;">ขึ้น 15 ค่ำ</button>
              <button class="pixel-btn ghost" data-deg="270" style="padding:6px; font-size:0.85rem;">แรม 8 ค่ำ</button>
            </div>
          </div>

          <div class="control-group" style="margin-bottom: 0;">
            <span class="control-label">2. หมุนเวลาบนโลก (00:00 – 24:00)</span>
            <input type="range" id="time-slider" min="0" max="24" step="0.25" value="${timeHour}" style="width:100%; accent-color: var(--pastel-mint); cursor:pointer;" />
            <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
              <span class="pixel-font" style="font-size:0.82rem; color:var(--gold);" id="time-label"></span>
              <button class="pixel-btn secondary" id="play-btn" style="padding:6px 12px; font-size:0.85rem;">▶ หมุนเวลา</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#moon-canvas');
  const ctx = canvas.getContext('2d');
  const canvasWrap = container.querySelector('#canvas-wrap');
  const phaseSlider = container.querySelector('#phase-slider');
  const timeSlider = container.querySelector('#time-slider');
  const phaseLabel = container.querySelector('#phase-label');
  const phaseDegLabel = container.querySelector('#phase-deg-label');
  const timeLabel = container.querySelector('#time-label');
  const playBtn = container.querySelector('#play-btn');
  const bottomPanel = container.querySelector('#bottom-panel');

  function updateLabels() {
    const info = getPhaseInfo(phaseDeg);
    phaseLabel.textContent = info.name;
    phaseDegLabel.textContent = `${Math.round(phaseDeg)}°`;
    timeLabel.textContent = formatTime(timeHour);
  }

  function renderBottomPanel() {
    if (mode === 'lab') {
      const info = getPhaseInfo(phaseDeg);
      bottomPanel.innerHTML = `
        <div class="dialogue-title">🌕 โหมดจานหมุนอิสระ: ${info.name}</div>
        <div class="dialogue-text">
          เวลาขึ้นโดยประมาณ: <strong style="color:var(--pastel-mint);">${info.rise} น.</strong> (ทิศตะวันออก) |
          เวลาตกโดยประมาณ: <strong style="color:var(--pastel-pink);">${info.set} น.</strong> (ทิศตะวันตก)
          <br><span style="color:var(--text-muted); font-size:0.9rem;">ลองเลื่อนแถบเวลาดูสีท้องฟ้าตั้งแต่เช้า พลบค่ำ จนถึงกลางคืนพร้อมทางช้างเผือก!</span>
        </div>
      `;
      return;
    }

    if (hp <= 0 || caseIdx >= CASES.length) {
      const won = hp > 0;
      bottomPanel.innerHTML = `
        <div class="dialogue-title" style="color:${won ? 'var(--pastel-mint)' : 'var(--pastel-pink)'};">
          ${won ? '🎉 ปิดคดีสำเร็จ! ยอดนักสืบดาราศาสตร์' : '💀 พลังชีวิตหมด! ลองสืบสวนใหม่อีกครั้ง'}
        </div>
        <div class="dialogue-text" style="margin-bottom:12px;">
          คะแนนรวมของคุณ: <strong>${score} / ${CASES.length} คดี</strong>
        </div>
        <button class="pixel-btn" id="restart-game">🔄 เริ่มเล่นใหม่</button>
      `;
      bottomPanel.querySelector('#restart-game').addEventListener('click', () => {
        caseIdx = 0;
        hp = 3;
        score = 0;
        caseAnswered = false;
        lastResult = null;
        renderBottomPanel();
      });
      return;
    }

    const c = CASES[caseIdx];
    const hearts = '❤️'.repeat(hp) + '🖤'.repeat(3 - hp);

    bottomPanel.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; border-bottom:2px solid #2c3663; padding-bottom:6px;">
        <span class="pixel-font" style="font-size:0.7rem; color:var(--gold);">CASE ${c.id}/${CASES.length} // SCORE: ${score}</span>
        <span style="font-size:1rem;">${hearts}</span>
      </div>

      <div style="display:flex; gap:14px; align-items:flex-start; margin-bottom:14px;">
        ${PORTRAITS[c.portrait]}
        <div>
          <div class="dialogue-title" style="margin-bottom:4px;">${c.witness} ให้การว่า:</div>
          <div class="dialogue-text" style="color:#fff2b2;">${c.statement}</div>
        </div>
      </div>

      ${
        !caseAnswered
          ? `
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="pixel-btn active" id="btn-truth" style="flex:1;">✔ เชื่อถือได้ (TRUTH)</button>
          <button class="pixel-btn" id="btn-lie" style="flex:1; background:var(--pastel-pink);">⚡ จับโกหก! (OBJECTION!)</button>
        </div>
      `
          : `
        <div class="status-pill" style="display:block; background:${lastResult.correct ? 'var(--pastel-mint)' : 'var(--pastel-pink)'}; margin-bottom:10px;">
          ${lastResult.correct ? '✅ ถูกต้อง! ' : '❌ พลาดแล้ว! '} ${c.explain}
        </div>
        <button class="pixel-btn secondary" id="btn-next-case">คดีถัดไป ▶</button>
      `
      }
    `;

    if (!caseAnswered) {
      const handleAnswer = (guessedLie) => {
        const isCorrect = guessedLie === c.isLie;
        caseAnswered = true;
        if (isCorrect) score++;
        else hp--;
        if (guessedLie) shakeFrames = 14;
        lastResult = { correct: isCorrect };
        renderBottomPanel();
      };
      bottomPanel.querySelector('#btn-truth').addEventListener('click', () => handleAnswer(false));
      bottomPanel.querySelector('#btn-lie').addEventListener('click', () => handleAnswer(true));
    } else {
      bottomPanel.querySelector('#btn-next-case').addEventListener('click', () => {
        caseIdx++;
        caseAnswered = false;
        lastResult = null;
        renderBottomPanel();
      });
    }
  }

  function drawCircle(cx, cy, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // วาดดวงจันทร์พร้อมหลุมอุกกาบาตแบบ Pixel
  function drawMoonIcon(cx, cy, r, deg) {
    drawCircle(cx, cy, r, '#232b4a');
    const rad = (deg * Math.PI) / 180;
    const isWaxing = deg <= 180;
    const cosP = Math.cos(rad);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#ffe58f';
    if (isWaxing) ctx.fillRect(cx, cy - r, r, r * 2);
    else ctx.fillRect(cx - r, cy - r, r, r * 2);

    const rx = Math.abs(cosP) * r;
    ctx.fillStyle = cosP > 0 ? '#232b4a' : '#ffe58f';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, r, 0, 0, Math.PI * 2);
    ctx.fill();

    // หลุมอุกกาบาตเล็กๆ บนผิวด้านสว่าง
    ctx.fillStyle = 'rgba(180, 145, 70, 0.4)';
    ctx.fillRect(cx - 3, cy - 3, 2, 2);
    ctx.fillRect(cx + 2, cy + 1, 3, 2);
    ctx.fillRect(cx - 1, cy + 4, 2, 1);
    ctx.restore();
  }

  function drawSpaceView(t) {
    // พื้นหลังอวกาศฝั่งซ้าย (0..158)
    ctx.fillStyle = '#070a18';
    ctx.fillRect(0, 0, 159, 175);

    // ดาวพื้นหลังเล็กๆ ฝั่งอวกาศ
    ctx.fillStyle = '#5c6b9c';
    for (let i = 0; i < 24; i++) {
      ctx.fillRect((i * 41 + 13) % 150, (i * 29 + 19) % 165, 1, 1);
    }

    // ดวงอาทิตย์เรืองแสงด้านซ้ายสุด
    drawCircle(-8, 92, 40, 'rgba(244, 197, 66, 0.12)');
    drawCircle(-8, 92, 31, 'rgba(244, 197, 66, 0.25)');
    drawCircle(-8, 92, 24, '#f4c542');
    drawCircle(-8, 92, 18, '#fff5cc');
    ctx.fillStyle = '#121629';
    ctx.font = '6px "Press Start 2P", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('SUN', 1, 95);

    // จุดศูนย์กลางโลก
    const cx = 86;
    const cy = 92;
    const orbitR = 50;

    // วงโคจรดวงจันทร์
    ctx.strokeStyle = 'rgba(142, 202, 230, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
    ctx.stroke();

    // ชั้นบรรยากาศโลกเรืองแสง
    drawCircle(cx, cy, 20, 'rgba(142, 202, 230, 0.22)');

    // โลก (มหาสมุทร + ทวีปสีเขียว + เงากลางคืนฝั่งขวา)
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 17, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#2d7dd2';
    ctx.fillRect(cx - 17, cy - 17, 34, 34);
    // ทวีปแบบ Pixel
    ctx.fillStyle = '#6cc551';
    ctx.fillRect(cx - 10, cy - 10, 8, 7);
    ctx.fillRect(cx - 6, cy - 3, 6, 9);
    ctx.fillRect(cx + 3, cy - 8, 9, 6);
    ctx.fillRect(cx + 5, cy + 2, 7, 8);
    // เงากลางคืนครึ่งขวา
    ctx.fillStyle = 'rgba(9, 13, 31, 0.68)';
    ctx.fillRect(cx, cy - 17, 18, 34);
    ctx.restore();

    // ตำแหน่งคนยืนบนโลก
    const obsAngleDeg = (180 + (timeHour - 12) * 15 + 360) % 360;
    const obsRad = (obsAngleDeg * Math.PI) / 180;
    const ox = cx + Math.cos(obsRad) * 19;
    const oy = cy - Math.sin(obsRad) * 19;

    // เส้นขอบฟ้าของคนยืน
    ctx.strokeStyle = 'rgba(139, 233, 198, 0.5)';
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(obsRad + Math.PI / 2) * 32, cy - Math.sin(obsRad + Math.PI / 2) * 32);
    ctx.lineTo(cx + Math.cos(obsRad - Math.PI / 2) * 32, cy - Math.sin(obsRad - Math.PI / 2) * 32);
    ctx.stroke();

    // ตัวคนยืนสีชมพู
    ctx.fillStyle = '#f6a6c1';
    ctx.fillRect(Math.floor(ox - 2), Math.floor(oy - 2), 4, 4);

    // ดวงจันทร์บนวงโคจร
    const moonAngleDeg = (180 + phaseDeg) % 360;
    const moonRad = (moonAngleDeg * Math.PI) / 180;
    const mx = cx + Math.cos(moonRad) * orbitR;
    const my = cy - Math.sin(moonRad) * orbitR;

    drawCircle(mx, my, 7, '#232b4a');
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, 7, Math.PI / 2, (Math.PI * 3) / 2);
    ctx.fillStyle = '#ffe58f';
    ctx.fill();
    ctx.restore();

    return { obsAngleDeg, moonAngleDeg };
  }

  function drawHorizonView(t, obsAngleDeg, moonAngleDeg) {
    const x0 = 161;
    const w = 159;

    // 1. ไล่เฉดสีท้องฟ้าตามเวลาจริง (กลางวัน / พลบค่ำ / กลางคืน)
    const isNight = timeHour < 5.5 || timeHour >= 19.5;
    const isTwilight = (timeHour >= 5.5 && timeHour < 7) || (timeHour >= 17.5 && timeHour < 19.5);

    const skyGrad = ctx.createLinearGradient(0, 14, 0, 138);
    if (isNight) {
      skyGrad.addColorStop(0, '#090d24');
      skyGrad.addColorStop(1, '#1c254a');
    } else if (isTwilight) {
      skyGrad.addColorStop(0, '#141e46');
      skyGrad.addColorStop(0.6, '#5c3c6e');
      skyGrad.addColorStop(1, '#e87a5d');
    } else {
      skyGrad.addColorStop(0, '#2a6f97');
      skyGrad.addColorStop(1, '#8ecae6');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(x0, 0, w, 138);

    // 2. ดาวและแถบทางช้างเผือก (โชว์ตอนกลางคืนและพลบค่ำ)
    if (isNight || isTwilight) {
      const starAlpha = isNight ? 0.9 : 0.45;
      ctx.fillStyle = `rgba(205, 180, 219, ${starAlpha * 0.25})`;
      MW_DOTS.forEach((d) => ctx.fillRect(d.x, d.y, 2, 2));

      SKY_STARS.forEach((s) => {
        const blink = Math.sin(t * 2 + s.phase) > 0.2 ? starAlpha : starAlpha * 0.4;
        ctx.fillStyle = `rgba(244, 246, 252, ${blink})`;
        ctx.fillRect(s.x, s.y, s.big ? 2 : 1, s.big ? 2 : 1);
      });
    }

    // 3. ตำแหน่งดวงอาทิตย์และดวงจันทร์บนท้องฟ้า
    const skyCx = x0 + w / 2;
    const skyCy = 132;
    const skyR = 68;

    const sunDiff = normalizeAngle(180 - obsAngleDeg);
    const moonDiff = normalizeAngle(moonAngleDeg - obsAngleDeg);

    if (Math.abs(sunDiff) <= 95) {
      const a = ((90 + sunDiff) * Math.PI) / 180;
      const sx = skyCx + Math.cos(a) * skyR;
      const sy = skyCy - Math.sin(a) * skyR;
      drawCircle(sx, sy, 11, 'rgba(244, 197, 66, 0.3)');
      drawCircle(sx, sy, 7, '#f4c542');
      drawCircle(sx, sy, 4, '#fff5cc');
    }

    if (Math.abs(moonDiff) <= 95) {
      const a = ((90 + moonDiff) * Math.PI) / 180;
      const mhx = skyCx + Math.cos(a) * (skyR - 2);
      const mhy = skyCy - Math.sin(a) * (skyR - 2);
      drawMoonIcon(mhx, mhy, 9, phaseDeg);
    }

    // 4. ทิวเขาหลายชั้นสไตล์ 16-bit
    ctx.fillStyle = isNight ? '#16213e' : '#2b3d59';
    ctx.beginPath();
    ctx.moveTo(x0, 138);
    ctx.lineTo(x0 + 28, 110);
    ctx.lineTo(x0 + 62, 128);
    ctx.lineTo(x0 + 104, 106);
    ctx.lineTo(x0 + 140, 124);
    ctx.lineTo(x0 + w, 114);
    ctx.lineTo(x0 + w, 138);
    ctx.fill();

    // เนินดินและทิวไม้ด้านหน้า
    ctx.fillStyle = '#0f1c24';
    ctx.fillRect(x0, 132, w, 43);
    ctx.fillStyle = '#1c3a32';
    for (let tx = x0 + 4; tx < x0 + 92; tx += 10) {
      ctx.fillRect(tx, 127, 6, 6);
      ctx.fillRect(tx + 2, 124, 2, 3);
    }

    // 5. ซิลูเอตอาคารโรงเรียนเสิงสาง (มุมขวาล่าง)
    const bx = x0 + 96;
    const by = 122;
    // หลังคาทรงจั่วสีแดงเข้ม
    ctx.fillStyle = '#5c242c';
    ctx.fillRect(bx - 2, by, 56, 4);
    ctx.fillRect(bx + 2, by - 3, 48, 3);
    // ตัวอาคาร
    ctx.fillStyle = '#252d47';
    ctx.fillRect(bx, by + 4, 52, 22);
    // หน้าต่างอาคาร (เปิดไฟสีทองอบอุ่นตอนกลางคืน/พลบค่ำ!)
    const winColor = isNight || isTwilight ? '#f4c542' : '#8ecae6';
    ctx.fillStyle = winColor;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 5; col++) {
        ctx.fillRect(bx + 4 + col * 9, by + 8 + row * 8, 5, 4);
      }
    }

    // แถบป้ายทิศด้านล่างสุด
    ctx.fillStyle = 'rgba(9, 11, 20, 0.85)';
    ctx.fillRect(x0, 158, w, 17);
    ctx.font = '6px "Press Start 2P", monospace';
    ctx.fillStyle = '#8be9c6';
    ctx.textAlign = 'left';
    ctx.fillText('E(ออก)', x0 + 4, 169);
    ctx.fillStyle = '#f4c542';
    ctx.textAlign = 'center';
    ctx.fillText('S', x0 + w / 2, 169);
    ctx.fillStyle = '#f6a6c1';
    ctx.textAlign = 'right';
    ctx.fillText('W(ตก)', x0 + w - 4, 169);
  }

  function renderFrame(time) {
    const t = time * 0.003;

    if (isPlaying) {
      timeHour = (timeHour + 0.05) % 24;
      timeSlider.value = timeHour;
      updateLabels();
    }

    // เอฟเฟกต์จอสั่นเมื่อกดจับโกหก
    if (shakeFrames > 0) {
      const dx = (Math.random() - 0.5) * 8;
      const dy = (Math.random() - 0.5) * 6;
      canvasWrap.style.transform = `translate(${dx}px, ${dy}px)`;
      shakeFrames--;
    } else {
      canvasWrap.style.transform = 'none';
    }

    const { obsAngleDeg, moonAngleDeg } = drawSpaceView(t);
    drawHorizonView(t, obsAngleDeg, moonAngleDeg);

    // เส้นแบ่งกลางสีทอง
    ctx.fillStyle = '#f4c542';
    ctx.fillRect(159, 0, 2, 175);

    // แถบหัวข้อ HUD ด้านบน
    ctx.fillStyle = 'rgba(9, 11, 20, 0.82)';
    ctx.fillRect(0, 0, 159, 14);
    ctx.fillRect(161, 0, 159, 14);
    ctx.font = '6px "Press Start 2P", monospace';
    ctx.fillStyle = '#f4c542';
    ctx.textAlign = 'center';
    ctx.fillText('SPACE VIEW', 79, 10);
    ctx.fillText('SOENG SANG SKY', 240, 10);

    animId = requestAnimationFrame(renderFrame);
  }

  // Event Listeners
  container.querySelector('#back-hub').addEventListener('click', () => {
    cancelAnimationFrame(animId);
    navigate('hub');
  });

  phaseSlider.addEventListener('input', (e) => {
    phaseDeg = Number(e.target.value);
    updateLabels();
    if (mode === 'lab') renderBottomPanel();
  });

  timeSlider.addEventListener('input', (e) => {
    timeHour = Number(e.target.value);
    updateLabels();
  });

  container.querySelectorAll('#quick-phases button').forEach((btn) => {
    btn.addEventListener('click', () => {
      phaseDeg = Number(btn.dataset.deg);
      phaseSlider.value = phaseDeg;
      updateLabels();
      if (mode === 'lab') renderBottomPanel();
    });
  });

  playBtn.addEventListener('click', () => {
    isPlaying = !isPlaying;
    playBtn.textContent = isPlaying ? '⏸ หยุดเวลา' : '▶ หมุนเวลา';
  });

  const btnLab = container.querySelector('#mode-lab');
  const btnDet = container.querySelector('#mode-detective');

  btnLab.addEventListener('click', () => {
    mode = 'lab';
    btnLab.className = 'pixel-btn active';
    btnDet.className = 'pixel-btn ghost';
    renderBottomPanel();
  });

  btnDet.addEventListener('click', () => {
    mode = 'detective';
    btnDet.className = 'pixel-btn active';
    btnLab.className = 'pixel-btn ghost';
    renderBottomPanel();
  });

  updateLabels();
  renderBottomPanel();
  animId = requestAnimationFrame(renderFrame);

  return () => cancelAnimationFrame(animId);
}