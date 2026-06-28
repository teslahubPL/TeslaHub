export function applyTheme(theme) {
  const root = document.documentElement;
  const resolved = theme === 'auto'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : theme;
  root.setAttribute('data-theme', resolved);
}

export function syncThemeSegments(theme) {
  document.querySelectorAll('[data-theme-choice]').forEach((button) => {
    button.classList.toggle('is-active', button.dataset.themeChoice === theme);
  });
}
