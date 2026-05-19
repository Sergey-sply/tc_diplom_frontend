const DEVICE_ID_KEY = 'training_center_device_id';

function generateDeviceId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  const randomPart = Math.random().toString(36).slice(2);
  return `web-${Date.now()}-${randomPart}`;
}

export function getDeviceId(): string {
  if (typeof window === 'undefined') {
    return 'server-render-device';
  }

  const existing = window.localStorage.getItem(DEVICE_ID_KEY);
  if (existing) {
    return existing;
  }

  const created = generateDeviceId();
  window.localStorage.setItem(DEVICE_ID_KEY, created);
  return created;
}
