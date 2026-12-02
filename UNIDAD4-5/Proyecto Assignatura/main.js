import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

// Rutas de tus dos imágenes (busca primero en ./assets/ y si no está, en la raíz ./)
const FOTO_1_SRC = './assets/foto1.jpg';
const FOTO_1_ALT = './foto1.jpg';
const FOTO_2_SRC = './assets/foto2.jpg';
const FOTO_2_ALT = './foto2.jpg';

// ============================================================================
// 0. INTERFAZ FLOTANTE NO INVASIVA (PLEGABLE, TRANSLÚCIDA Y FÁCIL DE USAR)
// ============================================================================
function initCleanInterface() {
  const styleTag = document.createElement('style');
  styleTag.textContent = `
    #welcome-overlay {
      position: fixed; inset: 0; background: rgba(11, 19, 43, 0.94); backdrop-filter: blur(12px);
      display: flex; flex-direction: column; justify-content: center; align-items: center;
      z-index: 100; text-align: center; padding: 24px; transition: opacity 0.8s ease;
    }
    #welcome-overlay.fade-out { opacity: 0; pointer-events: none; }

    .welcome-photos {
      display: flex; align-items: center; justify-content: center; gap: 26px;
      margin-bottom: 24px; flex-wrap: wrap;
    }
    .welcome-photo-frame {
      width: 128px; height: 128px; border-radius: 20px;
      background: #ffffff; padding: 6px;
      border: 3px solid #38bdf8;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45), 0 0 22px rgba(56, 189, 248, 0.5);
      display: flex; align-items: center; justify-content: center;
      overflow: hidden;
    }
    .welcome-photo-frame.round { border-radius: 50%; }
    .welcome-photo-frame img {
      width: 100%; height: 100%; object-fit: contain; border-radius: 14px;
    }
    .welcome-photo-frame.round img { border-radius: 50%; }

    .title-box { display: flex; align-items: center; gap: 12px; }
    .hud-photo-group { display: flex; align-items: center; gap: 8px; }
    .hud-photo-item {
      width: 42px; height: 42px; object-fit: contain;
      background: #ffffff; padding: 2px; border-radius: 8px;
      border: 1.5px solid #3b82f6; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.15);
    }
    .hud-photo-item.round { border-radius: 50%; }

    #welcome-title {
      font-size: clamp(1.8rem, 4vw, 3.1rem); font-weight: 800; color: #ffffff;
      text-shadow: 0 4px 24px rgba(56, 189, 248, 0.65); letter-spacing: 0.8px;
      transition: opacity 0.4s ease, transform 0.4s ease;
    }
    #welcome-subtitle { margin-top: 12px; font-size: 1rem; color: #93c5fd; font-weight: 600; }

    #ui-dock {
      position: fixed; bottom: 18px; left: 18px; z-index: 25;
      display: flex; flex-direction: column; gap: 8px; max-width: 330px;
    }
    .dock-toggle-row { display: flex; gap: 6px; align-items: center; }
    .dock-pill-btn {
      background: rgba(15, 23, 42, 0.82); backdrop-filter: blur(10px);
      color: #f8fafc; border: 1px solid rgba(56, 189, 248, 0.55);
      padding: 7px 12px; border-radius: 999px; font-size: 0.78rem; font-weight: 600;
      cursor: pointer; display: inline-flex; align-items: center; gap: 6px;
      box-shadow: 0 6px 18px rgba(0, 0, 0, 0.25); transition: 0.2s;
    }
    .dock-pill-btn:hover { background: rgba(30, 58, 138, 0.92); border-color: #38bdf8; color: #fff; }

    #keys-drawer {
      background: rgba(15, 23, 42, 0.78); backdrop-filter: blur(12px);
      border: 1px solid rgba(56, 189, 248, 0.4); border-radius: 14px; padding: 12px 14px;
      color: #f8fafc; box-shadow: 0 10px 28px rgba(0, 0, 0, 0.3);
      transition: all 0.25s ease;
    }
    #keys-drawer.collapsed { display: none; }
    .drawer-header {
      display: flex; justify-content: space-between; align-items: center;
      font-size: 0.74rem; color: #38bdf8; font-weight: 800; text-transform: uppercase;
      letter-spacing: 0.6px; margin-bottom: 8px; padding-bottom: 5px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.12);
    }
    .shortcut-grid {
      display: grid; grid-template-columns: 1fr 1fr; gap: 6px;
    }
    .shortcut-chip {
      background: rgba(30, 41, 59, 0.85); border: 1px solid rgba(148, 163, 184, 0.25);
      border-radius: 8px; padding: 6px 8px; color: #e2e8f0; font-size: 0.73rem;
      display: flex; align-items: center; gap: 6px; cursor: pointer; text-align: left;
      transition: 0.18s;
    }
    .shortcut-chip:hover {
      background: rgba(37, 99, 235, 0.55); border-color: #38bdf8; color: #ffffff;
    }
    .shortcut-chip kbd {
      background: #0f172a; color: #38bdf8; border: 1px solid #38bdf8;
      border-radius: 5px; padding: 1px 5px; font-family: Consolas, monospace;
      font-size: 0.7rem; font-weight: 700; flex-shrink: 0;
    }
    .move-hint {
      margin-top: 8px; font-size: 0.71rem; color: #94a3b8; text-align: center;
    }

    #cloud-float-bar {
      position: fixed; top: 82px; left: 50%; transform: translateX(-50%);
      background: rgba(15, 23, 42, 0.88); backdrop-filter: blur(12px);
      border: 1.5px solid #38bdf8; border-radius: 14px; padding: 10px 14px;
      display: flex; align-items: center; gap: 8px; z-index: 40;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35); width: min(92vw, 480px);
    }
    #cloud-float-bar.hidden { display: none; }
    #cloud-text-input {
      flex: 1; background: rgba(30, 41, 59, 0.95); border: 1px solid #475569;
      border-radius: 8px; padding: 7px 10px; color: #ffffff; font-size: 0.84rem; outline: none;
    }
    #cloud-text-input:focus { border-color: #38bdf8; }
    #btn-send-cloud {
      background: #0284c7; color: #fff; border: 1px solid #38bdf8;
      padding: 7px 12px; border-radius: 8px; font-size: 0.8rem; font-weight: 700; cursor: pointer;
    }
    #btn-send-cloud:hover { background: #0369a1; }
    #btn-cancel-cloud {
      background: transparent; color: #94a3b8; border: 1px solid #475569;
      padding: 7px 9px; border-radius: 8px; font-size: 0.8rem; cursor: pointer;
    }
    #btn-cancel-cloud:hover { color: #fff; border-color: #94a3b8; }
  `;
  document.head.appendChild(styleTag);

  const titleBox = document.querySelector('.title-box');
  if (titleBox) {
    const existingContent = titleBox.innerHTML;
    titleBox.innerHTML = `
      <div class="hud-photo-group">
        <img class="hud-photo-item" src="${FOTO_1_SRC}" onerror="this.onerror=null;this.src='${FOTO_1_ALT}'" alt="Foto 1" />
        <img class="hud-photo-item round" src="${FOTO_2_SRC}" onerror="this.onerror=null;this.src='${FOTO_2_ALT}'" alt="Foto 2" />
      </div>
      <div>${existingContent}</div>
    `;
  }

  const overlay = document.createElement('div');
  overlay.id = 'welcome-overlay';
  overlay.innerHTML = `
    <div class="welcome-photos">
      <div class="welcome-photo-frame">
        <img src="${FOTO_1_SRC}" onerror="this.onerror=null;this.src='${FOTO_1_ALT}'" alt="Foto 1" />
      </div>
      <div class="welcome-photo-frame round">
        <img src="${FOTO_2_SRC}" onerror="this.onerror=null;this.src='${FOTO_2_ALT}'" alt="Foto 2" />
      </div>
    </div>
    <div id="welcome-title">Data Center y Ciberseguridad Jose Balam</div>
    <div id="welcome-subtitle">ITSFCP • Ingeniería en Sistemas Computacionales</div>
  `;
  document.body.appendChild(overlay);

  const titleEl = document.getElementById('welcome-title');
  const subEl = document.getElementById('welcome-subtitle');

  setTimeout(() => {
    titleEl.style.opacity = '0';
    titleEl.style.transform = 'translateY(-10px)';
    setTimeout(() => {
      titleEl.textContent = 'Explora nuestro lugar';
      subEl.textContent = 'Usa los controles rápidos o haz clic en cualquier objeto 3D';
      titleEl.style.opacity = '1';
      titleEl.style.transform = 'translateY(0)';
    }, 380);
  }, 2100);

  setTimeout(() => {
    overlay.classList.add('fade-out');
    setTimeout(() => overlay.remove(), 800);
  }, 4200);

  const dock = document.createElement('aside');
  dock.id = 'ui-dock';
  dock.innerHTML = `
    <div id="keys-drawer">
      <div class="drawer-header">
        <span>Controles Rápidos (Clic o Tecla)</span>
      </div>
      <div class="shortcut-grid">
        <button class="shortcut-chip" data-act="lights"><kbd>Espacio</kbd><span>Luz Oficina</span></button>
        <button class="shortcut-chip" data-act="cloud"><kbd>N</kbd><span>Subir a Nube</span></button>
        <button class="shortcut-chip" data-act="srv0"><kbd>1</kbd><span>Servidor 1</span></button>
        <button class="shortcut-chip" data-act="srv1"><kbd>2</kbd><span>Servidor 2</span></button>
        <button class="shortcut-chip" data-act="srv2"><kbd>3</kbd><span>Servidor 3</span></button>
        <button class="shortcut-chip" data-act="pc"><kbd>M</kbd><span>Datos en PC</span></button>
        <button class="shortcut-chip" data-act="lock"><kbd>C</kbd><span>Candado</span></button>
        <button class="shortcut-chip" data-act="tour"><kbd>G</kbd><span>Tour Guiado</span></button>
      </div>
      <div class="move-hint">Moverse: <strong>W A S D</strong> / Flechas • Rotar: <strong>Ratón</strong></div>
    </div>
    <div class="dock-toggle-row">
      <button id="btn-toggle-drawer" class="dock-pill-btn">👁️ Ocultar Controles</button>
      <button id="btn-quick-cloud" class="dock-pill-btn">☁️ Enviar Dato</button>
    </div>
  `;
  document.body.appendChild(dock);

  const cloudBar = document.createElement('div');
  cloudBar.id = 'cloud-float-bar';
  cloudBar.className = 'hidden';
  cloudBar.innerHTML = `
    <span style="font-size:1.1rem;">☁️</span>
    <input type="text" id="cloud-text-input" maxlength="38" placeholder="Escribe dato para enviar por cable a la PC..." />
    <button id="btn-send-cloud">Enviar</button>
    <button id="btn-cancel-cloud" title="Cerrar">✕</button>
  `;
  document.body.appendChild(cloudBar);
}
initCleanInterface();

