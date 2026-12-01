// src/modules/wavelength.js
// โมดูล 1: ทางช้างเผือกพาดเฉียง 5 ช่วงคลื่น + หอดูดาวเลเซอร์ (บนโลก vs นอกโลก)

const BANDS = {
  radio: {
    name: 'คลื่นวิทยุ (Radio)',
    short: 'RADIO',
    color: '#8be9c6',
    groundPass: 'full',
    telescope: 'กล้องโทรทรรศน์วิทยุแห่งชาติ (TNRT)',
    groundNote: 'คลื่นวิทยุทะลุชั้นบรรยากาศลงมาถึงพื้นโลกได้สบาย จึงสร้างจานรับสัญญาณขนาดยักษ์บนพื้นโลกได้',
    spaceNote: 'เผยให้เห็นแก๊สไฮโดรเจนเย็นตามแนวระนาบทางช้างเผือก และคลื่นวิทยุจากใจกลางกาแล็กซี',
  },
  ir: {
    name: 'รังสีอินฟราเรด (Infrared)',
    short: 'INFRARED',
    color: '#ff9f43',
    groundPass: 'partial',
    telescope: 'กล้องอวกาศเจมส์ เวบบ์ (JWST)',
    groundNote: 'ไอน้ำและแก๊ส CO2 ในชั้นบรรยากาศดูดกลืนรังสี IR เกือบหมด บนโลกจึงเห็นได้แค่เลือนราง ต้องส่งกล้องขึ้นอวกาศ',
    spaceNote: 'รังสี IR ทะลุแนวฝุ่นมืดได้! แนวฝุ่นดำหายไป เผยให้เห็น "ป่องใจกลางทางช้างเผือก" สีทองสว่างจ้า',
  },
  visible: {
    name: 'แสงที่ตามองเห็น (Visible)',
    short: 'VISIBLE',
    color: '#f4f6fc',
    groundPass: 'full',
    telescope: 'หอดูดาว VLT (ชิลี) / กล้องฮับเบิล',
    groundNote: 'แสงทะลุชั้นบรรยากาศได้ แต่ความแปรปรวนของอากาศทำให้ดาวกระพริบ หอดูดาวจึงต้องยิงเลเซอร์ช่วยแก้ภาพสั่น',
    spaceNote: 'ภาพคมกริบไร้การรบกวนจากอากาศ แต่ยังถูก "แนวฝุ่นมืด (Great Rift)" บังใจกลางทางช้างเผือกอยู่ดี',
  },
  uv: {
    name: 'รังสีอัลตราไวโอเลต (UV)',
    short: 'UV',
    color: '#cdb4db',
    groundPass: 'blocked',
    telescope: 'กล้องอวกาศ GALEX / Hubble',
    groundNote: 'ถูก "ชั้นโอโซน (Ozone Layer)" ดูดกลืนเกือบ 100% บนพื้นโลกจึงไม่สามารถส่องทางช้างเผือกด้วย UV ได้',
    spaceNote: 'เผยให้เห็นเฉพาะกระจุกดาวฤกษ์อายุน้อยที่ร้อนจัด (ดาวสีน้ำเงิน) ตามแนวแขนกังหัน',
  },
  xray: {
    name: 'รังสีเอกซ์ (X-Ray)',
    short: 'X-RAY',
    color: '#8ecae6',
    groundPass: 'blocked',
    telescope: 'กล้องอวกาศจันทรา (Chandra)',
    groundNote: 'ถูกชั้นบรรยากาศชั้นบนดูดกลืน 100% (ช่วยปกป้องสิ่งมีชีวิตบนโลก) ต้องใช้ดาวเทียมนอกโลกเท่านั้น',
    spaceNote: 'ดาวธรรมดาหายไปหมด เหลือแต่แหล่งพลังงานสุดขั้ว เช่น หลุมดำใจกลางกาแล็กซี และซากซูเปอร์โนวา',
  },
};

