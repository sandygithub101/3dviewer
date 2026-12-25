import * as THREE from 'three';

export interface ModelBuildResult {
  group: THREE.Group;
  primaryMeshes: THREE.Mesh[];
  metadata: {
    vertices: number;
    triangles: number;
    meshCount: number;
    dimensions: { width: number; height: number; depth: number };
  };
}

/**
 * Calculates accurate vertex count, triangle count, and bounding dimensions
 */
export function calculateModelMetadata(object: THREE.Object3D) {
  let vertices = 0;
  let triangles = 0;
  let meshCount = 0;

  object.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      meshCount++;
      const mesh = child as THREE.Mesh;
      const geom = mesh.geometry;
      if (geom.index) {
        triangles += geom.index.count / 3;
      } else if (geom.attributes.position) {
        triangles += geom.attributes.position.count / 3;
      }
      if (geom.attributes.position) {
        vertices += geom.attributes.position.count;
      }
    }
  });

  const box = new THREE.Box3().setFromObject(object);
  const size = new THREE.Vector3();
  box.getSize(size);

  return {
    vertices: Math.round(vertices),
    triangles: Math.round(triangles),
    meshCount,
    dimensions: {
      width: Number(size.x.toFixed(2)),
      height: Number(size.y.toFixed(2)),
      depth: Number(size.z.toFixed(2)),
    },
  };
}

/**
 * Modern Ergonomic Lounge Chair (3-12 parts)
 */
export function createLoungeChair(): ModelBuildResult {
  const group = new THREE.Group();
  group.name = 'ErgonomicLoungeChair';
  const primaryMeshes: THREE.Mesh[] = [];

  // PBR Materials with varied roughness/metalness
  const woodMaterial = new THREE.MeshStandardMaterial({
    color: 0x4a2e18,
    roughness: 0.45,
    metalness: 0.1,
  });

  const leatherMaterial = new THREE.MeshStandardMaterial({
    color: 0x223249,
    roughness: 0.6,
    metalness: 0.15,
  });

  const chromeMaterial = new THREE.MeshStandardMaterial({
    color: 0xcccccc,
    roughness: 0.15,
    metalness: 0.95,
  });

  // 1. Base pedestal column
  const stemGeom = new THREE.CylinderGeometry(0.04, 0.04, 0.35, 24);
  const stem = new THREE.Mesh(stemGeom, chromeMaterial);
  stem.position.y = 0.18;
  stem.castShadow = true;
  group.add(stem);

  // 2. Base 5-star legs
  const legGroup = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5;
    const legGeom = new THREE.BoxGeometry(0.05, 0.04, 0.45);
    const leg = new THREE.Mesh(legGeom, chromeMaterial);
    leg.position.set(Math.sin(angle) * 0.22, 0.03, Math.cos(angle) * 0.22);
    leg.rotation.y = angle;
    leg.castShadow = true;
    legGroup.add(leg);

    // Glides / feet
    const footGeom = new THREE.CylinderGeometry(0.025, 0.025, 0.02, 16);
    const foot = new THREE.Mesh(footGeom, chromeMaterial);
    foot.position.set(Math.sin(angle) * 0.42, 0.015, Math.cos(angle) * 0.42);
    legGroup.add(foot);
  }
  group.add(legGroup);

  // 3. Molded Seat Shell (Wood bentwood)
  const seatShellGeom = new THREE.BoxGeometry(0.72, 0.06, 0.68);
  const seatShell = new THREE.Mesh(seatShellGeom, woodMaterial);
  seatShell.position.set(0, 0.38, 0);
  seatShell.castShadow = true;
  seatShell.receiveShadow = true;
  group.add(seatShell);
  primaryMeshes.push(seatShell);

  // 4. Seat Cushion (Plush leather)
  const seatCushionGeom = new THREE.BoxGeometry(0.66, 0.12, 0.62);
  const seatCushion = new THREE.Mesh(seatCushionGeom, leatherMaterial);
  seatCushion.position.set(0, 0.46, 0.02);
  seatCushion.castShadow = true;
  group.add(seatCushion);
  primaryMeshes.push(seatCushion);

  // 5. Backrest Shell (Wood bentwood angled)
  const backShellGeom = new THREE.BoxGeometry(0.68, 0.58, 0.06);
  const backShell = new THREE.Mesh(backShellGeom, woodMaterial);
  backShell.position.set(0, 0.78, -0.28);
  backShell.rotation.x = 0.22;
  backShell.castShadow = true;
  group.add(backShell);
  primaryMeshes.push(backShell);

  // 6. Backrest Cushion
  const backCushionGeom = new THREE.BoxGeometry(0.62, 0.52, 0.1);
  const backCushion = new THREE.Mesh(backCushionGeom, leatherMaterial);
  backCushion.position.set(0, 0.78, -0.23);
  backCushion.rotation.x = 0.22;
  backCushion.castShadow = true;
  group.add(backCushion);
  primaryMeshes.push(backCushion);

  // 7. Headrest Cushion
  const headCushionGeom = new THREE.BoxGeometry(0.52, 0.22, 0.09);
  const headCushion = new THREE.Mesh(headCushionGeom, leatherMaterial);
  headCushion.position.set(0, 1.12, -0.36);
  headCushion.rotation.x = 0.28;
  headCushion.castShadow = true;
  group.add(headCushion);
  primaryMeshes.push(headCushion);

  // 8. Dual Armrests (Left & Right)
  [-0.38, 0.38].forEach((xPos) => {
    // Armrest metal bracket
    const armBracketGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.24, 16);
    const armBracket = new THREE.Mesh(armBracketGeom, chromeMaterial);
    armBracket.position.set(xPos, 0.52, -0.05);
    armBracket.castShadow = true;
    group.add(armBracket);

    // Arm pad
    const padGeom = new THREE.BoxGeometry(0.12, 0.05, 0.44);
    const pad = new THREE.Mesh(padGeom, leatherMaterial);
    pad.position.set(xPos, 0.64, -0.04);
    pad.castShadow = true;
    group.add(pad);
    primaryMeshes.push(pad);
  });

  return {
    group,
    primaryMeshes,
    metadata: calculateModelMetadata(group),
  };
}

