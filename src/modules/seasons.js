// src/modules/seasons.js
// โมดูล 4: Season Quest — ฤดูกาลกับมุมตกกระทบของแสง (Constant Beam Width + Crisp Thai Labels)

const AXIAL_TILT = 23.4;
const MONTH_NAMES = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function dayOfYearToDate(doy) {
  let d = Math.floor(doy) % 365;
  if (d < 0) d += 365;
  let m = 0;
  while (d >= DAYS_IN_MONTH[m]) {
    d -= DAYS_IN_MONTH[m];
    m++;
  }
  return `${d + 1} ${MONTH_NAMES[m]}`;
}

function formatLat(lat) {
  if (Math.abs(lat) < 0.05) return '0.0° (เส้นศูนย์สูตร)';
  return `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? 'N' : 'S'}`;
}

function getAstroSeason(doy, lat) {
  const d = Math.floor(doy) % 365;
  const isNorth = lat >= 0;
  if (d >= 79 && d < 171) return isNorth ? 'ฤดูใบไม้ผลิ' : 'ฤดูใบไม้ร่วง';
  if (d >= 171 && d < 265) return isNorth ? 'ฤดูร้อน' : 'ฤดูหนาว';
  if (d >= 265 && d < 355) return isNorth ? 'ฤดูใบไม้ร่วง' : 'ฤดูใบไม้ผลิ';
  return isNorth ? 'ฤดูหนาว' : 'ฤดูร้อน';
}

