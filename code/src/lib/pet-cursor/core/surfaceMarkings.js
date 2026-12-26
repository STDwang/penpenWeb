/**
 * @module core/surfaceMarkings
 * Reusable, 3D-surface-aware coat marking & depth-occlusion engine for CatRig.
 *
 * Solves perspective drift, boundary overflow, and Z-order clipping across all
 * 360-degree yaw angles and animation clips by:
 *   1. Projecting markings directly on 3D anatomical ellipsoids/splines
 *      (headAxes local space, chest local frame, 3D limb beziers, 3D tail spline).
 *   2. Performing camera-facing back-face culling and SDF depth-buffer occlusion
 *      (`rig.depthAt`) so closer limbs, skull, body, or tail always occlude
 *      background markings cleanly.
 *   3. Allowing any coat (Siamese, Tuxedo, or future pets) to declare markings
 *      purely as data (`coat.markings`) without ad-hoc 2D ellipses.
 */

const LEG_KEYS = ["legFL", "legFR", "legBL", "legBR"];

function buildEllipsoidContour(center3D, axes, radii, project, steps = 36) {
  const c = project(center3D);
  const s = [project(axes.x), project(axes.y), project(axes.z)];
  const pts = [];
  const tau = Math.PI * 2;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * tau;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    let den = 0;
    const t = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
      const p = (s[k].x * ca + s[k].y * sa) * radii[k];
      t[k] = p;
      den += p * p;
    }
    den = Math.sqrt(den) || 1;
    let x = 0;
    let y = 0;
    for (let k = 0; k < 3; k++) {
      x += (s[k].x * radii[k] * t[k]) / den;
      y += (s[k].y * radii[k] * t[k]) / den;
    }
    pts.push({ x: c.x + x, y: c.y + y });
  }
  return { center: c, pts };
}

function fillContour(ctx, pts, color, alpha = 1) {
  if (!pts.length || alpha <= 0.005) return;
  ctx.save();
  if (alpha < 0.999) ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCapsuleChain(ctx, samples, color, alpha = 1) {
  if (samples.length < 2 || alpha <= 0.005) return;
  ctx.save();
  if (alpha < 0.999) ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = 0; i < samples.length; i++) {
    const p = samples[i];
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(0.5, p.r), 0, Math.PI * 2);
    ctx.fill();
    if (i > 0) {
      const prev = samples[i - 1];
      ctx.lineWidth = Math.max(1, prev.r + p.r);
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function makePartMask(rig, ...parts) {
  let mask = 511;
  for (const p of parts) mask &= ~(1 << p);
  return mask;
}

function buildPartSamples(g, rig, partId) {
  const up = rig.up(g);
  const dim = rig.DIM;
  if (partId === rig.TAIL) {
    return g.tail.map((pt, idx) => {
      const p = rig.project(pt);
      p.r = rig.mix(dim.tailR0, dim.tailR1, Math.pow(idx / dim.tailN, 0.9)) * 1.04;
      return p;
    });
  }
  if (partId === rig.BODY) {
    const pelR = rig.mix(14.8, 19, up);
    const midR = rig.mix(14.4, 19, up);
    const cheR = rig.mix(14.6, 16.4, up);
    return [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const a = (1 - t) * (1 - t);
      const b = 2 * t * (1 - t);
      const c = t * t;
      const p = rig.project(rig.spine(g, t));
      p.r = (a * pelR + b * midR + c * cheR) * 0.98;
      return p;
    });
  }
  if (partId >= 1 && partId <= 4) {
    const leg = g[LEG_KEYS[partId - 1]];
    if (!leg) return [];
    const anchor = rig.lerpV(leg.hip, leg._front ? g.chest : g.pelvis, 0.22);
    const ctrl = rig.V(
      leg.knee.x * 1.7 - (leg.hip.x + leg.paw.x) * 0.35,
      leg.knee.y * 1.7 - (leg.hip.y + leg.paw.y) * 0.35,
      leg.knee.z * 1.7 - (leg.hip.z + leg.paw.z) * 0.35,
    );
    const r0 = leg._front ? 7.4 : rig.mix(8.6, 12, up);
    const r1 = leg._front ? 6.4 : rig.mix(7.2, 9.5, up);
    const pts = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const p = rig.project(rig.bez(anchor, ctrl, leg.paw, t));
      p.r = ((1 - t) * (1 - t) * r0 + 2 * t * (1 - t) * r1 + t * t * 5.2) * 1.04;
      return p;
    });
    const foot = rig.project(leg.foot || leg.toe);
    foot.r = 5.4;
    pts.push(foot);
    return pts;
  }
  return [];
}

