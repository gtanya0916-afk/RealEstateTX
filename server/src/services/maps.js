// Google Maps embed. Without GOOGLE_MAPS_API_KEY, returns null — the frontend
// renders its own placeholder in that case, so there's nothing else to do here.
export function getEmbedUrl(address) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return null;
  const query = encodeURIComponent(address);
  return `https://www.google.com/maps/embed/v1/place?key=${key}&q=${query}`;
}
