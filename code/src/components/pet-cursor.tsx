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
} from "@/lib/pet-cursor/engine";

export type PetCategory = "all" | "cat" | "dog" | "small";

export interface PetInfo {
  id: string;
  name: string;
  category: Exclude<PetCategory, "all">;
}

const STORAGE_COAT = "penpen-pet-coat";
const STORAGE_ENABLED = "penpen-pet-enabled";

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

interface PetCursorContextValue {
  coat: string;
  petName: string;
  enabled: boolean;
  ready: boolean;
  pickerOpen: boolean;
  pets: PetInfo[];
  setCoat: (coatId: string) => void;
  setEnabled: (next: boolean) => void;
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
  const [ready, setReady] = useState<boolean>(false);
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [pets, setPets] = useState<PetInfo[]>(DEFAULT_PETS);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PetEngineBundle | null>(null);
  const ctrlRef = useRef<PetControllerInstance | null>(null);
  const coatRef = useRef<string>("black");
  const enabledRef = useRef<boolean>(true);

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

  // Main Pet-Cursor interactive controller & RAF loop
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

    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = window.innerWidth;
    let height = window.innerHeight;
    let ctx = sizeCanvas(canvas, width, height);

    const startX = Math.round(width * 0.62);
    const startY = Math.round(Math.min(height * 0.42, 340));
    const ctrl = CatController.create({
      x: startX,
      y: startY,
      scale: computeScale(engine),
      reducedMotion: reducedMq.matches,
    });
    ctrl.setBounds(width, height);
    ctrlRef.current = ctrl;

    const detach = ctrl.attach(window);

    let pointerSeen = false;
    let isTouch = window.matchMedia("(hover: none)").matches;
    let hoveringInteractive = false;
    let aimAlpha = 0;

    const onPointerTrack = (ev: PointerEvent) => {
      isTouch = ev.pointerType !== "mouse";
      if (!isTouch) {
        pointerSeen = true;
        const target = ev.target as Element | null;
        hoveringInteractive = Boolean(target?.closest?.(INTERACTIVE_SELECTOR));
      }
    };

    const onPointerLeave = () => {
      pointerSeen = false;
      hoveringInteractive = false;
    };

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      ctx = sizeCanvas(canvas, width, height);
      ctrl.setBounds(width, height);
      ctrl.setScale(computeScale(engine));
    };

    const onReducedChange = () => {
      ctrl.setReducedMotion(reducedMq.matches);
    };

    window.addEventListener("pointermove", onPointerTrack, {
      capture: true,
      passive: true,
    });
    window.addEventListener("pointerdown", onPointerTrack, {
      capture: true,
      passive: true,
    });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize);
    reducedMq.addEventListener("change", onReducedChange);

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

      const frame = ctrl.update(dt, performance.now());
      clearDirty();

      // Draw crisp precision hotspot reticle so clicking links/buttons/windows stays effortless
      const showAim = pointerSeen && !isTouch;
      const targetAlpha = showAim
        ? hoveringInteractive || frame.away > 18
          ? 1
          : 0.55
        : 0;
      aimAlpha +=
        (targetAlpha - aimAlpha) * (1 - Math.exp(-dt / 0.08));

      if (aimAlpha > 0.02) {
        const hx = frame.hotspot.x;
        const hy = frame.hotspot.y;
        const style = document.documentElement.dataset.style || "ink";
        const accent =
          style === "ink"
            ? "#B83B2A"
            : style === "magazine"
              ? "#E03C28"
              : "#1F3C88";

        ctx.save();
        ctx.globalAlpha = aimAlpha;

        ctx.beginPath();
        ctx.arc(hx, hy, hoveringInteractive ? 9.5 : 5.5, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
        ctx.lineWidth = 2.6;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(hx, hy, hoveringInteractive ? 9.5 : 5.5, 0, Math.PI * 2);
        ctx.strokeStyle = accent;
        ctx.lineWidth = hoveringInteractive ? 1.8 : 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(hx, hy, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "#111110";
        ctx.fill();
        ctx.restore();

        dirtyBoxes.push([hx - 16, hy - 16, hx + 16, hy + 16]);
      }

      // Draw the 3D SDF metaball pet and record a generous bounding rect for next-frame dirty clear
      CatRig.draw(ctx, frame.pose, {
        x: frame.x,
        y: frame.y,
        scale: frame.scale,
        view: [0, 0, width, height],
      });
      const s = Math.max(1, frame.scale);
      dirtyBoxes.push([
        frame.x - 165 * s,
        frame.y - 210 * s,
        frame.x + 165 * s,
        frame.y + 115 * s,
      ]);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      detach();
      ctrlRef.current = null;
      window.removeEventListener("pointermove", onPointerTrack, true);
      window.removeEventListener("pointerdown", onPointerTrack, true);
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

  const togglePicker = useCallback(() => {
    setPickerOpen((open) => !open);
  }, []);

  const petName = ZH_NAMES[coat] || "黑猫";

  const value = useMemo<PetCursorContextValue>(
    () => ({
      coat,
      petName,
      enabled,
      ready,
      pickerOpen,
      pets,
      setCoat,
      setEnabled,
      setPickerOpen,
      togglePicker,
      drawBadge,
    }),
    [
      coat,
      petName,
      enabled,
      ready,
      pickerOpen,
      pets,
      setCoat,
      setEnabled,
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
    pickerOpen,
    setPickerOpen,
    pets,
    setCoat,
    setEnabled,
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
          <p>共 {pets.length} 只 3D 程序化小宠，实时跟随鼠标</p>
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
          追逐 · 点击拍爪 · 晃动逗宠/转晕 · 滚轮翻滚 · 静止小憩
        </span>
        <button
          type="button"
          className="pet-roster-toggle"
          onClick={() => setEnabled(!enabled)}
        >
          {enabled ? "暂切系统光标" : "开启桌宠光标"}
        </button>
      </div>
    </aside>
  );
}
