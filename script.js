console.clear();

const WORLD_BOUND = 900;
const ITEM_COUNT = 14;
const TREE_COUNT = 65;
const CLOUD_COUNT = 15;
const BARRIER_COUNT = 25;
const MAX_SKID_MARKS = 200;
const HOUSE_COUNT = 12;

const THEMES = [
  {
    name: 'Candy World',
    skyColor: 0xffe3e9,
    groundColor: 0xfce4ec,
    groundColor2: 0xf8bbd0,
    shadowColor: 0xa8b9c9,
    ambientColor: 0xffb7c5,
    sunColor: 0xffffff,
    treeColors: [0xff758f, 0xff85a1, 0xfec5bb],
    houseColors: [0xffa4b6, 0xffcdd5, 0xfee2e2],
    fogColor: 0xffe3e9,
    fogDensity: 0.0025,
  },
  {
    name: 'Sunset Bay',
    skyColor: 0xffd2a5,
    groundColor: 0xe0a96d,
    groundColor2: 0xc68b59,
    shadowColor: 0x5c3d2e,
    ambientColor: 0xff7e67,
    sunColor: 0xffeedd,
    treeColors: [0xdc5a41, 0xaa3e2b, 0x822d1e],
    houseColors: [0xf4845f, 0xe07a5f, 0xd4a373],
    fogColor: 0xffd2a5,
    fogDensity: 0.002,
  },
  {
    name: 'Forest Oasis',
    skyColor: 0xd8f3dc,
    groundColor: 0x95d5b2,
    groundColor2: 0x74c69d,
    shadowColor: 0x1b4332,
    ambientColor: 0x40916c,
    sunColor: 0xf0fff0,
    treeColors: [0x2d6a4f, 0x1b4332, 0x52b788],
    houseColors: [0xa8dadc, 0x457b9d, 0xe9c46a],
    fogColor: 0xd8f3dc,
    fogDensity: 0.0025,
  },
  {
    name: 'Snowy Mountain',
    skyColor: 0xe0f2fe,
    groundColor: 0xf0f9ff,
    groundColor2: 0xdbeafe,
    shadowColor: 0x94a3b8,
    ambientColor: 0xbae6fd,
    sunColor: 0xf0f8ff,
    treeColors: [0x38bdf8, 0x0284c7, 0x0369a1],
    houseColors: [0xfef3c7, 0xfde68a, 0xfbbf24],
    fogColor: 0xe0f2fe,
    fogDensity: 0.0018,
  },
  {
    name: 'Neon Plaza',
    skyColor: 0x0f0c1b,
    groundColor: 0x1a162b,
    groundColor2: 0x15112a,
    shadowColor: 0x000000,
    ambientColor: 0x8b5cf6,
    sunColor: 0x9d8df1,
    treeColors: [0xec4899, 0xa855f7, 0x6366f1],
    houseColors: [0x7c3aed, 0xdb2777, 0x2563eb],
    fogColor: 0x0f0c1b,
    fogDensity: 0.0035,
  },
  {
    name: 'Golden Hour',
    skyColor: 0xfef3c7,
    groundColor: 0xd4a373,
    groundColor2: 0xc9956b,
    shadowColor: 0x7c4a2d,
    ambientColor: 0xfbbf24,
    sunColor: 0xfffbeb,
    treeColors: [0xb45309, 0x92400e, 0xd97706],
    houseColors: [0xfbbf24, 0xf59e0b, 0xeab308],
    fogColor: 0xfef3c7,
    fogDensity: 0.002,
  }
];

const MILESTONES = [
  { score: 5, msg: 'Nice driving! 🚗' },
  { score: 15, msg: 'You\'re on fire! ⚡' },
  { score: 30, msg: 'Love in the air! 💖' },
  { score: 50, msg: 'Legend! 👑' }
];

let scene, camera, renderer, clock;
let dirLight, hemiLight, ambientLight;
let ground, groundMaterial, gridHelper;
let carGroup, carState;
let items = [];
let obstacles = [];
let clouds = [];
let ramps = [];
let particles = [];
let skidMarks = [];
let letterBlocks = [];
let houses = [];
let postbox, groundEnvelope;
let currentTheme = 0;
let score = 0;
let lastMilestone = -1;
let keys = {};
let gameStarted = false;
let globalTime = 0;
let parallaxX = 0, parallaxY = 0;
let targetParallaxX = 0, targetParallaxY = 0;
let modalActive = false;
let modalCooldown = 0;
let cameraShake = { x: 0, y: 0, intensity: 0 };
let worldToastTimer = 0;

let questState = {
  postbox: false,
  giftsCollected: 0,
  heartsCollected: 0,
  spelledLove: false,
  rampJump: false
};

function updateQuest(key, value) {
  if (questState[key] === value) return;
  questState[key] = value;

  if (key === 'postbox') {
    const el = document.getElementById('quest-postbox');
    if (el) el.classList.add('completed');
  } else if (key === 'giftsCollected') {
    const countEl = document.getElementById('quest-gifts-count');
    if (countEl) countEl.textContent = Math.min(5, value);
    if (value >= 5) {
      const el = document.getElementById('quest-gifts');
      if (el) el.classList.add('completed');
    }
  } else if (key === 'heartsCollected') {
    const countEl = document.getElementById('quest-hearts-count');
    if (countEl) countEl.textContent = Math.min(5, value);
    if (value >= 5) {
      const el = document.getElementById('quest-hearts');
      if (el) el.classList.add('completed');
    }
  } else if (key === 'spelledLove') {
    const el = document.getElementById('quest-letters');
    if (el) el.classList.add('completed');
  } else if (key === 'rampJump') {
    const el = document.getElementById('quest-jump');
    if (el) el.classList.add('completed');
  }
}

function init() {
  scene = new THREE.Scene();
  clock = new THREE.Clock();

  camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 1, 2000);
  camera.up.set(0, 0, 1);
  camera.position.set(-75, -165, 95);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.outputEncoding = THREE.sRGBEncoding;
  document.body.insertBefore(renderer.domElement, document.body.firstChild);

  createLighting();
  createGround();
  createRamps();
  createPostbox();
  createCar();
  createLetterBlocks();
  populateWorld();
  createClouds();
  createHouses();

  setupKeyboard();
  setupTouchControls();
  setupResize();
  setupSplash();
  setupModalEvents();

  applyTheme(0);
  animate();
}

function createLighting() {
  hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.5);
  scene.add(hemiLight);

  ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
  scene.add(ambientLight);

  dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
  dirLight.position.set(150, -200, 280);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  dirLight.shadow.camera.near = 0.5;
  dirLight.shadow.camera.far = 1000;

  const d = 350;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.bias = -0.0003;
  dirLight.shadow.normalBias = 0.02;
  scene.add(dirLight);
}

function createGround() {

  const geometry = new THREE.PlaneGeometry(3000, 3000, 1, 1);
  groundMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.92,
    metalness: 0.02,
  });
  ground = new THREE.Mesh(geometry, groundMaterial);
  ground.receiveShadow = true;
  scene.add(ground);


  gridHelper = new THREE.GridHelper(2000, 100, 0x000000, 0x000000);
  gridHelper.rotation.x = Math.PI / 2;
  gridHelper.position.z = 0.1;
  gridHelper.material.opacity = 0.03;
  gridHelper.material.transparent = true;
  scene.add(gridHelper);


  const roadGeo = new THREE.RingGeometry(35, 55, 32);
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.95,
    metalness: 0,
  });
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.position.z = 0.05;
  road.receiveShadow = true;
  scene.add(road);


  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const dashGeo = new THREE.PlaneGeometry(1.5, 4);
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 });
    const dash = new THREE.Mesh(dashGeo, dashMat);
    dash.position.set(Math.cos(angle) * 45, Math.sin(angle) * 45, 0.12);
    dash.rotation.z = angle + Math.PI / 2;
    scene.add(dash);
  }
}

