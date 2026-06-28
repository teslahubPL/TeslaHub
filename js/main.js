import { DEFAULT_APPS } from './apps.js';
import { handleTileAction } from './router.js';
import { loadLocalProfile, saveLocalProfile, exportProfile } from './storage.js';
import { encryptJson, decryptJson } from './crypto.js';
import { openMaps } from './maps.js';
import { applyTheme, syncThemeSegments } from './settings.js';

const state = {
  theme: 'auto',
  customApps: [],
  encryptedProfile: null,
  pin: ''
};

const els = {
  tilesGrid: document.getElementById('tilesGrid'),
  tileTemplate: document.getElementById('tileTemplate'),
  mapsSearchForm: document.getElementById('mapsSearchForm'),
  mapsQuery: document.getElementById('mapsQuery'),
  settingsPanel: document.getElementById('settingsPanel'),
  themeToggle: document.getElementById('themeToggle'),
  settingsShortcut: document.getElementById('settingsShortcut'),
  closeSettings: document.getElementById('closeSettings'),
  customAppForm: document.getElementById('customAppForm'),
  exportSettings: document.getElementById('exportSettings'),
  importSettings: document.getElementById('importSettings'),
  pinForm: document.getElementById('pinForm'),
  pinInput: document.getElementById('pinInput')
};

function getApps() {
  return [...DEFAULT_APPS.slice(0, 6), ...state.customApps, ...DEFAULT_APPS.slice(6)];
}

function getMapsQuery() {
  return els.mapsQuery.value.trim() || 'Warszawa';
}

function openSettings() {
  els.settingsPanel.classList.add('is-open');
  els.settingsPanel.setAttribute('aria-hidden', 'false');
}

function closeSettings() {
  els.settingsPanel.classList.remove('is-open');
  els.settingsPanel.setAttribute('aria-hidden', 'true');
}

function renderTiles() {
  els.tilesGrid.innerHTML = '';
  getApps().forEach((app) => {
    const fragment = els.tileTemplate.content.cloneNode(true);
    const button = fragment.querySelector('.tile-button');
    fragment.querySelector('.tile-icon').textContent = app.icon;
    fragment.querySelector('.tile-title').textContent = app.name;
    fragment.querySelector('.tile-subtitle').textContent = app.subtitle || 'Skrót aplikacji';
    button.addEventListener('click', () => handleTileAction(app, { getMapsQuery, openSettings }));
    els.tilesGrid.appendChild(fragment);
  });
}

async function persistProfile() {
  const payload = { theme: state.theme, customApps: state.customApps };
  state.encryptedProfile = await encryptJson(payload, state.pin);
  saveLocalProfile({ encryptedProfile: state.encryptedProfile });
}

async function hydrate() {
  const local = loadLocalProfile();
  if (!local?.encryptedProfile) {
    applyTheme(state.theme);
    syncThemeSegments(state.theme);
    renderTiles();
    return;
  }

  state.encryptedProfile = local.encryptedProfile;
  try {
    const profile = await decryptJson(state.encryptedProfile, state.pin || '');
    if (profile) {
      state.theme = profile.theme || 'auto';
      state.customApps = profile.customApps || [];
    }
  } catch {
    console.warn('Nie udało się odszyfrować profilu bez PIN-u.');
  }

  applyTheme(state.theme);
  syncThemeSegments(state.theme);
  renderTiles();
}

function bindEvents() {
  els.mapsSearchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    openMaps(getMapsQuery());
  });

  document.querySelectorAll('.favorite-chip').forEach((button) => {
    button.addEventListener('click', () => {
      els.mapsQuery.value = button.dataset.mapsQuery;
      openMaps(button.dataset.mapsQuery);
    });
  });

  document.querySelectorAll('[data-theme-choice]').forEach((button) => {
    button.addEventListener('click', async () => {
      state.theme = button.dataset.themeChoice;
      applyTheme(state.theme);
      syncThemeSegments(state.theme);
      await persistProfile();
    });
  });

  els.themeToggle.addEventListener('click', async () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(state.theme);
    syncThemeSegments(state.theme);
    await persistProfile();
  });

  els.settingsShortcut.addEventListener('click', openSettings);
  els.closeSettings.addEventListener('click', closeSettings);
  els.settingsPanel.addEventListener('click', (event) => {
    if (event.target.dataset.closeSettings === 'true') closeSettings();
  });

  els.customAppForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const app = {
      id: crypto.randomUUID(),
      name: document.getElementById('appName').value.trim(),
      icon: document.getElementById('appIcon').value.trim() || '◻',
      subtitle: 'Własna aplikacja',
      url: document.getElementById('appUrl').value.trim()
    };
    if (!app.name || !app.url) return;
    state.customApps.push(app);
    await persistProfile();
    renderTiles();
    els.customAppForm.reset();
  });

  els.pinForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    state.pin = els.pinInput.value.trim();
    await persistProfile();
    els.pinInput.value = '';
  });

  els.exportSettings.addEventListener('click', async () => {
    await persistProfile();
    exportProfile({ exportedAt: new Date().toISOString(), encryptedProfile: state.encryptedProfile });
  });

  els.importSettings.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const data = JSON.parse(text);
    saveLocalProfile(data);
    location.reload();
  });

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (state.theme === 'auto') applyTheme('auto');
  });
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(() => {});
  });
}

bindEvents();
hydrate();