// ============================================================================
// 1. CONFIGURACIÓN DE ESCENA, CÁMARA Y RENDERER
// ============================================================================
const canvas = document.querySelector('#scene-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcbe3fa);

const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(8.8, 5.8, 9.2);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.minDistance = 2;
controls.maxDistance = 14.5;
controls.target.set(-0.5, 1.8, -0.5);

// ============================================================================
// 2. CONSTRUCCIÓN DE LA OFICINA (PISO, PAREDES, VENTANAS Y TECHO CON LÁMPARAS)
// ============================================================================
function createOfficeFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#dce8f5';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#b8cde3';
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, 512, 512);
  ctx.fillStyle = '#cfdff0';
  ctx.fillRect(16, 16, 224, 224);
  ctx.fillRect(272, 272, 224, 224);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  return tex;
}

const officeGroup = new THREE.Group();
scene.add(officeGroup);

const officeFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(22, 22),
  new THREE.MeshStandardMaterial({ map: createOfficeFloorTexture(), roughness: 0.4, metalness: 0.1 })
);
officeFloor.rotation.x = -Math.PI / 2;
officeFloor.receiveShadow = true;
officeGroup.add(officeFloor);

const ceilingMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), ceilingMat);
ceiling.rotation.x = Math.PI / 2;
ceiling.position.y = 7.2;
officeGroup.add(ceiling);

const lampPanelMat = new THREE.MeshStandardMaterial({
  color: 0xffffff, emissive: 0xe0f2fe, emissiveIntensity: 2.2
});
[[-5, -5], [5, -5], [-5, 4], [5, 4]].forEach(([lx, lz]) => {
  const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.4), lampPanelMat);
  panel.position.set(lx, 7.12, lz);
  officeGroup.add(panel);
});

const wallMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.3 });
const glassWindowMat = new THREE.MeshPhysicalMaterial({
  color: 0xbae6fd, transparent: true, opacity: 0.32, roughness: 0.1, metalness: 0.1
});

function createWallWithWindows(width, height, x, z, rotY) {
  const wGroup = new THREE.Group();
  wGroup.position.set(x, 0, z);
  wGroup.rotation.y = rotY;

  const lower = new THREE.Mesh(new THREE.BoxGeometry(width, 1.4, 0.35), wallMat);
  lower.position.y = 0.7; lower.receiveShadow = true;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(width, 1.4, 0.35), wallMat);
  upper.position.y = height - 0.7; upper.receiveShadow = true;

  [-width / 2 + 1.2, 0, width / 2 - 1.2].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.4, height, 0.38), wallMat);
    pillar.position.set(px, height / 2, 0);
    pillar.receiveShadow = true;
    wGroup.add(pillar);
  });

  [-width / 4, width / 4].forEach((wx) => {
    const winGlass = new THREE.Mesh(new THREE.BoxGeometry(width / 2 - 2.4, height - 2.8, 0.08), glassWindowMat);
    winGlass.position.set(wx, height / 2, 0);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(width / 2 - 2.2, 0.14, 0.45), frameMat);
    sill.position.set(wx, 1.42, 0);
    wGroup.add(winGlass, sill);
  });

  wGroup.add(lower, upper);
  officeGroup.add(wGroup);
}