function createRamps() {
  const rampPositions = [
    { x: -180, y: 160, rot: -Math.PI / 5 },
    { x: 210, y: -200, rot: Math.PI / 3.5 },
    { x: -280, y: -300, rot: Math.PI / 2 },
    { x: 300, y: 280, rot: -Math.PI / 4 },
    { x: -100, y: 350, rot: Math.PI / 6 }
  ];

  rampPositions.forEach(pos => {
    const rampGroup = new THREE.Group();

    const rampGeo = new THREE.BoxGeometry(36, 52, 14);
    const posAttr = rampGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      if (posAttr.getY(i) > 0) {
        posAttr.setZ(i, -7);
      }
    }
    posAttr.needsUpdate = true;
    rampGeo.computeVertexNormals();

    const rampMat = new THREE.MeshStandardMaterial({
      color: 0xffa012,
      roughness: 0.35,
      metalness: 0.1,
      flatShading: true
    });

    const ramp = new THREE.Mesh(rampGeo, rampMat);
    ramp.castShadow = true;
    ramp.receiveShadow = true;
    rampGroup.add(ramp);


    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    for (let side = -1; side <= 1; side += 2) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 53, 14.2),
        stripeMat
      );
      stripe.position.x = side * 17.5;
      rampGroup.add(stripe);
    }


    const arrowGeo = new THREE.ConeGeometry(3, 8, 3);
    const arrowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    const arrow = new THREE.Mesh(arrowGeo, arrowMat);
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(0, -8, 2);
    rampGroup.add(arrow);

    rampGroup.position.set(pos.x, pos.y, 7);
    rampGroup.rotation.z = pos.rot;
    scene.add(rampGroup);

    ramps.push({
      mesh: rampGroup,
      x: pos.x,
      y: pos.y,
      rotation: pos.rot,
      width: 36,
      length: 52,
      height: 14
    });
  });
}

function createPostbox() {
  postbox = new THREE.Group();

  const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.25, metalness: 0.05 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.85 });
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3 });

  const basePlatGeo = new THREE.CylinderGeometry(9, 10, 2, 8);
  const basePlat = new THREE.Mesh(basePlatGeo, metalMat);
  basePlat.position.z = 1;
  basePlat.rotation.x = Math.PI / 2;
  basePlat.castShadow = true;
  basePlat.receiveShadow = true;
  postbox.add(basePlat);


  const standGeo = new THREE.CylinderGeometry(1.5, 1.8, 14, 8);
  const stand = new THREE.Mesh(standGeo, metalMat);
  stand.position.z = 9;
  stand.rotation.x = Math.PI / 2;
  stand.castShadow = true;
  postbox.add(stand);

  const boxGeo = new THREE.BoxGeometry(9, 12, 10);
  const box = new THREE.Mesh(boxGeo, redMat);
  box.position.z = 21;
  box.castShadow = true;
  box.receiveShadow = true;
  postbox.add(box);

  const topGeo = new THREE.CylinderGeometry(6, 6, 9, 8, 1, false, 0, Math.PI);
  const topCap = new THREE.Mesh(topGeo, redMat);
  topCap.rotation.x = Math.PI / 2;
  topCap.rotation.z = Math.PI / 2;
  topCap.position.z = 26;
  topCap.castShadow = true;
  postbox.add(topCap);

  const slotGeo = new THREE.BoxGeometry(6, 0.5, 1.2);
  const slotMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
  const slot = new THREE.Mesh(slotGeo, slotMat);
  slot.position.set(0, 6.2, 23);
  postbox.add(slot);

  const flagGeo = new THREE.BoxGeometry(1, 1.8, 6);
  const flag = new THREE.Mesh(flagGeo, yellowMat);
  flag.position.set(5, -3, 24);
  postbox.add(flag);

  const heartGeo = createHeartShapeGeometry(0.4);
  const heartMat = new THREE.MeshStandardMaterial({
    color: 0xff2d55,
    emissive: 0xff1493,
    emissiveIntensity: 0.6,
    roughness: 0.15
  });
  const heart = new THREE.Mesh(heartGeo, heartMat);
  heart.position.set(0, 0, 30);
  heart.rotation.x = -Math.PI / 2;
  heart.rotation.z = -Math.PI / 4;
  postbox.add(heart);
  postbox.userData = { heartMesh: heart };

  const postGlow = new THREE.PointLight(0xff2d55, 1.2, 60);
  postGlow.position.set(0, 0, 25);
  postbox.add(postGlow);

  scene.add(postbox);

  groundEnvelope = new THREE.Group();
  groundEnvelope.position.set(0, -60, 0);


  const envBaseGeo = new THREE.BoxGeometry(26, 18, 0.6);
  const envBaseMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0 });
  const envBase = new THREE.Mesh(envBaseGeo, envBaseMat);
  envBase.receiveShadow = true;
  groundEnvelope.add(envBase);

  const borderGeo1 = new THREE.BoxGeometry(26.4, 0.8, 0.8);
  const borderGeo2 = new THREE.BoxGeometry(0.8, 18.4, 0.8);
  const borderMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });

  const borderTop = new THREE.Mesh(borderGeo1, borderMat);
  borderTop.position.y = 9;
  groundEnvelope.add(borderTop);

  const borderBottom = new THREE.Mesh(borderGeo1, borderMat);
  borderBottom.position.y = -9;
  groundEnvelope.add(borderBottom);

  const borderLeft = new THREE.Mesh(borderGeo2, borderMat);
  borderLeft.position.x = -13;
  groundEnvelope.add(borderLeft);

  const borderRight = new THREE.Mesh(borderGeo2, borderMat);
  borderRight.position.x = 13;
  groundEnvelope.add(borderRight);

  const sealGeo = createHeartShapeGeometry(0.18);
  const sealMat = new THREE.MeshStandardMaterial({ color: 0xff2d55, roughness: 0.1 });
  const seal = new THREE.Mesh(sealGeo, sealMat);
  seal.position.set(0, 0, 0.6);
  seal.rotation.x = -Math.PI / 2;
  seal.rotation.z = -Math.PI / 4;
  groundEnvelope.add(seal);
  groundEnvelope.userData = { sealMesh: seal };

  const ringGeo = new THREE.RingGeometry(17, 18.2, 24);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xff477e, side: THREE.DoubleSide, transparent: true, opacity: 0.25 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.z = 0.1;
  groundEnvelope.add(ring);

  const signLabelGeo = new THREE.BoxGeometry(10, 3, 0.2);
  const signLabelMat = new THREE.MeshStandardMaterial({ color: 0xff477e, roughness: 0.5 });
  const signLabel = new THREE.Mesh(signLabelGeo, signLabelMat);
  signLabel.position.set(0, -11, 0.1);
  groundEnvelope.add(signLabel);

  scene.add(groundEnvelope);
}