/**
 * AeroStrike Inspection Drone (Multi-part high tech subject)
 */
export function createCyberDrone(): ModelBuildResult {
  const group = new THREE.Group();
  group.name = 'CyberDrone';
  const primaryMeshes: THREE.Mesh[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.3,
    metalness: 0.8,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.2,
    metalness: 0.9,
  });

  const rotorMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.4,
    metalness: 0.2,
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.1,
    metalness: 0.95,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.85,
  });

  // 1. Main aerodynamic fuselage body
  const bodyGeom = new THREE.BoxGeometry(0.38, 0.12, 0.52);
  const body = new THREE.Mesh(bodyGeom, bodyMat);
  body.position.set(0, 0.25, 0);
  body.castShadow = true;
  group.add(body);
  primaryMeshes.push(body);

  // Top aerodynamic canopy cover
  const canopyGeom = new THREE.CylinderGeometry(0.14, 0.18, 0.08, 32);
  const canopy = new THREE.Mesh(canopyGeom, accentMat);
  canopy.position.set(0, 0.34, 0.02);
  canopy.castShadow = true;
  group.add(canopy);
  primaryMeshes.push(canopy);

  // 2. Four Rotor Arms with brushless motor housings
  const armCoords = [
    { x: 0.32, z: 0.32 },
    { x: -0.32, z: 0.32 },
    { x: 0.32, z: -0.32 },
    { x: -0.32, z: -0.32 },
  ];

  armCoords.forEach((coord) => {
    // Carbon tube arm
    const armGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.44, 16);
    const arm = new THREE.Mesh(armGeom, bodyMat);
    arm.position.set(coord.x * 0.5, 0.25, coord.z * 0.5);
    arm.rotation.z = Math.PI / 2;
    arm.rotation.y = Math.atan2(coord.z, coord.x);
    arm.castShadow = true;
    group.add(arm);

    // Motor pod cylinder
    const motorGeom = new THREE.CylinderGeometry(0.065, 0.065, 0.1, 24);
    const motor = new THREE.Mesh(motorGeom, accentMat);
    motor.position.set(coord.x, 0.28, coord.z);
    motor.castShadow = true;
    group.add(motor);
    primaryMeshes.push(motor);

    // Twin propeller blades
    const propGeom = new THREE.BoxGeometry(0.38, 0.008, 0.035);
    const prop = new THREE.Mesh(propGeom, rotorMat);
    prop.position.set(coord.x, 0.34, coord.z);
    prop.rotation.y = Math.random() * Math.PI;
    group.add(prop);
  });

  // 3. Gimbal Camera Sensor (Underbelly)
  const gimbalArmGeom = new THREE.CylinderGeometry(0.025, 0.025, 0.08, 16);
  const gimbalArm = new THREE.Mesh(gimbalArmGeom, bodyMat);
  gimbalArm.position.set(0, 0.17, 0.18);
  group.add(gimbalArm);

  const sphereCameraGeom = new THREE.SphereGeometry(0.065, 24, 24);
  const cameraBall = new THREE.Mesh(sphereCameraGeom, accentMat);
  cameraBall.position.set(0, 0.12, 0.2);
  group.add(cameraBall);
  primaryMeshes.push(cameraBall);

  const lensGeom = new THREE.CylinderGeometry(0.038, 0.038, 0.02, 24);
  const lens = new THREE.Mesh(lensGeom, glassMat);
  lens.position.set(0, 0.12, 0.26);
  lens.rotation.x = Math.PI / 2;
  group.add(lens);

  // 4. Dual Landing Skid Rails
  [-0.18, 0.18].forEach((xPos) => {
    // Struts
    const strutGeom = new THREE.CylinderGeometry(0.015, 0.015, 0.22, 12);
    const strut1 = new THREE.Mesh(strutGeom, bodyMat);
    strut1.position.set(xPos, 0.12, 0.12);
    strut1.rotation.z = xPos > 0 ? 0.2 : -0.2;
    group.add(strut1);

    const strut2 = new THREE.Mesh(strutGeom, bodyMat);
    strut2.position.set(xPos, 0.12, -0.12);
    strut2.rotation.z = xPos > 0 ? 0.2 : -0.2;
    group.add(strut2);

    // Skid rail
    const railGeom = new THREE.CylinderGeometry(0.018, 0.018, 0.56, 16);
    const rail = new THREE.Mesh(railGeom, accentMat);
    rail.position.set(xPos * 1.25, 0.02, 0);
    rail.rotation.x = Math.PI / 2;
    rail.castShadow = true;
    group.add(rail);
  });

  return {
    group,
    primaryMeshes,
    metadata: calculateModelMetadata(group),
  };
}

