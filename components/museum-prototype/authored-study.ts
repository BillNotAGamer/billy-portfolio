import * as THREE from "three";
import { softenShadow } from "./folio-surfaces";

/** One code-owned offline atlas experiment, never a CMS asset importer. */
export function mountAuthoredStudy(
  wing: THREE.Mesh<THREE.BufferGeometry, THREE.Material>,
  contacts: THREE.Mesh[],
  host: HTMLDivElement,
  render: () => void,
) {
  let cancelled = false;
  const textures: THREE.Texture[] = [];
  const started = performance.now();
  host.dataset.assetStatus = "loading";
  const files = [
    "mineral-albedo",
    "mineral-roughness",
    "mineral-normal",
    "contact-ao",
    "bronze-roughness",
  ];
  Promise.allSettled(
    files.map((name) =>
      new THREE.TextureLoader().loadAsync(
        `/prototype-assets/arrival-a1/${name}.png`,
      ),
    ),
  ).then((results) => {
    for (const result of results)
      if (result.status === "fulfilled") textures.push(result.value);
    if (cancelled || results.some((r) => r.status === "rejected")) {
      textures.forEach((t) => t.dispose());
      if (!cancelled) host.dataset.assetStatus = "error-baseline-retained";
      return;
    }
    const [albedo, roughness, normal, ao, bronze] = textures;
    albedo.colorSpace = THREE.SRGBColorSpace;
    textures.forEach((t) => {
      t.anisotropy = 4;
      t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    });
    const material = (wing.material as THREE.MeshStandardMaterial).clone();
    softenShadow(material);
    material.map = albedo;
    material.roughnessMap = roughness;
    material.normalMap = normal;
    material.normalScale.set(0.25, 0.25);
    material.color.set(0xffffff);
    material.aoMap = ao;
    material.aoMapIntensity = 0.35;
    wing.geometry.computeBoundingBox();
    const bounds = wing.geometry.boundingBox!;
    const position = wing.geometry.getAttribute("position");
    const uv = wing.geometry.getAttribute("uv");
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (position.getX(i) - bounds.min.x) / (bounds.max.x - bounds.min.x),
        (position.getY(i) - bounds.min.y) / (bounds.max.y - bounds.min.y),
      );
    uv.needsUpdate = true;
    wing.material = material;
    for (const mesh of contacts) {
      const metal = (mesh.material as THREE.MeshStandardMaterial).clone();
      softenShadow(metal);
      metal.roughnessMap = bronze;
      mesh.material = metal;
    }
    host.dataset.assetStatus = "ready";
    host.dataset.assetMetrics = JSON.stringify({
      version: "a1-1",
      loadDecodeMs: performance.now() - started,
      dimensions: textures.map((t) => {
        const image = t.image as HTMLImageElement;
        return [image.width, image.height];
      }),
      format: "RGBA8 upload, uncompressed, mipmapped",
      files,
    });
    render();
  });
  return () => {
    cancelled = true;
    textures.forEach((t) => t.dispose());
  };
}