function createCar() {
  carGroup = new THREE.Group();

  carState = {
    speed: 0,
    maxSpeed: 2.5,
    boostSpeed: 5.2,
    angle: 0,
    steering: 0,
    lightsOn: true,
    z: 0,
    zVelocity: 0,
    isAirborne: false,
    wheels: [],
    suspensions: [],
    headlights: [],
    taillights: [],
    underglow: null,
    smokeTimer: 0,
    bodyTilt: 0,
    driftTrail: 0
  };

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xff477e, roughness: 0.12, metalness: 0.15 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.08, metalness: 0.95 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    roughness: 0.05,
    metalness: 0.6,
    transparent: true,
    opacity: 0.6
  });

  const underGeo = new THREE.BoxGeometry(24, 12, 2.5);
  const under = new THREE.Mesh(underGeo, darkMat);
  under.position.z = 1.25;
  under.castShadow = true;
  under.receiveShadow = true;
  carGroup.add(under);

  const bodyGeo = new THREE.BoxGeometry(22, 10.5, 4);
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.z = 4.5;
  body.castShadow = true;
  body.receiveShadow = true;
  carGroup.add(body);

  const bumperFGeo = new THREE.BoxGeometry(3, 11.5, 3.5);
  const bumperF = new THREE.Mesh(bumperFGeo, bodyMat);
  bumperF.position.set(12, 0, 3.8);
  bumperF.castShadow = true;
  carGroup.add(bumperF);

  const bumperRGeo = new THREE.BoxGeometry(2.5, 11, 3);
  const bumperR = new THREE.Mesh(bumperRGeo, bodyMat);
  bumperR.position.set(-12, 0, 4);
  bumperR.castShadow = true;
  carGroup.add(bumperR);

  const cabinGeo = new THREE.BoxGeometry(10, 9, 5);
  const cabin = new THREE.Mesh(cabinGeo, bodyMat);
  cabin.position.set(-2, 0, 9);
  cabin.castShadow = true;
  cabin.receiveShadow = true;
  carGroup.add(cabin);

  const windGeo = new THREE.BoxGeometry(0.4, 8.5, 5.2);
  const windshield = new THREE.Mesh(windGeo, glassMat);
  windshield.position.set(3.8, 0, 8.8);
  windshield.rotation.y = -0.35;
  carGroup.add(windshield);

  const rearWindGeo = new THREE.BoxGeometry(0.3, 8, 4.5);
  const rearWind = new THREE.Mesh(rearWindGeo, glassMat);
  rearWind.position.set(-7.5, 0, 9);
  rearWind.rotation.y = 0.2;
  carGroup.add(rearWind);

  for (let side = -1; side <= 1; side += 2) {
    const sideWindGeo = new THREE.BoxGeometry(9, 0.3, 3.5);
    const sideWind = new THREE.Mesh(sideWindGeo, glassMat);
    sideWind.position.set(-2, side * 4.6, 9.5);
    carGroup.add(sideWind);
  }

  const rackGeo = new THREE.BoxGeometry(6, 8, 0.4);
  const rack = new THREE.Mesh(rackGeo, chromeMat);
  rack.position.set(-2, 0, 11.8);
  carGroup.add(rack);

  for (let j = -1; j <= 1; j += 2) {
    const rackBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.35, 1.5),
      chromeMat
    );
    rackBar.position.set(-2 + j * 2.5, 0, 11.3);
    carGroup.add(rackBar);
  }

  const headlightGeo = new THREE.CylinderGeometry(0.9, 1.1, 0.6, 8);
  for (let i = 0; i < 2; i++) {
    const hl = new THREE.Mesh(headlightGeo, new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffcc,
      emissiveIntensity: 1,
      roughness: 0.1
    }));
    hl.rotation.x = Math.PI / 2;
    hl.position.set(13.2, i === 0 ? -3.5 : 3.5, 4.5);
    carGroup.add(hl);
  }

  for (let i = 0; i < 2; i++) {
    const spot = new THREE.SpotLight(0xfff5cc, 2, 300, Math.PI / 5, 0.4, 1);
    spot.position.set(13.5, i === 0 ? -3.5 : 3.5, 4.5);
    spot.castShadow = true;
    spot.shadow.mapSize.set(512, 512);

    const target = new THREE.Object3D();
    target.position.set(60, i === 0 ? -3.5 : 3.5, 2);
    carGroup.add(target);
    spot.target = target;
    carGroup.add(spot);
    carState.headlights.push(spot);
  }

  const tailGeo = new THREE.BoxGeometry(0.4, 1.8, 1.2);
  for (let i = 0; i < 2; i++) {
    const tail = new THREE.Mesh(tailGeo, new THREE.MeshStandardMaterial({
      color: 0xff0000,
      emissive: 0xff0000,
      emissiveIntensity: 0.5,
      roughness: 0.3
    }));
    tail.position.set(-13, i === 0 ? -3.8 : 3.8, 4.5);
    carGroup.add(tail);
    carState.taillights.push(tail);
  }

  const pipeGeo = new THREE.CylinderGeometry(0.6, 0.7, 3, 8);
  const pipe = new THREE.Mesh(pipeGeo, chromeMat);
  pipe.position.set(-13, -3.5, 2.2);
  pipe.rotation.z = Math.PI / 2;
  carGroup.add(pipe);

  const underglow = new THREE.PointLight(0xff477e, 1.5, 35);
  underglow.position.set(0, 0, 0.5);
  carGroup.add(underglow);
  carState.underglow = underglow;

  const archGeo = new THREE.BoxGeometry(7.5, 14, 2);
  const frontArch = new THREE.Mesh(archGeo, darkMat);
  frontArch.position.set(7, 0, 1.5);
  carGroup.add(frontArch);
  const rearArch = new THREE.Mesh(archGeo, darkMat);
  rearArch.position.set(-7, 0, 1.5);
  carGroup.add(rearArch);

  const wheelPositions = [
    { x: 7.5, y: 6.5, z: 2.2 },
    { x: 7.5, y: -6.5, z: 2.2 },
    { x: -7.5, y: 6.5, z: 2.2 },
    { x: -7.5, y: -6.5, z: 2.2 }
  ];

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.95 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.08, metalness: 0.9 });
  const spokeMat = new THREE.MeshStandardMaterial({ color: 0xff477e, roughness: 0.2, metalness: 0.3 });

  wheelPositions.forEach((pos, idx) => {
    const springGeo = new THREE.CylinderGeometry(0.4, 0.5, 4, 6);
    const springMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.15 });
    const spring = new THREE.Mesh(springGeo, springMat);
    spring.rotation.x = Math.PI / 2;
    spring.position.set(pos.x, pos.y * 0.65, pos.z + 1.5);
    carGroup.add(spring);
    carState.suspensions.push(spring);

    const wheelAssembly = new THREE.Group();
    wheelAssembly.position.set(pos.x, pos.y, pos.z);

    const tireGeo = new THREE.TorusGeometry(2.6, 1.1, 10, 16);
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    wheelAssembly.add(tire);

    const outerRimGeo = new THREE.TorusGeometry(2.6, 0.2, 6, 16);
    const outerRim = new THREE.Mesh(outerRimGeo, rimMat);
    outerRim.rotation.x = Math.PI / 2;
    wheelAssembly.add(outerRim);

    const hubGeo = new THREE.CylinderGeometry(1.4, 1.4, 0.5, 8);
    const hub = new THREE.Mesh(hubGeo, rimMat);
    hub.rotation.x = Math.PI / 2;
    wheelAssembly.add(hub);

    const rimsGroup = new THREE.Group();
    for (let k = 0; k < 5; k++) {
      const sGeo = new THREE.BoxGeometry(0.45, 0.45, 2.2);
      const spoke = new THREE.Mesh(sGeo, spokeMat);
      const angle = (k * Math.PI * 2) / 5;
      spoke.position.set(Math.cos(angle) * 1.1, 0, Math.sin(angle) * 1.1);
      spoke.rotation.y = angle;
      rimsGroup.add(spoke);
    }
    wheelAssembly.add(rimsGroup);

    const capGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.6, 6);
    const cap = new THREE.Mesh(capGeo, spokeMat);
    cap.rotation.x = Math.PI / 2;
    wheelAssembly.add(cap);

    carGroup.add(wheelAssembly);
    carState.wheels.push({
      mesh: wheelAssembly,
      baseY: pos.y,
      baseZ: pos.z,
      rims: rimsGroup
    });
  });

  carGroup.position.set(0, -90, 0);
  scene.add(carGroup);
}

