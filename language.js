(function () {
  const key = 'portfolio-language';
  const url = new URL(location.href);
  const requested = url.searchParams.get('lang');
  const isJapanese = url.pathname === '/ja' || url.pathname.startsWith('/ja/');
  const current = isJapanese ? 'ja' : 'en';
  const valid = value => value === 'en' || value === 'ja';
  function stored() {
    try { const value = localStorage.getItem(key); if (valid(value)) return value; } catch {}
    try { const value = sessionStorage.getItem(key); if (valid(value)) return value; } catch {}
  }
  function save(value) {
    try { localStorage.setItem(key, value); return true; } catch {}
    try { sessionStorage.setItem(key, value); return true; } catch {}
    return false;
  }
  function browserLanguage() {
    const languages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    return languages.map(value => String(value || '').toLowerCase().split('-')[0]).find(valid) || 'en';
  }
  let desired;
  if (valid(requested)) {
    desired = requested;
    if (save(requested)) url.searchParams.delete('lang');
  } else {
    desired = isJapanese ? 'ja' : stored() || browserLanguage();
  }
  if (desired !== current) {
    url.pathname = desired === 'ja' ? '/ja' + url.pathname : url.pathname.slice(3) || '/';
    location.replace(url.href);
  } else if (url.href !== location.href) {
    try { history.replaceState(null, '', url.href); } catch {}
  }
})();