/**
 * StudioPro ANC Wireless Headset (Multi-part audio product)
 */
export function createHeadphones(): ModelBuildResult {
  const group = new THREE.Group();
  group.name = 'StudioHeadphones';
  const primaryMeshes: THREE.Mesh[] = [];

  const plasticMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.35,
    metalness: 0.3,
  });

  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    roughness: 0.18,
    metalness: 0.9,
  });

  const cushionMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    roughness: 0.8,
    metalness: 0.05,
  });

  // 1. Curved Headband Arch
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 0.22, 0),
    new THREE.Vector3(-0.18, 0.42, 0),
    new THREE.Vector3(0, 0.48, 0),
    new THREE.Vector3(0.18, 0.42, 0),
    new THREE.Vector3(0.24, 0.22, 0),
  ]);
  const headbandGeom = new THREE.TubeGeometry(curve, 32, 0.028, 16, false);
  const headband = new THREE.Mesh(headbandGeom, plasticMat);
  headband.castShadow = true;
  group.add(headband);
  primaryMeshes.push(headband);

  // Soft Headband Cushion Underside
  const cushionCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, 0.38, 0),
    new THREE.Vector3(0, 0.44, 0),
    new THREE.Vector3(0.14, 0.38, 0),
  ]);
  const cushionArchGeom = new THREE.TubeGeometry(cushionCurve, 24, 0.024, 16, false);
  const cushionArch = new THREE.Mesh(cushionArchGeom, cushionMat);
  group.add(cushionArch);

  // 2. Dual Earcups & Sliders
  [-0.26, 0.26].forEach((xSide) => {
    // Slider Arm
    const sliderGeom = new THREE.CylinderGeometry(0.018, 0.018, 0.12, 16);
    const slider = new THREE.Mesh(sliderGeom, aluminumMat);
    slider.position.set(xSide, 0.18, 0);
    group.add(slider);

    // Earcup Gimbal Fork
    const forkGeom = new THREE.TorusGeometry(0.07, 0.014, 12, 24, Math.PI);
    const fork = new THREE.Mesh(forkGeom, aluminumMat);
    fork.position.set(xSide, 0.11, 0);
    fork.rotation.z = xSide > 0 ? -Math.PI / 2 : Math.PI / 2;
    group.add(fork);

    // Outer Earcup Shell
    const earcupGeom = new THREE.CylinderGeometry(0.09, 0.08, 0.05, 32);
    const earcup = new THREE.Mesh(earcupGeom, plasticMat);
    earcup.position.set(xSide > 0 ? xSide - 0.02 : xSide + 0.02, 0.11, 0);
    earcup.rotation.z = Math.PI / 2;
    earcup.castShadow = true;
    group.add(earcup);
    primaryMeshes.push(earcup);

    // Outer Aluminum Decorative Plate
    const plateGeom = new THREE.CylinderGeometry(0.07, 0.07, 0.01, 32);
    const plate = new THREE.Mesh(plateGeom, aluminumMat);
    plate.position.set(xSide > 0 ? xSide + 0.01 : xSide - 0.01, 0.11, 0);
    plate.rotation.z = Math.PI / 2;
    group.add(plate);

    // Memory Foam Ear Cushion
    const cushionGeom = new THREE.TorusGeometry(0.075, 0.03, 16, 32);
    const cushion = new THREE.Mesh(cushionGeom, cushionMat);
    cushion.position.set(xSide > 0 ? xSide - 0.055 : xSide + 0.055, 0.11, 0);
    cushion.rotation.y = Math.PI / 2;
    group.add(cushion);
  });

  return {
    group,
    primaryMeshes,
    metadata: calculateModelMetadata(group),
  };
}

