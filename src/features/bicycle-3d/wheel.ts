import {
  CanvasTexture,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  RingGeometry,
  Shape,
  SRGBColorSpace,
  TorusGeometry,
  type BufferGeometry,
  type Material,
} from 'three';

export type WheelSpec = {
  /** Nama mesh asli yang disembunyikan (dipakai juga untuk mengenali komponen saat hover/klik). */
  meshName: string;
  /** Posisi bidang roda terhadap sumbu x (dari kotak pembatas mesh asli). */
  rimX: number;
  /** Batas panjang hub supaya tetap menempel ke dropout garpu/rangka dan cassette/derailleur. */
  hubMinX: number;
  hubMaxX: number;
};

export const WHEEL_SPECS: Record<'front' | 'rear', WheelSpec> = {
  front: { meshName: 'tripo_part_1', rimX: -0.006, hubMinX: -0.048, hubMaxX: 0.03 },
  rear: { meshName: 'tripo_part_0', rimX: -0.006, hubMinX: -0.052, hubMaxX: 0.047 },
};

function shapeSpoke(): Shape {
  const r0 = 0.055;
  const r1 = 0.64;
  // Lebar dari hub, melebar halus ke rim (gaya velg 3-palar SUPER TEAM).
  const halfAt = (r: number) => {
    const t = Math.min(1, Math.max(0, (r - r0) / (r1 - r0)));
    const s = t * t * (3 - 2 * t);
    return 0.055 + 0.175 * Math.pow(s, 0.72);
  };
  // Sisi kiri dari hub ke rim.
  const left: [number, number][] = [];
  for (let i = 0; i <= 16; i++) {
    const r = r0 + ((r1 - r0) * i) / 16;
    left.push([-halfAt(r), r]);
  }
  // Ujung di rim mengikuti lingkaran dalam rim supaya menyatu.
  const a1 = Math.asin(halfAt(r1) / r1);
  const cap: [number, number][] = [];
  for (let i = 1; i < 12; i++) {
    const theta = -a1 + (2 * a1 * i) / 12;
    cap.push([r1 * Math.sin(theta), r1 * Math.cos(theta)]);
  }
  const right = left
    .slice()
    .reverse()
    .map(([u, r]) => [-u, r] as [number, number]);
  const pts = [...left, ...cap, ...right];
  const shape = new Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
  shape.closePath();
  return shape;
}

/** Tulisan BIKEVERSE merah, dua kali, melengkung di pita muka rim. */
function faceDecalTexture(anisotropy: number): CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = '#e10600';
  ctx.font = 'italic 900 92px "Arial Black", Impact, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const text = 'BIKEVERSE';
  const letters = [...text];
  const gap = 6;
  const widths = letters.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (letters.length - 1);
  // Pita muka rim memetakan radius 0.70..0.90 ke radius kanvas 388..498 px.
  const radius = 443;
  for (let rep = 0; rep < 2; rep++) {
    let cursor = -total / 2;
    const centerAngle = -Math.PI / 2 + rep * Math.PI;
    letters.forEach((ch, i) => {
      const angle = centerAngle + (cursor + widths[i] / 2) / radius;
      ctx.save();
      ctx.translate(size / 2 + radius * Math.sin(angle), size / 2 - radius * Math.cos(angle));
      ctx.rotate(angle);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      cursor += widths[i] + gap;
    });
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  return texture;
}

/** Anyaman karbon twill 2/2 halus, warnanya disamakan dengan frame (`tripo_part_3`). */
function carbonWeaveTexture(): CanvasTexture {
  const size = 256;
  const cell = 4;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cols = size / cell;
  const light = '#3b414b';
  const dark = '#252a32';
  for (let y = 0; y < cols; y++) {
    for (let x = 0; x < cols; x++) {
      ctx.fillStyle = (x + y) % 4 < 2 ? dark : light;
      ctx.fillRect(x * cell, y * cell, cell, cell);
    }
  }
  // Garis serat halus supaya anyaman tidak terlihat polos.
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i < size; i += cell) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + size, size);
    ctx.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(6, 6);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * Velg karbon 3-palar prosedural. Semua ukuran radial memakai radius luar 1 lalu diskalakan
 * ke radius mesh asli (elips y/z mengikuti hasil scan), sedangkan sumbu x tetap dalam satuan dunia
 * supaya lebar rim, hub, dan titik tempel garpu/cassette tidak berubah.
 */
