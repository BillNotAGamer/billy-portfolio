import * as THREE from "three";

export function configureLighting(cfg) {
  const look = structuredClone(cfg);
  look.iteration = "r2_cinematic_depth";
  Object.assign(look.renderer, {
    lookContrast: 1.16,
    lookSaturation: 1.03,
    lookShadowLift: -0.003,
    lookWarmth: [1.0, 1.0, 0.995],
  });
  look.sun.color = [1.0, 0.76, 0.5];
  look.sun.intensity = 8.2;
  look.lightmaps.archScale *= 0.91;
  look.lightmaps.heroScale *= 0.96;
  const surface = (key, values) =>
    Object.assign((look.materials[key] ??= {}), values);
  surface("ST_Plaster_Ceiling", {
    lmScale: 0.74,
    normalScale: 0.2,
    roughness: 0.87,
  });
  surface("ST_Limestone_Wall", { lmScale: 0.91, normalScale: 0.45 });
  surface("ST_Bronze_Portal", { env: 1.46 });
  surface("ST_Basalt_Monolith", { env: 0.75 });
  for (const light of look.architecturalAccents.lights) {
    if (light.type === "spot") {
      light.intensity *= 1.3;
      light.penumbra = 0.78;
    }
  }
  return look;
}

export function configureGlass(mat, mobile) {
  mat.metalness = 0;
  mat.ior = 1.5;
  mat.reflectivity = 0.5;
  mat.roughness = mobile ? 0.11 : 0.077;
  mat.color.setRGB(0.973, 0.99, 0.98);
  mat.envMapIntensity = 1.28;
  mat.forceSinglePass = true;
  mat.depthTest = true;
  mat.depthWrite = false;
  mat.opacity = 0.08;
  const before = mat.onBeforeCompile;
  const previousKey = mat.customProgramCacheKey();
  mat.customProgramCacheKey = () => `${previousKey}-studio-fresnel`;
  mat.onBeforeCompile = function (shader, renderer) {
    before.call(this, shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 studioWorld;",
      )
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nstudioWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;",
      );
    const parallax = THREE.ShaderChunk.envmap_physical_pars_fragment.replace(
      "reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );",
      `reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
       vec3 safeDir = mix(vec3(-1.0), vec3(1.0), step(vec3(0.0), reflectVec)) * max(abs(reflectVec), vec3(0.0001));
       vec3 t = max((vec3(-4.31, 0.0, -12.25) - studioWorld) / safeDir,
                    (vec3(4.28, 4.55, 0.02) - studioWorld) / safeDir);
       float exitDistance = min(min(t.x, t.y), t.z);
       if (exitDistance > 0.0) reflectVec = normalize(studioWorld + reflectVec * exitDistance - vec3(0.0, 2.1, -6.2));`,
    );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 studioWorld;",
      )
      .replace("#include <envmap_physical_pars_fragment>", parallax)
      .replace(
        "#include <opaque_fragment>",
        `
        float glancing = 1.0 - clamp(dot(normal, geometryViewDir), 0.0, 1.0);
        float coverage = 0.065 + 0.46 * pow(glancing, 4.0);
        outgoingLight = totalSpecular / max(coverage, 0.065) + vec3(0.024, 0.029, 0.027);
        diffuseColor.a = coverage;
        #include <opaque_fragment>`,
      );
  };
}

export function captureGlazingProbe(engine, glassMeshes, mobile) {
  if (!glassMeshes.length) throw new Error("No panoramic glass matched");
  const start = performance.now();
  for (const mesh of glassMeshes) mesh.visible = false;
  const floor = [];
  engine.scene.traverse((mesh) => {
    if (mesh.isMesh && mesh.material?.name === "ST_Floor_Interior") {
      floor.push(mesh);
      mesh.layers.enable(0);
    }
  });
  const generator = new THREE.PMREMGenerator(engine.renderer);
  const size = mobile ? 64 : 128;
  try {
    const probe = generator.fromScene(engine.scene, 0.015, 0.05, 100, {
      size,
      position: new THREE.Vector3(0, 2.1, -6.2),
    });
    engine.trackedExtras.push(probe);
    for (const mesh of glassMeshes)
      for (const mat of [].concat(mesh.material)) {
        if (mat.name !== "ST_Glass_Panoramic") continue;
        mat.envMap = probe.texture;
        mat.needsUpdate = true;
      }
    engine.metrics.glassProbeMs = Math.round(performance.now() - start);
    engine.metrics.glassProbeTarget = {
      width: probe.width,
      height: probe.height,
      bytes: probe.width * probe.height * 8,
    };
  } finally {
    generator.dispose();
    for (const mesh of floor) mesh.layers.disable(0);
    for (const mesh of glassMeshes) mesh.visible = true;
  }
}

export const landscapeSample = `
    float lower = smoothstep(-0.80, -0.63, d.y);
    vec3 col = mix(vec3(0.13, 0.16, 0.11), srgb * srgb * uRange * uSkyExp * uSkyWarmth, lower);
`;