/**
 * Apex Precision Luxury Chronograph Watch (Fine faceted timepiece)
 */
export function createSmartwatch(): ModelBuildResult {
  const group = new THREE.Group();
  group.name = 'LuxuryChronograph';
  const primaryMeshes: THREE.Mesh[] = [];

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.18,
    metalness: 0.92,
  });

  const goldAccentMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.15,
    metalness: 0.95,
  });

  const dialMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.35,
    metalness: 0.5,
  });

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.02,
    metalness: 0.0,
    transmission: 0.9,
    transparent: true,
    opacity: 0.35,
    clearcoat: 1.0,
  });

  // 1. Octagonal Beveled Luxury Watch Case
  const caseGeom = new THREE.CylinderGeometry(0.24, 0.25, 0.07, 8);
  const watchCase = new THREE.Mesh(caseGeom, steelMat);
  watchCase.position.set(0, 0.18, 0);
  watchCase.castShadow = true;
  group.add(watchCase);
  primaryMeshes.push(watchCase);

  // Bezel Ring
  const bezelGeom = new THREE.TorusGeometry(0.22, 0.02, 16, 48);
  const bezel = new THREE.Mesh(bezelGeom, goldAccentMat);
  bezel.position.set(0, 0.22, 0);
  bezel.rotation.x = Math.PI / 2;
  group.add(bezel);
  primaryMeshes.push(bezel);

  // Dial Face
  const dialGeom = new THREE.CylinderGeometry(0.2, 0.2, 0.01, 32);
  const dial = new THREE.Mesh(dialGeom, dialMat);
  dial.position.set(0, 0.21, 0);
  group.add(dial);
  primaryMeshes.push(dial);

  // Hour Indices
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI * 2) / 12;
    const markerGeom = new THREE.BoxGeometry(0.015, 0.008, 0.04);
    const marker = new THREE.Mesh(markerGeom, goldAccentMat);
    marker.position.set(Math.sin(angle) * 0.16, 0.218, Math.cos(angle) * 0.16);
    marker.rotation.y = angle;
    group.add(marker);
  }

  // Watch Hands
  const hourHandGeom = new THREE.BoxGeometry(0.018, 0.005, 0.09);
  const hourHand = new THREE.Mesh(hourHandGeom, steelMat);
  hourHand.position.set(0.02, 0.223, 0.03);
  hourHand.rotation.y = 0.8;
  group.add(hourHand);

  const minHandGeom = new THREE.BoxGeometry(0.012, 0.005, 0.14);
  const minHand = new THREE.Mesh(minHandGeom, goldAccentMat);
  minHand.position.set(-0.04, 0.226, 0.05);
  minHand.rotation.y = -1.2;
  group.add(minHand);

  // Sapphire Crystal Glass Cover
  const crystalGeom = new THREE.CylinderGeometry(0.21, 0.21, 0.015, 32);
  const crystal = new THREE.Mesh(crystalGeom, crystalMat);
  crystal.position.set(0, 0.23, 0);
  group.add(crystal);

  // Fluted Screw Crown
  const crownGeom = new THREE.CylinderGeometry(0.035, 0.035, 0.05, 16);
  const crown = new THREE.Mesh(crownGeom, goldAccentMat);
  crown.position.set(0.27, 0.18, 0);
  crown.rotation.z = Math.PI / 2;
  group.add(crown);

  // Metal Bracelet Links (Front and Back)
  [-1, 1].forEach((dir) => {
    for (let l = 1; l <= 4; l++) {
      const linkGeom = new THREE.BoxGeometry(0.28, 0.035, 0.08);
      const link = new THREE.Mesh(linkGeom, steelMat);
      link.position.set(0, 0.16 - l * 0.03, dir * (0.24 + l * 0.075));
      link.rotation.x = dir * l * 0.12;
      link.castShadow = true;
      group.add(link);
      primaryMeshes.push(link);
    }
  });

  return {
    group,
    primaryMeshes,
    metadata: calculateModelMetadata(group),
  };
}

