/**
 * Status tab filter buttons — toggles active class without inline handlers.
 */
const RovvaTabs = (function () {
  function initGroup(group) {
    var buttons = group.querySelectorAll('[data-tab]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        buttons.forEach(function (b) {
          b.classList.remove('active');
        });
        btn.classList.add('active');
      });
    });
  }

  function init() {
    document.querySelectorAll('[data-tab-group]').forEach(initGroup);
  }

  return { init: init };
})();
