// Thumbnail background, car cut-out and the four showcase stills, from the film's own clips and grades (2026-12-12).
// Runs on a copy of the built film project (it needs the frozen "car shot-05" Object Matte):
//   copy film.ecproj -> stills.ecproj; effectcraft-cli --gpu stills.ecproj script stills.jsx --save-as stills.ecproj
// Each still is a one-frame 4K comp; times are seconds into media/clips4k, the sharpest frame in each window (blurdetect).
// Grades are the film's per-scene grades (G in film-v11.jsx); the night stars shot is ungraded, as in the film.
var W = 3840, H = 2160;
var G = { s2: [1.25, -0.144], s3: [1.106, -0.014], s5: [1.25, -0.014] };
var STILLS = [
  ["still 1 hero", "shot-05.mp4", 0.983, G.s5],
  ["still 2 doors", "shot-02.mp4", 1.35, G.s3],
  ["still 3 stars", "shot-06.mp4", 0.667, null],
  ["still 4 wing", "shot-04.mp4", 2.933, G.s2],
  // 2026-12-13, the user: a card picture other than the hero (the thumbnail's frame); the night side profile.
  ["still 5 profile", "shot-05.mp4", 1.933, G.s5]
];
// The film's "car shot-05" matte was prompted at frame 100 and chipped the wheels by frame 59, so the hero frame gets its
// own matte comp, prompted on that frame (stills-matte.txt).
var HERO_CAR = ["thumb car", "thumb matte", 0.983, G.s5];

function fx(l, match) { return l.property("ADBE Effect Parade").addProperty(match); }
function grade(l, g) {
  var c = g[0], b = g[1], lv = fx(l, "Levels");
  if (b < 0) { lv.property("Input Black").setValue(-b / c); lv.property("Input White").setValue((1 - b) / c); }
  else { lv.property("Output Black").setValue(b); lv.property("Input White").setValue(1 / c); }
  fx(l, "Hue/Saturation").property("Master Saturation").setValue(Math.round((1 / c - 1) * 100));
}
function find(name) {
  for (var i = 1; i <= app.project.numItems; i++) if (app.project.item(i).name == name) return app.project.item(i);
  throw new Error("no project item " + name);
}
function still(spec, choke) {
  var c = app.project.items.addComp(spec[0], W, H, 1, 1 / 30, 30);
  var l = c.layers.add(find(spec[1]));
  l.startTime = -spec[2];
  l.property("ADBE Transform Group").property("ADBE Position").setValue([W / 2, H / 2]);
  if (choke) {
    var m = fx(l, "Matte Choker");
    m.property("Geometric Softness 1").setValue(2); m.property("Choke 1").setValue(10); m.property("Gray Level Softness 1").setValue(40);
    m.property("Geometric Softness 2").setValue(0); m.property("Choke 2").setValue(0); m.property("Gray Level Softness 2").setValue(100);
  }
  if (spec[3]) grade(l, spec[3]);
}
var mc = app.project.items.addComp("thumb matte", W, H, 1, 3.4, 60);
mc.layers.add(find("shot-05.mp4")).property("ADBE Transform Group").property("ADBE Position").setValue([W / 2, H / 2]);
for (var i = 0; i < STILLS.length; i++) still(STILLS[i], false);
still(HERO_CAR, true);
