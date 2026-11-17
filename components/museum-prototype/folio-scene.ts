import * as THREE from "three";
import { mountAuthoredStudy } from "./authored-study";
import type { BlenderAsset } from "./blender-study";
import { paperBackdrop } from "./paper-backdrop";
import {
  LIGHTING,
  mineralFields,
  softenShadow,
  studioField,
} from "./folio-surfaces";

export const CAMERA = {
  position: [-12.5, 8.0, 17.0],
  target: [0, 3.5, 0],
  fov: 30,
  mobilePosition: [-12.0, 7.2, 17.0],
  mobileTarget: [0.3, 3.6, 0],
  mobileFov: 29,
  desktopDpr: 1.5,
  mobileDpr: 1.25,
} as const;

export function mountFolio(
  host: HTMLDivElement,
  ready: () => void,
  failed: () => void,
) {
  const requestedAsset = new URLSearchParams(window.location.search).get(
    "asset",
  );
  const composition = [
    "c1a",
    "c1b",
    "c1a-clay",
    "c1b-clay",
    "p1-g1",
    "p1-silhouette",
    "p1",
    "m0",
    "m0-silhouette",
  ].includes(requestedAsset ?? "");
  // Only two code-owned studies; not CMS parameters or executable content.
  const candidate =
    new URLSearchParams(window.location.search).get("light") === "a"
      ? "a"
      : "b";
  const lighting =
    requestedAsset === "p1" || requestedAsset?.startsWith("m0")
      ? {
          ...LIGHTING.b,
          name: "P1 architectural grazing / balanced contact",
          key: [6, 11, 8],
          intensity: 3.8,
          hemisphere: 0.45,
          fill: 0.4,
          environment: 0.6,
          radius: 26,
          shadowOpacity: 0.38,
        }
      : LIGHTING[candidate];
  const diagnosticDepth =
    requestedAsset === "p1-g1" &&
    new URLSearchParams(window.location.search).get("view") === "depth";
  const voidViews: Record<string, { position: number[]; target: number[] }> = {
    v1: { position: [-8, 5, 12], target: [1.7, 3.5, 1.8] },
    v2: { position: [-6, 4, 9], target: [1.8, 3.25, -0.3] },
    v3: { position: [10, 4, 7], target: [4.6, 3.35, -1.1] },
  };
  const requestedView =
    new URLSearchParams(window.location.search).get("view") ?? "";
  const voidView =
    requestedAsset === "m0" && ["v1", "v2", "v3"].includes(requestedView)
      ? voidViews[requestedView]
      : undefined;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", {
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  if (!context) {
    failed();
    return () => {};
  }
  const renderer = new THREE.WebGLRenderer({
    canvas,
    context,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0xe8ddca, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = lighting.exposure;
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const backdrop =
    requestedAsset === "p1"
      ? paperBackdrop(host, lighting.exposure)
      : undefined;
  if (backdrop) scene.background = backdrop.texture;
  const lightField = studioField();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromEquirectangular(lightField);
  pmrem.dispose();
  lightField.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = lighting.environment;
  const camera = new THREE.PerspectiveCamera(CAMERA.fov, 1, 0.1, 100);
  camera.position.set(...CAMERA.position);
  camera.lookAt(...CAMERA.target);
  const fields = composition ? undefined : mineralFields();
  const stone = new THREE.MeshStandardMaterial({
    map: fields?.albedo ?? null,
    normalMap: fields?.normal ?? null,
    normalScale: new THREE.Vector2(0.28, 0.28),
    roughnessMap: fields?.roughness ?? null,
    color: 0xfff4e5,
    roughness: 1,
  });
  const dark = new THREE.MeshStandardMaterial({
    color: 0x7a6958,
    metalness: 0.88,
    roughness: 0.55,
    roughnessMap: fields?.brushed ?? null,
    envMapIntensity: 1.4,
  });
  const sandstone = stone.clone();
  sandstone.color.set(0xe1d1b8);
  const red = new THREE.MeshStandardMaterial({
    color: 0x943b25,
    roughness: 0.65,
    roughnessMap: fields?.roughness ?? null,
    metalness: 0.15,
  });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xe3eee8,
    metalness: 0,
    roughness: 0.07,
    ior: 1.5,
    envMapIntensity: 1.6,
    transmission: 0.95,
    thickness: 0.035,
    attenuationColor: new THREE.Color(0xc7d8cd),
    attenuationDistance: 2,
    transparent: false,
    opacity: 1,
    side: THREE.FrontSide,
    depthWrite: true,
  });
  [stone, sandstone, dark, red].forEach(softenShadow);
  const group = new THREE.Group();
  group.rotation.y = -0.08;
  scene.add(group);
  let studyWing: THREE.Mesh<THREE.BufferGeometry, THREE.Material> | undefined;
  let contactA: THREE.Mesh | undefined;
  let contactB: THREE.Mesh | undefined;
  let studyPane: THREE.Object3D[] = [];
  // C1 is a complete authored composition. Do not allocate/upload baseline meshes
  // or procedural texture fields in these measurement modes.
  if (!composition) {
    function box(
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
    ) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      return mesh;
    }
    // Structural families, not a stack of shelves: broad notched wing, rear spine,
    // portal pier and a red bridge all register with the single low foundation.
    function slab(
      outline: readonly (readonly [number, number])[],
      depth: number,
      position: readonly [number, number, number],
      rotation: readonly [number, number, number],
      material: THREE.Material,
    ) {
      const shape = new THREE.Shape();
      outline.forEach(([x, y], index) => {
        if (index === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      });
      shape.closePath();
      const g = new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelSegments: 3,
        steps: 1,
        bevelSize: 0.025,
        bevelThickness: 0.025,
      });
      const m = new THREE.Mesh(g, material);
      m.position.set(...position);
      m.rotation.set(...rotation);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      return m;
    }
    slab(
      [
        [-4.4, 0],
        [4.7, 0],
        [4.7, 0.38],
        [-3.5, 0.64],
        [-4.4, 0.64],
      ],
      3.0,
      [0, 0.08, -1.8],
      [0, 0, 0],
      stone,
    );
    // Tall rear blade intersects the bridge and anchors the upper silhouette.
    slab(
      [
        [-1.1, 0],
        [1.3, 0],
        [1.3, 7.2],
        [-1.1, 7.65],
      ],
      0.32,
      [0.9, 0.5, -1.65],
      [0, -0.38, -0.08],
      dark,
    );
    slab(
      [
        [-0.7, 0],
        [1.0, 0],
        [1.0, 6.9],
        [-0.7, 6.7],
      ],
      0.26,
      [2.5, 0.5, -0.95],
      [0, 0.28, -0.035],
      stone,
    );
    // L-shaped front wing: a large unfilled portal under its right shoulder.
    studyWing = slab(
      [
        [-2.75, 0],
        [-0.7, 0.18],
        [-0.5, 1.85],
        [1.7, 2.15],
        [2.1, 5.95],
        [-2.2, 4.9],
      ],
      0.29,
      [-0.85, 1.65, 1.15],
      [0, -0.13, -0.025],
      stone,
    );
    // Lower counterweight runs through the body rather than duplicating its roof.
    const counterweight = box(7.8, 0.18, 2.4, -0.25, 1.65, 0.15, stone);
    counterweight.rotation.y = -0.14;
    counterweight.rotation.z = 0.075;
    // Right foreground pier, visually separated from the rear spine.
    slab(
      [
        [-1.35, 0],
        [1.55, 0],
        [1.55, 3.0],
        [0.9, 3.22],
        [-1.35, 3.0],
      ],
      0.24,
      [3.0, 0.7, 1.9],
      [0, 0.09, 0],
      stone,
    );
    slab(
      [
        [-1.0, 0],
        [1.1, 0],
        [1.1, 5.9],
        [-1.0, 5.65],
      ],
      0.28,
      [4.25, 0.6, -0.85],
      [0, 0.12, 0],
      sandstone,
    );
    const upperWing = box(5.6, 0.16, 2.65, 1.4, 6.35, 0.2, sandstone);
    upperWing.rotation.set(-0.07, -0.12, 0.09);
    // Oxide bridge with a load path down to the foundation.
    const bridge = box(6.4, 0.22, 3.0, 1.5, 4.25, 0.5, red);
    bridge.rotation.y = -0.17;
    bridge.rotation.z = 0.06;
    slab(
      [
        [-0.38, 0],
        [0.38, 0],
        [0.38, 4.0],
        [-0.38, 4.0],
      ],
      0.38,
      [2.15, 0.6, 0.15],
      [0, 0, 0],
      red,
    );
    contactA = box(0.1, 4.4, 0.16, -0.6, 2.85, -0.05, dark);
    contactB = box(0.1, 4.4, 0.16, -0.32, 2.85, -0.05, dark);
    // Glass crosses the mineral envelope; edges follow each actual mesh transform.
    function pane(
      w: number,
      h: number,
      position: readonly [number, number, number],
      ry: number,
    ) {
      const mesh = box(w, h, 0.035, ...position, glass);
      mesh.rotation.y = ry;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(mesh.geometry),
        new THREE.LineBasicMaterial({
          color: 0xa6b4a6,
          transparent: true,
          opacity: 0.55,
        }),
      );
      edges.position.copy(mesh.position);
      edges.rotation.copy(mesh.rotation);
      group.add(edges);
      return [mesh, edges];
    }
    pane(2.25, 7.1, [1.55, 4.2, 0.6], 0.24);
    studyPane = pane(4.6, 1.9, [1.05, 2.3, 2.5], -0.12);
  }
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.ShadowMaterial({
      color: 0x493c2c,
      opacity: lighting.shadowOpacity,
    }),
  );
  softenShadow(ground.material);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.position.y = -0.025;
  scene.add(ground);
  const ambient = new THREE.HemisphereLight(
    0xf4eddd,
    0x514a40,
    lighting.hemisphere,
  );
  scene.add(ambient);
  const key = new THREE.DirectionalLight(0xffefdb, lighting.intensity);
  key.position.fromArray(lighting.key);
  key.target.position.set(0, 2, 0);
  scene.add(key.target);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -11;
  key.shadow.camera.right = 11;
  key.shadow.camera.top = 12;
  key.shadow.camera.bottom = -10;
  key.shadow.normalBias = 0.025;
  key.shadow.bias = -0.00008;
  key.shadow.radius = lighting.radius;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xe2e6e2, lighting.fill);
  fill.position.set(6, 4, -8);
  scene.add(fill);
  let renders = 0;
  function render() {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    const mobile = window.innerWidth <= 800;
    const shadowSize = mobile ? 1024 : 2048;
    if (key.shadow.mapSize.x !== shadowSize) {
      key.shadow.map?.dispose();
      key.shadow.map = null;
      key.shadow.mapSize.set(shadowSize, shadowSize);
    }
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        mobile ? CAMERA.mobileDpr : CAMERA.desktopDpr,
      ),
    );
    renderer.setSize(width, height);
    camera.aspect = width / height;
    const position = voidView
      ? voidView.position
      : diagnosticDepth
        ? [13, 5, 0.8]
        : mobile
          ? CAMERA.mobilePosition
          : CAMERA.position;
    camera.position.fromArray(position);
    const target = voidView
      ? voidView.target
      : diagnosticDepth
        ? [0, 3.8, 0]
        : mobile
          ? CAMERA.mobileTarget
          : CAMERA.target;
    camera.lookAt(target[0], target[1], target[2]);
    camera.fov = voidView
      ? 36
      : diagnosticDepth
        ? 45
        : mobile
          ? CAMERA.mobileFov
          : CAMERA.fov;
    // Expand floor coverage leftward without changing R1's sculpture projection.
    // Original sensor was 87vw wide, positioned at 30vw; preserve that frustum.
    if (mobile) camera.clearViewOffset();
    else
      camera.setViewOffset(
        width * 0.87,
        height,
        -width * 0.3,
        0,
        width,
        height,
      );
    camera.updateProjectionMatrix();
    backdrop?.update();
    const started = performance.now();
    renderer.render(scene, camera);
    if (requestedAsset?.startsWith("m0")) {
      const boxes: {
        name: string;
        left: number;
        top: number;
        right: number;
        bottom: number;
      }[] = [];
      const rect = host.getBoundingClientRect();
      group.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        const a = object.geometry.getAttribute("position");
        let left = Infinity,
          top = Infinity,
          right = -Infinity,
          bottom = -Infinity;
        for (let i = 0; i < a.count; i++) {
          const p = new THREE.Vector3()
            .fromBufferAttribute(a, i)
            .applyMatrix4(object.matrixWorld)
            .project(camera);
          const x = rect.left + ((p.x + 1) * width) / 2,
            y = rect.top + ((1 - p.y) * height) / 2;
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
        }
        boxes.push({ name: object.name, left, top, right, bottom });
      });
      host.dataset.m0Bounds = JSON.stringify(boxes);
    }
    renders++;
    host.dataset.metrics = JSON.stringify({
      camera: {
        position: camera.position.toArray(),
        target,
        fov: camera.fov,
        groupRotationY: group.rotation.y,
        diagnosticDepth,
        viewOffset: camera.view,
      },
      lighting: {
        candidate,
        ...lighting,
        keyTarget: [0, 2, 0],
        fillPosition: [6, 4, -8],
        shadowMapSize: shadowSize,
        shadowSamples: 24,
      },
      materials: {
        source: composition
          ? "loaded GLB; exact materials in data-blender-metrics"
          : "R2 runtime materials",
        backdrop: backdrop
          ? "opaque original paper field; physical transmission"
          : "transparent CSS background",
        stone: {
          roughness: stone.roughness,
          normalScale: stone.normalScale.toArray(),
        },
        glass: {
          metalness: glass.metalness,
          ior: glass.ior,
          roughness: glass.roughness,
          transmission: glass.transmission,
          opacity: glass.opacity,
          thickness: glass.thickness,
        },
        bronze: { metalness: dark.metalness, roughness: dark.roughness },
        oxide: { color: red.color.getHexString(), roughness: red.roughness },
      },
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      textures: renderer.info.memory.textures,
      geometries: renderer.info.memory.geometries,
      renders,
      cpuSubmissionMs: performance.now() - started,
      dpr: renderer.getPixelRatio(),
    });
  }
  const lost = (event: Event) => {
    event.preventDefault();
    cancelledBlender = true;
    cleanupBlender?.();
    failed();
  };
  renderer.domElement.addEventListener("webglcontextlost", lost);
  const observer = new ResizeObserver(render);
  observer.observe(host);
  render();
  if (!composition) ready();
  const cleanupStudy =
    new URLSearchParams(window.location.search).get("asset") === "a1"
      ? mountAuthoredStudy(studyWing!, [contactA!, contactB!], host, render)
      : () => {};
  let cancelledBlender = false;
  let cleanupBlender: (() => void) | undefined;
  if (requestedAsset === "a2" || composition) {
    host.dataset.blenderStatus = "loading";
    import("./blender-study")
      .then(({ mountBlenderStudy }) => {
        if (!cancelledBlender)
          cleanupBlender = mountBlenderStudy(
            group,
            composition ? [] : [studyWing!, contactA!, contactB!, ...studyPane],
            host,
            render,
            async () => {
              if (requestedAsset === "p1") {
                // Transmission renders opaque objects with no tone mapping into
                // a linear half-float target. Prepare that program variant too,
                // rather than synchronously compiling it on the first visible frame.
                const target = new THREE.WebGLRenderTarget(1, 1, {
                  type: THREE.HalfFloatType,
                });
                const previous = renderer.getRenderTarget();
                const toneMapping = renderer.toneMapping;
                const preparation = (() => {
                  try {
                    renderer.setRenderTarget(target);
                    renderer.toneMapping = THREE.NoToneMapping;
                    return renderer.compileAsync(scene, camera);
                  } finally {
                    // Restore synchronously; resize/disposal may occur while
                    // KHR_parallel_shader_compile is still being polled.
                    renderer.setRenderTarget(previous);
                    renderer.toneMapping = toneMapping;
                    target.dispose();
                  }
                })();
                await preparation;
                if (cancelledBlender) return;
              }
              await renderer.compileAsync(scene, camera);
            },
            requestedAsset as BlenderAsset,
            composition ? ready : undefined,
            composition ? failed : undefined,
          );
      })
      .catch(() => {
        if (!cancelledBlender) {
          host.dataset.blenderStatus = composition
            ? "error-semantic-fallback"
            : "error-baseline-retained";
          if (composition) failed();
        }
      });
  }
  return () => {
    cancelledBlender = true;
    cleanupBlender?.();
    cleanupStudy();
    observer.disconnect();
    renderer.domElement.removeEventListener("webglcontextlost", lost);
    scene.traverse((object) => {
      if (
        object instanceof THREE.Mesh ||
        object instanceof THREE.LineSegments
      ) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        materials.forEach((m) => m.dispose());
      }
    });
    if (fields) Object.values(fields).forEach((texture) => texture.dispose());
    [stone, sandstone, dark, red, glass].forEach((material) =>
      material.dispose(),
    );
    environment.dispose();
    backdrop?.dispose();
    key.shadow.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    host.dataset.disposed = "true";
  };
}
