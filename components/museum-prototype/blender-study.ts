import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { softenShadow } from "./folio-surfaces";

const fixedAssets = {
  a2: "/prototype-assets/arrival-a2/assembly.glb",
  c1a: "/prototype-assets/arrival-c1/a.glb",
  c1b: "/prototype-assets/arrival-c1/b.glb",
  "c1a-clay": "/prototype-assets/arrival-c1/a-clay.glb",
  "c1b-clay": "/prototype-assets/arrival-c1/b-clay.glb",
  "p1-g1": "/prototype-assets/arrival-p1/g1-locked-clay.glb",
  "p1-silhouette": "/prototype-assets/arrival-p1/g1-locked-silhouette.glb",
  p1: "/prototype-assets/arrival-p1/hero-optimized.glb",
  m0: "/prototype-assets/arrival-m0/maquette-final.glb",
  "m0-silhouette": "/prototype-assets/arrival-m0/silhouette-final.glb",
} as const;
export type BlenderAsset = keyof typeof fixedAssets;

function disposeTree(root: THREE.Object3D) {
  const textures = new Set<THREE.Texture>();
  const materials = new Set<THREE.Material>();
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    for (const material of Array.isArray(object.material)
      ? object.material
      : [object.material]) {
      materials.add(material);
      for (const value of Object.values(material))
        if (value instanceof THREE.Texture) textures.add(value);
    }
  });
  textures.forEach((t) => {
    t.dispose();
    const image = t.image as { close?: () => void };
    image?.close?.();
  });
  materials.forEach((m) => m.dispose());
}

export function mountBlenderStudy(
  group: THREE.Group,
  replaced: THREE.Object3D[],
  host: HTMLDivElement,
  render: () => void,
  prepare: () => Promise<unknown>,
  asset: BlenderAsset = "a2",
  onReady?: () => void,
  onError?: () => void,
) {
  let cancelled = false;
  let loaded: THREE.Group | undefined;
  const started = performance.now();
  host.dataset.blenderStatus = "loading";
  new GLTFLoader()
    .loadAsync(fixedAssets[asset])
    .then(async (gltf) => {
      if (cancelled) {
        disposeTree(gltf.scene);
        return;
      }
      loaded = gltf.scene;
      let meshes = 0,
        triangles = 0;
      const maps = new Set<THREE.Texture>();
      const materialMetrics = new Map<string, object>();
      loaded.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        meshes++;
        triangles +=
          (object.geometry.index?.count ??
            object.geometry.getAttribute("position").count) / 3;
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        // Shared composition-study glass: screen-space transmission cannot sample
        // the CSS paper background outside opaque geometry. Keep native GLB PBR,
        // but use the same restrained thin-alpha view for both C1 candidates.
        if (asset.startsWith("c1") || asset === "p1-g1")
          for (const material of materials) {
            if (
              material instanceof THREE.MeshPhysicalMaterial &&
              material.transmission > 0
            ) {
              material.transmission = 0;
              material.transparent = true;
              material.opacity = 0.18;
              material.depthWrite = false;
            }
          }
        const transmitting = materials.some(
          (m) =>
            (m instanceof THREE.MeshPhysicalMaterial && m.transmission > 0) ||
            (m.transparent && m.opacity < 0.5),
        );
        object.castShadow = !transmitting;
        object.receiveShadow = !transmitting;
        for (const m of materials) {
          if (!transmitting) softenShadow(m);
          // Physical Fresnel reflection from the shared original studio field.
          // P1 glass stays transmission=1 / opacity=1; no thin-alpha substitution.
          if (
            asset === "p1" &&
            m instanceof THREE.MeshPhysicalMaterial &&
            m.transmission > 0
          )
            m.envMapIntensity = 1.7;
          if (m instanceof THREE.MeshStandardMaterial)
            materialMetrics.set(m.name, {
              name: m.name,
              color: m.color.getHexString(),
              roughness: m.roughness,
              metalness: m.metalness,
              normalScale: m.normalScale.toArray(),
              envMapIntensity: m.envMapIntensity,
              ...(m instanceof THREE.MeshPhysicalMaterial
                ? {
                    transmission: m.transmission,
                    ior: m.ior,
                    thickness: m.thickness,
                    opacity: m.opacity,
                    transparent: m.transparent,
                    attenuationDistance: m.attenuationDistance,
                  }
                : {}),
            });
          for (const v of Object.values(m))
            if (v instanceof THREE.Texture) maps.add(v);
        }
      });
      const decodeMs = performance.now() - started;
      group.add(loaded);
      replaced.forEach((o) => {
        o.visible = false;
      });
      const preparationStart = performance.now();
      await prepare();
      const prepareMs = performance.now() - preparationStart;
      if (cancelled) return;
      const before = performance.now();
      render();
      host.dataset.blenderMetrics = JSON.stringify({
        version: asset.startsWith("m0")
          ? "m0-neutral-1"
          : asset.startsWith("p1")
            ? "p1-1"
            : asset === "a2"
              ? "a2-2"
              : "c1-1",
        asset,
        glassPolicy:
          asset.startsWith("c1") || asset === "p1-g1"
            ? "shared thin-alpha composition study; native PBR preserved"
            : "native GLB PBR",
        loadDecodeMs: decodeMs,
        prepareMs,
        readySubmissionMs: performance.now() - before,
        readyTotalMs: performance.now() - started,
        meshes,
        materials: [...materialMetrics.values()],
        triangles,
        textures: [...maps].map((t) => ({
          width: (t.image as { width: number }).width,
          height: (t.image as { height: number }).height,
          colorSpace: t.colorSpace,
          format: t.format,
          type: t.type,
        })),
      });
      host.dataset.blenderStatus = "ready";
      onReady?.();
    })
    .catch(() => {
      if (!cancelled) {
        if (loaded) {
          group.remove(loaded);
          disposeTree(loaded);
          loaded = undefined;
        }
        replaced.forEach((o) => {
          o.visible = true;
        });
        host.dataset.blenderStatus =
          asset === "a2"
            ? "error-baseline-retained"
            : "error-semantic-fallback";
        onError?.();
      }
    });
  return () => {
    cancelled = true;
    if (loaded) {
      group.remove(loaded);
      disposeTree(loaded);
      loaded = undefined;
    }
    replaced.forEach((o) => {
      o.visible = true;
    });
  };
}
