/**
 * Loads HTML partials into elements with [data-include] attribute.
 */
const RovvaComponentLoader = (function () {
  function getBasePath() {
    const scripts = document.querySelectorAll('script[src*="main.js"]');
    const src = scripts.length ? scripts[scripts.length - 1].getAttribute('src') : '';
    const match = src.match(/^(.*\/)js\/main\.js$/);
    if (match) return match[1];
    const depth = window.location.pathname.split('/').filter(Boolean).length - 1;
    return depth > 0 ? '../'.repeat(depth) : './';
  }

  function resolvePath(relativePath) {
    if (/^(https?:|\/)/.test(relativePath)) return relativePath;
    if (relativePath.startsWith('../') || relativePath.startsWith('./')) {
      return relativePath;
    }
    return getBasePath() + relativePath.replace(/^\//, '');
  }

  function loadScriptOnce(relativePath) {
    const src = resolvePath(relativePath);
    if (document.querySelector('script[src="' + src + '"]')) {
      return Promise.resolve();
    }
    return new Promise(function (resolve, reject) {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = function () {
        reject(new Error('Failed to load script: ' + src));
      };
      document.head.appendChild(script);
    });
  }

  async function loadIncludes() {
    try {
      await loadScriptOnce('js/modules/header.js');
      await loadScriptOnce('js/modules/tabs.js');
    } catch (err) {
      console.error('[RovvaComponentLoader]', err.message);
    }

    const elements = document.querySelectorAll('[data-include]');
    const loads = Array.from(elements).map(async (el) => {
      const path = resolvePath(el.dataset.include);
      try {
        const response = await fetch(path);
        if (!response.ok) throw new Error('Failed to load ' + path);
        el.innerHTML = await response.text();
        applyIncludeAttributes(el);
      } catch (err) {
        console.error('[RovvaComponentLoader]', err.message);
      }
    });
    await Promise.all(loads);
    document.dispatchEvent(new CustomEvent('rovva:components-loaded'));
  }

  function applyIncludeAttributes(container) {
    const type = container.dataset.includeType;
    if (type === 'host') {
      container.querySelector('.site-header')?.classList.add('site-header--host');
    }
    if (type === 'public') {
      container.querySelector('.site-header')?.classList.add('site-header--public');
    }
    if (container.dataset.activeAuth) {
      setActiveAuth(container, container.dataset.activeAuth);
    }
  }

  function setActiveAuth(container, activeAuth) {
    container.querySelectorAll('[data-auth]').forEach((link) => {
      link.classList.toggle('active', link.dataset.auth === activeAuth);
    });
  }

  return { loadIncludes, resolvePath, getBasePath };
})();
