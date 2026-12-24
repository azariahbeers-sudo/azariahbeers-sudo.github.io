// ============================================================
//  SKY ACES — the whole game lives in this file.
//
//  A "3D engine" called three.js does the drawing. We just tell it
//  what to draw (a globe, clouds, a plane) and move things around.
// ============================================================
import * as THREE from './vendor/three.module.js';

// ============================================================
//  SETTINGS — change these numbers to tweak how the game feels
// ============================================================
const GLOBE_RADIUS = 800;    // size of the planet (bigger = more room to fly)
const GLOBE_DETAIL = 34;     // how finely the ground is cut into triangles (bigger = smaller triangles)
const TERRAIN_SCALE = 3.6;   // how many pieces of land fit round the globe (bigger = more, smaller pieces)
const CLOUD_COUNT = 160;     // how many clouds float around the globe
const CRUISE_ALTITUDE = 32;  // how high above the sea the plane starts
const MIN_CLEARANCE = 12;    // the plane never gets closer to the ground than this
const MAX_ALTITUDE = 95;     // ...or higher than this
const PLANE_SPEED = 60;      // normal flying speed, in units per second
const BOOST_SPEED = 92;      // speed while holding "faster"
const BRAKE_SPEED = 34;      // speed while holding "slower"
const DIVE_BOOST = 22;       // how much diving speeds you up (and climbing slows you down)
const MIN_SPEED = 25;
const MAX_SPEED = 100;
const MAX_BANK = 0.9;        // steepest roll when turning (radians)
const MAX_PITCH = 0.5;       // steepest climb / dive (radians)
const TURN_RATE = 0.9;       // how fast a banked plane swings round
const CAMERA_BACK = 22;      // how far behind the plane the camera sits
const CAMERA_UP = 12;        // how far above the plane the camera sits

const RING_COUNT = 50;       // how many golden rings float around the globe
const RING_RADIUS = 10;      // size of a ring (the hole you fly through is a little smaller)
const RING_RESPAWN = 25;     // seconds until a collected ring appears again somewhere new

// Race mode: fly through glowing gates in order as fast as you can.
const RACE_GATE_COUNT = 14;      // gates in one race
const RACE_GATE_RADIUS = 8;      // the plane must pass this close to the middle of a gate
const RACE_GATE_SPACING = 250;   // distance from one gate to the next along the course
const RACE_GATE_OFFSET = 65;     // how far the gates zig-zag left and right of the route
const RACE_GATE_COINS = 25;      // coins for flying through a race gate

const BALLOON_COUNT = 60;    // how many hot air balloons float around the globe
const BALLOON_SCALE = 1.25;  // size of a balloon (1 = about as wide as the plane is long)
const BALLOON_RADIUS = 7.5;  // a bullet this close to the middle of a balloon pops it
const BALLOON_RESPAWN = 20;  // seconds until a popped balloon is replaced by a new one

const BULLET_SPEED = 280;    // how fast bullets fly (the plane flies at PLANE_SPEED)
const BULLET_LIFETIME = 1.1; // seconds a bullet flies before it fades away
const FIRE_INTERVAL = 0.16;  // seconds between shots while Space is held
const AIM_DISTANCE = 170;    // how far ahead of the plane the crosshair sits
const MAX_HEALTH = 15;       // how many hits your plane can take
const LOOP_TIME = 2.4;       // seconds a loop-the-loop takes
const LOOP_RATE = (Math.PI * 2) / LOOP_TIME; // how fast the nose swings round during a loop

const ENEMY_COUNT = 12;            // how many enemy planes patrol the globe
const ENEMY_PATROL_SPEED = 45;     // how fast an enemy flies when it has not seen you
const ENEMY_CHASE_SPEED = 66;      // faster than your normal 60, but slower than your 92 boost
const ENEMY_TURN_RATE = 1.15;      // how fast an enemy swings round
const ENEMY_SCALE = 1.4;           // enemy planes are a bit bigger than yours, so they are easier to see
const ENEMY_HEALTH = 4;            // hits needed to shoot an enemy down
const ENEMY_HIT_RADIUS = 4.5;      // your bullets must come this close to hit an enemy
const ENEMY_ENGAGE_DISTANCE = 210; // an enemy starts chasing when you are this close
const ENEMY_LEAVE_DISTANCE = 310;  // ...and gives up when you are this far away
const ENEMY_SHOOT_DISTANCE = 150;  // it opens fire when you are this close and in front of its nose
const ENEMY_FIRE_INTERVAL = 0.5;   // seconds between an enemy's shots
const ENEMY_BULLET_SPEED = 225;    // still slower than your 280, so you can dodge them
const ENEMY_BULLET_LIFETIME = 1.0;
const ENEMY_RESPAWN = 15;          // seconds until a shot-down enemy is replaced
const PLAYER_HIT_RADIUS = 3;       // enemy bullets must come this close to hit you

// Arcade mode: race the clock for points.
const ARCADE_START_TIME = 60; // seconds on the clock when an arcade game starts
const RING_TIME = 5;          // seconds a ring adds
const BALLOON_TIME = 3;       // seconds a popped balloon adds
const ENEMY_TIME = 8;         // seconds a shot-down enemy adds
const HIT_TIME = 3;           // seconds a hit costs
const RING_POINTS = 100;
const BALLOON_POINTS = 50;
const ENEMY_POINTS = 300;

// Plane shop: coins you earn by flying well. Spend them in the shop (press 3 on the menu).
const RING_COINS = 25;         // coins for flying through a golden ring
const BALLOON_COINS = 10;      // coins for popping a balloon
const ENEMY_COINS = 75;        // coins for shooting down a computer enemy plane
const MULTIPLAYER_KILL_COINS = 75; // coins for shooting down another player

// Power-up boxes: fly through a spinning gift box to gain a power.
// Shield, Turbo and Rapid Guns last POWERUP_DURATION seconds; Repair is instant.
const POWERUP_COUNT = 12;        // how many power-up boxes float around the globe
const POWERUP_PICKUP_RADIUS = 9; // fly this close to a box to collect it
const POWERUP_RESPAWN = 20;      // seconds until a collected box appears again somewhere new
const POWERUP_DURATION = 10;     // seconds Shield / Turbo / Rapid Guns last
const POWERUP_COINS = 15;        // coins for collecting a power-up box
const TURBO_MUL = 1.6;           // Turbo multiplies your speed by this
const RAPID_INTERVAL = 0.07;     // seconds between shots with Rapid Guns (normally 0.16)
const REPAIR_AMOUNT = 6;         // health points a Repair power-up gives back

// Become an Ace: every ACE_KILLS shot-down enemy planes teleports you to the
// Boss Dimension. Beat the giant boss plane there and a portal opens home.
const ACE_KILLS = 5;             // enemy planes to shoot down to become an Ace
const BOSS_HEALTH = 20;          // hits needed to shoot the boss down
const BOSS_SCALE = 3;            // the boss is this many times bigger than a normal plane
const BOSS_HIT_RADIUS = 11;      // your bullets must come this close to hit the boss
const BOSS_CHASE_SPEED = 55;     // boss flying speed (your plane does 60)
const BOSS_TURN_RATE = 1.0;      // how fast the boss swings round
const BOSS_FIRE_INTERVAL = 0.45; // seconds between the boss's shots
const BOSS_SHOOT_DISTANCE = 170; // the boss opens fire when you are this close
const BOSS_POINTS = 1000;        // arcade points for shooting the boss down
const BOSS_TIME = 15;            // seconds the boss adds to the arcade clock
const BOSS_COINS = 300;          // coins for shooting the boss down

const SKY_TOP = 0x2f7fe0;      // blue at the top of the sky
const SKY_HORIZON = 0xd4f0ff;  // pale blue near the horizon

// Four versions of the globe. Each sky portal leads to the next one.
const WORLD_NAMES = ['Sunny Seas', 'Rose Sunset', 'Crystal Frost', 'Golden Isles'];
const WORLD_SKY = [
  { top: SKY_TOP, horizon: SKY_HORIZON, cloud: 0xffffff, light: 0xfff0d0 },
  { top: 0x65458f, horizon: 0xffb47d, cloud: 0xffd9cf, light: 0xffc38f },
  { top: 0x27638f, horizon: 0xc8f3ff, cloud: 0xf4fbff, light: 0xd9edff },
  { top: 0x4694c2, horizon: 0xffd88a, cloud: 0xffedbe, light: 0xffd080 },
];
const WORLD_LAND = [
  [0x2a9bd8, 0x5ccdee, 0xf6e3a1, 0x8ed65c, 0x4fae4a],
  [0x5853a6, 0x9b7fd4, 0xffd39b, 0xe89578, 0xa65a78],
  [0x287ea8, 0x73d5e8, 0xd8f3f4, 0xa9e0dc, 0x62b8bd],
  [0x298ba0, 0x66c6bd, 0xffd878, 0xd5b64c, 0xa87b35],
];
const PORTAL_RADIUS = 18;
const PORTAL_ALTITUDE = 72;
let currentWorld = 0;

// ============================================================
//  SMALL HELPERS
// ============================================================
const UP = new THREE.Vector3(0, 1, 0);
const FORWARD = new THREE.Vector3(0, 0, 1);

// A random number maker that gives the same numbers every time,
// so the world looks the same each time you play.
function makeRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A random spot on the globe, as a direction from its centre.
function randomDirection(rand) {
  const y = rand() * 2 - 1;
  const angle = rand() * Math.PI * 2;
  const r = Math.sqrt(1 - y * y);
  return new THREE.Vector3(r * Math.cos(angle), y, r * Math.sin(angle));
}

// Moves something along the curve of the globe.
//   heading = which way it is going, flat along the ground
//   pitch   = how steeply it is climbing (+) or diving (-)
// `pos` and `heading` are both changed.
const scratchUp = new THREE.Vector3();
function moveAroundGlobe(pos, heading, pitch, distance) {
  const height = pos.length();
  pos.addScaledVector(heading, distance * Math.cos(pitch));
  pos.setLength(height + distance * Math.sin(pitch));
  scratchUp.copy(pos).normalize();
  heading.addScaledVector(scratchUp, -heading.dot(scratchUp)).normalize();
}

// Bullets move fast, so a quick bullet could jump right over a target between two frames.
// This checks the whole path a bullet flew this frame, not just where it ended up.
// It answers: did the path from `from` to `to` come within `radius` of `center`?
const sweep = new THREE.Vector3();
const sweepToCenter = new THREE.Vector3();
function passesClose(from, to, center, radius) {
  sweep.copy(to).sub(from);
  sweepToCenter.copy(center).sub(from);
  const pathLengthSquared = sweep.lengthSq();
  const t = pathLengthSquared > 0
    ? THREE.MathUtils.clamp(sweep.dot(sweepToCenter) / pathLengthSquared, 0, 1)
    : 0;
  return sweepToCenter.addScaledVector(sweep, -t).lengthSq() < radius * radius;
}

// Points a plane model the right way: nose along its path, rolled by its bank angle.
// Afterwards `modelFwd` is the way the nose points and `modelRight` is the level right-hand side.
const modelFwd = new THREE.Vector3();
const modelRight = new THREE.Vector3();
const modelNoseUp = new THREE.Vector3();
const modelBankedUp = new THREE.Vector3();
const modelBankedRight = new THREE.Vector3();
const modelBack = new THREE.Vector3();
const modelBasis = new THREE.Matrix4();
function placePlaneModel(mesh, pos, up, heading, pitch, bank) {
  modelFwd.copy(heading).multiplyScalar(Math.cos(pitch)).addScaledVector(up, Math.sin(pitch));
  modelRight.crossVectors(modelFwd, up).normalize();
  modelNoseUp.crossVectors(modelRight, modelFwd);
  modelBankedUp.copy(modelNoseUp).multiplyScalar(Math.cos(bank)).addScaledVector(modelRight, Math.sin(bank));
  modelBankedRight.copy(modelRight).multiplyScalar(Math.cos(bank)).addScaledVector(modelNoseUp, -Math.sin(bank));
  modelBack.copy(modelFwd).negate();
  modelBasis.makeBasis(modelBankedRight, modelBankedUp, modelBack);
  mesh.quaternion.setFromRotationMatrix(modelBasis);
  mesh.position.copy(pos);
}

// Works out how steeply something may climb or dive right now, so that it stays
// MIN_CLEARANCE above the ground and below MAX_ALTITUDE. The answer is left in
// `lowestPitch` and `highestPitch`.
let lowestPitch = 0;
let highestPitch = 0;
function limitPitch(pos, up) {
  const heightAboveSea = pos.length() - GLOBE_RADIUS;
  const heightAboveGround = heightAboveSea - groundHeight(up);
  lowestPitch = -MAX_PITCH;
  highestPitch = MAX_PITCH;
  if (heightAboveGround < MIN_CLEARANCE + 5) {
    lowestPitch = THREE.MathUtils.clamp((MIN_CLEARANCE + 5 - heightAboveGround) / 5, 0, 1) * 0.35;
  }
  if (heightAboveSea > MAX_ALTITUDE - 6) {
    highestPitch = -THREE.MathUtils.clamp((heightAboveSea - (MAX_ALTITUDE - 6)) / 6, 0, 1) * 0.35;
  }
}

// ============================================================
//  THE LANDSCAPE
//  "Noise" is a way to get smooth random bumps. We use it to
//  decide where there is sea and where there is land.
// ============================================================
function hash3(x, y, z) {
  const h = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return h - Math.floor(h);
}

function valueNoise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);
  const mix = (a, b, t) => a + (b - a) * t;
  return mix(
    mix(mix(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), u),
        mix(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), u), v),
    mix(mix(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), u),
        mix(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), u), v),
    w);
}

// Big bumps plus smaller bumps on top.
function terrainNoise(dir, world = 0) {
  // The sunset world uses a different patch of noise, so its coastline is new too.
  const shift = world * 57.3;
  const x = dir.x * TERRAIN_SCALE + shift;
  const y = dir.y * TERRAIN_SCALE + shift;
  const z = dir.z * TERRAIN_SCALE + shift;
  return 0.55 * valueNoise(x + 10, y + 20, z + 30)
       + 0.30 * valueNoise(x * 2.1 + 15.2, y * 2.1 + 21.3, z * 2.1 + 39.1)
       + 0.15 * valueNoise(x * 4.3 + 12.7, y * 4.3 + 28.4, z * 4.3 + 33.6);
}

const SEA_LEVEL = 0.52;   // noise value where the sea meets the land
const LAND_HEIGHT = 34;   // how tall the hills get

// How high the ground is above the sea at a spot on the globe (0 = sea).
function groundHeight(dir, world = currentWorld) {
  return Math.max(0, terrainNoise(dir, world) - SEA_LEVEL) * LAND_HEIGHT;
}

// A flat colour for everything that is not lit by the sun.
function flatMaterial(color) {
  return new THREE.MeshLambertMaterial({ color, flatShading: true });
}

function makeGlobe(world) {
  // Start with a ball made of big flat triangles, then colour and shape each one.
  let geo = new THREE.IcosahedronGeometry(GLOBE_RADIUS, GLOBE_DETAIL);
  if (geo.index) geo = geo.toNonIndexed();
  const positions = geo.attributes.position;
  const colors = new Float32Array(positions.count * 3);
  const rand = makeRandom(7);

  const palette = WORLD_LAND[world];
  const [seaDeep, seaShallow, sand, grass, forest] = palette.map((color) => new THREE.Color(color));

  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const dir = new THREE.Vector3(), middle = new THREE.Vector3(), color = new THREE.Color();

  for (let i = 0; i < positions.count; i += 3) {
    // Every 3 points make one flat triangle.
    a.fromBufferAttribute(positions, i);
    b.fromBufferAttribute(positions, i + 1);
    c.fromBufferAttribute(positions, i + 2);

    // Lift the corners up to make hills (sea stays at sea level).
    for (const corner of [a, b, c]) {
      dir.copy(corner).normalize();
      corner.copy(dir).multiplyScalar(GLOBE_RADIUS + groundHeight(dir, world));
    }
    positions.setXYZ(i, a.x, a.y, a.z);
    positions.setXYZ(i + 1, b.x, b.y, b.z);
    positions.setXYZ(i + 2, c.x, c.y, c.z);

    // Give the whole triangle one colour, based on what is in the middle of it.
    middle.copy(a).add(b).add(c).normalize();
    const h = terrainNoise(middle, world);
    if (h < SEA_LEVEL - 0.015) {
      const depth = THREE.MathUtils.clamp((h - (SEA_LEVEL - 0.11)) / 0.095, 0, 1);
      color.copy(seaDeep).lerp(seaShallow, depth);
    } else if (h < SEA_LEVEL + 0.02) {
      color.copy(sand);
    } else if (h < SEA_LEVEL + 0.1) {
      color.copy(grass);
    } else {
      color.copy(forest);
    }
    color.offsetHSL(0, 0, (rand() - 0.5) * 0.04); // tiny brightness differences
    for (let j = 0; j < 3; j++) {
      colors[(i + j) * 3] = color.r;
      colors[(i + j) * 3 + 1] = color.g;
      colors[(i + j) * 3 + 2] = color.b;
    }
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
}

// Joins several shapes into one bigger shape. The computer can draw one big shape
// much faster than lots of small ones, so we use this for things there are many of.
function mergeShapes(shapes) {
  const positions = [];
  const normals = [];
  for (const shape of shapes) {
    const triangles = shape.index ? shape.toNonIndexed() : shape;
    positions.push(...triangles.attributes.position.array);
    normals.push(...triangles.attributes.normal.array);
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return merged;
}

function makeClouds() {
  const rand = makeRandom(42);
  const puffShape = new THREE.IcosahedronGeometry(1, 1);
  const puffMaterial = flatMaterial(0xffffff);
  puffMaterial.emissive.set(0x4a5058); // keeps the shaded side of a cloud bright and soft
  const shapes = [];

  for (let i = 0; i < CLOUD_COUNT; i++) {
    // Where the whole cloud goes: somewhere on the globe, standing the right way up.
    const dir = randomDirection(rand);
    const altitude = GLOBE_RADIUS + 60 + rand() * 45;
    const cloudTurn = new THREE.Quaternion().setFromUnitVectors(UP, dir);
    cloudTurn.multiply(new THREE.Quaternion().setFromAxisAngle(UP, rand() * Math.PI));
    const cloudPlace = new THREE.Matrix4().compose(
      dir.clone().multiplyScalar(altitude), cloudTurn, new THREE.Vector3(1, 1, 1));

    // A cloud is a few squashed balls stuck together.
    const puffs = 3 + Math.floor(rand() * 4);
    for (let p = 0; p < puffs; p++) {
      const size = 7 + rand() * 8;
      const puffPlace = new THREE.Matrix4().compose(
        new THREE.Vector3(
          (p - (puffs - 1) / 2) * 9 + (rand() - 0.5) * 4,
          (rand() - 0.5) * 3,
          (rand() - 0.5) * 8,
        ),
        new THREE.Quaternion().setFromAxisAngle(UP, rand() * Math.PI),
        new THREE.Vector3(size, size * 0.55, size * 0.8),
      );
      const puff = puffShape.clone();
      puff.applyMatrix4(new THREE.Matrix4().multiplyMatrices(cloudPlace, puffPlace));
      shapes.push(puff);
    }
  }

  // All the clouds become one big shape, so they can be drawn in one go.
  return new THREE.Mesh(mergeShapes(shapes), puffMaterial);
}

// The sky is a giant ball around the camera, painted with a colour gradient.
function makeSky() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(SKY_TOP) },
      horizonColor: { value: new THREE.Color(SKY_HORIZON) },
      up: { value: new THREE.Vector3(0, 1, 0) },       // which way is "up" right now
      sunDir: { value: new THREE.Vector3(0, 1, 0) },   // where the sun is
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 up;
      uniform vec3 sunDir;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float height = smoothstep(-0.04, 0.2, dot(d, up));
        vec3 col = mix(horizonColor, topColor, height);
        float sun = max(dot(d, sunDir), 0.0);
        col += vec3(1.0, 0.93, 0.7) * (pow(sun, 900.0) * 2.0 + pow(sun, 40.0) * 0.22);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(2500, 32, 16), material);
}

// ============================================================
//  PLANES
//  Built from simple boxes and tubes. The nose points to -Z,
//  the right wing to +X and the top of the plane to +Y.
//  wingCount = 3 builds a triplane (your Fokker), 2 builds a biplane (the enemies).
// ============================================================
const FOKKER_COLORS = { body: 0xd8232a, stripe: 0xf3e6c4, engine: 0x33363b, propeller: 0x8a5a2b, pilot: 0x6b4a2f };
const ENEMY_COLORS = { body: 0x4f5d4a, stripe: 0xf2c12e, engine: 0x2b2e33, propeller: 0x2b2e33, pilot: 0x2b2e33 };

function makePlane(colors, wingCount) {
  const plane = new THREE.Group();
  const paint = flatMaterial(colors.body);
  const trim = flatMaterial(colors.stripe);
  const dark = flatMaterial(colors.engine);
  const wood = flatMaterial(colors.propeller);
  const leather = flatMaterial(colors.pilot);
  plane.userData.paintMaterial = paint; // remembered so the colour can be changed later (multiplayer)

  // Fuselage: a six-sided tube, fat at the nose and thin at the tail.
  const bodyShape = new THREE.CylinderGeometry(0.62, 0.22, 5.2, 6);
  bodyShape.rotateY(Math.PI / 6);   // flat top instead of a ridge
  bodyShape.rotateX(-Math.PI / 2);  // lay it along the flight direction
  const body = new THREE.Mesh(bodyShape, paint);
  body.position.z = 0.4;            // nose at z = -2.2, tail at z = +3.0
  plane.add(body);

  // A cream stripe round the back of the fuselage.
  const stripeShape = new THREE.CylinderGeometry(0.34, 0.29, 0.5, 6);
  stripeShape.rotateY(Math.PI / 6);
  stripeShape.rotateX(-Math.PI / 2);
  const stripe = new THREE.Mesh(stripeShape, trim);
  stripe.position.z = 1.9;
  plane.add(stripe);

  // The wings are stacked: three high for a triplane, two for a biplane, one for a monoplane.
  const wings = wingCount === 3
    ? [{ span: 8.0, y: -0.45, z: -0.9 }, { span: 8.8, y: 0.15, z: -1.1 }, { span: 9.4, y: 0.75, z: -1.3 }]
    : wingCount === 2
      ? [{ span: 8.4, y: -0.35, z: -1.0 }, { span: 9.2, y: 0.6, z: -1.25 }]
      : [{ span: 9.0, y: -0.35, z: -1.0 }];
  for (const w of wings) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(w.span, 0.12, 1.3), paint);
    wing.position.set(0, w.y, w.z);
    plane.add(wing);
  }

  // Struts that hold the wings together.
  const bottomWing = wings[0];
  const topWing = wings[wings.length - 1];
  for (const side of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.1, topWing.y - bottomWing.y + 0.1, 0.1), wood);
    strut.position.set(side * 3.3, (topWing.y + bottomWing.y) / 2, (topWing.z + bottomWing.z) / 2);
    plane.add(strut);

    const cabane = new THREE.Mesh(new THREE.BoxGeometry(0.08, Math.abs(topWing.y - 0.1), 0.08), wood);
    cabane.position.set(side * 0.45, topWing.y / 2 + 0.05, topWing.z + 0.1);
    plane.add(cabane);

    // Wheels under the bottom wing.
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), dark);
    leg.position.set(side * 0.95, -0.8, -1.0);
    plane.add(leg);

    const wheelShape = new THREE.CylinderGeometry(0.33, 0.33, 0.14, 8);
    wheelShape.rotateZ(Math.PI / 2);
    const wheel = new THREE.Mesh(wheelShape, dark);
    wheel.position.set(side * 0.95, -1.15, -1.0);
    plane.add(wheel);
  }

  // Tail: a flat tailplane and a round rudder.
  const tailplane = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.1, 0.95), paint);
  tailplane.position.set(0, 0.12, 2.7);
  plane.add(tailplane);

  const rudderShape = new THREE.CylinderGeometry(0.62, 0.62, 0.1, 8);
  rudderShape.rotateZ(Math.PI / 2);
  const rudder = new THREE.Mesh(rudderShape, paint);
  rudder.position.set(0, 0.5, 2.9);
  plane.add(rudder);

  // Engine at the nose.
  const engineShape = new THREE.CylinderGeometry(0.66, 0.66, 0.7, 8);
  engineShape.rotateX(-Math.PI / 2);
  const engine = new THREE.Mesh(engineShape, dark);
  engine.position.z = -2.4;
  plane.add(engine);

  // Propeller: two blades that spin round the nose.
  const propeller = new THREE.Group();
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.4, 0.07), wood);
  propeller.add(blade);
  const hub = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 6), trim);
  hub.rotation.x = -Math.PI / 2;
  hub.position.z = -0.15;
  propeller.add(hub);
  propeller.position.z = -2.85;
  plane.add(propeller);
  plane.userData.propeller = propeller; // remembered so we can spin it

  // The pilot: a little head in a leather cap, with a scarf.
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), leather);
  head.position.set(0, 0.52, 0.35);
  plane.add(head);

  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.07, 0.9), trim);
  scarf.position.set(0, 0.48, 0.95);
  plane.add(scarf);
  plane.userData.scarf = scarf;

  return plane;
}

