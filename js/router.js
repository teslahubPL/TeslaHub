import { openMaps } from './maps.js';
import { tryFullscreen } from './fullscreen.js';

export async function handleTileAction(app, callbacks) {
  if (app.type === 'maps') {
    openMaps(callbacks.getMapsQuery());
    return;
  }

  if (app.action === 'open-settings') {
    callbacks.openSettings();
    return;
  }

  if (app.url) {
    await tryFullscreen(document.documentElement);
    window.open(app.url, '_blank', 'noopener,noreferrer');
  }
}