function paintSkullOccluder(ctx, g, rig, furColor, scale = 1.0) {
  const hr = rig.DIM.headR || [16, 13.8, 15.2];
  const { pts } = buildEllipsoidContour(
    g.head,
    g.headAxes,
    [hr[0] * scale, hr[1] * scale, hr[2] * scale],
    rig.project,
    36,
  );
  fillContour(ctx, pts, furColor, 1);
}

/**
 * Overpaints any 3D body part in `candidateParts` whose SDF surface depth
 * is strictly closer to the camera than the tested marking sample points.
 */
function occludeCloserParts(ctx, g, rig, samplePts, candidateParts, furColor) {
  if (!samplePts.length || !candidateParts.length) return;
  const allMask = makePartMask(rig, ...candidateParts);
  const hitParts = new Set();
  for (const pt of samplePts) {
    if (rig.depthAt(pt.x, pt.y, allMask) > pt.depth + 0.8) {
      for (const pid of candidateParts) {
        if (hitParts.has(pid)) continue;
        if (rig.depthAt(pt.x, pt.y, makePartMask(rig, pid)) > pt.depth + 0.8) {
          hitParts.add(pid);
        }
      }
    }
  }
  for (const pid of hitParts) {
    if (pid === rig.SKULL) {
      paintSkullOccluder(ctx, g, rig, furColor, 1.02);
    } else {
      drawCapsuleChain(ctx, buildPartSamples(g, rig, pid), furColor, 1);
    }
  }
}

function getBodyAxes(g, rig) {
  return {
    x: rig.dir(g, rig.V(1, 0, 0)),
    y: rig.dir(g, rig.V(0, 1, 0)),
    z: rig.dir(g, rig.V(0, 0, 1)),
  };
}

/**
 * Main declarative 3D surface marking painter.
 * Called inside `e.save(); e.clip(); ... e.restore();` right before eyes & rim.
 */