function createLetterBlocks() {
  const letters = ['I', 'L', 'O', 'V', 'E', 'Y', 'O', 'U'];
  const colors = [0xff2d55, 0xff477e, 0xff6b9d, 0xff85b1, 0xff9ec5, 0xffa4b6, 0xffb7c5, 0xffcdd5];

  letters.forEach((char, index) => {
    const blockMat = new THREE.MeshStandardMaterial({
      color: colors[index], roughness: 0.15, metalness: 0.05, flatShading: true
    });
    const letterGroup = new THREE.Group();

    if (char === 'I') {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 12), blockMat);
      bar.position.z = 6;
      letterGroup.add(bar);
      const topC = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 3), blockMat);
      topC.position.z = 10.5;
      letterGroup.add(topC);
      const botC = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 3), blockMat);
      botC.position.z = 1.5;
      letterGroup.add(botC);
    } else if (char === 'L') {
      const v = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 12), blockMat);
      v.position.z = 6; letterGroup.add(v);
      const h = new THREE.Mesh(new THREE.BoxGeometry(7, 3, 3), blockMat);
      h.position.set(2, 0, 1.5); letterGroup.add(h);
    } else if (char === 'O') {
      const left = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 12), blockMat);
      left.position.set(-3.5, 0, 6); letterGroup.add(left);
      const right = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 12), blockMat);
      right.position.set(3.5, 0, 6); letterGroup.add(right);
      const top = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 3), blockMat);
      top.position.set(0, 0, 10.5); letterGroup.add(top);
      const bot = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 3), blockMat);
      bot.position.set(0, 0, 1.5); letterGroup.add(bot);
    } else if (char === 'V') {
      const barL = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 12), blockMat);
      barL.position.set(-2.5, 0, 6.5); barL.rotation.y = -Math.PI / 10; letterGroup.add(barL);
      const barR = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 12), blockMat);
      barR.position.set(2.5, 0, 6.5); barR.rotation.y = Math.PI / 10; letterGroup.add(barR);
    } else if (char === 'E') {
      const vert = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 12), blockMat);
      vert.position.z = 6; letterGroup.add(vert);
      for (let j = 0; j < 3; j++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 2.5), blockMat);
        bar.position.set(2.2, 0, 1.25 + j * 4.75); letterGroup.add(bar);
      }
    } else if (char === 'Y') {
      const stem = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 6), blockMat);
      stem.position.set(0, 0, 3); letterGroup.add(stem);
      const brL = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 7.5), blockMat);
      brL.position.set(-2.2, 0, 9); brL.rotation.y = -Math.PI / 8; letterGroup.add(brL);
      const brR = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 7.5), blockMat);
      brR.position.set(2.2, 0, 9); brR.rotation.y = Math.PI / 8; letterGroup.add(brR);
    } else if (char === 'U') {
      const left = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 9.5), blockMat);
      left.position.set(-3, 0, 7.25); letterGroup.add(left);
      const right = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 9.5), blockMat);
      right.position.set(3, 0, 7.25); letterGroup.add(right);
      const bot = new THREE.Mesh(new THREE.BoxGeometry(9, 3, 3), blockMat);
      bot.position.set(0, 0, 1.5); letterGroup.add(bot);
    }

    let px, py;
    if (index === 0) {
      px = 2; py = 15;
    } else if (index < 5) {
      px = 16 + (index - 1) * 14; py = 15;
    } else {
      px = 23 + (index - 5) * 14; py = 0;
    }

    letterGroup.position.set(px, py, 0);
    letterGroup.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    scene.add(letterGroup);
    letterBlocks.push({
      mesh: letterGroup, char, radius: 7,
      x: px, y: py, z: 0,
      vx: 0, vy: 0, vz: 0,
      rotX: 0, rotY: 0, rotZ: 0,
      rotVx: 0, rotVy: 0, rotVz: 0,
      hit: false
    });
  });

  const heartGeo = createHeartShapeGeometry(1.3);
  const heartMat = new THREE.MeshStandardMaterial({
    color: 0xff2d55, emissive: 0xff0040, emissiveIntensity: 0.25,
    roughness: 0.1, metalness: 0.05, flatShading: true
  });
  const bigHeart = new THREE.Mesh(heartGeo, heartMat);
  bigHeart.rotation.x = -Math.PI / 2;
  bigHeart.rotation.z = -Math.PI / 4;
  const hx = 65;
  const hy = 0;
  bigHeart.position.set(hx, hy, 6.2);
  bigHeart.castShadow = true;
  scene.add(bigHeart);

  letterBlocks.push({
    mesh: bigHeart, char: '❤️', radius: 7,
    x: hx, y: hy, z: 6.2,
    vx: 0, vy: 0, vz: 0,
    rotX: 0, rotY: 0, rotZ: 0,
    rotVx: 0, rotVy: 0, rotVz: 0,
    hit: false,
    isHeart: true
  });

  window._bigHeart = bigHeart;
}

function createHeartShapeGeometry(s) {
  const shape = new THREE.Shape();
  shape.moveTo(2.5 * s, 2.5 * s);
  shape.bezierCurveTo(2.5 * s, 2.5 * s, 2 * s, 0, 0, 0);
  shape.bezierCurveTo(-3 * s, 0, -3 * s, 3.5 * s, -3 * s, 3.5 * s);
  shape.bezierCurveTo(-3 * s, 5.5 * s, -1.5 * s, 7.7 * s, 2.5 * s, 9.5 * s);
  shape.bezierCurveTo(6 * s, 7.7 * s, 8 * s, 5.5 * s, 8 * s, 3.5 * s);
  shape.bezierCurveTo(8 * s, 3.5 * s, 8 * s, 0, 5 * s, 0);
  shape.bezierCurveTo(3.5 * s, 0, 2.5 * s, 2.5 * s, 2.5 * s, 2.5 * s);

  const depth = 3.5 * s;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth, bevelEnabled: true,
    bevelSegments: 2, steps: 1,
    bevelSize: 0.25 * s, bevelThickness: 0.25 * s,
  });
  geo.center();
  return geo;
}

function createPineTree(color) {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.95 });
  const leavesMat = new THREE.MeshStandardMaterial({ color, roughness: 0.8, flatShading: true });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.6, 10, 6), trunkMat);
  trunk.position.z = 5;
  trunk.rotation.x = Math.PI / 2;
  trunk.castShadow = true;
  group.add(trunk);

  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(8 - i * 2, 9, 6), leavesMat);
    cone.position.z = 11 + i * 5.5;
    cone.rotation.x = Math.PI / 2;
    cone.castShadow = true;
    group.add(cone);
  }
  return group;
}

function createCherryTree(color) {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x544030, roughness: 0.95 });
  const leavesMat = new THREE.MeshStandardMaterial({ color, roughness: 0.75, flatShading: true });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.8, 13, 6), trunkMat);
  trunk.position.z = 6.5;
  trunk.rotation.x = Math.PI / 2;
  trunk.castShadow = true;
  group.add(trunk);

  const lobes = [
    { x: 0, y: 0, z: 16, r: 7 },
    { x: -3.5, y: 1.5, z: 18, r: 5.5 },
    { x: 3, y: -2, z: 17.5, r: 5.8 },
    { x: 1.5, y: 3.5, z: 19, r: 5 }
  ];

  lobes.forEach(l => {
    const lobe = new THREE.Mesh(new THREE.IcosahedronGeometry(l.r, 1), leavesMat);
    lobe.position.set(l.x, l.y, l.z);
    lobe.castShadow = true;
    group.add(lobe);
  });
  return group;
}