// ============================================================
//  THE PLANE SHOP
//  Planes you can buy with coins. speedMul = how much faster than
//  normal (1.12 means 12% faster). turnMul works the same way.
//  Your coins, owned planes and chosen plane are remembered in
//  this browser (localStorage), like the best score already was.
// ============================================================
const PLANE_CATALOG = [
  {
    id: 'fokker', name: 'Fokker Dr.I', price: 0, wingCount: 3, scale: 1,
    speedMul: 1, turnMul: 1, colors: FOKKER_COLORS,
    desc: 'The old red triplane. Balanced in every way.',
  },
  {
    id: 'camel', name: 'Sopwith Camel', price: 150, wingCount: 2, scale: 0.95,
    speedMul: 0.97, turnMul: 1.3,
    colors: { body: 0x2a9d8f, stripe: 0xffe36e, engine: 0x33363b, propeller: 0x8a5a2b, pilot: 0x6b4a2f },
    desc: 'A nippy little biplane. Turns much quicker, a touch slower.',
  },
  {
    id: 'dvii', name: 'Fokker D.VII', price: 250, wingCount: 2, scale: 0.98,
    speedMul: 1.04, turnMul: 1.12,
    colors: { body: 0xc94f4f, stripe: 0xf4e4ba, engine: 0x33363b, propeller: 0x8a5a2b, pilot: 0x6b4a2f },
    desc: 'A sturdy biplane with a nice balance of speed and turning.',
  },
  {
    id: 'spitfire', name: 'Spitfire', price: 400, wingCount: 1, scale: 0.92,
    speedMul: 1.12, turnMul: 1.05,
    colors: { body: 0x6b8e5a, stripe: 0xf3e6c4, engine: 0x33363b, propeller: 0x2b2e33, pilot: 0x6b4a2f },
    desc: 'A fast single-wing plane. Great for chasing rings.',
  },
  {
    id: 'spad', name: 'SPAD S.XIII', price: 650, wingCount: 2, scale: 0.96,
    speedMul: 1.16, turnMul: 1.12,
    colors: { body: 0x7b4fa3, stripe: 0xffd23a, engine: 0x33363b, propeller: 0x8a5a2b, pilot: 0x6b4a2f },
    desc: 'A purple biplane that is both quick and agile.',
  },
  {
    id: 'bf109', name: 'Messerschmitt Bf 109', price: 800, wingCount: 1, scale: 0.9,
    speedMul: 1.22, turnMul: 0.92,
    colors: { body: 0x8a93a6, stripe: 0x33363b, engine: 0x2b2e33, propeller: 0x2b2e33, pilot: 0x2b2e33 },
    desc: 'Very fast, but turns slowly. A racing plane!',
  },
  {
    id: 'mustang', name: 'P-51 Mustang', price: 1100, wingCount: 1, scale: 0.94,
    speedMul: 1.3, turnMul: 0.98,
    colors: { body: 0xb8c4ce, stripe: 0x2455a4, engine: 0x33363b, propeller: 0x33363b, pilot: 0x6b4a2f },
    desc: 'A sleek silver racer. Very fast, but still pleasant to turn.',
  },
  {
    id: 'golden', name: 'Golden Flyer', price: 1500, wingCount: 3, scale: 1.05,
    speedMul: 1.15, turnMul: 1.2,
    colors: { body: 0xf2b134, stripe: 0xfff4dc, engine: 0x8a6a2b, propeller: 0x8a5a2b, pilot: 0x6b4a2f },
    desc: 'A shiny gold triplane. Fast AND turny. The prize plane!',
  },
  {
    id: 'lightning', name: 'P-38 Lightning', price: 2200, wingCount: 1, scale: 1.08,
    speedMul: 1.4, turnMul: 0.88,
    colors: { body: 0x3d4756, stripe: 0xff8c42, engine: 0x22262c, propeller: 0x22262c, pilot: 0x6b4a2f },
    desc: 'The fastest plane in the shop. Big, bold and hard to turn.',
  },
];

let coins = 0;
let ownedPlaneIds = ['fokker']; // the first plane is always yours
let selectedPlaneId = 'fokker';
try {
  coins = Math.max(0, Math.floor(Number(localStorage.getItem('skyAcesCoins')) || 0));
  const savedOwned = JSON.parse(localStorage.getItem('skyAcesOwnedPlanes') || '[]');
  if (Array.isArray(savedOwned)) {
    for (const id of savedOwned) {
      if (PLANE_CATALOG.some((p) => p.id === id) && !ownedPlaneIds.includes(id)) ownedPlaneIds.push(id);
    }
  }
  const savedSelected = localStorage.getItem('skyAcesPlane');
  if (ownedPlaneIds.includes(savedSelected)) selectedPlaneId = savedSelected;
} catch {
  // this browser does not allow saving: coins and planes only last until the page closes
}
let selectedPlaneDef = PLANE_CATALOG.find((p) => p.id === selectedPlaneId) || PLANE_CATALOG[0];

// ============================================================
//  UPGRADES
//  Four upgrades that work with every plane. Each has maxLevel
//  steps and gets more expensive every step. Levels are saved
//  in this browser along with your coins and planes.
// ============================================================
const UPGRADE_CATALOG = [
  { id: 'engine', icon: '⚙️', name: 'Engine', desc: 'Flies 10% faster per level.', baseCost: 100, maxLevel: 5 },
  { id: 'handling', icon: '🪶', name: 'Handling', desc: 'Turns 10% quicker per level.', baseCost: 100, maxLevel: 5 },
  { id: 'guns', icon: '🔫', name: 'Guns', desc: 'Shoots 10% faster per level.', baseCost: 150, maxLevel: 5 },
  { id: 'clock', icon: '⏱️', name: 'Clock', desc: 'Arcade rewards give 20% more time per level (Arcade only).', baseCost: 120, maxLevel: 5 },
];
const upgradeLevels = Object.fromEntries(UPGRADE_CATALOG.map((def) => [def.id, 0]));
try {
  const savedUpgrades = JSON.parse(localStorage.getItem('skyAcesUpgrades') || '{}');
  for (const def of UPGRADE_CATALOG) {
    const level = Math.floor(Number(savedUpgrades[def.id]) || 0);
    upgradeLevels[def.id] = Math.min(def.maxLevel, Math.max(0, level));
  }
} catch {
  // could not load upgrades: they all start at level 0 for this session
}
function getUpgradeLevel(id) {
  return upgradeLevels[id] || 0;
}
function upgradeCost(def) {
  const level = getUpgradeLevel(def.id);
  return level >= def.maxLevel ? null : def.baseCost * (level + 1);
}
function speedUpgradeMul() {
  return 1 + 0.1 * getUpgradeLevel('engine');
}
function turnUpgradeMul() {
  return 1 + 0.1 * getUpgradeLevel('handling');
}
function gunUpgradeMul() {
  return 1 - 0.1 * getUpgradeLevel('guns');
}
function timeUpgradeMul() {
  return 1 + 0.2 * getUpgradeLevel('clock');
}

// ============================================================
//  ACHIEVEMENTS
//  Lifetime goals are saved in this browser. `stat` goals count actions;
//  special goals count visited worlds, power types, owned planes or other medals.
// ============================================================
const ACHIEVEMENTS = [
  { id: 'firstFlight', icon: '🛫', name: 'Wheels Up', desc: 'Start your first flight.', stat: 'flights', goal: 1 },
  { id: 'firstRing', icon: '💍', name: 'Thread the Needle', desc: 'Fly through 1 golden ring.', stat: 'rings', goal: 1 },
  { id: 'ringRunner', icon: '🌀', name: 'Ring Runner', desc: 'Fly through 25 golden rings.', stat: 'rings', goal: 25 },
  { id: 'firstBalloon', icon: '🎈', name: 'Balloon Buster', desc: 'Pop 1 hot-air balloon.', stat: 'balloons', goal: 1 },
  { id: 'balloonBaron', icon: '🎪', name: 'Sky Carnival', desc: 'Pop 25 hot-air balloons.', stat: 'balloons', goal: 25 },
  { id: 'firstEnemy', icon: '💥', name: 'First Dogfight', desc: 'Shoot down 1 enemy plane.', stat: 'enemies', goal: 1 },
  { id: 'acePilot', icon: '🏅', name: 'Ace Pilot', desc: 'Shoot down 5 enemy planes.', stat: 'enemies', goal: 5 },
  { id: 'bossBreaker', icon: '👹', name: 'Boss Breaker', desc: 'Defeat the giant boss plane.', stat: 'bosses', goal: 1 },
  { id: 'loopPilot', icon: '🔄', name: 'Loop-de-Loop', desc: 'Perform a loop-the-loop.', stat: 'loops', goal: 1 },
  { id: 'firstPortal', icon: '🌈', name: 'Through the Looking Sky', desc: 'Fly through a sky portal.', stat: 'portals', goal: 1 },
  { id: 'worldTour', icon: '🌍', name: 'World Tour', desc: 'Visit all 4 worlds.', special: 'worlds', goal: 4 },
  { id: 'firstPower', icon: '🎁', name: 'Gift Grabber', desc: 'Collect 1 power-up box.', stat: 'powerBoxes', goal: 1 },
  { id: 'allPowers', icon: '⚡', name: 'Fully Charged', desc: 'Try all 4 power-up types.', special: 'powerTypes', goal: 4 },
  { id: 'newWings', icon: '🛒', name: 'New Wings', desc: 'Buy a plane in the shop.', stat: 'planesBought', goal: 1 },
  { id: 'fullHangar', icon: '🛩️', name: 'Full Hangar', desc: 'Own every plane in the shop.', special: 'planesOwned', goal: PLANE_CATALOG.length },
  { id: 'coinCollector', icon: '🪙', name: 'Coin Cloud', desc: 'Earn 1,000 coins over all your flights.', stat: 'coinsEarned', goal: 1000 },
  { id: 'multiplayerDebut', icon: '🤝', name: 'Squadron Up', desc: 'Join a multiplayer game.', stat: 'multiplayerFlights', goal: 1 },
  { id: 'multiplayerWin', icon: '🎯', name: 'Friendly Rival', desc: 'Shoot down another player.', stat: 'multiplayerKills', goal: 1 },
  { id: 'highScore', icon: '🏆', name: 'High Flyer', desc: 'Score 2,500 points in one Arcade flight.', stat: 'highScore', goal: 2500 },
  { id: 'frequentFlyer', icon: '🧳', name: 'Frequent Flyer', desc: 'Start 25 flights.', stat: 'flights', goal: 25 },
  { id: 'ringRoyalty', icon: '💎', name: 'Ring Royalty', desc: 'Fly through 100 golden rings.', stat: 'rings', goal: 100 },
  { id: 'balloonBlizzard', icon: '🌪️', name: 'Balloon Blizzard', desc: 'Pop 100 hot-air balloons.', stat: 'balloons', goal: 100 },
  { id: 'sharpshooter', icon: '🎯', name: 'Sharpshooter', desc: 'Land 50 hits on enemy planes.', stat: 'enemyHits', goal: 50 },
  { id: 'loopChampion', icon: '🌀', name: 'Loop Champion', desc: 'Perform 10 loop-the-loops.', stat: 'loops', goal: 10 },
  { id: 'portalHopper', icon: '🚪', name: 'Portal Hopper', desc: 'Fly through 20 sky portals.', stat: 'portals', goal: 20 },
  { id: 'boxCollector', icon: '📦', name: 'Box Collector', desc: 'Collect 50 power-up boxes.', stat: 'powerBoxes', goal: 50 },
  { id: 'bossHunter', icon: '🐲', name: 'Boss Hunter', desc: 'Defeat 5 giant boss planes.', stat: 'bosses', goal: 5 },
  { id: 'coinTycoon', icon: '💰', name: 'Coin Tycoon', desc: 'Earn 10,000 coins over all your flights.', stat: 'coinsEarned', goal: 10000 },
  { id: 'skyChampion', icon: '🥇', name: 'Sky Champion', desc: 'Score 10,000 points in one Arcade flight.', stat: 'highScore', goal: 10000 },
  { id: 'skyLegend', icon: '👑', name: 'Sky Legend', desc: 'Unlock all 29 other achievements.', special: 'legend', goal: 29 },
];
const ACHIEVEMENT_STATS = [
  'flights', 'rings', 'balloons', 'enemies', 'enemyHits', 'bosses', 'loops', 'portals',
  'powerBoxes', 'planesBought', 'coinsEarned', 'multiplayerFlights', 'multiplayerKills', 'highScore',
];
const achievementStats = Object.fromEntries(ACHIEVEMENT_STATS.map((name) => [name, 0]));
const achievementWorlds = new Set();
const achievementPowerTypes = new Set();
let unlockedAchievements = new Set();
try {
  const saved = JSON.parse(localStorage.getItem('skyAcesAchievements') || '{}');
  for (const name of ACHIEVEMENT_STATS) {
    if (Number.isFinite(saved.stats?.[name])) achievementStats[name] = Math.max(0, saved.stats[name]);
  }
  for (const world of saved.worlds || []) if (Number.isInteger(world) && world >= 0 && world < WORLD_NAMES.length) achievementWorlds.add(world);
  for (const type of saved.powerTypes || []) if (typeof type === 'string') achievementPowerTypes.add(type);
  if (Array.isArray(saved.unlocked)) {
    unlockedAchievements = new Set(saved.unlocked.filter((id) => ACHIEVEMENTS.some((a) => a.id === id)));
  }
} catch {
  // Saving is optional: achievements still work until this page is closed.
}

const achievementsScreen = document.getElementById('achievements');
const achievementsButtonDesc = document.getElementById('achievementsButtonDesc');
const achievementsFabCount = document.getElementById('achievementsFabCount');
const achievementSummary = document.getElementById('achievementSummary');
const achievementGrid = document.getElementById('achievementGrid');
const achievementToast = document.getElementById('achievementToast');
const achievementToastName = document.getElementById('achievementToastName');
const achievementToastDesc = document.getElementById('achievementToastDesc');
const achievementToastQueue = [];
let achievementToastTimer = null;

function saveAchievements() {
  try {
    localStorage.setItem('skyAcesAchievements', JSON.stringify({
      stats: achievementStats,
      worlds: [...achievementWorlds],
      powerTypes: [...achievementPowerTypes],
      unlocked: [...unlockedAchievements],
    }));
  } catch {
    // Could not save: keep the progress for this session.
  }
}

function achievementProgress(def) {
  if (def.stat) return achievementStats[def.stat] || 0;
  if (def.special === 'worlds') return achievementWorlds.size;
  if (def.special === 'powerTypes') return achievementPowerTypes.size;
  if (def.special === 'planesOwned') return ownedPlaneIds.length;
  if (def.special === 'legend') return [...unlockedAchievements].filter((id) => id !== 'skyLegend').length;
  return 0;
}

function updateAchievementsButton() {
  achievementsButtonDesc.textContent = `${unlockedAchievements.size} of ${ACHIEVEMENTS.length} unlocked`;
  achievementsFabCount.textContent = `${unlockedAchievements.size}/${ACHIEVEMENTS.length}`;
  achievementSummary.textContent = `${unlockedAchievements.size} / ${ACHIEVEMENTS.length} unlocked`;
}

function drawAchievements() {
  achievementGrid.textContent = '';
  for (const def of ACHIEVEMENTS) {
    const unlocked = unlockedAchievements.has(def.id);
    const card = document.createElement('div');
    card.className = `achievementCard${unlocked ? ' unlocked' : ''}`;
    const icon = document.createElement('div');
    icon.className = 'achievementIcon';
    icon.textContent = unlocked ? def.icon : '🔒';
    const name = document.createElement('div');
    name.className = 'achievementName';
    name.textContent = def.name;
    const desc = document.createElement('div');
    desc.className = 'achievementDesc';
    desc.textContent = def.desc;
    const progress = document.createElement('div');
    progress.className = 'achievementProgress';
    const value = Math.min(achievementProgress(def), def.goal);
    progress.textContent = unlocked ? 'UNLOCKED ✓' : `${value.toLocaleString()} / ${def.goal.toLocaleString()}`;
    card.append(icon, name, desc, progress);
    achievementGrid.appendChild(card);
  }
  updateAchievementsButton();
}

function showNextAchievementToast() {
  if (achievementToastTimer || achievementToastQueue.length === 0) return;
  const def = achievementToastQueue.shift();
  achievementToastName.textContent = `${def.icon} ${def.name}`;
  achievementToastDesc.textContent = def.desc;
  achievementToast.style.display = 'block';
  achievementToastTimer = setTimeout(() => {
    achievementToast.style.display = 'none';
    achievementToastTimer = null;
    showNextAchievementToast();
  }, 3500);
}

function unlockAchievement(id) {
  if (unlockedAchievements.has(id)) return;
  const def = ACHIEVEMENTS.find((achievement) => achievement.id === id);
  if (!def) return;
  unlockedAchievements.add(id);
  saveAchievements();
  updateAchievementsButton();
  if (achievementsScreen.style.display === 'flex') drawAchievements();
  achievementToastQueue.push(def);
  showNextAchievementToast();
}

function checkAchievements() {
  for (const def of ACHIEVEMENTS) {
    if (!unlockedAchievements.has(def.id) && achievementProgress(def) >= def.goal) unlockAchievement(def.id);
  }
}

function addAchievementStat(stat, amount = 1) {
  if (!ACHIEVEMENT_STATS.includes(stat) || !Number.isFinite(amount)) return;
  achievementStats[stat] = Math.max(0, achievementStats[stat] + amount);
  saveAchievements();
  checkAchievements();
}

function recordAchievementHighScore(value) {
  if (value <= achievementStats.highScore) return;
  achievementStats.highScore = value;
  saveAchievements();
  checkAchievements();
}

function visitAchievementWorld(world) {
  if (achievementWorlds.has(world)) return;
  achievementWorlds.add(world);
  saveAchievements();
  checkAchievements();
}

function collectAchievementPower(type) {
  addAchievementStat('powerBoxes');
  if (achievementPowerTypes.has(type)) return;
  achievementPowerTypes.add(type);
  saveAchievements();
  checkAchievements();
}

function openAchievements() {
  if (achievementsScreen.style.display === 'flex') return;
  if (inMenu) {
    hideShop();
    hideLeaderboard();
    document.getElementById('lobby').style.display = 'none';
    document.getElementById('menu').style.display = 'none';
  }
  achievementsScreen.style.display = 'flex';
  checkAchievements();
  drawAchievements();
}

function hideAchievements() {
  achievementsScreen.style.display = 'none';
  if (inMenu) document.getElementById('menu').style.display = 'flex';
}

function toggleAchievements() {
  if (achievementsScreen.style.display === 'flex') hideAchievements();
  else openAchievements();
}

document.getElementById('achievementsButton').addEventListener('click', openAchievements);
document.getElementById('achievementsBack').addEventListener('click', hideAchievements);
document.getElementById('achievementsFab').addEventListener('click', toggleAchievements);
updateAchievementsButton();
drawAchievements();
checkAchievements();

const coinsLabel = document.getElementById('coins');
const shopCoinsLabel = document.getElementById('shopCoins');
const shopButtonDesc = document.getElementById('shopButtonDesc');
const shopScreen = document.getElementById('shop');
const shopCardsEl = document.getElementById('shopCards');
const upgradeCardsEl = document.getElementById('upgradeCards');
const upgradeSummaryEl = document.getElementById('upgradeSummary');
const shopMessageEl = document.getElementById('shopMessage');

function saveShop() {
  try {
    localStorage.setItem('skyAcesCoins', String(coins));
    localStorage.setItem('skyAcesOwnedPlanes', JSON.stringify(ownedPlaneIds));
    localStorage.setItem('skyAcesPlane', selectedPlaneId);
    localStorage.setItem('skyAcesUpgrades', JSON.stringify(upgradeLevels));
  } catch {
    // could not save: never mind
  }
}

// Puts the coin count in the HUD, on the menu button and at the top of the shop.
function showCoins() {
  if (coinsLabel) coinsLabel.textContent = coins;
  if (shopCoinsLabel) shopCoinsLabel.textContent = `🪙 Coins: ${coins}`;
  if (shopButtonDesc) shopButtonDesc.textContent = `${selectedPlaneDef.name} · 🪙 ${coins} coins — tap to change plane`;
}

// Earn some coins (rings, balloons and shot-down planes pay out).
function earnCoins(amount) {
  if (inMenu || gameOver || !(amount > 0)) return;
  coins += amount;
  addAchievementStat('coinsEarned', amount);
  saveShop();
  showCoins();
}

// Swaps your plane's model for a new one. The gun flash and the fire
// (defined further down the file) move across to the new model.
// This only happens when you click in the shop, by which time the
// whole file has loaded, so those later names are ready to use.
function rebuildPlayerPlane(def) {
  const oldMesh = plane.mesh;
  const newMesh = makePlane(def.colors, def.wingCount);
  newMesh.scale.setScalar(def.scale);
  newMesh.add(flash, planeFire);
  newMesh.position.copy(oldMesh.position);
  newMesh.quaternion.copy(oldMesh.quaternion);
  newMesh.visible = oldMesh.visible;
  if (multiplayer) newMesh.userData.paintMaterial.color.set(myColor); // keep your multiplayer colour
  scene.add(newMesh);
  scene.remove(oldMesh);
  plane.mesh = newMesh;
}

// Makes one card per plane in the shop.
function drawShopCards() {
  shopCardsEl.textContent = '';
  for (const def of PLANE_CATALOG) {
    const owned = ownedPlaneIds.includes(def.id);
    const selected = def.id === selectedPlaneId;
    const card = document.createElement('div');
    card.className = `shopCard${selected ? ' selected' : ''}`;

    const swatch = document.createElement('div');
    swatch.className = 'shopSwatch';
    swatch.textContent = '✈️';
    const bodyHex = `#${def.colors.body.toString(16).padStart(6, '0')}`;
    const stripeHex = `#${def.colors.stripe.toString(16).padStart(6, '0')}`;
    swatch.style.background = `linear-gradient(to bottom, ${bodyHex} 55%, ${stripeHex} 55%, ${stripeHex} 72%, ${bodyHex} 72%)`;
    card.appendChild(swatch);

    const name = document.createElement('div');
    name.className = 'shopName';
    name.textContent = def.name;
    card.appendChild(name);

    const desc = document.createElement('div');
    desc.className = 'shopDesc';
    desc.textContent = def.desc;
    card.appendChild(desc);

    const stats = document.createElement('div');
    stats.className = 'shopStats';
    const totalSpeed = Number((def.speedMul * speedUpgradeMul()).toFixed(2));
    const totalTurn = Number((def.turnMul * turnUpgradeMul()).toFixed(2));
    stats.textContent = `Speed ×${totalSpeed} · Turn ×${totalTurn}`;
    card.appendChild(stats);

    const button = document.createElement('button');
    button.className = 'modeButton small';
    if (selected) {
      button.textContent = 'SELECTED ✓';
      button.disabled = true;
    } else if (owned) {
      button.textContent = 'FLY THIS';
      button.addEventListener('click', () => choosePlane(def.id));
    } else {
      button.textContent = def.price === 0 ? 'BUY · FREE' : `BUY · 🪙${def.price}`;
      button.disabled = coins < def.price;
      button.addEventListener('click', () => buyPlane(def.id));
    }
    card.appendChild(button);
    shopCardsEl.appendChild(card);
  }
  drawUpgradeCards();
}

