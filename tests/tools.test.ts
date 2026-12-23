import { createPrivateKey, createPublicKey } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { generateKeypair } from "@/lib/keypair";
import { findStations, usableStations } from "@/lib/radio";

describe("WireGuard keys", () => {
  it("returns 32-byte keys whose public half belongs to the private half", async () => {
    const { privateKey, publicKey } = await generateKeypair();
    for (const key of [privateKey, publicKey]) {
      expect(key).toMatch(/^[A-Za-z0-9+/]{43}=$/);
      expect(Buffer.from(key, "base64")).toHaveLength(32);
    }
    // Derive the public key independently with Node's own implementation.
    const der = Buffer.concat([Buffer.from("302e020100300506032b656e04220420", "hex"), Buffer.from(privateKey, "base64")]);
    const derived = createPublicKey(createPrivateKey({ key: der, format: "der", type: "pkcs8" })).export({ format: "der", type: "spki" });
    expect(derived.subarray(-32).toString("base64")).toBe(publicKey);
  });
});

const station = { stationuuid: "a", name: " Radio One ", country: "Kenya", url_resolved: "https://example.com/live", votes: 40, hls: 0 };

describe("radio directory", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("keeps only stations a browser can play", () => {
    expect(usableStations([station, { ...station, url_resolved: "http://example.com" }, { ...station, hls: 1 }, { ...station, votes: 2 }, { ...station, name: " " }, null])).toEqual([
      { id: "a", name: "Radio One", country: "Kenya", stream: "https://example.com/live" },
    ]);
    expect(usableStations({ error: true })).toEqual([]);
  });

  it("moves to the next mirror when one fails", async () => {
    const get = vi.fn().mockRejectedValueOnce(new Error("down")).mockResolvedValueOnce(new Response("no", { status: 502 })).mockResolvedValueOnce(Response.json([station]));
    vi.stubGlobal("fetch", get);
    expect(await findStations()).toHaveLength(1);
    expect(get).toHaveBeenCalledTimes(3);
  });

  it("reports failure once every mirror has been tried", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    await expect(findStations()).rejects.toThrow();
  });
});