function createGiftBox() {
  const group = new THREE.Group();
  const hue = Math.random();
  const boxColor = new THREE.Color().setHSL(hue, 0.7, 0.5);
  const ribColor = new THREE.Color().setHSL((hue + 0.15) % 1, 0.8, 0.6);

  const bodyMat = new THREE.MeshStandardMaterial({ color: boxColor, roughness: 0.25, metalness: 0.05 });
  const ribMat = new THREE.MeshStandardMaterial({ color: ribColor, roughness: 0.3 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(5.5, 5.5, 5.5), bodyMat);
  body.castShadow = true;
  group.add(body);

  const ribH = new THREE.Mesh(new THREE.BoxGeometry(5.7, 5.7, 1.2), ribMat);
  group.add(ribH);
  const ribV = new THREE.Mesh(new THREE.BoxGeometry(1.2, 5.7, 5.7), ribMat);
  group.add(ribV);

  // Bow
  const bowGeo = new THREE.TorusGeometry(1.1, 0.3, 4, 8);
  [-1, 1].forEach(side => {
    const bow = new THREE.Mesh(bowGeo, ribMat);
    bow.position.set(side * 0.8, 0, 3);
    bow.rotation.y = side * Math.PI / 4;
    group.add(bow);
  });

  return group;
}

function createFacetedHeart() {
  const group = new THREE.Group();
  const heartMat = new THREE.MeshStandardMaterial({
    color: 0xff2d55, roughness: 0.15, metalness: 0.05, flatShading: true
  });

  const cone = new THREE.Mesh(new THREE.ConeGeometry(3, 6, 5), heartMat);
  cone.position.z = -1;
  cone.rotation.x = -Math.PI / 2;
  group.add(cone);

  const lobeL = new THREE.Mesh(new THREE.IcosahedronGeometry(2, 0), heartMat);
  lobeL.position.set(-1.4, 0, 2);
  group.add(lobeL);

  const lobeR = new THREE.Mesh(new THREE.IcosahedronGeometry(2, 0), heartMat);
  lobeR.position.set(1.4, 0, 2);
  group.add(lobeR);

  return group;
}

function createBarrier() {
  const group = new THREE.Group();
  const redMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(3.8, 8, 3), redMat);
  base.castShadow = true;
  group.add(base);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(4, 8.2, 1), whiteMat);
  group.add(stripe);
  return group;
}

function createHouses() {
  const theme = THEMES[currentTheme];

  for (let i = 0; i < HOUSE_COUNT; i++) {
    const houseGroup = new THREE.Group();
    const houseColor = theme.houseColors[i % theme.houseColors.length];
    const houseMat = new THREE.MeshStandardMaterial({ color: houseColor, roughness: 0.6, flatShading: true });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x8b4513, roughness: 0.8, flatShading: true });
    const windowMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a, emissive: 0xfef08a, emissiveIntensity: 0.3, roughness: 0.2
    });

    const w = 12 + Math.random() * 8;
    const h = 10 + Math.random() * 8;
    const d = 10 + Math.random() * 6;

    const houseBody = new THREE.Mesh(new THREE.BoxGeometry(w, d, h), houseMat);
    houseBody.position.z = h / 2;
    houseBody.castShadow = true;
    houseBody.receiveShadow = true;
    houseGroup.add(houseBody);

    const roofGeo = new THREE.ConeGeometry(Math.max(w, d) * 0.75, 8, 4);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.rotation.x = Math.PI / 2;
    roof.rotation.z = Math.PI / 4;
    roof.position.z = h + 3.5;
    roof.castShadow = true;
    houseGroup.add(roof);

    for (let side = -1; side <= 1; side += 2) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.3, 2.5), windowMat);
      win.position.set(side * (w * 0.25), d / 2 + 0.2, h * 0.55);
      houseGroup.add(win);
    }

    const doorMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
    const door = new THREE.Mesh(new THREE.BoxGeometry(3, 0.3, 5), doorMat);
    door.position.set(0, d / 2 + 0.2, 2.5);
    houseGroup.add(door);

    let hx, hy;
    do {
      hx = (Math.random() - 0.5) * 1400;
      hy = (Math.random() - 0.5) * 1400;
    } while (hx * hx + hy * hy < 16000);

    houseGroup.position.set(hx, hy, 0);
    houseGroup.rotation.z = Math.random() * Math.PI * 2;

    scene.add(houseGroup);
    houses.push(houseGroup);

    obstacles.push({
      mesh: houseGroup,
      type: 'house',
      radius: Math.max(w, d) * 0.6,
      wobble: 0, wobbleSpeed: 0,
      baseRotX: 0, baseRotY: 0
    });
  }
}

function populateWorld() {
  const theme = THEMES[currentTheme];

  for (let i = 0; i < TREE_COUNT; i++) {
    const isPine = Math.random() > 0.4;
    const treeColor = theme.treeColors[Math.floor(Math.random() * theme.treeColors.length)];
    const tree = isPine ? createPineTree(treeColor) : createCherryTree(treeColor);

    let x, y;
    do {
      x = (Math.random() - 0.5) * 1800;
      y = (Math.random() - 0.5) * 1800;
    } while (x * x + y * y < 9000);

    const scale = 0.7 + Math.random() * 0.6;
    tree.position.set(x, y, 0);
    tree.scale.set(scale, scale, scale);
    tree.rotation.z = Math.random() * Math.PI * 2;
    scene.add(tree);

    obstacles.push({
      mesh: tree, type: 'tree',
      radius: 6.5 * scale,
      wobble: 0, wobbleSpeed: 0,
      baseRotX: tree.rotation.x, baseRotY: tree.rotation.y
    });
  }

  for (let i = 0; i < BARRIER_COUNT; i++) {
    const barrier = createBarrier();
    const x = (Math.random() - 0.5) * 1400;
    const y = (Math.random() - 0.5) * 1400;
    barrier.position.set(x, y, 1.5);
    barrier.rotation.z = Math.random() * Math.PI * 2;
    scene.add(barrier);
    obstacles.push({
      mesh: barrier, type: 'barrier',
      radius: 4.5, wobble: 0, wobbleSpeed: 0
    });
  }

  for (let i = 0; i < ITEM_COUNT; i++) {
    spawnItem(false);
  }

  createSignposts();
}

function createSignposts() {
  const signMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 });
  const postMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 });

  const positions = [
    { x: 80, y: 80 }, { x: -120, y: 90 },
    { x: 150, y: -130 }, { x: -180, y: -150 }
  ];

  positions.forEach(pos => {
    const group = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 12, 6), postMat);
    pole.position.z = 6;
    pole.rotation.x = Math.PI / 2;
    pole.castShadow = true;
    group.add(pole);

    const sign = new THREE.Mesh(new THREE.BoxGeometry(8, 0.5, 4), signMat);
    sign.position.set(2, 0, 13);
    sign.castShadow = true;
    group.add(sign);

    group.position.set(pos.x, pos.y, 0);
    group.rotation.z = Math.random() * Math.PI * 2;
    scene.add(group);
  });
}

function spawnItem(nearCar) {
  const isHeart = Math.random() > 0.45;
  const item = isHeart ? createFacetedHeart() : createGiftBox();

  let x, y;
  if (nearCar && carGroup) {
    const a = Math.random() * Math.PI * 2;
    const d = 120 + Math.random() * 260;
    x = carGroup.position.x + Math.cos(a) * d;
    y = carGroup.position.y + Math.sin(a) * d;
  } else {
    x = (Math.random() - 0.5) * 1600;
    y = (Math.random() - 0.5) * 1600;
  }

  x = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, x));
  y = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, y));

  item.position.set(x, y, 7);
  item.scale.set(1.2, 1.2, 1.2);
  scene.add(item);

  items.push({
    mesh: item, type: isHeart ? 'heart' : 'gift',
    baseZ: 7 + Math.random() * 2,
    phase: Math.random() * Math.PI * 2,
    rotSpeed: 0.015 + Math.random() * 0.02
  });
}

