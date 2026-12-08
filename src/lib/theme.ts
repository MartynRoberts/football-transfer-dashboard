export const THEME_COOKIE = "dashboard-theme";

export const themeBootstrap = `(() => {
  const theme = document.cookie.match(/(?:^|;\\s*)${THEME_COOKIE}=(light|dark)(?:;|$)/)?.[1];
  if (theme) document.documentElement.dataset.theme = theme;
})();`;