export function paintSurfaceMarkings(ctx, g, pose, rig, coat) {
  const m = coat && coat.markings;
  if (!m) return;

  const viewDir = rig.V(0, rig.SE, rig.CE);
  const fur = coat.fur;
  const headFwd = rig.dot(g.headAxes.z, viewDir);
  const bodyAxes = getBodyAxes(g, rig);
  const bodyFwd = rig.dot(bodyAxes.z, viewDir);
  const up = rig.up(g);
  const dim = rig.DIM;

  // 1. Tail point (distal tail spline + occlusion by closer body/limbs/skull)
  if (m.tailPoint && g.tail && g.tail.length > 2) {
    const tp = m.tailPoint;
    const tailN = dim.tailN || g.tail.length - 1;
    const startIdx = Math.max(1, Math.floor((tp.from ?? 0.35) * tailN));
    const softIdx = Math.max(1, Math.floor(((tp.from ?? 0.35) - 0.14) * tailN));

    const buildTailSeg = (fromI, toI, rBoost = 1.06) => {
      const arr = [];
      for (let i = fromI; i <= toI; i++) {
        const p = rig.project(g.tail[i]);
        p.r = rig.mix(dim.tailR0, dim.tailR1, Math.pow(i / tailN, 0.9)) * rBoost;
        arr.push(p);
      }
      return arr;
    };

    if (tp.softColor && softIdx < startIdx) {
      drawCapsuleChain(ctx, buildTailSeg(softIdx, startIdx + 1, 1.05), tp.softColor, 0.72);
    }
    const darkSeg = buildTailSeg(startIdx, tailN, 1.08);
    drawCapsuleChain(ctx, darkSeg, tp.color, 1);
    occludeCloserParts(ctx, g, rig, darkSeg, [rig.BODY, 1, 2, 3, 4, rig.SKULL], fur);
  }

  // 2. Chest bib (3D ellipsoid wrapped on chest front surface + limb/skull/tail occlusion)
  if (m.chestBib && bodyFwd > -0.22) {
    const cb = m.chestBib;
    const [ox, oy, oz] = cb.offset || [0, -2.5, 8.2];
    const [rx, ry, rz] = cb.radii || [8.2, 9.4, 6.4];
    const center3D = rig.add(
      rig.add(rig.add(g.chest, bodyAxes.x, ox), bodyAxes.y, oy),
      bodyAxes.z,
      oz,
    );
    const alpha = rig.smooth(bodyFwd, -0.22, 0.24);
    const contour = buildEllipsoidContour(center3D, bodyAxes, [rx, ry, rz], rig.project, 36);
    fillContour(ctx, contour.pts, cb.color, alpha);

    // Depth-check sample points on front of chest bib against closer legs, tail, and skull
    const checkPts = [
      rig.project(center3D),
      rig.project(rig.add(center3D, bodyAxes.x, rx * 0.55)),
      rig.project(rig.add(center3D, bodyAxes.x, -rx * 0.55)),
      rig.project(rig.add(center3D, bodyAxes.y, -ry * 0.5)),
      rig.project(rig.add(center3D, bodyAxes.y, ry * 0.45)),
    ];
    occludeCloserParts(ctx, g, rig, checkPts, [1, 2, 3, 4, rig.TAIL, rig.SKULL], fur);
  }

  // 3. Limb socks / points (depth-sorted 3D limb beziers + body/skull/tail/leg occlusion)
  if (m.limbSocks) {
    const ls = m.limbSocks;
    const startT = ls.startT ?? 0.65;
    const softStartT = ls.softStartT ?? startT;

    const legList = LEG_KEYS.map((key, idx) => {
      const leg = g[key];
      const pid = idx + 1;
      const depth = leg ? rig.project(leg.paw).depth : -1e9;
      return { key, leg, pid, depth };
    })
      .filter((x) => x.leg)
      .sort((a, b) => a.depth - b.depth);

    for (const { leg, pid } of legList) {
      const anchor = rig.lerpV(leg.hip, leg._front ? g.chest : g.pelvis, 0.22);
      const ctrl = rig.V(
        leg.knee.x * 1.7 - (leg.hip.x + leg.paw.x) * 0.35,
        leg.knee.y * 1.7 - (leg.hip.y + leg.paw.y) * 0.35,
        leg.knee.z * 1.7 - (leg.hip.z + leg.paw.z) * 0.35,
      );
      const r0 = leg._front ? 7.4 : rig.mix(8.6, 12, up);
      const r1 = leg._front ? 6.4 : rig.mix(7.2, 9.5, up);

      const sampleLegRange = (tA, tB, steps = 5, boost = 1.08) => {
        const out = [];
        for (let i = 0; i <= steps; i++) {
          const t = tA + ((tB - tA) * i) / steps;
          const p = rig.project(rig.bez(anchor, ctrl, leg.paw, t));
          p.r = ((1 - t) * (1 - t) * r0 + 2 * t * (1 - t) * r1 + t * t * 5.3) * boost;
          out.push(p);
        }
        return out;
      };

      if (ls.softColor && softStartT < startT) {
        const softSeg = sampleLegRange(softStartT, Math.min(1, startT + 0.08), 4, 1.06);
        drawCapsuleChain(ctx, softSeg, ls.softColor, 0.72);
      }

      const mainSeg = sampleLegRange(startT, 1.0, 4, 1.1);
      const footP = rig.project(leg.foot || leg.toe);
      footP.r = 5.6;
      mainSeg.push(footP);
      drawCapsuleChain(ctx, mainSeg, ls.color, 1);

      const otherLegs = [1, 2, 3, 4].filter((id) => id !== pid);
      occludeCloserParts(ctx, g, rig, mainSeg, [rig.BODY, rig.SKULL, rig.TAIL, ...otherLegs], fur);
    }
  }

  // 4. Ear points (depth-sorted 3D ear capsules + skull/body occlusion)
  if (m.earPoints) {
    const ep = m.earPoints;
    const ears = [
      { ear: g.earL, depth: g.earL ? rig.project(g.earL.tip).depth : -1e9 },
      { ear: g.earR, depth: g.earR ? rig.project(g.earR.tip).depth : -1e9 },
    ]
      .filter((x) => x.ear)
      .sort((a, b) => a.depth - b.depth);

    for (const { ear } of ears) {
      const segs = [0.18, 0.42, 0.68, 0.88, 1.0].map((t) => {
        const pt3 = rig.lerpV(ear.base, ear.tip, t);
        const p = rig.project(pt3);
        p.r = rig.mix(6.4, 3.0, t);
        return p;
      });
      drawCapsuleChain(ctx, segs, ep.color, 1);
      occludeCloserParts(ctx, g, rig, segs, [rig.SKULL, rig.BODY, 1, 2, 3, 4, rig.TAIL], fur);
    }
  }

  // 5. Head mask (e.g. Siamese seal-point face mask in 3D headAxes local space)
  if (m.headMask && headFwd > -0.25) {
    const hm = m.headMask;
    const [ox, oy, oz] = hm.offset || [0, -0.8, 6.2];
    const center3D = rig.hp(g, ox, oy, oz);
    const alpha = rig.smooth(headFwd, -0.25, 0.22);

    if (hm.softColor && hm.softRadii) {
      const softC = buildEllipsoidContour(center3D, g.headAxes, hm.softRadii, rig.project, 36);
      fillContour(ctx, softC.pts, hm.softColor, alpha * 0.52);
    }
    const mainC = buildEllipsoidContour(center3D, g.headAxes, hm.radii || [9.0, 6.8, 6.0], rig.project, 36);
    fillContour(ctx, mainC.pts, hm.color, alpha * 0.94);

    // When head turns toward profile/away, let skull curvature occlude rear edge smoothly
    if (headFwd < 0.12) {
      const occScale = rig.mix(0.68, 1.0, rig.smooth(-headFwd, -0.12, 0.26));
      paintSkullOccluder(ctx, g, rig, fur, occScale);
    }

    const checkPts = [
      rig.project(center3D),
      rig.project(rig.hp(g, ox + 5, oy, oz)),
      rig.project(rig.hp(g, ox - 5, oy, oz)),
      rig.project(rig.hp(g, ox, oy - 4, oz)),
    ];
    occludeCloserParts(ctx, g, rig, checkPts, [rig.BODY, 1, 2, 3, 4, rig.TAIL], fur);
  }

  // 6. Chin / muzzle blaze (e.g. Tuxedo white chin in 3D headAxes local space)
  if (m.chinBlaze && headFwd > -0.2) {
    const cb = m.chinBlaze;
    const [ox, oy, oz] = cb.offset || [0, -5.0, 6.6];
    const center3D = rig.hp(g, ox, oy, oz);
    const alpha = rig.smooth(headFwd, -0.2, 0.22);
    const mainC = buildEllipsoidContour(center3D, g.headAxes, cb.radii || [7.0, 4.4, 5.2], rig.project, 36);
    fillContour(ctx, mainC.pts, cb.color, alpha);

    if (headFwd < 0.08) {
      const occScale = rig.mix(0.72, 1.0, rig.smooth(-headFwd, -0.08, 0.24));
      paintSkullOccluder(ctx, g, rig, fur, occScale);
    }

    const checkPts = [
      rig.project(center3D),
      rig.project(rig.hp(g, ox + 4.5, oy, oz)),
      rig.project(rig.hp(g, ox - 4.5, oy, oz)),
    ];
    occludeCloserParts(ctx, g, rig, checkPts, [rig.BODY, 1, 2, 3, 4, rig.TAIL], fur);
  }
}

const SurfaceMarkings = {
  paint: paintSurfaceMarkings,
  buildEllipsoidContour,
  occludeCloserParts,
};

if (typeof globalThis !== "undefined") {
  globalThis.CatSurfaceMarkings = SurfaceMarkings;
}

export default SurfaceMarkings;