function createClouds() {
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.95, flatShading: true
  });

  for (let i = 0; i < CLOUD_COUNT; i++) {
    const cloud = new THREE.Group();
    const count = 3 + Math.floor(Math.random() * 5);
    for (let j = 0; j < count; j++) {
      const size = 7 + Math.random() * 12;
      const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(size, 1), cloudMat);
      sphere.position.set(
        (j - count / 2) * 9 + (Math.random() - 0.5) * 5,
        (Math.random() - 0.5) * 7,
        (Math.random() - 0.5) * 3
      );
      cloud.add(sphere);
    }
    cloud.position.set(
      (Math.random() - 0.5) * 2000,
      (Math.random() - 0.5) * 2000,
      70 + Math.random() * 50
    );
    scene.add(cloud);
    clouds.push({ mesh: cloud, speed: 0.08 + Math.random() * 0.1 });
  }
}

function addSkidMark(x, y) {
  if (skidMarks.length >= MAX_SKID_MARKS) {
    const oldest = skidMarks.shift();
    scene.remove(oldest);
  }

  const geo = new THREE.PlaneGeometry(1.8, 3.5);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x1e293b, transparent: true,
    opacity: 0.4, depthWrite: false
  });
  const mark = new THREE.Mesh(geo, mat);
  mark.position.set(x, y, 0.06);
  mark.rotation.z = -carState.angle;
  scene.add(mark);
  skidMarks.push(mark);
}

function emitSmoke(x, y, z) {
  const smoke = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.2, 0),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 })
  );
  smoke.position.set(x, y, z);
  scene.add(smoke);

  particles.push({
    mesh: smoke, type: 'smoke',
    scaleSpeed: 0.04, fadeSpeed: 0.015,
    vx: (Math.random() - 0.5) * 0.25,
    vy: (Math.random() - 0.5) * 0.25,
    vz: 0.15 + Math.random() * 0.2
  });
}

function emitExplosion(x, y, z, color) {
  const count = 18;
  const geo = new THREE.IcosahedronGeometry(0.8, 0);
  const mat = new THREE.MeshBasicMaterial({ color });

  for (let i = 0; i < count; i++) {
    const p = new THREE.Mesh(geo, mat);
    p.position.set(x, y, z);
    scene.add(p);

    const angle = Math.random() * Math.PI * 2;
    const speed = 0.6 + Math.random() * 1.6;
    particles.push({
      mesh: p, type: 'spark',
      fadeSpeed: 0.018 + Math.random() * 0.02,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      vz: (Math.random() - 0.2) * 1.4
    });
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.mesh.position.x += p.vx;
    p.mesh.position.y += p.vy;
    p.mesh.position.z += p.vz;

    if (p.type === 'smoke') {
      p.mesh.scale.addScalar(p.scaleSpeed);
      p.mesh.material.opacity -= p.fadeSpeed;
    } else {
      p.mesh.scale.subScalar(p.fadeSpeed);
      p.vz -= 0.04;
    }

    if (p.mesh.material.opacity <= 0 || p.mesh.scale.x <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
    }
  }
}

function handleCollisions() {
  const carRadius = 9;

  obstacles.forEach(obs => {
    const dx = carGroup.position.x - obs.mesh.position.x;
    const dy = carGroup.position.y - obs.mesh.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const minDist = carRadius + obs.radius;

    if (dist < minDist) {
      const overlap = minDist - dist;
      const nx = dist > 0.01 ? (dx / dist) : 0;
      const ny = dist > 0.01 ? (dy / dist) : 1;

      carGroup.position.x += nx * overlap;
      carGroup.position.y += ny * overlap;
      carState.speed = -carState.speed * 0.4;

      cameraShake.intensity = Math.min(3, Math.abs(carState.speed) * 0.8);

      obs.wobble = 0.4;
      obs.wobbleSpeed = 0.6;
    }
  });

  obstacles.forEach(obs => {
    if (obs.wobble > 0) {
      obs.wobble *= 0.92;
      obs.wobbleSpeed += 0.8;
      const angle = Math.sin(obs.wobbleSpeed) * obs.wobble;
      obs.mesh.rotation.x = (obs.baseRotX || 0) + angle;
      obs.mesh.rotation.y = (obs.baseRotY || 0) + angle;
      if (obs.wobble < 0.01) {
        obs.wobble = 0;
        obs.mesh.rotation.x = obs.baseRotX || 0;
        obs.mesh.rotation.y = obs.baseRotY || 0;
      }
    }
  });

  letterBlocks.forEach(block => {
    const dx = carGroup.position.x - block.mesh.position.x;
    const dy = carGroup.position.y - block.mesh.position.y;
    const dz = carState.z - block.mesh.position.z;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const minDist = carRadius + block.radius;

    if (dist < minDist) {
      const overlap = minDist - dist;
      const nx = dist > 0.01 ? (dx / dist) : 0;
      const ny = dist > 0.01 ? (dy / dist) : -1;

      block.mesh.position.x -= nx * overlap * 0.6;
      block.mesh.position.y -= ny * overlap * 0.6;

      const force = Math.max(2, Math.abs(carState.speed) * 1.6);
      block.vx = -nx * force;
      block.vy = -ny * force;
      block.vz = 0.6 + Math.random() * force * 0.5;

      block.rotVx = (Math.random() - 0.5) * 0.3 * force;
      block.rotVy = (Math.random() - 0.5) * 0.3 * force;
      block.rotVz = (Math.random() - 0.5) * 0.25 * force;

      block.hit = true;
      const allLettersHit = letterBlocks.every(b => b.hit);
      if (allLettersHit) {
        updateQuest('spelledLove', true);
      }

      carState.speed *= 0.65;
      cameraShake.intensity = 2;
    }
  });

  const dxP = carGroup.position.x - postbox.position.x;
  const dyP = carGroup.position.y - postbox.position.y;
  const distP = Math.sqrt(dxP * dxP + dyP * dyP);

  if (distP < 16) {
    const overlap = 16 - distP;
    const nx = distP > 0.01 ? (dxP / distP) : 0;
    const ny = distP > 0.01 ? (dyP / distP) : -1;

    carGroup.position.x += nx * overlap;
    carGroup.position.y += ny * overlap;
    carState.speed = -carState.speed * 0.35;
    cameraShake.intensity = 1.5;
  }

  if (groundEnvelope) {
    const dxE = carGroup.position.x - groundEnvelope.position.x;
    const dyE = carGroup.position.y - groundEnvelope.position.y;
    const distE = Math.sqrt(dxE * dxE + dyE * dyE);

    if (distE < 18) {
      if (!modalActive && modalCooldown <= 0) {
        updateQuest('postbox', true);
        openModal();
      }
    }
  }
}

function updateLetterBlocks() {
  letterBlocks.forEach(block => {
    block.mesh.position.x += block.vx;
    block.mesh.position.y += block.vy;
    block.mesh.position.z += block.vz;

    block.vx *= 0.94;
    block.vy *= 0.94;

    if (block.mesh.position.z > 0) {
      block.vz -= 0.2;
    } else {
      block.mesh.position.z = 0;
      block.vz = 0;
    }

    block.mesh.rotation.x += block.rotVx;
    block.mesh.rotation.y += block.rotVy;
    block.mesh.rotation.z += block.rotVz;

    block.rotVx *= 0.92;
    block.rotVy *= 0.92;
    block.rotVz *= 0.92;

    block.mesh.position.x = Math.max(-WORLD_BOUND + 20, Math.min(WORLD_BOUND - 20, block.mesh.position.x));
    block.mesh.position.y = Math.max(-WORLD_BOUND + 20, Math.min(WORLD_BOUND - 20, block.mesh.position.y));
  });
}

