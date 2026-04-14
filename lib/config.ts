export const UPSTREAM_API_BASE_URL =
  process.env.UPSTREAM_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  "https://ai-tos.mn";

export const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL ?? UPSTREAM_API_BASE_URL;

export const SOCKET_PATH = process.env.NEXT_PUBLIC_SOCKET_PATH ?? "/socket.io/";

function parseSocketEventNames(value: string | undefined): string[] {
  const source = value ?? "gps-latest-position,gps-update,vehicle-position";

  return source
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseJsonEnv(value: string | undefined): unknown {
  if (!value) return null;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

export const SOCKET_EVENT_NAMES = parseSocketEventNames(
  process.env.NEXT_PUBLIC_SOCKET_EVENTS,
);

export const SOCKET_DEBUG_ALL_EVENTS =
  process.env.NEXT_PUBLIC_SOCKET_DEBUG_ALL_EVENTS === "true";

export const SOCKET_SUBSCRIBE_EVENT =
  process.env.NEXT_PUBLIC_SOCKET_SUBSCRIBE_EVENT?.trim() ?? "";

export const SOCKET_SUBSCRIBE_PAYLOAD = parseJsonEnv(
  process.env.NEXT_PUBLIC_SOCKET_SUBSCRIBE_PAYLOAD,
);

export const USE_MOCK_DATA = process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true";
