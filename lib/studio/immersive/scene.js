import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import assets from "./assets.json";
import configuration from "./configuration.json";
import lightmaps from "./lightmaps.json";
import {
  configureLighting,
  configureGlass,
  captureGlazingProbe,
  landscapeSample,
} from "./visuals";

const NO_IBL_DIFFUSE_LINE =
  "iblIrradiance += getIBLIrradiance( geometryNormal );";
const NO_IBL_DIFFUSE = THREE.ShaderChunk.lights_fragment_maps.replace(
  NO_IBL_DIFFUSE_LINE,
  "",
);

// Enhanced specular-occluded & metal-multiscattering-aware lightmap chunk for R1:
// 1. Removes diffuse IBL for dielectrics so baked lightmap carries 100% of indirect diffuse GI (zero double-counting).
// 2. Modulates specular IBL radiance by baked lightmap irradiance (specular occlusion in deep crevices, under table & chairs,
//    and inside bronze portal jambs — eliminating fake unoccluded sky glare in dark shadow pockets!).
const R1_LIGHTMAP_MAPS_CHUNK = THREE.ShaderChunk.lights_fragment_maps
  .replace(
    NO_IBL_DIFFUSE_LINE,
    "/* diffuse IBL stripped: baked lightmap carries indirect diffuse */",
  )
  .replace(
    "radiance += iblRadiance;",
    `#ifdef USE_LIGHTMAP
      float stLmLum = dot(lightMapIrradiance, vec3(0.28, 0.54, 0.18));
      // Dielectrics receive full dark crevice specular occlusion; architectural metals keep softer occlusion so flat bronze fins never band black across soffit shadow lines
      float stMetalOccStrength = mix(uSpecOccStrength, uSpecOccStrength * 0.35, metalnessFactor);
      float stMetalOccFloor = mix(uSpecOccFloor, 0.52, metalnessFactor);
      float stSpecOcc = mix(1.0, clamp(stLmLum / max(uSpecOccRef, 0.05), stMetalOccFloor, 1.0), stMetalOccStrength);
      radiance += iblRadiance * stSpecOcc;
      // Preserve metallic multi-scattering energy weighted by baked crevice light
      iblIrradiance += lightMapIrradiance * (metalnessFactor * 0.55);
    #else
      radiance += iblRadiance;
    #endif`,
  );

// Subtle AgX Medium-High-Contrast architectural film look applied post-tonemapping in display space
// (replicates Blender 5.3's "AgX - Medium High Contrast" look without post-processing passes or bloom!)
const R1_LOOK_PARS = /* glsl */ `
  uniform float uLookContrast;
  uniform float uLookSaturation;
  uniform float uLookShadowLift;
  uniform vec3 uLookWarmth;
`;

const R1_LOOK_APPLY = /* glsl */ `
  #include <colorspace_fragment>
  {
    vec3 c = gl_FragColor.rgb * uLookWarmth;
    // Gentle S-curve contrast around mid-grey 0.42 (AgX Medium High Contrast approximation)
    vec3 centered = (c - 0.42) * uLookContrast + 0.42 + uLookShadowLift;
    c = clamp(centered, 0.0, 1.0);
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(luma), c, uLookSaturation);
    gl_FragColor.rgb = clamp(c, 0.0, 1.0);
  }
`;

const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform sampler2D uSky;
  uniform float uRange;
  uniform float uSkyExp;
  uniform vec3 uSkyWarmth;
  uniform float uLookContrast;
  uniform float uLookSaturation;
  uniform vec3 uLookWarmth;
  varying vec3 vDir;
  const float PI = 3.14159265359;
  void main() {
    vec3 d = normalize(vDir);
    float u = atan(d.z, d.x) / (2.0 * PI) + 0.5;
    float v = asin(clamp(d.y, -1.0, 1.0)) / PI + 0.5;
    vec3 srgb = texture2D(uSky, vec2(u, v)).rgb;
    ${landscapeSample}
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    {
      vec3 c = gl_FragColor.rgb * uLookWarmth;
      c = clamp((c - 0.42) * uLookContrast + 0.42, 0.0, 1.0);
      float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
      gl_FragColor.rgb = clamp(mix(vec3(luma), c, uLookSaturation), 0.0, 1.0);
    }
  }
`;

const FLOOR_REFL_PARS = /* glsl */ `
  uniform sampler2D uFloorRefl;
  uniform float uFloorReflStrength;
  uniform float uFloorReflRoughAtten;
  uniform float uFloorReflClamp;
  uniform float uFloorFresnelBase;
  uniform float uFloorFresnelPow;
  uniform vec3 uFloorReflTint;
  varying vec4 vFloorRefl;
`;

const FLOOR_REFL_APPLY = /* glsl */ `
  {
    vec2 ruv = vFloorRefl.xy / max(vFloorRefl.w, 1e-4) + normal.xz * 0.010;
    vec2 edge = smoothstep(vec2(0.0), vec2(0.04), ruv) * smoothstep(vec2(1.0), vec2(0.96), ruv);
    float lod = clamp(roughnessFactor * 12.0, 0.0, 5.0);
    vec2 tx = exp2(lod) / vec2(textureSize(uFloorRefl, 0)) * 0.7;
    vec3 refl = vec3(0.0);
    for (int i = 0; i < 4; i++) {
      vec2 o = vec2(float(i & 1) * 2.0 - 1.0, float(i >> 1) * 2.0 - 1.0);
      refl += min(textureLod(uFloorRefl, clamp(ruv + o * tx, 0.002, 0.998), lod).rgb, vec3(uFloorReflClamp)) * 0.25;
    }
    float ndv = clamp(dot(nonPerturbedNormal, normalize(vViewPosition)), 0.0, 1.0);
    float fres = uFloorFresnelBase + (1.0 - uFloorFresnelBase) * pow(1.0 - ndv, uFloorFresnelPow);
    float roughAtten = mix(1.0, pow(clamp(1.0 - roughnessFactor, 0.0, 1.0), 1.6), uFloorReflRoughAtten);
    #ifdef USE_LIGHTMAP
      float fOcc = mix(1.0, clamp(dot(lightMapIrradiance, vec3(0.28, 0.54, 0.18)) / max(uSpecOccRef, 0.05), uSpecOccFloor, 1.0), uSpecOccStrength);
    #else
      float fOcc = 1.0;
    #endif
    outgoingLight += refl * uFloorReflTint * uFloorReflStrength * edge.x * edge.y * fres * roughAtten * fOcc;
  }