// Makes one card per upgrade under the plane cards in the shop.
function drawUpgradeCards() {
  if (!upgradeCardsEl) return;
  upgradeCardsEl.textContent = '';
  for (const def of UPGRADE_CATALOG) {
    const level = getUpgradeLevel(def.id);
    const maxed = level >= def.maxLevel;
    const cost = upgradeCost(def);
    const card = document.createElement('div');
    card.className = `shopCard upgradeCard${maxed ? ' selected' : ''}`;

    const icon = document.createElement('div');
    icon.className = 'upgradeIcon';
    icon.textContent = def.icon;
    card.appendChild(icon);

    const name = document.createElement('div');
    name.className = 'shopName';
    name.textContent = def.name;
    card.appendChild(name);

    const desc = document.createElement('div');
    desc.className = 'shopDesc';
    desc.textContent = def.desc;
    card.appendChild(desc);

    const pips = [];
    for (let i = 0; i < def.maxLevel; i++) pips.push(i < level ? '●' : '○');
    const levelLine = document.createElement('div');
    levelLine.className = 'shopStats';
    levelLine.textContent = `Level ${level}/${def.maxLevel}  ${pips.join('')}`;
    card.appendChild(levelLine);

    const button = document.createElement('button');
    button.className = 'modeButton small';
    if (maxed) {
      button.textContent = 'MAXED ✓';
      button.disabled = true;
    } else {
      button.textContent = `UPGRADE · 🪙${cost}`;
      button.addEventListener('click', () => buyUpgrade(def.id));
    }
    card.appendChild(button);
    upgradeCardsEl.appendChild(card);
  }
  if (upgradeSummaryEl) {
    const engine = getUpgradeLevel('engine') * 10;
    const handling = getUpgradeLevel('handling') * 10;
    const guns = getUpgradeLevel('guns') * 10;
    const clock = getUpgradeLevel('clock') * 20;
    upgradeSummaryEl.textContent = `Your bonuses: ⚙️ +${engine}% speed · 🪶 +${handling}% turn · 🔫 +${guns}% fire rate · ⏱️ +${clock}% Arcade time`;
  }
}

// Buy the next level of an upgrade.
function buyUpgrade(id) {
  const def = UPGRADE_CATALOG.find((u) => u.id === id);
  if (!def) return;
  const level = getUpgradeLevel(id);
  if (level >= def.maxLevel) return;
  const cost = upgradeCost(def);
  if (coins < cost) {
    shopMessageEl.textContent = `You need 🪙${cost} for the ${def.name} upgrade. Fly through some rings first!`;
    return;
  }
  coins -= cost;
  upgradeLevels[id] = level + 1;
  saveShop();
  showCoins();
  drawShopCards();
  shopMessageEl.textContent = `${def.name} upgraded to level ${upgradeLevels[id]}!`;
}

// Fly the given plane (you must own it first).
function choosePlane(id) {
  const def = PLANE_CATALOG.find((p) => p.id === id);
  if (!def || !ownedPlaneIds.includes(id)) return;
  selectedPlaneId = id;
  selectedPlaneDef = def;
  saveShop();
  rebuildPlayerPlane(def);
  showCoins();
  drawShopCards();
}

// Buy a plane with coins, then fly it straight away.
function buyPlane(id) {
  const def = PLANE_CATALOG.find((p) => p.id === id);
  if (!def || ownedPlaneIds.includes(id)) return;
  if (coins < def.price) {
    shopMessageEl.textContent = `You need 🪙${def.price} for the ${def.name}. Fly through some rings first!`;
    return;
  }
  coins -= def.price;
  ownedPlaneIds.push(id);
  addAchievementStat('planesBought');
  saveShop();
  choosePlane(id);
  shopMessageEl.textContent = `You bought the ${def.name}! Happy flying!`;
}

function openShop() {
  if (!inMenu) return;
  hideAchievements();
  hideLeaderboard();
  document.getElementById('menu').style.display = 'none';
  shopScreen.style.display = 'flex';
  shopMessageEl.textContent = '';
  showCoins();
  drawShopCards();
}

function hideShop() {
  shopScreen.style.display = 'none';
  if (inMenu) document.getElementById('menu').style.display = 'flex';
}

function toggleShop() {
  if (shopScreen.style.display === 'flex') hideShop();
  else openShop();
}

document.getElementById('shopButton').addEventListener('click', openShop);
document.getElementById('shopBack').addEventListener('click', hideShop);
showCoins();
drawShopCards();

// ============================================================
//  HOT AIR BALLOONS
//  The balloon shape is made by spinning a curved outline around
//  its vertical axis, then painting it in stripes.
// ============================================================
const BALLOON_SIDES = 10;
const BALLOON_COLORS = [
  [0xe8443a, 0xfff4dc],  // red and cream
  [0xf7b32b, 0xf25c3c],  // yellow and orange
  [0x3fa7e8, 0xfff4dc],  // blue and cream
  [0x6cc24a, 0xffe36e],  // green and yellow
  [0xb86bd6, 0xffc2d6],  // purple and pink
];

function makeBalloonShape(colorA, colorB) {
  // The outline of a balloon, from the mouth at the bottom up to the top.
  const outline = [
    [1.2, -7.6], [2.0, -6.2], [3.6, -4.2], [5.2, -1.8], [6.0, 0.5],
    [5.8, 2.6], [4.6, 5.0], [2.6, 6.5], [0.0, 7.0],
  ].map(([radius, y]) => new THREE.Vector2(radius, y));
  const geo = new THREE.LatheGeometry(outline, BALLOON_SIDES).toNonIndexed();

  // Each slice of the shape gets one of the two colours, which makes stripes.
  const positions = geo.attributes.position;
  const colors = new Float32Array(positions.count * 3);
  const a = new THREE.Color(colorA), b = new THREE.Color(colorB), color = new THREE.Color();
  for (let i = 0; i < positions.count; i += 3) {
    const x = (positions.getX(i) + positions.getX(i + 1) + positions.getX(i + 2)) / 3;
    const z = (positions.getZ(i) + positions.getZ(i + 1) + positions.getZ(i + 2)) / 3;
    const angle = (Math.atan2(x, z) + Math.PI * 2) % (Math.PI * 2);
    const slice = Math.floor((angle / (Math.PI * 2)) * BALLOON_SIDES);
    color.copy(slice % 2 === 0 ? a : b);
    for (let j = 0; j < 3; j++) {
      colors[(i + j) * 3] = color.r;
      colors[(i + j) * 3 + 1] = color.g;
      colors[(i + j) * 3 + 2] = color.b;
    }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

const balloonMaterial = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const burstMaterial = flatMaterial(0xffffff); // shown for a moment when a balloon pops
const basketMaterial = flatMaterial(0x9a6a3a);
// One balloon shape per colour scheme, shared by all the balloons that use it.
const balloonShapes = BALLOON_COLORS.map(([colorA, colorB]) => makeBalloonShape(colorA, colorB));

function makeBalloon(shape) {
  const balloon = new THREE.Group();

  const envelope = new THREE.Mesh(shape, balloonMaterial);
  balloon.add(envelope);

  // The basket hangs below, on four ropes. They are joined into one shape.
  const hanging = [new THREE.BoxGeometry(1.7, 1.3, 1.7).translate(0, -10.4, 0)];
  for (const x of [-0.7, 0.7]) {
    for (const z of [-0.7, 0.7]) {
      hanging.push(new THREE.BoxGeometry(0.07, 2.3, 0.07).translate(x, -8.7, z));
    }
  }
  balloon.add(new THREE.Mesh(mergeShapes(hanging), basketMaterial));

  balloon.userData.envelope = envelope;
  return balloon;
}

// ============================================================
//  BUILD THE WORLD
// ============================================================
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true });
} catch (error) {
  document.getElementById('hint').textContent = 'Sorry — this browser could not start 3D graphics (WebGL).';
  throw error;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(SKY_HORIZON, 180, 800); // distant things fade into the sky colour

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.5, 5000);

// Lights: soft light from the whole sky, plus the sun.
const skyLight = new THREE.HemisphereLight(0xffffff, 0x9cc4e0, 1.7);
scene.add(skyLight);
const sun = new THREE.DirectionalLight(0xfff0d0, 2.0);
scene.add(sun);
scene.add(sun.target);

const sky = makeSky();
scene.add(sky);
const globes = WORLD_NAMES.map((_, world) => makeGlobe(world));
for (const world of globes) scene.add(world);
for (let i = 1; i < globes.length; i++) globes[i].visible = false;
const clouds = makeClouds();
scene.add(clouds);

// The plane and everything we need to know about how it is flying.
//   pos     = where it is
//   up      = the direction from the globe's centre to the plane
//   heading = the direction it is flying, flat along the ground
// It starts over the sea with a coastline ahead.
const START_UP = new THREE.Vector3(-0.664, 0.054, 0.746).normalize();
const START_HEADING = new THREE.Vector3(-0.736, 0.131, -0.664);
const plane = {
  mesh: makePlane(selectedPlaneDef.colors, selectedPlaneDef.wingCount),
  pos: START_UP.clone().multiplyScalar(GLOBE_RADIUS + CRUISE_ALTITUDE),
  up: START_UP.clone(),
  heading: START_HEADING.clone(),
  bank: 0,   // roll: + is right wing down
  pitch: 0,  // + is nose up
  speed: PLANE_SPEED,
  prevPos: START_UP.clone().multiplyScalar(GLOBE_RADIUS + CRUISE_ALTITUDE), // where it was last frame
  looping: false,   // true while doing a loop-the-loop
  loopAngle: 0,     // how far round the loop the nose has swung (0 to 2 * PI)
  crashing: false,  // true after the last hit, while the plane falls in flames
  down: false,       // true once the crashed plane has reached the ground
};
scene.add(plane.mesh);
plane.mesh.scale.setScalar(selectedPlaneDef.scale); // shop planes can be a little bigger or smaller

// A soft dark blob under the plane, so you can tell how high you are.
const shadow = new THREE.Mesh(
  new THREE.CircleGeometry(3.4, 14),
  new THREE.MeshBasicMaterial({ color: 0x0b2a4a, transparent: true, opacity: 0.28, depthWrite: false }),
);
scene.add(shadow);

// The camera remembers its own direction, so it can follow smoothly.
const cameraHeading = plane.heading.clone();
const cameraUp = plane.up.clone();
let cameraLean = 0;

// ---- Hot air balloons ----
// Each balloon is: 'growing' (just appeared) -> 'alive' -> 'popping' -> 'falling' -> 'gone' -> 'growing' ...
const balloons = [];
const popTime = 0.3;    // seconds the balloon swells before it bursts
const growTime = 0.8;   // seconds a new balloon takes to inflate
let popped = 0;
const poppedLabel = document.getElementById('popped');

function addBalloon(direction, altitude) {
  const mesh = makeBalloon(balloonShapes[balloons.length % balloonShapes.length]);
  mesh.scale.setScalar(BALLOON_SCALE);
  mesh.quaternion.setFromUnitVectors(UP, direction);
  mesh.position.copy(direction).multiplyScalar(altitude);
  scene.add(mesh);
  balloons.push({ mesh, direction: direction.clone(), altitude, state: 'alive', timer: 0 });
}

function makeBalloons() {
  // The first balloon floats straight ahead of where you start: an easy first target.
  const ahead = plane.pos.clone();
  moveAroundGlobe(ahead, START_HEADING.clone(), 0, 240);
  addBalloon(ahead.clone().normalize(), GLOBE_RADIUS + CRUISE_ALTITUDE + 1);

  // The rest are scattered around the globe, not too close to each other.
  const rand = makeRandom(99);
  for (let tries = 0; balloons.length < BALLOON_COUNT && tries < 3000; tries++) {
    const direction = randomDirection(rand);
    const altitude = GLOBE_RADIUS + 24 + rand() * 46;
    const spot = direction.clone().multiplyScalar(altitude);
    if (balloons.some((b) => b.mesh.position.distanceTo(spot) < 110)) continue;
    addBalloon(direction, altitude);
  }
}
makeBalloons();

function popBalloon(balloon) {
  balloon.state = 'popping';
  balloon.timer = 0;
  popped++;
  poppedLabel.textContent = popped;
  addAchievementStat('balloons');
  reward(BALLOON_POINTS, BALLOON_TIME);
  earnCoins(BALLOON_COINS);
}

function updateBalloons(dt) {
  for (const b of balloons) {
    b.timer += dt;

    if (b.state === 'growing') {
      // A new balloon inflates.
      const t = Math.min(b.timer / growTime, 1);
      b.mesh.scale.setScalar(BALLOON_SCALE * t);
      if (t >= 1) { b.state = 'alive'; b.timer = 0; }

    } else if (b.state === 'alive') {
      // Float gently up and down, turning slowly.
      b.mesh.position.copy(b.direction).multiplyScalar(b.altitude + Math.sin(b.timer * 0.9) * 1.5);
      b.mesh.rotateY(0.12 * dt);

    } else if (b.state === 'popping') {
      // Hit! The balloon flashes white and swells for a moment...
      const t = Math.min(b.timer / popTime, 1);
      b.mesh.userData.envelope.material = burstMaterial;
      b.mesh.userData.envelope.scale.setScalar(1 + t * 0.4);
      if (t >= 1) {
        b.mesh.userData.envelope.visible = false;
        b.state = 'falling';
        b.timer = 0;
      }

    } else if (b.state === 'falling') {
      // ...then the basket tumbles down out of the sky.
      const fall = 0.5 * 45 * b.timer * b.timer;
      b.mesh.position.copy(b.direction).multiplyScalar(b.altitude - fall);
      b.mesh.rotateX(4 * dt);
      if (fall > b.altitude - GLOBE_RADIUS - groundHeight(b.direction)) {
        b.mesh.visible = false;
        b.state = 'gone';
        b.timer = 0;
      }

    } else if (b.state === 'gone') {
      // After a while, a new balloon appears in the same place.
      if (b.timer > BALLOON_RESPAWN) {
        const envelope = b.mesh.userData.envelope;
        envelope.material = balloonMaterial;
        envelope.scale.setScalar(1);
        envelope.visible = true;
        b.mesh.visible = true;
        b.mesh.scale.setScalar(0.01);
        b.mesh.position.copy(b.direction).multiplyScalar(b.altitude);
        b.mesh.quaternion.setFromUnitVectors(UP, b.direction);
        b.state = 'growing';
        b.timer = 0;
      }
    }
  }
}

// ---- Golden rings ----
// Each ring is: 'growing' (just appeared) -> 'active' -> 'collected' (you flew through it) -> 'gone' -> 'growing' ...
const rings = [];
const ringRand = makeRandom(555);
let ringsFlown = 0;
const ringsLabel = document.getElementById('rings');
const ringShape = new THREE.TorusGeometry(RING_RADIUS, 1, 6, 14);
const ringMaterial = new THREE.MeshLambertMaterial({ color: 0xffd23a, emissive: 0x6b4a00, flatShading: true });

function addRing(direction, altitude, facing) {
  const mesh = new THREE.Mesh(ringShape, ringMaterial);
  mesh.position.copy(direction).multiplyScalar(altitude);
  mesh.quaternion.setFromUnitVectors(FORWARD, facing); // the hole looks along `facing`
  scene.add(mesh);
  rings.push({ mesh, position: mesh.position, facing: facing.clone(), state: 'active', timer: 0, lastSide: null });
}

function makeRings() {
  // The first ring stands straight ahead of where you start, facing you: an easy first pass.
  const ahead = plane.pos.clone();
  const heading = START_HEADING.clone();
  moveAroundGlobe(ahead, heading, 0, 150);
  addRing(ahead.clone().normalize(), GLOBE_RADIUS + CRUISE_ALTITUDE, heading);

  // The rest are scattered around the globe, not too close to each other or to a balloon.
  for (let tries = 0; rings.length < RING_COUNT && tries < 5000; tries++) {
    const direction = randomDirection(ringRand);
    const altitude = GLOBE_RADIUS + 24 + ringRand() * 51;
    const spot = direction.clone().multiplyScalar(altitude);
    if (rings.some((r) => r.position.distanceTo(spot) < 90)) continue;
    if (balloons.some((b) => b.mesh.position.distanceTo(spot) < 30)) continue;
    const facing = randomDirection(ringRand);
    facing.addScaledVector(direction, -facing.dot(direction)).normalize();
    addRing(direction, altitude, facing);
  }
}
makeRings();

// Puts a collected ring back in the game, somewhere new and well away from the player.
function placeRingAgain(ring) {
  const direction = randomDirection(ringRand);
  while (direction.clone().multiplyScalar(GLOBE_RADIUS + 45).distanceTo(plane.pos) < 300) {
    direction.copy(randomDirection(ringRand));
  }
  const facing = randomDirection(ringRand);
  facing.addScaledVector(direction, -facing.dot(direction)).normalize();
  ring.position.copy(direction).multiplyScalar(GLOBE_RADIUS + 24 + ringRand() * 51);
  ring.facing.copy(facing);
  ring.mesh.quaternion.setFromUnitVectors(FORWARD, facing);
  ring.mesh.scale.setScalar(0.01);
  ring.mesh.visible = true;
  ring.state = 'growing';
  ring.timer = 0;
  ring.lastSide = null;
}

const ringSide = new THREE.Vector3();
const ringCrossing = new THREE.Vector3();

function updateRings(dt) {
  for (const ring of rings) {
    ring.timer += dt;

    if (ring.state === 'growing') {
      // A new ring swells into view.
      const t = Math.min(ring.timer / 0.6, 1);
      ring.mesh.scale.setScalar(Math.max(t, 0.01));
      if (t >= 1) { ring.state = 'active'; ring.timer = 0; }

    } else if (ring.state === 'collected') {
      // You flew through it: the ring swells up for a moment, then vanishes.
      const t = Math.min(ring.timer / 0.3, 1);
      ring.mesh.scale.setScalar(1 + t * 0.5);
      if (t >= 1) {
        ring.mesh.visible = false;
        ring.state = 'gone';
        ring.timer = 0;
      }

    } else if (ring.state === 'gone') {
      if (ring.timer > RING_RESPAWN) placeRingAgain(ring);
      continue;
    }

    if (ring.state === 'gone' || ring.state === 'collected') continue;

    // Did the plane pass through the flat face of the ring during this frame?
    // `side` says how far in front of (+) or behind (-) the face the plane is.
    const side = ringSide.copy(plane.pos).sub(ring.position).dot(ring.facing);
    if (inMenu || gameOver || inBossDimension) { // nothing counts while the menu is showing, after the game has ended, or in the boss dimension
      ring.lastSide = side;
      continue;
    }
    if (ring.lastSide !== null && side !== 0 && Math.sign(side) !== Math.sign(ring.lastSide)) {
      // Find the spot where the plane crossed the face, and check it is inside the hole.
      const t = ring.lastSide / (ring.lastSide - side);
      ringCrossing.copy(plane.pos).sub(plane.prevPos).multiplyScalar(t).add(plane.prevPos);
      if (ringCrossing.distanceTo(ring.position) < RING_RADIUS - 1) {
        ring.state = 'collected';
        ring.timer = 0;
        ringsFlown++;
        ringsLabel.textContent = ringsFlown;
        addAchievementStat('rings');
        reward(RING_POINTS, RING_TIME);
        earnCoins(RING_COINS);
        heal(2); // flying through a ring mends the plane a little
      }
    }
    ring.lastSide = side;
  }
}

// ---- Race gates ----
// Race mode gives you 10 glowing gates to fly through in order. Only the next
// gate is shown, and the finish gate is gold. Fly through all 10 to finish the
// race and try to beat your best time (saved in this browser).
const raceGates = [];
let raceTime = 0;       // seconds since the race started
let raceGateIndex = 0;  // which gate you are heading for next
const raceGateLabel = document.getElementById('raceGate');
const raceTimeLabel = document.getElementById('raceTime');
const raceSide = new THREE.Vector3();
const raceCrossing = new THREE.Vector3();

function makeRaceGates() {
  const geometry = new THREE.TorusGeometry(RACE_GATE_RADIUS + 1, 1.2, 8, 20);
  const gateMaterial = new THREE.MeshLambertMaterial({ color: 0x35e6ff, emissive: 0x0a5a70, flatShading: true });
  const finishMaterial = new THREE.MeshLambertMaterial({ color: 0xffd23a, emissive: 0x6b4a00, flatShading: true });
  const startPoint = plane.pos.clone();
  const routePos = plane.pos.clone();
  const heading = START_HEADING.clone();
  const points = [];
  const ups = [];

  // First work out where every gate goes: a zig-zag course that climbs and dives.
  for (let i = 0; i < RACE_GATE_COUNT; i++) {
    moveAroundGlobe(routePos, heading, 0, i === 0 ? 150 : RACE_GATE_SPACING);
    const up = routePos.clone().normalize();
    const side = new THREE.Vector3().crossVectors(heading, up).normalize();
    const offset = i === 0 ? 0 : (i % 2 === 1 ? RACE_GATE_OFFSET : -RACE_GATE_OFFSET);
    const wiggle = Math.sin(i * 1.4) * 9;
    // Keep every gate comfortably above the ground, even over tall hills.
    const altitude = Math.max(
      GLOBE_RADIUS + CRUISE_ALTITUDE + 10 + wiggle,
      GLOBE_RADIUS + groundHeight(up) + MIN_CLEARANCE + 8,
    );
    points.push(up.clone().multiplyScalar(altitude).addScaledVector(side, offset));
    ups.push(up);
  }

  // Now make the gates, each facing along the bend in the course.
  for (let i = 0; i < RACE_GATE_COUNT; i++) {
    const position = points[i];
    const up = ups[i];
    let facing;
    if (i === 0) facing = position.clone().sub(startPoint);
    else if (i === RACE_GATE_COUNT - 1) facing = position.clone().sub(points[i - 1]);
    else facing = points[i + 1].clone().sub(points[i - 1]);
    facing.addScaledVector(up, -facing.dot(up)).normalize();
    if (facing.lengthSq() < 0.001) facing.copy(START_HEADING);

    const mesh = new THREE.Mesh(geometry, i === RACE_GATE_COUNT - 1 ? finishMaterial : gateMaterial);
    mesh.position.copy(position);
    mesh.quaternion.setFromUnitVectors(FORWARD, facing);
    mesh.visible = false;
    scene.add(mesh);
    raceGates.push({ mesh, position, facing, lastSide: null });
  }
}
makeRaceGates();

// Shows a race time like 0:12.4 (minutes, seconds, tenths of a second).
function formatRaceTime(seconds) {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const tenths = Math.floor((safe - Math.floor(safe)) * 10);
  return `${minutes}:${String(secs).padStart(2, '0')}.${tenths}`;
}

function showRaceHud() {
  const gate = raceGates[raceGateIndex];
  if (gate) {
    const distance = Math.round(gate.position.distanceTo(plane.pos));
    raceGateLabel.textContent = `${raceGateIndex + 1} / ${RACE_GATE_COUNT} · ${distance} m`;
  } else {
    raceGateLabel.textContent = `${RACE_GATE_COUNT} / ${RACE_GATE_COUNT} ✓`;
  }
  raceTimeLabel.textContent = formatRaceTime(raceTime);
}

