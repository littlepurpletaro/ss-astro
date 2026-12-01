import { renderHub } from './views/hub.js';
import { renderWavelengthModule } from './modules/wavelength.js';
import { renderMoonPhaseModule } from './modules/moonPhase.js';
import { renderCraterLabModule } from './modules/craterLab.js';
import { renderSeasonsModule } from './modules/seasons.js';
import { renderSunspotsModule } from './modules/sunspots.js';

const app = document.querySelector('#app');
let cleanupCurrentView = null;

function navigate(view) {
  if (typeof cleanupCurrentView === 'function') {
    cleanupCurrentView();
    cleanupCurrentView = null;
  }

  if (view === 'hub') {
    renderHub(app, navigate);
  } else if (view === 'wavelength') {
    cleanupCurrentView = renderWavelengthModule(app, navigate);
  } else if (view === 'moon') {
    cleanupCurrentView = renderMoonPhaseModule(app, navigate);
  } else if (view === 'crater') {
    cleanupCurrentView = renderCraterLabModule(app, navigate);
  } else if (view === 'seasons') {
    cleanupCurrentView = renderSeasonsModule(app, navigate);
  } else if (view === 'sunspots') {
    cleanupCurrentView = renderSunspotsModule(app, navigate);
  }
}

navigate('hub');
