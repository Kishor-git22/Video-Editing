// Generic end screen: one card any video can end on (Pyro / BM and Kick Store). No theme, no handle, nothing tied to a
// film: a dark neutral background with slow soft light, the brand logo, the Discord link, and two "watch next" frames
// where YouTube's end-screen video elements go (640 x 360 at centres (1460, 400) and (1460, 800)). 8 s, 1920 x 1080.
// Type: Inter (open licence, the closest free match to Apple's SF Pro; SF Pro's licence only covers Apple-platform UI).
// To brand it for another channel, change LOGO, LOGO_SCALE and LINK below and render again.
// Build:  effectcraft-cli --gpu --empty script endscreen.jsx --save-as endscreen.ecproj
// Render: bash render-gpu.sh endscreen.ecproj "End screen" <frames dir> <repo>/renders/pyro/bumpers/endscreen.mp4
var LOGO = "C:/Users/kisho/Documents/GitHub/Video-Editing/videos/pyro/_bumpers/outro/assets/brand/logo.png"; // 396 x 168
var LOGO_SCALE = 120;
var LINK = "discord.gg/BMTRADES";
var LINK_LABEL = "JOIN THE DISCORD";

var W = 1920, H = 1080, FPS = 30, LEN = 240;
var LEFT_X = 560, SLOT_X = 1460, SLOTS_Y = [400, 800];
var WHITE = [0.96, 0.96, 0.97], GREY = [0.62, 0.63, 0.66], BASE = [0.035, 0.037, 0.043];

