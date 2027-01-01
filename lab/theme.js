const theme = document.getElementById('theme');
function setTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
  theme.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
}
setTheme(document.documentElement.classList.contains('dark'));
theme.onclick = () => {
  const dark = !document.documentElement.classList.contains('dark');
  preferredTheme = dark ? 'dark' : 'light';
  setTheme(dark);
  try {
    localStorage.setItem(preferenceKey, preferredTheme);
  } catch {}
};
systemDark.addEventListener('change', (e) => {
  if (!preferredTheme) setTheme(e.matches);
});
