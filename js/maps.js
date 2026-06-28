export function buildMapsUrl(query) {
  const encoded = encodeURIComponent(query.trim());
  return `https://www.google.com/maps/search/?api=1&query=${encoded}`;
}

export function openMaps(query) {
  if (!query?.trim()) return;
  window.open(buildMapsUrl(query), '_blank', 'noopener,noreferrer');
}