`;

class StudioScene {
  constructor(canvas, profile, signal, onLost) {
    this.canvas = canvas;
    this.profile = profile;
    this.signal = signal;
    this.onLost = onLost;
    this.cfg = configureLighting(configuration);
    this.lmManifest = lightmaps;
    this.trackedGeos = new Set();
    this.trackedMats = new Set();
    this.trackedTextures = new Set();
    this.trackedExtras = [];
    this.metrics = {};
    this.viewport = null;
    this.contextLost = (event) => {
      event.preventDefault();
      this.onLost();
    };
    this.reflectTarget = null;
    this.mirrorCam = new THREE.PerspectiveCamera();
    this.reflectionUniforms = {
      texture: { value: null },
      matrix: { value: new THREE.Matrix4() },
      strength: { value: 0.44 },
      roughAtten: { value: 0.0 },
      maxClamp: { value: 3.5 },
      fresnelBase: { value: 0.04 },
      fresnelPow: { value: 4.5 },
      tint: { value: new THREE.Vector3(1, 1, 1) },
    };
    this.lookUniforms = {
      uLookContrast: { value: 1.0 },
      uLookSaturation: { value: 1.0 },
      uLookShadowLift: { value: 0.0 },
      uLookWarmth: { value: new THREE.Vector3(1, 1, 1) },
      uSpecOccStrength: { value: 0.0 },
      uSpecOccFloor: { value: 1.0 },
      uSpecOccRef: { value: 1.0 },
    };
  }

  async load() {
    const signal = this.signal;
    signal.throwIfAborted();
    const initializeStarted = performance.now();
    const isMobile = this.profile === "mobile";
    const gl = this.canvas.getContext("webgl2", {
      antialias: !isMobile,
      powerPreference: "high-performance",
      alpha: false,
    });
    if (!gl) throw new Error("WebGL2 unavailable");
    this.canvas.addEventListener("webglcontextlost", this.contextLost);
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      context: gl,
      antialias: !isMobile,
    });
    this.metrics.rendererInitMs = performance.now() - initializeStarted;
    const debug = gl.getExtension("WEBGL_debug_renderer_info");
    this.metrics.gpu = debug
      ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
      : null;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = this.cfg.renderer.toneMappingExposure;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.info.autoReset = false;

    // Bind look & specular occlusion uniforms
    const rCfg = this.cfg.renderer;
    this.lookUniforms.uLookContrast.value = rCfg.lookContrast ?? 1.0;
    this.lookUniforms.uLookSaturation.value = rCfg.lookSaturation ?? 1.0;
    this.lookUniforms.uLookShadowLift.value = rCfg.lookShadowLift ?? 0.0;
    this.lookUniforms.uLookWarmth.value.set(...(rCfg.lookWarmth || [1, 1, 1]));
    const so = rCfg.specularOcclusion || {};
    this.lookUniforms.uSpecOccStrength.value = so.enabled
      ? (so.strength ?? 0.7)
      : 0.0;
    this.lookUniforms.uSpecOccFloor.value = so.minFloor ?? 0.25;
    this.lookUniforms.uSpecOccRef.value = so.irradianceRef ?? 1.0;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x13110e);

    // Optional delicate exterior atmospheric depth fog (never affects interior since far threshold is calibrated or applied only to exterior materials!)
    this.camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.15,
      1200,
    );
    this.camera.layers.enable(1);
    this.camera.layers.enable(2);

    this.resize();
    // Golden-Hour Sun DirectionalLight
    const sCfg = this.cfg.sun;
    const sunDir = new THREE.Vector3(...sCfg.directionThree).normalize();
    this.sun = new THREE.DirectionalLight(
      new THREE.Color().setRGB(...sCfg.color),
      sCfg.intensity,
    );
    this.sun.position
      .copy(sunDir)
      .multiplyScalar(42.0)
      .add(new THREE.Vector3(0, 1.5, -5.0));
    this.sun.target.position.set(0.0, 1.2, -5.0);
    this.sun.castShadow = true;
    this.sun.shadow.camera.layers.enable(2);
    const shadowRes = isMobile ? 1024 : 2048;
    this.sun.shadow.mapSize.set(shadowRes, shadowRes);
    this.sun.shadow.bias = sCfg.shadowBias ?? -0.00028;
    this.sun.shadow.normalBias = sCfg.shadowNormalBias ?? 0.028;
    this.sun.shadow.radius = isMobile
      ? (sCfg.shadowRadiusMobile ?? 1.8)
      : (sCfg.shadowRadiusDesktop ?? 2.6);
    Object.assign(this.sun.shadow.camera, {
      left: -12.5,
      right: 12.5,
      top: 10.5,
      bottom: -9.5,
      near: 10.0,
      far: 85.0,
    });
    this.scene.add(this.sun, this.sun.target);
    this.trackedExtras.push({ dispose: () => this.sun?.shadow?.dispose() });

    // Optional lightweight non-shadow architectural accent lights (for Pass D / R1 Consultation & Table warmth)
    this.accentLights = [];
    if (this.cfg.architecturalAccents?.enabled) {
      for (const al of this.cfg.architecturalAccents.lights || []) {
        let light;
        if (al.type === "point") {
          light = new THREE.PointLight(
            new THREE.Color().setRGB(...al.color),
            al.intensity,
            al.distance ?? 6.0,
            al.decay ?? 2.0,
          );
          light.position.set(...al.positionThree);
        } else if (al.type === "spot") {
          light = new THREE.SpotLight(
            new THREE.Color().setRGB(...al.color),
            al.intensity,
            al.distance ?? 8.0,
            THREE.MathUtils.degToRad(al.angleDeg ?? 35),
            al.penumbra ?? 0.75,
            al.decay ?? 2.0,
          );
          light.position.set(...al.positionThree);
          light.target.position.set(...al.targetThree);
          this.scene.add(light.target);
        }
        if (light) {
          light.castShadow = false; // Zero shadow-map overhead!
          this.scene.add(light);
          this.accentLights.push(light);
        }
      }
    }

    // Planar Floor Reflection Target (Desktop only)
    if (!isMobile) this.setupPlanarReflection();

    const maxAniso = Math.min(
      isMobile ? 4 : 8,
      this.renderer.capabilities.getMaxAnisotropy(),
    );
    const textureUrls = assets[this.profile];
    const request = async (url, priority = "auto") => {
      const response = await fetch(url, { signal, priority });
      if (!response.ok)
        throw new Error(`Studio resource ${response.status}: ${url}`);
      return response;
    };
    const loadTex = async (
      name,
      { srgb = false, repeat = true, flipY = true, aniso = maxAniso },
    ) => {
      const url = URL.createObjectURL(
        await (await request(textureUrls[name])).blob(),
      );
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        signal.throwIfAborted();
        const texture = new THREE.Texture(image);
        texture.flipY = flipY;
        texture.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
        texture.wrapS = texture.wrapT = repeat
          ? THREE.RepeatWrapping
          : THREE.ClampToEdgeWrapping;
        texture.anisotropy = aniso;
        texture.needsUpdate = true;
        this.trackedTextures.add(texture);
        return [name, texture];
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    const probe = async () => {
      const started = performance.now();
      const blob = await (await request(assets.probe, "high")).blob();
      const fetched = performance.now();
      const url = URL.createObjectURL(blob);
      let hdr;
      try {
        hdr = await new HDRLoader().loadAsync(url);
        signal.throwIfAborted();
        const decoded = performance.now();
        const generator = new THREE.PMREMGenerator(this.renderer);
        try {
          const target = generator.fromEquirectangular(hdr);
          this.scene.environment = target.texture;
          this.trackedExtras.push(target);
          this.metrics.environmentFetchMs = fetched - started;
          this.metrics.environmentDecodeMs = decoded - fetched;
          this.metrics.environmentFilterSubmitMs = performance.now() - decoded;
        } finally {
          generator.dispose();
        }
      } finally {
        hdr?.dispose();
        URL.revokeObjectURL(url);
      }
    };
    const model = async () => {
      const start = performance.now();
      const bytes = await (await request(assets.geometry, "high")).arrayBuffer();
      signal.throwIfAborted();
      const t = performance.now();
      const draco = new DRACOLoader();
      draco
        .setDecoderPath(assets.decoder)
        .setDecoderConfig({ type: "wasm" })
        .setWorkerLimit(2);
      try {
        const gltf = await new GLTFLoader()
          .setDRACOLoader(draco)
          .parseAsync(bytes, "");
        gltf.scene.traverse((mesh) => {
          if (!mesh.isMesh) return;
          if (signal.aborted) {
            mesh.geometry.dispose();
            for (const material of [].concat(mesh.material)) material.dispose();
          } else {
            this.trackedGeos.add(mesh.geometry);
            for (const material of [].concat(mesh.material))
              this.trackedMats.add(material);
          }
        });
        signal.throwIfAborted();
        this.metrics.geometryFetchMs = t - start;
        this.metrics.decodeMs = performance.now() - t;
        return gltf;
      } finally {
        draco.dispose();
      }
    };
    const assetsStarted = performance.now();
    // Warm the immutable decoder files while the GLB is in flight. Three's
    // loader still owns decoder initialization and handles failed requests.
    void Promise.allSettled(
      ["draco_wasm_wrapper.js", "draco_decoder.wasm"].map(async (file) => {
        const response = await request(assets.decoder + file, "high");
        await response.arrayBuffer();
      }),
    );
    const environment = probe();
    const [gltf, instances, loaded] = await Promise.all([
      model(),
      request(assets.instances).then((response) => response.json()),
      Promise.all([
        loadTex("lm_arch", {
          srgb: true,
          repeat: false,
          flipY: false,
          aniso: 4,
        }),
        loadTex("lm_hero", {
          srgb: true,
          repeat: false,
          flipY: false,
          aniso: 4,
        }),
        loadTex("lm_ext_arch", {
          srgb: true,
          repeat: false,
          flipY: false,
          aniso: 4,
        }),
        loadTex("sky_studio", {
          srgb: false,
          repeat: false,
          flipY: true,
          aniso: 1,
        }),
        loadTex("alabaster_emissive", {
          srgb: true,
          repeat: false,
          flipY: false,
          aniso: 4,
        }),
        loadTex("atlas_evidence", {
          srgb: true,
          repeat: false,
          flipY: false,
          aniso: maxAniso,
        }),
        loadTex("atlas_table", {
          srgb: true,
          repeat: false,
          flipY: false,
          aniso: maxAniso,
        }),
        loadTex("limestone_col", { srgb: true }),
        loadTex("limestone_norm", {}),
        loadTex("limestone_rough", {}),
        loadTex("floor_col", { srgb: true }),
        loadTex("floor_norm", {}),
        loadTex("floor_rough", {}),
        loadTex("basalt_col", { srgb: true }),
        loadTex("basalt_norm", {}),
        loadTex("basalt_rough", {}),
        loadTex("walnut_col", { srgb: true }),
        loadTex("walnut_norm", {}),
        loadTex("walnut_rough", {}),
        loadTex("bronze_norm", {}),
        loadTex("bronze_rough", {}),
        loadTex("plaster_col", { srgb: true }),
        loadTex("plaster_norm", {}),
        loadTex("jute_col", { srgb: true }),
        loadTex("jute_norm", {}),
        loadTex("jute_rough", {}),
        loadTex("boucle_col", { srgb: true }),
        loadTex("boucle_norm", {}),
        loadTex("boucle_rough", {}),
        loadTex("bookcloth_norm", {}),
        loadTex("stone_rough_col", { srgb: true }),
        loadTex("stone_rough_norm", {}),
        loadTex("stone_rough_rough", {}),
        loadTex("oxide_col", { srgb: true }),
        loadTex("oxide_norm", {}),
        loadTex("oxide_rough", {}),
        loadTex("pebble_col", { srgb: true }),
        loadTex("pebble_norm", {}),
        loadTex("pebble_rough", {}),
        loadTex("bark_col", { srgb: true }),
        loadTex("bark_norm", {}),
        loadTex("bark_rough", {}),
        loadTex("boulder_col", { srgb: true, repeat: false, flipY: false }),
        loadTex("boulder_norm", { repeat: false, flipY: false }),
        loadTex("leaf", { srgb: true, repeat: false, flipY: false }),
        loadTex("grass", { srgb: true, repeat: false, flipY: false }),
        loadTex("shrub", { srgb: true, repeat: false, flipY: false }),
      ]),
      environment,
    ]);
    signal.throwIfAborted();
    this.metrics.assetGateMs = performance.now() - assetsStarted;
    const assembleStarted = performance.now();
    this.instancesSpec = instances;
    const T = Object.fromEntries(loaded);
    for (const key of ["lm_arch", "lm_hero", "lm_ext_arch"]) T[key].channel = 1;
    // Sky dome
    const skyGeo = new THREE.SphereGeometry(850, 48, 24);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: {
        uSky: { value: T.sky_studio },
        uRange: { value: 4.0 },
        uSkyExp: { value: this.cfg.environment.skyExposureScale ?? 1.0 },
        uSkyWarmth: {
          value: new THREE.Vector3(
            ...(this.cfg.environment.skyWarmth || [1, 1, 1]),
          ),
        },
        uLookContrast: this.lookUniforms.uLookContrast,
        uLookSaturation: this.lookUniforms.uLookSaturation,
        uLookWarmth: this.lookUniforms.uLookWarmth,
      },
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
    });
    this.skyMesh = new THREE.Mesh(skyGeo, skyMat);
    this.skyMesh.frustumCulled = false;
    this.skyMesh.renderOrder = -1;
    this.trackedGeos.add(skyGeo);
    this.trackedMats.add(skyMat);
    this.scene.add(this.skyMesh);

    const mats = this.buildMaterialLibrary(T);
    const treeProtos = {};
    const glassMeshes = [];

    gltf.scene.traverse((obj) => {
      if (!obj.isMesh) return;
      this.trackedGeos.add(obj.geometry);
      const name = obj.name || "";

      if (name.includes("RT_TreeProto_")) {
        const variant = name.includes("Golden")
          ? "golden"
          : name.includes("Russet")
            ? "russet"
            : "olive";
        if (!treeProtos[variant]) treeProtos[variant] = [];
        const srcMatName = Array.isArray(obj.material)
          ? obj.material[0]?.name
          : obj.material?.name;
        treeProtos[variant].push({
          geometry: obj.geometry,
          matName: srcMatName || "",
        });
        obj.visible = false;
        return;
      }

      const lmKey = name.startsWith("RT_Arch_")
        ? "arch"
        : name.startsWith("RT_Hero_")
          ? "hero"
          : name.startsWith("RT_ExtArch_")
            ? "ext_arch"
            : null;

      if (name.includes("RT_Ext_Terrain_Ridges")) {
        obj.castShadow = false;
        obj.receiveShadow = false;
        obj.visible = false;
        return;
      }

      const hasVCol = Boolean(obj.geometry.getAttribute("color"));
      const assignSingle = (origMat) =>
        mats.resolve(origMat?.name || "", lmKey, hasVCol);
      obj.material = Array.isArray(obj.material)
        ? obj.material.map(assignSingle)
        : assignSingle(obj.material);

      const firstMatName = Array.isArray(obj.material)
        ? obj.material[0]?.name
        : obj.material?.name;
      if (
        [].concat(obj.material).some((mat) => mat.name === "ST_Glass_Panoramic")
      ) {
        glassMeshes.push(obj);
        obj.castShadow = false;
        obj.receiveShadow = false;
        obj.renderOrder = 4;
      } else if (firstMatName === "ST_Floor_Interior") {
        obj.castShadow = false;
        obj.receiveShadow = true;
        obj.layers.set(1);
      } else if (
        firstMatName?.startsWith("ST_Glow_") ||
        firstMatName === "ST_Alabaster_Lamp"
      ) {
        obj.castShadow = false;
        obj.receiveShadow = false;
      } else if (
        name.includes("RT_Ext_Arrival_Bough") ||
        name.includes("RT_Ext_Foliage_") ||
        name.includes("RT_Ext_Boulder")
      ) {
        obj.castShadow =
          !isMobile ||
          name.includes("Arrival_Bough") ||
          name.includes("Boulder");
        obj.receiveShadow = true;
      } else {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });

    this.scene.add(gltf.scene);
    this.buildInstancedWoodland(treeProtos, mats, isMobile);
    this.scene.updateMatrixWorld(true);
    this.metrics.assembleMs = performance.now() - assembleStarted;
    captureGlazingProbe(this, glassMeshes, isMobile);
    // The static sun uses its explicit caster layers in both views. The
    // glazing probe hides non-casting glass and adds the non-casting floor
    // to its color pass, so its sun shadow map is already valid for the portal.
    if ((this.sun.shadow.camera.layers.mask & ~1) === 0) {
      this.renderer.shadowMap.needsUpdate = true;
    }
  }

  resize() {
    const width = this.canvas.clientWidth || window.innerWidth;
    const height = this.canvas.clientHeight || window.innerHeight;
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      this.profile === "mobile" ? 1.5 : 2,
    );
    if (width === this.viewport?.width &&
        height === this.viewport.height &&
        ratio === this.viewport.ratio) return false;
    if (ratio !== this.viewport?.ratio) this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    this.viewport = { width, height, ratio };
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    const target = this.reflectTarget;
    if (target)
      target.setSize(
        Math.max(2, Math.floor(width * 0.45)),
        Math.max(2, Math.floor(height * 0.45)),
      );
    return true;
  }

  draw(pose) {
    if (this.signal.aborted || document.hidden) return;
    const camera = this.camera;
    camera.position.fromArray(pose.position);
    camera.lookAt(...pose.target);
    camera.fov = camera.aspect < 1 ? pose.portraitFov : pose.landscapeFov;
    camera.near = pose.near;
    camera.far = pose.far;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    this.renderer.toneMappingExposure = THREE.MathUtils.lerp(
      0.94,
      1.06,
      1 - THREE.MathUtils.smoothstep(camera.position.z, -1.6, 3),
    );
    this.renderer.info.reset();
    const firstDraw = this.metrics.firstDrawSubmitMs === undefined;
    const begin = firstDraw ? performance.now() : 0;
    this.renderPlanarReflection();
    const reflectionSubmitted = firstDraw ? performance.now() : 0;
    this.renderer.render(this.scene, camera);
    if (firstDraw) {
      this.metrics.firstReflectionSubmitMs = reflectionSubmitted - begin;
      this.metrics.firstMainSubmitMs = performance.now() - reflectionSubmitted;
      this.metrics.firstDrawSubmitMs = performance.now() - begin;
      this.metrics.initialDrawCalls = this.renderer.info.render.calls;
      this.metrics.initialTriangles = this.renderer.info.render.triangles;
    }
  }

  project(position) {
    const v = new THREE.Vector3(...position).project(this.camera);
    return {
      x: (v.x + 1) / 2,
      y: (1 - v.y) / 2,
      visible: v.z > -1 && v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1,
    };
  }

  setupPlanarReflection() {
    if (this.reflectTarget) {
      this.reflectTarget.dispose();
      this.reflectTarget = null;
    }
    const scale = 0.45;
    const rw = Math.max(2, Math.floor(window.innerWidth * scale));
    const rh = Math.max(2, Math.floor(window.innerHeight * scale));
    this.reflectTarget = new THREE.WebGLRenderTarget(rw, rh, {
      type: THREE.HalfFloatType,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      samples: 0,
    });
    this.trackedExtras.push(this.reflectTarget);
    const pr = this.cfg.planarReflection;
    this.reflectionUniforms.texture.value = this.reflectTarget.texture;
    this.reflectionUniforms.strength.value = pr.desktopStrength;
    this.reflectionUniforms.roughAtten.value = pr.roughnessAttenuation ?? 0.0;
    this.reflectionUniforms.maxClamp.value = pr.maxLuminanceClamp ?? 3.5;
    this.reflectionUniforms.fresnelBase.value = pr.fresnelBase ?? 0.04;
    this.reflectionUniforms.fresnelPow.value = pr.fresnelPower ?? 4.5;
    this.reflectionUniforms.tint.value.set(...(pr.tint || [1, 1, 1]));
  }

  renderPlanarReflection() {
    if (!this.reflectTarget || this.reflectionUniforms.strength.value <= 0.001)
      return;
    if (this.camera.position.y <= 0.02) return;

    const mirror = this.mirrorCam;
    const rot = new THREE.Matrix4().extractRotation(this.camera.matrixWorld);
    const look = new THREE.Vector3(0, 0, -1)
      .applyMatrix4(rot)
      .add(this.camera.position);
    mirror.position.set(
      this.camera.position.x,
      -this.camera.position.y,
      this.camera.position.z,
    );
    look.y = -look.y;
    mirror.up.set(0, 1, 0).applyMatrix4(rot);
    mirror.up.y = -mirror.up.y;
    mirror.lookAt(look);
    mirror.near = this.camera.near;
    mirror.far = this.camera.far;
    mirror.updateMatrixWorld();
    mirror.projectionMatrix.copy(this.camera.projectionMatrix);

    const bias = new THREE.Matrix4().set(
      0.5,
      0,
      0,
      0.5,
      0,
      0.5,
      0,
      0.5,
      0,
      0,
      0.5,
      0.5,
      0,
      0,
      0,
      1,
    );
    this.reflectionUniforms.matrix.value
      .copy(bias)
      .multiply(mirror.projectionMatrix)
      .multiply(mirror.matrixWorldInverse);

    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    plane.applyMatrix4(mirror.matrixWorldInverse);
    const clip = new THREE.Vector4(
      plane.normal.x,
      plane.normal.y,
      plane.normal.z,
      plane.constant,
    );
    const pm = mirror.projectionMatrix.elements;
    const q = new THREE.Vector4(
      (Math.sign(clip.x) + pm[8]) / pm[0],
      (Math.sign(clip.y) + pm[9]) / pm[5],
      -1,
      (1 + pm[10]) / pm[14],
    );
    clip.multiplyScalar(2 / clip.dot(q));
    pm[2] = clip.x;
    pm[6] = clip.y;
    pm[10] = clip.z + 1;
    pm[14] = clip.w;

    this.renderer.setRenderTarget(this.reflectTarget);
    this.renderer.clear();
    this.renderer.render(this.scene, mirror);
    this.renderer.setRenderTarget(null);
  }

  buildMaterialLibrary(T) {
    const cache = new Map();
    const lmScales = this.cfg.lightmaps || {
      archScale: 1,
      heroScale: 1,
      extArchScale: 1,
    };
    const envMul = this.cfg.environment.envIntensityGlobal ?? 1.0;
    const useSpecOcc = Boolean(this.cfg.renderer.specularOcclusion?.enabled);
    const useLook =
      Math.abs((this.cfg.renderer.lookContrast ?? 1.0) - 1.0) > 1e-4 ||
      Math.abs((this.cfg.renderer.lookSaturation ?? 1.0) - 1.0) > 1e-4 ||
      Math.abs(this.cfg.renderer.lookShadowLift ?? 0.0) > 1e-4;

    const lmSpecs = {
      arch: {
        tex: T.lm_arch,
        range:
          this.lmManifest.lightmaps.arch.range * (lmScales.archScale ?? 1.0),
      },
      hero: {
        tex: T.lm_hero,
        range:
          this.lmManifest.lightmaps.hero.range * (lmScales.heroScale ?? 1.0),
      },
      ext_arch: {
        tex: T.lm_ext_arch,
        range:
          this.lmManifest.lightmaps.ext_arch.range *
          (lmScales.extArchScale ?? 1.0),
      },
    };

    const patchMaterial = (
      mat,
      { hasLm, stripDiffuseIbl, includePlanarReflect },
    ) => {
      if (!hasLm && !stripDiffuseIbl && !useLook && !includePlanarReflect)
        return mat;
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uLookContrast = this.lookUniforms.uLookContrast;
        shader.uniforms.uLookSaturation = this.lookUniforms.uLookSaturation;
        shader.uniforms.uLookShadowLift = this.lookUniforms.uLookShadowLift;
        shader.uniforms.uLookWarmth = this.lookUniforms.uLookWarmth;
        shader.uniforms.uSpecOccStrength = this.lookUniforms.uSpecOccStrength;
        shader.uniforms.uSpecOccFloor = this.lookUniforms.uSpecOccFloor;
        shader.uniforms.uSpecOccRef = this.lookUniforms.uSpecOccRef;

        if (hasLm || stripDiffuseIbl) {
          shader.fragmentShader = shader.fragmentShader
            .replace(
              "#include <common>",
              "#include <common>\nuniform float uSpecOccStrength;\nuniform float uSpecOccFloor;\nuniform float uSpecOccRef;\n" +
                (useLook ? R1_LOOK_PARS : ""),
            )
            .replace(
              "#include <lights_fragment_maps>",
              hasLm && useSpecOcc ? R1_LIGHTMAP_MAPS_CHUNK : NO_IBL_DIFFUSE,
            );
        } else if (useLook) {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <common>",
            "#include <common>\n" + R1_LOOK_PARS,
          );
        }

        if (includePlanarReflect) {
          shader.uniforms.uFloorRefl = this.reflectionUniforms.texture;
          shader.uniforms.uFloorReflMatrix = this.reflectionUniforms.matrix;
          shader.uniforms.uFloorReflStrength = this.reflectionUniforms.strength;
          shader.uniforms.uFloorReflRoughAtten =
            this.reflectionUniforms.roughAtten;
          shader.uniforms.uFloorReflClamp = this.reflectionUniforms.maxClamp;
          shader.uniforms.uFloorFresnelBase =
            this.reflectionUniforms.fresnelBase;
          shader.uniforms.uFloorFresnelPow = this.reflectionUniforms.fresnelPow;
          shader.uniforms.uFloorReflTint = this.reflectionUniforms.tint;
          shader.vertexShader = shader.vertexShader
            .replace(
              "#include <common>",
              "#include <common>\nuniform mat4 uFloorReflMatrix;\nvarying vec4 vFloorRefl;",
            )
            .replace(
              "#include <project_vertex>",
              "#include <project_vertex>\nvFloorRefl = uFloorReflMatrix * modelMatrix * vec4(transformed, 1.0);",
            );
          shader.fragmentShader = shader.fragmentShader
            .replace(
              "#include <common>",
              "#include <common>\n" + FLOOR_REFL_PARS,
            )
            .replace(
              "#include <opaque_fragment>",
              FLOOR_REFL_APPLY + "\n#include <opaque_fragment>",
            );
        }

        if (useLook) {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <colorspace_fragment>",
            R1_LOOK_APPLY,
          );
        }
      };
      mat.customProgramCacheKey = () =>
        `st-${hasLm ? "lm" : "nolm"}-${stripDiffuseIbl ? "noibld" : "ibld"}-${useSpecOcc ? "so" : "noso"}-${includePlanarReflect ? "refl" : "norefl"}-${useLook ? "look" : "base"}`;
      return mat;
    };

    const BASE_DEFS = {
      ST_Limestone_Wall: {
        color: [1.0, 0.94, 0.86],
        map: T.limestone_col,
        normalMap: T.limestone_norm,
        normalScale: 0.45,
        roughnessMap: T.limestone_rough,
        roughness: 0.96,
        env: 0.28,
        allowVCol: true,
      },
      ST_Limestone_Exterior: {
        color: [1.04, 0.96, 0.87],
        map: T.limestone_col,
        normalMap: T.limestone_norm,
        normalScale: 0.55,
        roughnessMap: T.limestone_rough,
        roughness: 0.98,
        env: 0.25,
        allowVCol: true,
      },
      ST_Limestone_Sample_Honed: {
        color: [1.04, 0.98, 0.9],
        map: T.limestone_col,
        normalMap: T.limestone_norm,
        normalScale: 0.35,
        roughnessMap: T.limestone_rough,
        roughness: 0.72,
        env: 0.4,
        allowVCol: true,
      },
      ST_Limestone_Sample_Rough: {
        color: [1.08, 1.04, 0.96],
        map: T.stone_rough_col,
        normalMap: T.stone_rough_norm,
        normalScale: 0.75,
        roughnessMap: T.stone_rough_rough,
        roughness: 0.95,
        env: 0.2,
      },
      ST_Plaster_Ceiling: {
        color: [1.0, 1.0, 1.0],
        map: T.plaster_col,
        normalMap: T.plaster_norm,
        normalScale: 0.22,
        roughness: 0.78,
        env: 0.2,
      },
      ST_Floor_Interior: {
        color: [0.48, 0.45, 0.41],
        map: T.floor_col,
        normalMap: T.floor_norm,
        normalScale: 0.14,
        roughnessMap: T.floor_rough,
        roughness: 0.46,
        env: 0.48,
        allowVCol: true,
        planarReflect: true,
      },
      ST_Floor_Exterior: {
        color: [0.58, 0.55, 0.51],
        map: T.floor_col,
        normalMap: T.floor_norm,
        normalScale: 0.3,
        roughnessMap: T.floor_rough,
        roughness: 0.8,
        env: 0.25,
        allowVCol: true,
      },
      ST_Grout_Dark: {
        color: [0.02, 0.018, 0.016],
        roughness: 0.92,
        env: 0.08,
      },
      ST_Basalt_Monolith: {
        color: [0.84, 0.82, 0.79],
        map: T.basalt_col,
        normalMap: T.basalt_norm,
        normalScale: 0.38,
        roughnessMap: T.basalt_rough,
        roughness: 0.82,
        env: 0.82,
      },
      ST_Basalt_Sample: {
        color: [0.84, 0.82, 0.8],
        map: T.basalt_col,
        normalMap: T.basalt_norm,
        normalScale: 0.46,
        roughnessMap: T.basalt_rough,
        roughness: 0.88,
        env: 0.68,
      },
      ST_Bronze_Portal: {
        color: [0.34, 0.225, 0.118],
        normalMap: T.bronze_norm,
        normalScale: 0.13,
        roughnessMap: T.bronze_rough,
        roughness: 0.34,
        metalness: 0.94,
        env: 1.25,
      },
      ST_Bronze_Arch: {
        color: [0.29, 0.19, 0.1],
        normalMap: T.bronze_norm,
        normalScale: 0.12,
        roughnessMap: T.bronze_rough,
        roughness: 0.36,
        metalness: 0.93,
        env: 1.18,
      },
      ST_Bronze_Table: {
        color: [0.4, 0.27, 0.14],
        normalMap: T.bronze_norm,
        normalScale: 0.1,
        roughnessMap: T.bronze_rough,
        roughness: 0.3,
        metalness: 0.96,
        env: 1.38,
      },
      ST_Bronze_Bowl: {
        color: [0.32, 0.21, 0.11],
        normalMap: T.bronze_norm,
        normalScale: 0.12,
        roughnessMap: T.bronze_rough,
        roughness: 0.34,
        metalness: 0.95,
        env: 1.28,
      },
      ST_Bronze_Dark: {
        color: [0.09, 0.07, 0.05],
        normalMap: T.bronze_norm,
        normalScale: 0.1,
        roughnessMap: T.bronze_rough,
        roughness: 0.48,
        metalness: 0.86,
        env: 0.9,
      },
      ST_Brass_Satin: {
        color: [0.78, 0.58, 0.27],
        normalMap: T.bronze_norm,
        normalScale: 0.08,
        roughnessMap: T.bronze_rough,
        roughness: 0.28,
        metalness: 0.97,
        env: 1.45,
      },
      ST_Walnut_Credenza: {
        color: [1.06, 0.98, 0.9],
        map: T.walnut_col,
        normalMap: T.walnut_norm,
        normalScale: 0.34,
        roughnessMap: T.walnut_rough,
        roughness: 0.58,
        env: 0.72,
        allowVCol: true,
      },
      ST_Walnut_Chair: {
        color: [1.0, 0.92, 0.84],
        map: T.walnut_col,
        normalMap: T.walnut_norm,
        normalScale: 0.34,
        roughnessMap: T.walnut_rough,
        roughness: 0.54,
        env: 0.78,
        allowVCol: true,
      },
      ST_Walnut_Sample: {
        color: [1.12, 1.02, 0.92],
        map: T.walnut_col,
        normalMap: T.walnut_norm,
        normalScale: 0.35,
        roughnessMap: T.walnut_rough,
        roughness: 0.56,
        env: 0.72,
      },
      ST_Jute_Rug: {
        color: [1.06, 0.94, 0.78],
        map: T.jute_col,
        normalMap: T.jute_norm,
        normalScale: 0.95,
        roughnessMap: T.jute_rough,
        roughness: 0.96,
        env: 0.12,
      },
      ST_Jute_Border: {
        color: [0.8, 0.7, 0.56],
        map: T.jute_col,
        normalMap: T.jute_norm,
        normalScale: 0.65,
        roughness: 0.94,
        env: 0.1,
      },
      ST_Boucle_Ivory: {
        color: [1.08, 1.04, 0.98],
        map: T.boucle_col,
        normalMap: T.boucle_norm,
        normalScale: 0.85,
        roughnessMap: T.boucle_rough,
        roughness: 0.95,
        env: 0.16,
      },
      RT_Atlas_Evidence_Wall: {
        color: [1.0, 1.0, 1.0],
        map: T.atlas_evidence,
        roughness: 0.88,
        env: 0.18,
      },
      RT_Atlas_Table_Drawings: {
        color: [1.0, 1.0, 1.0],
        map: T.atlas_table,
        roughness: 0.88,
        env: 0.16,
      },
      ST_Model_Basswood: {
        color: [1.14, 1.06, 0.93],
        map: T.limestone_col,
        normalMap: T.limestone_norm,
        normalScale: 0.22,
        roughness: 0.74,
        env: 0.25,
      },
      ST_Model_Plinth: {
        color: [1.02, 0.95, 0.85],
        map: T.limestone_col,
        normalMap: T.limestone_norm,
        normalScale: 0.25,
        roughness: 0.7,
        env: 0.28,
      },
      ST_Model_Glass: {
        color: [0.1, 0.11, 0.12],
        roughness: 0.12,
        metalness: 0.25,
        env: 1.2,
      },
      ST_Model_Tree_Foliage: {
        color: [0.44, 0.33, 0.14],
        roughness: 0.86,
        env: 0.12,
      },
      ST_Book_Charcoal: {
        color: [0.055, 0.052, 0.048],
        normalMap: T.bookcloth_norm,
        normalScale: 0.35,
        roughness: 0.88,
        env: 0.15,
      },
      ST_Book_Taupe: {
        color: [0.22, 0.17, 0.125],
        normalMap: T.bookcloth_norm,
        normalScale: 0.35,
        roughness: 0.86,
        env: 0.15,
      },
      ST_Book_Ivory: {
        color: [0.6, 0.54, 0.46],
        normalMap: T.bookcloth_norm,
        normalScale: 0.35,
        roughness: 0.86,
        env: 0.15,
      },
      ST_Book_Bronze: {
        color: [0.18, 0.12, 0.072],
        normalMap: T.bookcloth_norm,
        normalScale: 0.35,
        roughness: 0.8,
        env: 0.2,
      },
      ST_Paper_Cream: { color: [0.84, 0.79, 0.7], roughness: 0.88, env: 0.14 },
      ST_Pencil_Wood: {
        color: [0.13, 0.088, 0.055],
        roughness: 0.55,
        env: 0.35,
      },
      ST_Pencil_TipWood: {
        color: [0.68, 0.54, 0.38],
        roughness: 0.72,
        env: 0.2,
      },
      ST_Graphite: {
        color: [0.06, 0.06, 0.065],
        roughness: 0.32,
        metalness: 0.45,
        env: 0.75,
      },
      ST_Black_Anodized: {
        color: [0.03, 0.03, 0.03],
        roughness: 0.36,
        metalness: 0.82,
        env: 0.9,
      },
      ST_Oxide_Sample: {
        color: [1.0, 1.0, 1.0],
        map: T.oxide_col,
        normalMap: T.oxide_norm,
        normalScale: 0.45,
        roughnessMap: T.oxide_rough,
        roughness: 0.9,
        env: 0.22,
      },
      ST_Pebble_Gravel: {
        color: [1.02, 0.98, 0.92],
        map: T.pebble_col,
        normalMap: T.pebble_norm,
        normalScale: 0.85,
        roughnessMap: T.pebble_rough,
        roughness: 0.92,
        env: 0.18,
      },
      ST_Tree_Bark: {
        color: [0.58, 0.5, 0.42],
        map: T.bark_col,
        normalMap: T.bark_norm,
        normalScale: 0.65,
        roughnessMap: T.bark_rough,
        roughness: 0.94,
        env: 0.12,
      },
      ST_Boulder: {
        color: [1.14, 1.09, 1.03],
        map: T.boulder_col,
        normalMap: T.boulder_norm,
        normalScale: 0.65,
        roughness: 0.88,
        env: 0.2,
      },
      ST_Leaf_Golden: {
        color: [0.76, 0.58, 0.25],
        map: T.leaf,
        roughness: 0.68,
        alphaTest: 0.38,
        doubleSide: true,
        env: 0.22,
      },
      ST_Leaf_Olive: {
        color: [0.34, 0.44, 0.21],
        map: T.leaf,
        roughness: 0.68,
        alphaTest: 0.38,
        doubleSide: true,
        env: 0.2,
      },
      ST_Leaf_Russet: {
        color: [0.64, 0.4, 0.18],
        map: T.leaf,
        roughness: 0.68,
        alphaTest: 0.38,
        doubleSide: true,
        env: 0.2,
      },
      ST_Leaf_Vase: {
        color: [0.68, 0.74, 0.46],
        map: T.leaf,
        roughness: 0.58,
        alphaTest: 0.38,
        doubleSide: true,
        env: 0.28,
      },
      ST_Shrub: {
        color: [0.88, 0.84, 0.6],
        map: T.shrub,
        roughness: 0.68,
        alphaTest: 0.38,
        doubleSide: true,
        env: 0.25,
      },
      ST_Grass_Dry: {
        color: [0.96, 0.87, 0.64],
        map: T.grass,
        roughness: 0.72,
        alphaTest: 0.35,
        doubleSide: true,
        env: 0.22,
      },
      ST_Glow_ToeKick: {
        color: [1.0, 0.76, 0.42],
        emissive: [1.0, 0.68, 0.3],
        emissiveIntensity: 3.4,
        roughness: 0.4,
      },
      ST_Glow_Portal_Slot: {
        color: [1.0, 0.86, 0.62],
        emissive: [1.0, 0.8, 0.48],
        emissiveIntensity: 4.2,
        roughness: 0.3,
      },
      ST_Glow_Spot_Lens: {
        color: [1.0, 0.9, 0.72],
        emissive: [1.0, 0.88, 0.66],
        emissiveIntensity: 3.6,
        roughness: 0.3,
      },
    };

    const overrides = this.cfg.materials || {};
    return {
      resolve: (name, lmKey, hasVCol) => {
        const cacheKey = `${name}|${lmKey || "none"}|${hasVCol ? 1 : 0}`;
        if (cache.has(cacheKey)) return cache.get(cacheKey);

        const ov = overrides[name] || {};
        let mat;
        if (name === "ST_Glass_Panoramic") {
          mat = new THREE.MeshPhysicalMaterial({
            name,
            color: new THREE.Color().setRGB(...(ov.color || [0.86, 0.9, 0.9])),
            roughness: ov.roughness ?? 0.025,
            metalness: ov.metalness ?? 0.05,
            ior: 1.52,
            reflectivity: ov.reflectivity ?? 0.9,
            transparent: true,
            opacity: ov.opacity ?? 0.13,
            depthWrite: false,
            envMapIntensity: (ov.env ?? 1.45) * envMul,
            side: THREE.DoubleSide,
          });
          if (useLook)
            patchMaterial(mat, { hasLm: false, includePlanarReflect: false });
          this.trackedMats.add(mat);
          configureGlass(mat, this.profile === "mobile");
        } else if (name === "ST_Alabaster_Lamp") {
          mat = new THREE.MeshStandardMaterial({
            name,
            color: new THREE.Color().setRGB(
              ...(ov.color || [0.58, 0.38, 0.19]),
            ),
            emissive: new THREE.Color().setRGB(
              ...(ov.emissive || [1.0, 0.72, 0.36]),
            ),
            emissiveMap: T.alabaster_emissive,
            emissiveIntensity: ov.emissiveIntensity ?? 1.45,
            roughness: ov.roughness ?? 0.26,
            envMapIntensity: (ov.env ?? 0.55) * envMul,
          });
          if (useLook)
            patchMaterial(mat, { hasLm: false, includePlanarReflect: false });
          this.trackedMats.add(mat);
        } else {
          const base = BASE_DEFS[name] || {
            color: [0.55, 0.52, 0.48],
            roughness: 0.75,
          };
          const merged = { ...base, ...ov };
          const lm = lmKey ? lmSpecs[lmKey] : null;
          const isLeafOrExt =
            name.startsWith("ST_Leaf_") ||
            name === "ST_Shrub" ||
            name === "ST_Grass_Dry" ||
            name === "ST_Tree_Bark";
          const usePhysical = Boolean(merged.clearcoat || merged.sheen);
          const MatCtor = usePhysical
            ? THREE.MeshPhysicalMaterial
            : THREE.MeshStandardMaterial;

          const initObj = {
            name,
            color: merged.color
              ? new THREE.Color().setRGB(...merged.color)
              : new THREE.Color(1, 1, 1),
            map: merged.map || null,
            normalMap: merged.normalMap || null,
            normalScale: merged.normalScale
              ? new THREE.Vector2(merged.normalScale, merged.normalScale)
              : new THREE.Vector2(1, 1),
            roughnessMap: merged.roughnessMap || null,
            roughness: merged.roughness ?? 0.75,
            metalness: merged.metalness ?? 0.0,
            envMapIntensity: (merged.env ?? 0.65) * envMul,
            vertexColors: Boolean(hasVCol && merged.allowVCol),
            lightMap: lm ? lm.tex : null,
            lightMapIntensity: lm ? lm.range * (merged.lmScale ?? 1.0) : 1.0,
            alphaTest: merged.alphaTest ?? 0.0,
            side: merged.doubleSide ? THREE.DoubleSide : THREE.FrontSide,
            emissive: merged.emissive
              ? new THREE.Color().setRGB(...merged.emissive)
              : new THREE.Color(0, 0, 0),
            emissiveMap: merged.emissiveMap || null,
            emissiveIntensity: merged.emissiveIntensity ?? 0.0,
          };
          // Keep warm sunlit foliage translucency feel via subtle backlit emissive tint only in combined mode if specified
          if (isLeafOrExt && merged.foliageBacklight) {
            initObj.emissive = new THREE.Color().setRGB(
              ...merged.foliageBacklight,
            );
            initObj.emissiveIntensity = merged.foliageBacklightStrength ?? 0.08;
          }
          if (usePhysical) {
            if (merged.clearcoat) {
              initObj.clearcoat = merged.clearcoat;
              initObj.clearcoatRoughness = merged.clearcoatRoughness ?? 0.28;
            }
            if (merged.sheen) {
              initObj.sheen = merged.sheen;
              initObj.sheenRoughness = merged.sheenRoughness ?? 0.65;
              initObj.sheenColor = new THREE.Color().setRGB(
                ...(merged.sheenColor || [0.96, 0.92, 0.84]),
              );
            }
          }
          mat = new MatCtor(initObj);
          patchMaterial(mat, {
            hasLm: Boolean(lm),
            stripDiffuseIbl: Boolean(lmKey),
            includePlanarReflect: Boolean(merged.planarReflect),
          });
          this.trackedMats.add(mat);
        }
        cache.set(cacheKey, mat);
        return mat;
      },
    };
  }

  buildInstancedWoodland(treeProtos, mats, isMobile) {
    const tier = isMobile
      ? this.instancesSpec.tiers.mobile
      : this.instancesSpec.tiers.desktop;
    const dummy = new THREE.Matrix4();
    const color = new THREE.Color();

    for (const [variant, allMatrices] of Object.entries(tier.byVariant)) {
      const matrices = allMatrices.filter(
        (matrix) => Math.hypot(matrix[12], matrix[14] + 6) < 30,
      );
      const parts = treeProtos[variant];
      if (!parts || !matrices.length) continue;
      for (const part of parts) {
        const isLeaf = part.matName.includes("Leaf");
        const mat = mats.resolve(
          part.matName || (isLeaf ? "ST_Leaf_Olive" : "ST_Tree_Bark"),
          null,
          false,
        );
        const inst = new THREE.InstancedMesh(
          part.geometry,
          mat,
          matrices.length,
        );
        inst.name = `RT_Inst_${variant}_${isLeaf ? "Leaf" : "Bark"}`;
        inst.castShadow = !isMobile;
        inst.receiveShadow = false;
        inst.frustumCulled = false;
        inst.layers.set(2);

        for (let i = 0; i < matrices.length; i++) {
          dummy.fromArray(matrices[i]);
          inst.setMatrixAt(i, dummy);
          const s = 0.78 + (((i * 37) % 100) / 100) * 0.42;
          // Richer sunlit-vs-shaded crown color separation
          const warm = ((i * 19) % 100) / 100;
          color.setRGB(
            s * (isLeaf ? 0.94 + warm * 0.16 : 1.0),
            s * (isLeaf ? 0.92 + warm * 0.12 : 0.96),
            s * (isLeaf ? 0.84 + warm * 0.08 : 0.9),
          );
          inst.setColorAt(i, color);
        }
        inst.instanceMatrix.needsUpdate = true;
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
        this.scene.add(inst);
      }
    }
  }

  stats() {
    const pixels = [...this.trackedTextures].reduce(
      (size, tex) => size + (tex.image?.width ?? 0) * (tex.image?.height ?? 0),
      0,
    );
    const geoBytes = [...this.trackedGeos].reduce(
      (bytes, g) =>
        bytes +
        (g.index?.array.byteLength ?? 0) +
        Object.values(g.attributes).reduce(
          (size, a) => size + (a.array?.byteLength ?? 0),
          0,
        ),
      0,
    );
    return {
      ...this.metrics,
      ...this.renderer.info.render,
      ...this.renderer.info.memory,
      estimatedBytes:
        Math.round((pixels * 4 * 4) / 3) +
        geoBytes +
        (this.metrics.glassProbeTarget?.bytes ?? 0) +
        (this.reflectTarget
          ? (this.reflectTarget.width * this.reflectTarget.height * 8 * 4) / 3
          : 0) +
        this.sun.shadow.mapSize.x * this.sun.shadow.mapSize.y * 4,
    };
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.canvas.removeEventListener("webglcontextlost", this.contextLost);
    this.scene?.traverse((obj) => {
      if (obj.isInstancedMesh) obj.dispose();
    });
    for (const resource of [
      ...this.trackedGeos,
      ...this.trackedMats,
      ...this.trackedTextures,
      ...this.trackedExtras,
    ])
      resource.dispose();
    this.trackedGeos.clear();
    this.trackedMats.clear();
    this.trackedTextures.clear();
    this.trackedExtras.length = 0;
    this.scene?.clear();
    this.renderer?.dispose();
    this.renderer?.forceContextLoss();
  }
}

export async function mountStudio(canvas, profile, signal, onLost) {
  const scene = new StudioScene(canvas, profile, signal, onLost);
  const dispose = () => scene.dispose();
  signal.addEventListener("abort", dispose, { once: true });
  try {
    await scene.load();
    return scene;
  } catch (error) {
    signal.removeEventListener("abort", dispose);
    dispose();
    throw error;
  }
}
