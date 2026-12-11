import translations from '../lang/translations.json' with { type: 'json' };
import { currentLanguage } from '../lang/translations.config.js';
import { showToast } from './toast.js';

function fallbackCopy(text) {
  const previousFocus = document.activeElement;
  const selection = document.getSelection();
  const previousRange = selection?.rangeCount ? selection.getRangeAt(0).cloneRange() : null;
  const area = document.createElement('textarea');

  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'absolute';
  area.style.left = '-9999px';
  document.body.appendChild(area);
  area.select();

  let copied = false;

  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  } finally {
    document.body.removeChild(area);
    previousFocus?.focus?.();

    if (previousRange && selection) {
      selection.removeAllRanges();
      selection.addRange(previousRange);
    }
  }

  return copied;
}

function notifyResult(copied, texts) {
  if (copied) {
    showToast(texts.copyNotification, { type: 'success' });
    return;
  }

  showToast(texts.copyEmailError, { type: 'error' });
}

export function copyEmail() {
  const email = 'pfd1795@gmail.com';
  const texts = translations.header[currentLanguage] ?? translations.header.es;

  if (!navigator.clipboard?.writeText) {
    notifyResult(fallbackCopy(email), texts);
    return;
  }

  navigator.clipboard.writeText(email)
    .then(() => notifyResult(true, texts))
    .catch(() => notifyResult(fallbackCopy(email), texts));
}
