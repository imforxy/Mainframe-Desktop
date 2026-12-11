try {
  const saved = localStorage.getItem('mainframe-theme');
  if (saved === 'light' || saved === 'dark') {
    document.querySelector('meta[name="color-scheme"]').content = saved;
  }
} catch {}
