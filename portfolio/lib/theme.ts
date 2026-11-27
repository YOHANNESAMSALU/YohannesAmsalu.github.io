export const THEME_STORAGE_KEY = "yohannes-color-theme";

// Runs in the document head so a saved preference is applied before first paint.
export const themeScript = `(() => {
  let theme = "dark";
  try {
    if (localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)}) === "light") theme = "light";
  } catch {}
  document.documentElement.dataset.theme = theme;
})();`;
