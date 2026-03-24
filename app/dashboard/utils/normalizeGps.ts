export const normalizeGps = (raw: any) => {
  if (!raw) return null;

  const id = raw.deviceId || raw.id;
  const timestamp = raw.timestamp;

  return {
    id,
    plateNumber: raw.carNumber || id,
    speed: Number(raw.speed || 0),
    latitude: Number(raw.latitude || 0),
    longitude: Number(raw.longitude || 0),
    status: "online",
    lastUpdate: timestamp,
  };
};