export function createThreeSpokeWheel(
  spec: WheelSpec,
  radiusY: number,
  radiusZ: number,
  anisotropy = 8,
): Group {
  const root = new Group();
  const body = new Group();
  body.scale.set(1, radiusY, radiusZ);
  root.add(body);

  const mesh = (geometry: BufferGeometry, material: Material, label = spec.meshName) => {
    const m = new Mesh(geometry, material);
    m.name = label;
    return m;
  };

  const tireMaterial = new MeshStandardMaterial({
    color: '#141517',
    roughness: 0.88,
    metalness: 0,
    envMapIntensity: 0.55,
  });
  // Satin karbon, warna & finish disamakan dengan frame/fork (PART_TUNING).
  const carbonMaterial = new MeshStandardMaterial({
    map: carbonWeaveTexture(),
    color: '#ffffff',
    roughness: 0.6,
    metalness: 0.4,
    envMapIntensity: 1.8,
  });
  const hubMaterial = new MeshStandardMaterial({
    color: '#16181c',
    roughness: 0.35,
    metalness: 0.8,
    envMapIntensity: 1.8,
  });

  // Ban matte: radius luar 1, radial 0.057; lebar ban (sumbu x) dipipihkan ke ~0.023 satuan dunia.
  const tire = mesh(new TorusGeometry(0.943, 0.057, 20, 128).rotateY(Math.PI / 2).scale(0.2, 1, 1), tireMaterial);
  body.add(tire);

  // Rim karbon deep-section: dinding luar (sidewall), dinding dalam, bibir, dan muka.
  const rimOuter = mesh(new CylinderGeometry(0.9, 0.9, 0.05, 96, 1, true).rotateZ(Math.PI / 2), carbonMaterial);
  const rimInner = mesh(new CylinderGeometry(0.64, 0.64, 0.05, 96, 1, true).rotateZ(Math.PI / 2), carbonMaterial);
  const rimLipOuter = mesh(new TorusGeometry(0.9, 0.008, 10, 128).rotateY(Math.PI / 2), carbonMaterial);
  const rimLipInner = mesh(new TorusGeometry(0.64, 0.005, 8, 96).rotateY(Math.PI / 2), carbonMaterial);
  const faceRight = mesh(new RingGeometry(0.64, 0.902, 96).rotateY(Math.PI / 2), carbonMaterial);
  faceRight.position.x = 0.0252;
  const faceLeft = mesh(new RingGeometry(0.64, 0.902, 96).rotateY(-Math.PI / 2), carbonMaterial);
  faceLeft.position.x = -0.0252;
  body.add(rimOuter, rimInner, rimLipOuter, rimLipInner, faceRight, faceLeft);

  // Tiga palar lebar, diputar tiap 120 derajat mengelilingi sumbu x.
  const spoke = shapeSpoke();
  for (let i = 0; i < 3; i++) {
    const geometry = new ExtrudeGeometry(spoke, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    geometry.translate(0, 0, -0.006);
    geometry.rotateY(Math.PI / 2);
    geometry.rotateX((i * Math.PI * 2) / 3);
    body.add(mesh(geometry, carbonMaterial));
  }

  // Tulisan BIKEVERSE merah di kedua muka rim.
  const decalTexture = faceDecalTexture(anisotropy);
  const decalMaterial = new MeshStandardMaterial({
    map: decalTexture,
    transparent: true,
    alphaTest: 0.2,
    roughness: 0.45,
    metalness: 0,
    color: '#ffffff',
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const decalRight = mesh(new RingGeometry(0.7, 0.9, 160).rotateY(Math.PI / 2), decalMaterial);
  decalRight.position.x = 0.026;
  const decalLeft = mesh(new RingGeometry(0.7, 0.9, 160).rotateY(-Math.PI / 2), decalMaterial);
  decalLeft.position.x = -0.026;
  body.add(decalRight, decalLeft);

  // Hub di luar grup ter-skala supaya penampangnya tetap bulat dan ujungnya menyentuh dropout.
  const hubCenterX = (spec.hubMinX + spec.hubMaxX) / 2 - spec.rimX;
  const hubLength = spec.hubMaxX - spec.hubMinX;
  const hub = mesh(new CylinderGeometry(0.023, 0.023, hubLength, 48).rotateZ(Math.PI / 2), hubMaterial);
  hub.position.x = hubCenterX;
  root.add(hub);
  for (const dir of [-1, 1]) {
    const collar = mesh(new CylinderGeometry(0.029, 0.029, 0.007, 48).rotateZ(Math.PI / 2), hubMaterial);
    collar.position.x = hubCenterX + dir * (hubLength / 2 - 0.0045);
    root.add(collar);
  }

  return root;
}

/**
 * Membaca kotak pembatas mesh roda asli lalu mengembalikan grup velg baru beserta posisinya.
 * Dipakai di `ExplodedScene` tanpa mengubah file GLB.
 */
export function wheelFromBounds(spec: WheelSpec, node: Mesh, anisotropy?: number): { group: Group; centerY: number; centerZ: number } | null {
  node.updateWorldMatrix(true, false);
  const geometry = node.geometry;
  geometry.computeBoundingBox();
  const bbox = geometry.boundingBox;
  if (!bbox) return null;
  // Transformasi node hanya translasi di GLB ini; hitung pusat dan ukuran di ruang model.
  const centerY = (bbox.min.y + bbox.max.y) / 2 + node.position.y;
  const centerZ = (bbox.min.z + bbox.max.z) / 2 + node.position.z;
  const radiusY = (bbox.max.y - bbox.min.y) / 2;
  const radiusZ = (bbox.max.z - bbox.min.z) / 2;
  const group = createThreeSpokeWheel(spec, radiusY, radiusZ, anisotropy);
  group.position.set(spec.rimX, centerY, centerZ);
  return { group, centerY, centerZ };
}
