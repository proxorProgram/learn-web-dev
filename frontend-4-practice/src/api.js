async function getJson(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export function fetchToday(signal) {
  return getJson("/api/booking/today", signal);
}

export function fetchSlots({ day, month, year }, signal) {
  const params = new URLSearchParams({ day, month, year });
  return getJson(`/api/slots?${params}`, signal);
}