createWallWithWindows(22, 7.2, 0, -11, 0);
createWallWithWindows(22, 7.2, -11, 0, Math.PI / 2);
createWallWithWindows(22, 7.2, 11, 0, -Math.PI / 2);
const frontWall = new THREE.Mesh(new THREE.BoxGeometry(22, 7.2, 0.35), wallMat);
frontWall.position.set(0, 3.6, 11);
officeGroup.add(frontWall);

// ============================================================================
// 3. ILUMINACIÓN DE LA OFICINA (INTERRUPTOR CON TECLA ESPACIO)
// ============================================================================
let officeLightsOn = true;

const ambientOfficeLight = new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.85);
scene.add(ambientOfficeLight);

const mainOfficeLight = new THREE.DirectionalLight(0xffffff, 1.25);
mainOfficeLight.position.set(8, 14, 8);
mainOfficeLight.castShadow = true;
mainOfficeLight.shadow.mapSize.set(2048, 2048);
const d = 14;
mainOfficeLight.shadow.camera.left = -d;
mainOfficeLight.shadow.camera.right = d;
mainOfficeLight.shadow.camera.top = d;
mainOfficeLight.shadow.camera.bottom = -d;
scene.add(mainOfficeLight);

const ceilingPointLights = [];
[[-5, -4], [5, -4], [-4, 4], [4, 4]].forEach(([x, z]) => {
  const pl = new THREE.PointLight(0xf8fafc, 16, 18);
  pl.position.set(x, 6.6, z);
  scene.add(pl);
  ceilingPointLights.push(pl);
});

const spotServers = new THREE.SpotLight(0x38bdf8, 18, 16, Math.PI / 4, 0.5);
spotServers.position.set(2, 6.8, -2);
spotServers.target.position.set(2, 0, -2);
scene.add(spotServers, spotServers.target);

function toggleOfficeLights() {
  officeLightsOn = !officeLightsOn;
  ambientOfficeLight.intensity = officeLightsOn ? 0.85 : 0.14;
  mainOfficeLight.intensity = officeLightsOn ? 1.25 : 0.08;
  ceilingPointLights.forEach((l) => (l.intensity = officeLightsOn ? 16 : 0));
  lampPanelMat.emissiveIntensity = officeLightsOn ? 2.2 : 0.05;
  lampPanelMat.color.setHex(officeLightsOn ? 0xffffff : 0x475569);
  scene.background.setHex(officeLightsOn ? 0xcbe3fa : 0x070d1c);

  showInfoCard(
    'ILUMINACIÓN DE OFICINA',
    officeLightsOn ? 'Luces de la Oficina: ENCENDIDAS' : 'Luces de la Oficina: APAGADAS',
    officeLightsOn
      ? 'Iluminación general activa en techo y ventanas.'
      : 'Modo nocturno activo: observa los LEDs de colores de los servidores y monitores.',
    'Tecla [Espacio] o botón Luz Oficina'
  );
}

// ============================================================================
// 4. SILLAS ERGONÓMICAS 3D Y PERSONAS DE PIE (MODELO SOLDIER.GLB DE THREE.JS)
// ============================================================================
const interactiveObjects = [];
const characterMixers = [];
const pendingCharacters = [];

let baseCharacterGltf = null;
const SOLDIER_GLB_URL = 'https://threejs.org/examples/models/gltf/Soldier.glb';

// Silla ergonómica 3D completa junto a cada escritorio
function createOfficeChair3D(x, z, rotY) {
  const chair = new THREE.Group();
  chair.position.set(x, 0, z);
  chair.rotation.y = rotY;

  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.25 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.45, metalness: 0.1 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });

  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.36), metalMat);
    leg.position.set(Math.sin(angle) * 0.16, 0.06, Math.cos(angle) * 0.16);
    leg.rotation.y = angle;
    leg.castShadow = true;

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12), accentMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(angle) * 0.32, 0.035, Math.cos(angle) * 0.32);

    chair.add(leg, wheel);
  }

  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.42, 16), metalMat);
  piston.position.y = 0.26;
  piston.castShadow = true;

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 0.56), cushionMat);
  seat.position.set(0, 0.48, 0);
  seat.castShadow = true;
  seat.receiveShadow = true;

  const backSpine = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.54, 0.06), metalMat);
  backSpine.position.set(0, 0.74, 0.28);
  backSpine.rotation.x = -0.12;

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.62, 0.09), cushionMat);
  backrest.position.set(0, 0.90, 0.27);
  backrest.rotation.x = -0.1;
  backrest.castShadow = true;

  const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.08), accentMat);
  headrest.position.set(0, 1.30, 0.31);
  headrest.castShadow = true;

  [-0.32, 0.32].forEach((ax) => {
    const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.05), metalMat);
    armPost.position.set(ax, 0.60, 0.04);
    const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.34), accentMat);
    armPad.position.set(ax, 0.72, 0.02);
    armPad.castShadow = true;
    chair.add(armPost, armPad);
  });

  chair.add(piston, seat, backSpine, backrest, headrest);
  scene.add(chair);
  return chair;
}

function spawnStandingSoldier(cfg) {
  const model = SkeletonUtils.clone(baseCharacterGltf.scene);
  model.scale.set(1.0, 1.0, 1.0);

  const holder = new THREE.Group();
  holder.position.set(cfg.x, 0, cfg.z);
  holder.rotation.y = cfg.rotY;

  // En Soldier.glb la malla mira hacia -Z por defecto; rotamos Math.PI para mirar hacia +Z local
  model.rotation.y = Math.PI;

  model.traverse((node) => {
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
      node.userData = {
        tag: cfg.tag,
        title: cfg.title,
        desc: cfg.desc,
        status: cfg.status
      };
      interactiveObjects.push(node);
    }
  });

  holder.add(model);
  scene.add(holder);

  const mixer = new THREE.AnimationMixer(model);
  const animations = baseCharacterGltf.animations;
  if (animations && animations.length > 0) {
    // animations[0] = Idle oficial del ejemplo webgl_animation_skinning_blending
    const idleAction = mixer.clipAction(animations[0]);
    idleAction.time = cfg.timeOffset || 0;
    idleAction.play();
  }
  characterMixers.push(mixer);
}

function addStandingPerson(cfg) {
  if (baseCharacterGltf) {
    spawnStandingSoldier(cfg);
  } else {
    pendingCharacters.push(cfg);
  }
}

const characterLoader = new GLTFLoader();
characterLoader.load(
  SOLDIER_GLB_URL,
  (gltf) => {
    baseCharacterGltf = gltf;
    while (pendingCharacters.length > 0) {
      spawnStandingSoldier(pendingCharacters.shift());
    }
  },
  undefined,
  (err) => console.error('Error cargando Soldier.glb:', err)
);

// ============================================================================
// 5. MAMPARA DE BIENVENIDA INTERACTIVA (CON FOTO1.JPG, FOTO2.JPG Y BOTONES 3D)
// ============================================================================
function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

