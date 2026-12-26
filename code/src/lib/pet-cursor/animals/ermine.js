/**
 * @module animals/ermine
 * Snow Ermine / Stoat (`ermine`) procedural SDF rig & biomechanical skeletal animations:
 * - Warm cream-white coat with cool snow-blue-grey rim shading for crisp contrast on light ground
 * - Slender, supple mustelid body, small round pink-lined ears, shiny dark button eyes, tiny pink nose
 * - Iconic plush jet-black tail tip with depth-aware occlusion
 * - True mustelid bounding biomechanics: Hermite stance-swing planted paws, spine wave,
 *   vestibular head stabilization, subtle squash & stretch, overlapping tail/ear follow-through,
 *   lively upright sentinel look-back sit/idle, weasel war-dance purr360, and full 16-clip parity.
 */
import "../core/rig.js";
import "../animations/clips.js";

(function (G) {
  "use strict";
  const Rig = G.CatRig;
  const Clips = G.CatClips;
  if (!Rig || !Clips) return;

  const { sin, cos, sqrt, max, min, abs, PI, hypot, atan2 } = Math;
  const TAU = PI * 2;
  const T = Clips.tools;
  const {
    clamp,
    mix,
    ss,
    bump,
    win,
    clone,
    over,
    frac,
    DEG,
  } = T;

  const CFG = {
    head: 0.78,
    skull: [19.6, 16.6, 20.6],
    cheek: [8.4, 7.6, 8.6],
    cx: 10.2,
    cy: -6.4,
    cz: 7.4,
    earX: 14.2,
    earY: 13.0,
    earR: 5.5,
  };

  // Extra bubble-font letters for "CHIRP"
  const EXTRA_LETTERS = {
    C: [
      7.6,
      [
        [7.2, 1.8],
        [5.4, 0.1],
        [2.6, 0.2],
        [0.6, 2.3],
        [0.1, 5.2],
        [0.7, 8.1],
        [2.8, 10.0],
        [5.6, 10.0],
        [7.4, 8.4],
      ],
    ],
    H: [
      8.2,
      [
        [0.3, -0.2],
        [0.1, 10.2],
      ],
      [
        [8.0, -0.2],
        [8.1, 10.1],
      ],
      [
        [0.2, 5.1],
        [8.0, 4.9],
      ],
    ],
    I: [
      4.2,
      [
        [0.4, 0.2],
        [3.8, 0.2],
      ],
      [
        [2.1, 0.2],
        [2.1, 10.1],
      ],
      [
        [0.4, 10.1],
        [3.8, 10.1],
      ],
    ],
    R: [
      7.0,
      [
        [0.3, 10.3],
        [0.2, 0.1],
      ],
      [
        [-0.2, 0.3],
        [4.4, -0.1],
        [6.4, 2.3],
        [4.2, 5.0],
        [0.4, 5.4],
      ],
      [
        [2.9, 5.3],
        [7.1, 10.2],
      ],
    ],
    P: [
      7.0,
      [
        [0.4, 10.3],
        [0.2, 0.0],
      ],
      [
        [0.1, 0.2],
        [4.4, -0.1],
        [6.6, 1.3],
        [6.8, 3.5],
        [5.1, 5.3],
        [0.4, 5.8],
      ],
    ],
  };

  function tracePoly(ctx, pts) {
    if (!pts.length) return;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
  }

  function capsule2D(ctx, a, ra, b, rb) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = hypot(dx, dy);
    if (d <= abs(ra - rb) + 1e-4) {
      const [p, r] = ra > rb ? [a, ra] : [b, rb];
      ctx.moveTo(p.x + r, p.y);
      ctx.arc(p.x, p.y, r, 0, TAU);
      return;
    }
    const ang = atan2(dy, dx);
    const beta = Math.acos(clamp((ra - rb) / max(d, 0.001), -1, 1));
    ctx.arc(a.x, a.y, ra, ang + beta, ang - beta + TAU);
    ctx.arc(b.x, b.y, rb, ang - beta, ang + beta);
    ctx.closePath();
  }

  // Soft cheek + sleek muzzle lobes
  const CHEEK = { x: CFG.cx, y: CFG.cy, z: CFG.cz, r: CFG.cheek };
  const MUZZLE = { x: 0, y: -4.2, z: 14.5, r: [8.0, 6.2, 7.6] };
  function skullLobes() {
    return [[Object.assign({}, CHEEK), Object.assign({}, CHEEK, { x: -CHEEK.x }), MUZZLE]];
  }

  // Cute small round mustelid ears
  function earCenter(side, earPose) {
    const a = -clamp(earPose.pitch || 0, -0.5, 1.5) * 0.7;
    const b = -0.44 - 0.45 * clamp(earPose.splay || 0, -0.6, 0.9);
    const r = CFG.earR;
    const baseX = CFG.earX - 3.2;
    const baseY = CFG.earY - 3.8;
    const baseZ = -2.2;
    const step = r * 0.9 * cos(a);
    const dz = r * 0.9 * sin(a);
    return {
      x: side * (baseX - step * sin(b)),
      y: baseY + step * cos(b),
      z: baseZ + dz,
      a,
      b: side * b,
      r,
    };
  }

  function buildEars(side, earPose) {
    const ec = earCenter(side, earPose);
    const out = [];
    for (let i = 0; i < 3; i++) {
      const k = 1 - i * 0.2;
      out.push({
        x: ec.x * k + side * (CFG.earX - 5.2) * (1 - k),
        y: ec.y * k + (CFG.earY - 5.8) * (1 - k),
        z: ec.z * k - 2.2 * (1 - k),
        hw: ec.r * (0.98 - i * 0.05),
        hh: ec.r * (0.96 - i * 0.04),
        th: ec.r * 0.68,
        a: ec.a,
        b: ec.b,
      });
    }
    return out;
  }

  // Gentle, consistent proportion adapter (preserves IK knee/elbow bend cleanly without distorting custom poses)
  function transformPose(pose, rig) {
    for (const ch in EXTRA_LETTERS) {
      if (!rig.LETTERS[ch]) rig.LETTERS[ch] = EXTRA_LETTERS[ch];
    }
    const p = clone(pose);
    const pel = p.pelvis;
    const ch = p.chest;
    const hd = p.head;

    const dx = hd.x - ch.x;
    const dy = hd.y - ch.y;
    const dz = hd.z - ch.z;
    const rise = ch.y - pel.y;
    const upright = ss(9, 24, rise);

    // Keep pelvis & chest height cleanly inside IK leg reach so knees/elbows always bend naturally
    pel.y = 2.0 + 0.80 * pel.y;
    ch.y = pel.y + mix(0.90, 1.04, upright) * rise;
    pel.z = pel.z * 1.12 - 1.6 * (1 - upright);
    ch.z = ch.z * 1.14 + 2.0 * (1 - upright);

    hd.x = ch.x + 0.94 * dx;
    hd.y = ch.y + mix(0.88, 1.02, upright) * dy + 1.8;
    hd.z = ch.z + 0.94 * dz + 2.4 * (1 - upright);

    for (const k of ["legFL", "legFR", "legBL", "legBR"]) {
      const leg = p[k];
      const isF = k[3] === "F";
      leg.x *= 0.84;
      leg.z = leg.z * 1.10 + (isF ? 2.2 : -1.8) * (1 - upright);
    }

    const eo = p.eyes.open;
    p.eyes.open = eo < 0.42 ? 0.1 * eo : mix(0.042, max(eo, 0.72), ss(0.42, 0.5, eo));

    return p;
  }

  // Paint warm cream belly tint, pink inner ears, and iconic jet-black tail tip
  function paintErmine(ctx, sk, pose, rig, { coat }) {
    const { project, smooth, hp, depthAt, TAIL } = rig;
    const headDepth = project(sk.head).depth;

    // 1. Subtle warm ivory-cream belly glow on lower torso
    const pel2 = project(sk.pelvis);
    const ch2 = project(sk.chest);
    const midX = (pel2.x + ch2.x) * 0.5;
    const midY = (pel2.y + ch2.y) * 0.5 + 6;
    const bellyGrad = ctx.createRadialGradient(midX, midY + 4, 2, midX, midY + 2, 26);
    bellyGrad.addColorStop(0, coat.belly || "#F2E7D3");
    bellyGrad.addColorStop(1, "rgba(242, 231, 211, 0)");
    ctx.save();
    ctx.fillStyle = bellyGrad;
    ctx.beginPath();
    ctx.arc(midX, midY + 2, 26, 0, TAU);
    ctx.fill();
    ctx.restore();

    // 2. Soft pastel pink inner ears
    const hz = sk.headAxes.z;
    const faceCam = hz.y * rig.SE + hz.z * rig.CE;
    const earVis = smooth(faceCam, -0.15, 0.35);
    if (earVis > 0.02) {
      ctx.save();
      ctx.fillStyle = coat.earPink || "#F2B6C0";
      ctx.globalAlpha *= earVis * 0.88;
      for (const side of [1, -1]) {
        const earPose = side > 0 ? pose.earL : pose.earR;
        const ec = earCenter(side, earPose);
        const p3 = hp(sk, ec.x, ec.y, ec.z + 1.8);
        const p2 = project(p3);
        if (p2.depth >= headDepth - 16) {
          ctx.beginPath();
          ctx.arc(p2.x, p2.y, ec.r * 0.52, 0, TAU);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // 3. Iconic jet-black tail tip (last ~40% of the plush 12-segment tail, depth-checked)
    const tail = sk.tail;
    if (tail && tail.length >= 4) {
      const n = tail.length;
      const startIdx = Math.floor(n * 0.56);
      const r0 = rig.DIM.tailR0;
      const r1 = rig.DIM.tailR1;
      ctx.save();
      ctx.fillStyle = coat.tailTip || "#181B22";
      for (let i = startIdx; i < n - 1; i++) {
        const tA = i / (n - 1);
        const tB = (i + 1) / (n - 1);
        const a2 = project(tail[i]);
        const b2 = project(tail[i + 1]);
        const radA = mix(r0, r1, tA) * 1.18;
        const radB = mix(r0, r1, tB) * 1.18;

        const mx = (a2.x + b2.x) * 0.5;
        const my = (a2.y + b2.y) * 0.5;
        const mDepth = (a2.depth + b2.depth) * 0.5;
        const bodyD = depthAt(mx, my, 1 << TAIL);
        const vis = smooth(mDepth + 6 - bodyD, -4, 3);
        if (vis <= 0.04) continue;

        ctx.globalAlpha = vis;
        ctx.beginPath();
        capsule2D(ctx, a2, radA, b2, radB);
        ctx.fill();
      }
      const tip2 = project(tail[n - 1]);
      const tipBodyD = depthAt(tip2.x, tip2.y, 1 << TAIL);
      const tipVis = smooth(tip2.depth + 6 - tipBodyD, -4, 3);
      if (tipVis > 0.04) {
        ctx.globalAlpha = tipVis;
        ctx.beginPath();
        ctx.arc(tip2.x, tip2.y, r1 * 1.24, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Paint tiny rose-pink nose + soft rosy blush cheeks
  function drawErmineFace(ctx, sk, pose, rig, { coat }) {
    const decal = rig.decal(sk, 0, -0.16, 0.42);
    const vis = rig.smooth(decal(0, 0).f, 0.05, 0.22);
    if (vis <= 0) return;

    ctx.save();
    ctx.globalAlpha *= vis;

    const cheekL = decal(-7.2, -1.6);
    const cheekR = decal(7.2, -1.6);
    ctx.fillStyle = "rgba(244, 162, 178, 0.34)";
    if (cheekL.ok) {
      ctx.beginPath();
      ctx.ellipse(cheekL.u, cheekL.v, 3.0, 1.9, 0, 0, TAU);
      ctx.fill();
    }
    if (cheekR.ok) {
      ctx.beginPath();
      ctx.ellipse(cheekR.u, cheekR.v, 3.0, 1.9, 0, 0, TAU);
      ctx.fill();
    }

    const nosePts = [];
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      const sy = sin(a);
      const pt = decal(
        cos(a) * 2.55 * (sy < 0 ? 1 + 0.42 * sy : 1),
        0.3 + sy * (sy > 0 ? 1.35 : 2.0),
      );
      if (pt.ok) nosePts.push([pt.u, pt.v]);
    }
    if (nosePts.length > 2) {
      ctx.fillStyle = coat.nose || "#EA8E9D";
      ctx.beginPath();
      tracePoly(ctx, nosePts);
      ctx.fill();
    }
    ctx.restore();
  }

  // Register Snow Ermine on CatRig (with comfortable IK limb lengths so joints always bend softly)
  Rig.addAnimal("ermine", {
    kind: "ermine",
    bubble: 18,
    coats: {
      ermine: {
        label: "Snow ermine",
        fur: "#FAF7F0",
        rim: "#98A7B8",
        belly: "#F2E7D3",
        tailTip: "#181B22",
        earPink: "#F2B6C0",
        nose: "#EA8E9D",
        eye: "#FFFFFF",
        lid: "#23262E",
        pupil: "#14161C",
        spin: [
          [255, 255, 255],
          [140, 156, 174],
        ],
        mouth: "#9B3444",
      },
    },
    dim: {
      skull: CFG.skull,
      thigh: 10.6,
      shin: 10.4,
      upper: 10.0,
      fore: 9.8,
      tailN: 12,
      tailLen: 48,
      tailR0: 4.7,
      tailR1: 4.1,
      eyeAz: 0.46,
      eyeEl: 0.14,
      eyeR: 4.9,
      eyeW: 1.35,
      spinEl: 0.88,
      spinR: 6.2,
      spokeL: 4.6,
      spokeW: 2.9,
    },
    head: CFG.head,
    headPull: 0.96,
    scale: 0.98,
    badge: [25, 55, 0.66],
    body: {
      pelvis: [12.4, 15.2],
      mid: [11.2, 14.4],
      chest: [12.0, 13.8],
      neck: [10.4, 12.2],
      front: [5.6, 4.8],
      back: [
        [7.6, 10.2],
        [6.4, 8.2],
      ],
      paw: 4.2,
      foot: [3.9, 5.8, 4.3],
    },
    earMelt: 2.4,
    word: "CHIRP",
    mouth: !0,
    skull: skullLobes,
    ears: buildEars,
    pose: transformPose,
    paint: paintErmine,
    face: drawErmineFace,
  });

  // ---------------------------------------------------------------------------
  // Biomechanical 16-clip Skeletal Animation Suite for Snow Ermine
  // ---------------------------------------------------------------------------
  const S = T.sin;
  const C = T.cos;
  const own = {};

  function catPose(clipName) {
    const prev = Clips.animal;
    Clips.animal = "cat";
    const res = Clips.clips[clipName].pose(0);
    Clips.animal = prev;
    return res;
  }

  function addEars(p, pitch, splay = 0) {
    p.earL.pitch += pitch;
    p.earR.pitch += pitch;
    p.earL.splay += splay;
    p.earR.splay += splay;
    return p;
  }

  // Smooth Hermite stance-swing paw trajectory (zero foot skating, seamless u=0/1 wrap!)
  // phase in [0, 1): [0, duty) = planted stance sliding backward linearly; [duty, 1) = smooth swing arc forward
  function pawCycle(phase, duty, stride, liftH) {
    const u = frac(phase);
    const half = (stride * duty) * 0.5;
    if (u < duty) {
      return { z: half - stride * u, y: 0, curl: 0, grounded: true };
    }
    const sw = 1 - duty;
    const q = (u - duty) / sw;
    const v = -stride * sw;
    const q2 = q * q;
    const q3 = q2 * q;
    const z =
      (2 * q3 - 3 * q2 + 1) * -half +
      (q3 - 2 * q2 + q) * v +
      (3 * q2 - 2 * q3) * half +
      (q3 - q2) * v;
    const y = liftH * Math.pow(sin(PI * Math.pow(q, 0.88)), 1.25);
    const curl = Math.pow(sin(PI * Math.pow(q, 0.74)), 1.8);
    return { z, y, curl, grounded: false };
  }

  // Biomechanical mustelid bounding hop:
  // - Seamless periodic C2 continuity across u=0..1 (no abrupt freezes or snaps)
  // - True phase-lagged spine wave (chest leads takeoff/landing, pelvis & hind legs drive & tuck behind)
  // - Vestibular head stabilization (head lags ~0.07 behind chest and stays softly level)
  // - Subtle elastic squash & stretch on takeoff and landing absorption
  // - Planted Hermite paw cycles with slight left/right organic stagger (~0.045 phase)
  // - Flowing 12-segment black-tipped tail with traveling wave & landing flick
  function makeBoundPose(base, t, opts) {
    const p = clone(base);
    const {
      airH = 26,
      stretchZ = 9.5,
      archH = 5.5,
      stride = 34,
      tailLift = 0.34,
      fast = false,
    } = opts;

    const u = frac(t);

    // 1. Smooth ballistic airborne arc: takeoff at u=0.22, apex at u=0.47, front-paw touchdown at u=0.72
    const airT = clamp((u - 0.22) / 0.50, 0, 1);
    const air = airT > 0 && airT < 1 ? sin(PI * airT) : 0;
    const airCurve = Math.pow(air, 1.08);

    // 2. Elastic takeoff push & landing absorption (overlapping squash & stretch)
    const crouchAntic = bump(u, 0.14, 0.12);   // coiled low right before spring
    const takeoffPush = bump(u, 0.24, 0.09);   // explosive upward stretch
    const landAbsorb = bump(u, 0.77, 0.11);    // soft chest dip absorbing landing

    // 3. Root vertical trajectory & subtle organic squash/stretch
    p.root.y = max(0, airH * airCurve);
    p.root.squash = 1 + 0.075 * takeoffPush - 0.085 * landAbsorb - 0.045 * crouchAntic;

    // 4. Phase-lagged spine wave (continuous periodic cosines -> silky fluid S/C-curve!)
    // Chest rises first at takeoff (peak ~0.34), dips at landing (~0.76)
    const chestWave = cos(TAU * (u - 0.34));
    // Pelvis lags ~0.22 behind chest: drives low at takeoff, lifts high & tucks forward at landing (~0.84)
    const pelWave = cos(TAU * (u - 0.84));
    // Accordion stretch: elongated mid-air (~0.46), gathered/arched during stance (~0.96)
    const spineExt = cos(TAU * (u - 0.46));

    // Keep pelvis & chest heights well within IK leg reach (14..24) so legs never hyper-extend stiffly!
    const pelY = 17.5 + archH * (0.5 + 0.5 * pelWave) - 2.4 * crouchAntic - 1.8 * takeoffPush;
    const chY = 17.8 + (fast ? 5.6 : 4.6) * chestWave - 2.6 * landAbsorb - 1.6 * crouchAntic;

    // Subtle organic lateral body sway / roll from left-right paw stagger
    const rollSway = 0.055 * sin(TAU * (u - 0.28));

    Object.assign(p.pelvis, {
      x: 0.6 * sin(TAU * (u - 0.1)),
      y: pelY,
      z: -14.0 - stretchZ * 0.52 * spineExt,
      roll: rollSway,
    });
    Object.assign(p.chest, {
      x: -0.6 * sin(TAU * (u - 0.1)),
      y: chY,
      z: 14.0 + stretchZ * 0.58 * spineExt,
      roll: -rollSway * 0.8,
    });

    // 5. Vestibular head stabilization (lags ~0.07 behind chest, stays comfortably level & alert!)
    const headWave = cos(TAU * (u - 0.41));
    const headBob = 3.6 * headWave - 2.2 * bump(u, 0.81, 0.10); // slight delayed dip after landing
    Object.assign(p.head, {
      x: 0,
      y: 38.5 + headBob,
      z: 27.0 + stretchZ * 0.48 * spineExt,
      yaw: 2.2 * DEG * sin(TAU * u),
      roll: -rollSway * 0.5,
      // Slight upward look before jump, gentle forward focus mid-air, soft nod on landing
      pitch: (-7.5 * sin(TAU * (u - 0.22)) + 3.5 * landAbsorb) * DEG,
    });

    // 6. Planted Hermite paw cycles with slight organic left/right stagger
    // Front paws: land at u~0.70, stance through 0.70..1.05 (duty 0.36), reach forward in air
    // Hind paws: plant at u~0.88, push explosively through 0.88..1.24 (duty 0.36), trail in air
    const legSpecs = [
      ["legFL", 0.68, 0.36, 1, 15.5, 6.4, true],
      ["legFR", 0.73, 0.36, -1, 15.5, 6.4, true],
      ["legBL", 0.88, 0.36, 1, -14.5, 7.0, false],
      ["legBR", 0.92, 0.36, -1, -14.5, 7.0, false],
    ];

    for (const [name, startPhase, duty, side, zBase, xBase, isFront] of legSpecs) {
      const cyc = pawCycle(u - startPhase, duty, stride, isFront ? 8.5 : 9.5);
      // During takeoff/landing transition while root.y is low, reach paw down gently toward ground
      let pawY = cyc.y;
      if (cyc.grounded && p.root.y > 0) {
        pawY = max(-6, -p.root.y * 0.65);
      } else if (!cyc.grounded && airCurve > 0.15) {
        // Tuck paws softly under body mid-flight instead of dangling straight down
        pawY = max(pawY, (isFront ? 5.5 : 6.5) * airCurve);
      }
      Object.assign(p[name], {
        x: side * xBase,
        y: pawY,
        z: zBase + cyc.z,
        curl: cyc.curl * (isFront ? 0.68 : 0.52) + (isFront ? 0.25 : 0.18) * airCurve,
      });
    }

    // 7. Flowing 12-segment black-tipped tail (lags ~0.16 behind pelvis for silky whip follow-through)
    const tailLag = cos(TAU * (u - 0.62));
    const tailAir = sin(PI * clamp((u - 0.28) / 0.54, 0, 1));
    p.tail.lift = tailLift + 0.34 * tailLag - 0.24 * tailAir;
    p.tail.curlUp = 0.26 * tailLag - 0.16 * tailAir;
    p.tail.wave = 0.28 + 0.32 * tailAir;
    p.tail.phase = TAU * (u - 0.12);
    p.tail.side = 0.11 * sin(TAU * (u - 0.18));

    // 8. Overlapping round-ear bounce (lags slightly after apex & landing)
    const earLag = 0.24 * sin(TAU * (u - 0.38)) - 0.18 * bump(u, 0.80, 0.11);
    p.earL.pitch = (fast ? 0.32 : 0.14) + earLag;
    p.earR.pitch = (fast ? 0.32 : 0.14) + earLag * 0.92;
    p.earL.splay = -0.04 + 0.08 * airCurve;
    p.earR.splay = -0.04 + 0.08 * airCurve;

    // 9. Ground shadow shrinks & softens cleanly with airborne height
    p.shadow.scale = 1 - (fast ? 0.48 : 0.38) * airCurve;
    p.shadow.alpha = 1 - (fast ? 0.54 : 0.42) * airCurve;

    return p;
  }

  // WALK: Lively, silky mustelid snow-bounds
  own.walk = (t, _dt, baseFn) =>
    makeBoundPose(baseFn(t), t, {
      airH: 27.5,
      stretchZ: 10.0,
      archH: 5.8,
      stride: 34,
      tailLift: 0.36,
      fast: false,
    });

  // RUN: Soaring, fluid high-energy snow leaps
  own.run = (t, _dt, baseFn) =>
    makeBoundPose(baseFn(t), t, {
      airH: 42.0,
      stretchZ: 13.5,
      archH: 6.8,
      stride: 42,
      tailLift: 0.26,
      fast: true,
    });

  // CRAWL: Soft, curious low mini-hops
  own.crawl = (t, _dt, baseFn) =>
    makeBoundPose(baseFn(t), t, {
      airH: 13.5,
      stretchZ: 6.0,
      archH: 4.2,
      stride: 22,
      tailLift: 0.22,
      fast: false,
    });

  // IDLE: Supple breathing, organic weight sway & periodic curious upright periscope peek
  own.idle = (t, _dt, baseFn) => {
    const p = clone(baseFn(t));
    const peek = win(t, 0.50, 0.86, 0.11);
    const peekEase = peek * peek * (3 - 2 * peek);
    const breath = 0.5 - 0.5 * C(t * 2);
    const sway = S(t);

    p.pelvis.x = 0.8 * sway;
    p.pelvis.y = 18.5 + 1.0 * breath - 2.2 * peekEase;
    p.pelvis.roll = 0.03 * sway;

    p.chest.x = -0.6 * sway;
    p.chest.y = 20.5 + 1.4 * breath + 13.5 * peekEase;
    p.chest.z = 13.0 - 6.5 * peekEase;

    p.head.x = -0.4 * sway;
    p.head.y = 40.5 + 1.5 * breath + 14.5 * peekEase;
    p.head.z = 23.5 - 8.5 * peekEase;
    p.head.yaw += 19 * DEG * sin(TAU * clamp((t - 0.52) / 0.32, 0, 1)) * peekEase;
    p.head.roll += 6 * DEG * sin(TAU * clamp((t - 0.52) / 0.32, 0, 1)) * peekEase;
    p.head.pitch -= 6 * DEG * peekEase;

    p.legFL.y += 14.5 * peekEase;
    p.legFR.y += 14.5 * peekEase;
    p.legFL.z -= 5.5 * peekEase;
    p.legFR.z -= 5.5 * peekEase;
    p.legFL.curl += 0.68 * peekEase;
    p.legFR.curl += 0.68 * peekEase;

    const twitch = bump(t, 0.28, 0.045);
    p.earR.splay += 0.24 * twitch;
    p.earL.pitch -= 0.14 * peekEase;
    p.earR.pitch -= 0.14 * peekEase;
    p.tail.lift = 0.20 + 0.12 * S(t - 0.12);
    p.tail.side = 0.24 * S(t * 1.5);
    p.tail.wave = 0.16;
    p.tail.phase = TAU * t;
    return p;
  };

  // SIT: Expressive upright sentinel look-back pose with breathing, paw sway & tail curl
  own.sit = (t, _dt, baseFn) => {
    const p = clone(baseFn(t));
    const lookBack = win(t, 0.16, 0.54, 0.10);
    const lookOther = win(t, 0.62, 0.90, 0.10);
    const lb = lookBack * lookBack * (3 - 2 * lookBack);
    const lo = lookOther * lookOther * (3 - 2 * lookOther);
    const bob = 0.5 - 0.5 * C(t * 2);
    const sway = S(t);

    Object.assign(p.pelvis, { x: 0.6 * sway, y: 15.5, z: -10.5, roll: 0.03 * sway });
    Object.assign(p.chest, {
      x: 0.8 * (lb - lo * 0.7),
      y: 35.5 + 1.5 * bob,
      z: 2.8,
      roll: 0.05 * (lb - lo),
    });
    Object.assign(p.head, {
      x: 1.2 * (lb - lo * 0.7),
      y: 55.5 + 1.7 * bob,
      z: 10.2,
      yaw: 25 * DEG * lb - 17 * DEG * lo,
      pitch: -4 * DEG + 5.5 * DEG * lb,
      roll: 7.5 * DEG * lb - 6 * DEG * lo,
    });

    Object.assign(p.legFL, { x: 5.8, y: 19.0 + 1.4 * bob + 0.8 * lb, z: 10.5, curl: 0.74 });
    Object.assign(p.legFR, { x: -5.8, y: 19.0 + 1.4 * bob + 0.8 * lo, z: 10.5, curl: 0.74 });
    Object.assign(p.legBL, { x: 8.5, y: 0, z: -4.5, curl: 0 });
    Object.assign(p.legBR, { x: -8.5, y: 0, z: -4.5, curl: 0 });

    p.earL.pitch = -0.08 + 0.18 * lo;
    p.earR.pitch = -0.08 + 0.18 * lb;
    p.earL.splay = 0.14 * lb;
    p.earR.splay = 0.14 * lo;

    p.tail.lift = -0.18 + 0.06 * bob;
    p.tail.side = 0.38 + 0.20 * S(t - 0.1);
    p.tail.curlSide = 0.48;
    p.tail.wave = 0.16;
    p.tail.phase = TAU * t;
    return p;
  };

  // LOADING: Upright cute head-bob + alternating round ear wiggle
  own.loading = (t, _dt, baseFn) => {
    const p = own.sit(t, _dt, baseFn);
    p.head.yaw = 14 * DEG * S(t * 2);
    p.head.roll = 9 * DEG * C(t * 2);
    p.earL.splay = 0.25 * (0.5 + 0.5 * S(t * 4));
    p.earR.splay = 0.25 * (0.5 - 0.5 * S(t * 4));
    p.tail.side = 0.45 * S(t * 2);
    return p;
  };

  // SLEEP: Cozy curled snowy donut with plush black-tipped tail tucked around nose
  function sleepPose(p) {
    Object.assign(p.pelvis, { x: 1.5, y: 15.0, z: -10 });
    Object.assign(p.chest, { x: -0.5, y: 12.2, z: 8 });
    Object.assign(p.head, {
      x: 2.5,
      y: 21.0,
      z: 18,
      yaw: 22 * DEG,
      pitch: 10 * DEG,
      roll: 8 * DEG,
    });
    Object.assign(p.legFL, { x: 6.5, y: 0, z: 14, curl: 0.45 });
    Object.assign(p.legFR, { x: -5.5, y: 0, z: 15, curl: 0.45 });
    Object.assign(p.legBL, { x: 9.5, y: 0, z: -2, curl: 0 });
    Object.assign(p.legBR, { x: -9.5, y: 0, z: -2, curl: 0 });
    Object.assign(p.earL, { pitch: 0.55, splay: 0.18 });
    Object.assign(p.earR, { pitch: 0.55, splay: 0.18 });
    Object.assign(p.tail, {
      lift: -0.25,
      side: 0.72,
      curlSide: 0.85,
      curlUp: 0,
      wave: 0.04,
      phase: 0,
    });
    return p;
  }

  own.sleep = (t, _dt, baseFn) => {
    const p = sleepPose(clone(baseFn(t)));
    const breath = 0.5 - 0.5 * C(t);
    p.pelvis.y += 1.6 * breath;
    p.chest.y += 1.8 * breath;
    p.head.y += 1.2 * (0.5 - 0.5 * C(t - 0.08));
    return p;
  };

  const sleepDelta = (() => {
    const a = own.sleep(0, 0, () => catPose("sleep"));
    const b = catPose("sleep");
    const d = {};
    for (const k in a) {
      d[k] = {};
      for (const f in a[k]) d[k][f] = a[k][f] - b[k][f];
    }
    return d;
  })();

  function applyDelta(p, d, w) {
    if (!w) return p;
    for (const k in d) {
      if (!p[k]) continue;
      for (const f in d[k]) p[k][f] += d[k][f] * w;
    }
    return p;
  }

  own.lieDown = (t, _dt, baseFn) => {
    const p = applyDelta(clone(baseFn(t)), sleepDelta, ss(0.45, 0.88, t));
    p.tail.side = mix(p.tail.side, 0.72, ss(0.45, 0.88, t));
    return p;
  };

  own.wake = (t, _dt, baseFn) => {
    const p = applyDelta(clone(baseFn(t)), sleepDelta, 1 - ss(0.05, 0.35, t));
    const pop = bump(t, 0.58, 0.16);
    p.chest.y += 6 * pop;
    p.head.y += 7 * pop;
    addEars(p, -0.2 * pop, 0.15 * pop);
    return p;
  };

  // PAW TAPS (Typing companion!): Upright nimble paw taps with natural body follow-through
  function makePawTap(side) {
    return (t, _dt, baseFn) => {
      const p = own.sit(t, _dt, baseFn);
      const tap = bump(t, 0.34, 0.16);
      const reach = bump(t, 0.34, 0.24);
      const isL = side === "left" || side === "both";
      const isR = side === "right" || side === "both";

      p.head.yaw = (side === "left" ? 8 : side === "right" ? -8 : 0) * DEG * reach;
      p.head.pitch = 8 * DEG * tap;
      p.chest.y -= 2.5 * tap;
      p.head.y -= 2.0 * tap;
      p.root.squash = 1 - 0.04 * tap;

      if (isL) {
        p.legFL.y = 19.0 - 11 * tap + 5 * (reach - tap);
        p.legFL.z = 10.5 + 12 * reach;
        p.legFL.curl = 0.25;
      }
      if (isR) {
        p.legFR.y = 19.0 - 11 * tap + 5 * (reach - tap);
        p.legFR.z = 10.5 + 12 * reach;
        p.legFR.curl = 0.25;
      }
      addEars(p, -0.18 * tap, 0.18 * reach);
      p.tail.wave = 0.32 * reach;
      p.tail.phase = TAU * 2 * t;
      return p;
    };
  }
  own.pawLeft = makePawTap("left");
  own.pawRight = makePawTap("right");
  own.pawBoth = makePawTap("both");

  // PURR360: Famous "Weasel War Dance" — joyful twin hops with 360° mid-air twist & elastic bounce
  own.purr360 = (t, _dt, baseFn) => {
    const base = baseFn(t);
    const p = clone(catPose("idle"));
    let air = 0;
    let yaw = 0;
    let twist = 0;

    for (const start of [0.1, 0.46]) {
      const u = clamp((t - start) / 0.26, 0, 1);
      if (u > 0 && u < 1) {
        const arc = 4 * u * (1 - u);
        air += arc;
        twist += (start < 0.3 ? 1 : -1) * sin(TAU * u) * sin(PI * u);
      }
      yaw += PI * ss(0, 1, u);
    }

    p.root.yaw = yaw;
    p.root.y = 28 * air;
    p.root.roll = 0.24 * twist;
    p.root.squash = 1 + 0.07 * air;
    p.pelvis.y = 19 + 4 * air;
    p.pelvis.z = -15 - 5 * air;
    p.pelvis.roll = 0.42 * twist;
    p.chest.y = 23 + 5 * air;
    p.chest.z = 15 + 5 * air;
    p.chest.roll = -0.32 * twist;
    p.head.y = 44 + 6 * air;
    p.head.z = 26 + 4 * air;
    p.head.roll = 0.3 * twist;
    p.head.pitch = -10 * DEG * air;

    for (const k of ["legFL", "legFR", "legBL", "legBR"]) {
      p[k].y = 8 * air;
      p[k].curl = 0.55 * air;
    }

    p.tail.lift = 0.55 + 0.3 * air;
    p.tail.wave = 0.85;
    p.tail.phase = TAU * 6 * t;
    p.shadow.scale = 1 - 0.36 * air;
    p.shadow.alpha = 1 - 0.46 * air;
    p.eyes.happy = base.eyes.happy;
    Object.assign(p.fx, base.fx);
    return p;
  };

  // MEOW / CHIRP: Perky upright pop-up chirp with elastic bounce & tail flick
  own.meow = (t, _dt, baseFn) => {
    const p = own.sit(t, _dt, baseFn);
    const env = Clips.meowAt(t);
    const pop = bump(t, 0.28, 0.16);
    p.root.y = 6.5 * pop;
    p.root.squash = 1 + 0.06 * pop;
    p.chest.y += 4.5 * env;
    p.head.y += 5.5 * env;
    p.head.pitch -= 12 * DEG * env;
    p.mouth.open = max(p.mouth.open, 0.85 * env);
    p.eyes.open = max(p.eyes.open, 1.08 * env);
    p.fx.meow = max(p.fx.meow, env);
    p.fx.loud = 1;
    p.fx.boil = Math.floor(t * 8) % 3;
    addEars(p, -0.25 * env, 0.2 * env);
    p.tail.lift = 0.35 * env;
    p.tail.wave = 0.45 * env;
    p.tail.phase = TAU * 4 * t;
    return p;
  };

  // STRETCH: Extra-long slinky mustelid noodle stretch!
  own.stretch = (t, _dt, baseFn) => {
    const p = clone(baseFn(t));
    const ext = win(t, 0.14, 0.78, 0.12);
    const e = ext * ext * (3 - 2 * ext);
    p.pelvis.z -= 7 * e;
    p.chest.z += 8 * e;
    p.chest.y -= 5 * e;
    p.head.z += 9 * e;
    p.head.y -= 3 * e;
    p.legFL.z += 10 * e;
    p.legFR.z += 10 * e;
    p.tail.lift = 0.45 * e;
    p.tail.wave = 0.25;
    p.tail.phase = TAU * 2 * t;
    return p;
  };

  // ROLL: Playful snowy barrel roll
  const ROLL_BASE = over(catPose("roll"), {
    root: { pivotY: 19, pitch: 0, y: 0 },
    pelvis: { y: 20, z: -6 },
    chest: { y: 22, z: 5 },
    head: { y: 24, z: 9, pitch: 20 * DEG },
    earL: { pitch: 0.7, splay: 0.1 },
    earR: { pitch: 0.7, splay: 0.1 },
    tail: { lift: 0.2, wave: 0.4, phase: 0 },
    legFL: { x: 6, y: 8, z: 11 },
    legFR: { x: -6, y: 8, z: 11 },
    legBL: { x: 7, y: 7, z: -2 },
    legBR: { x: -7, y: 7, z: -2 },
  });
  own.roll = (t) => {
    const p = clone(ROLL_BASE);
    p.root.pitch = TAU * t;
    return p;
  };

  // SPINFALL: Quick agile tumble
  own.spinFall = (t, _dt, baseFn) => {
    const p = clone(baseFn(t));
    p.root.pivotY = 18 * ss(0, 0.05, t) * (1 - ss(0.95, 1, t));
    p.tail.wave = 0.45;
    p.tail.phase = TAU * 3 * t;
    return p;
  };

  Clips.own.ermine = own;
})(typeof globalThis < "u" ? globalThis : window);
