/** A random live station from the Radio Browser directory, picked the way Atlas Radio's Teleport does. */
const MIRRORS = ["de1", "de2", "fi1", "at1"].map((m) => `https://${m}.api.radio-browser.info`);
const MIN_VOTES = 15;

export interface Station {
  id: string;
  name: string;
  country: string;
  stream: string;
}

interface RawStation {
  stationuuid?: unknown;
  name?: unknown;
  country?: unknown;
  url_resolved?: unknown;
  votes?: unknown;
  hls?: unknown;
}

/** Keeps stations a plain <audio> element can play: secure, named, not HLS, and voted for by listeners. */
export function usableStations(raw: unknown): Station[] {
  if (!Array.isArray(raw)) return [];
  return (raw as RawStation[]).flatMap((s) => {
    if (typeof s?.stationuuid !== "string" || typeof s.name !== "string" || typeof s.url_resolved !== "string") return [];
    const name = s.name.trim();
    if (!name || !s.url_resolved.startsWith("https://") || s.hls === 1 || Number(s.votes) < MIN_VOTES) return [];
    return [{ id: s.stationuuid, name, country: typeof s.country === "string" ? s.country.trim() : "", stream: s.url_resolved }];
  });
}

export async function findStations(signal?: AbortSignal): Promise<Station[]> {
  const query = new URLSearchParams({ order: "random", limit: "60", hidebroken: "true", is_https: "true" });
  for (const mirror of MIRRORS) {
    try {
      const timeout = AbortSignal.timeout(6000);
      const res = await fetch(`${mirror}/json/stations/search?${query}`, {
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });
      if (!res.ok) continue;
      const stations = usableStations(await res.json());
      if (stations.length) return stations;
    } catch (error) {
      if (signal?.aborted) throw error;
    }
  }
  throw new Error("No Radio Browser mirror answered");
}