const mamparaButtonsUV = [
  { label: 'Exploración Libre',        uMin: 0.06, uMax: 0.35, vMin: 0.25, vMax: 0.33, action: 'free',     active: true },
  { label: 'Iniciar Recorrido Guiado', uMin: 0.37, uMax: 0.76, vMin: 0.25, vMax: 0.33, action: 'tour',     active: false },
  { label: 'Tótem',                    uMin: 0.78, uMax: 0.94, vMin: 0.25, vMax: 0.33, action: 'station0', active: false },
  { label: '1. Red & Racks',           uMin: 0.06, uMax: 0.33, vMin: 0.15, vMax: 0.23, action: 'station1', active: false },
  { label: '2. Núcleo Cloud',          uMin: 0.35, uMax: 0.63, vMin: 0.15, vMax: 0.23, action: 'station2', active: false },
  { label: '3. Ciberseguridad',        uMin: 0.65, uMax: 0.94, vMin: 0.15, vMax: 0.23, action: 'station3', active: false }
];

let redrawMamparaFn = null;

function createMamparaTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1024;
  const ctx = c.getContext('2d');
  const texture = new THREE.CanvasTexture(c);

  const imgFoto1 = new Image();
  const imgFoto2 = new Image();

  imgFoto1.onerror = () => {
    if (!imgFoto1.dataset.triedFallback) {
      imgFoto1.dataset.triedFallback = 'true';
      imgFoto1.src = FOTO_1_ALT;
    }
  };
  imgFoto2.onerror = () => {
    if (!imgFoto2.dataset.triedFallback) {
      imgFoto2.dataset.triedFallback = 'true';
      imgFoto2.src = FOTO_2_ALT;
    }
  };

  const drawAll = () => {
    const grad = ctx.createLinearGradient(0, 0, 0, 1024);
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(1, '#e2edf9');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 1024);

    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 14;
    ctx.strokeRect(16, 16, 992, 992);

    roundRect(ctx, 48, 36, 928, 175, 18);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#bfdbfe';
    ctx.lineWidth = 4;
    ctx.stroke();

    if (imgFoto1.complete && imgFoto1.naturalWidth > 0) {
      const h = 148;
      const w = h * (imgFoto1.naturalWidth / imgFoto1.naturalHeight);
      ctx.drawImage(imgFoto1, 75, 50, w, h);
    }
    if (imgFoto2.complete && imgFoto2.naturalWidth > 0) {
      const h = 154;
      const w = h * (imgFoto2.naturalWidth / imgFoto2.naturalHeight);
      ctx.drawImage(imgFoto2, 945 - w, 46, w, h);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'bold 34px Segoe UI, sans-serif';
    ctx.fillText('Bienvenido a la Base de datos y', 512, 265);
    ctx.fillText('Ciberseguridad de Jose', 512, 308);

    roundRect(ctx, 56, 336, 912, 315, 16);
    ctx.fillStyle = '#0f172a';
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = '24px Segoe UI, sans-serif';
    const datos = [
      'Alumno: Jose Eduardo Balam Dzidz',
      'Carrera: Ingeniería en Sistemas Computacionales',
      'Asignatura: Graficación   |   Semestre y Grupo: 3A (ISC-3A-2026-2)',
      'Docente: MTI. Paloma Góngora Sabido',
      'Institución: Instituto Tecnológico Superior de Felipe Carrillo Puerto'
    ];
    datos.forEach((linea, i) => {
      ctx.fillStyle = i % 2 === 0 ? '#f8fafc' : '#93c5fd';
      ctx.fillText(linea, 82, 386 + i * 56);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'bold 22px Segoe UI, sans-serif';
    ctx.fillText('MENÚ INTERACTIVO (HAZ CLIC EN CUALQUIER OPCIÓN):', 512, 695);

    mamparaButtonsUV.forEach((btn) => {
      const x = btn.uMin * 1024;
      const w = (btn.uMax - btn.uMin) * 1024;
      const y = (1 - btn.vMax) * 1024;
      const h = (btn.vMax - btn.vMin) * 1024;

      roundRect(ctx, x, y, w, h, 18);
      ctx.fillStyle = btn.active ? '#2563eb' : '#eff6ff';
      ctx.fill();
      ctx.strokeStyle = btn.active ? '#1d4ed8' : '#bfdbfe';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = btn.active ? '#ffffff' : '#1e3a8a';
      ctx.font = 'bold 24px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(btn.label, x + w / 2, y + h / 2);
    });
    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = '#15803d';
    ctx.font = 'bold 22px Segoe UI, sans-serif';
    ctx.fillText('Presiona [Espacio] para prender/apagar luces de la oficina', 512, 955);

    texture.needsUpdate = true;
  };

  redrawMamparaFn = drawAll;
  imgFoto1.onload = drawAll;
  imgFoto2.onload = drawAll;
  drawAll();
  imgFoto1.src = FOTO_1_SRC;
  imgFoto2.src = FOTO_2_SRC;

  return texture;
}

const totemGroup = new THREE.Group();
totemGroup.position.set(6.8, 0, 6.2);
totemGroup.rotation.y = -Math.PI / 4;

const totemPedestal = new THREE.Mesh(
  new THREE.BoxGeometry(3.0, 0.3, 0.8),
  new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.5, roughness: 0.3 })
);
totemPedestal.position.y = 0.15; totemPedestal.castShadow = true;

const totemBoard = new THREE.Mesh(
  new THREE.BoxGeometry(2.8, 3.1, 0.16),
  new THREE.MeshStandardMaterial({ map: createMamparaTexture(), roughness: 0.25 })
);
totemBoard.position.y = 1.85; totemBoard.castShadow = true;
totemBoard.userData = {
  isMampara: true,
  tag: 'MAMPARA DE BIENVENIDA',
  title: 'Bienvenido a la Base de datos y Ciberseguridad de Jose',
  desc: 'Alumno: Jose Eduardo Balam Dzidz\nAsignatura: Graficación (3A)\nCarrera: Ingeniería en Sistemas Computacionales\nDocente: MTI. Paloma Góngora Sabido',
  status: 'Haz clic en los botones de la mampara'
};
interactiveObjects.push(totemBoard);
totemGroup.add(totemPedestal, totemBoard);
scene.add(totemGroup);

// ============================================================================
// 6. ESCENARIO 2: 3 SERVIDORES INDEPENDIENTES + 2 PERSONAS DE PIE EN BASES DE DATOS
// ============================================================================
const station1Group = new THREE.Group();
scene.add(station1Group);

const serverConfigs = [
  { x: -1.8, z: -5.2, name: 'Servidor 01 — Base de Datos SQL/NoSQL', colorName: 'Azul Cian', led1Hex: 0x00e5ff, led2Hex: 0x3b82f6, barHex: 0x38bdf8 },
  { x: 1.5,  z: -2.6, name: 'Servidor 02 — Clúster de Aplicaciones', colorName: 'Verde Esmeralda', led1Hex: 0x22c55e, led2Hex: 0xa3e635, barHex: 0x4ade80 },
  { x: 4.8,  z: 0.0,  name: 'Servidor 03 — Firewall & Respaldos', colorName: 'Púrpura / Magenta', led1Hex: 0xd946ef, led2Hex: 0x8b5cf6, barHex: 0xe879f9 }
];

const serverStates = [false, false, false];
const serverDrawers = [];
const serverLeds = [];

