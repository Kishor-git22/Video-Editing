// Neon saber ring for the wheel portal. The SAM 2 wheel matte also holds part of the bumper, so the circle follows the
// hub position read off the wheel frames instead: x = 730 - 3.4 px per frame from S2 frame 57, y = 600 in the band.
// Run after reel2.jsx, mattes2.txt and plate-track.jsx: effectcraft-cli --project reel2.ecproj script wheel-ring.jsx --save
var DATA = [[169,733.4,738],[170,730,738],[171,726.6,738],[172,723.2,738],[173,719.8,738],[174,716.4,738],[175,713,738],[176,709.6,738],[177,706.2,738],[178,702.8,738],[179,699.4,738],[180,696,738],[181,692.6,738],[182,689.2,738],[183,685.8,738],[184,682.4,738],[185,679,738],[186,675.6,738],[187,672.2,738],[188,668.8,738],[189,665.4,738],[190,662,738],[191,658.6,738],[192,655.2,738],[193,651.8,738],[194,648.4,738],[195,645,738],[196,641.6,738],[197,638.2,738],[198,634.8,738],[199,631.4,738],[200,628,738],[201,624.6,738],[202,621.2,738],[203,617.8,738],[204,614.4,738],[205,611,738],[206,607.6,738],[207,604.2,738],[208,600.8,738],[209,597.4,738],[210,594,738],[211,590.6,738],[212,587.2,738],[213,583.8,738],[214,580.4,738],[215,577,738],[216,573.6,738]];

var FPS = 30, DIAMETER = 400, COLOR = [1, 0.55, 0.1];
function byName(collection, count, name) { for (var i = 1; i <= count; i++) { if (collection(i).name === name) return collection(i); } return null; }
var reel = byName(function (i) { return app.project.item(i); }, app.project.numItems, "Reel2");
var under = byName(function (i) { return reel.layer(i); }, reel.numLayers, "2 wheel holed");
function key(prop, f, v) { prop.setValueAtTime(f / FPS, v); }

var ring = reel.layers.addShape();
ring.name = "2 neon saber ring";
ring.inPoint = DATA[0][0] / FPS;
ring.outPoint = (DATA[DATA.length - 1][0] + 1) / FPS;
var contents = ring.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group");
contents.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([DIAMETER, DIAMETER]);
var outer = contents.addProperty("ADBE Vector Graphic - Stroke");
outer.property("ADBE Vector Stroke Width").setValue(12);
outer.property("ADBE Vector Stroke Color").setValue(COLOR);
var core = contents.addProperty("ADBE Vector Graphic - Stroke");
core.property("ADBE Vector Stroke Width").setValue(3);
core.property("ADBE Vector Stroke Color").setValue([1, 0.95, 0.85]);
var trim = contents.addProperty("ADBE Vector Filter - Trim");

// Draws on over the first beat, pulses on the next two, charges, then bursts outward as the rim flies off.
var t0 = DATA[0][0];
for (var k = 0; k <= 10; k++) key(trim.property("ADBE Vector Trim End"), t0 + k, 100 * (1 - Math.pow(1 - k / 10, 3)));
key(trim.property("ADBE Vector Trim Offset"), t0, -90);
key(trim.property("ADBE Vector Trim Offset"), t0 + 10, 0);
var t = ring.property("ADBE Transform Group");
for (var n = 0; n < DATA.length; n++) key(t.property("ADBE Position"), DATA[n][0], [DATA[n][1], DATA[n][2]]);
var OPACITY = [[169, 100], [180, 100], [182, 55], [183, 100], [193, 45], [196, 45], [197, 100], [205, 50], [211, 100], [216, 0]];
for (var o = 0; o < OPACITY.length; o++) key(t.property("ADBE Opacity"), OPACITY[o][0], OPACITY[o][1]);
var SCALE = [[169, 100], [205, 100], [211, 112], [216, 175]];
for (var s = 0; s < SCALE.length; s++) key(t.property("ADBE Scale"), SCALE[s][0], [SCALE[s][1], SCALE[s][1]]);
function glow(radius, intensity) {
  var g = ring.property("ADBE Effect Parade").addProperty("Glow");
  g.property("Glow Threshold").setValue(10);
  g.property("Glow Radius").setValue(radius);
  g.property("Glow Intensity").setValue(intensity);
  g.property("Glow Colors").setValue(2);
  g.property("Color A").setValue(COLOR);
  g.property("Color B").setValue(COLOR);
}
glow(16, 1.6);
glow(55, 1.0);
ring.moveBefore(under);
writeLn("wheel ring: " + DATA.length + " position keys");
