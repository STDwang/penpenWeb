export interface PetCoatMeta {
  label: string;
  animal?: string;
}

export interface PetAnimalMeta {
  kind?: string;
  scale?: number;
  badge?: [number, number, number];
}

export interface PetFrame {
  x: number;
  y: number;
  scale: number;
  away: number;
  hotspot: { x: number; y: number };
  grip?: { x: number; y: number; g: number } | null;
  pose: { root: { yaw: number } };
}

export interface PetHitPayload {
  side: "left" | "right" | "both";
  x: number;
  y: number;
}

export interface PetControllerInstance {
  pointerMove(x: number, y: number, ts: number): void;
  press(btn: "left" | "right" | "both", x: number, y: number, ts: number): void;
  scroll(dx: number, dy: number, ts: number): void;
  grab(spec?: { height?: number; dy?: number }): boolean;
  drop(): void;
  trigger(clip: string): void;
  update(dt: number, now: number): PetFrame;
  pointerLeave(): void;
  setBounds(w: number, h: number): void;
  setScale(scale: number): void;
  setReducedMotion(reduced: boolean): void;
  on(event: "state", cb: (payload: { state: string }) => void): () => void;
  on(event: "hit", cb: (payload: PetHitPayload) => void): () => void;
  attach(target?: Window): () => void;
  readonly state: string;
}

export interface PetRigAPI {
  ELEVATION: number;
  COATS: Record<string, PetCoatMeta>;
  ANIMALS: Record<string, PetAnimalMeta>;
  coat: string;
  readonly animal: string;
  draw(
    ctx: CanvasRenderingContext2D,
    pose: unknown,
    opts?: {
      x?: number;
      y?: number;
      scale?: number;
      shadow?: boolean;
      outline?: boolean;
      fx?: boolean;
      coat?: string;
      view?: [number, number, number, number];
    },
  ): unknown;
}

export interface PetClipsAPI {
  animal: string;
  clips: Record<
    string,
    { pose: (t: number, yaw?: number) => { root: { yaw: number } } }
  >;
}

export interface PetControllerFactory {
  create(opts: {
    x: number;
    y: number;
    scale: number;
    reducedMotion?: boolean;
  }): PetControllerInstance;
}

export interface PetEngineBundle {
  CatPose: unknown;
  CatRig: PetRigAPI;
  CatClips: PetClipsAPI;
  CatController: PetControllerFactory;
}

export function getPetEngine(): PetEngineBundle;