export function renderSeasonsModule(container, navigate) {
  let dayOfYear = 171; // 21 มิ.ย.
  let latitude = 14.5; // อ.เสิงสาง จ.นครราชสีมา (~14.5°N)
  let isPlaying = false;
  let animId = null;

  container.innerHTML = `
    <div class="container">
      <div class="module-topbar">
        <div>
          <span class="pixel-font" style="font-size: 0.72rem; color: var(--gold);">STATION 04 // SEASON QUEST</span>
          <h2 style="font-size: 1.4rem;">ฤดูกาลกับมุมตกกระทบของแสง</h2>
          <p style="font-size: 0.92rem; color: var(--text-muted);">ทำไมโลกจึงมีฤดูกาล? ลากวันที่และละติจูด แล้วดูมุมที่แสงตกกระทบพื้นผิวโลก</p>
        </div>
        <button class="pixel-btn secondary" id="back-hub">◀ กลับหน้าแผนที่</button>
      </div>

      <!-- หน้าจอจำลอง 16-bit -->
      <div class="canvas-frame" style="margin-bottom: 12px;">
        <canvas id="season-canvas" width="320" height="186" style="display:block;width:100%;height:auto;aspect-ratio:320/186;image-rendering:pixelated;"></canvas>
      </div>

      <!-- คำอธิบายสั้นใต้ภาพ -->
      <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:10px; margin-bottom:16px; font-size:0.85rem; color:var(--text-muted);">
        <div class="pixel-box" style="padding:10px 12px;">
          <strong style="color:var(--gold);">มุมมองจากอวกาศ:</strong> แกนโลกเอียง 23.4° และชี้ไปทางเดิมตลอดการโคจร จุดสี่เหลี่ยมคือวันที่ 21 มี.ค., 21 มิ.ย., 23 ก.ย., 22 ธ.ค.
        </div>
        <div class="pixel-box" style="padding:10px 12px;">
          <strong style="color:var(--pastel-pink);">มุมมองด้านข้างตอนเที่ยงวัน:</strong> ธงสีชมพูคือตำแหน่งของเรา แถบสีส้มคือลำแสงความหนาคงที่ แสงเฉียงมากจะกระจายบนพื้นที่กว้างขึ้น
        </div>
      </div>

      <div class="scanner-layout">
        <!-- ผลที่อ่านได้ 6 ช่อง + สูตร -->
        <div class="dialogue-box" style="margin-top: 0;">
          <div class="dialogue-title" style="margin-bottom: 10px;">📊 ผลที่อ่านได้</div>
          <div id="readout-grid" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(135px, 1fr)); gap:8px; margin-bottom:12px;"></div>
          <div style="font-size: 0.86rem; color: var(--text-muted); border-top: 2px dashed #384475; padding-top: 10px;">
            💡 <strong style="color:var(--gold);">สูตรที่ใช้:</strong> ความเข้มแสงต่อพื้นที่ ∝ cos(มุมตกกระทบ) ยิ่งมุมตกกระทบน้อย (แสงเกือบตั้งฉาก) ยิ่งร้อน ประเทศไทยได้รับแสงเกือบตั้งฉากเกือบทั้งปี ส่วนฤดูฝนและหนาวของไทยยังเกี่ยวกับลมมรสุมด้วย
          </div>
        </div>

        <!-- แผงควบคุม วันที่ & ละติจูด -->
        <aside class="pixel-box">
          <div class="control-group">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="control-label">1. วันที่</span>
              <span class="pixel-font" style="font-size:0.72rem; color:var(--gold);" id="val-date"></span>
            </div>
            <input type="range" id="sl-day" min="0" max="364" value="${dayOfYear}" style="width:100%; accent-color: var(--gold); cursor:pointer;" />
            <div class="btn-grid" style="margin-top:8px;" id="quick-dates">
              <button class="pixel-btn ghost" data-day="79" style="padding:6px; font-size:0.82rem;">21 มี.ค.</button>
              <button class="pixel-btn ghost" data-day="171" style="padding:6px; font-size:0.82rem;">21 มิ.ย.</button>
              <button class="pixel-btn ghost" data-day="265" style="padding:6px; font-size:0.82rem;">23 ก.ย.</button>
              <button class="pixel-btn ghost" data-day="355" style="padding:6px; font-size:0.82rem;">22 ธ.ค.</button>
            </div>
            <button class="pixel-btn secondary" id="btn-play-year" style="width:100%; margin-top:8px; padding:6px; font-size:0.85rem;">▶ หมุนรอบปีอัตโนมัติ</button>
          </div>

          <div class="control-group" style="margin-bottom:0;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="control-label">2. ละติจูด</span>
              <span class="pixel-font" style="font-size:0.72rem; color:var(--pastel-pink);" id="val-lat"></span>
            </div>
            <input type="range" id="sl-lat" min="-90" max="90" step="0.5" value="${latitude}" style="width:100%; accent-color: var(--pastel-pink); cursor:pointer;" />
            <div class="btn-grid" style="margin-top:8px;" id="quick-lats">
              <button class="pixel-btn ghost" data-lat="14.5" style="padding:6px; font-size:0.82rem;">🇹🇭 ไทย (14.5°N)</button>
              <button class="pixel-btn ghost" data-lat="0" style="padding:6px; font-size:0.82rem;">🌐 ศูนย์สูตร (0°)</button>
              <button class="pixel-btn ghost" data-lat="66.5" style="padding:6px; font-size:0.82rem;">❄️ อาร์กติก (66.5°N)</button>
              <button class="pixel-btn ghost" data-lat="-33.8" style="padding:6px; font-size:0.82rem;">🦘 ซิดนีย์ (33.8°S)</button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#season-canvas');
  const ctx = canvas.getContext('2d');
  const readoutGrid = container.querySelector('#readout-grid');
  const slDay = container.querySelector('#sl-day');
  const slLat = container.querySelector('#sl-lat');
  const valDate = container.querySelector('#val-date');
  const valLat = container.querySelector('#val-lat');
  const btnPlay = container.querySelector('#btn-play-year');

  function calcSolarData() {
    const orbitRad = ((dayOfYear - 79) / 365) * Math.PI * 2;
    const declination = AXIAL_TILT * Math.sin(orbitRad);

    const incidenceAngle = Math.abs(latitude - declination);
    const noonAlt = 90 - incidenceAngle;
    const cosInc = noonAlt >= 0 ? Math.cos((incidenceAngle * Math.PI) / 180) : 0;
    const intensity = cosInc * 100;
    const spreadRatio = cosInc > 0.05 ? 1 / cosInc : noonAlt >= 0 ? 12 : 0;

    const latRad = (Math.max(-89.9, Math.min(89.9, latitude)) * Math.PI) / 180;
    const decRad = (declination * Math.PI) / 180;
    const cosH = -Math.tan(latRad) * Math.tan(decRad);

    let daylightHours;
    if (cosH <= -1) daylightHours = 24;
    else if (cosH >= 1) daylightHours = 0;
    else daylightHours = (2 * Math.acos(cosH) * 180) / (Math.PI * 15);

    const season = getAstroSeason(dayOfYear, latitude);

    return { orbitRad, declination, incidenceAngle, noonAlt, intensity, spreadRatio, daylightHours, season };
  }

  function updateUI() {
    const d = calcSolarData();
    valDate.textContent = dayOfYearToDate(dayOfYear);
    valLat.textContent = formatLat(latitude);

    const cards = [
      { label: 'ดวงอาทิตย์ตั้งฉากที่ละติจูด', value: formatLat(d.declination), color: 'var(--gold)' },
      { label: 'มุมเงยตอนเที่ยง', value: d.noonAlt >= 0 ? `${d.noonAlt.toFixed(1)}°` : '0.0° (ไม่ขึ้น)', color: 'var(--pastel-sky)' },
      { label: 'มุมตกกระทบ (จากเส้นตั้งฉาก)', value: `${Math.min(90, d.incidenceAngle).toFixed(1)}°`, color: '#ff9f43' },
      { label: 'ความเข้มแสงต่อพื้นที่', value: `${d.intensity.toFixed(0)}%`, color: 'var(--pastel-pink)' },
      { label: 'ความยาวของกลางวัน', value: `${d.daylightHours.toFixed(1)} ชม.`, color: 'var(--pastel-mint)' },
      { label: 'ฤดูตามดาราศาสตร์', value: d.season, color: 'var(--pastel-lav)' },
    ];

    readoutGrid.innerHTML = cards
      .map(
        (c) => `
        <div style="background:#1e2542; border:2px solid #090b14; padding:8px 10px;">
          <div style="font-size:0.76rem; color:var(--text-muted);">${c.label}</div>
          <div style="font-size:1.02rem; font-weight:700; color:${c.color}; margin-top:2px;">${c.value}</div>
        </div>
      `
      )
      .join('');
  }

  function drawOrbitView(data) {
    ctx.fillStyle = '#070a18';
    ctx.fillRect(0, 0, 159, 186);

    ctx.fillStyle = '#485685';
    for (let i = 0; i < 26; i++) {
      ctx.fillRect((i * 37 + 11) % 154 + 2, (i * 29 + 19) % 162 + 16, 1, 1);
    }

    const cx = 80;
    const cy = 100;
    const rx = 52;
    const ry = 42;

    ctx.strokeStyle = '#384475';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // ใช้ฟอนต์ Sarabun สำหรับวันที่ภาษาไทยบน Canvas เพื่อให้อ่านคมชัด
    const markers = [
      { x: cx, y: cy - ry, label: '21 มี.ค.', tx: cx, ty: cy - ry - 6 },
      { x: cx - rx, y: cy, label: '21 มิ.ย.', tx: cx - rx, ty: cy + 13 },
      { x: cx, y: cy + ry, label: '23 ก.ย.', tx: cx, ty: cy + ry + 13 },
      { x: cx + rx, y: cy, label: '22 ธ.ค.', tx: cx + rx, ty: cy + 13 },
    ];
    ctx.font = 'bold 7px "Sarabun", sans-serif';
    ctx.textAlign = 'center';
    markers.forEach((m) => {
      ctx.fillStyle = '#f4c542';
      ctx.fillRect(m.x - 2, m.y - 2, 5, 5);
      ctx.fillStyle = '#d4dcf7';
      ctx.fillText(m.label, m.tx, m.ty);
    });

    ctx.fillStyle = 'rgba(244, 197, 66, 0.2)';
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f4c542';
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5cc';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();

    const ex = cx - Math.sin(data.orbitRad) * rx;
    const ey = cy - Math.cos(data.orbitRad) * ry;

    ctx.strokeStyle = 'rgba(255, 159, 67, 0.45)';
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#2d7dd2';
    ctx.beginPath();
    ctx.arc(ex, ey, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6cc551';
    ctx.fillRect(Math.floor(ex - 4), Math.floor(ey - 3), 4, 4);
    ctx.fillRect(Math.floor(ex + 1), Math.floor(ey), 3, 4);

    const tiltRad = (AXIAL_TILT * Math.PI) / 180;
    const ax = Math.sin(tiltRad) * 14;
    const ay = Math.cos(tiltRad) * 14;
    ctx.strokeStyle = '#f4f6fc';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ex - ax, ey + ay);
    ctx.lineTo(ex + ax, ey - ay);
    ctx.stroke();
    ctx.fillStyle = '#f6a6c1';
    ctx.fillRect(Math.floor(ex + ax - 1), Math.floor(ey - ay - 1), 3, 3);
  }

  function drawNoonSideView(data) {
    const x0 = 161;
    const w = 159;
    ctx.fillStyle = '#090d1f';
    ctx.fillRect(x0, 0, w, 186);

    const cx = x0 + 102;
    const cy = 90;
    const r = 40;
    const tiltRad = (-data.declination * Math.PI) / 180;

    // ตำแหน่งธงสีชมพูบนผิวโลก
    const effectiveAngleRad = ((latitude - data.declination) * Math.PI) / 180;
    const flagX = cx - Math.cos(effectiveAngleRad) * r;
    const flagY = cy - Math.sin(effectiveAngleRad) * r;

    // 1. วาดลำแสงสีส้มความหนาคงที่ (ชนโลกแล้วหยุดที่ผิว ไม่ทะลุไปด้านหลัง)
    const beamHalfH = 9;
    const rawYTop = flagY - beamHalfH;
    const rawYBot = flagY + beamHalfH;

    const getRayEndX = (ly) => {
      const dy = ly - cy;
      if (Math.abs(dy) < r) {
        return cx - Math.sqrt(r * r - dy * dy);
      }
      return x0 + w - 6;
    };

    if (data.noonAlt >= 0) {
      // ระบายแถบแสงทีละแถวพิกเซล (ชนโลกแล้วหยุดทันที)
      ctx.fillStyle = 'rgba(255, 159, 67, 0.28)';
      for (let y = Math.floor(rawYTop); y <= Math.ceil(rawYBot); y++) {
        const endX = getRayEndX(y);
        ctx.fillRect(x0 + 4, y, Math.max(0, endX - (x0 + 4)), 1);
      }

      // เส้นลำแสงสีส้ม 3 เส้น (บน-กลาง-ล่าง)
      ctx.strokeStyle = '#ff9f43';
      ctx.lineWidth = 1.2;
      [rawYTop, flagY, rawYBot].forEach((ly) => {
        const endX = getRayEndX(ly);
        ctx.beginPath();
        ctx.moveTo(x0 + 4, ly);
        ctx.lineTo(endX, ly);
        ctx.stroke();
      });
      ctx.lineWidth = 1;
    }

    // 2. วาดชั้นบรรยากาศและลูกโลกทับลงไป
    ctx.fillStyle = 'rgba(142, 202, 230, 0.14)';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tiltRad);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#2d7dd2';
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.fillStyle = '#e8f1f8';
    ctx.fillRect(-r, -r, r * 2, 7);
    ctx.fillRect(-r, r - 7, r * 2, 7);
    ctx.fillStyle = '#6cc551';
    ctx.fillRect(-24, -20, 18, 15);
    ctx.fillRect(-12, -2, 16, 16);
    ctx.fillRect(8, -16, 18, 14);

    ctx.strokeStyle = 'rgba(244, 197, 66, 0.75)';
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // เงากลางคืนครึ่งขวา
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(6, 9, 24, 0.72)';
    ctx.fillRect(cx, cy - r, r + 2, r * 2);
    ctx.restore();

    // 3. ไฮไลต์ส่วนโค้งสีเหลืองบนผิวโลกเฉพาะช่วงที่ลำแสงตกกระทบจริง
    if (data.noonAlt >= 0) {
      const hitYTop = Math.max(cy - r, Math.min(cy + r, rawYTop));
      const hitYBot = Math.max(cy - r, Math.min(cy + r, rawYBot));
      const hitXTop = cx - Math.sqrt(Math.max(0, r * r - Math.pow(hitYTop - cy, 2)));
      const hitXBot = cx - Math.sqrt(Math.max(0, r * r - Math.pow(hitYBot - cy, 2)));

      let a1 = Math.atan2(hitYTop - cy, hitXTop - cx);
      let a2 = Math.atan2(hitYBot - cy, hitXBot - cx);
      if (a1 < 0) a1 += Math.PI * 2;
      if (a2 < 0) a2 += Math.PI * 2;

      ctx.strokeStyle = '#f4c542';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, Math.min(a1, a2), Math.max(a1, a2));
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    // 4. แกนหมุน N - S
    const ax = Math.sin(tiltRad) * (r + 11);
    const ay = Math.cos(tiltRad) * (r + 11);
    ctx.strokeStyle = 'rgba(244, 246, 252, 0.65)';
    ctx.beginPath();
    ctx.moveTo(cx + ax, cy - ay);
    ctx.lineTo(cx - ax, cy + ay);
    ctx.stroke();

    // 5. ธงสีชมพู
    const nx = (flagX - cx) / r;
    const ny = (flagY - cy) / r;
    const poleTopX = flagX + nx * 12;
    const poleTopY = flagY + ny * 12;

    ctx.strokeStyle = '#f4f6fc';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(flagX, flagY);
    ctx.lineTo(poleTopX, poleTopY);
    ctx.stroke();
    ctx.fillStyle = '#f6a6c1';
    ctx.fillRect(Math.floor(poleTopX - 2), Math.floor(poleTopY - 2), 6, 4);

    // 6. แถบบอกความยาวเส้นแสง (Beam Spread Bar) ด้านล่างแบบคลีนๆ
    ctx.fillStyle = 'rgba(18, 22, 41, 0.92)';
    ctx.fillRect(x0 + 6, 158, w - 12, 22);
    ctx.strokeStyle = '#384475';
    ctx.strokeRect(x0 + 6, 158, w - 12, 22);

    ctx.font = '5px "Press Start 2P", monospace';
    ctx.fillStyle = '#b8c1ec';
    ctx.textAlign = 'left';
    ctx.fillText('SPREAD', x0 + 10, 167);

    const barMaxW = 92;
    const barX = x0 + 10;
    const barY = 171;
    ctx.fillStyle = '#1e2542';
    ctx.fillRect(barX, barY, barMaxW, 5);

    if (data.noonAlt >= 0 && data.spreadRatio > 0) {
      const fillW = Math.min(barMaxW, Math.max(12, Math.round((data.spreadRatio / 4) * barMaxW)));
      ctx.fillStyle = data.spreadRatio < 1.3 ? '#ff7b54' : data.spreadRatio < 2.2 ? '#f4c542' : '#8ecae6';
      ctx.fillRect(barX, barY, fillW, 5);

      ctx.fillStyle = '#f4c542';
      ctx.textAlign = 'right';
      const ratioTxt = data.spreadRatio > 9.9 ? '>9.9x' : `${data.spreadRatio.toFixed(1)}x`;
      ctx.fillText(ratioTxt, x0 + w - 10, 175);
    } else {
      ctx.fillStyle = '#f6a6c1';
      ctx.textAlign = 'right';
      ctx.fillText('DARK', x0 + w - 10, 175);
    }
  }

  function renderFrame() {
    if (isPlaying) {
      dayOfYear = (dayOfYear + 0.65) % 365;
      slDay.value = Math.floor(dayOfYear);
      updateUI();
    }

    const data = calcSolarData();
    drawOrbitView(data);
    drawNoonSideView(data);

    // เส้นแบ่งกลางสีทอง
    ctx.fillStyle = '#f4c542';
    ctx.fillRect(159, 0, 2, 186);

    // แถบหัวข้อ HUD ด้านบน
    ctx.fillStyle = 'rgba(9, 11, 20, 0.85)';
    ctx.fillRect(0, 0, 159, 14);
    ctx.fillRect(161, 0, 159, 14);
    ctx.font = '6px "Press Start 2P", monospace';
    ctx.fillStyle = '#f4c542';
    ctx.textAlign = 'center';
    ctx.fillText('SPACE ORBIT (23.4°)', 79, 10);
    ctx.fillText('NOON SIDE VIEW', 240, 10);

    animId = requestAnimationFrame(renderFrame);
  }

  container.querySelector('#back-hub').addEventListener('click', () => {
    cancelAnimationFrame(animId);
    navigate('hub');
  });

  slDay.addEventListener('input', (e) => {
    dayOfYear = Number(e.target.value);
    updateUI();
  });

  slLat.addEventListener('input', (e) => {
    latitude = Number(e.target.value);
    updateUI();
  });

  container.querySelectorAll('#quick-dates button').forEach((btn) => {
    btn.addEventListener('click', () => {
      dayOfYear = Number(btn.dataset.day);
      slDay.value = dayOfYear;
      updateUI();
    });
  });

  container.querySelectorAll('#quick-lats button').forEach((btn) => {
    btn.addEventListener('click', () => {
      latitude = Number(btn.dataset.lat);
      slLat.value = latitude;
      updateUI();
    });
  });

  btnPlay.addEventListener('click', () => {
    isPlaying = !isPlaying;
    btnPlay.textContent = isPlaying ? '⏸ หยุดหมุน' : '▶ หมุนรอบปีอัตโนมัติ';
  });

  updateUI();
  animId = requestAnimationFrame(renderFrame);

  return () => cancelAnimationFrame(animId);
}