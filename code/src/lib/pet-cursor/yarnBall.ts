/**
 * 3D Rolling Yarn Ball physics & renderer ported from Pet-Cursor.
 * Supports 3x3 rolling sphere meridian lines, Verlet-like trailing string,
 * gravity + wall bounces, pet body collisions, paw-swat impulses, and dirty-rect bounds.
 */

export interface YarnTailPoint {
  x: number;
  z: number;
}

export interface YarnBallState {
  x: number;
  z: number;
  y: number;
  vx: number;
  vz: number;
  vy: number;
  r: number;
  tail: YarnTailPoint[];
  m: number[];
}

export interface YarnBallController {
  b: YarnBallState;
  bounds: (
    left: number,
    width: number,
    top: number,
    bottom: number,
    scale: number,
    reset?: boolean,
  ) => void;
  push: (dvx: number, dvz: number, dvy?: number) => void;
  step: (dt: number, carried: boolean) => void;
  carry: (x: number, z: number, dt: number) => void;
  center: () => { x: number; y: number };
  draw: (ctx: CanvasRenderingContext2D) => void;
  box2: () => [number, number, number, number];
  hitTest: (clientX: number, clientY: number, isTouch?: boolean) => boolean;
}

const TAU = Math.PI * 2;
const clamp = (v: number, lo: number, hi: number) =>
  v < lo ? lo : v > hi ? hi : v;

