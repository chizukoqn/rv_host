/**
 * Host header: active nav detection and notification modal loading.
 */
const RovvaHeader = (function () {
  const NAV_PATTERNS = [
    { nav: 'dashboard', pattern: /\/dashboard\//i },
    { nav: 'properties', pattern: /\/property\//i },
    { nav: 'bookings', pattern: /\/booking\//i },
    { nav: 'payments', pattern: /\/payment\//i },
    { nav: 'disputes', pattern: /\/dispute\//i },
    { nav: 'reports', pattern: /\/report\//i },
    { nav: 'contact', pattern: /\/contact\//i },
  ];

  const NOTIFICATION_MODAL_PATH = 'components/modal/notification/preview-noti.html';
  let modalLoadPromise = null;

  function detectActiveNav() {
    const path = window.location.pathname;
    const match = NAV_PATTERNS.find(function (item) {
      return item.pattern.test(path);
    });
    return match ? match.nav : null;
  }

  function isProfilePage() {
    return /\/profile\//i.test(window.location.pathname);
  }

  function applyActiveStates() {
    const activeNav = detectActiveNav();

    document.querySelectorAll('.site-header--host [data-nav]').forEach(function (link) {
      link.classList.toggle('active', link.dataset.nav === activeNav);
    });

    document.querySelectorAll('.site-header__profile-link').forEach(function (link) {
      link.classList.toggle('active', isProfilePage());
    });
  }

  async function loadNotificationModal() {
    if (document.getElementById('notificationPreviewModal')) {
      return;
    }

    if (!modalLoadPromise) {
      modalLoadPromise = (async function () {
        const path = RovvaComponentLoader.resolvePath(NOTIFICATION_MODAL_PATH);
        const response = await fetch(path);
        if (!response.ok) {
          throw new Error('Failed to load notification modal: ' + path);
        }
        document.body.insertAdjacentHTML('beforeend', await response.text());
        initNotificationModal();
      })().catch(function (err) {
        modalLoadPromise = null;
        console.error('[RovvaHeader]', err.message);
      });
    }

    await modalLoadPromise;
  }

  function initNotificationModal() {
    const viewAll = document.getElementById('notificationViewAll');
    if (viewAll) {
      viewAll.addEventListener('click', function () {
        const modalEl = document.getElementById('notificationPreviewModal');
        if (modalEl) {
          bootstrap.Modal.getInstance(modalEl)?.hide();
        }
      });
    }

    const markAllRead = document.getElementById('notificationMarkAllRead');
    if (markAllRead) {
      markAllRead.addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelectorAll('.notification-preview-modal__item--unread').forEach(function (item) {
          item.classList.remove('notification-preview-modal__item--unread');
        });
        document.querySelectorAll('.notification-preview-modal__dot').forEach(function (dot) {
          dot.remove();
        });
        const badge = document.querySelector('#notificationPreviewModal .badge');
        if (badge) badge.remove();
        const headerBadge = document.querySelector('.site-header__notification-badge');
        if (headerBadge) headerBadge.remove();
      });
    }
  }

  async function initHostHeader() {
    const hostHeader = document.querySelector('.site-header--host');
    if (!hostHeader) return;

    await loadNotificationModal();
    applyActiveStates();
  }

  document.addEventListener('rovva:components-loaded', initHostHeader);

  return {
    detectActiveNav,
    applyActiveStates,
    loadNotificationModal,
    initHostHeader,
  };
})();
