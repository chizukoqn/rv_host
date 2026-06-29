/**
 * Host portal navigation paths (relative to host root).
 */
const RovvaNavigation = (function () {
  const routes = {
    dashboard: 'pages/host/dashboard/host_dashboard.html',
    properties: 'pages/host/property/property-list.html',
    bookings: 'pages/host/booking/booking-list.html',
    reports: 'pages/host/report/report-list.html',
    disputes: 'pages/host/dispute/dispute-list.html',
    payments: 'pages/host/payment/payment-list.html',
    contact: 'pages/host/contact/contact.html',
    messages: 'pages/host/contact/contact.html',
    notifications: 'pages/host/notification/notification.html',
    profile: 'pages/host/profile/profile.html',
    landing: 'landing_page.html',
    login: 'pages/auth/select_login_role.html',
    register: 'pages/auth/select_register_role.html',
    faq: 'pages/legal/faq.html',
    roomGuide: 'pages/legal/room-guide.html',
    bookingGuide: 'pages/legal/booking-guide.html',
    cancellation: 'pages/legal/cancellation-policy.html',
    terms: 'pages/legal/terms-of-service.html',
    privacy: 'pages/legal/privacy-policy.html',
    contentGuidelines: 'pages/legal/content-guidelines.html',
    disputePolicy: 'pages/legal/dispute-policy.html',
    paymentPolicy: 'pages/legal/payment-policy.html',
    aiAssistant: 'pages/assistant/rovva-ai.html',
    pricingSuggestion: 'pages/host/property/pricing-suggestion.html',
  };

  function resolvePath(relativePath) {
    if (/^(https?:|\/)/.test(relativePath)) return relativePath;
    if (relativePath.startsWith('../') || relativePath.startsWith('./')) {
      return relativePath;
    }
    return RovvaComponentLoader.resolvePath(relativePath);
  }

  function navigate(routeKey) {
    const path = routes[routeKey];
    if (path) window.location.href = resolvePath(path);
  }

  function initLinks() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('[data-route]');
      if (!link) return;
      e.preventDefault();
      navigate(link.dataset.route);
    });
  }

  return { routes, resolvePath, navigate, initLinks };
})();
