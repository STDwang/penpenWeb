"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  PetControllerInstance,
  PetEngineBundle,
  PetFrame,
} from "@/lib/pet-cursor/engine";
import { createYarnBall } from "@/lib/pet-cursor/yarnBall";

export type PetCategory = "all" | "cat" | "dog" | "small";

export interface PetInfo {
  id: string;
  name: string;
  category: Exclude<PetCategory, "all">;
}

const STORAGE_COAT = "penpen-pet-coat";
const STORAGE_ENABLED = "penpen-pet-enabled";
const STORAGE_YARN = "penpen-pet-yarn";

const ZH_NAMES: Record<string, string> = {
  black: "黑猫",
  orange: "橘猫",
  siamese: "暹罗猫",
  tuxedo: "奶牛猫",
  dog: "柯基",
  pug: "巴哥",
  dachshund: "腊肠犬",
  golden: "金毛",
  husky: "哈士奇",
  hamster: "仓鼠",
  rabbit: "兔子",
  ermine: "白鼬",
};

const DEFAULT_PETS: PetInfo[] = [
  { id: "black", name: "黑猫", category: "cat" },
  { id: "orange", name: "橘猫", category: "cat" },
  { id: "siamese", name: "暹罗猫", category: "cat" },
  { id: "tuxedo", name: "奶牛猫", category: "cat" },
  { id: "dog", name: "柯基", category: "dog" },
  { id: "pug", name: "巴哥", category: "dog" },
  { id: "dachshund", name: "腊肠犬", category: "dog" },
  { id: "golden", name: "金毛", category: "dog" },
  { id: "husky", name: "哈士奇", category: "dog" },
  { id: "hamster", name: "仓鼠", category: "small" },
  { id: "rabbit", name: "兔子", category: "small" },
  { id: "ermine", name: "白鼬", category: "small" },
];

const CATEGORIES: { id: PetCategory; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "cat", label: "猫咪" },
  { id: "dog", label: "狗狗" },
  { id: "small", label: "小宠" },
];

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], input, select, textarea, label, summary, .os-icon, .os-win-head';

const YARN_BLOCK_SELECTOR =
  'a, button, [role="button"], [role="tab"], input, select, textarea, label, summary, .pet-roster, .site-header, .retro-menubar, .retro-taskbar, .os-icon, .os-win-head';

interface PetCursorContextValue {
  coat: string;
  petName: string;
  enabled: boolean;
  yarnEnabled: boolean;
  ready: boolean;
  pickerOpen: boolean;
  pets: PetInfo[];
  setCoat: (coatId: string) => void;
  setEnabled: (next: boolean) => void;
  setYarnEnabled: (next: boolean) => void;
  setPickerOpen: (open: boolean) => void;
  togglePicker: () => void;
  drawBadge: (canvas: HTMLCanvasElement, coatId: string, size: number) => void;
}

const PetCursorContext = createContext<PetCursorContextValue | null>(null);

export function usePetCursor() {
  const ctx = useContext(PetCursorContext);
  if (!ctx) {
    throw new Error("usePetCursor must be used inside PetCursorProvider");
  }
  return ctx;
}

