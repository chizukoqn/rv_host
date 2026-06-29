/**
 * Include modal partials into pages via data-modal-include attribute.
 */
const RovvaModalIncludes = (function () {
  async function loadModalIncludes() {
    const elements = document.querySelectorAll('[data-modal-include]');
    const loads = Array.from(elements).map(async (el) => {
      const path = RovvaComponentLoader.resolvePath(el.dataset.modalInclude);
      try {
        const response = await fetch(path);
        if (!response.ok) throw new Error('Failed to load modal: ' + path);
        el.insertAdjacentHTML('beforeend', await response.text());
      } catch (err) {
        console.error('[RovvaModalIncludes]', err.message);
      }
    });
    await Promise.all(loads);
  }

  document.addEventListener('DOMContentLoaded', loadModalIncludes);

  return { loadModalIncludes };
})();