function fr(f) { return f / FPS; }
function easeOut(p) { return function (u) { return 1 - Math.pow(1 - u, p); }; }
function ramp(prop, f0, f1, v0, v1, curve) {
  var steps = Math.max(1, f1 - f0);
  for (var i = 0; i <= steps; i++) {
    var u = curve(i / steps);
    var v = v0 instanceof Array ? v0.map(function (a, k) { return a + (v1[k] - a) * u; }) : v0 + (v1 - v0) * u;
    prop.setValueAtTime(fr(f0 + i), v);
  }
}
function fx(layer, match) { return layer.property("ADBE Effect Parade").addProperty(match); }
function tr(layer) { return layer.property("ADBE Transform Group"); }
function shapeLayer(name) {
  var l = comp.layers.addShape();
  l.name = name;
  l.outPoint = fr(LEN);
  return l;
}
function shapeGroup(layer) { return layer.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"); }
function fill(g, color, opacity) {
  var f = g.addProperty("ADBE Vector Graphic - Fill");
  f.property("ADBE Vector Fill Color").setValue(color);
  if (opacity !== undefined) f.property("ADBE Vector Fill Opacity").setValue(opacity);
}
function stroke(g, color, width) {
  var s = g.addProperty("ADBE Vector Graphic - Stroke");
  s.property("ADBE Vector Stroke Width").setValue(width);
  s.property("ADBE Vector Stroke Color").setValue(color);
}
function rect(g, size, roundness) {
  var r = g.addProperty("ADBE Vector Shape - Rect");
  r.property("ADBE Vector Rect Size").setValue(size);
  r.property("ADBE Vector Rect Roundness").setValue(roundness);
  return r;
}
function drawOn(g, f0, f1) { ramp(g.addProperty("ADBE Vector Filter - Trim").property("ADBE Vector Trim End"), f0, f1, 0, 100, easeOut(3)); }
// Everything arrives the same way: a short rise and fade, staggered.
function arrive(layer, pos, inF) {
  ramp(tr(layer).property("ADBE Position"), inF, inF + 12, [pos[0], pos[1] + 18], pos, easeOut(3));
  ramp(tr(layer).property("ADBE Opacity"), inF, inF + 10, 0, 100, easeOut(2));
}
function text(str, font, size, tracking, color, pos, inF) {
  var t = comp.layers.addText(str);
  var dp = t.property("ADBE Text Properties").property("ADBE Text Document");
  var d = dp.value;
  d.fontSize = size;
  d.fillColor = color;
  d.font = font;
  d.tracking = tracking;
  dp.setValue(d);
  t.outPoint = fr(LEN);
  arrive(t, pos, inF); // EffectCraft centres point text on its position
  return t;
}

var comp = app.project.items.addComp("End screen", W, H, 1, fr(LEN), FPS);
comp.layers.addSolid(BASE, "base", W, H, 1, fr(LEN));

// Soft light: two large, heavily blurred neutral pools drifting slowly, so the card is never a dead still.
function pool(name, size, color, opacity, from, to) {
  var l = shapeLayer(name);
  var g = shapeGroup(l);
  g.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue(size);
  fill(g, color);
  fx(l, "Gaussian Blur").property("Blurriness").setValue(220);
  tr(l).property("ADBE Opacity").setValue(opacity);
  tr(l).property("ADBE Position").setValueAtTime(0, from);
  tr(l).property("ADBE Position").setValueAtTime(fr(LEN), to);
}
pool("light, left", [1300, 900], [0.3, 0.32, 0.36], 55, [420, 360], [600, 440]);
pool("light, right", [1100, 800], [0.22, 0.24, 0.28], 40, [1600, 820], [1440, 700]);
var vig = comp.layers.addSolid([0, 0, 0], "vignette", W, H, 1, fr(LEN));
vig.adjustmentLayer = true;
fx(vig, "CC Vignette").property("Amount").setValue(40);

// Left column: logo, a hairline, the link.
var logoItem = app.project.importFile(new ImportOptions(new File(LOGO)));
var logo = comp.layers.add(logoItem);
logo.outPoint = fr(LEN);
tr(logo).property("ADBE Position").setValue([LEFT_X, 430]);
ramp(tr(logo).property("ADBE Scale"), 0, 14, [LOGO_SCALE * 1.12, LOGO_SCALE * 1.12], [LOGO_SCALE, LOGO_SCALE], easeOut(4));
ramp(tr(logo).property("ADBE Opacity"), 0, 8, 0, 100, easeOut(2));
ramp(fx(logo, "Gaussian Blur").property("Blurriness"), 0, 12, 18, 0, easeOut(2));

var rule = shapeLayer("hairline");
var rg = shapeGroup(rule);
rect(rg, [420, 2], 0);
fill(rg, GREY, 60);
tr(rule).property("ADBE Position").setValue([LEFT_X, 580]);
ramp(tr(rule).property("ADBE Scale"), 8, 24, [0, 100], [100, 100], easeOut(3));

text(LINK_LABEL, "Inter", 22, 420, GREY, [LEFT_X, 640], 12);
var pill = shapeLayer("link pill");
var pg = shapeGroup(pill);
rect(pg, [540, 76], 38);
fill(pg, WHITE, 7);
stroke(pg, [0.45, 0.46, 0.5], 1.5);
drawOn(pg, 14, 30);
tr(pill).property("ADBE Position").setValue([LEFT_X, 712]);
text(LINK, "Inter Bold", 32, 30, WHITE, [LEFT_X, 723], 16); // the text's box sits above its baseline: +11 centres it optically

// Right column: heading and the two frames for YouTube's video elements.
text("WATCH NEXT", "Inter Bold", 24, 520, GREY, [SLOT_X, 182], 10);
function slot(name, centre, inF) {
  var l = shapeLayer(name);
  var g = shapeGroup(l);
  rect(g, [640, 360], 16);
  fill(g, [0, 0, 0], 30);
  stroke(g, [0.5, 0.51, 0.55], 2);
  drawOn(g, inF, inF + 16);
  tr(l).property("ADBE Position").setValue(centre);
  ramp(tr(l).property("ADBE Opacity"), inF, inF + 6, 0, 100, easeOut(2));
}
slot("watch next 1", [SLOT_X, SLOTS_Y[0]], 14);
slot("watch next 2", [SLOT_X, SLOTS_Y[1]], 20);
writeLn("end screen built: " + comp.numLayers + " layers, " + LEN + " frames");
