// src/modules/sunspots.js
// โมดูล 5: จุดบนดวงอาทิตย์ (Sunspot Rotation Tracker — Differential Rotation & Earth Scale)

// กลุ่มจุดบนดวงอาทิตย์ 3 กลุ่ม (อัตราการหมุน Synodic จริงตามละติจูดของดวงอาทิตย์)
const SUNSPOT_GROUPS = [
  {
    id: 'ar1',
    code: 'AR-3670',
    name: 'AR-3670 (ใกล้เส้นศูนย์สูตร 5°N)',
    lat: 5,
    startLon: -75, // ออกสตาร์ตพร้อม AR-3682 เพื่อให้เห็นการวิ่งแซง!
    omega: 13.7, // องศา/วัน (คาบ Synodic ~26.3 วัน)
    earthDiameters: 2.2,
    umbraR: 3.2,
    penumbraR: 6.0,
    subSpots: [
      { dx: 5, dy: -2, r: 2.2 },
      { dx: -4, dy: 2, r: 1.8 },
    ],
  },
  {
    id: 'ar2',
    code: 'AR-3664',
    name: 'AR-3664 (กลุ่มจุดยักษ์ 16°S)',
    lat: -16,
    startLon: -45,
    omega: 13.5, // องศา/วัน (คาบ Synodic ~26.7 วัน)
    earthDiameters: 4.5,
    umbraR: 4.8,
    penumbraR: 8.8,
    subSpots: [
      { dx: 7, dy: 2, r: 3.5 },
      { dx: -6, dy: -3, r: 2.6 },
      { dx: 2, dy: -5, r: 2.0 },
    ],
  },
  {
    id: 'ar3',
    code: 'AR-3682',
    name: 'AR-3682 (ละติจูดสูง 38°N)',
    lat: 38,
    startLon: -75, // ออกสตาร์ตเท่ากับ AR-3670 แต่หมุนช้ากว่า!
    omega: 12.4, // องศา/วัน (คาบ Synodic ~29.0 วัน)
    earthDiameters: 1.6,
    umbraR: 2.4,
    penumbraR: 4.5,
    subSpots: [{ dx: 3.5, dy: 1.5, r: 1.6 }],
  },
];

// เม็ดแก๊สเดือดบนผิวดวงอาทิตย์ (Solar Granulation)
const GRANULES = Array.from({ length: 220 }, (_, i) => {
  const angle = (i * 137.5 * Math.PI) / 180;
  const dist = Math.sqrt(i / 220) * 65;
  return {
    dx: Math.cos(angle) * dist,
    dy: Math.sin(angle) * dist,
    bright: i % 2 === 0,
  };
});

function wrapLon(lon) {
  let l = ((lon + 180) % 360 + 360) % 360 - 180;
  return l;
}

