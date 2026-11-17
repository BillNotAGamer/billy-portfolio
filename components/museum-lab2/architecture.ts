import * as THREE from "three";

export type MuseumKit = ReturnType<typeof buildMuseum>;
/** Original connected architectural kit. World Y-up; floor datum0; entrance along-Z. */
export function buildMuseum() {
  const exterior = new THREE.Group(),
    threshold = new THREE.Group(),
    gallery = new THREE.Group();
  exterior.name = "exterior";
  threshold.name = "threshold";
  gallery.name = "gallery";
  const geometries = new Set<THREE.BufferGeometry>(),
    materials = new Set<THREE.Material>();
  const mat = (color: string, metalness = 0, roughness = 0.85) => {
    const m = new THREE.MeshStandardMaterial({ color, metalness, roughness });
    materials.add(m);
    return m;
  };
  const mineral = mat("#d7cbb6"),
    edge = mat("#c4b293"),
    bronze = mat("#594d3d", 0.65, 0.46),
    oxide = mat("#8e3b29", 0.2, 0.7),
    black = mat("#30373b"),
    floor = mat("#343b3f", 0.28, 0.48),
    exhibit = mat("#c0b49b");
  const emissive = new THREE.MeshBasicMaterial({ color: "#efc28a" });
  materials.add(emissive);
  const box = (
    group: THREE.Group,
    name: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    m: THREE.Material,
  ) => {
    const g = new THREE.BoxGeometry(w, h, d);
    geometries.add(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  box(exterior, "plaza", 0, -0.14, 0, 180, 0.2, 180, mineral);
  box(exterior, "mineral_tower", -6.5, 6, 0, 7, 12, 12, mineral);
  box(exterior, "right_wing_ground", 8, 1, -2, 8, 2, 16, edge);
  box(exterior, "right_wing_upper", 8, 5, -2, 8, 2, 16, mineral);
  box(exterior, "right_wing_end", 11.7, 3, -2, 0.6, 2, 16, mineral);
  box(exterior, "entry_bearing", 4.4, 4.2, 0, 0.8, 8.4, 12, bronze);
  box(exterior, "window_recess", 8, 3, 1.5, 7.4, 2, 1, black);
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#b7d1cf",
    metalness: 0,
    roughness: 0.22,
    transparent: true,
    opacity: 0.23,
    depthWrite: false,
  });
  materials.add(glass);
  box(
    exterior,
    "recessed_glazing",
    8,
    3,
    5.6,
    7.3,
    1.95,
    0.06,
    glass,
  ).castShadow = false;
  box(exterior, "oxide_door_reveal", 3.98, 3.1, 6.05, 0.13, 6.2, 0.16, oxide);
  box(exterior, "bronze_tower_seam", -6, 6, 6.02, 0.055, 10, 0.06, bronze);
  // A single extruded folded roof profile, supported by the tower and bearing pier.
  const profile = new THREE.Shape();
  [
    [-11, 7],
    [0, 8.4],
    [13, 6.8],
    [13, 7.8],
    [0, 9.4],
    [-11, 8],
  ].forEach(([x, y], i) => (i ? profile.lineTo(x, y) : profile.moveTo(x, y)));
  profile.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(profile, {
    depth: 13,
    bevelEnabled: false,
    steps: 1,
  });
  geometries.add(roofGeo);
  const roof = new THREE.Mesh(roofGeo, mineral);
  roof.position.z = -7;
  roof.castShadow = true;
  roof.receiveShadow = true;
  roof.name = "folded_canopy";
  exterior.add(roof);
  box(exterior, "approach_inlay", 2.5, -0.025, 18, 0.035, 0.012, 23, oxide);
  box(threshold, "entry_floor", 1.5, 0, -4, 9, 0.08, 21, bronze);
  box(threshold, "left_vestibule", -3.5, 3.5, -9, 1, 7, 6, black);
  box(threshold, "right_vestibule", 6.5, 3.5, -11, 1, 7, 2, black);
  box(threshold, "vestibule_ceiling", 1.5, 7, -4, 10, 1, 16, black);
  box(threshold, "eclipse_return", -1.725, 3.5, -7, 6.55, 7, 0.65, black);
  box(
    threshold,
    "oxide_threshold_seam",
    1.57,
    3.3,
    -6.65,
    0.045,
    6.6,
    0.06,
    oxide,
  );
  box(
    threshold,
    "threshold_light",
    5.94,
    0.24,
    -4,
    0.035,
    0.08,
    18,
    emissive,
  ).castShadow = false;
  box(gallery, "gallery_floor", 0, -0.02, -31, 38, 0.12, 34, floor);
  box(gallery, "rear_wall", 0, 7, -47, 38, 14, 1, black);
  box(gallery, "left_wall", -19, 7, -31, 1, 14, 34, black);
  box(gallery, "right_wall", 19, 7, -31, 1, 14, 34, black);
  box(gallery, "gallery_roof", 0, 14, -31, 39, 0.8, 34, black);
  for (const x of [-17, 17])
    for (const z of [-20, -32, -43]) {
      box(gallery, "structural_rib", x, 6.5, z, 0.6, 13, 0.85, bronze);
      box(
        gallery,
        "wall_graze",
        x + (x < 0 ? 0.34 : -0.34),
        1.8,
        z,
        0.035,
        3.6,
        0.09,
        emissive,
      ).castShadow = false;
    }
  const ringGeo = new THREE.TorusGeometry(11, 0.075, 8, 96, Math.PI * 1.72);
  geometries.add(ringGeo);
  const ring = new THREE.Mesh(ringGeo, bronze);
  ring.rotation.x = Math.PI / 2;
  ring.position.set(0, 10.7, -33);
  gallery.add(ring);
  const edgeGeo = new THREE.TorusGeometry(11, 0.018, 6, 96, Math.PI * 1.72);
  geometries.add(edgeGeo);
  const ringEdge = new THREE.Mesh(edgeGeo, emissive);
  ringEdge.rotation.copy(ring.rotation);
  ringEdge.position.copy(ring.position);
  ringEdge.position.y -= 0.07;
  gallery.add(ringEdge);
  const zones: THREE.Group[] = [];
  const spots: THREE.SpotLight[] = [];
  const desktop = [
    [-8.5, -32],
    [0, -38],
    [8.5, -33],
  ];
  for (let i = 0; i < 3; i++) {
    const zone = new THREE.Group();
    zone.name = ["freight_zone", "hospitality_zone", "portal_zone"][i];
    gallery.add(zone);
    zones.push(zone);
    box(zone, "grounded_plinth", 0, 0.22, 0, 4.5, 0.44, 4.2, bronze);
    box(
      zone,
      "plinth_light",
      0,
      0.07,
      2.11,
      4.35,
      0.045,
      0.035,
      emissive,
    ).castShadow = false;
    if (i === 0) {
      box(zone, "freight_mass", -0.5, 2.5, 0, 2.9, 4.6, 1.15, exhibit);
      box(zone, "freight_marker", 1.1, 2.1, -0.25, 0.3, 3.7, 1.8, oxide);
    } else if (i === 1) {
      const g = new THREE.CylinderGeometry(
        1.45,
        1.45,
        4.8,
        48,
        1,
        true,
        Math.PI * 0.15,
        Math.PI * 1.2,
      );
      geometries.add(g);
      const m = new THREE.MeshStandardMaterial({
        color: "#bdb09a",
        roughness: 0.72,
        side: THREE.DoubleSide,
      });
      materials.add(m);
      const o = new THREE.Mesh(g, m);
      o.position.y = 2.8;
      o.castShadow = true;
      zone.add(o);
      box(zone, "hospitality_marker", 0.6, 1.2, 0.1, 0.3, 1.6, 1.1, oxide);
    } else {
      box(zone, "portal_pair_a", -0.7, 2.7, -0.3, 1.6, 4.7, 0.2, exhibit);
      box(zone, "portal_pair_b", 0.7, 2.4, 0.5, 1.6, 4, 0.2, bronze);
    }
    const spot = new THREE.SpotLight("#ffdfac", 420, 24, 0.47, 0.8, 2);
    spot.position.set(desktop[i][0] - 1.5, 10, desktop[i][1] + 3);
    spot.target.position.set(desktop[i][0], 1.8, desktop[i][1]);
    gallery.add(spot, spot.target);
    spots.push(spot);
  }
  const setMobile = (mobile: boolean) => {
    zones.forEach((z, i) => {
      const x = mobile ? [-5.2, 0, 5.2][i] : desktop[i][0];
      z.position.set(x, 0, desktop[i][1]);
      spots[i].position.x = x - 1.5;
      spots[i].target.position.x = x;
    });
  };
  setMobile(false);
  return {
    exterior,
    threshold,
    gallery,
    setMobile,
    geometries,
    materials,
    zones,
    spots,
  };
}