function handleRampInteraction() {
  let onAnyRamp = false;

  ramps.forEach(ramp => {
    const dx = carGroup.position.x - ramp.x;
    const dy = carGroup.position.y - ramp.y;

    const cosR = Math.cos(-ramp.rotation);
    const sinR = Math.sin(-ramp.rotation);
    const rx = dx * cosR - dy * sinR;
    const ry = dx * sinR + dy * cosR;

    const halfW = ramp.width / 2;
    const halfL = ramp.length / 2;

    if (Math.abs(rx) < halfW && Math.abs(ry) < halfL) {
      onAnyRamp = true;
      const normalizedY = (ry + halfL) / ramp.length;
      const targetZ = normalizedY * ramp.height;

      if (carState.z <= targetZ + 2) {
        carState.z = targetZ;
        carState.zVelocity = 0;
        carState.isAirborne = false;
      }
    }
  });

  if (!onAnyRamp) {
    if (carState.z > 0) {
      carState.zVelocity -= 0.22;
      carState.z += carState.zVelocity;
      carState.isAirborne = true;
    } else {
      if (carState.isAirborne) {
        carState.isAirborne = false;
        carState.z = 0;
        carState.zVelocity = 0;

        carGroup.scale.set(1.15, 1.15, 0.75);
        setTimeout(() => carGroup.scale.set(1, 1, 1), 150);
        emitExplosion(carGroup.position.x, carGroup.position.y, 0, 0xd97706);
        cameraShake.intensity = 2.5;

        updateQuest('rampJump', true);
      }
    }
  }

  carGroup.position.z = carState.z;

  carState.wheels.forEach(w => {
    if (carState.z > 0.1) {
      w.mesh.position.z = w.baseZ - 1.2;
    } else if (!carState.isAirborne && carGroup.scale.z < 0.9) {
      w.mesh.position.z = w.baseZ + 0.8;
    } else {
      w.mesh.position.z = w.baseZ;
    }
  });

  carState.suspensions.forEach(spring => {
    if (carState.z > 0.1) {
      spring.scale.y = 1.3;
    } else if (!carState.isAirborne && carGroup.scale.z < 0.9) {
      spring.scale.y = 0.75;
    } else {
      spring.scale.y = 1.0;
    }
  });
}

function checkItemCollisions() {
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    const dx = carGroup.position.x - item.mesh.position.x;
    const dy = carGroup.position.y - item.mesh.position.y;
    const dz = carState.z - item.mesh.position.z;
    const distSq = dx * dx + dy * dy + dz * dz;

    if (distSq < 250) {
      collectItem(item, i);
    }
  }
}

function collectItem(item, index) {
  scene.remove(item.mesh);
  items.splice(index, 1);

  const color = item.type === 'heart' ? 0xff2d55 : 0xffcc00;
  emitExplosion(item.mesh.position.x, item.mesh.position.y, item.mesh.position.z, color);

  score++;
  document.getElementById('score-count').textContent = score;

  const scoreIcon = document.getElementById('heart-icon');
  if (scoreIcon) scoreIcon.textContent = item.type === 'heart' ? '💖' : '🎁';

  if (item.type === 'gift') {
    updateQuest('giftsCollected', questState.giftsCollected + 1);
  } else if (item.type === 'heart') {
    updateQuest('heartsCollected', questState.heartsCollected + 1);
  }

  showScorePopup(item.type === 'heart' ? '+1 💖' : '+1 🎁');
  checkMilestones();
  spawnItem(true);
}

function showScorePopup(text) {
  const popup = document.createElement('div');
  popup.className = 'score-popup';
  popup.textContent = text;
  popup.style.left = `${window.innerWidth / 2 + (Math.random() - 0.5) * 120}px`;
  popup.style.top = `${window.innerHeight / 2 - 20}px`;
  document.body.appendChild(popup);
  setTimeout(() => popup.remove(), 1200);
}

function checkMilestones() {
  for (let i = MILESTONES.length - 1; i >= 0; i--) {
    if (score >= MILESTONES[i].score && i > lastMilestone) {
      lastMilestone = i;
      showMilestone(MILESTONES[i].msg);
      break;
    }
  }
}

function showMilestone(msg) {
  const el = document.getElementById('milestone-msg');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 3000);
}

function openModal() {
  modalActive = true;
  document.getElementById('love-modal').classList.add('active');
  carState.speed = 0;
  keys = {};
}

function closeModal() {
  modalActive = false;
  document.getElementById('love-modal').classList.remove('active');
  modalCooldown = 3.0;
}

function setupModalEvents() {
  document.getElementById('close-modal').addEventListener('click', closeModal);
  document.getElementById('save-modal-btn').addEventListener('click', closeModal);
}

function applyTheme(index) {
  currentTheme = index;
  const t = THEMES[index];

  scene.fog = new THREE.FogExp2(t.fogColor, t.fogDensity);
  renderer.setClearColor(t.fogColor);
  groundMaterial.color.setHex(t.groundColor);
  hemiLight.color.setHex(t.ambientColor);
  hemiLight.groundColor.setHex(t.shadowColor);
  dirLight.color.setHex(t.sunColor);
  ambientLight.color.setHex(t.ambientColor);

  if (gridHelper) {
    gridHelper.material.opacity = index === 4 ? 0.08 : 0.03;
  }

  showWorldToast(t.name);
}

function showWorldToast(name) {
  const toast = document.getElementById('world-toast');
  toast.textContent = name;
  toast.classList.add('show');
  clearTimeout(worldToastTimer);
  worldToastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}

function setupKeyboard() {
  document.addEventListener('keydown', (e) => {
    if (modalActive) return;
    keys[e.keyCode] = true;
    e.preventDefault();

    if (e.keyCode >= 49 && e.keyCode <= 54) {
      const themeIdx = e.keyCode - 49;
      if (themeIdx < THEMES.length) {
        applyTheme(themeIdx);
      }
    }
  });

  document.addEventListener('keyup', (e) => {
    keys[e.keyCode] = false;
    e.preventDefault();
  });
}

function setupTouchControls() {
  const btnLeft = document.getElementById('btn-left');
  const btnRight = document.getElementById('btn-right');
  const btnGas = document.getElementById('btn-gas');
  const btnReverse = document.getElementById('btn-reverse');

  if (!btnLeft || !btnRight || !btnGas || !btnReverse) return;

  btnLeft.addEventListener('touchstart', (e) => { e.preventDefault(); keys[37] = true; }, { passive: false });
  btnLeft.addEventListener('touchend', (e) => { e.preventDefault(); keys[37] = false; }, { passive: false });
  btnRight.addEventListener('touchstart', (e) => { e.preventDefault(); keys[39] = true; }, { passive: false });
  btnRight.addEventListener('touchend', (e) => { e.preventDefault(); keys[39] = false; }, { passive: false });

  btnGas.addEventListener('touchstart', (e) => { e.preventDefault(); keys[38] = true; }, { passive: false });
  btnGas.addEventListener('touchend', (e) => { e.preventDefault(); keys[38] = false; }, { passive: false });
  btnReverse.addEventListener('touchstart', (e) => { e.preventDefault(); keys[40] = true; }, { passive: false });
  btnReverse.addEventListener('touchend', (e) => { e.preventDefault(); keys[40] = false; }, { passive: false });

  const lightBtn = document.getElementById('mobile-light-btn');
  if (lightBtn) {
    lightBtn.addEventListener('click', () => {
      carState.lightsOn = !carState.lightsOn;
      carState.headlights.forEach(l => { l.intensity = carState.lightsOn ? 2 : 0; });
    });
  }
}

function setupResize() {
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);

    const slCanvas = document.getElementById('speed-lines');
    if (slCanvas) {
      slCanvas.width = window.innerWidth;
      slCanvas.height = window.innerHeight;
    }
  });
}

function setupSplash() {
  const splash = document.getElementById('splash');

  setTimeout(() => {
    if (splash) {
      splash.classList.add('hidden');
      setTimeout(() => { if (splash.parentNode) splash.remove(); }, 1200);
    }
    gameStarted = true;
  }, 1600);

  window.addEventListener('mousemove', (e) => {
    targetParallaxX = (e.clientX / window.innerWidth - 0.5) * 18;
    targetParallaxY = -(e.clientY / window.innerHeight - 0.5) * 18;
  });

  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      targetParallaxX = (e.touches[0].clientX / window.innerWidth - 0.5) * 18;
      targetParallaxY = -(e.touches[0].clientY / window.innerHeight - 0.5) * 18;
    }
  });
}

