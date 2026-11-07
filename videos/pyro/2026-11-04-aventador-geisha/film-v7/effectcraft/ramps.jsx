// Iteration 7 reel 2: speed ramps baked from RIFE 4x sources (120 fps, clean 2.39 band, 1920x804).
// Sources: ../assets/footage/rife120-wet.mp4 (source 21.6 s onward), rife120-wheel.mp4 (source 34.9 s onward),
// made with rife-ncnn-vulkan 20221029, model rife-v4.6, -n 4x.
// Build:  effectcraft-cli --empty script ramps.jsx --save-as ramps.ecproj
// Render: effectcraft-cli --project ramps.ecproj render --comp "<comp>" --out ../assets/footage/<name>.mp4 --format h264
var FOOT = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/pyro/2026-11-04-aventador-geisha/film-v7/assets/footage/";
var W = 1920, BAND_H = 804, FPS = 30;

function fr(f) { return f / FPS; }

// Time remap from a per-frame speed curve (1 = real time), plus two frames past the end for the blur shutter.
function rampComp(name, file, frames, startSeconds, speedAt) {
  var item = app.project.importFile(new ImportOptions(new File(FOOT + file)));
  var c = app.project.items.addComp(name, W, BAND_H, 1, fr(frames), FPS);
  var l = c.layers.add(item);
  l.timeRemapEnabled = true;
  // Slow motion stretches the clip past its file length; the layer must still run to the comp's end.
  l.outPoint = fr(frames);
  var tr = l.property("ADBE Time Remapping");
  while (tr.numKeys > 0) tr.removeKey(1);
  var t = startSeconds;
  for (var f = 0; f <= frames + 2; f++) {
    tr.setValueAtTime(fr(f), t);
    t += speedAt(f) / FPS;
  }
  var mb = l.property("ADBE Effect Parade").addProperty("CC Force Motion Blur");
  mb.property("Motion Blur Levels").setValue(16);
  mb.property("Override Shutter Angle").setValue(1);
  mb.property("Shutter Angle").setValue(270);
  writeLn(name + ": source " + (startSeconds).toFixed(3) + " -> " + t.toFixed(3) + " s of file time");
  return c;
}

// S1 wet side: 0.6x slow motion, then whips up to 8x over the last 24 frames into the cut (ease-in).
rampComp("Ramp S1 wet", "rife120-wet.mp4", 113, 0, function (f) {
  if (f <= 88) return 0.6;
  var u = Math.min(1, (f - 88) / 24);
  return 0.6 + 7.4 * u * u;
});

// Reel 3 version: 118 frames so the cut lands on Samurai's hit at reel frame 118.
rampComp("Ramp S1 wet 118", "rife120-wet.mp4", 118, 0, function (f) {
  if (f <= 93) return 0.6;
  var u = Math.min(1, (f - 93) / 24);
  return 0.6 + 7.4 * u * u;
});

// Film v7 version: 120 frames (a beat-aligned 1.5 bars at 90 BPM), so the cut lands on film frame 420.
rampComp("Ramp S1 wet 120", "rife120-wet.mp4", 120, 0, function (f) {
  if (f <= 95) return 0.6;
  var u = Math.min(1, (f - 95) / 24);
  return 0.6 + 7.4 * u * u;
});

// S2 wheel: enters at 8x (matching the cut), brakes hard to 0.28x slow motion over 24 frames, then holds.
rampComp("Ramp S2 wheel", "rife120-wheel.mp4", 112, 0.2, function (f) {
  if (f >= 24) return 0.28;
  var u = f / 24;
  return 0.28 + 7.72 * Math.pow(1 - u, 4);
});