serverConfigs.forEach((cfg, sIdx) => {
  const rackGroup = new THREE.Group();
  rackGroup.position.set(cfg.x, 0, cfg.z);

  const chassisMat = new THREE.MeshStandardMaterial({ color: 0x8fb0d8, roughness: 0.35, metalness: 0.45 });
  const topMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.3, metalness: 0.3 });
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 4.4, 1.8),
    [chassisMat, chassisMat, topMat, chassisMat, chassisMat, chassisMat]
  );
  chassis.position.y = 2.2; chassis.castShadow = true; chassis.receiveShadow = true;
  chassis.userData = {
    tag: `SERVIDOR #${sIdx + 1} (${cfg.colorName.toUpperCase()})`,
    title: cfg.name,
    desc: `Servidor independiente con luces LED en color ${cfg.colorName}.\nHaz clic o presiona [${sIdx + 1}] para abrirlo/cerrarlo por separado.`,
    status: `Luces ${cfg.colorName}: PRENDIDAS`,
    serverIndex: sIdx
  };
  interactiveObjects.push(chassis);
  rackGroup.add(chassis);

  for (let i = 0; i < 7; i++) {
    const yPos = 0.55 + i * 0.54;
    const drawerGroup = new THREE.Group();
    drawerGroup.position.set(0, yPos, 0.25);

    const boxMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.78, 0.42, 1.55),
      new THREE.MeshStandardMaterial({ color: 0x3b5984, roughness: 0.3, metalness: 0.6 })
    );
    boxMesh.castShadow = true;
    boxMesh.userData = {
      tag: `SERVIDOR #${sIdx + 1} — CAJA #${i + 1}`,
      title: cfg.name,
      desc: `Bandeja extraíble #${i + 1} iluminada en ${cfg.colorName}.`,
      status: `Luces ${cfg.colorName} activas`,
      serverIndex: sIdx
    };
    interactiveObjects.push(boxMesh);
    drawerGroup.add(boxMesh);

    const led1 = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 12, 12),
      new THREE.MeshStandardMaterial({ color: cfg.led1Hex, emissive: cfg.led1Hex, emissiveIntensity: 3.2 })
    );
    led1.position.set(0.55, 0.06, 0.8);

    const led2 = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 12, 12),
      new THREE.MeshStandardMaterial({ color: cfg.led2Hex, emissive: cfg.led2Hex, emissiveIntensity: 3.2 })
    );
    led2.position.set(0.73, 0.06, 0.8);

    const activityBar = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.07, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: cfg.barHex, emissiveIntensity: 2.5 })
    );
    activityBar.position.set(-0.35, 0.06, 0.79);

    drawerGroup.add(led1, led2, activityBar);
    rackGroup.add(drawerGroup);

    serverDrawers.push({ serverIndex: sIdx, group: drawerGroup, baseZ: 0.25, deployOffset: 0.72 + (i % 3) * 0.22 });
    serverLeds.push({ led1, led2, activityBar, phase: sIdx * 2.1 + i * 0.6 });
  }
  station1Group.add(rackGroup);
});

// 2 personas de pie en los servidores / bases de datos
addStandingPerson({
  x: -3.3, z: -4.1, rotY: Math.PI / 2.6, timeOffset: 0.3,
  tag: 'ADMINISTRADOR DE BASE DE DATOS (DBA)',
  title: 'Operador BD 01: Clúster SQL/NoSQL',
  desc: 'Supervisando los racks de bases de datos.\nHaz clic en cada servidor o presiona [1], [2] o [3] para abrir sus bandejas y ver sus luces LED.',
  status: 'En zona de servidores y bases de datos'
});

addStandingPerson({
  x: 6.4, z: 0.7, rotY: -Math.PI / 2.2, timeOffset: 1.7,
  tag: 'INGENIERO DE INFRAESTRUCTURA BD',
  title: 'Operador BD 02: Respaldos y Seguridad',
  desc: 'Monitoreando el Servidor 02 (Verde) y Servidor 03 (Púrpura) de almacenamiento y respaldo.',
  status: 'En zona de servidores y bases de datos'
});

// ============================================================================
// 7. ESCENARIO 3: NUBE INTERACTIVA QUE ENVÍA UN TEXTO POR EL CABLE HASTA LA PC
// ============================================================================
const cloudGroup = new THREE.Group();
cloudGroup.position.set(-6.5, 4.3, -5.2);
cloudGroup.rotation.y = Math.PI / 4;
scene.add(cloudGroup);

const cloudMat = new THREE.MeshStandardMaterial({
  color: 0xb7d1f0, roughness: 0.25, metalness: 0.15, emissive: 0x1d4ed8, emissiveIntensity: 0.15
});

const cMain = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.7, 24), cloudMat); cMain.rotation.x = Math.PI / 2;
const cLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.7, 24), cloudMat); cLeft.rotation.x = Math.PI / 2; cLeft.position.set(-1.1, -0.2, 0);
const cRight = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.7, 24), cloudMat); cRight.rotation.x = Math.PI / 2; cRight.position.set(1.15, -0.15, 0);
const cBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.9, 0.7), cloudMat); cBase.position.set(0, -0.6, 0);

const arrowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x93c5fd, emissiveIntensity: 0.7 });
const arrowStem = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.75, 0.76), arrowMat); arrowStem.position.set(0, -0.35, 0);
const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.6, 4), arrowMat); arrowHead.rotation.y = Math.PI / 4; arrowHead.scale.set(1, 1, 0.65); arrowHead.position.set(0, 0.3, 0);

cloudGroup.add(cMain, cLeft, cRight, cBase, arrowStem, arrowHead);
cloudGroup.traverse((m) => {
  if (m.isMesh) {
    m.castShadow = true;
    m.userData = {
      tag: 'NUBE CLOUD INTERACTIVA',
      title: 'Subir Texto a la Nube',
      desc: 'Escribe un texto para enviarlo desde la nube a través del cable hasta la computadora.',
      status: 'Clic o tecla [N] para subir texto',
      openCloudUpload: true
    };
    interactiveObjects.push(m);
  }
});

// ============================================================================
// 8. ESCENARIO 1: COMPUTADORAS CON SILLAS Y 2 PERSONAS PARADAS AL LADO DE LAS SILLAS
// ============================================================================
let lastCloudMessage = 'Esperando dato desde la Nube...';
const computerScreens = [];