export function createYarnBall(elevationRad: number): YarnBallController {
  const sinE = Math.sin(elevationRad);
  const cosE = Math.cos(elevationRad);

  const b: YarnBallState = {
    x: 0,
    z: 0,
    y: 0,
    vx: 0,
    vz: 0,
    vy: 0,
    r: 16,
    tail: [],
    m: [0.8, 0.36, 0.48, -0.6, 0.48, 0.64, 0, -0.8, 0.6],
  };

  const box = { x0: 0, x1: 1, z0: 0, z1: 1 };
  let initialized = false;

  // Precompute 3D sphere meridian wrap arcs for rolling yarn texture
  const wraps: [number, number, number][][] = [];
  for (let axis = 0; axis < 3; axis++) {
    for (const side of [1, -1]) {
      for (let band = -2; band <= 2; band++) {
        const nextAxis = (axis + 1) % 3;
        const offset = band * 0.27;
        const rad = Math.sqrt(1 - offset * offset);
        const arc: [number, number, number][] = [];
        for (let step = -9; step <= 9; step++) {
          const ang = (step / 9) * 0.86;
          const pt: [number, number, number] = [0, 0, 0];
          pt[nextAxis] = offset;
          pt[axis] = side * rad * Math.cos(ang);
          pt[3 - axis - nextAxis] = rad * Math.sin(ang);
          if (
            Math.abs(pt[axis]) >=
            Math.max(Math.abs(pt[nextAxis]), Math.abs(pt[3 - axis - nextAxis])) -
              0.03
          ) {
            arc.push(pt);
          }
        }
        if (arc.length > 1) wraps.push(arc);
      }
    }
  }

  function bounds(
    left: number,
    width: number,
    top: number,
    bottom: number,
    scale: number,
    reset = false,
  ) {
    b.r = 16.5 * scale;
    if (reset) {
      initialized = false;
      b.tail = [];
      b.vx = b.vz = b.vy = b.y = 0;
    }
    const pad = b.r + 12;
    box.x0 = left + pad;
    box.x1 = Math.max(box.x0 + 1, left + width - pad - b.r * 0.4);
    box.z0 = (top + pad * 1.2) / sinE;
    box.z1 = Math.max(box.z0 + 1, (bottom - b.r * 0.8) / sinE);

    if (!initialized) {
      initialized = true;
      b.x = left + width * (width < 560 ? 0.82 : 0.84);
      b.z = (top + (bottom - top) * (width < 560 ? 0.82 : 0.78)) / sinE;
      for (let u = 0; u < 15; u++) {
        b.tail.push({
          x: b.x + b.r * 0.2 + u * b.r * 0.2,
          z: b.z + b.r * 0.5 + Math.sin(u * 0.62) * b.r * 0.42,
        });
      }
    }
    b.x = clamp(b.x, box.x0, box.x1);
    b.z = clamp(b.z, box.z0, box.z1);
  }

  function rollMatrix(dx: number, dz: number) {
    const dist = Math.hypot(dx, dz);
    if (dist < 1e-4) return;
    const angle = dist / b.r;
    const ax = dz / dist;
    const az = -dx / dist;
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const k = 1 - c;
    const r = [
      k * ax * ax + c,
      -s * az,
      k * ax * az,
      s * az,
      c,
      -s * ax,
      k * ax * az,
      s * ax,
      k * az * az + c,
    ];
    const m = b.m;
    const out: number[] = [];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        out.push(
          r[row * 3] * m[col] +
            r[row * 3 + 1] * m[3 + col] +
            r[row * 3 + 2] * m[6 + col],
        );
      }
    }
    b.m = out;
  }

  function push(dvx: number, dvz: number, dvy = 0) {
    b.vx += dvx;
    b.vz += dvz;
    b.vy = Math.max(b.vy, dvy);
    const spd = Math.hypot(b.vx, b.vz);
    const maxSpd = 1500;
    if (spd > maxSpd) {
      b.vx *= maxSpd / spd;
      b.vz *= maxSpd / spd;
    }
  }

  function carry(nx: number, nz: number, dt: number) {
    const dx = nx - b.x;
    const dz = nz - b.z;
    const alpha = 1 - Math.exp(-dt / 0.06);
    const invDt = 1 / Math.max(dt, 0.004);
    b.x = nx;
    b.z = nz;
    b.y = b.vy = 0;
    rollMatrix(dx, dz);
    b.vx += (dx * invDt - b.vx) * alpha;
    b.vz += (dz * invDt - b.vz) * alpha;
  }

  function step(dt: number, carried: boolean) {
    const spd = carried ? 0 : Math.hypot(b.vx, b.vz);
    const pull = 1 - Math.exp(-dt / 0.09);

    if (!carried) {
      if (b.x < box.x0) {
        const diff = box.x0 - b.x;
        b.x += Math.abs(diff) < 0.5 ? diff : diff * pull;
        b.vx = 0;
      } else if (b.x > box.x1) {
        const diff = box.x1 - b.x;
        b.x += Math.abs(diff) < 0.5 ? diff : diff * pull;
        b.vx = 0;
      }
      if (b.z < box.z0) {
        const diff = box.z0 - b.z;
        b.z += Math.abs(diff) < 0.5 ? diff : diff * pull;
        b.vz = 0;
      } else if (b.z > box.z1) {
        const diff = box.z1 - b.z;
        b.z += Math.abs(diff) < 0.5 ? diff : diff * pull;
        b.vz = 0;
      }
    }

    if (spd > 0) {
      const nextSpd = Math.max(0, spd * Math.exp(-1.05 * dt) - 46 * dt);
      const ratio = nextSpd / spd;
      b.vx *= ratio;
      b.vz *= ratio;
      const dx = b.vx * dt;
      const dz = b.vz * dt;
      b.x += dx;
      b.z += dz;
      rollMatrix(dx, dz);

      if (b.x < box.x0 && b.vx < 0) {
        b.x = box.x0;
        b.vx = Math.abs(b.vx) * 0.72;
      }
      if (b.x > box.x1 && b.vx > 0) {
        b.x = box.x1;
        b.vx = -Math.abs(b.vx) * 0.72;
      }
      if (b.z < box.z0 && b.vz < 0) {
        b.z = box.z0;
        b.vz = Math.abs(b.vz) * 0.72;
      }
      if (b.z > box.z1 && b.vz > 0) {
        b.z = box.z1;
        b.vz = -Math.abs(b.vz) * 0.72;
      }
    }

    if (b.y > 0 || b.vy > 0) {
      b.vy -= 1500 * dt;
      b.y += b.vy * dt;
      if (b.y <= 0) {
        b.y = 0;
        b.vy = b.vy < -90 ? -b.vy * 0.42 : 0;
      }
    }

    // Update trailing yarn string segments
    let prevX = b.x;
    let prevZ = b.z;
    let segLen = b.r * 0.55;
    for (let u = 0; u < b.tail.length; u++) {
      const seg = b.tail[u];
      const dx = seg.x - prevX;
      const dz = seg.z - prevZ;
      const d = Math.hypot(dx, dz) || 1;
      if (d > segLen) {
        const ux = dx / d;
        const uz = dz / d;
        const wave = Math.min(d - segLen, segLen) * 0.5 * Math.sin(u * 0.75);
        seg.x = prevX + ux * segLen - uz * wave;
        seg.z = prevZ + uz * segLen + ux * wave;
      }
      prevX = seg.x;
      prevZ = seg.z;
      segLen = b.r * 0.24;
    }
  }

  function traceCurve(
    ctx: CanvasRenderingContext2D,
    pts: { x: number; y: number }[],
  ) {
    if (pts.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      ctx.quadraticCurveTo(
        pts[i].x,
        pts[i].y,
        (pts[i].x + pts[i + 1].x) / 2,
        (pts[i].y + pts[i + 1].y) / 2,
      );
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
  }

  const center = () => ({
    x: b.x,
    y: b.z * sinE - (b.y + b.r) * cosE,
  });

  function drawShadow(ctx: CanvasRenderingContext2D) {
    const r = b.r;
    const sx = b.x + r * 0.5 + b.y * 0.34;
    const sy = b.z * sinE + r * 0.1 + b.y * 0.08;
    ctx.fillStyle = "rgba(0,0,0,.032)";
    for (let i = 0; i < 6; i++) {
      const rx = r * (1.22 - i * 0.12);
      ctx.beginPath();
      ctx.ellipse(sx, sy, rx, rx * sinE, 0, 0, TAU);
      ctx.fill();
    }
  }

  function draw(ctx: CanvasRenderingContext2D) {
    const r = b.r;
    const c = center();
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    drawShadow(ctx);

    const pts = [{ x: b.x, y: b.z * sinE - 2 }].concat(
      b.tail.map((seg) => ({ x: seg.x, y: seg.z * sinE - 1.5 })),
    );

    // Crisp sticker halo under string + ball
    traceCurve(ctx, pts);
    ctx.strokeStyle = "#F6F6F3";
    ctx.lineWidth = r * 0.135 + 5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(c.x, c.y, r + 3.4, 0, TAU);
    ctx.fillStyle = "#F6F6F3";
    ctx.fill();

    // Golden trailing string
    traceCurve(ctx, pts);
    ctx.strokeStyle = "#E9B53A";
    ctx.lineWidth = r * 0.135;
    ctx.stroke();

    // Yarn sphere + rotating 3D thread wraps
    ctx.beginPath();
    ctx.arc(c.x, c.y, r, 0, TAU);
    ctx.fillStyle = "#E9B53A";
    ctx.fill();
    ctx.clip();

    ctx.strokeStyle = "#B98717";
    ctx.lineWidth = Math.max(1.3, r * 0.085);
    ctx.beginPath();
    const m = b.m;
    for (const arc of wraps) {
      let drawing = false;
      for (const pt of arc) {
        const px = m[0] * pt[0] + m[1] * pt[1] + m[2] * pt[2];
        const py = m[3] * pt[0] + m[4] * pt[1] + m[5] * pt[2];
        const pz = m[6] * pt[0] + m[7] * pt[1] + m[8] * pt[2];
        if (pz * cosE + py * sinE < 0) {
          drawing = false;
          continue;
        }
        const sx = c.x + px * r;
        const sy = c.y + (pz * sinE - py * cosE) * r;
        if (drawing) ctx.lineTo(sx, sy);
        else ctx.moveTo(sx, sy);
        drawing = true;
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  function box2(): [number, number, number, number] {
    let x0 = b.x - b.r * 1.6;
    let x1 = b.x + b.r * 2.1 + b.y * 0.4;
    let y0 = b.z * sinE - (b.y + b.r * 2.1) * cosE - 8;
    let y1 = b.z * sinE + b.r * 1.4;
    for (const seg of b.tail) {
      x0 = Math.min(x0, seg.x);
      x1 = Math.max(x1, seg.x);
      y0 = Math.min(y0, seg.z * sinE);
      y1 = Math.max(y1, seg.z * sinE);
    }
    return [x0 - 10, y0 - 10, x1 + 10, y1 + 10];
  }

  function hitTest(clientX: number, clientY: number, isTouch = false): boolean {
    const c = center();
    const dist = Math.hypot(clientX - c.x, clientY - c.y);
    const spd = Math.hypot(b.vx, b.vz);
    if (spd > 25 && dist < b.r + 36) return true;
    if (dist < b.r + (isTouch ? 20 : 14)) return true;
    return b.tail.some(
      (seg) => Math.hypot(clientX - seg.x, clientY - seg.z * sinE) < 11,
    );
  }

  return {
    b,
    bounds,
    push,
    step,
    carry,
    center,
    draw,
    box2,
    hitTest,
  };
}