// Gets everything ready for a race and clears the other objects out of the way.
function startRace() {
  raceTime = 0;
  raceGateIndex = 0;
  for (let i = 0; i < raceGates.length; i++) {
    const gate = raceGates[i];
    gate.lastSide = null;
    gate.mesh.visible = i === 0;
    gate.mesh.scale.setScalar(1);
  }
  // The race course is just gates: no golden rings, balloons, gift boxes, enemies or portals.
  for (const ring of rings) ring.mesh.visible = false;
  for (const balloon of balloons) balloon.mesh.visible = false;
  for (const box of powerBoxes) box.mesh.visible = false;
  for (const enemy of enemies) enemy.mesh.visible = false;
  for (const portal of portals) portal.mesh.visible = false;
  boss.mesh.visible = false;
  boss.fire.visible = false;
  returnPortal.mesh.visible = false;
  showRaceHud();
}

function passRaceGate() {
  const gate = raceGates[raceGateIndex];
  if (!gate) return;
  gate.mesh.visible = false;
  earnCoins(RACE_GATE_COINS);
  raceGateIndex++;
  if (raceGateIndex >= RACE_GATE_COUNT) {
    endGame('RACE COMPLETE!');
    return;
  }
  const next = raceGates[raceGateIndex];
  next.lastSide = null;
  next.mesh.visible = true;
  next.mesh.scale.setScalar(1);
  showNotice(`🏁 Gate ${raceGateIndex} cleared! Next: gate ${raceGateIndex + 1}`, 1.5);
}

function updateRace(dt) {
  if (mode !== 'race' || inMenu || gameOver) return;
  raceTime += dt;
  const gate = raceGates[raceGateIndex];
  if (gate) {
    // Make the gate you need to fly through pulse a little so it is easy to spot.
    gate.mesh.scale.setScalar(1 + Math.sin(raceTime * 5) * 0.05);
    // Did the plane pass through the flat face of the gate this frame?
    const side = raceSide.copy(plane.pos).sub(gate.position).dot(gate.facing);
    if (gate.lastSide !== null && side !== 0 && Math.sign(side) !== Math.sign(gate.lastSide)) {
      const t = gate.lastSide / (gate.lastSide - side);
      raceCrossing.copy(plane.pos).sub(plane.prevPos).multiplyScalar(t).add(plane.prevPos);
      if (raceCrossing.distanceTo(gate.position) < RACE_GATE_RADIUS) passRaceGate();
    }
    gate.lastSide = side;
  }
  showRaceHud();
}

// ---- Power-up boxes ----
// Fly through a spinning gift box to gain a power. The box colour and the
// floating emoji tell you which power you will get:
//   shield (blue)   -> blocks enemy bullets for a while
//   turbo (orange)  -> fly much faster for a while
//   rapid (red)     -> guns fire much faster for a while
//   repair (green)  -> mends the plane straight away
// Each box is: 'growing' -> 'alive' -> 'collected' -> 'gone' -> 'growing' ...
const POWER_TYPES = [
  { id: 'shield', emoji: '🛡️', name: 'Shield', color: 0x3a86ff },
  { id: 'turbo', emoji: '⚡', name: 'Turbo', color: 0xff9f1c },
  { id: 'rapid', emoji: '💥', name: 'Rapid Guns', color: 0xe63946 },
  { id: 'repair', emoji: '❤️', name: 'Repair', color: 0x2ec44f },
];
let shieldTime = 0; // seconds of shield left (0 = no shield)
let turboTime = 0;  // seconds of turbo left
let rapidTime = 0;  // seconds of rapid guns left
const powerLine = document.getElementById('powerLine');
let shownPower = '';

// Shows the powers you have right now in the HUD, with a countdown.
function showPowerLine() {
  const active = [];
  if (shieldTime > 0) active.push(`🛡️ Shield ${Math.ceil(shieldTime)}s`);
  if (turboTime > 0) active.push(`⚡ Turbo ${Math.ceil(turboTime)}s`);
  if (rapidTime > 0) active.push(`💥 Rapid Guns ${Math.ceil(rapidTime)}s`);
  const text = active.join(' · ');
  if (text === shownPower) return; // nothing changed since last frame
  shownPower = text;
  powerLine.textContent = text;
  powerLine.style.display = text ? 'block' : 'none';
}

// Draws an emoji on a little canvas so it can float above a box as a picture.
function emojiTexture(emoji) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.font = '92px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(emoji, 64, 70);
  return new THREE.CanvasTexture(canvas);
}
for (const type of POWER_TYPES) {
  type.material = flatMaterial(type.color);
  type.texture = emojiTexture(type.emoji);
}
const ribbonMaterial = flatMaterial(0xffffff);

// A visible blue bubble around your plane while the shield is on.
const shieldBubble = new THREE.Mesh(
  new THREE.SphereGeometry(6.5, 18, 12),
  new THREE.MeshBasicMaterial({ color: 0x3a86ff, transparent: true, opacity: 0.22, depthWrite: false }),
);
shieldBubble.visible = false;
scene.add(shieldBubble);

// Paints a box in a power's colours and swaps the emoji floating above it.
function setBoxType(box, type) {
  box.type = type;
  box.paintMeshes.forEach((mesh) => { mesh.material = type.material; });
  box.sprite.material.map = type.texture;
  box.sprite.material.needsUpdate = true;
}

function makePowerBox(type) {
  const mesh = new THREE.Group();
  const paintMeshes = [];
  const body = new THREE.Mesh(new THREE.BoxGeometry(5, 5, 5), type.material);
  mesh.add(body); paintMeshes.push(body);
  // White ribbons wrapped round the box.
  mesh.add(new THREE.Mesh(new THREE.BoxGeometry(5.3, 5.3, 1.4), ribbonMaterial));
  mesh.add(new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.3, 5.3), ribbonMaterial));
  // The lid sits on top, with a little knot.
  const lid = new THREE.Mesh(new THREE.BoxGeometry(5.9, 1.3, 5.9), type.material);
  lid.position.y = 3.1;
  mesh.add(lid); paintMeshes.push(lid);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 6), ribbonMaterial);
  knot.position.y = 4.1;
  mesh.add(knot);
  // The emoji floats above the box so you can see which power it holds.
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: type.texture, transparent: true }));
  sprite.position.y = 7.5;
  sprite.scale.setScalar(6);
  mesh.add(sprite);
  scene.add(mesh);
  return { mesh, paintMeshes, sprite, direction: new THREE.Vector3(0, 1, 0), altitude: 0, phase: Math.random() * 6, state: 'alive', timer: 0, type };
}

const powerBoxes = [];
const powerRand = makeRandom(777);

function addPowerBox(direction, altitude, type) {
  const box = makePowerBox(type);
  box.direction.copy(direction);
  box.altitude = altitude;
  box.mesh.quaternion.setFromUnitVectors(UP, direction);
  box.mesh.position.copy(direction).multiplyScalar(altitude);
  powerBoxes.push(box);
}

function makePowerBoxes() {
  // The first box floats straight ahead of where you start (past the first
  // ring and balloon), holding a Shield: an easy first power to try.
  const ahead = plane.pos.clone();
  moveAroundGlobe(ahead, START_HEADING.clone(), 0, 320);
  addPowerBox(ahead.clone().normalize(), GLOBE_RADIUS + CRUISE_ALTITUDE, POWER_TYPES[0]);
  // The rest are scattered around the globe, not too close to each other.
  for (let tries = 0; powerBoxes.length < POWERUP_COUNT && tries < 3000; tries++) {
    const direction = randomDirection(powerRand);
    const altitude = GLOBE_RADIUS + 24 + powerRand() * 51;
    const spot = direction.clone().multiplyScalar(altitude);
    if (powerBoxes.some((b) => b.mesh.position.distanceTo(spot) < 130)) continue;
    const type = POWER_TYPES[Math.floor(powerRand() * POWER_TYPES.length)];
    addPowerBox(direction, altitude, type);
  }
}
makePowerBoxes();

// Puts a collected box back in the game, somewhere new, far from the player,
// holding a new random power.
function placePowerBoxAgain(box) {
  const direction = randomDirection(powerRand);
  while (direction.clone().multiplyScalar(GLOBE_RADIUS + 45).distanceTo(plane.pos) < 300) {
    direction.copy(randomDirection(powerRand));
  }
  box.direction.copy(direction);
  box.altitude = GLOBE_RADIUS + 24 + powerRand() * 51;
  box.mesh.position.copy(direction).multiplyScalar(box.altitude);
  box.mesh.quaternion.setFromUnitVectors(UP, direction);
  box.mesh.scale.setScalar(0.01);
  box.mesh.visible = true;
  setBoxType(box, POWER_TYPES[Math.floor(powerRand() * POWER_TYPES.length)]);
  box.state = 'growing';
  box.timer = 0;
}

// Turns a power on (Repair mends the plane straight away instead).
function givePower(type) {
  if (type.id === 'shield') shieldTime = POWERUP_DURATION;
  else if (type.id === 'turbo') turboTime = POWERUP_DURATION;
  else if (type.id === 'rapid') rapidTime = POWERUP_DURATION;
  else if (type.id === 'repair') heal(REPAIR_AMOUNT);
}

function collectPowerBox(box) {
  box.state = 'collected';
  box.timer = 0;
  givePower(box.type);
  collectAchievementPower(box.type.id);
  earnCoins(POWERUP_COINS);
  const extra = box.type.id === 'repair' ? ` +${REPAIR_AMOUNT} health!` : ` for ${POWERUP_DURATION} seconds!`;
  showNotice(`${box.type.emoji} ${box.type.name}!${extra}`, 2.5);
  showPowerLine();
}

function updatePowerUps(dt) {
  if (!inMenu && !gameOver) {
    shieldTime = Math.max(0, shieldTime - dt);
    turboTime = Math.max(0, turboTime - dt);
    rapidTime = Math.max(0, rapidTime - dt);
  }
  showPowerLine();

  // The shield bubble follows the plane and gently pulses.
  shieldBubble.visible = shieldTime > 0 && !inMenu && plane.mesh.visible;
  if (shieldBubble.visible) {
    shieldBubble.position.copy(plane.pos);
    shieldBubble.scale.setScalar(1 + Math.sin(performance.now() / 160) * 0.08);
  }

  for (const box of powerBoxes) {
    box.timer += dt;
    if (box.state === 'growing') {
      const t = Math.min(box.timer / 0.6, 1);
      box.mesh.scale.setScalar(Math.max(t, 0.01));
      if (t >= 1) { box.state = 'alive'; box.timer = 0; }
    } else if (box.state === 'collected') {
      const t = Math.min(box.timer / 0.3, 1);
      box.mesh.scale.setScalar(1 + t * 0.6);
      if (t >= 1) { box.mesh.visible = false; box.state = 'gone'; box.timer = 0; }
    } else if (box.state === 'gone') {
      if (box.timer > POWERUP_RESPAWN) placePowerBoxAgain(box);
      continue;
    }
    if (box.state !== 'alive') continue;
    // Spin slowly and bob up and down so the box catches your eye.
    box.mesh.position.copy(box.direction).multiplyScalar(box.altitude + Math.sin(box.timer * 1.4 + box.phase) * 2);
    box.mesh.rotateY(1.2 * dt);
    // Fly through the box to pick up its power.
    if (!inMenu && !gameOver && !plane.crashing && plane.pos.distanceTo(box.mesh.position) < POWERUP_PICKUP_RADIUS) {
      collectPowerBox(box);
    }
  }
}

// ---- Sky portals ----
// Fly through the glowing hole to visit the other version of the globe.
// Each world has its own portal; turn around after arriving to find the next one.
const worldLabel = document.getElementById('worldLabel');
const portalFlash = document.getElementById('portalFlash');
let portalCooldown = 0;
let portalFlashTime = 0;

function setWorld(index) {
  currentWorld = index;
  visitAchievementWorld(index);
  for (let i = 0; i < globes.length; i++) globes[i].visible = i === currentWorld;
  const look = WORLD_SKY[currentWorld];
  sky.material.uniforms.topColor.value.set(look.top);
  sky.material.uniforms.horizonColor.value.set(look.horizon);
  scene.fog.color.set(look.horizon);
  clouds.material.color.set(look.cloud);
  sun.color.set(look.light);
  const nextWorld = (currentWorld + 1) % WORLD_NAMES.length;
  worldLabel.textContent = `World: ${WORLD_NAMES[currentWorld]} · Portal → ${WORLD_NAMES[nextWorld]}`;
}