// พิกัดจุดสำคัญตามแนวเฉียงของทางช้างเผือก (Canvas 240x150)
const LANDMARKS = [
  {
    id: 'sgra',
    x: 115,
    y: 62,
    r: 18,
    bands: ['ir', 'radio', 'xray'],
    locOnly: null,
    title: 'ใจกลางทางช้างเผือก (Sagittarius A*)',
    desc: 'ตำแหน่งหลุมดำมวลยิ่งยวด 4 ล้านเท่าของดวงอาทิตย์ ถูกฝุ่นบังสนิทในแสงปกติ แต่สว่างจ้าในย่าน IR, Radio และ X-Ray',
  },
  {
    id: 'dust',
    x: 78,
    y: 80,
    r: 16,
    bands: ['visible'],
    locOnly: null,
    title: 'แนวฝุ่นมืด (Great Rift)',
    desc: 'กลุ่มเมฆฝุ่นหนาทึบในระนาบกาแล็กซีที่ดูดกลืนแสงที่ตามองเห็น จนดูเหมือนรอยแยกสีดำพาดกลางทางช้างเผือก',
  },
  {
    id: 'snr',
    x: 166,
    y: 37,
    r: 16,
    bands: ['xray', 'radio'],
    locOnly: null,
    title: 'ซากซูเปอร์โนวา (Supernova Remnant)',
    desc: 'คลื่นกระแทกจากการระเบิดของดาวฤกษ์มวลมาก แผ่รังสีเอกซ์และคลื่นวิทยุพลังงานสูงออกมาอย่างรุนแรง',
  },
  {
    id: 'obstar',
    x: 48,
    y: 95,
    r: 16,
    bands: ['uv', 'visible'],
    locOnly: null,
    title: 'กระจุกดาวร้อนอายุน้อย (OB Association)',
    desc: 'แหล่งรวมดาวฤกษ์ยักษ์สีน้ำเงินอุณหภูมิสูงมาก แผ่รังสีอัลตราไวโอเลต (UV) เด่นชัดเมื่อมองจากนอกโลก',
  },
  {
    id: 'laser',
    x: 156,
    y: 89,
    r: 15,
    bands: ['visible', 'ir'],
    locOnly: 'earth',
    title: 'ลำแสงเลเซอร์นำร่อง (Laser Guide Star)',
    desc: 'หอดูดาวบนโลกยิงเลเซอร์สีส้มขึ้นไปสร้าง "ดาวเทียมจำลอง" ในชั้นบรรยากาศ เพื่อวัดความแปรปรวนของอากาศแล้วดัดกระจกกล้องแก้ภาพเบลอแบบเรียลไทม์ (Adaptive Optics)',
  },
];

