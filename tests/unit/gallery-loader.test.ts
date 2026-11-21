// P2B-R1: loadGallery() ownership under failure and abort races (deterministic, no network).
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as T from "three";

vi.mock("../../assets-source/shadow-gallery/shadow-gallery.json", () => ({
  default: {
    runtime: { base: "/g/" },
    lightmap: {
      daylight: "day.jpg",
      light: "light.jpg",
      daylightRange: 8,
      lightRange: 16,
    },
  },
}));
const parse = vi.fn();
vi.mock("three/examples/jsm/loaders/GLTFLoader.js", () => ({
  GLTFLoader: class {
    parseAsync(...a: unknown[]) {
      return parse(...a);
    }
  },
}));

type Deferred<V> = {
  promise: Promise<V>;
  resolve: (v: V) => void;
  reject: (e: unknown) => void;
};
function deferred<V>(): Deferred<V> {
  let resolve!: (v: V) => void, reject!: (e: unknown) => void;
  const promise = new Promise<V>((a, b) => ((resolve = a), (reject = b)));
  return { promise, resolve, reject };
}
const flush = () => new Promise((r) => setTimeout(r, 0));

let maps: Record<string, Deferred<T.Texture>>;
let glb: Deferred<Response>;
beforeEach(() => {
  maps = { "/g/day.jpg": deferred(), "/g/light.jpg": deferred() };
  glb = deferred();
  vi.spyOn(T.TextureLoader.prototype, "loadAsync").mockImplementation(
    (url: string) => maps[url].promise as Promise<T.Texture<HTMLImageElement>>,
  );
  vi.stubGlobal(
    "fetch",
    vi.fn((_: string, init: RequestInit) => {
      init.signal?.addEventListener("abort", () =>
        glb.reject(init.signal!.reason),
      );
      return glb.promise;
    }),
  );
  parse.mockReset();
  parse.mockResolvedValue({ scene: new T.Group() });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const ok = () => new Response(new ArrayBuffer(8), { status: 200 });
const textures = () => {
  const day = new T.Texture(),
    light = new T.Texture();
  return {
    day,
    light,
    dd: vi.spyOn(day, "dispose"),
    dl: vi.spyOn(light, "dispose"),
  };
};

describe("loadGallery lifecycle", async () => {
  const { loadGallery } = await import("../../components/astra/gallery");

  it("resolves the asset on success and disposes nothing", async () => {
    const t = textures();
    const run = loadGallery(new AbortController().signal);
    glb.resolve(ok());
    maps["/g/day.jpg"].resolve(t.day);
    maps["/g/light.jpg"].resolve(t.light);
    const asset = await run;
    expect(asset.daylight).toBe(t.day);
    expect(asset.light).toBe(t.light);
    expect(t.dd).not.toHaveBeenCalled();
    expect(t.dl).not.toHaveBeenCalled();
  });

  it("aborted during the GLB download: rejects and disposes lightmaps that arrive later", async () => {
    const t = textures(),
      c = new AbortController();
    const run = loadGallery(c.signal);
    c.abort();
    await expect(run).rejects.toThrow();
    maps["/g/day.jpg"].resolve(t.day);
    maps["/g/light.jpg"].resolve(t.light);
    await flush();
    expect(t.dd).toHaveBeenCalledOnce();
    expect(t.dl).toHaveBeenCalledOnce();
  });

  it("aborted while the lightmaps are pending: rejects without waiting for them", async () => {
    const t = textures(),
      c = new AbortController();
    const run = loadGallery(c.signal);
    glb.resolve(ok());
    await flush();
    c.abort();
    // Settles although neither lightmap has arrived yet.
    await expect(run).rejects.toThrow();
    maps["/g/day.jpg"].resolve(t.day);
    maps["/g/light.jpg"].resolve(t.light);
    await flush();
    expect(t.dd).toHaveBeenCalledOnce();
    expect(t.dl).toHaveBeenCalledOnce();
  });

  it("one lightmap fails: the other is disposed whenever it arrives", async () => {
    const t = textures();
    const run = loadGallery(new AbortController().signal);
    glb.resolve(ok());
    maps["/g/day.jpg"].reject(Error("404"));
    await expect(run).rejects.toThrow("404");
    maps["/g/light.jpg"].resolve(t.light);
    await flush();
    expect(t.dl).toHaveBeenCalledOnce();
  });

  it("HTTP failure of the GLB: both lightmaps are disposed", async () => {
    const t = textures();
    const run = loadGallery(new AbortController().signal);
    glb.resolve(new Response("x", { status: 503 }));
    maps["/g/day.jpg"].resolve(t.day);
    maps["/g/light.jpg"].resolve(t.light);
    await expect(run).rejects.toThrow("Shadow Gallery unavailable");
    await flush();
    expect(t.dd).toHaveBeenCalledOnce();
    expect(t.dl).toHaveBeenCalledOnce();
  });

  it("GLTF parse fails: both lightmaps are disposed", async () => {
    const t = textures();
    parse.mockRejectedValue(Error("bad glb"));
    const run = loadGallery(new AbortController().signal);
    glb.resolve(ok());
    maps["/g/day.jpg"].resolve(t.day);
    maps["/g/light.jpg"].resolve(t.light);
    await expect(run).rejects.toThrow("bad glb");
    await flush();
    expect(t.dd).toHaveBeenCalledOnce();
    expect(t.dl).toHaveBeenCalledOnce();
  });

  it("aborted during GLTF parsing: rejects instead of resolving stale, disposes the lightmaps", async () => {
    const t = textures(),
      c = new AbortController(),
      parsing = deferred<{ scene: T.Group }>();
    parse.mockReturnValue(parsing.promise);
    const run = loadGallery(c.signal);
    glb.resolve(ok());
    maps["/g/day.jpg"].resolve(t.day);
    maps["/g/light.jpg"].resolve(t.light);
    await flush();
    expect(parse).toHaveBeenCalled();
    c.abort();
    parsing.resolve({ scene: new T.Group() });
    await expect(run).rejects.toThrow();
    await flush();
    expect(t.dd).toHaveBeenCalledOnce();
    expect(t.dl).toHaveBeenCalledOnce();
  });
});
