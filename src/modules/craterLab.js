// src/modules/craterLab.js
// โมดูล 3: หลุมอุกกาบาต (Crater Impact Lab — Side/Top View, Labels, Accurate Ejecta)

const SCALE_COMPARISONS = [
  { maxM: 120, text: 'ใหญ่พอๆ กับสนามฟุตบอลโรงเรียน' },
  { maxM: 400, text: 'ใหญ่ครอบคลุมพื้นที่โรงเรียนเสิงสางทั้งโรงเรียน' },
  { maxM: 1500, text: 'ใหญ่กว่าหลุมอุกกาบาต Barringer (สหรัฐฯ)' },
  { maxM: 5000, text: 'ใหญ่พอๆ กับตัวอำเภอเสิงสาง!' },
  { maxM: Infinity, text: 'ระดับมหึมา! เกิดยอดเขาใจกลางหลุม (Central Peak)' },
];

const FEATURE_INFO = {
  rim: {
    title: 'ขอบหลุมยกตัว (Crater Rim)',
    desc: 'เกิดจากแรงกระแทกดันชั้นหินรอบนอกให้พลิกยกตัวสูงขึ้น ผสมกับเศษหินและฝุ่น (Ejecta) ที่กระเด็นมาทับถมบริเวณปากหลุม',
  },
  floor: {
    title: 'พื้นหลุม (Crater Floor)',
    desc: 'แอ่งด้านในที่ถูกแรงระเบิดจากการพุ่งชนขุดลึกลงไป พื้นผิวด้านล่างมักมีเศษหินหลอมเหลวและเรโกลิธที่ตกลงมาทับถม',
  },
  peak: {
    title: 'ยอดกลางหลุม (Central Peak)',
    desc: 'เกิดเฉพาะในหลุมขนาดใหญ่พลังงานสูง เมื่อชั้นหินด้านล่างถูกอัดอย่างรุนแรงแล้ว "ดีดตัวกลับ" (Rebound) คล้ายหยดน้ำกระเซ็นตรงกลางผิวน้ำ',
  },
};

const SPACE_STARS = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 37 + 11) % 154 + 2,
  y: (i * 23 + 17) % 105 + 16,
  bright: i % 5 === 0,
}));

const REGOLITH_NOISE = Array.from({ length: 180 }, (_, i) => ({
  x: 162 + ((i * 53 + 7) % 156),
  y: 16 + ((i * 41 + 13) % 156),
  dark: i % 2 === 0,
}));