/**
 * Nordic Sculptural Ceramic Planter (Organic lathe vessel)
 */
export function createNordicVase(): ModelBuildResult {
  const group = new THREE.Group();
  group.name = 'NordicPlanter';
  const primaryMeshes: THREE.Mesh[] = [];

  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.15,
  });

  const soilMat = new THREE.MeshStandardMaterial({
    color: 0x271e1b,
    roughness: 0.9,
    metalness: 0.05,
  });

  const plantMat = new THREE.MeshStandardMaterial({
    color: 0x15803d,
    roughness: 0.5,
    metalness: 0.1,
  });

  // 1. Ceramic Body via LatheGeometry
  const points: THREE.Vector2[] = [];
  points.push(new THREE.Vector2(0.12, 0.02));
  points.push(new THREE.Vector2(0.18, 0.06));
  points.push(new THREE.Vector2(0.26, 0.22));
  points.push(new THREE.Vector2(0.24, 0.36));
  points.push(new THREE.Vector2(0.16, 0.48));
  points.push(new THREE.Vector2(0.18, 0.52));
  points.push(new THREE.Vector2(0.15, 0.52));

  const vaseGeom = new THREE.LatheGeometry(points, 36);
  const vase = new THREE.Mesh(vaseGeom, ceramicMat);
  vase.castShadow = true;
  vase.receiveShadow = true;
  group.add(vase);
  primaryMeshes.push(vase);

  // 2. Terraced Base Ring
  const baseGeom = new THREE.CylinderGeometry(0.16, 0.18, 0.04, 32);
  const basePlinth = new THREE.Mesh(baseGeom, ceramicMat);
  basePlinth.position.set(0, 0.02, 0);
  basePlinth.castShadow = true;
  group.add(basePlinth);

  // 3. Soil layer
  const soilGeom = new THREE.CylinderGeometry(0.15, 0.15, 0.04, 24);
  const soil = new THREE.Mesh(soilGeom, soilMat);
  soil.position.set(0, 0.49, 0);
  group.add(soil);

  // 4. Succulent Rosette Foliage
  for (let r = 0; r < 3; r++) {
    const leafCount = 6 + r * 3;
    const radius = 0.05 + r * 0.04;
    for (let i = 0; i < leafCount; i++) {
      const angle = (i * Math.PI * 2) / leafCount + r * 0.4;
      const leafGeom = new THREE.ConeGeometry(0.035, 0.12, 12);
      const leaf = new THREE.Mesh(leafGeom, plantMat);
      leaf.position.set(
        Math.sin(angle) * radius,
        0.52 + r * 0.025,
        Math.cos(angle) * radius
      );
      leaf.rotation.x = Math.cos(angle) * (0.35 + r * 0.15);
      leaf.rotation.z = -Math.sin(angle) * (0.35 + r * 0.15);
      leaf.castShadow = true;
      group.add(leaf);
    }
  }

  return {
    group,
    primaryMeshes,
    metadata: calculateModelMetadata(group),
  };
}