export function renderSunspotsModule(container, navigate) {
  let day = 2.0; // วันเริ่มต้น (0 - 28 วัน)
  let selectedId = 'ar2'; // เลือกกลุ่มจุดยักษ์เริ่มต้น
  let filterMode = 'white'; // 'white' | 'halpha'
  let showGrid = true;
  let showEarthScale = true;
  let isPlaying = false;

  // ตัวแปรบันทึกการจับเวลา (T1 -> T2)
  let mark1 = null; // { day, lon, spotId }
  let mark2 = null; // { day, lon, spotId }
  let animId = null;

  container.innerHTML = `
    <div class="container">
      <div class="module-topbar">
        <div>
          <span class="pixel-font" style="font-size: 0.72rem; color: var(--gold);">STATION 05 // SUNSPOT TRACKER</span>
          <h2 style="font-size: 1.4rem;">จุดบนดวงอาทิตย์: จับเวลาการหมุน & เทียบสเกลโลก</h2>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button class="pixel-btn active" id="btn-grid">🌐 เส้นกริด</button>
          <button class="pixel-btn ghost" id="btn-filter">🔭 ฟิลเตอร์: แสงขาว</button>
          <button class="pixel-btn secondary" id="back-hub">◀ กลับหน้าแผนที่</button>
        </div>
      </div>

      <!-- หน้าจอจำลอง 16-bit (ซ้าย: ดวงอาทิตย์เต็มดวง, ขวา: จอขยายเทียบขนาดโลก) -->
      <div class="canvas-frame" style="margin-bottom: 16px;">
        <canvas id="sun-canvas" width="320" height="186" style="display:block;width:100%;height:auto;aspect-ratio:320/186;image-rendering:pixelated;"></canvas>
      </div>

      <div class="scanner-layout">
        <!-- กล่องบันทึกผลและคำนวณคาบการหมุน -->
        <div class="dialogue-box" id="tracker-panel" style="margin-top: 0;"></div>

        <!-- แผงควบคุม -->
        <aside class="pixel-box">
          <div class="control-group">
            <span class="control-label">1. เลือกกลุ่มจุดมืดที่จะติดตาม</span>
            <div style="display:flex; flex-direction:column; gap:6px;" id="spot-buttons">
              ${SUNSPOT_GROUPS.map(
                (g) => `
                <button class="pixel-btn ${g.id === selectedId ? 'active' : 'ghost'}" data-spot="${g.id}" style="padding:7px 10px; font-size:0.88rem; justify-content:space-between;">
                  <span>${g.name}</span>
                  <span class="pixel-font" style="font-size:0.62rem;">${g.earthDiameters}x EARTH</span>
                </button>
              `
              ).join('')}
            </div>
          </div>

          <div class="control-group">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="control-label">2. เลื่อนวันสังเกตการณ์</span>
              <span class="pixel-font" style="font-size:0.75rem; color:var(--gold);" id="val-day">DAY 2.0</span>
            </div>
            <input type="range" id="sl-day" min="0" max="28" step="0.1" value="${day}" style="width:100%; accent-color: var(--gold); cursor:pointer;" />
            <div style="display:flex; gap:8px; margin-top:8px;">
              <button class="pixel-btn secondary" id="btn-play" style="flex:1; padding:7px; font-size:0.86rem;">▶ เล่นเวลา</button>
              <button class="pixel-btn ghost" id="btn-step" style="padding:7px 10px; font-size:0.86rem;">+1 วัน</button>
            </div>
          </div>

          <div class="control-group" style="margin-bottom:0;">
            <span class="control-label">3. จับเวลาคำนวณคาบการหมุน</span>
            <div class="btn-grid">
              <button class="pixel-btn" id="btn-mark1" style="padding:7px; font-size:0.84rem;">📍 ปักหมุด T1</button>
              <button class="pixel-btn active" id="btn-mark2" style="padding:7px; font-size:0.84rem;">🏁 ปักหมุด T2</button>
            </div>
            <button class="pixel-btn ghost" id="btn-clear-marks" style="width:100%; margin-top:8px; padding:6px; font-size:0.82rem;">🔄 ล้างค่าที่ปักหมุด</button>
          </div>
        </aside>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#sun-canvas');
  const ctx = canvas.getContext('2d');
  const trackerPanel = container.querySelector('#tracker-panel');
  const slDay = container.querySelector('#sl-day');
  const valDay = container.querySelector('#val-day');
  const btnPlay = container.querySelector('#btn-play');
  const btnGrid = container.querySelector('#btn-grid');
  const btnFilter = container.querySelector('#btn-filter');

  function getSelectedSpot() {
    return SUNSPOT_GROUPS.find((g) => g.id === selectedId);
  }

  function getSpotLon(spot, currentDay) {
    return wrapLon(spot.startLon + spot.omega * currentDay);
  }

  function updateTrackerPanel() {
    const spot = getSelectedSpot();
    const curLon = getSpotLon(spot, day);
    const isVisible = Math.abs(curLon) <= 88;
    const earthKm = Math.round(spot.earthDiameters * 12742).toLocaleString();

    let calcHtml = `
      <div style="font-size:0.9rem; color:var(--text-muted); margin-top:8px;">
        💡 <strong>วิธีทดลอง:</strong> กด <strong>📍 ปักหมุด T1</strong> เมื่อจุดอยู่ด้านหน้าดวงอาทิตย์ จากนั้นเลื่อนเวลาไปอีก 4–8 วัน แล้วกด <strong>🏁 ปักหมุด T2</strong> เพื่อคำนวณคาบการหมุนรอบตัวเองของดวงอาทิตย์!
      </div>
    `;

    if (mark1 && !mark2) {
      calcHtml = `
        <div style="margin-top:8px; padding:8px 10px; background:#1e2542; border:2px solid var(--gold); font-size:0.9rem;">
          📍 บันทึกจุดเริ่มต้น <strong>T1</strong> แล้ว: วันที่ <strong>${mark1.day.toFixed(1)}</strong> ที่ลองจิจูด <strong>${mark1.lon.toFixed(1)}°</strong><br>
          <span style="color:var(--pastel-mint);">→ เลื่อนเวลาไปข้างหน้าอีก 3–8 วัน แล้วกดปุ่ม <strong>🏁 ปักหมุด T2</strong></span>
        </div>
      `;
    } else if (mark1 && mark2) {
      const dt = mark2.day - mark1.day;
      let dLon = mark2.lon - mark1.lon;
      if (dLon < -180) dLon += 360;
      if (dt > 0.2 && dLon > 1) {
        const speed = dLon / dt;
        const period = 360 / speed;
        calcHtml = `
          <div style="margin-top:8px; padding:10px; background:#1e2542; border:2px solid var(--pastel-mint); font-size:0.9rem;">
            <strong style="color:var(--pastel-mint);">✅ ผลการคำนวณคาบการหมุน (${spot.code} ที่ละติจูด ${Math.abs(spot.lat)}°):</strong><br>
            • เวลาที่ผ่านไป (Δt): <strong>${dt.toFixed(1)} วัน</strong> | มุมที่เคลื่อนที่ (Δλ): <strong>${dLon.toFixed(1)}°</strong><br>
            • อัตราการหมุน: <strong style="color:var(--pastel-sky);">${speed.toFixed(2)}°/วัน</strong> → คาบการหมุน (360°/ω) = <strong style="color:var(--gold); font-size:1.05rem;">${period.toFixed(1)} วัน</strong>
          </div>
        `;
      } else {
        calcHtml = `
          <div style="margin-top:8px; padding:8px; background:#2b1b2e; border:2px solid var(--pastel-pink); font-size:0.88rem;">
            ⚠️ กรุณาปักหมุด T2 ในวันที่มากกว่า T1 (และให้จุดยังคงเคลื่อนที่ไปทางขวาบนด้านหน้าดวงอาทิตย์)
          </div>
        `;
      }
    }

    trackerPanel.innerHTML = `
      <div class="dialogue-title">☀️ กำลังติดตาม: ${spot.name}</div>
      <div class="dialogue-text">
        • ตำแหน่งปัจจุบัน: <strong style="color:${isVisible ? 'var(--pastel-mint)' : 'var(--pastel-pink)'};">
          ${isVisible ? `ลองจิจูด ${curLon >= 0 ? '+' : ''}${curLon.toFixed(1)}° (ด้านหน้า)` : 'อ้อมไปด้านหลังดวงอาทิตย์'}
        </strong><br>
        • ขนาดกลุ่มจุดมืด: <strong style="color:var(--gold);">${spot.earthDiameters} เท่าของโลก</strong> (~${earthKm} กม.) | อุณหภูมิ ~3,800 K (เย็นกว่าผิวรอบนอก 5,800 K จึงดูมืด)
      </div>
      ${calcHtml}
      <div style="font-size:0.84rem; color:var(--text-muted); border-top:2px dashed #384475; margin-top:10px; padding-top:8px;">
        🔬 <strong>ข้อสังเกตสำคัญ:</strong> ดวงอาทิตย์เป็นแก๊สพลาสมาไม่ใช่ของแข็ง แถบเส้นศูนย์สูตรจึงหมุนเร็วกว่า (~26–27 วัน) แถบละติจูดสูง (~29–30 วัน) ลองรีเซ็ตไป <strong>DAY 0</strong> แล้วกดเล่นเวลาดู AR-3670 วิ่งแซง AR-3682!
      </div>
    `;
  }

  function drawEarthPixel(cx, cy, r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#2d7dd2';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.fillStyle = '#6cc551';
    ctx.fillRect(cx - r * 0.5, cy - r * 0.4, r * 0.7, r * 0.6);
    ctx.fillRect(cx + r * 0.1, cy + r * 0.1, r * 0.6, r * 0.5);
    ctx.restore();
  }

  function drawSunDisk(t) {
    // พื้นหลังอวกาศฝั่งซ้าย (0..202)
    ctx.fillStyle = '#060812';
    ctx.fillRect(0, 0, 203, 186);

    const cx = 102;
    const cy = 98;
    const R = 68;
    const isHAlpha = filterMode === 'halpha';

    // เปลวสุริยะ (Prominences) ในโหมด H-Alpha
    if (isHAlpha) {
      const wave = Math.sin(t * 2) * 2;
      ctx.strokeStyle = '#ff5e57';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx + R - 2, cy - 18, 9 + wave * 0.4, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx - R + 2, cy + 22, 11 - wave * 0.4, Math.PI / 2, (Math.PI * 3) / 2);
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    // แสงโคโรนาฟุ้งรอบดวงอาทิตย์
    ctx.fillStyle = isHAlpha ? 'rgba(255, 75, 62, 0.16)' : 'rgba(244, 197, 66, 0.15)';
    ctx.beginPath();
    ctx.arc(cx, cy, R + 7, 0, Math.PI * 2);
    ctx.fill();

    // ผิวดวงอาทิตย์พร้อม Limb Darkening (กลางสว่าง ขอบคล้ำลง)
    const grad = ctx.createRadialGradient(cx, cy, R * 0.15, cx, cy, R);
    if (isHAlpha) {
      grad.addColorStop(0, '#ff8b42');
      grad.addColorStop(0.65, '#d63031');
      grad.addColorStop(1, '#6b0f1a');
    } else {
      grad.addColorStop(0, '#fff7cc');
      grad.addColorStop(0.6, '#f4c542');
      grad.addColorStop(0.88, '#e67e22');
      grad.addColorStop(1, '#a84300');
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = grad;
    ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

    // เม็ดแก๊สเดือด (Solar Granulation)
    GRANULES.forEach((g) => {
      ctx.fillStyle = isHAlpha
        ? g.bright
          ? 'rgba(255, 190, 120, 0.22)'
          : 'rgba(110, 10, 10, 0.2)'
        : g.bright
        ? 'rgba(255, 255, 230, 0.22)'
        : 'rgba(180, 90, 0, 0.18)';
      ctx.fillRect(Math.floor(cx + g.dx), Math.floor(cy + g.dy), 2, 2);
    });

    // เส้นกริดละติจูด-ลองจิจูด (Heliographic Grid)
    if (showGrid) {
      ctx.strokeStyle = isHAlpha ? 'rgba(255, 220, 200, 0.25)' : 'rgba(90, 45, 0, 0.28)';
      ctx.lineWidth = 1;
      // เส้นละติจูด (0°, ±30°, ±60°)
      [-60, -30, 0, 30, 60].forEach((lat) => {
        const y = cy - R * Math.sin((lat * Math.PI) / 180);
        ctx.beginPath();
        ctx.moveTo(cx - R, y);
        ctx.lineTo(cx + R, y);
        ctx.stroke();
      });
      // เส้นลองจิจูด (-60°, -30°, 0°, +30°, +60°)
      [-60, -30, 0, 30, 60].forEach((lon) => {
        const rx = Math.abs(R * Math.sin((lon * Math.PI) / 180));
        ctx.beginPath();
        if (lon === 0) {
          ctx.moveTo(cx, cy - R);
          ctx.lineTo(cx, cy + R);
        } else {
          ctx.ellipse(cx, cy, rx, R, 0, 0, Math.PI * 2);
        }
        ctx.stroke();
      });
    }

    // วาดจุดบนดวงอาทิตย์ทั้ง 3 กลุ่ม (พร้อมการบีบแบนตามความโค้งทรงกลม)
    SUNSPOT_GROUPS.forEach((g) => {
      const lon = getSpotLon(g, day);
      if (Math.abs(lon) > 89) return; // อยู่ด้านหลังดวงอาทิตย์

      const lonRad = (lon * Math.PI) / 180;
      const latRad = (g.lat * Math.PI) / 180;
      const sx = cx + R * Math.cos(latRad) * Math.sin(lonRad);
      const sy = cy - R * Math.sin(latRad);
      const foreshorten = Math.max(0.18, Math.cos(lonRad));

      // ในโหมด H-Alpha มีบริเวณสว่าง (Plage) รอบจุดมืด
      if (isHAlpha) {
        ctx.fillStyle = 'rgba(255, 240, 180, 0.45)';
        ctx.beginPath();
        ctx.ellipse(sx, sy, g.penumbraR * 1.45 * foreshorten, g.penumbraR * 1.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // วงนอกสีน้ำตาลเทา (Penumbra)
      ctx.fillStyle = isHAlpha ? '#5c1414' : '#7a3e0a';
      ctx.beginPath();
      ctx.ellipse(sx, sy, g.penumbraR * foreshorten, g.penumbraR, 0, 0, Math.PI * 2);
      ctx.fill();

      // แกนกลางสีดำสนิท (Umbra)
      ctx.fillStyle = '#140c08';
      ctx.beginPath();
      ctx.ellipse(sx, sy, g.umbraR * foreshorten, g.umbraR, 0, 0, Math.PI * 2);
      ctx.fill();

      // จุดบริวารในกลุ่ม
      g.subSpots.forEach((sub) => {
        const subX = sx + sub.dx * foreshorten;
        const subY = sy + sub.dy;
        ctx.fillStyle = isHAlpha ? '#5c1414' : '#7a3e0a';
        ctx.beginPath();
        ctx.ellipse(subX, subY, sub.r * 1.3 * foreshorten, sub.r * 1.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#140c08';
        ctx.beginPath();
        ctx.ellipse(subX, subY, sub.r * 0.7 * foreshorten, sub.r * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // กรอบเล็งสีเขียวมิ้นต์รอบกลุ่มจุดที่กำลังเลือก
      if (g.id === selectedId) {
        ctx.strokeStyle = '#8be9c6';
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.floor(sx - 11), Math.floor(sy - 11), 22, 22);
      }
    });

    ctx.restore();

    // ป้ายทิศการหมุนของดวงอาทิตย์ (E -> W)
    ctx.font = '5px "Press Start 2P", monospace';
    ctx.fillStyle = '#8ecae6';
    ctx.textAlign = 'left';
    ctx.fillText('E', 16, 100);
    ctx.textAlign = 'right';
    ctx.fillText('W', 188, 100);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#b8c1ec';
    ctx.fillText('ROTATION →', cx, 178);

    // เทียบโลกขนาดจริง 1:1 ข้างดวงอาทิตย์ (โลกมีเส้นผ่านศูนย์กลาง 1/109 ของดวงอาทิตย์ ~1.3px!)
    if (showEarthScale) {
      ctx.fillStyle = '#8ecae6';
      ctx.fillRect(18, 152, 2, 2);
      ctx.strokeStyle = 'rgba(142, 202, 230, 0.6)';
      ctx.strokeRect(15, 149, 8, 8);
      ctx.font = '5px "Press Start 2P", monospace';
      ctx.fillStyle = '#8ecae6';
      ctx.textAlign = 'left';
      ctx.fillText('EARTH', 10, 168);
      ctx.fillStyle = '#b8c1ec';
      ctx.fillText('(1:1)', 12, 176);
    }
  }

  // ฝั่งขวา (205..320): จอขยาย 4x เทียบขนาดจุดมืดกับโลก
  function drawScaleComparePanel() {
    const x0 = 205;
    const w = 115;
    const spot = getSelectedSpot();

    ctx.fillStyle = '#10152b';
    ctx.fillRect(x0, 0, w, 186);

    // ช่องบน: ขยายกลุ่มจุดมืดที่เลือก
    const zCx = x0 + w / 2;
    const zCy = 66;
    const zoom = 2.6;

    // พื้นผิวดวงอาทิตย์ด้านหลัง
    ctx.fillStyle = filterMode === 'halpha' ? '#c0392b' : '#f4c542';
    ctx.fillRect(x0 + 8, 22, w - 16, 88);
    ctx.strokeStyle = '#090b14';
    ctx.strokeRect(x0 + 8, 22, w - 16, 88);

    // วาดกลุ่มจุดมืดแบบขยาย
    ctx.save();
    ctx.beginPath();
    ctx.rect(x0 + 8, 22, w - 16, 88);
    ctx.clip();

    ctx.fillStyle = filterMode === 'halpha' ? '#5c1414' : '#7a3e0a';
    ctx.beginPath();
    ctx.arc(zCx - 6, zCy, spot.penumbraR * zoom, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#140c08';
    ctx.beginPath();
    ctx.arc(zCx - 6, zCy, spot.umbraR * zoom, 0, Math.PI * 2);
    ctx.fill();

    spot.subSpots.forEach((sub) => {
      ctx.fillStyle = filterMode === 'halpha' ? '#5c1414' : '#7a3e0a';
      ctx.beginPath();
      ctx.arc(zCx - 6 + sub.dx * zoom, zCy + sub.dy * zoom, sub.r * 1.2 * zoom, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#140c08';
      ctx.beginPath();
      ctx.arc(zCx - 6 + sub.dx * zoom, zCy + sub.dy * zoom, sub.r * 0.7 * zoom, 0, Math.PI * 2);
      ctx.fill();
    });

    // วาดลูกโลกเทียบสเกลจริงในกรอบขยาย (สเกลเดียวกันเป๊ะ!)
    // เส้นผ่านศูนย์กลางจุดมืด ~ spot.penumbraR * 2 * zoom -> โลกมีขนาดตามอัตราส่วน spot.earthDiameters
    const spotSpanPx = spot.penumbraR * 2.2 * zoom;
    const earthR = Math.max(3, spotSpanPx / (spot.earthDiameters * 2));
    const ex = x0 + w - 22;
    const ey = 96;
    drawEarthPixel(ex, ey, earthR);

    ctx.strokeStyle = '#8be9c6';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(ex, ey, earthR + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();

    // คำอธิบายสเกลด้านล่างจอขยาย
    ctx.font = '6px "Press Start 2P", monospace';
    ctx.fillStyle = '#8be9c6';
    ctx.textAlign = 'center';
    ctx.fillText(spot.code, zCx, 126);

    ctx.font = 'bold 9px "Sarabun", sans-serif';
    ctx.fillStyle = '#f4f6fc';
    ctx.fillText(`กว้าง ≈ ${spot.earthDiameters} เท่าของโลก`, zCx, 141);

    // แถบเปรียบเทียบลูกโลกเรียงต่อกัน
    const count = Math.floor(spot.earthDiameters);
    const startX = zCx - ((count - 1) * 14) / 2;
    for (let i = 0; i < count; i++) {
      drawEarthPixel(startX + i * 14, 158, 5);
    }

    ctx.font = '5px "Press Start 2P", monospace';
    ctx.fillStyle = '#f4c542';
    ctx.fillText('SUN = 109x EARTH', zCx, 177);
  }

  function renderFrame(time) {
    const t = time * 0.003;

    if (isPlaying) {
      day = (day + 0.03) % 28;
      slDay.value = day.toFixed(1);
      valDay.textContent = `DAY ${day.toFixed(1)}`;
      updateTrackerPanel();
    }

    drawSunDisk(t);
    drawScaleComparePanel();

    // เส้นแบ่งกลางสีทอง
    ctx.fillStyle = '#f4c542';
    ctx.fillRect(203, 0, 2, 186);

    // แถบหัวข้อ HUD ด้านบน
    ctx.fillStyle = 'rgba(9, 11, 20, 0.85)';
    ctx.fillRect(0, 0, 203, 14);
    ctx.fillRect(205, 0, 115, 14);
    ctx.font = '6px "Press Start 2P", monospace';
    ctx.fillStyle = '#f4c542';
    ctx.textAlign = 'center';
    ctx.fillText(filterMode === 'white' ? 'SOLAR DISK (WHITE LIGHT)' : 'SOLAR DISK (H-ALPHA)', 101, 10);
    ctx.fillText('EARTH SCALE', 262, 10);

    animId = requestAnimationFrame(renderFrame);
  }

  // Event Listeners
  container.querySelector('#back-hub').addEventListener('click', () => {
    cancelAnimationFrame(animId);
    navigate('hub');
  });

  btnGrid.addEventListener('click', () => {
    showGrid = !showGrid;
    btnGrid.className = `pixel-btn ${showGrid ? 'active' : 'ghost'}`;
  });

  btnFilter.addEventListener('click', () => {
    filterMode = filterMode === 'white' ? 'halpha' : 'white';
    btnFilter.className = `pixel-btn ${filterMode === 'halpha' ? 'active' : 'ghost'}`;
    btnFilter.textContent = filterMode === 'white' ? '🔭 ฟิลเตอร์: แสงขาว' : '🔭 ฟิลเตอร์: H-Alpha';
  });

  container.querySelectorAll('#spot-buttons button').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedId = btn.dataset.spot;
      mark1 = null;
      mark2 = null;
      container.querySelectorAll('#spot-buttons button').forEach((b) => {
        b.className = `pixel-btn ${b.dataset.spot === selectedId ? 'active' : 'ghost'}`;
      });
      updateTrackerPanel();
    });
  });

  slDay.addEventListener('input', (e) => {
    day = Number(e.target.value);
    valDay.textContent = `DAY ${day.toFixed(1)}`;
    updateTrackerPanel();
  });

  btnPlay.addEventListener('click', () => {
    isPlaying = !isPlaying;
    btnPlay.textContent = isPlaying ? '⏸ หยุดเวลา' : '▶ เล่นเวลา';
  });

  container.querySelector('#btn-step').addEventListener('click', () => {
    day = (day + 1) % 28;
    slDay.value = day.toFixed(1);
    valDay.textContent = `DAY ${day.toFixed(1)}`;
    updateTrackerPanel();
  });

  container.querySelector('#btn-mark1').addEventListener('click', () => {
    const spot = getSelectedSpot();
    const lon = getSpotLon(spot, day);
    if (Math.abs(lon) > 88) {
      alert('จุดมืดนี้อยู่ด้านหลังดวงอาทิตย์ครับ กรุณาเลื่อนวันให้จุดโผล่มาด้านหน้าก่อนปักหมุด');
      return;
    }
    mark1 = { day, lon, spotId: selectedId };
    mark2 = null;
    updateTrackerPanel();
  });

  container.querySelector('#btn-mark2').addEventListener('click', () => {
    if (!mark1) {
      alert('กรุณากดปักหมุด T1 ก่อนครับ');
      return;
    }
    const spot = getSelectedSpot();
    const lon = getSpotLon(spot, day);
    if (Math.abs(lon) > 88) {
      alert('จุดมืดนี้อยู่ด้านหลังดวงอาทิตย์ครับ กรุณาปักหมุดขณะที่จุดยังอยู่ด้านหน้า');
      return;
    }
    mark2 = { day, lon, spotId: selectedId };
    updateTrackerPanel();
  });

  container.querySelector('#btn-clear-marks').addEventListener('click', () => {
    mark1 = null;
    mark2 = null;
    updateTrackerPanel();
  });

  updateTrackerPanel();
  animId = requestAnimationFrame(renderFrame);

  return () => cancelAnimationFrame(animId);
}