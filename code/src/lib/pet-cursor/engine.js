import "./core/pose.js";
import "./core/surfaceMarkings.js";
import "./core/rig.js";
import "./animations/clips.js";
import "./animals/index.js";
import "./core/controller.js";

export function getPetEngine() {
  return {
    CatPose: globalThis.CatPose,
    CatRig: globalThis.CatRig,
    CatClips: globalThis.CatClips,
    CatController: globalThis.CatController,
  };
}