function makePortal(world, color) {
  // Every portal sits ahead of the normal starting point, but only the one in
  // the current world is visible and active.
  const position = plane.pos.clone();
  const facing = START_HEADING.clone();
  moveAroundGlobe(position, facing, 0, 430);
  position.normalize().multiplyScalar(GLOBE_RADIUS + PORTAL_ALTITUDE);

  const mesh = new THREE.Group();
  mesh.position.copy(position);
  mesh.quaternion.setFromUnitVectors(FORWARD, facing);
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(PORTAL_RADIUS, 2.2, 8, 32),
    new THREE.MeshBasicMaterial({ color }),
  );
  mesh.add(rim);

  const swirl = new THREE.Mesh(
    new THREE.CircleGeometry(PORTAL_RADIUS - 1.5, 40),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { time: { value: 0 }, color: { value: new THREE.Color(color) } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform vec3 color;
        varying vec2 vUv;
        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float radius = length(p);
          if (radius > 1.0) discard;
          float angle = atan(p.y, p.x);
          float wave = 0.5 + 0.5 * sin(angle * 6.0 - time * 3.0 + radius * 18.0);
          float alpha = (1.0 - smoothstep(0.65, 1.0, radius)) * (0.3 + wave * 0.45);
          gl_FragColor = vec4(mix(color, vec3(1.0), wave * 0.45), alpha);
          #include <colorspace_fragment>
        }
      `,
    }),
  );
  mesh.add(swirl);

  // Little low-poly sparks make the portal easy to spot from far away.
  const sparkles = new THREE.Group();
  const sparkleMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const sparkle = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), sparkleMaterial);
    sparkle.position.set(Math.cos(angle) * 23, Math.sin(angle) * 23, 0);
    sparkles.add(sparkle);
  }
  mesh.add(sparkles);
  scene.add(mesh);
  return { world, mesh, position: mesh.position, facing, swirl, sparkles, lastSide: null };
}

const PORTAL_COLORS = [0x9b72ff, 0xff9d6c, 0x78f5ff, 0xffdf62];
const portals = WORLD_NAMES.map((_, world) => makePortal(world, PORTAL_COLORS[world]));
const portalSide = new THREE.Vector3();
const portalCrossing = new THREE.Vector3();

function travelThroughPortal() {
  setWorld((currentWorld + 1) % WORLD_NAMES.length);
  addAchievementStat('portals');
  const exit = portals[currentWorld];

  // Appear a safe distance beyond the other portal, still moving forwards.
  plane.pos.copy(exit.position).addScaledVector(exit.facing, 55);
  plane.prevPos.copy(plane.pos);
  plane.up.copy(plane.pos).normalize();
  plane.heading.copy(exit.facing);
  plane.heading.addScaledVector(plane.up, -plane.heading.dot(plane.up)).normalize();
  plane.bank = 0;
  plane.pitch = 0;
  plane.looping = false;
  cameraHeading.copy(plane.heading);
  cameraUp.copy(plane.up);

  // Shots and old ring crossings belong to the world we just left.
  for (const bullet of [...bullets, ...enemyBullets]) {
    bullet.life = 0;
    bullet.mesh.visible = false;
  }
  for (const ring of rings) ring.lastSide = null;
  for (const portal of portals) portal.lastSide = null;
  portalCooldown = 1.5;
  portalFlashTime = 1;
  showNotice(`Welcome to ${WORLD_NAMES[currentWorld]}! Turn around to find the next portal.`, 4);
}

function updatePortals(dt) {
  portalCooldown = Math.max(0, portalCooldown - dt);
  portalFlashTime = Math.max(0, portalFlashTime - dt * 1.6);
  portalFlash.style.opacity = portalFlashTime * 0.85;

  for (const portal of portals) {
    portal.mesh.visible = !inBossDimension && portal.world === currentWorld;
    portal.swirl.material.uniforms.time.value += dt;
    portal.sparkles.rotation.z += dt * (portal.world % 2 === 0 ? 0.5 : -0.5);
    if (!portal.mesh.visible) {
      portal.lastSide = null;
      continue;
    }

    // Use the same crossing test as the golden rings, but with a bigger hole.
    const side = portalSide.copy(plane.pos).sub(portal.position).dot(portal.facing);
    if (inMenu || gameOver || plane.crashing || plane.down) {
      portal.lastSide = side;
      continue;
    }
    if (portalCooldown <= 0 && portal.lastSide !== null && side !== 0
      && Math.sign(side) !== Math.sign(portal.lastSide)) {
      const t = portal.lastSide / (portal.lastSide - side);
      portalCrossing.copy(plane.pos).sub(plane.prevPos).multiplyScalar(t).add(plane.prevPos);
      if (portalCrossing.distanceTo(portal.position) < PORTAL_RADIUS - 2) {
        travelThroughPortal();
        return;
      }
    }
    portal.lastSide = side;
  }
}

// ---- Enemy planes ----
// Each enemy is: 'patrol' (lazy weaving flight) <-> 'chase' (it has seen you)
//                'falling' (shot down) -> 'gone' (waiting to come back) -> 'patrol'
const enemies = [];
const enemyRand = makeRandom(123);
const hitMaterial = flatMaterial(0xffffff); // a plane flashes white for a moment when it is hit
const fireMaterial = new THREE.MeshBasicMaterial({ color: 0xff8a1e });
let shotDown = 0;
let hurtFlash = 0;
const shotDownLabel = document.getElementById('shotDown');
const hurtOverlay = document.getElementById('hurt');
const warningLabel = document.getElementById('warning');

function addEnemy(direction, altitude) {
  const mesh = makePlane(ENEMY_COLORS, 2);
  mesh.scale.setScalar(ENEMY_SCALE);

  // Remember every part's normal colour, so the plane can flash white when it is hit.
  mesh.traverse((part) => { if (part.isMesh) part.userData.paint = part.material; });

  // A ball of fire, hidden until the plane is shot down.
  const fire = new THREE.Mesh(new THREE.OctahedronGeometry(1.3, 0), fireMaterial);
  fire.position.set(0, 0.2, -1.4);
  fire.visible = false;
  mesh.add(fire);
  scene.add(mesh);

  // Start it flying in a random direction along the ground.
  const heading = randomDirection(enemyRand);
  heading.addScaledVector(direction, -heading.dot(direction)).normalize();

  const enemy = {
    mesh,
    fire,
    pos: direction.clone().multiplyScalar(altitude),
    up: direction.clone(),
    heading,
    bank: 0,
    pitch: 0,
    speed: ENEMY_PATROL_SPEED,
    cruise: altitude - GLOBE_RADIUS, // the height it likes to fly at
    state: 'patrol',
    health: ENEMY_HEALTH,
    fireCooldown: 1,
    hitFlash: 0,
    timer: 0,
    wander: enemyRand() * 100,
  };
  placePlaneModel(mesh, enemy.pos, enemy.up, enemy.heading, 0, 0);
  enemies.push(enemy);
}

function makeEnemies() {
  // The first enemy is ahead of where you start, but far enough that you can try the ring
  // and the balloon in peace before it arrives.
  const ahead = plane.pos.clone();
  moveAroundGlobe(ahead, START_HEADING.clone(), 0, 600);
  addEnemy(ahead.clone().normalize(), GLOBE_RADIUS + 44);

  // The rest are spread around the globe.
  for (let tries = 0; enemies.length < ENEMY_COUNT && tries < 3000; tries++) {
    const direction = randomDirection(enemyRand);
    const spot = direction.clone().multiplyScalar(GLOBE_RADIUS + 45);
    if (enemies.some((e) => e.pos.distanceTo(spot) < 250)) continue;
    addEnemy(direction, GLOBE_RADIUS + 30 + enemyRand() * 35);
  }
}
makeEnemies();

function shootDownEnemy(enemy) {
  enemy.state = 'falling';
  enemy.timer = 0;
  shotDown++;
  shotDownLabel.textContent = shotDown;
  addAchievementStat('enemies');
  reward(ENEMY_POINTS, ENEMY_TIME);
  earnCoins(ENEMY_COINS);
  // Every ACE_KILLS kills you become an Ace and are whisked to the boss!
  if (!multiplayer && !inBossDimension && shotDown % ACE_KILLS === 0) {
    pendingBossTeleport = true;
    showNotice('🏅 YOU ARE AN ACE! Get ready...', 2.5);
  }
}

function damageEnemy(enemy) {
  enemy.health--;
  addAchievementStat('enemyHits');
  enemy.hitFlash = 0.12;
  if (enemy.health <= 0) shootDownEnemy(enemy);
}

// ---- Health ----
// The health bar is MAX_HEALTH little blocks. Green ones are lost last, red ones first.
let health = MAX_HEALTH;
let gameOver = false;
const gameOverScreen = document.getElementById('gameOver');
const healthPips = [];
for (let i = 0; i < MAX_HEALTH; i++) {
  const pip = document.createElement('div');
  pip.className = `pip ${i < MAX_HEALTH / 3 ? 'green' : i < (MAX_HEALTH * 2) / 3 ? 'yellow' : 'red'}`;
  document.getElementById('healthBar').appendChild(pip);
  healthPips.push(pip);
}

function showHealth() {
  for (let i = 0; i < MAX_HEALTH; i++) healthPips[i].classList.toggle('on', i < health);
}
showHealth();

// Mends the plane. Flying through a ring gives back 2 health.
const healthBar = document.getElementById('healthBar');
function heal(amount) {
  if (gameOver || inMenu) return;
  health = Math.min(MAX_HEALTH, health + amount);
  showHealth();
  healthBar.classList.remove('heal-flash'); // restart the little "pop" animation
  void healthBar.offsetWidth;                // (a trick that makes the browser notice the change)
  healthBar.classList.add('heal-flash');
}

function hitPlayer() {
  if (gameOver || inMenu) return;
  if (shieldTime > 0) { // the shield power-up blocks the hit: no damage, no lost time
    showNotice('🛡️ Shield blocked that hit!', 1.5);
    return;
  }
  health = Math.max(0, health - 1);
  showHealth();
  hurtFlash = 1;
  if (mode === 'arcade') changeTime(-HIT_TIME);
  if (health === 0) {
    // Out of health: the plane falls in flames and the game ends.
    plane.crashing = true;
    endGame('GAME OVER');
  }
}

// ---- Game modes ----
// The game starts on a menu with three single-player modes:
//   'free'   free flight: no clock
//   'arcade' race the clock: rings, balloons and enemies add time and points, hits cost time
//   'race'   race the clock upward: fly through 10 gates for the fastest time
let inMenu = true; // true while the menu is showing
let mode = 'free';
let timeLeft = 0;  // seconds on the clock (arcade only)
let score = 0;
let bestScore = 0;
let bestRaceTime = null; // fastest race time, in seconds (null until you finish one)
try {
  bestScore = Number(localStorage.getItem('skyAcesBest')) || 0;
  const savedBestRace = Number(localStorage.getItem('skyAcesBestRace2'));
  if (Number.isFinite(savedBestRace) && savedBestRace > 0) bestRaceTime = savedBestRace;
} catch {
  // this browser does not allow saving: the best score then only lasts until the page closes
}

// ============================================================
//  LEADERBOARD
//  Your best five Arcade scores and fastest five Race times,
//  saved in this browser.
// ============================================================
const LEADERBOARD_SIZE = 5;
const leaderboardScreen = document.getElementById('leaderboard');
const leaderboardButtonDesc = document.getElementById('leaderboardButtonDesc');
const arcadeLeaderboardEl = document.getElementById('arcadeLeaderboard');
const raceLeaderboardEl = document.getElementById('raceLeaderboard');

function loadLeaderboard(key, field) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((entry) => entry && Number.isFinite(entry[field]) && entry[field] > 0)
      .map((entry) => ({
        [field]: entry[field],
        plane: typeof entry.plane === 'string' ? entry.plane : 'Pilot',
        date: Number.isFinite(entry.date) ? entry.date : 0,
      }))
      .sort((a, b) => (field === 'time' ? a.time - b.time : b.score - a.score))
      .slice(0, LEADERBOARD_SIZE);
  } catch {
    return [];
  }
}

const arcadeLeaderboard = loadLeaderboard('skyAcesArcadeLeaderboard', 'score');
const raceLeaderboard = loadLeaderboard('skyAcesRaceLeaderboard', 'time');
// If you had a best score or time saved before the leaderboard existed, show it too.
if (arcadeLeaderboard.length === 0 && bestScore > 0) arcadeLeaderboard.push({ score: bestScore, plane: '—', date: 0 });
if (raceLeaderboard.length === 0 && bestRaceTime !== null) raceLeaderboard.push({ time: bestRaceTime, plane: '—', date: 0 });

function saveLeaderboard() {
  try {
    localStorage.setItem('skyAcesArcadeLeaderboard', JSON.stringify(arcadeLeaderboard));
    localStorage.setItem('skyAcesRaceLeaderboard', JSON.stringify(raceLeaderboard));
  } catch {
    // could not save: the board still lasts until this page closes
  }
}

function addLeaderboardEntry(list, field, value) {
  const entry = { [field]: value, plane: selectedPlaneDef.name, date: Date.now() };
  list.push(entry);
  if (field === 'time') list.sort((a, b) => a.time - b.time);
  else list.sort((a, b) => b.score - a.score);
  if (list.length > LEADERBOARD_SIZE) list.length = LEADERBOARD_SIZE;
  saveLeaderboard();
  return entry;
}

function formatLeaderboardDate(stamp) {
  if (!stamp) return '';
  const date = new Date(stamp);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function drawLeaderboardList(element, list, field, formatValue) {
  element.textContent = '';
  if (list.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'leaderboardEmpty';
    empty.textContent = 'Nothing here yet — go and fly!';
    element.appendChild(empty);
    return;
  }
  const medals = ['🥇', '🥈', '🥉', '4.', '5.'];
  list.forEach((entry, index) => {
    const row = document.createElement('div');
    row.className = `leaderboardRow${index === 0 ? ' first' : ''}`;
    const rank = document.createElement('span');
    rank.className = 'leaderboardRank';
    rank.textContent = medals[index] || `${index + 1}.`;
    const value = document.createElement('span');
    value.className = 'leaderboardValue';
    value.textContent = formatValue(entry[field]);
    const meta = document.createElement('span');
    meta.className = 'leaderboardMeta';
    const dateText = formatLeaderboardDate(entry.date);
    meta.textContent = dateText ? `${entry.plane} · ${dateText}` : entry.plane;
    row.append(rank, value, meta);
    element.appendChild(row);
  });
}

function updateLeaderboardButton() {
  const topArcade = arcadeLeaderboard[0];
  const topRace = raceLeaderboard[0];
  const bits = [];
  if (topArcade) bits.push(`🏆 ${topArcade.score.toLocaleString()}`);
  if (topRace) bits.push(`🏁 ${formatRaceTime(topRace.time)}`);
  if (leaderboardButtonDesc) {
    leaderboardButtonDesc.textContent = bits.length
      ? `Your best: ${bits.join(' · ')}`
      : 'See your best Arcade scores and Race times.';
  }
}

function drawLeaderboard() {
  drawLeaderboardList(arcadeLeaderboardEl, arcadeLeaderboard, 'score', (value) => value.toLocaleString());
  drawLeaderboardList(raceLeaderboardEl, raceLeaderboard, 'time', (value) => formatRaceTime(value));
  updateLeaderboardButton();
}

function openLeaderboard() {
  if (!inMenu || leaderboardScreen.style.display === 'flex') return;
  hideShop();
  hideAchievements();
  document.getElementById('lobby').style.display = 'none';
  document.getElementById('menu').style.display = 'none';
  leaderboardScreen.style.display = 'flex';
  drawLeaderboard();
}

function hideLeaderboard() {
  leaderboardScreen.style.display = 'none';
  if (inMenu) document.getElementById('menu').style.display = 'flex';
}

function toggleLeaderboard() {
  if (leaderboardScreen.style.display === 'flex') hideLeaderboard();
  else openLeaderboard();
}

document.getElementById('leaderboardButton').addEventListener('click', openLeaderboard);
const leaderboardBackButton = document.getElementById('leaderboardBack');
if (leaderboardBackButton) leaderboardBackButton.addEventListener('click', hideLeaderboard);
updateLeaderboardButton();

const menuScreen = document.getElementById('menu');
const scoreLabel = document.getElementById('score');
const timeLabel = document.getElementById('time');
const timePop = document.getElementById('timePop');
let shownTime = '';

function showTime() {
  const seconds = Math.ceil(timeLeft);
  const text = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  if (text === shownTime) return; // nothing changed
  shownTime = text;
  timeLabel.textContent = text;
  timeLabel.classList.toggle('low', timeLeft <= 10);
}

// Arcade mode only: adds points and seconds to the clock, with a little "+5s" popping up.
function reward(points, seconds) {
  if (mode !== 'arcade' || inMenu || gameOver) return;
  score += points;
  scoreLabel.textContent = score;
  recordAchievementHighScore(score);
  changeTime(seconds > 0 ? Math.round(seconds * timeUpgradeMul()) : seconds);
}

function changeTime(seconds) {
  timeLeft = Math.max(0, timeLeft + seconds);
  showTime();
  timePop.textContent = `${seconds > 0 ? '+' : '-'}${Math.abs(seconds)}s`;
  timePop.classList.toggle('negative', seconds < 0);
  timePop.classList.remove('show'); // restart the pop animation
  void timePop.offsetWidth;
  timePop.classList.add('show');
}

// Puts the plane back where the game starts.
function resetPlane() {
  shieldTime = 0; turboTime = 0; rapidTime = 0; // powers do not carry over between flights
  showPowerLine();
  inBossDimension = false; // a new flight always starts at home, never in the boss dimension
  pendingBossTeleport = false;
  boss.state = 'hidden';
  boss.mesh.visible = false;
  boss.fire.visible = false;
  returnPortal.mesh.visible = false;
  bossBar.style.display = 'none';
  for (const globe of globes) globe.material.color.set(0xffffff);
  for (const enemy of enemies) enemy.mesh.visible = enemy.state !== 'gone';
  setWorld(0);
  portalCooldown = 0;
  portalFlashTime = 0;
  for (const portal of portals) portal.lastSide = null;
  plane.pos.copy(START_UP).multiplyScalar(GLOBE_RADIUS + CRUISE_ALTITUDE);
  plane.prevPos.copy(plane.pos);
  plane.up.copy(START_UP);
  plane.heading.copy(START_HEADING);
  plane.bank = 0;
  plane.pitch = 0;
  plane.speed = PLANE_SPEED * selectedPlaneDef.speedMul * speedUpgradeMul();
  plane.looping = false;
  cameraHeading.copy(plane.heading);
  cameraUp.copy(plane.up);
  for (const ring of rings) ring.lastSide = null;
}

function startMode(chosen) {
  if (!inMenu || (chosen !== 'arcade' && chosen !== 'free' && chosen !== 'race')) return;
  hideShop(); // starting a flight closes the shop if it was open
  hideAchievements();
  hideLeaderboard();
  mode = chosen;
  inMenu = false;
  addAchievementStat('flights');
  document.body.classList.remove('menu');
  document.body.classList.toggle('arcade', mode === 'arcade');
  document.body.classList.toggle('race', mode === 'race');
  menuScreen.style.display = 'none';
  resetPlane();

  if (mode === 'arcade') {
    timeLeft = ARCADE_START_TIME;
    score = 0;
    scoreLabel.textContent = score;
    showTime();
  }
  if (mode === 'race') startRace();
  const activeUpgrades = UPGRADE_CATALOG
    .filter((def) => getUpgradeLevel(def.id) > 0)
    .map((def) => `${def.icon} ${def.name} Lv${getUpgradeLevel(def.id)}`);
  if (activeUpgrades.length > 0) showNotice(`Upgrades active: ${activeUpgrades.join(' · ')}`, 3);
}

function endGame(title) {
  if (gameOver) return;
  gameOver = true;
  document.getElementById('gameOverTitle').textContent = title;
  let stats = `Rings: ${ringsFlown} &nbsp;&bull;&nbsp; Balloons popped: ${popped} &nbsp;&bull;&nbsp; Planes shot down: ${shotDown}`;
  if (mode === 'arcade') {
    if (score > bestScore) {
      bestScore = score;
      try {
        localStorage.setItem('skyAcesBest', String(bestScore));
      } catch {
        // could not save: never mind
      }
    }
    if (score > 0) addLeaderboardEntry(arcadeLeaderboard, 'score', score);
    stats = `Score: ${score} &nbsp;&bull;&nbsp; Best: ${bestScore}<br>${stats}`;
  }
  if (mode === 'race') {
    const finished = raceGateIndex >= RACE_GATE_COUNT;
    if (finished) {
      if (bestRaceTime === null || raceTime < bestRaceTime) {
        bestRaceTime = raceTime;
        try {
          localStorage.setItem('skyAcesBestRace2', String(bestRaceTime));
        } catch {
          // could not save: never mind
        }
      }
      addLeaderboardEntry(raceLeaderboard, 'time', raceTime);
    }
    stats = finished
      ? `Time: ${formatRaceTime(raceTime)} &nbsp;&bull;&nbsp; Best: ${formatRaceTime(bestRaceTime)}`
      : `Gates: ${raceGateIndex} / ${RACE_GATE_COUNT}`;
  }
  stats += `<br>🪙 Coins: ${coins}`;
  document.getElementById('finalStats').innerHTML = stats;
  gameOverScreen.style.display = 'flex';
}

// Click or tap a mode button to start. (The keys 1 and 2 are handled in CONTROLS.)
for (const button of document.querySelectorAll('.modeButton[data-mode]')) {
  button.addEventListener('click', () => startMode(button.dataset.mode));
}

// A new enemy arrives somewhere far away from the player.
function reviveEnemy(enemy) {
  const direction = randomDirection(enemyRand);
  while (direction.clone().multiplyScalar(GLOBE_RADIUS + 45).distanceTo(plane.pos) < 300) {
    direction.copy(randomDirection(enemyRand));
  }
  enemy.pos.copy(direction).multiplyScalar(GLOBE_RADIUS + 30 + enemyRand() * 35);
  enemy.up.copy(direction);
  enemy.heading.copy(randomDirection(enemyRand));
  enemy.heading.addScaledVector(enemy.up, -enemy.heading.dot(enemy.up)).normalize();
  enemy.bank = 0;
  enemy.pitch = 0;
  enemy.speed = ENEMY_PATROL_SPEED;
  enemy.cruise = enemy.pos.length() - GLOBE_RADIUS;
  enemy.health = ENEMY_HEALTH;
  enemy.fireCooldown = 1;
  enemy.state = 'patrol';
  enemy.mesh.visible = true;
}

function updateFallingEnemy(enemy, dt) {
  // It keeps drifting forward, but drops fast and spins.
  moveAroundGlobe(enemy.pos, enemy.heading, -0.7, enemy.speed * 0.5 * dt);
  enemy.up.copy(enemy.pos).normalize();
  enemy.bank += 5 * dt;
  placePlaneModel(enemy.mesh, enemy.pos, enemy.up, enemy.heading, -0.7, enemy.bank);
  enemy.fire.visible = true;
  enemy.fire.scale.setScalar(0.8 + Math.random() * 0.7);
  enemy.fire.rotation.z += 9 * dt;

  // When it reaches the ground it is gone.
  if (enemy.pos.length() < GLOBE_RADIUS + groundHeight(enemy.up) + 1) {
    enemy.mesh.visible = false;
    enemy.fire.visible = false;
    enemy.state = 'gone';
    enemy.timer = 0;
  }
}

const toPlayer = new THREE.Vector3();
const toAim = new THREE.Vector3();
const wanted = new THREE.Vector3();
const swingVector = new THREE.Vector3();
let playerIsChased = false; // true while at least one enemy is chasing the player

function updateEnemies(dt) {
  playerIsChased = false;
  if (multiplayer) return; // no computer enemies in a multiplayer game
  if (inBossDimension) { // normal enemies stay home; only the boss is here
    for (const enemy of enemies) enemy.mesh.visible = false;
    warningLabel.style.display = 'none';
    return;
  }

  for (const enemy of enemies) {
    if (enemy.state === 'gone') {
      enemy.timer += dt;
      if (enemy.timer > ENEMY_RESPAWN) reviveEnemy(enemy);
      continue;
    }

    // White while it is being hit, normal colours otherwise.
    enemy.hitFlash -= dt;
    enemy.mesh.traverse((part) => {
      if (part.userData.paint) part.material = enemy.hitFlash > 0 ? hitMaterial : part.userData.paint;
    });

    if (enemy.state === 'falling') {
      updateFallingEnemy(enemy, dt);
      continue;
    }

    // Is the player close enough to chase?
    toPlayer.copy(plane.pos).sub(enemy.pos);
    const distance = toPlayer.length();
    const chasing = !gameOver && !inMenu && (distance < ENEMY_ENGAGE_DISTANCE
      || (enemy.state === 'chase' && distance < ENEMY_LEAVE_DISTANCE));
    enemy.state = chasing ? 'chase' : 'patrol';
    if (chasing) playerIsChased = true;
    enemy.speed += ((chasing ? ENEMY_CHASE_SPEED : ENEMY_PATROL_SPEED) - enemy.speed) * Math.min(1, 2 * dt);

    // Decide how to bank and how much to climb.
    let wantedBank;
    let wantedPitch;
    if (chasing) {
      // Aim at where the player will be when a bullet gets there. Flying in a straight line
      // is therefore risky: you dodge by turning.
      const flightTime = distance / ENEMY_BULLET_SPEED;
      aimPoint.copy(plane.pos);
      aimHeading.copy(plane.heading);
      moveAroundGlobe(aimPoint, aimHeading, plane.pitch, plane.speed * flightTime);
      toAim.copy(aimPoint).sub(enemy.pos);

      // Swing the nose round towards that spot.
      wanted.copy(toAim).addScaledVector(enemy.up, -toAim.dot(enemy.up)).normalize();
      const swing = Math.atan2(
        swingVector.crossVectors(enemy.heading, wanted).dot(enemy.up),
        enemy.heading.dot(wanted),
      );
      wantedBank = THREE.MathUtils.clamp(-swing * 1.6, -MAX_BANK, MAX_BANK);
      wantedPitch = Math.asin(THREE.MathUtils.clamp(toAim.dot(enemy.up) / toAim.length(), -1, 1));
    } else {
      // Lazy weaving flight at its own height.
      enemy.wander += dt;
      wantedBank = Math.sin(enemy.wander * 0.4) * 0.45;
      wantedPitch = (enemy.cruise - (enemy.pos.length() - GLOBE_RADIUS)) * 0.03;
    }

    // Keep a safe distance from the ground and stay under the ceiling.
    limitPitch(enemy.pos, enemy.up);
    wantedPitch = THREE.MathUtils.clamp(wantedPitch, lowestPitch, highestPitch);

    // Bank and climb smoothly, turn, and move forward.
    enemy.bank += (wantedBank - enemy.bank) * Math.min(1, 3 * dt);
    enemy.pitch += (wantedPitch - enemy.pitch) * Math.min(1, 3 * dt);
    enemy.heading.applyAxisAngle(enemy.up, -Math.sin(enemy.bank) * ENEMY_TURN_RATE * dt);
    moveAroundGlobe(enemy.pos, enemy.heading, enemy.pitch, enemy.speed * dt);
    enemy.up.copy(enemy.pos).normalize();
    placePlaneModel(enemy.mesh, enemy.pos, enemy.up, enemy.heading, enemy.pitch, enemy.bank);
    enemy.mesh.userData.propeller.rotation.z += 45 * dt;

    // Open fire when the player is close and in front of the nose.
    enemy.fireCooldown -= dt;
    const pointingAtPlayer = chasing && modelFwd.dot(toAim) / toAim.length() > 0.978; // within about 12 degrees
    if (distance < ENEMY_SHOOT_DISTANCE && enemy.fireCooldown <= 0 && pointingAtPlayer) {
      fireEnemyBullet(enemy, aimPoint);
      enemy.fireCooldown = ENEMY_FIRE_INTERVAL;
    }
  }

  warningLabel.style.display = playerIsChased ? 'block' : 'none';
}

// ---- The Ace boss dimension ----
// Every ACE_KILLS shot-down enemy planes you become an Ace 🏅 and teleport to
// a dark dimension with one giant boss plane. Shoot the boss down and a
// golden portal opens to fly you back to the world you came from.
let inBossDimension = false;
let bossDefeated = false;
let pendingBossTeleport = false; // set on the Ace kill, acted on safely after the frame
let dimensionReturnWorld = 0;    // the world to fly home to
const BOSS_COLORS = { body: 0x2b2b3d, stripe: 0xffd23a, engine: 0x14141c, propeller: 0x8a5a2b, pilot: 0x6b4a2f };
const bossBar = document.getElementById('bossBar');
const bossBarFill = document.getElementById('bossBarFill');

const bossMesh = makePlane(BOSS_COLORS, 3);
bossMesh.scale.setScalar(BOSS_SCALE);
bossMesh.traverse((part) => { if (part.isMesh) part.userData.paint = part.material; });
const bossFire = new THREE.Mesh(new THREE.OctahedronGeometry(1.3, 0), fireMaterial);
bossFire.position.set(0, 0.2, -1.4);
bossFire.visible = false;
bossMesh.add(bossFire);
bossMesh.visible = false; // hidden until you become an Ace
scene.add(bossMesh);
const boss = {
  mesh: bossMesh, fire: bossFire,
  pos: new THREE.Vector3(0, GLOBE_RADIUS + 55, 0), up: new THREE.Vector3(0, 1, 0),
  heading: new THREE.Vector3(1, 0, 0), bank: 0, pitch: 0, speed: BOSS_CHASE_SPEED,
  cruise: 55, state: 'hidden', health: BOSS_HEALTH, fireCooldown: 1, hitFlash: 0, timer: 0, wander: 0,
};

// The golden portal home, built by the portal maker then moved into place
// where the boss was shot down. Hidden until the boss is beaten.
const returnPortal = makePortal(-1, 0xffdf62);
returnPortal.mesh.visible = false;

function showBossHealth() {
  bossBarFill.style.width = `${Math.max(0, (boss.health / BOSS_HEALTH) * 100)}%`;
  bossBar.style.display = inBossDimension && boss.state !== 'hidden' && boss.state !== 'gone' ? 'flex' : 'none';
}

// Moves the player's plane somewhere else, clears old shots and crossings.
function teleportPlaneTo(position, headingDir) {
  plane.pos.copy(position);
  plane.prevPos.copy(plane.pos);
  plane.up.copy(plane.pos).normalize();
  plane.heading.copy(headingDir).addScaledVector(plane.up, -headingDir.dot(plane.up)).normalize();
  plane.bank = 0;
  plane.pitch = 0;
  plane.looping = false;
  plane.loopAngle = 0;
  cameraHeading.copy(plane.heading);
  cameraUp.copy(plane.up);
  for (const bullet of [...bullets, ...enemyBullets]) {
    bullet.life = 0;
    bullet.mesh.visible = false;
  }
  for (const ring of rings) ring.lastSide = null;
  for (const portal of portals) portal.lastSide = null;
  returnPortal.lastSide = null;
  portalCooldown = 1.5; // no portal crossings for a moment, so we do not bounce straight back through
  portalFlashTime = 1;  // bright flash, like flying through a portal
}

// Puts the boss in front of the player, facing them, ready to fight.
function spawnBoss() {
  const ahead = plane.pos.clone();
  moveAroundGlobe(ahead, plane.heading.clone(), 0, 320);
  boss.pos.copy(ahead).normalize().multiplyScalar(GLOBE_RADIUS + 55);
  boss.up.copy(boss.pos).normalize();
  boss.heading.copy(plane.heading).negate().addScaledVector(boss.up, -boss.heading.dot(boss.up)).normalize();
  boss.bank = 0;
  boss.pitch = 0;
  boss.speed = BOSS_CHASE_SPEED;
  boss.cruise = 55;
  boss.health = BOSS_HEALTH;
  boss.state = 'chase';
  boss.fireCooldown = 1;
  boss.hitFlash = 0;
  boss.timer = 0;
  boss.mesh.visible = true;
  boss.fire.visible = false;
  placePlaneModel(boss.mesh, boss.pos, boss.up, boss.heading, 0, 0);
  showBossHealth();
}

function enterBossDimension() {
  dimensionReturnWorld = currentWorld;
  inBossDimension = true;
  bossDefeated = false;
  returnPortal.mesh.visible = false;
  // Appear on the far side of the globe from where you started.
  const destUp = START_UP.clone().negate();
  teleportPlaneTo(destUp.multiplyScalar(GLOBE_RADIUS + CRUISE_ALTITUDE), START_HEADING.clone());
  // Dark dimension colours: purple sky, tinted globe, red sun.
  sky.material.uniforms.topColor.value.set(0x160a2e);
  sky.material.uniforms.horizonColor.value.set(0x6e2b52);
  scene.fog.color.set(0x6e2b52);
  clouds.material.color.set(0x8f76b8);
  sun.color.set(0xff9a7a);
  globes[currentWorld].material.color.set(0xc7a6ff);
  worldLabel.textContent = '👹 Boss Dimension — shoot down the boss plane!';
  spawnBoss();
  showNotice('🏅 ACE! Welcome to the Boss Dimension! Shoot down the giant boss plane! 👹', 5);
}

function openReturnPortal() {
  const facing = boss.heading.clone();
  const position = boss.pos.clone().addScaledVector(facing, 180);
  position.normalize().multiplyScalar(GLOBE_RADIUS + 55);
  returnPortal.facing.copy(facing);
  returnPortal.position.copy(position);
  returnPortal.mesh.quaternion.setFromUnitVectors(FORWARD, facing);
  returnPortal.lastSide = null;
  returnPortal.mesh.visible = true;
}

function exitBossDimension() {
  inBossDimension = false;
  boss.state = 'hidden';
  boss.mesh.visible = false;
  boss.fire.visible = false;
  returnPortal.mesh.visible = false;
  for (const globe of globes) globe.material.color.set(0xffffff);
  setWorld(dimensionReturnWorld); // puts the sky and globe colours back to normal
  bossBar.style.display = 'none';
  const exit = portals[currentWorld];
  teleportPlaneTo(exit.position.clone().addScaledVector(exit.facing, 55), exit.facing);
  showNotice(`🏠 Home again in ${WORLD_NAMES[currentWorld]}! Great flying, Ace! 🏅`, 5);
}

function damageBoss() {
  if (!inBossDimension || boss.state === 'hidden' || boss.state === 'falling' || boss.state === 'gone') return;
  boss.health--;
  boss.hitFlash = 0.12;
  showBossHealth();
  if (boss.health > 0) return;
  boss.state = 'falling';
  boss.timer = 0;
  bossDefeated = true;
  addAchievementStat('bosses');
  reward(BOSS_POINTS, BOSS_TIME);
  earnCoins(BOSS_COINS);
  openReturnPortal();
  showNotice('👹 BOSS SHOT DOWN! Fly through the golden portal to go home! 🏠', 5);
}

function updateBoss(dt) {
  if (!inBossDimension || multiplayer) return;
  if (boss.state === 'hidden') return;

  boss.hitFlash -= dt;
  boss.mesh.traverse((part) => {
    if (part.userData.paint) part.material = boss.hitFlash > 0 ? hitMaterial : part.userData.paint;
  });

  if (boss.state === 'falling') {
    updateFallingEnemy(boss, dt);
    if (boss.state === 'gone') showBossHealth(); // hides the boss bar
    warningLabel.style.display = 'none';
    return;
  }
  if (boss.state === 'gone') return;

  // The boss always chases you, aiming where you will be when its bullets arrive.
  warningLabel.style.display = gameOver ? 'none' : 'block';
  toPlayer.copy(plane.pos).sub(boss.pos);
  const distance = toPlayer.length();
  boss.speed += (BOSS_CHASE_SPEED - boss.speed) * Math.min(1, 2 * dt);
  const flightTime = distance / ENEMY_BULLET_SPEED;
  aimPoint.copy(plane.pos);
  aimHeading.copy(plane.heading);
  moveAroundGlobe(aimPoint, aimHeading, plane.pitch, plane.speed * flightTime);
  toAim.copy(aimPoint).sub(boss.pos);
  wanted.copy(toAim).addScaledVector(boss.up, -toAim.dot(boss.up)).normalize();
  const swing = Math.atan2(
    swingVector.crossVectors(boss.heading, wanted).dot(boss.up),
    boss.heading.dot(wanted),
  );
  const wantedBank = THREE.MathUtils.clamp(-swing * 1.6, -MAX_BANK, MAX_BANK);
  let wantedPitch = Math.asin(THREE.MathUtils.clamp(toAim.dot(boss.up) / toAim.length(), -1, 1));
  limitPitch(boss.pos, boss.up);
  wantedPitch = THREE.MathUtils.clamp(wantedPitch, lowestPitch, highestPitch);
  boss.bank += (wantedBank - boss.bank) * Math.min(1, 3 * dt);
  boss.pitch += (wantedPitch - boss.pitch) * Math.min(1, 3 * dt);
  boss.heading.applyAxisAngle(boss.up, -Math.sin(boss.bank) * BOSS_TURN_RATE * dt);
  moveAroundGlobe(boss.pos, boss.heading, boss.pitch, boss.speed * dt);
  boss.up.copy(boss.pos).normalize();
  placePlaneModel(boss.mesh, boss.pos, boss.up, boss.heading, boss.pitch, boss.bank);
  boss.mesh.userData.propeller.rotation.z += 45 * dt;

  // The boss fires more often than a normal enemy plane.
  boss.fireCooldown -= dt;
  const pointingAtPlayer = modelFwd.dot(toAim) / toAim.length() > 0.978;
  if (!gameOver && !inMenu && distance < BOSS_SHOOT_DISTANCE && boss.fireCooldown <= 0 && pointingAtPlayer) {
    fireEnemyBullet(boss, aimPoint);
    boss.fireCooldown = BOSS_FIRE_INTERVAL;
  }
}

function updateReturnPortal(dt) {
  returnPortal.swirl.material.uniforms.time.value += dt;
  returnPortal.sparkles.rotation.z += dt * 0.8;
  if (!returnPortal.mesh.visible) return;
  const side = portalSide.copy(plane.pos).sub(returnPortal.position).dot(returnPortal.facing);
  if (inMenu || gameOver || plane.crashing || plane.down) {
    returnPortal.lastSide = side;
    return;
  }
  if (returnPortal.lastSide !== null && side !== 0 && Math.sign(side) !== Math.sign(returnPortal.lastSide)) {
    const t = returnPortal.lastSide / (returnPortal.lastSide - side);
    portalCrossing.copy(plane.pos).sub(plane.prevPos).multiplyScalar(t).add(plane.prevPos);
    if (portalCrossing.distanceTo(returnPortal.position) < PORTAL_RADIUS - 2) {
      exitBossDimension();
      return;
    }
  }
  returnPortal.lastSide = side;
}

// ---- Bullets ----
// We make a bunch of bullets once and hide them. Firing just makes one visible again.
const bulletShape = new THREE.BoxGeometry(0.34, 0.34, 5);
const bulletMaterial = new THREE.MeshBasicMaterial({ color: 0xffc21a });
const bullets = [];
for (let i = 0; i < 48; i++) {
  const mesh = new THREE.Mesh(bulletShape, bulletMaterial);
  mesh.visible = false;
  scene.add(mesh);
  bullets.push({ mesh, from: new THREE.Vector3(), heading: new THREE.Vector3(), pitch: 0, life: 0 });
}
let fireCooldown = 0;
let flashTime = 0;
const crosshair = document.getElementById('crosshair');

// A little flash of light at the nose each time the guns fire.
const flash = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.6, 0),
  new THREE.MeshBasicMaterial({ color: 0xffe680 }),
);
flash.scale.set(1, 1, 2.4);
flash.position.set(0, 0.1, -3.6);
flash.visible = false;
plane.mesh.add(flash);

// Enemy bullets are red-orange, so you can tell them apart from your own yellow ones.
const enemyBulletMaterial = new THREE.MeshBasicMaterial({ color: 0xff5a2a });
const enemyBullets = [];
for (let i = 0; i < 30; i++) {
  const mesh = new THREE.Mesh(bulletShape, enemyBulletMaterial);
  mesh.visible = false;
  scene.add(mesh);
  enemyBullets.push({ mesh, from: new THREE.Vector3(), heading: new THREE.Vector3(), pitch: 0, life: 0 });
}

function fireEnemyBullet(enemy, target) {
  const bullet = enemyBullets.find((b) => b.life <= 0);
  if (!bullet) return;

  // Send the bullet straight at the spot it is aiming for, with a little scatter
  // so that some shots miss even if you fly in a straight line.
  const direction = bulletDir.copy(target).sub(enemy.pos);
  const length = direction.length();
  direction.multiplyScalar(1 / length);
  bullet.heading.copy(direction).addScaledVector(enemy.up, -direction.dot(enemy.up)).normalize();
  bullet.heading.applyAxisAngle(enemy.up, (Math.random() - 0.5) * 0.025);
  bullet.pitch = Math.asin(THREE.MathUtils.clamp(direction.dot(enemy.up), -1, 1)) + (Math.random() - 0.5) * 0.025;
  bullet.life = ENEMY_BULLET_LIFETIME;
  bullet.mesh.position.copy(enemy.pos).addScaledVector(direction, 3.6 * ENEMY_SCALE);
  bullet.mesh.visible = true;
}

// ============================================================
//  CONTROLS
//  Three ways to fly: keyboard, gamepad and touch screen. They all feed the
//  same `input` values, which the plane reads every frame:
//    turn   -1 (left) to +1 (right)
//    climb  -1 (dive) to +1 (climb)
//    fire, faster, slower
// ============================================================

// ---- Keyboard ----
const keys = { up: false, down: false, left: false, right: false, fire: false, faster: false, slower: false };
const KEY_MAP = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  Space: 'fire',
  KeyB: 'faster',
  KeyV: 'slower',
};

window.addEventListener('keydown', (event) => {
  startMusic(); // browsers only allow sound after a key press or a click
  if (inMenu) { // menu shortcuts: 1 and 2 fly, R races, 3 opens the shop, 4 opens achievements, L opens the leaderboard
    if (event.code === 'Digit1' || event.code === 'Numpad1') startMode('arcade');
    if (event.code === 'Digit2' || event.code === 'Numpad2') startMode('free');
    if (event.code === 'KeyR') startMode('race');
    if ((event.code === 'Digit3' || event.code === 'Numpad3') && !event.repeat) toggleShop();
    if ((event.code === 'KeyL') && !event.repeat) toggleLeaderboard();
  }
  if ((event.code === 'Digit4' || event.code === 'Numpad4') && !event.repeat) toggleAchievements();
  if (event.code === 'Escape' && achievementsScreen.style.display === 'flex') {
    hideAchievements();
    return;
  }
  if (event.code === 'Escape' && leaderboardScreen.style.display === 'flex') {
    hideLeaderboard();
    return;
  }
  if (event.code === 'Escape' && multiplayer) location.reload(); // leave the multiplayer game
  if (event.code === 'KeyM' && !event.repeat) toggleMusic(); // M switches the music off or on
  if (event.code === 'KeyT' && !event.repeat && multiplayer) toggleVoiceChat(); // T switches voice chat off or on
  if (event.code === 'KeyN' && !event.repeat) startLoop(); // one loop per press of N
  if (event.code === 'KeyR' && gameOver) location.reload();    // fly again after a game over
  const key = KEY_MAP[event.code];
  if (!key) return;
  keys[key] = true;
  event.preventDefault(); // stop arrow keys from scrolling the page
});
window.addEventListener('keyup', (event) => {
  const key = KEY_MAP[event.code];
  if (key) keys[key] = false;
});
window.addEventListener('blur', () => {
  for (const name in keys) keys[name] = false; // no stuck keys when you switch windows
});
window.addEventListener('pointerdown', startMusic);
window.addEventListener('contextmenu', (event) => event.preventDefault()); // no menus on a long press

// ---- Gamepad ----
const pad = { turn: 0, climb: 0, fire: false, faster: false, slower: false, loop: false, start: false };
const padWas = { loop: false, start: false, fire: false, slower: false, faster: false }; // what was pressed last frame, so one press counts once

// Ignores a stick that is only slightly off-centre, so the plane does not drift on its own.
function stick(value) {
  return Math.abs(value) < 0.18 ? 0 : value;
}

function readGamepad() {
  pad.turn = 0;
  pad.climb = 0;
  pad.fire = false;
  pad.faster = false;
  pad.slower = false;
  pad.loop = false;
  pad.start = false;

  const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const gamepad of gamepads) {
    if (!gamepad || !gamepad.connected) continue;
    const pressed = (number) => !!(gamepad.buttons[number] && gamepad.buttons[number].pressed);
    pad.turn = stick(gamepad.axes[0] || 0) + (pressed(15) ? 1 : 0) - (pressed(14) ? 1 : 0); // left stick, or arrow pad
    pad.climb = -stick(gamepad.axes[1] || 0) + (pressed(12) ? 1 : 0) - (pressed(13) ? 1 : 0);
    pad.fire = pressed(0) || pressed(7);   // A, or the right trigger
    pad.loop = pressed(1);                 // B
    pad.faster = pressed(3) || pressed(5); // Y, or the right bumper
    pad.slower = pressed(2) || pressed(4); // X, or the left bumper
    pad.start = pressed(9);                // Start

    // Try to switch the sound on (some browsers do not allow this until a key or click).
    if (pad.fire || pad.loop || pad.faster || pad.slower) {
      startMusic();
      if (audio && audio.state === 'suspended') audio.resume();
    }
    return; // only the first connected gamepad is used
  }
}

// ---- Touch screen ----
// On a phone or tablet the left side of the screen is a floating joystick: put a
// thumb down anywhere there and drag. The buttons on the right are FIRE, LOOP, FAST and SLOW.
const touch = { turn: 0, climb: 0, fire: false, faster: false, slower: false };
const stickZone = document.getElementById('stickZone');
const stickBase = document.getElementById('stickBase');
const stickKnob = document.getElementById('stickKnob');
const STICK_RADIUS = 60; // how far the thumb must move for full deflection, in pixels
let stickPointer = null; // the finger that is steering
let stickStartX = 0;
let stickStartY = 0;

function showTouchControls() {
  document.body.classList.add('touch');
}
if (window.matchMedia('(pointer: coarse)').matches) showTouchControls(); // phones and tablets
window.addEventListener('touchstart', showTouchControls, { once: true }); // or any other touch screen

stickZone.addEventListener('pointerdown', (event) => {
  if (stickPointer !== null) return; // one finger steers
  stickPointer = event.pointerId;
  stickStartX = event.clientX;
  stickStartY = event.clientY;
  stickBase.style.left = `${stickStartX}px`; // the joystick appears under the thumb
  stickBase.style.top = `${stickStartY}px`;
  try {
    stickZone.setPointerCapture(event.pointerId);
  } catch {
    // not a real finger: nothing to capture
  }
  event.preventDefault();
});

stickZone.addEventListener('pointermove', (event) => {
  if (event.pointerId !== stickPointer) return;
  let dx = event.clientX - stickStartX;
  let dy = event.clientY - stickStartY;
  const length = Math.hypot(dx, dy);
  if (length > STICK_RADIUS) { // keep the knob inside the circle
    dx *= STICK_RADIUS / length;
    dy *= STICK_RADIUS / length;
  }
  touch.turn = dx / STICK_RADIUS;
  touch.climb = -dy / STICK_RADIUS; // thumb up = climb
  stickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
});

function releaseStick(event) {
  if (event.pointerId !== stickPointer) return;
  stickPointer = null;
  touch.turn = 0;
  touch.climb = 0;
  stickKnob.style.transform = 'translate(0px, 0px)';
  stickBase.style.left = ''; // back to its resting place
  stickBase.style.top = '';
}
stickZone.addEventListener('pointerup', releaseStick);
stickZone.addEventListener('pointercancel', releaseStick);

// The on-screen buttons.
for (const button of document.querySelectorAll('.touchButton[data-key]')) {
  const key = button.dataset.key; // 'fire', 'faster' or 'slower'
  button.addEventListener('pointerdown', (event) => {
    touch[key] = true;
    button.classList.add('down');
    event.preventDefault();
  });
  const release = () => {
    touch[key] = false;
    button.classList.remove('down');
  };
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('pointerleave', release);
}
document.getElementById('btnLoop').addEventListener('pointerdown', () => startLoop());
document.getElementById('btnFullscreen').addEventListener('pointerdown', toggleFullscreen);
document.getElementById('gameOver').addEventListener('click', () => { if (gameOver) location.reload(); });

function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else if (document.documentElement.requestFullscreen) {
    const request = document.documentElement.requestFullscreen();
    if (request && request.catch) request.catch(() => {}); // not allowed right now: never mind
  }
}

// ---- Everything together ----
const input = { turn: 0, climb: 0, fire: false, faster: false, slower: false };

function readInput() {
  readGamepad();
  const clamp = THREE.MathUtils.clamp;
  const playing = !inMenu && !gameOver; // no flying while the menu or the game-over screen is showing
  input.turn = playing ? clamp((keys.right ? 1 : 0) - (keys.left ? 1 : 0) + pad.turn + touch.turn, -1, 1) : 0;
  input.climb = playing ? clamp((keys.up ? 1 : 0) - (keys.down ? 1 : 0) + pad.climb + touch.climb, -1, 1) : 0;
  input.fire = playing && (keys.fire || pad.fire || touch.fire);
  input.faster = playing && (keys.faster || pad.faster || touch.faster);
  input.slower = playing && (keys.slower || pad.slower || touch.slower);

  // Buttons that act once per press: B does a loop, Start goes back to the menu after a game over.
  if (pad.loop && !padWas.loop) startLoop();
  if (pad.start && !padWas.start && gameOver) location.reload();

  // On the menu, A picks arcade, X picks free flight, Y picks race and B opens the shop.
  if (inMenu) {
    if (pad.fire && !padWas.fire) startMode('arcade');
    if (pad.slower && !padWas.slower) startMode('free');
    if (pad.faster && !padWas.faster) startMode('race');
    if (pad.loop && !padWas.loop) toggleShop();
  }

  padWas.loop = pad.loop;
  padWas.start = pad.start;
  padWas.fire = pad.fire;
  padWas.slower = pad.slower;
  padWas.faster = pad.faster;
}

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
});

// ============================================================
//  MULTIPLAYER
//  The game talks to the server over a WebSocket: a link that stays open both ways.
//  Every player sends where their plane is 20 times a second, and the server
//  passes it on to everyone else. The server also keeps health and scores.
// ============================================================
const RESPAWN_SECONDS = 5;          // must be the same as RESPAWN_SECONDS in server.js
const MULTIPLAYER_HIT_RADIUS = 5.5; // how close a bullet must pass to hit another player
const NAME_TAG_HEIGHT = 5;          // how far above a plane its name floats
const PUBLIC_MULTIPLAYER_URL = 'wss://college-middle-adventures-merry.trycloudflare.com/ws';
const USE_PUBLIC_SERVER = location.hostname === 'azariahbeers-sudo.github.io';

let socket = null;           // the link to the multiplayer server
let serverReachable = false; // true once the server has said hello
let multiplayer = false;     // true while flying in a multiplayer game
let myId = null;
let myName = 'Pilot';
let myColor = 0xd8232a;
let stateTimer = 0;
let chosenColor = null;     // the colour picked on the lobby screen
let noticeTimer = null;
let planeColors = [];       // the colours the server allows
const takenColors = new Set();   // colours other players are using
const remotePlayers = new Map(); // the other players' planes, by id

const multiplayerButton = document.getElementById('multiplayerButton');
const multiplayerStatus = document.getElementById('multiplayerStatus');
const lobby = document.getElementById('lobby');
const nameInput = document.getElementById('nameInput');
const colorChoices = document.getElementById('colorChoices');
const lobbyInfo = document.getElementById('lobbyInfo');
const lobbyMessage = document.getElementById('lobbyMessage');
const scoreboard = document.getElementById('scoreboard');
const killsLabel = document.getElementById('kills');
const notice = document.getElementById('notice');
const voiceButton = document.getElementById('voiceButton');
const finder = document.getElementById('finder');
const finderArrow = document.getElementById('finderArrow');
const finderText = document.getElementById('finderText');

function createNameTag(text) {
  const tag = document.createElement('div');
  tag.className = 'nameTag';
  tag.textContent = text;
  tag.style.display = 'none';
  document.body.appendChild(tag);
  return tag;
}
const myNameTag = createNameTag('');

// ---- The link to the server ----
function connectToServer() {
  if (socket) return; // already trying, or connected
  try {
    const localUrl = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`;
    socket = new WebSocket(USE_PUBLIC_SERVER ? PUBLIC_MULTIPLAYER_URL : localUrl);
  } catch {
    return; // this browser cannot make the link
  }
  socket.addEventListener('message', (event) => {
    let message;
    try {
      message = JSON.parse(event.data);
    } catch {
      return; // not something we understand
    }
    handleServerMessage(message);
  });
  socket.addEventListener('close', () => {
    socket = null;
    serverReachable = false;
    multiplayerButton.disabled = true;
    multiplayerStatus.textContent = USE_PUBLIC_SERVER ? 'server is waking up — retrying…' : 'no multiplayer server here';
    if (multiplayer) location.reload(); // the game cannot go on without the server
  });
}