// ตัวสุ่มแบบคงที่ (Deterministic PRNG) เพื่อให้เม็ดดาวและฝุ่นอยู่ตำแหน่งเดิมตลอด
function createRng(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

// แปลงพิกัดแกนทางช้างเผือก (u = ตามแนวยาว, v = แนวขวาง) เป็นพิกัดหน้าจอ (x, y)
const MW_CX = 115;
const MW_CY = 62;
const MW_ANGLE = (-26 * Math.PI) / 180;
const COS_A = Math.cos(MW_ANGLE);
const SIN_A = Math.sin(MW_ANGLE);

function galacticToScreen(u, v) {
  return {
    x: Math.floor(MW_CX + u * COS_A - v * SIN_A),
    y: Math.floor(MW_CY + u * SIN_A + v * COS_A),
  };
}

// สร้างข้อมูลพิกเซลทางช้างเผือกแบบ Dithering ครั้งเดียวตอนโหลด
const rng = createRng(42079);

// 1. เม็ดแสงแถบทางช้างเผือก (1,100 พิกเซล)
const MW_CLOUD = Array.from({ length: 1100 }, () => {
  const u = (rng() - 0.5) * 290;
  // ทำป่องตรงกลาง (Galactic Bulge)
  const bulge = Math.exp(-(u * u) / (52 * 52)) * 16;
  const g1 = rng() + rng() + rng() - 1.5; // การแจกแจงคล้าย Gaussian
  const v = g1 * (13 + bulge * 0.65);
  const pos = galacticToScreen(u, v);
  const coreDist = Math.hypot(u * 0.7, v * 1.4);
  return {
    x: pos.x,
    y: pos.y,
    core: coreDist < 34,
    mid: coreDist < 68,
    size: rng() > 0.78 ? 2 : 1,
    alpha: 0.25 + rng() * 0.55,
  };
}).filter((p) => p.x >= 0 && p.x < 240 && p.y >= 14 && p.y < 150);

// 2. แนวฝุ่นมืดหยักๆ (Great Rift) พาดกลางทางช้างเผือก
const DUST_LANE = Array.from({ length: 420 }, () => {
  const u = (rng() - 0.5) * 260;
  const wave = Math.sin(u * 0.08) * 3.5 + Math.cos(u * 0.19) * 2;
  const v = wave + (rng() + rng() - 1) * 7.5;
  const pos = galacticToScreen(u, v);
  return {
    x: pos.x,
    y: pos.y,
    size: rng() > 0.45 ? 3 : 2,
  };
}).filter((p) => p.x >= 0 && p.x < 240 && p.y >= 14 && p.y < 150);

// 3. ดาวพื้นหลังทั้งท้องฟ้า
const SKY_STARS = Array.from({ length: 180 }, (_, i) => ({
  x: Math.floor(rng() * 238) + 1,
  y: Math.floor(rng() * 132) + 15,
  hot: rng() > 0.82,
  bright: rng() > 0.86,
  phase: i * 0.6,
}));

export function renderWavelengthModule(container, navigate) {
  let currentBand = 'visible';
  let location = 'earth';
  let cursor = { x: 115, y: 62, active: false };
  let animId = null;

  container.innerHTML = `
    <div class="container">
      <div class="module-topbar">
        <div>
          <span class="pixel-font" style="font-size: 0.72rem; color: var(--gold);">STATION 01 // MILKY WAY SCANNER</span>
          <h2 style="font-size: 1.4rem;">ทางช้างเผือกหลายช่วงคลื่น: บนโลก vs นอกโลก</h2>
        </div>
        <button class="pixel-btn secondary" id="back-hub">◀ กลับหน้าแผนที่</button>
      </div>

      <div class="scanner-layout">
        <div>
          <div class="canvas-frame">
            <canvas id="sky-canvas" width="240" height="150"></canvas>
          </div>

          <div class="dialogue-box" id="info-box">
            <div class="dialogue-title" id="info-title"></div>
            <div class="dialogue-text" id="info-text"></div>
            <div id="status-badges"></div>
          </div>
        </div>

        <aside class="pixel-box">
          <div class="control-group">
            <span class="control-label">1. ตำแหน่งของกล้องโทรทรรศน์</span>
            <div class="btn-grid" id="loc-buttons">
              <button class="pixel-btn active" data-loc="earth">🌍 บนพื้นโลก</button>
              <button class="pixel-btn ghost" data-loc="space">🛰️ นอกโลก</button>
            </div>
          </div>

          <div class="control-group">
            <span class="control-label">2. เลือกช่วงคลื่นแม่เหล็กไฟฟ้า</span>
            <div class="btn-grid" id="band-buttons">
              ${Object.entries(BANDS)
                .map(
                  ([key, b]) => `
                <button class="pixel-btn ${key === currentBand ? 'active' : 'ghost'}" data-band="${key}">
                  ${b.short}
                </button>
              `
                )
                .join('')}
            </div>
          </div>

          <div style="font-size: 0.9rem; color: var(--text-muted); border-top: 2px dashed #384475; padding-top: 12px;">
            💡 <strong>ภารกิจชวนสังเกต:</strong>
            <br>1) ชี้เป้าไปที่ <strong>เส้นเลเซอร์สีส้ม</strong> และ <strong>แนวฝุ่นมืด</strong> ในโหมด Visible
            <br>2) สลับเป็น <strong>นอกโลก + Infrared</strong> เพื่อดูแนวฝุ่นละลายหายไปจนเห็นใจกลางทางช้างเผือก!
          </div>
        </aside>
      </div>
    </div>
  `;

  const canvas = container.querySelector('#sky-canvas');
  const ctx = canvas.getContext('2d');
  const infoTitle = container.querySelector('#info-title');
  const infoText = container.querySelector('#info-text');
  const statusBadges = container.querySelector('#status-badges');

  function getHoveredLandmark() {
    const band = BANDS[currentBand];
    if (location === 'earth' && band.groundPass === 'blocked') return null;

    for (const lm of LANDMARKS) {
      if (lm.locOnly && lm.locOnly !== location) continue;
      if (Math.hypot(cursor.x - lm.x, cursor.y - lm.y) <= lm.r && lm.bands.includes(currentBand)) {
        return lm;
      }
    }
    return null;
  }

  function updateInfoPanel(landmark = null) {
    const band = BANDS[currentBand];
    const isEarth = location === 'earth';

    if (landmark) {
      infoTitle.textContent = `🔍 สแกนพบ: ${landmark.title}`;
      infoText.textContent = landmark.desc;
    } else if (isEarth) {
      infoTitle.textContent = `🌍 มุมมองจากพื้นโลก — ${band.name}`;
      infoText.textContent = band.groundNote;
    } else {
      infoTitle.textContent = `🛰️ มุมมองจากอวกาศ — ${band.name}`;
      infoText.textContent = band.spaceNote;
    }

    let passLabel = 'ทะลุชั้นบรรยากาศได้ดี ✔';
    let passColor = 'var(--pastel-mint)';

    if (!isEarth) {
      passLabel = 'นอกชั้นบรรยากาศ: รับสัญญาณ 100% ✔';
      passColor = 'var(--pastel-sky)';
    } else if (band.groundPass === 'partial') {
      passLabel = 'ชั้นบรรยากาศดูดกลืนเกือบหมด ⚠';
      passColor = 'var(--gold)';
    } else if (band.groundPass === 'blocked') {
      passLabel = 'ถูกชั้นบรรยากาศบัง 100% ✖';
      passColor = 'var(--pastel-pink)';
    }

    statusBadges.innerHTML = `
      <span class="status-pill" style="background: ${passColor};">${passLabel}</span>
      <span class="status-pill" style="background: var(--bg-card); color: var(--text-light); margin-left: 6px;">
        กล้อง: ${band.telescope}
      </span>
    `;
  }

  function drawPixelCircle(cx, cy, r, color) {
    ctx.fillStyle = color;
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        if (x * x + y * y <= r * r) {
          ctx.fillRect(Math.floor(cx + x), Math.floor(cy + y), 1, 1);
        }
      }
    }
  }

  function drawMilkyWay(t) {
    const bgMap = {
      radio: '#041317',
      ir: '#160807',
      visible: '#070a18',
      uv: '#0f071c',
      xray: '#040812',
    };
    ctx.fillStyle = bgMap[currentBand];
    ctx.fillRect(0, 0, 240, 150);

    // 1. วาดเนื้อแถบทางช้างเผือกแบบ Pixel Dithering
    if (currentBand === 'visible') {
      MW_CLOUD.forEach((p) => {
        ctx.globalAlpha = p.alpha * 0.7;
        ctx.fillStyle = p.core ? '#f5e1b8' : p.mid ? '#cfd8f0' : '#7b8cb8';
        ctx.fillRect(p.x, p.y, p.size, p.size);
      });
      ctx.globalAlpha = 1;

      // แนวฝุ่นมืด (Great Rift) ทับกลางทางช้างเผือก
      ctx.fillStyle = '#090c1a';
      DUST_LANE.forEach((d) => {
        ctx.fillRect(d.x, d.y, d.size, d.size);
      });
    } else if (currentBand === 'ir') {
      // ฝุ่นละลายหายไป เผยให้เห็นแกนกลางสีทอง-ส้มสว่างจ้า
      MW_CLOUD.forEach((p) => {
        ctx.globalAlpha = p.alpha * 0.85;
        ctx.fillStyle = p.core ? '#fff1b8' : p.mid ? '#ff9f43' : '#c94a24';
        ctx.fillRect(p.x, p.y, p.size, p.size);
      });
      ctx.globalAlpha = 1;
      drawPixelCircle(MW_CX, MW_CY, 9, 'rgba(255, 240, 180, 0.55)');
      drawPixelCircle(MW_CX, MW_CY, 4, '#ffffff');
    } else if (currentBand === 'radio') {
      MW_CLOUD.forEach((p, idx) => {
        if (idx % 2 !== 0) return;
        ctx.globalAlpha = p.alpha * 0.75;
        ctx.fillStyle = p.core ? '#b8ffea' : '#4ec9a4';
        ctx.fillRect(p.x, p.y, p.size, p.size);
      });
      ctx.globalAlpha = 1;

      // วงคลื่นวิทยุใจกลาง Sgr A* และซากซูเปอร์โนวา
      const pulse = Math.floor((t * 5) % 14);
      ctx.strokeStyle = '#8be9c6';
      ctx.strokeRect(MW_CX - 6 - pulse / 2, MW_CY - 6 - pulse / 2, 12 + pulse, 12 + pulse);
      ctx.strokeStyle = '#f6a6c1';
      ctx.strokeRect(160, 31, 12, 12);
      drawPixelCircle(MW_CX, MW_CY, 4, '#ffffff');
    } else if (currentBand === 'uv') {
      // กระจุกดาวร้อนสีน้ำเงิน-ม่วงตามแนวแขนกังหัน
      drawPixelCircle(48, 95, 13, 'rgba(205, 180, 219, 0.3)');
      drawPixelCircle(48, 95, 5, '#e6ccff');
      drawPixelCircle(48, 95, 2, '#ffffff');
      drawPixelCircle(142, 48, 9, 'rgba(205, 180, 219, 0.25)');
      drawPixelCircle(142, 48, 3, '#e6ccff');
    } else if (currentBand === 'xray') {
      // หลุมดำใจกลาง + ซากซูเปอร์โนวา
      drawPixelCircle(MW_CX, MW_CY, 12, 'rgba(142, 202, 230, 0.28)');
      drawPixelCircle(MW_CX, MW_CY, 4, '#ffffff');
      drawPixelCircle(166, 37, 10, 'rgba(246, 166, 193, 0.35)');
      drawPixelCircle(166, 37, 4, '#8ecae6');
      ctx.fillStyle = '#8ecae6';
      ctx.fillRect(88, 76, 2, 2);
      ctx.fillRect(140, 52, 2, 2);
    }

    // 2. วาดดาวพื้นหลัง
    SKY_STARS.forEach((s) => {
      if (currentBand === 'radio' || currentBand === 'xray') return;
      if (currentBand === 'uv' && !s.hot) return;

      const twinkle = Math.sin(t * (location === 'earth' ? 2.6 : 0.6) + s.phase) > 0.2 ? 0.95 : 0.4;
      ctx.globalAlpha = twinkle;
      ctx.fillStyle =
        currentBand === 'ir'
          ? '#ffd180'
          : currentBand === 'uv'
          ? '#d9b8ff'
          : s.hot
          ? '#8ecae6'
          : '#f4f6fc';
      ctx.fillRect(s.x, s.y, s.bright ? 2 : 1, s.bright ? 2 : 1);
    });
    ctx.globalAlpha = 1;
  }

  function drawEarthForeground(t) {
    const band = BANDS[currentBand];

    // เอฟเฟกต์ชั้นบรรยากาศ
    if (band.groundPass === 'blocked') {
      ctx.fillStyle = currentBand === 'uv' ? 'rgba(30, 14, 52, 0.93)' : 'rgba(8, 20, 38, 0.94)';
      ctx.fillRect(0, 0, 240, 150);

      ctx.fillStyle = band.color;
      for (let x = 0; x < 240; x += 8) ctx.fillRect(x, 38, 4, 2);

      ctx.fillStyle = '#f6a6c1';
      ctx.font = '8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BLOCKED BY ATMOSPHERE', 120, 70);
      ctx.fillStyle = '#f4c542';
      ctx.font = '6px "Press Start 2P", monospace';
      ctx.fillText('SWITCH TO SPACE TELESCOPE!', 120, 86);
    } else if (band.groundPass === 'partial') {
      ctx.fillStyle = 'rgba(20, 12, 22, 0.76)';
      ctx.fillRect(0, 0, 240, 150);
      ctx.fillStyle = '#f4c542';
      ctx.font = '6px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('WEAK IR (WATER VAPOR)', 120, 28);
    }

    // ลำแสงเลเซอร์นำร่อง (Laser Guide Star) พุ่งจากโดม VLT ไปใจกลางทางช้างเผือก
    if (currentBand === 'visible' || currentBand === 'ir') {
      const pulse = 0.65 + Math.sin(t * 3) * 0.25;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 168, 52, ${pulse})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(194, 114);
      ctx.lineTo(116, 63);
      ctx.stroke();

      // จุดดาวเทียมเลเซอร์ปลายลำแสง
      ctx.fillStyle = '#ffe58f';
      ctx.fillRect(115, 62, 2, 2);
      ctx.restore();
    }

    // ซิลูเอตพื้นดินและหอดูดาวสไตล์ VLT ที่มุมขวาล่าง
    ctx.fillStyle = '#080a12';
    ctx.fillRect(0, 138, 240, 12);
    // โดมเล็กตรงกลาง-ขวา
    ctx.fillRect(136, 128, 18, 12);
    ctx.fillRect(139, 125, 12, 3);
    ctx.fillStyle = '#1b2238';
    ctx.fillRect(141, 130, 8, 2);

    // โดมหลัก VLT มุมขวาล่าง
    ctx.fillStyle = '#0c101d';
    ctx.fillRect(178, 112, 46, 28);
    ctx.fillStyle = '#1d2640';
    ctx.fillRect(182, 115, 38, 4);
    ctx.fillRect(182, 123, 38, 3);
    // ช่องเปิดกล้องด้านบน
    ctx.fillStyle = '#06080f';
    ctx.fillRect(190, 112, 8, 8);
    // ไฟสถานะหอดูดาว
    ctx.fillStyle = '#f4c542';
    ctx.fillRect(214, 132, 2, 2);
  }

  function renderFrame(time) {
    const t = time * 0.003;

    drawMilkyWay(t);

    if (location === 'earth') {
      drawEarthForeground(t);
    }

    // แถบ HUD ด้านบน
    ctx.fillStyle = 'rgba(9, 11, 20, 0.82)';
    ctx.fillRect(0, 0, 240, 14);
    ctx.font = '6px "Press Start 2P", monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = BANDS[currentBand].color;
    ctx.fillText(`BAND:${BANDS[currentBand].short}`, 6, 10);

    ctx.textAlign = 'right';
    ctx.fillStyle = location === 'earth' ? '#8be9c6' : '#f4c542';
    ctx.fillText(location === 'earth' ? 'LOC:EARTH' : 'LOC:SPACE', 234, 10);

    // เป้าเล็งสแกน
    if (cursor.active) {
      const cx = Math.floor(cursor.x);
      const cy = Math.floor(cursor.y);
      ctx.strokeStyle = '#f4c542';
      ctx.lineWidth = 1;
      ctx.strokeRect(cx - 8, cy - 8, 16, 16);
      ctx.fillStyle = '#f4c542';
      ctx.fillRect(cx - 1, cy - 1, 2, 2);
    }

    animId = requestAnimationFrame(renderFrame);
  }

  // Event Listeners
  container.querySelector('#back-hub').addEventListener('click', () => {
    cancelAnimationFrame(animId);
    navigate('hub');
  });

  container.querySelectorAll('#loc-buttons button').forEach((btn) => {
    btn.addEventListener('click', () => {
      location = btn.dataset.loc;
      container.querySelectorAll('#loc-buttons button').forEach((b) => {
        b.className = `pixel-btn ${b.dataset.loc === location ? 'active' : 'ghost'}`;
      });
      updateInfoPanel(getHoveredLandmark());
    });
  });

  container.querySelectorAll('#band-buttons button').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentBand = btn.dataset.band;
      container.querySelectorAll('#band-buttons button').forEach((b) => {
        b.className = `pixel-btn ${b.dataset.band === currentBand ? 'active' : 'ghost'}`;
      });
      updateInfoPanel(getHoveredLandmark());
    });
  });

  function updateCursor(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    cursor.x = ((clientX - rect.left) / rect.width) * canvas.width;
    cursor.y = ((clientY - rect.top) / rect.height) * canvas.height;
    cursor.active = true;
    updateInfoPanel(getHoveredLandmark());
  }

  canvas.addEventListener('mousemove', (e) => updateCursor(e.clientX, e.clientY));
  canvas.addEventListener('touchstart', (e) => {
    const touch = e.touches[0];
    updateCursor(touch.clientX, touch.clientY);
  });
  canvas.addEventListener('mouseleave', () => {
    cursor.active = false;
    updateInfoPanel(null);
  });

  updateInfoPanel();
  animId = requestAnimationFrame(renderFrame);

  return () => cancelAnimationFrame(animId);
}