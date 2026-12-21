export function keepScrollbarSpace(hideScrollbar) {
  const width = document.documentElement.clientWidth;

  hideScrollbar();

  const space = document.documentElement.clientWidth - width;

  if (space > 0) {
    document.body.style.paddingRight = `${space}px`;
  }
}

export function releaseScrollbarSpace() {
  document.body.style.paddingRight = '';
}