function send(message) {
  if (!socket || socket.readyState !== WebSocket.OPEN) return false; // no link right now
  socket.send(JSON.stringify(message));
  return true;
}

function handleServerMessage(message) {
  const lobbyOpen = lobby.style.display === 'flex';
  switch (message.t) {
    case 'hello': // the server is there: switch the menu button on
      serverReachable = true;
      planeColors = message.colors;
      multiplayerButton.disabled = false;
      multiplayerStatus.textContent = '';
      takenColors.clear();
      for (const other of message.players) takenColors.add(other.color);
      if (lobbyOpen) drawColorChoices();
      break;
    case 'joined':
      if (message.id === myId) break; // that was me
      takenColors.add(message.color);
      if (multiplayer) addRemotePlayer(message);
      else if (lobbyOpen) drawColorChoices();
      break;
    case 'left':
      takenColors.delete(message.color);
      if (multiplayer) removeRemotePlayer(message.id);
      else if (lobbyOpen) drawColorChoices();
      break;
    case 'welcome':
      startMultiplayer(message);
      break;
    case 'error':
      lobbyMessage.textContent = message.message;
      break;
    case 's':
      if (multiplayer) updateRemoteState(message);
      break;
    case 'hit':
      if (multiplayer && message.id === myId) onHit(message);
      break;
    case 'destroyed':
      if (multiplayer) onDestroyed(message);
      break;
    case 'respawn':
      if (multiplayer) onRespawn(message);
      break;
    case 'voice':
      if (multiplayer) handleVoiceSignal(message);
      break;
    default:
      break;
  }
}

// ---- Optional real-time voice chat ----
// WebRTC sends sound directly from one browser to another. The WebSocket server
// only carries the small setup messages. Nobody can use the microphone until
// they click VOICE or press T and give the browser permission.
let voiceEnabled = false;
let voiceStarting = false;
let voiceStream = null;
const voicePeers = new Map(); // one direct audio connection per other player

function updateVoiceButton() {
  voiceButton.disabled = voiceStarting;
  voiceButton.classList.toggle('on', voiceEnabled);
  voiceButton.setAttribute('aria-pressed', String(voiceEnabled));
  voiceButton.textContent = voiceStarting ? 'VOICE: STARTING…' : voiceEnabled ? 'VOICE: ON' : 'VOICE: OFF';
  const connected = [...voicePeers.values()].filter((peer) => peer.pc.connectionState === 'connected').length;
  voiceButton.title = voiceEnabled
    ? `Microphone on — ${connected} voice connection${connected === 1 ? '' : 's'} (T to switch off)`
    : 'Turn voice chat on (T)';
}

function sendVoice(target, data) {
  send({ t: 'voice', target, data });
}

function closeVoicePeer(id) {
  const peer = voicePeers.get(id);
  if (!peer) return;
  voicePeers.delete(id);
  peer.pc.onnegotiationneeded = null;
  peer.pc.onicecandidate = null;
  peer.pc.ontrack = null;
  peer.pc.onconnectionstatechange = null;
  peer.pc.close();
  peer.audio.pause();
  peer.audio.srcObject = null;
  peer.audio.remove();
  updateVoiceButton();
}

function playVoiceAudio(peer) {
  peer.audio.play().catch(() => {
    // Some browsers want one more tap before they allow sound to play.
    showNotice('Tap the screen to allow voice audio.', 3);
    document.addEventListener('pointerdown', () => {
      for (const other of voicePeers.values()) other.audio.play().catch(() => {});
    }, { once: true });
  });
}

function createVoicePeer(id) {
  const existing = voicePeers.get(id);
  if (existing) return existing;

  // On the internet, STUN helps the two browsers discover a direct audio route.
  const iceServers = USE_PUBLIC_SERVER ? [{ urls: 'stun:stun.cloudflare.com:3478' }] : [];
  const pc = new RTCPeerConnection({ iceServers });
  const audio = document.createElement('audio');
  audio.autoplay = true;
  audio.playsInline = true;
  audio.setAttribute('aria-label', `Voice from ${remotePlayers.get(id)?.name ?? 'another pilot'}`);
  document.body.appendChild(audio);
  const peer = {
    pc,
    audio,
    makingOffer: false,
    ignoreOffer: false,
    pendingCandidates: [],
  };
  voicePeers.set(id, peer);

  // This is the standard "perfect negotiation" pattern. It safely handles the
  // rare case where two pilots switch voice on at exactly the same time.
  pc.onnegotiationneeded = async () => {
    try {
      peer.makingOffer = true;
      await pc.setLocalDescription();
      sendVoice(id, { description: pc.localDescription });
    } catch (error) {
      console.warn('Voice connection setup failed:', error);
    } finally {
      peer.makingOffer = false;
    }
  };
  pc.onicecandidate = (event) => {
    if (event.candidate) sendVoice(id, { candidate: event.candidate });
  };
  pc.ontrack = (event) => {
    audio.srcObject = event.streams[0] || new MediaStream([event.track]);
    playVoiceAudio(peer);
  };
  pc.onconnectionstatechange = updateVoiceButton;

  for (const track of voiceStream.getTracks()) pc.addTrack(track, voiceStream);
  updateVoiceButton();
  return peer;
}

async function handleVoiceSignal(message) {
  const id = Number(message.id);
  const data = message.data;
  if (!remotePlayers.has(id) || !data || typeof data !== 'object') return;
  if (data.bye) {
    closeVoicePeer(id);
    return;
  }

  // A player with voice off neither sends nor receives audio. Saying goodbye
  // also clears an old half-open connection, ready for when they opt in.
  if (!voiceEnabled) {
    sendVoice(id, { bye: true });
    return;
  }

  const peer = createVoicePeer(id);
  const { pc } = peer;
  try {
    if (data.description) {
      const description = data.description;
      const collision = description.type === 'offer'
        && (peer.makingOffer || pc.signalingState !== 'stable');
      peer.ignoreOffer = myId < id && collision; // the lower id is not the polite side
      if (peer.ignoreOffer) return;

      await pc.setRemoteDescription(description);
      const waiting = peer.pendingCandidates.splice(0);
      for (const candidate of waiting) await pc.addIceCandidate(candidate);
      if (description.type === 'offer') {
        await pc.setLocalDescription();
        sendVoice(id, { description: pc.localDescription });
      }
    } else if (data.candidate) {
      if (!pc.remoteDescription) {
        if (peer.pendingCandidates.length < 50) peer.pendingCandidates.push(data.candidate);
      } else {
        try {
          await pc.addIceCandidate(data.candidate);
        } catch (error) {
          if (!peer.ignoreOffer) throw error;
        }
      }
    }
  } catch (error) {
    console.warn('Voice message could not be used:', error);
  }
}