function drawSpeedLines(speedRatio) {
  const canvas = document.getElementById('speed-lines');
  if (!canvas) return;

  if (canvas.width !== window.innerWidth) canvas.width = window.innerWidth;
  if (canvas.height !== window.innerHeight) canvas.height = window.innerHeight;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (speedRatio < 0.5) {
    canvas.style.opacity = '0';
    return;
  }

  canvas.style.opacity = String(Math.min(0.3, (speedRatio - 0.5) * 0.6));

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const lineCount = Math.floor(speedRatio * 20);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.lineWidth = 1.5;

  for (let i = 0; i < lineCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const innerR = 100 + Math.random() * 200;
    const outerR = innerR + 80 + Math.random() * 200;

    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
    ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
    ctx.stroke();
  }
}

function updateCar() {
  if (!gameStarted || modalActive) return;

  const steerPower = 0.0008;

  if (keys[39] || keys[68]) {
    carState.steering = Math.min(carState.steering + steerPower, 0.015);
  } else if (keys[37] || keys[65]) {
    carState.steering = Math.max(carState.steering - steerPower, -0.015);
  } else {
    carState.steering *= 0.88;
  }

  const isBoost = keys[16];
  const effectiveMax = isBoost ? carState.boostSpeed : carState.maxSpeed;
  const accelRate = isBoost ? 0.12 : 0.045;

  if (keys[38] || keys[87]) {
    carState.speed += carState.speed < effectiveMax ? accelRate : 0;
  } else if (keys[40] || keys[83]) {
    carState.speed -= carState.speed > -effectiveMax / 2 ? accelRate : 0;
  } else {
    carState.speed *= 0.96;
  }

  carState.speed *= 1 - Math.abs(carState.steering / 1.6);
  carState.angle += carState.steering * carState.speed;

  const targetTilt = carState.steering * carState.speed * 12;
  carState.bodyTilt += (targetTilt - carState.bodyTilt) * 0.1;

  carState.wheels.forEach((w, idx) => {
    w.mesh.rotation.y += 0.14 * carState.speed;
    if (idx < 2) {
      w.mesh.rotation.z = carState.steering * 45;
    }
  });

  const xdir = carState.speed * Math.cos(carState.angle);
  const ydir = carState.speed * Math.sin(carState.angle);

  carGroup.position.x += xdir;
  carGroup.position.y -= ydir;
  carGroup.rotation.z = -carState.angle;

  const accel = keys[38] || keys[87] ? 1 : (keys[40] || keys[83] ? -1 : 0);

  if (Math.abs(carState.steering) > 0.007 && Math.abs(carState.speed) > 1.5 && carState.z < 0.5) {
    const rlPos = new THREE.Vector3(-7.5, 6.5, 0);
    rlPos.applyMatrix4(carGroup.matrixWorld);
    addSkidMark(rlPos.x, rlPos.y);

    const rrPos = new THREE.Vector3(-7.5, -6.5, 0);
    rrPos.applyMatrix4(carGroup.matrixWorld);
    addSkidMark(rrPos.x, rrPos.y);

    carState.smokeTimer += 1;
    if (carState.smokeTimer >= 3) {
      carState.smokeTimer = 0;
      emitSmoke(rlPos.x, rlPos.y, 1);
      emitSmoke(rrPos.x, rrPos.y, 1);
    }
  }

  if (Math.abs(carState.speed) > 0.4) {
    carState.smokeTimer += 1;
    if (carState.smokeTimer >= 7) {
      carState.smokeTimer = 0;
      const p = new THREE.Vector3(-13, -3.5, 2.2);
      p.applyMatrix4(carGroup.matrixWorld);
      emitSmoke(p.x, p.y, p.z);
    }
  }

  if (carState.underglow) {
    carState.underglow.intensity = 1.5 + Math.sin(globalTime * 5) * 0.4;
  }

  const braking = (keys[40] || keys[83]) || (!keys[38] && !keys[87] && Math.abs(carState.speed) > 0.5);
  carState.taillights.forEach(tl => {
    tl.material.emissiveIntensity = braking ? 1.2 : 0.3;
  });

  if (keys[76]) {
    keys[76] = false;
    carState.lightsOn = !carState.lightsOn;
    carState.headlights.forEach(l => { l.intensity = carState.lightsOn ? 2 : 0; });
  }
  const speedRatio = Math.abs(carState.speed) / carState.maxSpeed;
  drawSpeedLines(speedRatio);


  carGroup.position.x = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, carGroup.position.x));
  carGroup.position.y = Math.max(-WORLD_BOUND, Math.min(WORLD_BOUND, carGroup.position.y));

  handleCollisions();
  handleRampInteraction();
  checkItemCollisions();

  const CAM_OFF_X = -75;
  const CAM_OFF_Y = -75;
  const CAM_OFF_Z = 95;

  parallaxX += (targetParallaxX - parallaxX) * 0.05;
  parallaxY += (targetParallaxY - parallaxY) * 0.05;

  const targetCamX = carGroup.position.x + CAM_OFF_X + parallaxX;
  const targetCamY = carGroup.position.y + CAM_OFF_Y + parallaxY;
  const targetCamZ = CAM_OFF_Z + carState.z * 0.3 + (parallaxY * 0.5);

  camera.position.x += (targetCamX - camera.position.x) * 0.07;
  camera.position.y += (targetCamY - camera.position.y) * 0.07;
  camera.position.z += (targetCamZ - camera.position.z) * 0.07;

  if (cameraShake.intensity > 0) {
    camera.position.x += (Math.random() - 0.5) * cameraShake.intensity;
    camera.position.y += (Math.random() - 0.5) * cameraShake.intensity;
    cameraShake.intensity *= 0.85;
    if (cameraShake.intensity < 0.05) cameraShake.intensity = 0;
  }

  camera.lookAt(carGroup.position.x, carGroup.position.y + 16, carState.z + 2);
}


function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  globalTime += delta;

  if (modalCooldown > 0) modalCooldown -= delta;

  updateCar();
  updateLetterBlocks();
  updateParticles();

  clouds.forEach(c => {
    c.mesh.position.x += c.speed;
    if (c.mesh.position.x > 1100) {
      c.mesh.position.x = -1100;
      c.mesh.position.y = (Math.random() - 0.5) * 2000;
    }
  });

  if (postbox && postbox.userData.heartMesh) {
    postbox.userData.heartMesh.rotation.y += 0.03;
    postbox.userData.heartMesh.position.z = 30 + Math.sin(globalTime * 2.5) * 1;
  }

  if (groundEnvelope && groundEnvelope.userData.sealMesh) {
    groundEnvelope.userData.sealMesh.rotation.y += 0.02;
    groundEnvelope.userData.sealMesh.position.z = 0.6 + Math.sin(globalTime * 3) * 0.15;
  }

  letterBlocks.forEach(block => {
    if (block.isHeart && !block.hit) {
      block.mesh.position.z = 6.2 + Math.sin(globalTime * 1.8) * 1.5;
      block.mesh.rotation.y = Math.sin(globalTime * 0.8) * 0.06;
    }
  });

  items.forEach(item => {
    item.mesh.position.z = item.baseZ + Math.sin(globalTime * 2.2 + item.phase) * 1.8;
    item.mesh.rotation.z += item.rotSpeed;
  });

  if (carGroup) {
    dirLight.position.set(carGroup.position.x + 150, carGroup.position.y - 200, 280);
    dirLight.target = carGroup;
  }

  renderer.render(scene, camera);
}

document.addEventListener('DOMContentLoaded', init);
