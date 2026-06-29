/**
 * Reusable Bootstrap modal helpers for confirm, success, warning dialogs.
 */
const RovvaModals = (function () {
  let confirmModal = null;

  function getConfirmModal() {
    if (confirmModal) return confirmModal;
    const html = `
      <div class="modal fade modal-rovva" id="rovvaConfirmModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-body">
              <div class="modal-rovva__icon" id="rovvaConfirmIcon"><i class="bi bi-exclamation-circle-fill modal-rovva__icon--danger"></i></div>
              <h2 class="modal-rovva__title" id="rovvaConfirmTitle">Xác nhận</h2>
              <p class="modal-rovva__message" id="rovvaConfirmMessage"></p>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-rovva-outline" data-bs-dismiss="modal" id="rovvaConfirmCancel">Hủy</button>
              <button type="button" class="btn btn-rovva-primary" id="rovvaConfirmOk">Xác nhận</button>
            </div>
          </div>
        </div>
      </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
    confirmModal = document.getElementById('rovvaConfirmModal');
    return confirmModal;
  }

  function show(options) {
    const el = getConfirmModal();
    const opts = Object.assign(
      {
        title: 'Xác nhận',
        message: '',
        confirmText: 'Xác nhận',
        cancelText: 'Hủy',
        variant: 'primary',
        icon: 'bi-check-circle-fill',
        onConfirm: null,
      },
      options
    );

    el.querySelector('#rovvaConfirmTitle').textContent = opts.title;
    el.querySelector('#rovvaConfirmMessage').textContent = opts.message;
    el.querySelector('#rovvaConfirmOk').textContent = opts.confirmText;
    el.querySelector('#rovvaConfirmCancel').textContent = opts.cancelText;

    const okBtn = el.querySelector('#rovvaConfirmOk');
    okBtn.className = 'btn ' + (opts.variant === 'danger' ? 'btn-rovva-danger' : 'btn-rovva-primary');

    const iconEl = el.querySelector('#rovvaConfirmIcon');
    iconEl.innerHTML = `<i class="bi ${opts.icon} modal-rovva__icon--${opts.variant === 'danger' ? 'danger' : 'primary'}"></i>`;

    const modal = bootstrap.Modal.getOrCreateInstance(el);
    const onConfirm = () => {
      if (typeof opts.onConfirm === 'function') opts.onConfirm();
      modal.hide();
    };

    okBtn.replaceWith(okBtn.cloneNode(true));
    el.querySelector('#rovvaConfirmOk').addEventListener('click', onConfirm, { once: true });
    modal.show();
  }

  function confirmDelete(options) {
    show(
      Object.assign(
        {
          title: 'Xác nhận xóa',
          variant: 'danger',
          icon: 'bi-trash-fill',
          confirmText: 'Xóa',
        },
        options
      )
    );
  }

  function success(options) {
    show(
      Object.assign(
        {
          title: 'Lưu thành công',
          message: 'Các thay đổi của bạn đã được lưu.',
          confirmText: 'Xác nhận',
          cancelText: null,
          icon: 'bi-check-circle-fill',
        },
        options
      )
    );
    if (options && options.cancelText === null) {
      getConfirmModal().querySelector('#rovvaConfirmCancel').style.display = 'none';
    }
  }

  function warning(options) {
    show(
      Object.assign(
        {
          title: 'Cảnh báo',
          message: 'Các thay đổi của bạn sẽ không được lưu',
          icon: 'bi-exclamation-triangle-fill',
        },
        options
      )
    );
  }

  function initTriggers() {
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-modal]');
      if (!trigger) return;
      const type = trigger.dataset.modal;
      const title = trigger.dataset.modalTitle;
      const message = trigger.dataset.modalMessage;

      if (type === 'delete') {
        confirmDelete({ title, message });
      } else if (type === 'success') {
        success({ title, message });
      } else if (type === 'warning') {
        warning({ title, message });
      } else if (type === 'logout') {
        confirmDelete({
          title: title || 'Xác nhận đăng xuất',
          message: message || 'Bạn có chắc chắn muốn đăng xuất?',
          confirmText: 'Xác nhận',
          icon: 'bi-box-arrow-right',
          variant: 'primary',
        });
      }
    });
  }

  return { show, confirmDelete, success, warning, initTriggers };
})();