export function renderCraterLabModule(container, navigate) {
  let sizeM = 20;
  let velocityKmS = 20;
  let angleDeg = 45;
  let showLabels = true;

  let terrain = [];
  let craters = [];
  let latestSideCrater = null; // เก็บพิกัดหลุมล่าสุดฝั่ง Side View สำหรับป้ายชี้
  let hoveredFeature = null;
  let activeMeteor = null;
  let particles = [];
  let shakeFrames = 0;
  let lastImpactStats = null;
  let animId = null;

  function initSurface() {
    terrain = Array.from({ length: 159 }, (_, x) => 136 + Math.sin(x * 0.08) * 1.5);
    craters = [];
    latestSideCrater = null;
    hoveredFeature = null;
    particles = [];
    activeMeteor = null;
    lastImpactStats = null;
  }

  initSurface();

  container.innerHTML = `
    <div class="container">
      <div class="module-topbar">
        <div>
          <span class="pixel-font" style="font-size: 0.72rem; color: var(--gold);">STATION 03 // CRATER IMPACT LAB</span>
          <h2 style="font-size: 1.4rem;">ห้องทดลองจำลองการเกิดหลุมอุกกาบาต</h2>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
          <button class="pixel-btn active" id="btn-labels">🏷️ ป้ายส่วนประกอบ: เปิด</button>
          <button class="pixel-btn secondary" id="back-hub">◀ กลับหน้าแผนที่</button>
        </div>
      </div>

      <div class="canvas-frame" id="crater-wrap" style="margin-bottom: 18px;">
        <canvas id="crater-canvas" width="320" height="175" style="display:block;width:100%;height:auto;aspect-ratio:320/175;image-rendering:pixelated;cursor:crosshair;"></canvas>
      </div>

      <div class="scanner-layout">
        <div class="dialogue-box" id="stats-panel" style="margin-top: 0;"></div>

        <aside class="pixel-box">
          <div class="control-group">
            <div style="display:flex; justify-content:space-between;">
              <span class="control-label">1. ขนาดอุกกาบาต</span>
              <span class="pixel-font" style="font-size:0.7rem; color:var(--pastel-sky);" id="val-size">${sizeM} m</span>
            </div>
            <input type="range" id="sl-size" min="5" max="100" step="5" value="${sizeM}" style="width:100%; accent-color: var(--pastel-sky); cursor:pointer;" />
          </div>

          <div class="control-group">
            <div style="display:flex; justify-content:space-between;">
              <span class="control-label">2. ความเร็วพุ่งชน</span>
              <span class="pixel-font" style="font-size:0.7rem; color:var(--pastel-pink);" id="val-vel">${velocityKmS} km/s</span>
            </div>
            <input type="range" id="sl-vel" min="10" max="50" step="2" value="${velocityKmS}" style="width:100%; accent-color: var(--pastel-pink); cursor:pointer;" />
          </div>

          <div class="control-group">
            <div style="display:flex; justify-content:space-between;">
              <span class="control-label">3. มุมตกกระทบ</span>
              <span class="pixel-font" style="font-size:0.7rem; color:var(--pastel-mint);" id="val-angle">${angleDeg}°</span>
            </div>
            <input type="range" id="sl-angle" min="10" max="90" step="5" value="${angleDeg}" style="width:100%; accent-color: var(--pastel-mint); cursor:pointer;" />
          </div>

          <div class="btn-grid" style="margin-top: 14px;">
            <button class="pixel-btn" id="btn-fire">☄️ ปล่อยอุกกาบาต</button>
            <button class="pixel-btn ghost" id="btn-reset">🧹 เกลี่ยผิวใหม่</button>
          </div>
        </aside>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#crater-canvas');
  const ctx = canvas.getContext('2d');
  const craterWrap = container.querySelector('#crater-wrap');
  const statsPanel = container.querySelector('#stats-panel');
  const btnLabels = container.querySelector('#btn-labels');

  function calcPhysics(dM, vKmS, ang) {
    const density = 3000;
    const radius = dM / 2;
    const mass = (4 / 3) * Math.PI * Math.pow(radius, 3) * density;
    const vMS = vKmS * 1000;
    const energyJ = 0.5 * mass * vMS * vMS;
    const megatons = energyJ / 4.184e15;

    const sinFactor = Math.pow(Math.sin((ang * Math.PI) / 180), 1 / 3);
    const craterDiamM = Math.round(0.065 * Math.pow(energyJ, 1 / 3) * sinFactor);

    const rPx = Math.max(6, Math.min(34, Math.round(Math.pow(craterDiamM, 0.36) * 1.45)));
    const hasPeak = craterDiamM >= 3000;
    const comp = SCALE_COMPARISONS.find((c) => craterDiamM <= c.maxM).text;

    return { energyJ, megatons, craterDiamM, rPx, hasPeak, comp };
  }

  function updateStatsPanel() {
    if (hoveredFeature && FEATURE_INFO[hoveredFeature]) {
      const f = FEATURE_INFO[hoveredFeature];
      statsPanel.innerHTML = `
        <div class="dialogue-title" style="color: var(--pastel-mint);">🔍 ส่วนประกอบหลุม: ${f.title}</div>
        <div class="dialogue-text">${f.desc}</div>
      `;
      return;
    }

    if (!lastImpactStats) {
      statsPanel.innerHTML = `
        <div class="dialogue-title">🌕 พร้อมทดสอบการพุ่งชนบนผิวดวงจันทร์</div>
        <div class="dialogue-text">
          ปรับ <strong>ขนาด ความเร็ว และมุมตกกระทบ</strong> แล้วกด <strong>☄️ ปล่อยอุกกาบาต</strong>
          <br><span style="color:var(--text-muted); font-size:0.9rem;">
            💡 ลองปรับมุม <strong>10°–15°</strong> (ปีกผีเสื้อ 2 ข้าง) เทียบกับ <strong>20°–45°</strong> (แบบหลุม Proclus) และชี้เมาส์ที่หลุมฝั่งซ้ายเพื่อดูชื่อส่วนประกอบ!
          </span>
        </div>
      `;
      return;
    }

    const s = lastImpactStats;
    const mtText =
      s.megatons < 0.01 ? `${(s.megatons * 1000).toFixed(1)} กิโลตัน TNT` : `${s.megatons.toFixed(2)} เมกะตัน TNT`;

    let rayType = 'กระจายสมมาตรรอบทิศทาง 360°';
    if (s.angle <= 15) {
      rayType = 'ปีกผีเสื้อ 2 ข้าง (Butterfly Ejecta — คล้ายหลุม Messier A)';
    } else if (s.angle <= 45) {
      rayType = 'พุ่งเป็นพัดไปด้านหน้า (คล้ายหลุม Proclus — ปลอดเศษหินด้านหลัง)';
    }

    statsPanel.innerHTML = `
      <div class="dialogue-title">💥 ผลการพุ่งชนล่าสุด (หลุมที่ ${craters.length}) — ชี้ที่หลุมฝั่งซ้ายเพื่ออ่านส่วนประกอบ</div>
      <div class="dialogue-text">
        • พลังงานจลน์ (E<sub>k</sub>): <strong style="color:var(--pastel-pink);">${mtText}</strong><br>
        • เส้นผ่านศูนย์กลางหลุม: <strong style="color:var(--gold);">${s.craterDiamM.toLocaleString()} เมตร</strong> (${s.comp})<br>
        • ลักษณะรังสีเศษหิน (Ejecta): <strong style="color:var(--pastel-mint);">${rayType}</strong>
        ${s.hasPeak ? '<br>• <strong style="color:var(--pastel-sky);">✨ พลังงานสูงมาก! เกิดยอดกลางหลุม (Central Peak)</strong>' : ''}
      </div>
    `;
  }

  function triggerImpact(impactX, impactY, phys, ang) {
    shakeFrames = Math.min(18, Math.round(phys.rPx * 0.55));

    const r = phys.rPx;
    const depth = r * 0.48;
    for (let x = 0; x < 159; x++) {
      const dist = Math.abs(x - impactX);
      if (dist < r) {
        const norm = dist / r;
        let bowl = Math.cos(norm * (Math.PI / 2)) * depth;
        if (phys.hasPeak && dist < r * 0.25) {
          bowl -= Math.cos((dist / (r * 0.25)) * (Math.PI / 2)) * (depth * 0.42);
        }
        terrain[x] = Math.min(170, terrain[x] + bowl);
      } else if (dist < r * 1.4) {
        const rimNorm = (dist - r) / (r * 0.4);
        const rimLift = Math.sin(rimNorm * Math.PI) * (depth * 0.28);
        terrain[x] = Math.max(115, terrain[x] - rimLift);
      }
    }

    // บันทึกจุดอ้างอิงหลุมล่าสุดสำหรับป้ายชี้และ Hover
    const rimLeftX = Math.max(8, Math.round(impactX - r * 1.15));
    const rimRightX = Math.min(150, Math.round(impactX + r * 1.15));
    const floorX = Math.min(150, Math.round(impactX + (phys.hasPeak ? r * 0.45 : 0)));
    latestSideCrater = {
      cx: impactX,
      r,
      hasPeak: phys.hasPeak,
      rimLeft: { x: rimLeftX, y: Math.floor(terrain[rimLeftX]) },
      rimRight: { x: rimRightX, y: Math.floor(terrain[rimRightX]) },
      floor: { x: floorX, y: Math.floor(terrain[floorX]) },
      peak: { x: impactX, y: Math.floor(terrain[impactX]) },
    };

    // สร้างหลุมฝั่ง Top View (อุกกาบาตพุ่งมาจากทางซ้าย -> ขวา)
    const topX = 161 + Math.max(24, Math.min(135, Math.round(impactX + (Math.random() - 0.5) * 20)));
    const topY = 42 + Math.floor(Math.random() * 102);

    const rays = [];
    const numRays = 14 + Math.floor(r * 0.45);
    for (let i = 0; i < numRays; i++) {
      let rayAngle;
      if (ang <= 15) {
        // Butterfly Ejecta: เขตปลอดเศษหิน 2 ฝั่ง (ซ้ายและขวา) รังสีพุ่งตั้งฉากขึ้นบน (+PI/2) และลงล่าง (-PI/2)
        const wing = i % 2 === 0 ? Math.PI / 2 : -Math.PI / 2;
        rayAngle = wing + (Math.random() - 0.5) * 0.85;
      } else if (ang <= 45) {
        // Proclus-type: เขตปลอดเศษหินด้านหลังฝั่งเดียว (ทางซ้าย) พุ่งกระจายเป็นพัดไปด้านหน้า ~220°
        rayAngle = (Math.random() - 0.5) * ((220 * Math.PI) / 180);
      } else {
        // สมมาตรรอบทิศ 360°
        rayAngle = (i / numRays) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      }
      rays.push({
        angle: rayAngle,
        len: r * (1.5 + Math.random() * 1.4),
      });
    }

    craters.push({ x: topX, y: topY, rPx: r, hasPeak: phys.hasPeak, rays });

    for (let i = 0; i < 24 + r; i++) {
      const speed = 1 + Math.random() * 2.8;
      const pAngle = -Math.PI * (0.15 + Math.random() * 0.7);
      particles.push({
        x: impactX,
        y: impactY - 2,
        vx: Math.cos(pAngle) * speed,
        vy: Math.sin(pAngle) * speed,
        life: 25 + Math.random() * 25,
        color: i % 3 === 0 ? '#f4c542' : '#cfd2e3',
      });
    }

    lastImpactStats = { ...phys, angle: ang };
    updateStatsPanel();
  }

  function fireMeteor() {
    if (activeMeteor) return;
    const phys = calcPhysics(sizeM, velocityKmS, angleDeg);
    const targetX = 54 + Math.floor(Math.random() * 58);
    const rad = (angleDeg * Math.PI) / 180;
    const speedPx = 3 + velocityKmS * 0.08;
    const startDist = 115;

    activeMeteor = {
      x: targetX - Math.cos(rad) * startDist,
      y: terrain[targetX] - Math.sin(rad) * startDist,
      vx: Math.cos(rad) * speedPx,
      vy: Math.sin(rad) * speedPx,
      sizePx: Math.max(2, Math.round(sizeM / 18)),
      phys,
      angle: angleDeg,
    };
  }

  function drawEarthInBackground() {
    const ex = 30;
    const ey = 40;
    const er = 13;

    ctx.fillStyle = 'rgba(142, 202, 230, 0.18)';
    ctx.beginPath();
    ctx.arc(ex, ey, er + 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#2d7dd2';
    ctx.fillRect(ex - er, ey - er, er * 2, er * 2);
    ctx.fillStyle = '#6cc551';
    ctx.fillRect(ex - 9, ey - 7, 7, 5);
    ctx.fillRect(ex - 5, ey - 2, 6, 7);
    ctx.fillRect(ex + 2, ey - 9, 6, 5);
    ctx.fillStyle = 'rgba(244, 246, 252, 0.85)';
    ctx.fillRect(ex - 11, ey - 3, 6, 2);
    ctx.fillRect(ex - 2, ey + 4, 7, 2);
    ctx.fillStyle = 'rgba(6, 8, 18, 0.72)';
    ctx.beginPath();
    ctx.arc(ex + 8, ey + 6, er + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCallout(px, py, tx, ty, label, highlight) {
    ctx.strokeStyle = highlight ? '#8be9c6' : '#f4c542';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, py - 2);
    ctx.lineTo(tx, ty + 4);
    ctx.stroke();

    ctx.fillStyle = highlight ? '#8be9c6' : '#f4c542';
    ctx.fillRect(px - 1, py - 2, 3, 3);

    ctx.font = '5px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(label).width + 6;
    ctx.fillStyle = 'rgba(9, 11, 20, 0.88)';
    ctx.fillRect(tx - tw / 2, ty - 4, tw, 9);
    ctx.strokeStyle = highlight ? '#8be9c6' : '#f4c542';
    ctx.strokeRect(tx - tw / 2, ty - 4, tw, 9);
    ctx.fillStyle = highlight ? '#8be9c6' : '#f4f6fc';
    ctx.fillText(label, tx, ty + 3);
  }

  function drawSideView() {
    ctx.fillStyle = '#060812';
    ctx.fillRect(0, 0, 159, 175);

    SPACE_STARS.forEach((s) => {
      ctx.fillStyle = s.bright ? '#f4f6fc' : '#5c6b9c';
      ctx.fillRect(s.x, s.y, 1, 1);
    });

    drawEarthInBackground();

    for (let x = 0; x < 159; x++) {
      const y = Math.floor(terrain[x]);
      ctx.fillStyle = '#9a9eb8';
      ctx.fillRect(x, y, 1, 3);
      ctx.fillStyle = '#686d8a';
      ctx.fillRect(x, y + 3, 1, 8);
      ctx.fillStyle = '#3a3e54';
      ctx.fillRect(x, y + 11, 1, 175 - (y + 11));
    }

    // วาดป้ายชี้ส่วนประกอบบนหลุมล่าสุด
    if (showLabels && latestSideCrater && !activeMeteor) {
      const c = latestSideCrater;
      drawCallout(c.rimLeft.x, c.rimLeft.y, Math.max(18, c.rimLeft.x - 6), c.rimLeft.y - 22, 'RIM', hoveredFeature === 'rim');
      drawCallout(c.floor.x, c.floor.y, Math.min(140, c.floor.x + 14), c.floor.y - 26, 'FLOOR', hoveredFeature === 'floor');
      if (c.hasPeak) {
        drawCallout(c.peak.x, c.peak.y, c.peak.x, c.peak.y - 38, 'CENTRAL PEAK', hoveredFeature === 'peak');
      }
    }

    if (activeMeteor) {
      const m = activeMeteor;
      ctx.strokeStyle = 'rgba(244, 197, 66, 0.7)';
      ctx.lineWidth = Math.max(1, m.sizePx - 1);
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 4, m.y - m.vy * 4);
      ctx.stroke();

      ctx.fillStyle = '#f6a6c1';
      ctx.fillRect(Math.floor(m.x - m.sizePx), Math.floor(m.y - m.sizePx), m.sizePx * 2, m.sizePx * 2);
      ctx.fillStyle = '#fff5cc';
      ctx.fillRect(Math.floor(m.x - 1), Math.floor(m.y - 1), 2, 2);

      m.x += m.vx;
      m.y += m.vy;
      const ix = Math.max(0, Math.min(158, Math.floor(m.x)));
      if (m.y >= terrain[ix]) {
        triggerImpact(ix, terrain[ix], m.phys, m.angle);
        activeMeteor = null;
      } else if (m.x > 165 || m.y > 175) {
        activeMeteor = null;
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), 2, 2);
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.life--;
      if (p.life <= 0 || p.x < 0 || p.x >= 159) particles.splice(i, 1);
    }
  }

  function drawTopView() {
    ctx.fillStyle = '#555975';
    ctx.fillRect(161, 0, 159, 175);

    REGOLITH_NOISE.forEach((n) => {
      ctx.fillStyle = n.dark ? '#464a63' : '#676c8c';
      ctx.fillRect(n.x, n.y, 1, 1);
    });

    ctx.save();
    ctx.beginPath();
    ctx.rect(161, 14, 159, 161);
    ctx.clip();

    craters.forEach((c) => {
      ctx.strokeStyle = 'rgba(225, 228, 245, 0.55)';
      ctx.lineWidth = 1;
      c.rays.forEach((ray) => {
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(c.x + Math.cos(ray.angle) * ray.len, c.y + Math.sin(ray.angle) * ray.len);
        ctx.stroke();
      });

      ctx.fillStyle = '#a9adc7';
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.rPx + 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#32354a';
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.rPx, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#434761';
      ctx.beginPath();
      ctx.arc(c.x + 2, c.y + 2, Math.max(1, c.rPx - 2), 0, Math.PI * 2);
      ctx.fill();

      if (c.hasPeak) {
        ctx.fillStyle = '#d4d8ed';
        ctx.fillRect(c.x - 2, c.y - 2, 4, 4);
      }
    });

    ctx.restore();
  }

  function renderFrame() {
    if (shakeFrames > 0) {
      const dx = (Math.random() - 0.5) * 7;
      const dy = (Math.random() - 0.5) * 5;
      craterWrap.style.transform = `translate(${dx}px, ${dy}px)`;
      shakeFrames--;
    } else {
      craterWrap.style.transform = 'none';
    }

    drawSideView();
    drawTopView();

    ctx.fillStyle = '#f4c542';
    ctx.fillRect(159, 0, 2, 175);

    ctx.fillStyle = 'rgba(9, 11, 20, 0.82)';
    ctx.fillRect(0, 0, 159, 14);
    ctx.fillRect(161, 0, 159, 14);
    ctx.font = '6px "Press Start 2P", monospace';
    ctx.fillStyle = '#f4c542';
    ctx.textAlign = 'center';
    ctx.fillText('SIDE VIEW (LUNAR)', 79, 10);
    ctx.fillText('TOP VIEW (EJECTA)', 240, 10);

    animId = requestAnimationFrame(renderFrame);
  }

  // ตรวจจับการชี้/แตะส่วนประกอบหลุมฝั่ง Side View
  function checkHoverFeature(clientX, clientY) {
    if (!latestSideCrater) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    let found = null;
    if (x < 159 && y > 80) {
      const c = latestSideCrater;
      if (c.hasPeak && Math.hypot(x - c.peak.x, y - c.peak.y) < 14) {
        found = 'peak';
      } else if (
        Math.hypot(x - c.rimLeft.x, y - c.rimLeft.y) < 16 ||
        Math.hypot(x - c.rimRight.x, y - c.rimRight.y) < 16
      ) {
        found = 'rim';
      } else if (Math.abs(x - c.cx) < c.r) {
        found = 'floor';
      }
    }

    if (found !== hoveredFeature) {
      hoveredFeature = found;
      updateStatsPanel();
    }
  }

  canvas.addEventListener('mousemove', (e) => checkHoverFeature(e.clientX, e.clientY));
  canvas.addEventListener('touchstart', (e) => checkHoverFeature(e.touches[0].clientX, e.touches[0].clientY));
  canvas.addEventListener('mouseleave', () => {
    if (hoveredFeature) {
      hoveredFeature = null;
      updateStatsPanel();
    }
  });

  // Event Listeners
  container.querySelector('#back-hub').addEventListener('click', () => {
    cancelAnimationFrame(animId);
    navigate('hub');
  });

  btnLabels.addEventListener('click', () => {
    showLabels = !showLabels;
    btnLabels.className = `pixel-btn ${showLabels ? 'active' : 'ghost'}`;
    btnLabels.textContent = showLabels ? '🏷️ ป้ายส่วนประกอบ: เปิด' : '🏷️ ป้ายส่วนประกอบ: ปิด';
  });

  container.querySelector('#sl-size').addEventListener('input', (e) => {
    sizeM = Number(e.target.value);
    container.querySelector('#val-size').textContent = `${sizeM} m`;
  });

  container.querySelector('#sl-vel').addEventListener('input', (e) => {
    velocityKmS = Number(e.target.value);
    container.querySelector('#val-vel').textContent = `${velocityKmS} km/s`;
  });

  container.querySelector('#sl-angle').addEventListener('input', (e) => {
    angleDeg = Number(e.target.value);
    container.querySelector('#val-angle').textContent = `${angleDeg}°`;
  });

  container.querySelector('#btn-fire').addEventListener('click', fireMeteor);
  container.querySelector('#btn-reset').addEventListener('click', () => {
    initSurface();
    updateStatsPanel();
  });

  updateStatsPanel();
  animId = requestAnimationFrame(renderFrame);

  return () => cancelAnimationFrame(animId);
}