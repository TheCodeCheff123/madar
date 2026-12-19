// Every still on the site. cam = position, at = target, fov in degrees, sky = backdrop [centre, edge].
const key = (c = [1, 1, 1], rim = c) => [
  [-38, 48, 60, 34, 9, c], [60, 30, 26, 70, 5.5, rim], [-95, 5, 22, 90, 6, rim], [0, 84, 120, 10, 5, c], [130, 10, 40, 60, 2.5, rim], [15, -50, 90, 24, 1.6, c], [95, 62, 60, 26, 3, c], [175, 5, 70, 50, 1.2, c],
];
const WARM = [1, 0.86, 0.72], COOL = [0.78, 0.88, 1], RED = [1, 0.52, 0.42], IVORY = [1, 0.95, 0.86];

export const SHOTS = {
  // Full-screen scenes
  "scene-suhail": { watch: "suhail", size: [2240, 1260], cam: [-15, -18, 72], at: [0, 1.5, 0], fov: 26, sky: ["#12493a", "#020a08"], light: key(WARM), run: 0, dof: 0.7, drift: [7, 3, 0] },
  "scene-movement": { watch: "suhail", size: [2240, 1260], cam: [-13, -33, 26], at: [0.5, -6.5, 0.5], fov: 27, sky: ["#0b2b22", "#010403"], light: key(WARM, COOL), run: 0, dof: 0.7, drift: [5, 3, 0] },
  "scene-thurayya": { watch: "thurayya", size: [2240, 1260], cam: [26, -8, 70], at: [0, 1, 0], fov: 25, sky: ["#1c2f86", "#02040f"], light: key(COOL), run: 0, dof: 0.9, drift: [8, 4, 0] },
  "scene-dabaran": { watch: "dabaran", size: [2240, 1260], cam: [-30, 12, 62], at: [0, 0, 0], fov: 26, sky: ["#8a1f12", "#0d0201"], light: key([1, 0.94, 0.9], RED), run: 0, dof: 0.7, drift: [8, 3, 0] },
  "scene-ayyuq": { watch: "ayyuq", size: [2240, 1260], cam: [14, -24, 68], at: [0, 1, 0], fov: 25, sky: ["#a87a48", "#1f1006"], light: key(IVORY), run: 0, dof: 0.7, drift: [8, 4, 0] },
  "scene-case": { watch: "ayyuq", size: [2240, 1260], cam: [62, -40, 34], at: [13, -5, -1], fov: 24, sky: ["#6b4526", "#0c0603"], light: key(IVORY), run: 0, dof: 0.7, focus: [20, -8, 0], drift: [3, 5, 0] },
  // Cut-outs for the collection
  ...Object.fromEntries(["suhail", "thurayya", "dabaran", "ayyuq"].map((w) => [`watch-${w}`, { watch: w, size: [1200, 1500], cam: [-30, -8, 118], at: [0, 0, -6], fov: 35, alpha: true, exposure: 0.85, light: key(w === "thurayya" ? COOL : w === "ayyuq" ? IVORY : WARM), run: 0.9 }])),
  // Details
  "detail-suhail": { watch: "suhail", size: [1600, 1600], cam: [8, -28, 30], at: [0, -9, 0], fov: 21, sky: ["#0b2b22", "#010403"], light: key(WARM, COOL), run: 3, dof: 1.1 },
  "detail-thurayya": { watch: "thurayya", size: [1600, 1600], cam: [-14, 2, 46], at: [1, 5, 3], fov: 22, sky: ["#1c2f86", "#02040f"], light: key(COOL), dof: 1.1 },
  "detail-dabaran": { watch: "dabaran", size: [1600, 1600], cam: [20, 26, 34], at: [2, 5, 1], fov: 23, sky: ["#8a1f12", "#0d0201"], light: key([1, 0.94, 0.9], RED), run: 1, dof: 1.1 },
  "detail-ayyuq": { watch: "ayyuq", size: [1600, 1600], cam: [-24, -14, 44], at: [-7.5, 4.5, 2], fov: 25, sky: ["#a87a48", "#1f1006"], light: key(IVORY), dof: 1.1 },
};

// The same lights, for the live viewer
export const KEY_LIGHT = Object.fromEntries(["suhail", "thurayya", "dabaran", "ayyuq"].map((w) => [w, SHOTS[`watch-${w}`].light]));