function sizeCanvas(canvas: HTMLCanvasElement, w: number, h: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const pw = Math.max(1, Math.round(w * dpr));
  const ph = Math.max(1, Math.round(h * dpr));
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

function resolveCategory(
  engine: PetEngineBundle,
  coatId: string,
): Exclude<PetCategory, "all"> {
  const meta = engine.CatRig.COATS[coatId];
  const animalId = meta?.animal || "cat";
  const animal = engine.CatRig.ANIMALS[animalId] || {};
  const kind = animal.kind || animalId;
  if (kind === "cat") return "cat";
  if (kind === "dog") return "dog";
  return "small";
}

export function PetCursorProvider({ children }: { children: ReactNode }) {
  const [coat, setCoatState] = useState<string>("black");
  const [enabled, setEnabledState] = useState<boolean>(true);
  const [yarnEnabled, setYarnEnabledState] = useState<boolean>(true);
  const [ready, setReady] = useState<boolean>(false);
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [pets, setPets] = useState<PetInfo[]>(DEFAULT_PETS);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PetEngineBundle | null>(null);
  const ctrlRef = useRef<PetControllerInstance | null>(null);
  const coatRef = useRef<string>("black");
  const enabledRef = useRef<boolean>(true);
  const yarnEnabledRef = useRef<boolean>(true);

  const computeScale = useCallback((engine: PetEngineBundle) => {
    const narrow = Math.min(window.innerWidth, window.innerHeight) < 640;
    const base = narrow ? 0.68 : 0.84;
    const animalScale = engine.CatRig.ANIMALS[engine.CatRig.animal]?.scale || 1;
    return base * animalScale;
  }, []);

  const drawBadge = useCallback(
    (canvas: HTMLCanvasElement, coatId: string, size: number) => {
      const engine = engineRef.current;
      if (!engine || !engine.CatRig.COATS[coatId]) return;
      const ctx = sizeCanvas(canvas, size, size);
      if (!ctx) return;

      const { CatRig, CatClips } = engine;
      const prevAnimal = CatClips.animal;
      const prevCoat = CatRig.coat;
      const animalId = CatRig.COATS[coatId].animal || "cat";
      const badge = CatRig.ANIMALS[animalId]?.badge || [25, 61, 0.66];
      const ratio = size / 44;

      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
      ctx.clip();

      CatClips.animal = animalId;
      const yaw = -Math.PI / 4;
      const pose = CatClips.clips.sit.pose(0, yaw);
      pose.root.yaw += yaw;
      CatRig.draw(ctx, pose, {
        x: badge[0] * ratio,
        y: badge[1] * ratio,
        scale: badge[2] * ratio,
        shadow: false,
        coat: coatId,
      });

      CatClips.animal = prevAnimal;
      CatRig.coat = prevCoat;
      ctx.restore();
    },
    [],
  );

  // Restore saved preferences on mount
  useEffect(() => {
    try {
      const savedCoat = window.localStorage.getItem(STORAGE_COAT);
      if (savedCoat && ZH_NAMES[savedCoat]) {
        coatRef.current = savedCoat;
        setCoatState(savedCoat);
      }
      const savedEnabled = window.localStorage.getItem(STORAGE_ENABLED);
      if (savedEnabled === "0") {
        enabledRef.current = false;
        setEnabledState(false);
      }
      const savedYarn = window.localStorage.getItem(STORAGE_YARN);
      if (savedYarn === "0") {
        yarnEnabledRef.current = false;
        setYarnEnabledState(false);
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  // Load Pet-Cursor core engine on client only
  useEffect(() => {
    let cancelled = false;
    import("@/lib/pet-cursor/engine")
      .then((mod) => {
        if (cancelled) return;
        const engine = mod.getPetEngine();
        engineRef.current = engine;

        const targetCoat = engine.CatRig.COATS[coatRef.current]
          ? coatRef.current
          : "black";
        engine.CatRig.coat = targetCoat;
        engine.CatClips.animal = engine.CatRig.animal;
        coatRef.current = targetCoat;
        setCoatState(targetCoat);

        const list: PetInfo[] = Object.keys(engine.CatRig.COATS).map((id) => ({
          id,
          name: ZH_NAMES[id] || engine.CatRig.COATS[id].label || id,
          category: resolveCategory(engine, id),
        }));
        setPets(list);
        setReady(true);
      })
      .catch(() => {
        // Keep page fully functional if engine fails to load
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sync native cursor hiding class on fine-pointer desktop
  useEffect(() => {
    enabledRef.current = enabled;
    const fineMq = window.matchMedia("(any-pointer: fine)");
    const syncClass = () => {
      document.documentElement.classList.toggle(
        "pet-cursor-on",
        enabled && ready && fineMq.matches,
      );
    };
    syncClass();
    fineMq.addEventListener("change", syncClass);
    return () => {
      fineMq.removeEventListener("change", syncClass);
      document.documentElement.classList.remove("pet-cursor-on");
    };
  }, [enabled, ready]);

  // Keep yarnEnabledRef synced
  useEffect(() => {
    yarnEnabledRef.current = yarnEnabled;
  }, [yarnEnabled]);

  // Main Pet-Cursor + Yarn Ball interactive controller & RAF loop
  useEffect(() => {
    if (!ready || !enabled) {
      const cv = canvasRef.current;
      if (cv) {
        const ctx = cv.getContext("2d");
        ctx?.clearRect(0, 0, cv.width, cv.height);
      }
      return;
    }

    const engine = engineRef.current;
    const canvas = canvasRef.current;
    if (!engine || !canvas) return;

    const { CatRig, CatClips, CatController } = engine;
    CatRig.coat = coatRef.current;
    CatClips.animal = CatRig.animal;

    const sinE = Math.sin(CatRig.ELEVATION);
    const cosE = Math.cos(CatRig.ELEVATION);
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    let width = window.innerWidth;
    let height = window.innerHeight;
    let ctx = sizeCanvas(canvas, width, height);

    const petScale = () => computeScale(engine);
    const yarnScale = () =>
      Math.min(width, height) < 640 ? 0.85 : 0.96;

    const startX = Math.round(width * 0.62);
    const startY = Math.round(Math.min(height * 0.42, 340));
    const ctrl = CatController.create({
      x: startX,
      y: startY,
      scale: petScale(),
      reducedMotion: reducedMq.matches,
    });
    ctrl.setBounds(width, height);
    ctrlRef.current = ctrl;

    // 3D Rolling Yarn Ball
    const yarn = createYarnBall(CatRig.ELEVATION);
    const topBound = () => 62;
    const bottomBound = () => Math.max(200, height - 48);
    yarn.bounds(0, width, topBound(), bottomBound(), yarnScale(), true);

    const detach = ctrl.attach(window);

    let pointerSeen = false;
    let isTouch = window.matchMedia("(hover: none)").matches;
    let hoveringInteractive = false;
    let hoveringYarn = false;
    let aimAlpha = 0;
    let mousePos: { x: number; y: number } | null = null;
    let lastFrame: PetFrame | null = null;
    let prevPetXZ: { x: number; z: number } | null = null;
    let yarnCarriedOverlap = false;

    interface DragState {
      id: number;
      x: number;
      y: number;
      px: number;
      py: number;
      touch: boolean;
      on: boolean;
      t: number;
      timer: number | null;
    }

    interface FetchState {
      phase: "approach" | "deliver";
      t: number;
      thrown: boolean;
      curX: number;
      curY: number;
    }

    interface HitRipple {
      x: number;
      y: number;
      t: number;
      s: number;
    }

    let drag: DragState | null = null;
    let fetchState: FetchState | null = null;
    let yarnLoose: { since: number } | null = null;
    let fetchCooldownUntil = 0;
    const ripples: HitRipple[] = [];

    const cancelFetch = (resumeCursor = true) => {
      if (!fetchState) return;
      fetchState = null;
      if (drag && drag.id === -2) {
        drag = null;
        ctrl.drop();
        yarn.b.vx *= 0.14;
        yarn.b.vz *= 0.14;
      }
      if (resumeCursor && mousePos && !isTouch) {
        ctrl.pointerMove(mousePos.x, mousePos.y, performance.now());
      }
    };

    const startYarnGrab = () => {
      if (!drag || drag.on) return;
      if (drag.timer != null) {
        window.clearTimeout(drag.timer);
        drag.timer = null;
      }
      const r = yarn.b.r;
      if (drag.touch) {
        ctrl.pointerMove(drag.px, drag.py - 44, performance.now());
      }
      if (ctrl.grab({ height: (r * 1.45) / petScale(), dy: r * cosE })) {
        drag.on = true;
      } else {
        drag = null;
      }
    };

    // Paw swat knocks the yarn ball with upward hop & ripple ring!
    const offHit = ctrl.on("hit", ({ side, x, y }) => {
      if (!yarnEnabledRef.current) return;
      const sc = petScale();
      const b = yarn.b;
      const yaw = lastFrame ? lastFrame.pose.root.yaw : -Math.PI / 4;
      if (!reducedMq.matches) {
        ripples.push({ x, y, t: 0, s: side === "both" ? sc * 1.35 : sc });
      }
      const dx = b.x - x;
      const dz = b.z - y / sinE;
      const dist = Math.hypot(dx, dz);
      if (dist > b.r + 30 * sc) return;

      const sideBias = side === "both" ? 0 : side === "left" ? -0.22 : 0.22;
      const ang = yaw + sideBias;
      const pushBias = dist > 4 ? 0.45 / dist : 0;
      const vx = Math.sin(ang) + dx * pushBias;
      const vz = Math.cos(ang) + dz * pushBias;
      const len = Math.hypot(vx, vz) || 1;
      const power = (720 + 150 * sc) * (side === "both" ? 1.35 : 1);
      b.vx *= 0.2;
      b.vz *= 0.2;
      yarn.push((vx / len) * power, (vz / len) * power, 210);
      if (!drag) {
        yarnLoose = { since: performance.now() };
      }
    });

    const onPointerDownCapture = (ev: PointerEvent) => {
      isTouch = ev.pointerType !== "mouse";
      if (!isTouch) {
        pointerSeen = true;
        mousePos = { x: ev.clientX, y: ev.clientY };
      }
      const target = ev.target as Element | null;
      hoveringInteractive = Boolean(target?.closest?.(INTERACTIVE_SELECTOR));

      if (!yarnEnabledRef.current) return;

      const blockedByUi = Boolean(target?.closest?.(YARN_BLOCK_SELECTOR));
      if (blockedByUi) {
        if (fetchState) cancelFetch(true);
        return;
      }

      const hitYarn =
        ev.button === 0 &&
        !ev.ctrlKey &&
        yarn.hitTest(ev.clientX, ev.clientY, isTouch);

      if (hitYarn) {
        if (fetchState) cancelFetch(false);
        if (drag && drag.id !== -2) return;
        ev.preventDefault();
        ev.stopPropagation();
        const timer = window.setTimeout(startYarnGrab, 190);
        drag = {
          id: ev.pointerId,
          x: ev.clientX,
          y: ev.clientY,
          px: ev.clientX,
          py: ev.clientY,
          touch: isTouch,
          on: false,
          t: 0,
          timer,
        };
      }
    };

    const onPointerMoveCapture = (ev: PointerEvent) => {
      isTouch = ev.pointerType !== "mouse";
      if (!isTouch) {
        pointerSeen = true;
        mousePos = { x: ev.clientX, y: ev.clientY };
        const target = ev.target as Element | null;
        hoveringInteractive = Boolean(target?.closest?.(INTERACTIVE_SELECTOR));
        hoveringYarn =
          yarnEnabledRef.current &&
          !target?.closest?.(YARN_BLOCK_SELECTOR) &&
          yarn.hitTest(ev.clientX, ev.clientY, false);
      }

      // While autonomously fetching yarn, keep updating mousePos but let fetch drive the pet
      if (fetchState && !isTouch) {
        ev.stopPropagation();
        return;
      }

      if (!drag || ev.pointerId !== drag.id) return;

      if (!drag.touch && !(ev.buttons & 1)) {
        finishDrag(ev.pointerId, "pointerup");
        return;
      }

      drag.px = ev.clientX;
      drag.py = ev.clientY;
      if (
        !drag.on &&
        Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) >
          (drag.touch ? 9 : 4)
      ) {
        startYarnGrab();
      }
      if (drag && drag.on && drag.touch) {
        ctrl.pointerMove(ev.clientX, ev.clientY - 44, performance.now());
      }
    };

    const finishDrag = (pointerId: number, type: string) => {
      if (!drag || pointerId !== drag.id) return;
      const cur = drag;
      drag = null;
      if (cur.timer != null) window.clearTimeout(cur.timer);

      if (cur.on) {
        ctrl.drop();
        const b = yarn.b;
        const spd = Math.hypot(b.vx, b.vz);
        const cap = spd < 60 ? 0 : Math.min(1, 1100 / spd);
        b.vx *= cap;
        b.vz *= cap;
        yarnLoose = { since: performance.now() };
        if (spd >= 60 && yarnEnabledRef.current) {
          fetchCooldownUntil = 0;
          const c = yarn.center();
          fetchState = {
            phase: "approach",
            t: 0,
            thrown: true,
            curX: c.x,
            curY: c.y,
          };
        }
      } else if (type === "pointerup") {
        // Quick click on yarn ball -> swat it!
        ctrl.press("left", cur.x, cur.y, performance.now());
      }
    };

    const onPointerUpCapture = (ev: PointerEvent) => {
      finishDrag(ev.pointerId, ev.type);
    };

    const onBlur = () => {
      if (drag && drag.id !== -2) finishDrag(drag.id, "blur");
    };

    const onPointerLeave = () => {
      pointerSeen = false;
      hoveringInteractive = false;
      hoveringYarn = false;
    };

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      ctx = sizeCanvas(canvas, width, height);
      dirtyBoxes = [];
      ctrl.setBounds(width, height);
      ctrl.setScale(petScale());
      yarn.bounds(0, width, topBound(), bottomBound(), yarnScale(), false);
      prevPetXZ = null;
    };

    const onReducedChange = () => {
      ctrl.setReducedMotion(reducedMq.matches);
    };

    window.addEventListener("pointerdown", onPointerDownCapture, {
      capture: true,
    });
    window.addEventListener("pointermove", onPointerMoveCapture, {
      capture: true,
      passive: true,
    });
    window.addEventListener("pointerup", onPointerUpCapture, { capture: true });
    window.addEventListener("pointercancel", onPointerUpCapture, {
      capture: true,
    });
    window.addEventListener("blur", onBlur);
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize);
    reducedMq.addEventListener("change", onReducedChange);

    // Pet body bumps into yarn ball when running/walking into it
    const bumpYarn = (frame: PetFrame, dt: number) => {
      const sc = frame.scale;
      const b = yarn.b;
      const yaw = frame.pose.root.yaw;
      const pz = frame.y / sinE;
      const cx = frame.x + Math.sin(yaw) * 6 * sc;
      const cz = pz + Math.cos(yaw) * 6 * sc;
      const pvx = prevPetXZ ? (frame.x - prevPetXZ.x) / dt : 0;
      const pvz = prevPetXZ ? (pz - prevPetXZ.z) / dt : 0;
      prevPetXZ = { x: frame.x, z: pz };

      if (b.y > b.r * 1.5) return;
      const dx = b.x - cx;
      const dz = b.z - cz;
      const dist = Math.hypot(dx, dz) || 1;
      const minDist = 13 * sc + b.r;
      if (dist >= minDist) return;

      const nx = dx / dist;
      const nz = dz / dist;
      const rel = (pvx - b.vx) * nx + (pvz - b.vz) * nz;
      b.x += nx * (minDist - dist);
      b.z += nz * (minDist - dist);
      if (rel > 0) {
        yarn.push(nx * rel * 1.12, nz * rel * 1.12, rel > 500 ? 90 : 0);
        if (rel > 65 && !fetchState && !drag) {
          yarnLoose = { since: performance.now() };
          fetchCooldownUntil = 0;
          const c = yarn.center();
          fetchState = {
            phase: "approach",
            t: 0,
            thrown: true,
            curX: c.x,
            curY: c.y,
          };
        }
      }
    };

    // Autonomous fetch state machine: chase rolling yarn -> catch -> bring back to cursor!
    const stepFetchYarn = (frame: PetFrame, dt: number, nowMs: number) => {
      if (!yarnEnabledRef.current || !mousePos || isTouch) {
        if (fetchState) cancelFetch(true);
        return;
      }
      const ball = yarn.center();
      const b = yarn.b;
      const ballSpd = Math.hypot(b.vx, b.vz);
      const distBallToCursor = Math.hypot(
        ball.x - mousePos.x,
        ball.y - mousePos.y,
      );
      const ringR = 76;

      if (!fetchState) {
        if (drag || nowMs < fetchCooldownUntil) return;
        if (!yarnLoose) {
          if (ballSpd > 85 && distBallToCursor > 115) {
            yarnLoose = { since: nowMs };
          }
          return;
        }
        const elapsed = (nowMs - yarnLoose.since) / 1000;
        if (distBallToCursor < 110) {
          yarnLoose = null;
          return;
        }
        if (elapsed > 0.34 && (ballSpd < 260 || elapsed > 1.15)) {
          fetchState = {
            phase: "approach",
            t: 0,
            thrown: false,
            curX: ball.x,
            curY: ball.y,
          };
        }
        return;
      }

      fetchState.t += dt;
      if (fetchState.t > 9) {
        yarnLoose = null;
        cancelFetch(true);
        return;
      }

      if (fetchState.phase === "approach") {
        if (
          distBallToCursor < ringR + 16 &&
          ballSpd < 40 &&
          fetchState.t > 0.55
        ) {
          yarnLoose = null;
          cancelFetch(true);
          return;
        }
        ctrl.pointerMove(ball.x, ball.y, nowMs);
        const distPetToBall = Math.hypot(ball.x - frame.x, ball.y - frame.y);
        const readyToCatch = !fetchState.thrown || fetchState.t > 0.24;
        if (
          readyToCatch &&
          distPetToBall < 48 * frame.scale + b.r &&
          frame.away < 48
        ) {
          if (
            ctrl.grab({
              height: (b.r * 1.45) / petScale(),
              dy: b.r * cosE,
            })
          ) {
            drag = {
              id: -2,
              x: ball.x,
              y: ball.y,
              px: ball.x,
              py: ball.y,
              touch: false,
              on: true,
              t: 0,
              timer: null,
            };
            fetchState.phase = "deliver";
            fetchState.t = 0;
            fetchState.curX = ball.x;
            fetchState.curY = ball.y;
          }
        }
      } else if (fetchState.phase === "deliver") {
        const dx = fetchState.curX - mousePos.x;
        const dy = fetchState.curY - mousePos.y;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        const targetX = Math.max(40, Math.min(width - 40, mousePos.x + ux * ringR));
        const targetY = Math.max(
          topBound() + 26,
          Math.min(bottomBound() - 18, mousePos.y + uy * ringR),
        );
        const remX = targetX - fetchState.curX;
        const remY = targetY - fetchState.curY;
        const rem = Math.hypot(remX, remY);

        if (
          rem < 12 ||
          (distBallToCursor <= ringR + 14 && fetchState.t > 0.25)
        ) {
          yarnLoose = null;
          fetchCooldownUntil = nowMs + 2200;
          cancelFetch(true);
          return;
        }
        const pushSpd = Math.min(300, 170 + rem * 0.45);
        const stepLen = Math.min(rem, pushSpd * dt);
        fetchState.curX += (remX / rem) * stepLen;
        fetchState.curY += (remY / rem) * stepLen;
        ctrl.pointerMove(fetchState.curX, fetchState.curY, nowMs);
      }
    };

    let rafId = 0;
    let lastTs = 0;
    let dirtyBoxes: [number, number, number, number][] = [];

    const clearDirty = () => {
      if (!ctx || dirtyBoxes.length === 0) return;
      for (const [x0, y0, x1, y1] of dirtyBoxes) {
        const cx = Math.max(0, Math.floor(x0));
        const cy = Math.max(0, Math.floor(y0));
        const cw = Math.min(width, Math.ceil(x1)) - cx;
        const ch = Math.min(height, Math.ceil(y1)) - cy;
        if (cw > 0 && ch > 0) {
          ctx.clearRect(cx, cy, cw, ch);
        }
      }
      dirtyBoxes = [];
    };

    const onVisibility = () => {
      lastTs = 0;
    };
    document.addEventListener("visibilitychange", onVisibility);

    const tick = (ts: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden || !ctx) return;

      const dt = Math.min((ts - (lastTs || ts - 16)) / 1000, 0.05);
      lastTs = ts;
      if (dt <= 0) return;

      const nowMs = performance.now();
      const frame = (lastFrame = ctrl.update(dt, nowMs));
      clearDirty();

      const showYarn = yarnEnabledRef.current;

      // Step yarn ball physics + pet interaction
      if (showYarn) {
        stepFetchYarn(frame, dt, nowMs);
        const carrying = Boolean(drag && drag.on);
        const b = yarn.b;

        if (carrying && drag) {
          drag.t += dt;
          const gWeight = frame.grip ? frame.grip.g : 0;
          const hx = frame.hotspot.x;
          const hy = frame.hotspot.y + b.r * cosE;
          const blend = Math.max(
            1 - Math.exp(-dt / 0.035),
            Math.min(1, drag.t / 0.3),
          );
          const yaw = frame.pose.root.yaw;
          const gx = frame.grip ? frame.grip.x + Math.sin(yaw) * b.r * 0.85 : 0;
          const gy = frame.grip
            ? frame.grip.y + Math.cos(yaw) * b.r * 0.85 * sinE
            : 0;
          const tx = hx + (gx - hx) * gWeight;
          const ty = hy + (gy - hy) * gWeight;
          yarn.carry(
            b.x + (tx - b.x) * blend,
            b.z + (ty / sinE - b.z) * blend,
            dt,
          );
          prevPetXZ = null;
        } else if (!hoveringYarn) {
          bumpYarn(frame, dt);
        } else {
          prevPetXZ = null;
        }

        yarnCarriedOverlap =
          (carrying && Boolean(frame.grip)) ||
          (yarnCarriedOverlap && Boolean(frame.grip)) ||
          (yarnCarriedOverlap &&
            Math.hypot(b.x - frame.x, b.z - frame.y / sinE) <
              30 * frame.scale + b.r);

        yarn.step(dt, carrying);

        // Draw paw-swat ground ripples
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.t += dt;
          if (rp.t >= 0.5) {
            ripples.splice(i, 1);
            continue;
          }
          const k = rp.t / 0.5;
          const eased = 1 - Math.pow(1 - k, 3);
          const rad = rp.s * (8 + 34 * eased);
          ctx.beginPath();
          ctx.ellipse(rp.x, rp.y, rad, rad * sinE, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0,0,0,${0.07 * (1 - k)})`;
          ctx.fill();
          ctx.lineWidth = 2.5 * (1 - k) + 0.5;
          ctx.strokeStyle = `rgba(246,246,243,${1 - k})`;
          ctx.stroke();
          dirtyBoxes.push([
            rp.x - rad - 4,
            rp.y - rad - 4,
            rp.x + rad + 4,
            rp.y + rad + 4,
          ]);
        }
      }

      // Draw crisp precision hotspot reticle at the real mouse pixel
      const showAim = pointerSeen && !isTouch && Boolean(mousePos);
      const targetAlpha = showAim
        ? hoveringInteractive || hoveringYarn || frame.away > 18 || Boolean(fetchState)
          ? 1
          : 0.55
        : 0;
      aimAlpha += (targetAlpha - aimAlpha) * (1 - Math.exp(-dt / 0.08));

      if (aimAlpha > 0.02 && mousePos) {
        const hx = fetchState ? mousePos.x : frame.hotspot.x;
        const hy = fetchState ? mousePos.y : frame.hotspot.y;
        const style = document.documentElement.dataset.style || "ink";
        const accent = hoveringYarn
          ? "#D99B16"
          : style === "ink"
            ? "#B83B2A"
            : style === "magazine"
              ? "#E03C28"
              : "#1F3C88";

        ctx.save();
        ctx.globalAlpha = aimAlpha;

        const ringR = hoveringInteractive || hoveringYarn ? 9.5 : 5.5;
        ctx.beginPath();
        ctx.arc(hx, hy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
        ctx.lineWidth = 2.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(hx, hy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = accent;
        ctx.lineWidth = hoveringInteractive || hoveringYarn ? 2 : 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(hx, hy, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "#111110";
        ctx.fill();
        ctx.restore();

        dirtyBoxes.push([hx - 16, hy - 16, hx + 16, hy + 16]);
      }

      // Depth-sorted draw: yarn ball behind or in front of the 3D pet!
      const ballInFront =
        showYarn && !yarnCarriedOverlap && yarn.b.z * sinE > frame.y;

      if (showYarn && !ballInFront) {
        yarn.draw(ctx);
      }

      CatRig.draw(ctx, frame.pose, {
        x: frame.x,
        y: frame.y,
        scale: frame.scale,
        view: [0, 0, width, height],
      });

      if (showYarn && ballInFront) {
        yarn.draw(ctx);
      }

      const s = Math.max(1, frame.scale);
      dirtyBoxes.push([
        frame.x - 165 * s,
        frame.y - 210 * s,
        frame.x + 165 * s,
        frame.y + 115 * s,
      ]);
      if (showYarn) {
        dirtyBoxes.push(yarn.box2());
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (drag?.timer != null) window.clearTimeout(drag.timer);
      offHit();
      detach();
      ctrlRef.current = null;
      window.removeEventListener("pointerdown", onPointerDownCapture, true);
      window.removeEventListener("pointermove", onPointerMoveCapture, true);
      window.removeEventListener("pointerup", onPointerUpCapture, true);
      window.removeEventListener("pointercancel", onPointerUpCapture, true);
      window.removeEventListener("blur", onBlur);
      document.documentElement.removeEventListener(
        "pointerleave",
        onPointerLeave,
      );
      window.removeEventListener("resize", onResize);
      reducedMq.removeEventListener("change", onReducedChange);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ready, enabled, computeScale]);

  const setCoat = useCallback(
    (coatId: string) => {
      const engine = engineRef.current;
      coatRef.current = coatId;
      setCoatState(coatId);
      try {
        window.localStorage.setItem(STORAGE_COAT, coatId);
      } catch {
        // Ignore storage failures
      }
      if (engine && engine.CatRig.COATS[coatId]) {
        engine.CatRig.coat = coatId;
        engine.CatClips.animal = engine.CatRig.animal;
        ctrlRef.current?.setScale(computeScale(engine));
        ctrlRef.current?.trigger("purr360");
      }
      if (!enabledRef.current) {
        enabledRef.current = true;
        setEnabledState(true);
        try {
          window.localStorage.setItem(STORAGE_ENABLED, "1");
        } catch {
          // Ignore storage failures
        }
      }
    },
    [computeScale],
  );

  const setEnabled = useCallback((next: boolean) => {
    enabledRef.current = next;
    setEnabledState(next);
    try {
      window.localStorage.setItem(STORAGE_ENABLED, next ? "1" : "0");
    } catch {
      // Ignore storage failures
    }
  }, []);

  const setYarnEnabled = useCallback((next: boolean) => {
    yarnEnabledRef.current = next;
    setYarnEnabledState(next);
    try {
      window.localStorage.setItem(STORAGE_YARN, next ? "1" : "0");
    } catch {
      // Ignore storage failures
    }
  }, []);

  const togglePicker = useCallback(() => {
    setPickerOpen((open) => !open);
  }, []);

  const petName = ZH_NAMES[coat] || "黑猫";

  const value = useMemo<PetCursorContextValue>(
    () => ({
      coat,
      petName,
      enabled,
      yarnEnabled,
      ready,
      pickerOpen,
      pets,
      setCoat,
      setEnabled,
      setYarnEnabled,
      setPickerOpen,
      togglePicker,
      drawBadge,
    }),
    [
      coat,
      petName,
      enabled,
      yarnEnabled,
      ready,
      pickerOpen,
      pets,
      setCoat,
      setEnabled,
      setYarnEnabled,
      togglePicker,
      drawBadge,
    ],
  );

  return (
    <PetCursorContext.Provider value={value}>
      {children}
      <canvas
        ref={canvasRef}
        className="pet-cursor-canvas"
        aria-hidden="true"
      />
      <PetRosterDialog />
    </PetCursorContext.Provider>
  );
}

function PetBadgeCanvas({
  coatId,
  size = 44,
}: {
  coatId: string;
  size?: number;
}) {
  const { ready, drawBadge } = usePetCursor();
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (ready && ref.current) {
      drawBadge(ref.current, coatId, size);
    }
  }, [ready, coatId, size, drawBadge]);

  return (
    <canvas
      ref={ref}
      width={size}
      height={size}
      style={{ width: size, height: size, display: "block" }}
      aria-hidden="true"
    />
  );
}

export function PetTriggerButton({
  className = "",
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { coat, petName, enabled, pickerOpen, togglePicker, pets } =
    usePetCursor();

  return (
    <button
      type="button"
      className={`pet-trigger ${pickerOpen ? "is-open" : ""} ${!enabled ? "is-paused" : ""} ${className}`.trim()}
      onClick={togglePicker}
      aria-haspopup="dialog"
      aria-expanded={pickerOpen}
      title={`更换桌宠光标（共 ${pets.length} 只可选）`}
    >
      <span className="pet-trigger-avatar">
        <PetBadgeCanvas coatId={coat} size={compact ? 22 : 26} />
      </span>
      <span className="pet-trigger-label">
        {enabled ? petName : "光标已暂停"}
      </span>
      <span className="pet-trigger-caret" aria-hidden="true">
        ▾
      </span>
    </button>
  );
}

function PetRosterDialog() {
  const {
    coat,
    enabled,
    yarnEnabled,
    pickerOpen,
    setPickerOpen,
    pets,
    setCoat,
    setEnabled,
    setYarnEnabled,
  } = usePetCursor();
  const [cat, setCat] = useState<PetCategory>("all");
  const panelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!pickerOpen) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setPickerOpen(false);
    };
    const onPointer = (ev: PointerEvent) => {
      const target = ev.target as Element | null;
      if (
        target &&
        !panelRef.current?.contains(target) &&
        !target.closest(".pet-trigger, [data-pet-trigger]")
      ) {
        setPickerOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [pickerOpen, setPickerOpen]);

  if (!pickerOpen) return null;

  const counts: Record<PetCategory, number> = {
    all: pets.length,
    cat: pets.filter((p) => p.category === "cat").length,
    dog: pets.filter((p) => p.category === "dog").length,
    small: pets.filter((p) => p.category === "small").length,
  };

  const visiblePets =
    cat === "all" ? pets : pets.filter((p) => p.category === cat);

  return (
    <aside
      ref={panelRef}
      className="pet-roster"
      role="dialog"
      aria-label="更换桌宠光标"
    >
      <div className="pet-roster-head">
        <div>
          <h3>桌宠光标 · 换宠</h3>
          <p>共 {pets.length} 只 3D 程序化小宠，附带可拖抛毛线球</p>
        </div>
        <button
          type="button"
          className="pet-roster-close"
          onClick={() => setPickerOpen(false)}
          aria-label="关闭换宠面板"
        >
          ×
        </button>
      </div>

      <div className="pet-roster-tabs" role="tablist" aria-label="宠物分类">
        {CATEGORIES.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={cat === item.id}
            className={`pet-roster-tab ${cat === item.id ? "is-active" : ""}`}
            onClick={() => setCat(item.id)}
          >
            <span>{item.label}</span>
            <em>{counts[item.id]}</em>
          </button>
        ))}
      </div>

      <div className="pet-roster-grid" role="group" aria-label="宠物列表">
        {visiblePets.map((pet) => {
          const active = pet.id === coat && enabled;
          return (
            <button
              key={pet.id}
              type="button"
              className={`pet-roster-item ${active ? "is-active" : ""}`}
              aria-pressed={active}
              onClick={() => {
                setCoat(pet.id);
                setPickerOpen(false);
              }}
            >
              <span className="pet-roster-avatar">
                <PetBadgeCanvas coatId={pet.id} size={44} />
              </span>
              <span className="pet-roster-name">{pet.name}</span>
            </button>
          );
        })}
      </div>

      <div className="pet-roster-foot">
        <span className="pet-roster-hint">
          追逐 · 拍爪 · 晃动逗宠 · 滚轮翻滚 · 拖抛毛线球自动衔回
        </span>
        <div className="pet-roster-btns">
          <button
            type="button"
            className="pet-roster-toggle"
            onClick={() => setYarnEnabled(!yarnEnabled)}
          >
            {yarnEnabled ? "隐藏毛线球" : "显示毛线球"}
          </button>
          <button
            type="button"
            className="pet-roster-toggle"
            onClick={() => setEnabled(!enabled)}
          >
            {enabled ? "暂切系统光标" : "开启桌宠光标"}
          </button>
        </div>
      </div>
    </aside>
  );
}