function updateComputerScreens(highlightMsg = false) {
  const c = document.createElement('canvas');
  c.width = 640; c.height = 420;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 640, 420);

  ctx.strokeStyle = highlightMsg ? '#4ade80' : '#38bdf8';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 624, 404);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(12, 12, 616, 44);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 19px Consolas, monospace';
  ctx.fillText('TERMINAL PC // DATOS DEL ALUMNO Y NUBE', 24, 40);

  const lines = [
    { label: 'Asignatura:', val: 'Graficación', color: '#38bdf8' },
    { label: 'Grupo:', val: '3A', color: '#4ade80' },
    { label: 'Carrera:', val: 'Ingeniería en Sistemas Computacionales', color: '#f8fafc' },
    { label: 'Docente:', val: 'MTI. Paloma Góngora Sabido', color: '#facc15' },
    { label: 'Alumno:', val: 'Jose Eduardo Balam Dzidz', color: '#c084fc' }
  ];

  lines.forEach((item, i) => {
    const y = 95 + i * 44;
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 18px Segoe UI, sans-serif';
    ctx.fillText(item.label, 26, y);

    ctx.fillStyle = item.color;
    ctx.font = 'bold 19px Segoe UI, sans-serif';
    ctx.fillText(item.val, 145, y);
  });

  roundRect(ctx, 24, 315, 592, 82, 12);
  ctx.fillStyle = highlightMsg ? '#14532d' : '#1e293b';
  ctx.fill();
  ctx.strokeStyle = highlightMsg ? '#4ade80' : '#38bdf8';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 15px Consolas, monospace';
  ctx.fillText('DATO RECIBIDO DESDE LA NUBE (VÍA CABLE):', 40, 342);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px Segoe UI, sans-serif';
  ctx.fillText(lastCloudMessage, 40, 376);

  const newTex = new THREE.CanvasTexture(c);
  computerScreens.forEach((scr) => {
    scr.material.map = newTex;
    scr.material.needsUpdate = true;
  });
}

function createWorkstationWithOperator(x, z, rotY, pcTitle, operatorName, timeOffset) {
  const ws = new THREE.Group();
  ws.position.set(x, 0, z);
  ws.rotation.y = rotY;

  const deskMat = new THREE.MeshStandardMaterial({ color: 0x8eaed6, roughness: 0.4, metalness: 0.2 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 1.25), deskMat);
  top.position.y = 1.02; top.castShadow = true; top.receiveShadow = true;
  ws.add(top);

  [[-1.15, -0.5], [1.15, -0.5], [-1.15, 0.5], [1.15, 0.5]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.02, 0.14), deskMat);
    leg.position.set(lx, 0.51, lz); leg.castShadow = true;
    ws.add(leg);
  });

  const kb = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.025, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
  );
  kb.position.set(-0.08, 1.095, 0.26);
  kb.castShadow = true;

  const mouseMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.03, 0.15),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
  );
  mouseMesh.position.set(0.36, 1.095, 0.26);
  ws.add(kb, mouseMesh);

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.34, 0.15), deskMat);
  stand.position.set(0, 1.24, -0.2);

  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 1.02, 0.08),
    new THREE.MeshStandardMaterial({ roughness: 0.2 })
  );
  screen.position.set(0, 1.80, -0.2); screen.castShadow = true;
  screen.userData = {
    isComputer: true,
    tag: 'COMPUTADORA DE TRABAJO',
    title: pcTitle,
    desc: `Graficación\n3A\nIngeniería en Sistemas Computacionales\nMTI. Paloma Góngora Sabido\nJose Eduardo Balam Dzidz\n\nÚltimo dato de la nube: "${lastCloudMessage}"`,
    status: 'Operador activo • Conectada al cable de la Nube'
  };
  interactiveObjects.push(screen);
  computerScreens.push(screen);
  ws.add(stand, screen);
  scene.add(ws);

  // Silla frente al escritorio con espacio amplio (1.15m detrás de la mesa)
  const chairOffset = new THREE.Vector3(0, 0, 1.15).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  const chairX = x + chairOffset.x;
  const chairZ = z + chairOffset.z;
  createOfficeChair3D(chairX, chairZ, rotY);

  // Persona parada justo al lado de su silla (0.78m a la derecha) mirando hacia el monitor
  const sideOffset = new THREE.Vector3(0.78, 0, 1.10).applyAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
  addStandingPerson({
    x: x + sideOffset.x,
    z: z + sideOffset.z,
    rotY: rotY + 0.32,
    timeOffset,
    tag: 'OPERADOR JUNTO A SU SILLA',
    title: operatorName,
    desc: `Supervisando ${pcTitle} junto a su estación.\nDatos en pantalla:\n• Graficación — 3A\n• Ingeniería en Sistemas Computacionales\n• MTI. Paloma Góngora Sabido\n• Jose Eduardo Balam Dzidz`,
    status: 'Monitoreando recepción de datos desde la Nube'
  });
}

// Las 2 estaciones de trabajo con sus sillas y sus 2 personas paradas al lado
createWorkstationWithOperator(-6.4, 0.4, Math.PI / 4, 'Computadora 01 (Gestión Cloud)', 'Analista 1: Operación Cloud', 0.1);
createWorkstationWithOperator(-0.4, 5.6, Math.PI / 4, 'Computadora 02 (Terminal SOC)', 'Analista 2: Ciberseguridad SOC', 1.2);
updateComputerScreens(false);

// ============================================================================
// 9. CANDADO DE CIBERSEGURIDAD
// ============================================================================
const lockGroup = new THREE.Group();
lockGroup.position.set(-2.2, 1.3, 1.0);
lockGroup.rotation.y = Math.PI / 4;
scene.add(lockGroup);

let lockClosed = true;
const lockBodyMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, metalness: 0.5, roughness: 0.25 });
const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.45), lockBodyMat);
lockBody.castShadow = true;

const shacklePivot = new THREE.Group();
shacklePivot.position.set(-0.26, 0.42, 0);
const shackle = new THREE.Mesh(
  new THREE.TorusGeometry(0.28, 0.08, 12, 24, Math.PI),
  new THREE.MeshStandardMaterial({ color: 0x93c5fd, metalness: 0.8, roughness: 0.2 })
);
shackle.position.set(0.26, 0, 0);
shacklePivot.add(shackle);
lockGroup.add(lockBody, shacklePivot);

[lockBody, shackle].forEach((m) => {
  m.userData = {
    tag: 'CIBERSEGURIDAD & CIFRADO',
    title: 'Candado Criptográfico AES-256',
    desc: 'Protege los datos que viajan desde la nube hasta las computadoras.\n[Clic o tecla C para abrir/cerrar]',
    status: 'Cifrado AES-256 ACTIVO',
    toggleLock: true
  };
  interactiveObjects.push(m);
});

// ============================================================================
// 10. CABLE DE FIBRA ÓPTICA: NUBE -> SERVIDORES -> COMPUTADORA
// ============================================================================
const cloudToPcCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-6.5, 3.8, -5.2),
  new THREE.Vector3(-1.8, 4.6, -5.2),
  new THREE.Vector3(1.5, 4.6, -2.6),
  new THREE.Vector3(-2.5, 2.8, 1.8),
  new THREE.Vector3(-6.4, 1.80, 0.4)
]);

const pipeMesh = new THREE.Mesh(
  new THREE.TubeGeometry(cloudToPcCurve, 80, 0.045, 8, false),
  new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
);
scene.add(pipeMesh);

const ambientPackets = [];
for (let i = 0; i < 6; i++) {
  const pkt = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x38bdf8, emissiveIntensity: 2.2 })
  );
  scene.add(pkt);
  ambientPackets.push({ mesh: pkt, offset: i / 6 });
}

let customTextPacket = null;

