export async function tryFullscreen(element = document.documentElement) {
  if (!document.fullscreenEnabled || !element?.requestFullscreen) return false;
  try {
    await element.requestFullscreen();
    return true;
  } catch {
    return false;
  }
}
