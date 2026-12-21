let lockedTop = 0;

function rememberTop() {
  lockedTop = window.scrollY;
}

function restoreTop(top) {
  window.scrollTo({ top, behavior: 'instant' });
}

export function keepScrollbarSpace(hideScrollbar) {
  const width = document.documentElement.clientWidth;
  const top = window.scrollY;

  hideScrollbar();

  const space = document.documentElement.clientWidth - width;

  if (space > 0) {
    document.body.style.paddingRight = `${space}px`;
    restoreTop(top);
    lockedTop = top;
    window.addEventListener('scroll', rememberTop);
  }
}

export function releaseScrollbarSpace() {
  if (!document.body.style.paddingRight) return;

  window.removeEventListener('scroll', rememberTop);
  document.body.style.paddingRight = '';
  restoreTop(lockedTop);
}
