// Iteration 6 intro: glowing arcs draw a ring, the BM logo lands on beat 4 (1.8667 s), then zooms through the camera.
// Build:  effectcraft-cli --empty script intro.jsx --save-as intro.ecproj
// Render: effectcraft-cli --project intro.ecproj render --comp Intro --out ..\assets\footage\intro-logo.mov --format prores --prores 4444 --channels rgba
var W = 1920, H = 1080, FPS = 30, DUR = 3.3;
var BEAT4 = 1.8667, ZOOM_AT = 3.0;
var LOGO = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/pyro/2026-11-04-aventador-geisha/film-v6/assets/brand/logo.png";

var comp = app.project.items.addComp("Intro", W, H, 1, DUR, FPS);

// One ring drawn by a trimmed stroke. offsetFrom/offsetTo spin it while it draws, like the reference Short.
function ring(name, size, width, color, drawFrom, drawTo, offsetFrom, offsetTo) {
  var layer = comp.layers.addShape();
  layer.name = name;
  var group = layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group");
  var contents = group.property("ADBE Vectors Group");
  contents.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([size, size]);
  var stroke = contents.addProperty("ADBE Vector Graphic - Stroke");
  stroke.property("ADBE Vector Stroke Width").setValue(width);
  stroke.property("ADBE Vector Stroke Color").setValue(color);
  var trim = contents.addProperty("ADBE Vector Filter - Trim");
  var end = trim.property("ADBE Vector Trim End");
  end.setValueAtTime(drawFrom, 0);
  end.setValueAtTime(drawTo, 100);
  var offset = trim.property("ADBE Vector Trim Offset");
  offset.setValueAtTime(drawFrom, offsetFrom);
  offset.setValueAtTime(drawTo, offsetTo);
  return layer;
}

// Green bloom under the white line, then the sharp white line on top.
var bloom = ring("Ring bloom", 470, 22, [0.45, 0.97, 0.13], 0.15, BEAT4, -220, 0);
bloom.property("ADBE Effect Parade").addProperty("ADBE Gaussian Blur 2").property(1).setValue(28);
bloom.property("ADBE Transform Group").property("ADBE Opacity").setValue(70);
var outer = ring("Ring outer", 470, 6, [1, 1, 1], 0.15, BEAT4, -220, 0);
outer.property("ADBE Effect Parade").addProperty("ADBE Glo2");
var inner = ring("Ring inner", 410, 3, [1, 1, 1], 0.5, BEAT4, 160, 0);
inner.property("ADBE Transform Group").property("ADBE Opacity").setValue(55);

// The logo lands on beat 4: slight overshoot in scale, quick fade in.
var logoItem = app.project.importFile(new ImportOptions(new File(LOGO)));
var logo = comp.layers.add(logoItem);
logo.name = "BM logo";
var lt = logo.property("ADBE Transform Group");
lt.property("ADBE Scale").setValueAtTime(BEAT4, [125, 125]);
lt.property("ADBE Scale").setValueAtTime(BEAT4 + 0.35, [92, 92]);
lt.property("ADBE Opacity").setValueAtTime(BEAT4 - 0.05, 0);
lt.property("ADBE Opacity").setValueAtTime(BEAT4 + 0.12, 100);
logo.property("ADBE Effect Parade").addProperty("ADBE Glo2");

// Everything rides on one null: a slow push after the logo lands, then a zoom through the camera before the cut.
var cam = comp.layers.addNull();
cam.name = "Camera push";
var ct = cam.property("ADBE Transform Group");
ct.property("ADBE Scale").setValueAtTime(BEAT4, [100, 100]);
ct.property("ADBE Scale").setValueAtTime(ZOOM_AT, [106, 106]);
ct.property("ADBE Scale").setValueAtTime(DUR, [420, 420]);
bloom.parent = cam;
outer.parent = cam;
inner.parent = cam;
logo.parent = cam;

// Fade the whole picture out during the zoom-through so the match cut lands on a clean frame.
var fade = comp.layers.addSolid([0, 0, 0], "Fade", W, H, 1, DUR);
var fo = fade.property("ADBE Transform Group").property("ADBE Opacity");
fo.setValueAtTime(ZOOM_AT + 0.1, 0);
fo.setValueAtTime(DUR, 100);

writeLn("intro built: " + comp.numLayers + " layers, " + DUR + " s");
