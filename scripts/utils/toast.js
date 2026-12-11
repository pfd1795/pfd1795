const TYPES = ['success', 'error', 'info'];
const DURATION = 2500;

let region;
let toast;
let hideTimer;

function ensureRegion() {
  if (region?.isConnected) return;

  region = document.createElement('div');
  region.className = 'toast-region';
  region.setAttribute('role', 'status');
  region.setAttribute('aria-live', 'polite');
  region.setAttribute('aria-atomic', 'true');

  toast = document.createElement('p');
  toast.className = 'toast';
  region.appendChild(toast);
  document.body.appendChild(region);
}

export function showToast(message, { type = 'info' } = {}) {
  ensureRegion();

  const kind = TYPES.includes(type) ? type : 'info';

  clearTimeout(hideTimer);
  toast.textContent = '';
  toast.classList.remove('toast--visible');

  requestAnimationFrame(() => {
    TYPES.forEach((name) => toast.classList.toggle(`toast--${name}`, name === kind));
    toast.textContent = message;
    toast.classList.add('toast--visible');

    hideTimer = setTimeout(() => {
      toast.classList.remove('toast--visible');
    }, DURATION);
  });
}