function createTextSprite(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const ctx = c.getContext('2d');
  roundRect(ctx, 8, 16, 496, 96, 20);
  ctx.fillStyle = '#0f172a'; ctx.fill();
  ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 6; ctx.stroke();

  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 26px Segoe UI, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`"${text}"`, 256, 64);

  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
  sprite.scale.set(2.4, 0.6, 1);
  return sprite;
}

function sendTextFromCloudToPC(text) {
  const cleanText = text.trim() || 'Hola Graficación 3A - Jose Balam';
  if (customTextPacket) scene.remove(customTextPacket.group);

  const group = new THREE.Group();
  const coreSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 3.5 })
  );
  const labelSprite = createTextSprite(cleanText);
  labelSprite.position.y = 0.55;
  group.add(coreSphere, labelSprite);
  scene.add(group);

  customTextPacket = { group, progress: 0, text: cleanText };

  tourActive = false;
  manualTargetCam = { pos: new THREE.Vector3(3.5, 6.5, 8.5), target: new THREE.Vector3(-2.5, 2.5, -1.5) };

  showInfoCard(
    'TRANSMISIÓN CLOUD -> CABLE -> PC',
    'Subiendo texto desde la Nube...',
    `El dato "${cleanText}" está viajando por el cable de fibra óptica hacia la computadora.`,
    'Transmisión en curso...'
  );
}

// ============================================================================
// 11. FUNCIONES DE INTERACCIÓN Y CONTROLES DEL DOCK
// ============================================================================
const infoCard = document.getElementById('info-card');
const cloudBar = document.getElementById('cloud-float-bar');
const cloudInput = document.getElementById('cloud-text-input');
const keysDrawer = document.getElementById('keys-drawer');
const btnToggleDrawer = document.getElementById('btn-toggle-drawer');

function showInfoCard(tag, title, desc, status) {
  document.getElementById('card-tag').textContent = tag;
  document.getElementById('card-title').textContent = title;
  document.getElementById('card-desc').textContent = desc;
  document.getElementById('card-status').textContent = status;
  infoCard.classList.remove('hidden');
}

function openCloudBar() {
  cloudBar.classList.remove('hidden');
  cloudInput.focus();
}

btnToggleDrawer.addEventListener('click', () => {
  keysDrawer.classList.toggle('collapsed');
  btnToggleDrawer.textContent = keysDrawer.classList.contains('collapsed')
    ? '⌨️ Mostrar Controles'
    : '👁️ Ocultar Controles';
});

document.getElementById('btn-quick-cloud').addEventListener('click', openCloudBar);

document.getElementById('btn-cancel-cloud').addEventListener('click', () => {
  cloudBar.classList.add('hidden');
});

document.getElementById('btn-send-cloud').addEventListener('click', () => {
  cloudBar.classList.add('hidden');
  sendTextFromCloudToPC(cloudInput.value);
  cloudInput.value = '';
});

cloudInput.addEventListener('keydown', (e) => {
  e.stopPropagation();
  if (e.key === 'Enter') {
    cloudBar.classList.add('hidden');
    sendTextFromCloudToPC(cloudInput.value);
    cloudInput.value = '';
  } else if (e.key === 'Escape') {
    cloudBar.classList.add('hidden');
  }
});

document.querySelectorAll('.shortcut-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const act = chip.dataset.act;
    if (act === 'lights') toggleOfficeLights();
    if (act === 'cloud') openCloudBar();
    if (act === 'srv0') toggleSingleServer(0);
    if (act === 'srv1') toggleSingleServer(1);
    if (act === 'srv2') toggleSingleServer(2);
    if (act === 'pc') showAcademicData();
    if (act === 'lock') toggleSecurityLock();
    if (act === 'tour') executeAction('tour');
  });
});

function toggleSingleServer(index) {
  serverStates[index] = !serverStates[index];
  const cfg = serverConfigs[index];
  const isOpen = serverStates[index];

  showInfoCard(
    `SERVIDOR #${index + 1} (${cfg.colorName.toUpperCase()})`,
    cfg.name,
    isOpen
      ? `Se abrieron las cajas del Servidor ${index + 1} mostrando sus luces LED de color ${cfg.colorName}.`
      : `Se cerraron las cajas del Servidor ${index + 1}.`,
    `Estado: ${isOpen ? 'ABIERTO' : 'CERRADO'} | Luces ${cfg.colorName}: PRENDIDAS`
  );
}

function toggleSecurityLock() {
  lockClosed = !lockClosed;
  lockBodyMat.color.setHex(lockClosed ? 0x2563eb : 0xd97706);
  showInfoCard(
    'CIBERSEGURIDAD',
    lockClosed ? 'Candado Cerrado — Protección Activa' : 'Candado Abierto — Modo Mantenimiento',
    'Control de cifrado perimetral AES-256 / TLS 1.3.',
    lockClosed ? 'Cifrado AES-256 ACTIVO [Tecla C]' : 'ALERTA: Candado Abierto [Tecla C]'
  );
}

function showAcademicData() {
  updateComputerScreens(true);
  showInfoCard(
    'DATOS EN LAS COMPUTADORAS',
    'Información Académica del Proyecto',
    `Graficación\n3A\nIngeniería en Sistemas Computacionales\nMTI. Paloma Góngora Sabido\nJose Eduardo Balam Dzidz\n\nÚltimo dato recibido de la nube: "${lastCloudMessage}"`,
    'Mostrado en las pantallas 3D [Tecla M]'
  );
}

// ============================================================================
// 12. NAVEGACIÓN DUAL + BOTONES DE MAMPARA Y HUD
// ============================================================================
const waypoints = [
  { pos: new THREE.Vector3(9.6, 3.6, 9.0),  target: new THREE.Vector3(6.8, 1.8, 6.2) },
  { pos: new THREE.Vector3(5.8, 4.5, 4.2),  target: new THREE.Vector3(1.5, 2.2, -2.6) },
  { pos: new THREE.Vector3(-2.2, 4.8, 0.5), target: new THREE.Vector3(-6.5, 4.0, -5.2) },
  { pos: new THREE.Vector3(-3.8, 3.8, 7.8), target: new THREE.Vector3(-3.0, 1.6, 2.8) }
];

let tourActive = false;
let currentWaypoint = 0;
let tourTimer = 0;
let manualTargetCam = null;

const btnFree = document.getElementById('btn-free');
const btnTour = document.getElementById('btn-tour');

function syncActiveButtons(activeAction) {
  mamparaButtonsUV.forEach((b) => (b.active = b.action === activeAction));
  if (redrawMamparaFn) redrawMamparaFn();

  if (activeAction === 'tour') {
    btnTour.classList.add('active');
    btnFree.classList.remove('active');
  } else {
    btnFree.classList.add('active');
    btnTour.classList.remove('active');
  }
}

function executeAction(action) {
  if (action === 'free') {
    tourActive = false;
    manualTargetCam = null;
    syncActiveButtons('free');
  } else if (action === 'tour') {
    tourActive = true;
    manualTargetCam = null;
    currentWaypoint = 0;
    tourTimer = 0;
    syncActiveButtons('tour');
  } else if (action.startsWith('station')) {
    const idx = Number(action.replace('station', ''));
    tourActive = false;
    manualTargetCam = waypoints[idx];
    syncActiveButtons(action);
  }
}

