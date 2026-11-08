// Whey Doctor "no regrets" reel: a shot-for-shot match of refs/ref.mp4 with our own footage. No logo, as briefed.
// 1080 x 1920, 60 fps, 850 frames (14.167 s). Cut frames were measured on the reference with scdet.
// Footage: media/graded/, made from raw/ by the GPU tone-map + RIFE + grade.js steps described in EDIT.md.
// Build:  effectcraft-cli --gpu --empty script reel.jsx --save-as reel.ecproj
// Render: bash render-gpu.sh reel.ecproj Reel <frames dir> <video.mp4> 60; sound: bash mix.sh <video.mp4> <out.mp4>
var GRADED = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/wheydoctor/2026-11-08-no-regrets/media/graded/";
var W = 1080, H = 1920, FPS = 60, END = 850;
var BLACK = 303, WIDE = 330, DARK = 390, SHELF1 = 618, SHELF2 = 734, DOOR_END = 165;

function fr(f) { return f / FPS; }
function tr(layer) { return layer.property("ADBE Transform Group"); }
function importFoot(name) { return app.project.importFile(new ImportOptions(new File(GRADED + name + ".mp4"))); }

var film = app.project.items.addComp("Reel", W, H, 1, fr(END), FPS);

// One shot: frames inF to outF of the reel play the clip from t0 to t1 seconds, at a constant speed.
// `place` is [scale %, x offset, y offset, rotation] at the start, `to` the same at frame toF (held afterwards).
function segment(name, file, inF, outF, t0, t1, place, to, toF) {
  var frames = outF - inF;
  var holder = app.project.items.addComp(name, W, H, 1, fr(frames), FPS);
  var clip = holder.layers.add(importFoot(file));
  clip.timeRemapEnabled = true;
  clip.outPoint = fr(frames);
  var remap = clip.property("ADBE Time Remapping");
  while (remap.numKeys > 0) remap.removeKey(1);
  for (var f = 0; f <= frames; f++) remap.setValueAtTime(fr(f), t0 + (t1 - t0) * f / frames);
  tr(clip).property("ADBE Position").setValue([W / 2, H / 2]);

  var layer = film.layers.add(holder);
  layer.name = name;
  layer.startTime = fr(inF);
  layer.inPoint = fr(inF);
  layer.outPoint = fr(outF);
  function setPlace(time, p) {
    tr(layer).property("ADBE Scale").setValueAtTime(time, [p[0], p[0]]);
    tr(layer).property("ADBE Position").setValueAtTime(time, [W / 2 + p[1], H / 2 + p[2]]);
    tr(layer).property("ADBE Rotate Z").setValueAtTime(time, p[3]);
  }
  setPlace(fr(inF), place);
  if (to) {
    // Eased so the framing change reads as the camera moving, not as a zoom.
    var steps = toF - inF;
    for (var s = 1; s <= steps; s++) {
      var u = s / steps, e = u * u * (3 - 2 * u);
      setPlace(fr(inF + s), [place[0] + (to[0] - place[0]) * e, place[1] + (to[1] - place[1]) * e, place[2] + (to[2] - place[2]) * e, place[3] + (to[3] - place[3]) * e]);
    }
  }
  return layer;
}

var DOOR = [118, 0, -172, 0];
// Still at the door, slowed down; a0731s starts at source 1.7 s, a0731 at 1.0 s.
segment("1a door", "a0731s", 0, DOOR_END, 0.05, 1.05, DOOR);
// Walking in: the framing relaxes as the camera comes round, so the head leaves the frame top-right as in the reference.
segment("1b inside", "a0731", DOOR_END, BLACK, 1.75, 4.5, DOOR, [105, 0, 0, 0], DOOR_END + 42);
// BLACK to WIDE: nothing but the text.
// Wide shot behind the man, bright, then the hard one-frame drop at DARK and the pull-back to full body. b0708 starts at 0.4 s.
var WIDE_START = [108, 50, 75, 0]; // centres the head where the reference has it, then eases out during the pull-back
segment("2a wide bright", "b0708s", WIDE, DARK, 0.1, 0.7, WIDE_START); // b0708s: RIFE 4x from source 1.3 s, so the 0.6x slow-down has no doubled frames
segment("2b wide dark", "b0708-dark", DARK, SHELF1, 1.65, 8.0, WIDE_START, [100, 0, 0, 0], DARK + 70);
// Two shelf shots, tilted like the reference's diagonal shelves.
segment("3 shelf", "c0713", SHELF1, SHELF2, 0, 1.225, [132, 0, 0, -9]);
segment("4 shelf", "d0719", SHELF2, END, 0, 1.92, [132, 0, 0, 9]);

// The text, on every frame. Two layers so each line lands exactly where the reference's does; 89% wide gives Montserrat
// SemiBold the reference font's proportions (Proxima-style, not free).
function line(str, x, y, widthPercent) {
  var t = film.layers.addText(str);
  var dp = t.property("ADBE Text Properties").property("ADBE Text Document");
  var d = dp.value;
  d.fontSize = 34;
  d.fillColor = [1, 1, 1];
  d.font = "Montserrat SemiBold";
  dp.setValue(d);
  t.inPoint = 0;
  t.outPoint = fr(END);
  tr(t).property("ADBE Position").setValue([x, y]);
  tr(t).property("ADBE Scale").setValue([widthPercent, 100]);
  return t;
}
line("\"the only place that men dont", 535.5, 953, 89);
line("regret on spending money\"", 540.5, 989.5, 89.6);
writeLn("reel built: " + film.numLayers + " layers, " + END + " frames");
