const BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  const res = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || res.statusText);
  }
  return res.json();
}

export const api = {
  me: () => request("/me"),
  feed: () => request("/feed"),
  matches: () => request("/matches"),
  swipe: (profileId, direction) =>
    request("/swipe", {
      method: "POST",
      body: JSON.stringify({ profileId, direction }),
    }),
  reset: () => request("/reset", { method: "POST" }),
};