btnFree.addEventListener('click', () => executeAction('free'));
btnTour.addEventListener('click', () => executeAction('tour'));
document.querySelectorAll('[data-station]').forEach((btn) => {
  btn.addEventListener('click', () => executeAction(`station${btn.dataset.station}`));
});

// ============================================================================
// 13. RAYCASTING (CLIC EN PERSONAS, SERVIDORES, NUBE, COMPUTADORAS Y MAMPARA)
// ============================================================================
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('pointermove', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(interactiveObjects);
  document.body.style.cursor = hits.length > 0 ? 'pointer' : 'default';
});

window.addEventListener('click', (event) => {
  if (event.target.closest('button') || event.target.tagName === 'INPUT') return;
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(interactiveObjects);

  if (hits.length > 0) {
    const hit = hits[0];
    const data = hit.object.userData;

    if (data.isMampara && hit.uv) {
      const { x: u, y: v } = hit.uv;
      const clickedBtn = mamparaButtonsUV.find(
        (b) => u >= b.uMin && u <= b.uMax && v >= b.vMin && v <= b.vMax
      );
      if (clickedBtn) {
        executeAction(clickedBtn.action);
        showInfoCard(
          'MAMPARA DE BIENVENIDA',
          `Opción seleccionada: ${clickedBtn.label}`,
          'Navegando hacia el área elegida dentro de la oficina.',
          'Control interactivo activo'
        );
        return;
      }
    }

    if (typeof data.serverIndex === 'number') { toggleSingleServer(data.serverIndex); return; }
    if (data.openCloudUpload) { openCloudBar(); return; }
    if (data.toggleLock) { toggleSecurityLock(); return; }
    if (data.isComputer) { showAcademicData(); return; }

    showInfoCard(data.tag, data.title, data.desc, data.status);
  }
});

document.getElementById('close-card').addEventListener('click', () => infoCard.classList.add('hidden'));

// ============================================================================
// 14. CONTROLES POR TECLADO
// ============================================================================
const keys = {};
window.addEventListener('keydown', (e) => {
  if (document.activeElement === cloudInput) return;
  keys[e.code] = true;

  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
    tourActive = false;
    manualTargetCam = null;
    syncActiveButtons('free');
  }

  if (!e.repeat) {
    if (e.code === 'Space') { e.preventDefault(); toggleOfficeLights(); }
    if (e.code === 'Digit1' || e.code === 'Numpad1') toggleSingleServer(0);
    if (e.code === 'Digit2' || e.code === 'Numpad2') toggleSingleServer(1);
    if (e.code === 'Digit3' || e.code === 'Numpad3') toggleSingleServer(2);
    if (e.code === 'KeyN') openCloudBar();
    if (e.code === 'KeyM') showAcademicData();
    if (e.code === 'KeyC') toggleSecurityLock();
    if (e.code === 'KeyG') executeAction('tour');
    if (e.code === 'KeyE') executeAction('free');
  }
});
window.addEventListener('keyup', (e) => (keys[e.code] = false));

function updateFreeMovement(dt) {
  const speed = 6.5 * dt;
  const forward = new THREE.Vector3();
  camera.getWorldDirection(forward);
  forward.y = 0; forward.normalize();
  const right = new THREE.Vector3().crossVectors(forward, camera.up).normalize();

  if (keys['KeyW'] || keys['ArrowUp']) { camera.position.addScaledVector(forward, speed); controls.target.addScaledVector(forward, speed); }
  if (keys['KeyS'] || keys['ArrowDown']) { camera.position.addScaledVector(forward, -speed); controls.target.addScaledVector(forward, -speed); }
  if (keys['KeyA'] || keys['ArrowLeft']) { camera.position.addScaledVector(right, -speed); controls.target.addScaledVector(right, -speed); }
  if (keys['KeyD'] || keys['ArrowRight']) { camera.position.addScaledVector(right, speed); controls.target.addScaledVector(right, speed); }

  camera.position.x = THREE.MathUtils.clamp(camera.position.x, -9.8, 9.8);
  camera.position.z = THREE.MathUtils.clamp(camera.position.z, -9.8, 9.8);
}

// ============================================================================
// 15. BUCLE PRINCIPAL DE ANIMACIÓN
// ============================================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  const elapsed = clock.getElapsedTime();

  serverDrawers.forEach((d) => {
    const isOpen = serverStates[d.serverIndex];
    const targetZ = isOpen ? d.baseZ + d.deployOffset : d.baseZ;
    d.group.position.z += (targetZ - d.group.position.z) * 0.12;
  });

  serverLeds.forEach((item) => {
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4.5 + item.phase);
    item.led1.material.emissiveIntensity = 1.8 + pulse * 2.5;
    item.led2.material.emissiveIntensity = 1.8 + (1 - pulse) * 2.5;
    item.activityBar.material.emissiveIntensity = 1.4 + pulse * 2.2;
  });

  // Actualizar animaciones esqueléticas de las 4 personas (2 junto a sillas + 2 en servidores)
  characterMixers.forEach((mixer) => mixer.update(dt));

  cloudGroup.position.y = 4.3 + Math.sin(elapsed * 2.0) * 0.18;

  ambientPackets.forEach((p) => {
    const t = (elapsed * 0.15 + p.offset) % 1;
    p.mesh.position.copy(cloudToPcCurve.getPointAt(t));
  });

  if (customTextPacket) {
    customTextPacket.progress += dt * 0.24;
    if (customTextPacket.progress >= 1) {
      lastCloudMessage = customTextPacket.text;
      updateComputerScreens(true);
      showInfoCard(
        'DATO RECIBIDO EN LA COMPUTADORA',
        '¡Transmisión desde la Nube completada!',
        `El texto "${lastCloudMessage}" viajó por el cable y ya se muestra en las pantallas de las computadoras.`,
        'Sincronización Nube → Cable → PC exitosa'
      );
      scene.remove(customTextPacket.group);
      customTextPacket = null;
    } else {
      customTextPacket.group.position.copy(cloudToPcCurve.getPointAt(customTextPacket.progress));
    }
  }

  lockGroup.position.y = 1.45 + Math.cos(elapsed * 2.3) * 0.14;
  const targetShackleY = lockClosed ? 0.35 : 0.62;
  const targetShackleRot = lockClosed ? 0 : 0.45;
  shacklePivot.position.y += (targetShackleY - shacklePivot.position.y) * 0.12;
  shacklePivot.rotation.y += (targetShackleRot - shacklePivot.rotation.y) * 0.12;

  if (tourActive) {
    tourTimer += dt;
    if (tourTimer > 4.5) {
      tourTimer = 0;
      currentWaypoint = (currentWaypoint + 1) % waypoints.length;
    }
    const wp = waypoints[currentWaypoint];
    camera.position.lerp(wp.pos, 0.03);
    controls.target.lerp(wp.target, 0.04);
  } else if (manualTargetCam) {
    camera.position.lerp(manualTargetCam.pos, 0.05);
    controls.target.lerp(manualTargetCam.target, 0.06);
  } else {
    updateFreeMovement(dt);
  }

  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
