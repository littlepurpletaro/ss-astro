const STATIONS = [
  {
    id: 'wavelength',
    num: 'STATION 01',
    title: 'คลื่นที่ตามองไม่เห็น',
    eng: 'Multi-Wavelength Sky Scanner',
    desc: 'สลับสแกนท้องฟ้าด้วย Visible, IR, UV, Radio และทดสอบวัสดุบังคลื่น',
    ready: true,
    icon: `
      <svg viewBox="0 0 16 16" class="station-icon" shape-rendering="crispEdges">
        <rect x="2" y="7" width="2" height="2" fill="#8ecae6"/>
        <rect x="4" y="5" width="2" height="2" fill="#8be9c6"/>
        <rect x="6" y="7" width="2" height="2" fill="#f4c542"/>
        <rect x="8" y="9" width="2" height="2" fill="#f6a6c1"/>
        <rect x="10" y="7" width="2" height="2" fill="#cdb4db"/>
        <rect x="12" y="5" width="2" height="2" fill="#8ecae6"/>
      </svg>
    `,
  },
  {
    id: 'moon',
    num: 'STATION 02',
    title: 'เฟสดวงจันทร์และเวลาขึ้น-ตก',
    eng: 'Moon Phase Detective',
    desc: 'หมุนจานเทียบตำแหน่งดวงอาทิตย์-โลก-ดวงจันทร์ และจับผิดพยานท้องฟ้า',
    ready: true,
    icon: `
      <svg viewBox="0 0 16 16" class="station-icon" shape-rendering="crispEdges">
        <rect x="5" y="3" width="6" height="10" fill="#f4c542"/>
        <rect x="3" y="5" width="10" height="6" fill="#f4c542"/>
        <rect x="8" y="4" width="4" height="8" fill="#1e2542"/>
      </svg>
    `,
  },
  {
    id: 'crater',
    num: 'STATION 03',
    title: 'หลุมอุกกาบาต',
    eng: 'Crater Impact Lab',
    desc: 'ปรับขนาด ความเร็ว และมุมตกกระทบ เพื่อสังเกตรัศมีหลุมและ Ejecta Rays',
    ready: true,
    icon: `
      <svg viewBox="0 0 16 16" class="station-icon" shape-rendering="crispEdges">
        <rect x="1" y="10" width="14" height="4" fill="#b8c1ec"/>
        <rect x="4" y="10" width="8" height="2" fill="#283157"/>
        <rect x="6" y="4" width="4" height="4" fill="#f6a6c1"/>
        <rect x="9" y="2" width="3" height="2" fill="#f4c542"/>
      </svg>
    `,
  },
  {
    id: 'seasons',
    num: 'STATION 04',
    title: 'การเกิดฤดูกาล',
    eng: 'Earth Tilt & Sun Angle',
    desc: 'เปรียบเทียบมุมตกกระทบของแสงอาทิตย์ที่ละติจูดประเทศไทยกับขั้วโลก',
    ready: true,
    icon: `
      <svg viewBox="0 0 16 16" class="station-icon" shape-rendering="crispEdges">
        <rect x="5" y="4" width="6" height="8" fill="#8ecae6"/>
        <rect x="4" y="5" width="8" height="6" fill="#8ecae6"/>
        <rect x="6" y="6" width="3" height="3" fill="#8be9c6"/>
        <rect x="9" y="2" width="1" height="2" fill="#f4c542"/>
        <rect x="6" y="12" width="1" height="2" fill="#f4c542"/>
      </svg>
    `,
  },
  {
    id: 'sunspots',
    num: 'STATION 05',
    title: 'จุดบนดวงอาทิตย์',
    eng: 'Sunspot Rotation Tracker',
    desc: 'ติดตามการเคลื่อนที่ของจุดมืดเพื่อหาคาบการหมุนรอบตัวเองและเทียบขนาดโลก',
    ready: true,
    icon: `
      <svg viewBox="0 0 16 16" class="station-icon" shape-rendering="crispEdges">
        <rect x="4" y="3" width="8" height="10" fill="#f4c542"/>
        <rect x="3" y="4" width="10" height="8" fill="#f4c542"/>
        <rect x="6" y="7" width="2" height="2" fill="#090b14"/>
        <rect x="9" y="6" width="1" height="1" fill="#090b14"/>
      </svg>
    `,
  },
];

export function renderHub(container, navigate) {
  container.innerHTML = `
    <div class="container">
      <header class="app-header pixel-box-gold">
        <h1>SOENG SANG ASTRO CAMP</h1>
        <p>ชุมนุมดาราศาสตร์ โรงเรียนเสิงสาง — ศูนย์ปฏิบัติการจำลองดาราศาสตร์</p>
      </header>

      <main class="station-grid">
        ${STATIONS.map(
          (st) => `
          <article class="station-card ${st.ready ? '' : 'locked'}" data-id="${st.id}">
            <div>
              <div class="station-top">
                <span class="station-num">${st.num}</span>
                <span class="badge ${st.ready ? 'ready' : 'soon'}">
                  ${st.ready ? 'READY' : 'SOON'}
                </span>
              </div>
              <div style="margin: 12px 0;">${st.icon}</div>
              <h2 class="station-title">${st.title}</h2>
              <div class="pixel-font" style="font-size: 0.62rem; color: var(--pastel-pink); margin: 4px 0 8px;">
                ${st.eng}
              </div>
              <p class="station-desc">${st.desc}</p>
            </div>
            <div>
              <button class="pixel-btn ${st.ready ? '' : 'ghost'}" style="width: 100%;" ${st.ready ? '' : 'disabled'}>
                ${st.ready ? '▶ เข้าสู่ฐานปฏิบัติการ' : 'กำลังพัฒนา...'}
              </button>
            </div>
          </article>
        `
        ).join('')}
      </main>
    </div>
  `;

  container.querySelectorAll('.station-card:not(.locked)').forEach((card) => {
    card.addEventListener('click', () => {
      navigate(card.dataset.id);
    });
  });
}