async function toggleVoiceChat() {
  if (!multiplayer || voiceStarting) return;
  if (voiceEnabled) {
    stopVoiceChat();
    return;
  }
  if (!window.isSecureContext) {
    showNotice('Voice needs HTTPS. On this computer, open localhost:3000.', 4);
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia || !window.RTCPeerConnection) {
    showNotice('This browser does not support voice chat.', 4);
    return;
  }

  voiceStarting = true;
  updateVoiceButton();
  try {
    voiceStream = await navigator.mediaDevices.getUserMedia({
      video: false,
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    voiceEnabled = true;
    for (const other of remotePlayers.values()) createVoicePeer(other.id);
    showNotice(remotePlayers.size ? 'Voice chat on — you can talk!' : 'Voice chat on — waiting for another pilot.', 2.5);
  } catch (error) {
    const message = error.name === 'NotAllowedError'
      ? 'Microphone permission was not given. Voice is still off.'
      : error.name === 'NotFoundError'
        ? 'No microphone was found. Voice is still off.'
        : 'The microphone could not start. Voice is still off.';
    showNotice(message, 4);
  } finally {
    voiceStarting = false;
    updateVoiceButton();
  }
}

function stopVoiceChat() {
  for (const id of voicePeers.keys()) sendVoice(id, { bye: true });
  voiceEnabled = false;
  for (const id of [...voicePeers.keys()]) closeVoicePeer(id);
  if (voiceStream) {
    for (const track of voiceStream.getTracks()) track.stop();
    voiceStream = null;
  }
  updateVoiceButton();
}

voiceButton.addEventListener('click', toggleVoiceChat);
window.addEventListener('pagehide', stopVoiceChat);
updateVoiceButton();

// ---- The lobby: pick a name and a colour ----
function showLobby() {
  if (!serverReachable || !inMenu) return;
  menuScreen.style.display = 'none';
  lobby.style.display = 'flex';
  lobbyMessage.textContent = '';
  drawColorChoices();
}

function hideLobby() {
  lobby.style.display = 'none';
  menuScreen.style.display = 'flex';
}

function drawColorChoices() {
  // Make sure something is selected that nobody else is using.
  if (chosenColor === null || takenColors.has(chosenColor)) {
    chosenColor = planeColors.find((color) => !takenColors.has(color)) ?? null;
  }
  colorChoices.textContent = '';
  for (const color of planeColors) {
    const swatch = document.createElement('button');
    swatch.className = 'colorChoice';
    swatch.style.background = `#${color.toString(16).padStart(6, '0')}`;
    swatch.disabled = takenColors.has(color);
    swatch.setAttribute('aria-label', `colour ${color.toString(16)}`);
    if (color === chosenColor) swatch.classList.add('chosen');
    swatch.addEventListener('click', () => {
      chosenColor = color;
      drawColorChoices();
    });
    colorChoices.appendChild(swatch);
  }
  lobbyInfo.textContent = `${takenColors.size} of ${planeColors.length} colours in use`;
  document.getElementById('lobbyFly').disabled = chosenColor === null;
}

multiplayerButton.addEventListener('click', showLobby);
document.getElementById('lobbyBack').addEventListener('click', hideLobby);
document.getElementById('lobbyFly').addEventListener('click', () => {
  if (chosenColor === null) return;
  lobbyMessage.textContent = '';
  const sent = send({ t: 'join', name: nameInput.value, color: chosenColor });
  if (!sent) lobbyMessage.textContent = 'Lost the connection to the server. Go back and try again.';
});
document.getElementById('leaveButton').addEventListener('click', () => location.reload());

// ---- Starting a multiplayer game ----
function startMultiplayer(welcome) {
  myId = welcome.id;
  myName = welcome.name;
  myColor = welcome.color;
  multiplayer = true;
  inMenu = false;
  addAchievementStat('flights');
  addAchievementStat('multiplayerFlights');
  plane.mesh.userData.paintMaterial.color.set(myColor); // paint your plane
  myNameTag.textContent = myName;
  lobby.style.display = 'none';
  document.body.classList.remove('menu');
  document.body.classList.add('multiplayer');
  for (const enemy of enemies) enemy.mesh.visible = false; // no computer enemies here
  resetPlane();
  for (const info of welcome.players) {
    if (info.id !== myId) addRemotePlayer(info);
  }
  updateScoreboard(welcome.players.map((info) => [info.id, info.score]));
  notice.style.display = 'none';
}

function showNotice(text, seconds) {
  notice.textContent = text;
  notice.style.display = 'block';
  clearTimeout(noticeTimer);
  if (seconds) noticeTimer = setTimeout(() => { notice.style.display = 'none'; }, seconds * 1000);
}

// The server says one of my bullets has hit you.
function onHit(message) {
  health = message.health;
  showHealth();
  hurtFlash = 1;
  if (health > 0) return;

  // Shot down: the plane falls in flames. The server sends 'respawn' after a few seconds.
  plane.crashing = true;
  const shooter = remotePlayers.get(message.by);
  showNotice(`Shot down by ${shooter ? shooter.name : 'another pilot'} — back in ${RESPAWN_SECONDS} seconds`);
}

// The server says a player has been shot down (maybe you, maybe someone else).
function onDestroyed(message) {
  updateScoreboard(message.scores);
  const other = remotePlayers.get(message.id);
  if (!other) return; // that was me, and I already know
  other.falling = true;
  other.down = false;
  other.fallTime = 0;
  if (message.by === myId) {
    showNotice(`You shot down ${other.name}!`, 2.5);
    addAchievementStat('multiplayerKills');
    earnCoins(MULTIPLAYER_KILL_COINS);
  }
}

// The server says a shot-down player may fly again.
function onRespawn(message) {
  updateScoreboard(message.scores);
  if (message.id !== myId) {
    const other = remotePlayers.get(message.id);
    if (other) {
      other.falling = false;
      other.down = false;
      other.hasState = false; // hidden until its next position arrives
    }
    return;
  }
  health = message.health;
  showHealth();
  plane.crashing = false;
  plane.down = false;
  plane.mesh.visible = true;
  planeFire.visible = false;
  spawnAwayFromOthers();
  notice.style.display = 'none';
}

// Puts the plane somewhere new, far away from every other player, so nobody
// respawns right in front of an enemy.
function spawnAwayFromOthers() {
  const spot = new THREE.Vector3();
  let direction = randomDirection(Math.random);
  for (let tries = 0; tries < 60; tries++) {
    spot.copy(direction).multiplyScalar(GLOBE_RADIUS + CRUISE_ALTITUDE);
    let crowded = false;
    for (const other of remotePlayers.values()) {
      if (other.world === currentWorld && other.hasState && other.pos.distanceTo(spot) < 300) crowded = true;
    }
    if (!crowded) break;
    direction = randomDirection(Math.random);
  }
  plane.pos.copy(spot);
  plane.prevPos.copy(spot);
  plane.up.copy(direction);
  plane.heading.copy(randomDirection(Math.random));
  plane.heading.addScaledVector(plane.up, -plane.heading.dot(plane.up)).normalize();
  plane.bank = 0;
  plane.pitch = 0;
  plane.speed = PLANE_SPEED * selectedPlaneDef.speedMul * speedUpgradeMul();
  plane.looping = false;
  cameraHeading.copy(plane.heading);
  cameraUp.copy(plane.up);
}

// The list of players and their scores, top right.
function updateScoreboard(scores) {
  const rows = scores.map(([id, score]) => ({
    id,
    score,
    name: id === myId ? myName : (remotePlayers.get(id)?.name ?? 'Pilot'),
  }));
  rows.sort((a, b) => b.score - a.score);
  scoreboard.textContent = '';
  for (const row of rows) {
    const line = document.createElement('div');
    line.textContent = `${row.name}  ${row.score}`; // plain text, so a name can never be mistaken for HTML
    if (row.id === myId) line.className = 'me';
    scoreboard.appendChild(line);
  }
  const mine = rows.find((row) => row.id === myId);
  killsLabel.textContent = mine ? mine.score : 0;
}

// ---- The other players' planes ----
function addRemotePlayer(info) {
  if (remotePlayers.has(info.id)) return;
  const mesh = makePlane({ ...FOKKER_COLORS, body: info.color }, 3);
  const fire = new THREE.Mesh(new THREE.OctahedronGeometry(1.3, 0), fireMaterial);
  fire.position.set(0, 0.2, -1.4);
  fire.visible = false;
  mesh.add(fire);
  mesh.visible = false; // shown once we know where it is
  scene.add(mesh);
  remotePlayers.set(info.id, {
    id: info.id,
    name: info.name,
    color: info.color,
    mesh,
    fire,
    tag: createNameTag(info.name),
    // where we draw it now, and where the server last said it is
    pos: new THREE.Vector3(),
    up: new THREE.Vector3(0, 1, 0),
    heading: new THREE.Vector3(1, 0, 0),
    bank: 0,
    pitch: 0,
    targetPos: new THREE.Vector3(),
    targetUp: new THREE.Vector3(0, 1, 0),
    targetHeading: new THREE.Vector3(1, 0, 0),
    targetBank: 0,
    targetPitch: 0,
    world: 0,        // which globe this player is visiting
    hasState: false, // have we received a position yet?
    falling: false,  // shot down, dropping out of the sky
    down: false,     // has reached the ground
    fallTime: 0,
  });
  if (voiceEnabled) createVoicePeer(info.id);
}

function removeRemotePlayer(id) {
  closeVoicePeer(id);
  const other = remotePlayers.get(id);
  if (!other) return;
  scene.remove(other.mesh);
  other.tag.remove();
  remotePlayers.delete(id);
}

function updateRemoteState(message) {
  const other = remotePlayers.get(message.id);
  if (!other) return;
  other.world = Number.isInteger(message.w) && message.w >= 0 && message.w < WORLD_NAMES.length ? message.w : 0;
  if (!other.hasState) {
    // The very first position: start exactly there instead of gliding in from nowhere.
    other.pos.fromArray(message.p);
    other.up.fromArray(message.u);
    other.heading.fromArray(message.h);
    other.bank = message.b;
    other.pitch = message.c;
    other.hasState = true;
  }
  other.targetPos.fromArray(message.p);
  other.targetUp.fromArray(message.u);
  other.targetHeading.fromArray(message.h);
  other.targetBank = message.b;
  other.targetPitch = message.c;
}

// Puts a name tag on the screen just above a plane, or hides it.
const tagPoint = new THREE.Vector3();
function placeNameTag(tag, pos, up, show) {
  tagPoint.copy(pos).addScaledVector(up, NAME_TAG_HEIGHT).project(camera);
  const onScreen = show && tagPoint.z < 1 && Math.abs(tagPoint.x) < 1 && Math.abs(tagPoint.y) < 1;
  tag.style.display = onScreen ? 'block' : 'none';
  if (!onScreen) return;
  tag.style.left = `${((tagPoint.x + 1) / 2) * window.innerWidth}px`;
  tag.style.top = `${((1 - tagPoint.y) / 2) * window.innerHeight}px`;
}

function updateRemotePlayers(dt) {
  camera.updateMatrixWorld();
  const ease = 1 - Math.exp(-16 * dt); // how quickly each plane catches up with its newest position
  for (const other of remotePlayers.values()) {
    if (other.world !== currentWorld || !other.hasState || other.down) {
      other.mesh.visible = false;
      placeNameTag(other.tag, other.pos, other.up, false);
      continue;
    }

    other.pos.lerp(other.targetPos, ease);
    other.up.lerp(other.targetUp, ease).normalize();
    other.heading.lerp(other.targetHeading, ease).normalize();
    other.bank += (other.targetBank - other.bank) * ease;
    other.pitch += (other.targetPitch - other.pitch) * ease;

    if (other.falling) {
      // Shot down: it drops, spinning, in flames.
      other.fallTime += dt;
      other.pos.addScaledVector(other.heading, 20 * dt).addScaledVector(other.up, -30 * dt);
      other.bank += 5 * dt;
      other.fire.visible = true;
      other.fire.rotation.z += 9 * dt;
      if (other.pos.length() < GLOBE_RADIUS + groundHeight(other.up) + 1) other.down = true;
    }

    other.mesh.visible = true;
    placePlaneModel(other.mesh, other.pos, other.up, other.heading, other.pitch, other.bank);
    placeNameTag(other.tag, other.pos, other.up, !other.falling);
  }
  placeNameTag(myNameTag, plane.pos, plane.up, !plane.crashing && !plane.down);
}

// Tells the server where my plane is (20 times a second).
function sendMyState(dt) {
  stateTimer += dt;
  if (stateTimer < 0.05) return;
  stateTimer = 0;
  const round = (value) => Math.round(value * 100) / 100;
  const vector = (v) => [round(v.x), round(v.y), round(v.z)];
  send({
    t: 's',
    p: vector(plane.pos),
    u: vector(plane.up),
    h: vector(plane.heading),
    b: round(plane.bank),
    c: round(plane.pitch),
    w: currentWorld,
    a: plane.crashing || plane.down ? 0 : 1,
  });
}

// An arrow on the edge of the screen that points to the nearest other player
// (multiplayer, so you can find each other) or, on your own, to the nearest
// Turbo power-up box, so you can hunt it down.
const finderPoint = new THREE.Vector3();
function updateFinder() {
  let targetPos = null;
  let targetLabel = '';
  let nearestDistance = Infinity;
  if (multiplayer) {
    let nearest = null;
    for (const other of remotePlayers.values()) {
      if (other.world !== currentWorld || !other.hasState || other.falling || other.down) continue;
      const distance = other.pos.distanceTo(plane.pos);
      if (distance < nearestDistance) {
        nearest = other;
        nearestDistance = distance;
      }
    }
    if (nearest) {
      targetPos = nearest.pos;
      targetLabel = `${nearest.name} ${Math.round(nearestDistance)} m`;
    }
  } else if (!inMenu && !gameOver && mode === 'race') {
    // In a race, point to the next glowing gate.
    const gate = raceGates[raceGateIndex];
    if (gate) {
      targetPos = gate.position;
      targetLabel = `🏁 Gate ${raceGateIndex + 1} · ${Math.round(gate.position.distanceTo(plane.pos))} m`;
    }
  } else if (!inMenu && !gameOver) {
    for (const box of powerBoxes) {
      if (box.type.id !== 'turbo') continue;
      if (box.state !== 'alive' && box.state !== 'growing') continue;
      const distance = box.mesh.position.distanceTo(plane.pos);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        targetPos = box.mesh.position;
      }
    }
    if (targetPos) targetLabel = `⚡ Turbo ${Math.round(nearestDistance)} m`;
  }
  if (!targetPos) {
    finder.style.display = 'none';
    return;
  }

  // Where is that target on the screen? x = right, y = up, both from -1 to 1.
  finderPoint.copy(targetPos).applyMatrix4(camera.matrixWorldInverse);
  const inFront = finderPoint.z < 0;
  const depth = inFront ? -finderPoint.z : 1;
  const zoom = camera.projectionMatrix.elements[5];
  const x = (finderPoint.x * zoom) / camera.aspect / depth;
  const y = (finderPoint.y * zoom) / depth;
  if (inFront && Math.abs(x) < 0.92 && Math.abs(y) < 0.9) {
    finder.style.display = 'none'; // on screen already: the name tag is enough
    return;
  }

  // Off screen: put the arrow on the screen edge, in the direction of the plane.
  const length = Math.hypot(x, y) || 1;
  const dx = x / length;
  const dy = y / length;
  const halfWidth = window.innerWidth / 2 - 50;
  const halfHeight = window.innerHeight / 2 - 50;
  const reach = Math.min(halfWidth / Math.abs(dx || 1e-9), halfHeight / Math.abs(dy || 1e-9));
  finder.style.left = `${window.innerWidth / 2 + dx * reach}px`;
  finder.style.top = `${window.innerHeight / 2 - dy * reach}px`;
  finderArrow.style.transform = `rotate(${Math.atan2(dx, dy)}rad)`;
  finderText.textContent = targetLabel;
  finder.style.display = 'block';
}

// Try to reach the server straight away, and again every 5 seconds until it answers.
connectToServer();
setInterval(() => {
  if (!socket) connectToServer();
}, 5000);

// ============================================================
//  MOVING THINGS AROUND (runs every frame)
// ============================================================
const fwd = new THREE.Vector3();
const right = new THREE.Vector3();
const lookTarget = new THREE.Vector3();
const aimPoint = new THREE.Vector3();
const aimHeading = new THREE.Vector3();
const cameraNose = new THREE.Vector3();
const cameraTop = new THREE.Vector3();
const sunDir = new THREE.Vector3(0, 1, 0);
const sunTarget = new THREE.Vector3();
const NORTH = new THREE.Vector3(0.3, 0.8, 0.5).normalize();

function updatePlane(dt) {
  if (plane.crashing) {
    updateCrash(dt);
  } else if (!plane.down) {
    // After a game over the plane keeps gliding straight on, with nobody at the controls.
    if (plane.looping) updateLoop(dt);
    else updateFlight(dt);
  }

  // Little moving parts.
  plane.mesh.userData.propeller.rotation.z += 45 * dt;
  plane.mesh.userData.scarf.rotation.y = Math.sin(performance.now() / 90) * 0.35;
}

const loopNose = new THREE.Vector3();
const loopTop = new THREE.Vector3();
const loopRight = new THREE.Vector3();

// A ball of fire on your own plane, hidden until it is shot down.
const planeFire = new THREE.Mesh(
  new THREE.OctahedronGeometry(1.3, 0),
  new THREE.MeshBasicMaterial({ color: 0xff8a1e }),
);
planeFire.position.set(0, 0.2, -1.4);
planeFire.visible = false;
plane.mesh.add(planeFire);

function updateCrash(dt) {
  // Shot down: the plane drops, spinning, in flames.
  plane.pitch += (-0.8 - plane.pitch) * Math.min(1, 2 * dt);
  plane.bank += 5 * dt;
  moveAroundGlobe(plane.pos, plane.heading, plane.pitch, plane.speed * 0.6 * dt);
  plane.up.copy(plane.pos).normalize();
  placePlaneModel(plane.mesh, plane.pos, plane.up, plane.heading, plane.pitch, plane.bank);
  planeFire.visible = true;
  planeFire.scale.setScalar(0.8 + Math.random() * 0.7);
  planeFire.rotation.z += 9 * dt;

  // It has reached the ground: the flight is over.
  if (plane.pos.length() < GLOBE_RADIUS + groundHeight(plane.up) + 1) {
    plane.crashing = false;
    plane.down = true;
    plane.mesh.visible = false;
  }
}

function startLoop() {
  if (plane.looping || gameOver || inMenu || plane.crashing || plane.down) return;
  plane.looping = true;
  plane.loopAngle = plane.pitch; // start from however steeply the plane is already climbing or diving
  addAchievementStat('loops');
}

function updateLoop(dt) {
  // The nose keeps swinging up and over until it has gone all the way round.
  plane.loopAngle += LOOP_RATE * dt;
  plane.bank += (0 - plane.bank) * Math.min(1, 6 * dt); // wings level out

  // Which way the nose points, and which way the top of the plane faces, at this point of the loop.
  const angle = plane.loopAngle;
  loopNose.copy(plane.heading).multiplyScalar(Math.cos(angle)).addScaledVector(plane.up, Math.sin(angle));
  loopTop.copy(plane.up).multiplyScalar(Math.cos(angle)).addScaledVector(plane.heading, -Math.sin(angle));

  // Move along the nose. Because the nose keeps turning, the path is a circle.
  plane.pos.addScaledVector(loopNose, plane.speed * dt);
  plane.up.copy(plane.pos).normalize();
  plane.heading.addScaledVector(plane.up, -plane.heading.dot(plane.up)).normalize();

  // Turn the model to match: nose along loopNose, top of the plane along loopTop, rolled by the bank.
  loopRight.crossVectors(plane.heading, plane.up).normalize();
  modelBankedUp.copy(loopTop).multiplyScalar(Math.cos(plane.bank)).addScaledVector(loopRight, Math.sin(plane.bank));
  modelBankedRight.copy(loopRight).multiplyScalar(Math.cos(plane.bank)).addScaledVector(loopTop, -Math.sin(plane.bank));
  modelBack.copy(loopNose).negate();
  modelBasis.makeBasis(modelBankedRight, modelBankedUp, modelBack);
  plane.mesh.quaternion.setFromRotationMatrix(modelBasis);
  plane.mesh.position.copy(plane.pos);

  // All the way round: back to normal flying.
  if (plane.loopAngle >= Math.PI * 2) {
    plane.looping = false;
    plane.pitch = 0;
  }
}

function updateFlight(dt) {

  // Roll towards the wanted angle. Let go of the keys and the plane levels out.
  plane.bank += (input.turn * MAX_BANK - plane.bank) * Math.min(1, 4 * dt);

  // Climb or dive, but keep a safe distance from the ground and a ceiling.
  limitPitch(plane.pos, plane.up);
  const wantedPitch = THREE.MathUtils.clamp(input.climb * MAX_PITCH, lowestPitch, highestPitch);
  plane.pitch += (wantedPitch - plane.pitch) * Math.min(1, 3 * dt);

  // Speed: hold B to go faster or V to slow down. Diving also speeds you up
  // a little, and climbing slows you down.
  const throttle = (input.faster ? 1 : 0) - (input.slower ? 1 : 0);
  const turboMul = turboTime > 0 ? TURBO_MUL : 1; // the Turbo power-up makes every speed faster
  const speedMul = selectedPlaneDef.speedMul * speedUpgradeMul(); // plane + Engine upgrade
  const wantedSpeed = ((throttle > 0 ? BOOST_SPEED : throttle < 0 ? BRAKE_SPEED : PLANE_SPEED)
    * speedMul * turboMul)
    - Math.sin(plane.pitch) * DIVE_BOOST;
  plane.speed += (THREE.MathUtils.clamp(wantedSpeed, MIN_SPEED, MAX_SPEED * speedMul * turboMul) - plane.speed) * Math.min(1, 1.5 * dt);

  // A banked plane turns: roll right and the nose swings right.
  plane.heading.applyAxisAngle(plane.up, -Math.sin(plane.bank) * TURN_RATE * selectedPlaneDef.turnMul * turnUpgradeMul() * dt);

  // Move forward along the ground, and up or down if climbing or diving.
  moveAroundGlobe(plane.pos, plane.heading, plane.pitch, plane.speed * dt);

  // Because the ground curves away, "up" must be worked out again.
  plane.up.copy(plane.pos).normalize();

  // Turn the model to face the right way: nose forward, rolled by the bank angle.
  placePlaneModel(plane.mesh, plane.pos, plane.up, plane.heading, plane.pitch, plane.bank);
  fwd.copy(modelFwd);      // the bullets need to know where the nose points...
  right.copy(modelRight);  // ...and which way is right
}

function updateCamera(dt) {
  // Ease the camera's direction towards the plane's, so turns feel smooth.
  cameraHeading.lerp(plane.heading, 1 - Math.exp(-4 * dt)).normalize();
  cameraUp.lerp(plane.up, 1 - Math.exp(-6 * dt)).normalize();

  // Lean the camera a little with the plane's bank (but not while it spins down in flames).
  right.crossVectors(cameraHeading, cameraUp).normalize();
  const wantedLean = plane.crashing || gameOver ? 0 : plane.bank * 0.3;
  cameraLean += (wantedLean - cameraLean) * (1 - Math.exp(-6 * dt));
  const lean = cameraLean;

  // Going faster pulls the camera back and widens the view, so you can feel the speed.
  const extraSpeed = plane.speed - PLANE_SPEED;
  camera.fov = THREE.MathUtils.clamp(60 + extraSpeed * 0.25, 50, 72);
  camera.updateProjectionMatrix();
  if (plane.looping) {
    // Follow the plane round its loop: stay behind its nose and "above" the top of the plane.
    const angle = plane.loopAngle;
    cameraNose.copy(cameraHeading).multiplyScalar(Math.cos(angle)).addScaledVector(cameraUp, Math.sin(angle));
    cameraTop.copy(cameraUp).multiplyScalar(Math.cos(angle)).addScaledVector(cameraHeading, -Math.sin(angle));
    camera.position.copy(plane.pos)
      .addScaledVector(cameraNose, -(CAMERA_BACK + extraSpeed * 0.08))
      .addScaledVector(cameraTop, CAMERA_UP);
    camera.up.copy(cameraTop).multiplyScalar(Math.cos(lean)).addScaledVector(right, Math.sin(lean));
    lookTarget.copy(plane.pos).addScaledVector(cameraNose, 20).addScaledVector(cameraTop, -7);
    camera.lookAt(lookTarget);
    return;
  }

  camera.position.copy(plane.pos)
    .addScaledVector(cameraHeading, -(CAMERA_BACK + extraSpeed * 0.08))
    .addScaledVector(cameraUp, CAMERA_UP);
  camera.up.copy(cameraUp).multiplyScalar(Math.cos(lean)).addScaledVector(right, Math.sin(lean));

  // Look at a point on the ground ahead of the plane, so you can see what is coming.
  lookTarget.copy(plane.pos).addScaledVector(plane.heading, 20).addScaledVector(plane.up, -7);
  camera.lookAt(lookTarget);
}

const bulletDir = new THREE.Vector3();
const bulletAim = new THREE.Vector3();

function updateBullets(dt) {
  // Hold Space to keep firing. Two guns, so two bullets per shot.
  fireCooldown -= dt;
  if (mode !== 'race' && input.fire && !plane.looping && !gameOver && fireCooldown <= 0) {
    // Rapid Guns fire much faster, and the Guns upgrade shortens the wait for both.
    fireCooldown = (rapidTime > 0 ? RAPID_INTERVAL : FIRE_INTERVAL) * gunUpgradeMul();
    flashTime = 0.06;
    flash.rotation.z = Math.random() * Math.PI;
    for (const side of [-1, 1]) {
      const bullet = bullets.find((b) => b.life <= 0);
      if (!bullet) break;
      bullet.life = BULLET_LIFETIME;
      bullet.pitch = plane.pitch;
      bullet.heading.copy(plane.heading);
      bullet.mesh.position.copy(plane.pos).addScaledVector(fwd, 3.4).addScaledVector(right, side * 0.55);
      bullet.mesh.visible = true;
    }
  }

  flashTime -= dt;
  flash.visible = flashTime > 0;

  for (const bullet of bullets) {
    if (bullet.life <= 0) continue;
    bullet.life -= dt;
    bullet.from.copy(bullet.mesh.position);
    moveAroundGlobe(bullet.mesh.position, bullet.heading, bullet.pitch, BULLET_SPEED * dt);

    // Stop the bullet if it has run out of time or hit the ground.
    scratchUp.copy(bullet.mesh.position).normalize();
    if (bullet.mesh.position.length() < GLOBE_RADIUS + groundHeight(scratchUp)) bullet.life = 0;

    // Or if it has hit a balloon...
    if (bullet.life > 0) {
      for (const b of balloons) {
        if (b.state !== 'alive' && b.state !== 'growing') continue;
        if (passesClose(bullet.from, bullet.mesh.position, b.mesh.position, BALLOON_RADIUS + 0.5)) {
          popBalloon(b);
          bullet.life = 0;
          break;
        }
      }
    }

    // ...or the boss plane (in the boss dimension).
    if (bullet.life > 0 && inBossDimension && (boss.state === 'chase' || boss.state === 'patrol')) {
      if (passesClose(bullet.from, bullet.mesh.position, boss.pos, BOSS_HIT_RADIUS)) {
        damageBoss();
        bullet.life = 0;
      }
    }

    // ...or an enemy plane.
    if (bullet.life > 0) {
      for (const e of enemies) {
        if (e.state !== 'patrol' && e.state !== 'chase') continue;
        if (passesClose(bullet.from, bullet.mesh.position, e.pos, ENEMY_HIT_RADIUS)) {
          damageEnemy(e);
          bullet.life = 0;
          break;
        }
      }
    }

    // ...or another player (multiplayer).
    if (multiplayer && bullet.life > 0) {
      for (const other of remotePlayers.values()) {
        if (other.world !== currentWorld || !other.hasState || other.falling || other.down) continue;
        if (passesClose(bullet.from, bullet.mesh.position, other.pos, MULTIPLAYER_HIT_RADIUS)) {
          send({ t: 'hit', target: other.id });
          bullet.life = 0;
          break;
        }
      }
    }

    if (bullet.life <= 0) {
      bullet.mesh.visible = false;
      continue;
    }

    pointBullet(bullet);
  }
}

// Makes a bullet point along the way it is flying.
function pointBullet(bullet) {
  bulletDir.copy(bullet.heading).multiplyScalar(Math.cos(bullet.pitch))
    .addScaledVector(scratchUp, Math.sin(bullet.pitch));
  bulletAim.copy(bullet.mesh.position).add(bulletDir);
  bullet.mesh.lookAt(bulletAim);
}

function updateEnemyBullets(dt) {
  if (multiplayer) return;
  for (const bullet of enemyBullets) {
    if (bullet.life <= 0) continue;
    bullet.life -= dt;
    bullet.from.copy(bullet.mesh.position);
    moveAroundGlobe(bullet.mesh.position, bullet.heading, bullet.pitch, ENEMY_BULLET_SPEED * dt);

    // Stop the bullet if it has run out of time or hit the ground.
    scratchUp.copy(bullet.mesh.position).normalize();
    if (bullet.mesh.position.length() < GLOBE_RADIUS + groundHeight(scratchUp)) bullet.life = 0;

    // Or if it has hit the player.
    if (bullet.life > 0 && passesClose(bullet.from, bullet.mesh.position, plane.pos, PLAYER_HIT_RADIUS)) {
      hitPlayer();
      bullet.life = 0;
    }

    if (bullet.life <= 0) {
      bullet.mesh.visible = false;
      continue;
    }

    pointBullet(bullet);
  }
}

// The crosshair shows where your bullets will be AIM_DISTANCE ahead of the plane.
function updateCrosshair() {
  if (plane.looping || gameOver || inMenu) {
    crosshair.style.display = 'none'; // no aiming in the middle of a loop, on the menu, or after a game over
    return;
  }
  aimPoint.copy(plane.pos);
  aimHeading.copy(plane.heading);
  moveAroundGlobe(aimPoint, aimHeading, plane.pitch, AIM_DISTANCE);

  // Turn that 3D point into a spot on the screen.
  camera.updateMatrixWorld();
  aimPoint.project(camera);
  const onScreen = aimPoint.z < 1 && Math.abs(aimPoint.x) < 1 && Math.abs(aimPoint.y) < 1;
  crosshair.style.display = onScreen ? 'block' : 'none';
  crosshair.style.left = `${((aimPoint.x + 1) / 2) * window.innerWidth}px`;
  crosshair.style.top = `${((1 - aimPoint.y) / 2) * window.innerHeight}px`;
}

// ---- Speedometer ----
// A round dial in the corner of the screen. The needle swings from the bottom-left
// (0 km/h) over the top to the bottom-right (SPEEDOMETER_MAX).
const SPEEDOMETER_MAX = 400; // km/h at the far end of the dial
const KMH = 4;               // one flying unit per second is shown as 4 km/h
const speedNeedle = document.getElementById('speedNeedle');
const speedText = document.getElementById('speedText');
let shownSpeed = -1;

function buildSpeedometer() {
  const group = document.getElementById('speedTicks');
  const svg = 'http://www.w3.org/2000/svg';
  // A point on the dial, given an angle in degrees (0 = straight up, growing clockwise).
  const point = (degrees, radius) => {
    const a = THREE.MathUtils.degToRad(degrees);
    return [100 + Math.sin(a) * radius, 100 - Math.cos(a) * radius];
  };

  // Three coloured bands: green = slow, yellow = normal, red = fast.
  const band = (from, to, color) => {
    const [x1, y1] = point(from, 80);
    const [x2, y2] = point(to, 80);
    const arc = document.createElementNS(svg, 'path');
    arc.setAttribute('d', `M ${x1} ${y1} A 80 80 0 0 1 ${x2} ${y2}`);
    arc.setAttribute('stroke', color);
    arc.setAttribute('stroke-width', 12);
    arc.setAttribute('fill', 'none');
    group.appendChild(arc);
  };
  band(-135, -30, '#6cc24a');
  band(-30, 60, '#f7b32b');
  band(60, 135, '#e8443a');

  // A tick mark every 50 km/h.
  for (let kmh = 0; kmh <= SPEEDOMETER_MAX; kmh += 50) {
    const angle = -135 + 270 * (kmh / SPEEDOMETER_MAX);
    const [x1, y1] = point(angle, 60);
    const [x2, y2] = point(angle, 70);
    const tick = document.createElementNS(svg, 'line');
    tick.setAttribute('x1', x1);
    tick.setAttribute('y1', y1);
    tick.setAttribute('x2', x2);
    tick.setAttribute('y2', y2);
    tick.setAttribute('stroke', '#fff');
    tick.setAttribute('stroke-width', 3);
    group.appendChild(tick);
  }
}
buildSpeedometer();

function updateSpeedometer() {
  const kmh = Math.round(plane.speed * KMH);
  if (kmh === shownSpeed) return; // nothing changed, no need to touch the page
  shownSpeed = kmh;
  const angle = -135 + 270 * Math.min(kmh / SPEEDOMETER_MAX, 1);
  speedNeedle.setAttribute('transform', `rotate(${angle} 100 100)`);
  speedText.textContent = kmh;
}

function updateWorld(dt) {
  // Clouds drift slowly round the globe.
  clouds.rotateOnAxis(NORTH, 0.006 * dt);

  // The sun always stays high in the sky above the player, so it is always a bright day.
  sunTarget.copy(NORTH).addScaledVector(plane.up, -NORTH.dot(plane.up));
  if (sunTarget.lengthSq() < 0.0001) sunTarget.set(1, 0, 0);
  sunTarget.normalize().multiplyScalar(0.6).addScaledVector(plane.up, 0.8).normalize();
  sunDir.lerp(sunTarget, 1 - Math.exp(-2 * dt)).normalize();
  sun.position.copy(plane.pos).addScaledVector(sunDir, 200);
  sun.target.position.copy(plane.pos);
  skyLight.position.copy(plane.up);

  // The sky ball follows the camera and knows which way is up.
  sky.position.copy(camera.position);
  sky.material.uniforms.up.value.copy(cameraUp);
  sky.material.uniforms.sunDir.value.copy(sunDir);

  // Put the shadow on the ground right under the plane.
  let ground = groundHeight(plane.up);
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const around = new THREE.Vector3().copy(plane.up)
      .addScaledVector(right, Math.cos(angle) * 0.012)
      .addScaledVector(plane.heading, Math.sin(angle) * 0.012)
      .normalize();
    ground = Math.max(ground, groundHeight(around));
  }
  shadow.position.copy(plane.up).multiplyScalar(GLOBE_RADIUS + ground + 0.7);
  shadow.quaternion.setFromUnitVectors(FORWARD, plane.up);
  shadow.visible = plane.mesh.visible; // no shadow once the plane has crashed
}

