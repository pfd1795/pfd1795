const SLUG_PATTERN = /^[a-z0-9-]+$/;

export function esc(texto) {
  return String(texto).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));
}

export function getText(value, lang) {
  if (typeof value === 'string') return value;

  return value?.[lang] ?? value?.es ?? '';
}

export function isValidSlug(slug) {
  return SLUG_PATTERN.test(slug ?? '');
}

export function filterValidItems(items, etiqueta = '[manifiesto]') {
  return (items ?? []).filter((item) => {
    if (!isValidSlug(item.slug)) {
      console.warn(`${etiqueta} Slug inválido: "${item.slug}"`);
      return false;
    }

    return true;
  });
}
