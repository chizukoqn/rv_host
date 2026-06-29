/**
 * Rovva Host Portal - Main entry point
 */
document.addEventListener('DOMContentLoaded', async () => {
  await RovvaComponentLoader.loadIncludes();
  RovvaNavigation.initLinks();
  RovvaModals.initTriggers();
  RovvaDropdowns.init();
  if (typeof RovvaTabs !== 'undefined') {
    RovvaTabs.init();
  }
});