// ============================================================
//  MUSIC
//  An original playful war-march, played by the browser's built-in synthesiser,
//  so there is no music file to download. It plays all the time.
//  Browsers only allow sound after you press a key or click, so the music starts
//  the first time you do that. Press M to switch it off or on.
// ============================================================
const NOTE_NUMBERS = { C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, Bb: 10, B: 11 };

// Turns a note name like 'A4' into how many times per second it vibrates (A4 = 440).
function noteFrequency(name) {
  const [, letter, octave] = /^([A-G][b#]?)(\d)$/.exec(name);
  return 440 * 2 ** ((NOTE_NUMBERS[letter] - 9) / 12 + (Number(octave) - 4));
}

// ---- The war-march ----
// A brisk, playful four-bar tune: D minor, B flat, F, then C.
// Each bar is [bass root, bass fifth, brass chord, melody].
// A melody note is [note name, how many beats it lasts].
const BEAT = 60 / 144;
const BEATS_PER_BAR = 4;
const WAR_SONG = [
  ['D2', 'A2', ['D3', 'F3', 'A3'],   [['A4', 0.5], ['D5', 0.5], ['F5', 1], ['E5', 0.5], ['D5', 0.5], ['A4', 1]]],
  ['Bb1', 'F2', ['Bb2', 'D3', 'F3'], [['F4', 0.5], ['Bb4', 0.5], ['D5', 1], ['C5', 0.5], ['Bb4', 0.5], ['F4', 1]]],
  ['F2', 'C3', ['F3', 'A3', 'C4'],   [['A4', 0.5], ['C5', 0.5], ['F5', 1], ['G5', 0.5], ['E5', 0.5], ['C5', 1]]],
  ['C2', 'G2', ['C3', 'E3', 'G3'],   [['G4', 0.5], ['C5', 0.5], ['E5', 1], ['D5', 0.5], ['C5', 0.5], ['G4', 0.5], ['A4', 0.5]]],
];

let audio = null;       // the browser's sound engine (made on the first key press)
let musicOutput = null; // every instrument is plugged into this
let noiseBuffer = null; // one second of hiss, used for snares and hi-hats
let musicOn = true;
let nextBarTime = 0;    // when the next bar of the tune should start
let nextBar = 0;        // which bar comes next
const musicLabel = document.getElementById('music');

function startMusic() {
  if (audio) return; // already started
  const SoundEngine = window.AudioContext || window.webkitAudioContext;
  if (!SoundEngine) return; // this browser cannot play sound
  audio = new SoundEngine();

  // A volume knob for the whole tune, and a filter that makes it soft.
  const master = audio.createGain();
  master.gain.value = 0.6;
  const soften = audio.createBiquadFilter();
  soften.type = 'lowpass';
  soften.frequency.value = 3200;
  musicOutput = audio.createGain();
  musicOutput.connect(soften).connect(master).connect(audio.destination);

  // A little echo makes it sound like it is played in a room.
  const echo = audio.createConvolver();
  const echoLength = Math.floor(audio.sampleRate * 1.8);
  const echoShape = audio.createBuffer(2, echoLength, audio.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = echoShape.getChannelData(channel);
    for (let i = 0; i < echoLength; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / echoLength) ** 3;
    }
  }
  echo.buffer = echoShape;
  const echoVolume = audio.createGain();
  echoVolume.gain.value = 0.25;
  musicOutput.connect(echo).connect(echoVolume).connect(master);

  // Short bursts of this noise become snare drums and hi-hats.
  noiseBuffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const hiss = noiseBuffer.getChannelData(0);
  for (let i = 0; i < hiss.length; i++) hiss[i] = Math.random() * 2 - 1;

  nextBarTime = audio.currentTime + 0.1;
  setInterval(scheduleMusic, 100);
}

// Plays one note: it fades in quickly, holds, then fades out.
function playNote(frequency, startTime, duration, wave, volume) {
  const oscillator = audio.createOscillator();
  const loudness = audio.createGain();
  oscillator.type = wave;
  oscillator.frequency.value = frequency;
  loudness.gain.setValueAtTime(0, startTime);
  loudness.gain.linearRampToValueAtTime(volume, startTime + 0.02);
  loudness.gain.setValueAtTime(volume, startTime + Math.max(duration - 0.08, 0.03));
  loudness.gain.linearRampToValueAtTime(0, startTime + duration);
  oscillator.connect(loudness).connect(musicOutput);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
}

// Marching percussion: kick and tom are pitched drums; snare and hi-hat use hiss.
function playDrum(kind, time) {
  if (kind === 'kick' || kind === 'tom') {
    const oscillator = audio.createOscillator();
    const loudness = audio.createGain();
    const isKick = kind === 'kick';
    oscillator.type = isKick ? 'sine' : 'triangle';
    oscillator.frequency.setValueAtTime(isKick ? 150 : 125, time);
    oscillator.frequency.exponentialRampToValueAtTime(isKick ? 45 : 72, time + 0.1);
    loudness.gain.setValueAtTime(isKick ? 0.32 : 0.2, time);
    loudness.gain.exponentialRampToValueAtTime(0.001, time + (isKick ? 0.2 : 0.15));
    oscillator.connect(loudness).connect(musicOutput);
    oscillator.start(time);
    oscillator.stop(time + 0.22);
    return;
  }

  const burst = audio.createBufferSource();
  burst.buffer = noiseBuffer;
  const filter = audio.createBiquadFilter();
  filter.type = kind === 'snare' ? 'bandpass' : 'highpass';
  filter.frequency.value = kind === 'snare' ? 1800 : 7000;
  const loudness = audio.createGain();
  const length = kind === 'snare' ? 0.13 : 0.035;
  loudness.gain.setValueAtTime(kind === 'snare' ? 0.14 : 0.03, time);
  loudness.gain.exponentialRampToValueAtTime(0.001, time + length);
  burst.connect(filter).connect(loudness).connect(musicOutput);
  burst.start(time, Math.random() * 0.5);
  burst.stop(time + length + 0.02);
}

// One bar of driving bass, brass-like chord stabs, a bright melody and drums.
function playWarBar([root, fifth, chord, melody], time, bar) {
  const halfBeat = BEAT / 2;

  for (let i = 0; i < 8; i++) {
    const name = i === 3 || i === 7 ? fifth : root;
    playNote(noteFrequency(name), time + i * halfBeat, halfBeat * 0.65, 'sawtooth', 0.05);
  }

  // Syncopated brass stabs give the march its playful battle feel.
  for (const beat of [0, 1.5, 2, 3]) {
    for (const name of chord) {
      playNote(noteFrequency(name), time + beat * BEAT, BEAT * 0.3, 'sawtooth', 0.038);
    }
  }

  let noteTime = time;
  for (const [name, beats] of melody) {
    playNote(noteFrequency(name), noteTime, beats * BEAT * 0.88, 'square', 0.038);
    noteTime += beats * BEAT;
  }

  playDrum('kick', time);
  playDrum('snare', time + BEAT);
  playDrum('kick', time + 2 * BEAT);
  playDrum('snare', time + 3 * BEAT);
  playDrum('tom', time + 3.5 * BEAT);
  for (let i = 0; i < 8; i++) playDrum('hat', time + i * halfBeat);

  // The fourth bar ends with a little marching-drum fill.
  if (bar === WAR_SONG.length - 1) {
    for (const beat of [3, 3.25, 3.5, 3.75]) playDrum('snare', time + beat * BEAT);
  }
}

// Books the next bars of the tune into the sound engine, just before they are needed.
function scheduleMusic() {
  if (!audio || audio.state !== 'running') return;
  if (nextBarTime < audio.currentTime - 0.2) nextBarTime = audio.currentTime + 0.1; // we fell behind: skip ahead

  while (nextBarTime < audio.currentTime + 0.5) {
    try {
      playWarBar(WAR_SONG[nextBar], nextBarTime, nextBar);
    } finally {
      // Move on to the next bar even if a note went wrong, so one bad note cannot jam the music.
      nextBarTime += BEATS_PER_BAR * BEAT;
      nextBar = (nextBar + 1) % WAR_SONG.length;
    }
  }
}

function toggleMusic() {
  musicOn = !musicOn;
  if (audio) musicOutput.gain.setTargetAtTime(musicOn ? 1 : 0, audio.currentTime, 0.05);
  musicLabel.firstChild.textContent = musicOn ? '♪ Music: on' : '♪ Music: off'; // the "(M)" part is a separate element
}
musicLabel.addEventListener('click', toggleMusic); // on a touch screen, tap the label to switch the music

// No music while the tab is in the background.
document.addEventListener('visibilitychange', () => {
  if (!audio) return;
  if (document.hidden) audio.suspend();
  else audio.resume();
});

// ============================================================
//  THE GAME LOOP
// ============================================================
function update(dt) {
  if (achievementsScreen.style.display === 'flex') return; // paused while reading medals
  readInput();

  // Arcade mode: the clock counts down, and the game ends when it reaches zero.
  if (mode === 'arcade' && !inMenu && !gameOver) {
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      endGame("TIME'S UP!");
    }
    showTime();
  }

  plane.prevPos.copy(plane.pos);
  updatePlane(dt);
  if (mode !== 'race') updatePortals(dt);
  updateBullets(dt);
  if (mode === 'race') {
    updateRace(dt);
  } else {
    updateRings(dt);
    updatePowerUps(dt);
    updateEnemies(dt);
    updateBoss(dt);
    updateReturnPortal(dt);
    if (pendingBossTeleport) { // you just became an Ace: off to the boss dimension!
      pendingBossTeleport = false;
      enterBossDimension();
    }
    updateEnemyBullets(dt);
    updateBalloons(dt);
  }
  updateCamera(dt);
  updateCrosshair();
  updateSpeedometer();
  updateWorld(dt);

  if (multiplayer) {
    sendMyState(dt);
    updateRemotePlayers(dt);
  }
  updateFinder(); // points to the nearest player online, or the nearest Turbo box offline

  // The red "you have been hit" glow fades away.
  hurtFlash = Math.max(0, hurtFlash - dt * 2.5);
  hurtOverlay.style.opacity = hurtFlash * 0.6;
}

let lastTime = performance.now();
function animate(now) {
  requestAnimationFrame(animate);
  // How much time passed since the last frame (capped, so a hiccup never causes a big jump).
  const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
  lastTime = now;
  update(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);

// Handy for poking around in the browser console.
window.skyAces = {
  plane, keys, input, touch, pad, scene, camera, renderer, groundHeight, balloons, bullets, rings, enemies, enemyBullets,
  get health() { return health; },
  get inMenu() { return inMenu; },
  get mode() { return mode; },
  get score() { return score; },
  get coins() { return coins; },
  get ownedPlanes() { return [...ownedPlaneIds]; },
  get selectedPlane() { return selectedPlaneId; },
  get upgrades() { return { ...upgradeLevels }; },
  get raceTime() { return raceTime; },
  get raceGate() { return raceGateIndex; },
  get raceBest() { return bestRaceTime; },
  raceGates,
  leaderboard: {
    get arcade() { return [...arcadeLeaderboard]; },
    get race() { return [...raceLeaderboard]; },
    addArcade: (score) => addLeaderboardEntry(arcadeLeaderboard, 'score', score),
    addRace: (time) => addLeaderboardEntry(raceLeaderboard, 'time', time),
    open: openLeaderboard,
    close: hideLeaderboard,
  },
  earnCoins, buyPlane, choosePlane, buyUpgrade, openShop,
  achievements: {
    definitions: ACHIEVEMENTS,
    stats: achievementStats,
    get unlocked() { return [...unlockedAchievements]; },
    addStat: addAchievementStat,
    check: checkAchievements,
  },
  get timeLeft() { return timeLeft; },
  set timeLeft(seconds) { timeLeft = seconds; }, // handy for testing from the browser console
  startMode,
  get multiplayer() { return multiplayer; },
  get socket() { return socket; },
  get serverReachable() { return serverReachable; },
  get myId() { return myId; },
  get myName() { return myName; },
  get myColor() { return myColor; },
  get currentWorld() { return currentWorld; },
  portals,
  remotePlayers,
  voice: {
    get enabled() { return voiceEnabled; },
    get starting() { return voiceStarting; },
    get connections() { return voicePeers.size; },
  },
  send,
  music: {
    noteFrequency,
    get started() { return audio !== null; },
    get state() { return audio ? audio.state : 'not started'; },
    get time() { return audio ? audio.currentTime : 0; },
    get bar() { return nextBar; },
    get on() { return musicOn; },
  },
};
