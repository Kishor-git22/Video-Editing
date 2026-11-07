// Film v8: the intro speed ramp, baked from the RIFE 4x wet-pass source (120 fps, clean 2.39 band, 1920x804).
// Source: ../../film-v7/assets/footage/rife120-wet.mp4 (source 21.6 s onward; rife-ncnn-vulkan 20221029, rife-v4.6, 4x).
// Build:  effectcraft-cli --gpu --empty script ramps8.jsx --save-as ramps8.ecproj
// Render: bash render-gpu.sh ramps8.ecproj "Ramp S1 wet 140" <frames dir> ../assets/footage/ramp-s1-wet-140.mp4
var FOOT7 = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/pyro/2026-11-04-aventador-geisha/film-v7/assets/footage/";
var W = 1920, BAND_H = 804, FPS = 30;

function fr(f) { return f / FPS; }

// Time remap from a per-frame speed curve (1 = real time), plus two frames past the end for the blur shutter.
function rampComp(name, file, frames, startSeconds, speedAt) {
  var item = app.project.importFile(new ImportOptions(new File(FOOT7 + file)));
  var c = app.project.items.addComp(name, W, BAND_H, 1, fr(frames), FPS);
  var l = c.layers.add(item);
  l.timeRemapEnabled = true;
  l.outPoint = fr(frames); // slow motion stretches the clip past its file length; the layer must run to the comp's end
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
  writeLn(name + ": file " + startSeconds.toFixed(3) + " -> " + t.toFixed(3) + " s (file is 4.8 s)");
  return c;
}

// 140 frames: it comes out of the dark pass-through on film frame 280 and whips into the wheel on frame 420.
// 0.55x slow motion, then up to 8x over the last 24 frames (ease-in), so the cut hides inside the fast part.
rampComp("Ramp S1 wet 140", "rife120-wet.mp4", 140, 0, function (f) {
  if (f <= 115) return 0.55;
  var u = Math.min(1, (f - 115) / 24);
  return 0.55 + 7.45 * u * u;
});
