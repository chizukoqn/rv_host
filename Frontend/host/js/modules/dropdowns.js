/**
 * Initializes Bootstrap dropdowns after components are loaded.
 */
const RovvaDropdowns = (function () {
  function init() {
    document.querySelectorAll('[data-bs-toggle="dropdown"]').forEach((el) => {
      bootstrap.Dropdown.getOrCreateInstance(el);
    });
  }

  document.addEventListener('rovva:components-loaded', init);

  return { init };
})();
