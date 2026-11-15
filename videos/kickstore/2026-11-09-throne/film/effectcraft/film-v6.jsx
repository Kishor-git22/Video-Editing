// KICK STORE "THRØNE" film, iteration 6: v5 with the logo zoom-through as one continuous push (feathered window, speed
// blur) and a new end card in the brand colours (see the end card section).
// KICK STORE "THRØNE" film, iteration 5: v4 with the wheel (0:25) and the logo (0:45) rebuilt after the two tutorials the user
// picked: the rim-reveal (Ramocrafts) and the zoom through an object (Justin Odisho). Everything else is v4.
// KICK STORE "THRØNE" film, iteration 4: v3 with the user's four fixes. (1) The game's loading spinner (clip 07 from 1.90 s,
// also near the ends of 08 and 17) is cut: the title shot starts 0.1 s earlier and those clean ranges end before it.
// (2) The pop-out car breaks out of the bottom bar only, so the rear wing no longer leaves fragments on the top bar.
// (3) The wheel portal follows Geisha: a big side-on wheel (clip 03, tracked per frame), the iris fills the rim and holds
// the night shot readable, then the dive. (4) The logo: the Glow Lights shot starts full-screen and pulls back into the
// THRØNE plaque (a pill matching it, on the measured track), instead of a 1810 % blur into an oval.
// Iteration 3: v2 (film4k.jsx) plus the Geisha v11 world swap after the katana (beats 52-56):
// the katana now reveals clip 11 (clip 19's smoke cut the bottom off its matte), and that car is a SAM cut-out that holds
// still while the world behind it changes on beats 52, 53 and 54 (clip 08 empty street, 02 wet city street, 09 wet lot;
// their own car sits fully behind the cut-out), then it drops out
// with echo trails on beat 54.6 and the pop-out lands on 56 as before. Mattes: mattes-v3.txt. Everything else is v2.
// KICK STORE "THRØNE" film, full width, 3840 x 2160, 30 fps, 60 s. Clips come from prep4k.js: overlays cropped, upscaled once on the GPU.
// Music: ANGELPLAYA - PSYCHOPATHIC [NCS], 145 BPM, from track 6.931 s: beat n is at n * 12.4138 frames, the drop on beat 32.
// The user's transitions from the BM film: 1 speed-ramp match cut, 2 wheel portal, 3 katana, 4 plate loop, 5 slide-in, 7 rotation match,
// 8 speed ramps on the beat, 9 3D pop-out, 10 beat kicks, 11 accelerating cuts, 12 cut to black, 21 whip pan. Marked T1, T2... below.
// Build: effectcraft-cli --gpu --empty script film4k.jsx --save-as film4k.ecproj, then the Object Matte in mattes4k.txt.
var CLIPS = "F:/claude-render/ks/clips4k/";
var W = 3840, H = 2160, FPS = 30, END = 1800;
var RANGE = { "02": [0.9, 4.2], "03": [1.9, 6.0], "04": [0.6, 6.0], "05": [0.5, 4.5], "06": [0.8, 5.0], "07": [0, 1.9], "08": [0.5, 4.25], "09": [1.0, 6.5], "10": [0.2, 7.6], "11": [0.2, 7.4], "13": [0, 6], "14": [0, 6], "15": [0, 6], "16": [0, 6], "17": [0, 4.75], "18": [0.2, 3.3], "19": [0.8, 6.8] };
var AMBER = [1, 0.62, 0.12], WHITE = [0.97, 0.97, 0.98], RED = [1, 0.13, 0.1], DIM = 36;

function n(b) { return Math.round(b * 12.4138); }
function fr(f) { return f / FPS; }
function easeIn(p) { return function (u) { return Math.pow(u, p); }; }
function easeOut(p) { return function (u) { return 1 - Math.pow(1 - u, p); }; }
function fx(l, match) { return l.property("ADBE Effect Parade").addProperty(match); }
function tr(l) { return l.property("ADBE Transform Group"); }
function ramp(prop, f0, f1, v0, v1, curve) {
  var steps = Math.max(1, f1 - f0);
  for (var i = 0; i <= steps; i++) {
    var u = curve(i / steps);
    prop.setValueAtTime(fr(f0 + i), v0 instanceof Array ? [v0[0] + (v1[0] - v0[0]) * u, v0[1] + (v1[1] - v0[1]) * u] : v0 + (v1 - v0) * u);
  }
}
var film = app.project.items.addComp("Film", W, H, 1, fr(END), FPS);
var items = {};
function item(id) {
  if (!items[id]) items[id] = app.project.importFile(new ImportOptions(new File(CLIPS + "c" + id + ".mp4")));
  return items[id];
}
// Plays a clip from t (seconds after the toast) in its own comp. speedAt(i, frames) gives the speed for frame i. Running out of a clip's clean range stops the build.
function holder(name, id, frames, t, speedAt) {
  var c = app.project.items.addComp(name, W, H, 1, fr(frames), FPS);
  var l = c.layers.add(item(id));
  l.timeRemapEnabled = true;
  l.outPoint = fr(frames);
  var r = l.property("ADBE Time Remapping");
  while (r.numKeys > 0) r.removeKey(1);
  var pos = t;
  if (pos < RANGE[id][0]) throw new Error(name + " starts before the clean range");
  for (var i = 0; i <= frames; i++) {
    r.setValueAtTime(fr(i), pos - RANGE[id][0]);
    pos += speedAt(i, frames) / FPS;
  }
  if (pos > RANGE[id][1] + 0.02) throw new Error(name + " runs to " + pos.toFixed(2) + ", past " + RANGE[id][1]);
  tr(l).property("ADBE Position").setValue([W / 2, H / 2]);
  return c;
}
function constant(s) { return function () { return s; }; }
// T1: fast into the cut, or fast out of it.
function surge(s, last, first) {
  return function (i, frames) {
    var left = frames - i, m = 1;
    if (last && left < last) m += 3.2 * Math.pow(1 - left / last, 2);
    if (first && i < first) m += 3.2 * Math.pow(1 - i / first, 2);
    return s * m;
  };
}
// T8: every kick surges, then the shot eases off to almost still.
function onTheBeat(fast, slow, f0) {
  return function (i) {
    var b = (f0 + i) / 12.4138, u = b - Math.floor(b);
    return slow + (fast - slow) * Math.pow(1 - u, 2);
  };
}
function shot(id, f0, f1, t, speedAt, extra) {
  var c = holder(id + " @" + f0, id, f1 - f0 + (extra || 0), t, speedAt);
  var l = film.layers.add(c);
  l.name = id + " @" + f0;
  l.startTime = fr(f0);
  l.inPoint = fr(f0);
  l.outPoint = fr(f1 + (extra || 0));
  tr(l).property("ADBE Position").setValue([W / 2, H / 2]);
  return l;
}
// T10: a punch on each listed beat.
function kicks(l, beats, amount, f0, f1) {
  for (var f = f0; f <= f1; f++) {
    var s = 100;
    for (var i = 0; i < beats.length; i++) {
      var d = f - n(beats[i]);
      if (d >= 0 && d < 7) s += amount * (1 - easeOut(2.5)(d / 7));
    }
    tr(l).property("ADBE Scale").setValueAtTime(fr(f), [s, s]);
  }
}
function tile(l, all) {
  var m = fx(l, "ADBE Tile");
  m.property("Output Width").setValue(300);
  m.property("Output Height").setValue(all ? 300 : 100);
  m.property("Mirror Edges").setValue(1);
}
function blurLine(l) {
  var d = fx(l, "Directional Blur");
  d.property("Direction").setValue(90);
  return d.property("Blur Length");
}
// T21 whip pan.
function whipOut(l, f, dir) {
  tile(l);
  ramp(blurLine(l), f - 6, f, 0, 680, easeIn(1.6));
  ramp(tr(l).property("ADBE Position"), f - 6, f, [W / 2, H / 2], [W / 2 + dir * 1800, H / 2], easeIn(3));
}
function whipIn(l, f, dir) {
  tile(l);
  ramp(blurLine(l), f, f + 7, 680, 0, easeOut(1.4));
  ramp(tr(l).property("ADBE Position"), f, f + 7, [W / 2 - dir * 1800, H / 2], [W / 2, H / 2], easeOut(3));
}
// T5 slide-in: the next shot slides over the last and lands with a small shake.
function slideIn(l, f, dir) {
  ramp(tr(l).property("ADBE Position"), f - 1, f + 6, [W / 2 + dir * 3000, H / 2], [W / 2, H / 2], easeOut(3));
  ramp(blurLine(l), f - 1, f + 7, 320, 0, easeOut(2));
  var shake = [[1, -0.6], [-0.8, 0.7], [0.6, 0.5], [-0.4, -0.4], [0.2, 0.2]];
  for (var k = 0; k < shake.length; k++) tr(l).property("ADBE Position").setValueAtTime(fr(f + 7 + k), [W / 2 + 26 * shake[k][0], H / 2 + 16 * shake[k][1]]);
  tr(l).property("ADBE Position").setValueAtTime(fr(f + 12), [W / 2, H / 2]);
}
// T7 rotation match: the frame turns with the orbit and blurs into a spin; the next shot unwinds from it.
function spinBlur(l) {
  var r = fx(l, "CC Radial Blur");
  r.property("Type").setValue(4);
  r.property("Quality").setValue(100);
  r.property("Center").setValue([W / 2, H / 2]);
  return r.property("Amount");
}
function spinOut(l, f) {
  tile(l, true);
  ramp(spinBlur(l), f - 8, f, 0, 60, easeIn(2));
  ramp(tr(l).property("ADBE Rotate Z"), f - 8, f, 0, 42, easeIn(3));
}
function spinIn(l, f) {
  tile(l, true);
  ramp(spinBlur(l), f, f + 8, 60, 0, easeOut(2));
  ramp(tr(l).property("ADBE Rotate Z"), f, f + 8, -42, 0, easeOut(3));
}
function addText(str, font, size, tracking, color, x, y, inF, outF, shadow) {
  var t = film.layers.addText(str);
  var dp = t.property("ADBE Text Properties").property("ADBE Text Document");
  var d = dp.value;
  d.fontSize = size; d.fillColor = color; d.font = font; d.tracking = tracking;
  dp.setValue(d);
  t.inPoint = fr(inF);
  t.outPoint = fr(outF);
  tr(t).property("ADBE Position").setValue([x, y]);
  if (shadow !== false) {
    var s = fx(t, "ADBE Drop Shadow");
    s.property("Opacity").setValue(90); s.property("Distance").setValue(3); s.property("Softness").setValue(24); s.property("Shadow Color").setValue([0, 0, 0]);
  }
  return t;
}
function shapeLayer(comp, name) { var l = comp.layers.addShape(); l.name = name; return l; }
function group(l) { return l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"); }
function path(c, pts, closed) { var sh = new Shape(); sh.vertices = pts; sh.closed = closed; c.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(sh); }
function fill(c, color) { c.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(color); }
function stroke(c, color, w) { var s = c.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Width").setValue(w); s.property("ADBE Vector Stroke Color").setValue(color); return s; }
function glow(l, radius, intensity, color) {
  var g = fx(l, "Glow");
  g.property("Glow Threshold").setValue(10); g.property("Glow Radius").setValue(radius); g.property("Glow Intensity").setValue(intensity);
  g.property("Glow Colors").setValue(2); g.property("Color A").setValue(color); g.property("Color B").setValue(color);
}
function solid(color, name, w, h, inF, outF, pos) {
  var l = film.layers.addSolid(color, name, w, h, 1, fr(END));
  l.inPoint = fr(inF); l.outPoint = fr(outF);
  if (pos) tr(l).property("ADBE Position").setValue(pos);
  return l;
}

// ================================================================== the build, beats 0-32
var title0 = n(8);
shot("08", 0, n(8), 0.74, constant(1));                       // the empty street; the car tears through on beat 4
shot("07", n(8), n(12), 0.2, constant(1));                    // driving away; ends at 1.87 s, before the loading spinner (1.90 s)
shot("05", n(12), n(16), 1.2, surge(1, 9));                   // T1 speed-ramp match cut into the same orbit direction
var s02 = shot("02", n(16), n(20), 1.4, surge(1, 0, 9));
whipOut(s02, n(20), -1);                                      // T21
var s03 = shot("03", n(20), n(24), 2.0, constant(1.1), 8);
whipIn(s03, n(20), -1);
var s09 = shot("09", n(24), n(28), 2.2, constant(1.1));
slideIn(s09, n(24), 1);                                       // T5
spinOut(s09, n(28));                                          // T7
var s04 = shot("04", n(28), n(31), 1.0, constant(1.1));
spinIn(s04, n(28));
// Beat 31-32: T12 cut to black, the name alone, then the drop.

// ================================================================== the drop, beats 32-64
var d1 = shot("19", n(32), n(36), 1.0, onTheBeat(2.1, 0.45, n(32)));   // T8
kicks(d1, [32, 33, 34, 35], 3.5, n(32), n(36));                        // T10
var d2 = shot("11", n(36), n(40), 1.0, onTheBeat(1.8, 0.4, n(36)));
kicks(d2, [36, 37, 38, 39], 3, n(36), n(40));
var d3 = shot("18", n(40), n(41), 0.4, constant(1.2));
// T11: the cuts speed up into the katana.
var cuts = [[41, 43, "06", 1.2], [43, 45, "03", 4.0], [45, 46, "09", 4.6], [46, 47, "05", 2.6], [47, 47.5, "02", 2.8], [47.5, 48, "11", 3.0], [48, 48.5, "19", 3.3]];
for (var ci = 0; ci < cuts.length; ci++) shot(cuts[ci][2], n(cuts[ci][0]), n(cuts[ci][1]), cuts[ci][3], constant(1.1));
// T3 katana on beat 49: the last shot is cut along the slash and its halves slide apart over the next.
var SLASH = n(49), ANG = -31 * Math.PI / 180, DIR = [Math.cos(ANG), Math.sin(ANG)], UP = [Math.sin(ANG), -Math.cos(ANG)];
shot("06", n(48.5), SLASH, 3.2, constant(1.2));
var under = shot("11", SLASH, n(52), 2.4, onTheBeat(1.9, 0.45, SLASH));
kicks(under, [50, 51], 3, SLASH, n(52));
function half(name, normal) {
  var c = app.project.items.addComp(name, W, H, 1, fr(13), FPS);
  var hold = c.layers.add(holder(name + " shot", "06", 13, 3.2 + (SLASH - n(48.5)) * 1.2 / FPS, constant(1.2)));
  tr(hold).property("ADBE Position").setValue([W / 2, H / 2]);
  var m = shapeLayer(c, "half matte");
  var g = group(m);
  var a = [-5200 * DIR[0], -5200 * DIR[1]], b = [5200 * DIR[0], 5200 * DIR[1]];
  path(g, [a, b, [b[0] + 5200 * normal[0], b[1] + 5200 * normal[1]], [a[0] + 5200 * normal[0], a[1] + 5200 * normal[1]]], true);
  fill(g, [1, 1, 1]);
  tr(m).property("ADBE Position").setValue([W / 2, H / 2]);
  hold.setTrackMatte(m, TrackMatteType.ALPHA);
  m.enabled = false;
  var l = film.layers.add(c);
  l.name = name;
  l.startTime = fr(SLASH);
  l.inPoint = fr(SLASH);
  l.outPoint = fr(SLASH + 13);
  var along = normal === UP ? 1 : -1;
  ramp(tr(l).property("ADBE Position"), SLASH, SLASH + 12, [W / 2, H / 2], [W / 2 + 1500 * normal[0] + 440 * DIR[0] * along, H / 2 + 1500 * normal[1] + 440 * DIR[1] * along], easeIn(1.6));
}
half("katana upper", UP);
half("katana lower", [-UP[0], -UP[1]]);
var streak = shapeLayer(film, "katana streak");
var sg = group(streak);
path(sg, [[-2700 * DIR[0], -2700 * DIR[1]], [2700 * DIR[0], 2700 * DIR[1]]], false);
var outer = stroke(sg, AMBER, 28);
stroke(sg, WHITE, 8);
var trim = sg.addProperty("ADBE Vector Filter - Trim");
streak.inPoint = fr(SLASH - 4);
streak.outPoint = fr(SLASH + 8);
tr(streak).property("ADBE Position").setValue([W / 2, H / 2]);
ramp(trim.property("ADBE Vector Trim End"), SLASH - 4, SLASH, 0, 100, easeIn(1.5));
ramp(trim.property("ADBE Vector Trim Start"), SLASH + 1, SLASH + 7, 0, 100, easeIn(2));
ramp(outer.property("ADBE Vector Stroke Width"), SLASH, SLASH + 3, 28, 80, easeOut(2));
glow(streak, 40, 2.5, AMBER);
glow(streak, 180, 1.4, [1, 0.7, 0.4]);

// World swap (Geisha v11 0:23-0:25), beats 52-56: the car stays, the world behind it changes on each beat, then it drops out.
// The cut-out continues clip 11 at 1x from where the speed-ramped shot above ends (clip time 3.549 s, file frame 100).
var SW = [n(52), n(53), n(54)], SW_END = n(56), EXIT = n(54.6), SWAP_T = 3.5333;
shot("08", SW[0], SW[1], 1.1, constant(1));                   // the empty street
shot("02", SW[1], SW[2], 3.0, constant(1));                   // wet city street, its car behind the cut-out
shot("09", SW[2], SW_END, 3.7, constant(1));                  // wet lot, its car behind the cut-out until the drop-out
var swapComp = app.project.items.addComp("Swap car", W, H, 1, fr(EXIT + 11 - SW[0]), FPS);
var swapClip = swapComp.layers.add(item("11"));
swapClip.startTime = -(SWAP_T - RANGE["11"][0]);
swapClip.outPoint = fr(EXIT + 11 - SW[0]);
tr(swapClip).property("ADBE Position").setValue([W / 2, H / 2]);
var swapCar = film.layers.add(swapComp);
swapCar.name = "swap car";
swapCar.startTime = fr(SW[0]);
swapCar.inPoint = fr(SW[0]);
swapCar.outPoint = fr(EXIT + 11);
var choke = fx(swapCar, "Matte Choker");
choke.property("Geometric Softness 1").setValue(2); choke.property("Choke 1").setValue(10); choke.property("Gray Level Softness 1").setValue(40);
choke.property("Geometric Softness 2").setValue(0); choke.property("Choke 2").setValue(0); choke.property("Gray Level Softness 2").setValue(100);
var echo = fx(swapCar, "Echo");
echo.property("Echo Time (seconds)").setValue(-0.0333);
echo.property("Decay").setValue(0.62);
echo.property("Echo Operator").setValue(5);
echo.property("Number Of Echoes").setValueAtTime(fr(EXIT - 1), 0);
echo.property("Number Of Echoes").setValueAtTime(fr(EXIT), 6);
// It drives off upward (forward, seen from behind): the car runs past the top of the frame, so dropping it would show
// that straight frame edge; going up, that edge leaves first and the rounded rear trails. Echo alone showed no trail here.
ramp(tr(swapCar).property("ADBE Position"), EXIT, EXIT + 10, [W / 2, H / 2], [W / 2, H / 2 - 2600], easeIn(2));
var exitBlur = fx(swapCar, "Directional Blur");
exitBlur.property("Direction").setValue(0);
ramp(exitBlur.property("Blur Length"), EXIT, EXIT + 6, 0, 420, easeIn(1.6));
for (var sw = 0; sw < SW.length; sw++) {
  var fl = solid([1, 1, 1], "swap flash", W, H, SW[sw], SW[sw] + 3);
  ramp(tr(fl).property("ADBE Opacity"), SW[sw], SW[sw] + 2, 30, 0, easeOut(2));
}

// T9 3D pop-out, beats 56-60: 2.39 bars slide in and the car breaks out over them. The cut-out holder's matte is made by mattes4k.txt.
var POP = n(56), POP_END = n(60), POP_T = 3.2, POP_SCALE = 124;
var popFull = shot("10", POP, POP_END, POP_T, constant(1));
tr(popFull).property("ADBE Scale").setValue([POP_SCALE, POP_SCALE]);
var BAR = 277;
var barTop = solid([0, 0, 0], "pop bar top", W, BAR, POP, POP_END);
var barBot = solid([0, 0, 0], "pop bar bottom", W, BAR, POP, POP_END);
ramp(tr(barTop).property("ADBE Position"), POP, POP + 7, [W / 2, -BAR / 2], [W / 2, BAR / 2], easeOut(3));
ramp(tr(barBot).property("ADBE Position"), POP, POP + 7, [W / 2, H + BAR / 2], [W / 2, H - BAR / 2], easeOut(3));
var popComp = app.project.items.addComp("Pop car", W, H, 1, fr(POP_END - POP), FPS);
var popClip = popComp.layers.add(item("10"));
popClip.startTime = -(POP_T - RANGE["10"][0]);
popClip.outPoint = fr(POP_END - POP);
tr(popClip).property("ADBE Position").setValue([W / 2, H / 2]);
var popCar = film.layers.add(popComp);
popCar.name = "pop car";
popCar.startTime = fr(POP);
popCar.inPoint = fr(POP);
popCar.outPoint = fr(POP_END);
tr(popCar).property("ADBE Scale").setValue([POP_SCALE, POP_SCALE]);
tr(popCar).property("ADBE Position").setValue([W / 2, H / 2]);
// The car breaks out of the bottom bar only: above the top bar's edge the cut-out is hidden, so the thin rear wing
// (which the matte only partly caught) never leaves fragments on the top bar.
var popLimit = solid([1, 1, 1], "pop limit", W, H - BAR, POP, POP_END, [W / 2, BAR + (H - BAR) / 2]);
popCar.setTrackMatte(popLimit, TrackMatteType.ALPHA);
popLimit.enabled = false;
popLimit.moveBefore(popCar);

// v5 wheel, after the rim-reveal tutorial the user picked (Ramocrafts): clip 03's front wheel, side-on. On beat 60 the shot
// opens zoomed deep into the empty rim hole, which shows the pop-out shot (clip 10) carrying on; the camera eases back out
// to 130 %; the masked rim rolls in from off-frame right, spinning with motion blur, and seats into the wheel on beat 62;
// hold, then a hard cut on beat 64 to the light modes. Built flat (nested comps go blocky when scaled). Hub track: HUB.
var HUB = [[3132,1272],[3132,1276],[3132,1280],[3128,1288],[3128,1292],[3124,1304],[3124,1308],[3120,1312],[3116,1320],[3112,1328],[3108,1332],[3104,1336],[3100,1340],[3092,1348],[3088,1352],[3084,1356],[3080,1360],[3072,1372],[3068,1376],[3060,1380],[3056,1384],[3044,1392],[3032,1400],[3032,1400],[3016,1408],[3008,1412],[3000,1416],[2988,1424],[2980,1428],[2972,1432],[2964,1436],[2948,1440],[2940,1444],[2928,1448],[2920,1452],[2900,1456],[2892,1460],[2880,1460],[2872,1464],[2852,1468],[2840,1468],[2828,1468],[2816,1468],[2792,1472],[2780,1472],[2768,1472],[2756,1472],[2744,1472],[2744,1472],[2744,1472]];
var WHEEL_IN = n(60), WHEEL_OUT = n(64), WZ = 1.3, WP0 = [W / 2 - 500, H / 2 - 250], RIM_D = 330, S0 = 15;
var PULL_END = n(61.5), ROLL_IN = n(61), SEAT = n(62), ROLL_X = 1400;
function hub(f) { return HUB[Math.max(0, Math.min(HUB.length - 1, f - WHEEL_IN))]; }
// Camera: scale and the hub's place on screen. Starts with the hole centred and 15x (it covers the frame), ends at the
// v4 framing (130 %, wheel right of centre). Exponential scale so the pull reads even.
function cam(f) {
  var hb = hub(f), fin = [WP0[0] + WZ * (hb[0] - W / 2), WP0[1] + WZ * (hb[1] - H / 2)];
  var e = f >= PULL_END ? 1 : easeOut(2.2)((f - WHEEL_IN) / (PULL_END - WHEEL_IN));
  var s = WZ * Math.pow(S0 / WZ, 1 - e);
  var at = [W / 2 + (fin[0] - W / 2) * e, H / 2 + (fin[1] - H / 2) * e];
  return { s: s, hub: at, pos: [at[0] - s * (hb[0] - W / 2), at[1] - s * (hb[1] - H / 2)] };
}
// Under the hole: the pop-out shot carries on (same clip, time and framing as popFull, without the bars).
var underPop = shot("10", WHEEL_IN, SEAT + 2, POP_T + (WHEEL_IN - POP) / FPS, constant(1));
tr(underPop).property("ADBE Scale").setValue([POP_SCALE, POP_SCALE]);
function circleMatte(name) {
  var l = shapeLayer(film, name);
  var c = group(l);
  c.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([RIM_D, RIM_D]);
  fill(c, [1, 1, 1]);
  fx(l, "Gaussian Blur").property("Blurriness").setValue(3);
  l.inPoint = fr(WHEEL_IN); l.outPoint = fr(WHEEL_OUT);
  return l;
}
// The car with the rim cut out.
var WHEEL = shot("03", WHEEL_IN, WHEEL_OUT, 4.35, constant(1));
var holeM = circleMatte("rim hole");
// The rim alone, rolling in.
var RIM = shot("03", WHEEL_IN, WHEEL_OUT, 4.35, constant(1));
RIM.name = "rim";
var rimM = circleMatte("rim matte");
// Hidden until it starts rolling: while the camera is still deep in the hole, the rim is far bigger than any off-frame offset.
RIM.inPoint = fr(ROLL_IN);
rimM.inPoint = fr(ROLL_IN);
var spin = fx(RIM, "CC Radial Blur");
spin.property("Type").setValue(4);
spin.property("Quality").setValue(100);
RIM.motionBlur = true;
film.motionBlur = true;
film.shutterAngle = 180;
var R_SCREEN = RIM_D / 2 * WZ;
for (var wf = WHEEL_IN; wf <= WHEEL_OUT; wf++) {
  var c0 = cam(wf), hb = hub(wf), t = fr(wf);
  tr(WHEEL).property("ADBE Position").setValueAtTime(t, c0.pos);
  tr(WHEEL).property("ADBE Scale").setValueAtTime(t, [100 * c0.s, 100 * c0.s]);
  tr(holeM).property("ADBE Position").setValueAtTime(t, c0.hub);
  tr(holeM).property("ADBE Scale").setValueAtTime(t, [100 * c0.s, 100 * c0.s]);
  // Roll: off-frame right until ROLL_IN, then in along the ground to the hub by SEAT (ease out), turning as it rolls.
  var u = wf <= ROLL_IN ? 0 : wf >= SEAT ? 1 : (wf - ROLL_IN) / (SEAT - ROLL_IN);
  var off = ROLL_X * (1 - easeOut(2.5)(u));
  tr(RIM).property("ADBE Anchor Point").setValueAtTime(t, hb);
  tr(RIM).property("ADBE Position").setValueAtTime(t, [c0.hub[0] + off, c0.hub[1]]);
  tr(RIM).property("ADBE Scale").setValueAtTime(t, [100 * c0.s, 100 * c0.s]);
  tr(RIM).property("ADBE Rotate Z").setValueAtTime(t, off / R_SCREEN * 180 / Math.PI);
  tr(rimM).property("ADBE Position").setValueAtTime(t, [c0.hub[0] + off, c0.hub[1]]);
  tr(rimM).property("ADBE Scale").setValueAtTime(t, [100 * c0.s, 100 * c0.s]);
  spin.property("Center").setValueAtTime(t, hb);
}
ramp(spin.property("Amount"), ROLL_IN, SEAT, 45, 0, easeOut(2));
WHEEL.setTrackMatte(holeM, TrackMatteType.ALPHA_INVERTED);
holeM.enabled = false;
holeM.moveBefore(WHEEL);
RIM.setTrackMatte(rimM, TrackMatteType.ALPHA);
rimM.enabled = false;
rimM.moveBefore(RIM);
// Beat 64: hard cut to the Animation Off shot, at the same clip time as v2 so every later frame matches it.
var nightIn = shot("13", WHEEL_OUT, n(72), 0.8, constant(1));


// ================================================================== light modes, beats 64-84 (the clips are pixel-aligned by their crops)
function reveal(l, f0, f1, horizontal, keepTo) {
  var m = solid([1, 1, 1], "matte " + l.name, W, H, f0, keepTo);
  tr(m).property("ADBE Anchor Point").setValue(horizontal ? [0, H / 2] : [W / 2, 0]);
  tr(m).property("ADBE Position").setValue(horizontal ? [0, H / 2] : [W / 2, 0]);
  ramp(tr(m).property("ADBE Scale"), f0, f1, horizontal ? [0, 100] : [100, 0], [100, 100], easeOut(1.6));
  l.setTrackMatte(m, TrackMatteType.ALPHA);
  m.enabled = false;
  m.moveBefore(l);
}
function scanLine(f0, f1, horizontal, color) {
  var line = solid(color, "scan line", horizontal ? 14 : W, horizontal ? H : 14, f0, f1 + 1);
  glow(line, 90, 2.2, color);
  ramp(tr(line).property("ADBE Position"), f0, f1, horizontal ? [0, H / 2] : [W / 2, 0], horizontal ? [W, H / 2] : [W / 2, H], easeOut(1.6));
  ramp(tr(line).property("ADBE Opacity"), f1 - 3, f1, 100, 0, easeOut(1));
}
var dyn = shot("14", n(70), n(80), 0.2, constant(1));
reveal(dyn, n(70), n(72), true, n(80));
scanLine(n(70), n(72), true, AMBER);
var glw = shot("15", n(77), n(84) + 8, 0.2, constant(1));
reveal(glw, n(77), n(79), true, n(84) + 8);
scanLine(n(77), n(79), true, [1, 0.8, 0.35]);

// ================================================================== red line, beats 84-100
var r0 = shot("17", n(84), n(92), 0.1, constant(1));
slideIn(r0, n(84), -1); // T5
var r1 = shot("16", n(90), n(96), 0.1, constant(1));
reveal(r1, n(90), n(92), false, n(96));
scanLine(n(90), n(92), false, RED);
// Side by side, a divider gliding across the car: line on to its left, off to its right.
shot("17", n(96), n(100), 2.8, constant(1));
var splitOn = shot("16", n(96), n(100), 2.5, constant(1));
var split = solid([1, 1, 1], "split matte", W, H, n(96), n(100));
tr(split).property("ADBE Anchor Point").setValue([0, H / 2]);
tr(split).property("ADBE Position").setValue([0, H / 2]);
function splitX(f) { var u = (f - n(96)) / (n(100) - n(96)); return u < 0.5 ? 2640 - 1440 * easeOut(2)(u * 2) : 1200 + 720 * easeOut(2)((u - 0.5) * 2); }
for (var sf = n(96); sf <= n(100); sf++) tr(split).property("ADBE Scale").setValueAtTime(fr(sf), [100 * splitX(sf) / W, 100]);
splitOn.setTrackMatte(split, TrackMatteType.ALPHA);
split.enabled = false;
split.moveBefore(splitOn);
var divider = solid(WHITE, "divider", 6, H, n(96), n(100));
for (var df = n(96); df <= n(100); df++) tr(divider).property("ADBE Position").setValueAtTime(fr(df), [splitX(df), H / 2]);

// ================================================================== beats 100-126: T1, T4 plate loop, T10, then T12 cut to black
var e0 = shot("06", n(100), n(104), 1.2, surge(1, 9));
var e1 = shot("03", n(104), n(108), 3.2, surge(1, 0, 9));
var PUSH0 = n(108) - 6, PLATE_SCALE_IN = 141;
ramp(tr(e1).property("ADBE Scale"), PUSH0, n(108), [100, 100], [PLATE_SCALE_IN, PLATE_SCALE_IN], easeIn(2));
// Badge track (hand-measured on the frames, 1080-capture pixels): used by the v5 zoom-through below.
var PLATE_TRACK = [[5.05, 991, 725], [5.15, 972, 718], [5.25, 956, 712], [5.35, 940, 705], [5.45, 919, 695], [5.55, 903, 686], [5.65, 883, 674], [5.75, 867, 664], [5.85, 851, 653], [5.95, 835, 641], [6.05, 815, 625], [6.15, 800, 612], [6.25, 782, 596], [6.35, 769, 584], [6.45, 754, 570], [6.55, 744, 560], [6.65, 734, 550], [6.75, 726, 541], [6.85, 717, 531], [6.95, 711, 524], [7.05, 704, 516], [7.15, 700, 511], [7.25, 697, 507], [7.35, 694, 504]];
function plateAt(t) {
  var k = Math.min(PLATE_TRACK.length - 2, Math.max(0, Math.floor((t - 5.05) / 0.1)));
  var a = PLATE_TRACK[k], b = PLATE_TRACK[k + 1], u = (t - a[0]) / (b[0] - a[0]);
  return [(a[1] + (b[1] - a[1]) * u - 62) * 2.138, (a[2] + (b[2] - a[2]) * u - 38) * 2.138];
}
// v5 logo, after the zoom-through tutorial the user picked (Justin Odisho): on the rear shot (clip 11) the next shot
// (clip 04, which carries on after the cut) shows through the THRØNE badge, masked to the badge's real outline (four
// bumps over the lower plaque) and kept on the measured track; it holds, then the camera pushes in through the badge until
// the next shot fills the frame on beat 113.6, where that shot simply continues. Built flat (no nested comps).
var P0 = n(108), P1 = n(113.6), ZPUSH = n(108), ZEASE = 1.8, SZ = 30, BADGE_OFF = [-4.5, -33.5], FOCUS = [1920, 1500], NS0 = 0.2;
function badgeAt(t) { var p = plateAt(t); return [p[0] + BADGE_OFF[0], p[1] + BADGE_OFF[1]]; }
function badgeK(t) { return Math.max(0.85, 1 - 0.08 * (t - 5.05) / 1.15); }
var under = shot("04", P0, P1, 0.7, constant(1));     // ends at clip time 3.0, where the next shot (o1) starts
var rear = shot("11", P0, P1, 5.05, constant(1));
var badge = shapeLayer(film, "badge matte");
badge.inPoint = fr(P0); badge.outPoint = fr(P1);
var bg = group(badge);
function bRect(c, size, pos, round) { var r = c.addProperty("ADBE Vector Shape - Rect"); r.property("ADBE Vector Rect Size").setValue(size); r.property("ADBE Vector Rect Position").setValue(pos); r.property("ADBE Vector Rect Roundness").setValue(round); }
function bDot(c, d, pos) { var e = c.addProperty("ADBE Vector Shape - Ellipse"); e.property("ADBE Vector Ellipse Size").setValue([d, d]); e.property("ADBE Vector Ellipse Position").setValue(pos); }
// The badge outline at 5.05 s, in pixels around its centre (bbox 277 x 163): lower plaque, a body joining it to four bumps.
bRect(bg, [277, 83], [0, 40], 41);
bRect(bg, [262, 90], [0, 0], 12);
var BUMPS = [-101.5, -33.8, 33.9, 101.6];
for (var bb = 0; bb < BUMPS.length; bb++) bDot(bg, 75, [BUMPS[bb], -44]);
fill(bg, [1, 1, 1]);
// v6: the window edge is feathered, more as the camera gets closer (the tutorial feathers its mask to about 50).
var badgeFeather = fx(badge, "Gaussian Blur").property("Blurriness");
var rearBlur = fx(rear, "CC Radial Fast Blur");
for (var pk = P0; pk < P1; pk++) {
  var tt = 5.05 + (pk - P0) / FPS, B = badgeAt(tt), kb = badgeK(tt), tk = fr(pk);
  // v6: one continuous push from the cut (no frozen hold): slow at first, building, then through the badge.
  var e = easeIn(ZEASE)((pk - ZPUSH) / (P1 - 1 - ZPUSH)), s = Math.pow(SZ, e);
  badgeFeather.setValueAtTime(tk, 3 + 1.2 * s);
  var T = [B[0] + (W / 2 - B[0]) * e, B[1] + (H / 2 - B[1]) * e];
  tr(rear).property("ADBE Position").setValueAtTime(tk, [T[0] - s * (B[0] - W / 2), T[1] - s * (B[1] - H / 2)]);
  tr(rear).property("ADBE Scale").setValueAtTime(tk, [100 * s, 100 * s]);
  tr(badge).property("ADBE Position").setValueAtTime(tk, T);
  tr(badge).property("ADBE Scale").setValueAtTime(tk, [100 * s * kb, 100 * s * kb]);
  rearBlur.property("Center").setValueAtTime(tk, B);
  // The next shot through the window: small, its car (FOCUS) in the window, growing to full frame as the camera goes through.
  // At least 20 % so the shot always covers the whole window (at 11 % its bottom edge showed as a black strip).
  var ns = Math.min(1, Math.max(NS0, 0.15 * s)), h = (ns - NS0) / (1 - NS0);
  var c1 = [T[0] + ns * (W / 2 - FOCUS[0]), T[1] + ns * (H / 2 - FOCUS[1])];
  tr(under).property("ADBE Position").setValueAtTime(tk, [c1[0] + (W / 2 - c1[0]) * h, c1[1] + (H / 2 - c1[1]) * h]);
  tr(under).property("ADBE Scale").setValueAtTime(tk, [100 * ns, 100 * ns]);
}
// Motion blur follows the speed of the push (it accelerates), hiding how magnified the rear shot gets.
ramp(rearBlur.property("Amount"), ZPUSH, P1 - 1, 0, 30, easeIn(2.6));
// The rear shot is cut along the badge (inverted matte), so the next shot underneath shows through it.
rear.setTrackMatte(badge, TrackMatteType.ALPHA_INVERTED);
badge.enabled = false;
badge.moveBefore(rear);

var o1 = shot("04", P1, n(120), 3.0, onTheBeat(1.7, 0.4, P1));
kicks(o1, [114, 115, 116, 117, 118, 119], 2.5, P1, n(120));
var o2 = shot("02", n(120), n(124), 2.4, constant(1));
kicks(o2, [120, 122], 2.5, n(120), n(124));
// Beats 124-126: T12 cut to black on the hit, then the end screen.

// ================================================================== text
var strip = function (name, f0, f1) {
  var s = solid([0, 0, 0], name, W, 300, f0, f1, [W / 2, H - 150]);
  ramp(tr(s).property("ADBE Opacity"), f0, f0 + 6, 0, 62, easeOut(2));
  return s;
};
function modeRow(labels, xs, y, inF, outF, states) {
  strip("label strip", inF, outF);
  for (var i = 0; i < labels.length; i++) {
    var t = addText(labels[i], "Inter Bold", 66, 150, WHITE, xs[i], y, inF, outF, false);
    var op = tr(t).property("ADBE Opacity");
    for (var s = 0; s < states.length; s++) op.setValueAtTime(fr(states[s][0]), states[s][1] === i ? 100 : DIM);
    for (var k = 1; k <= op.numKeys; k++) op.setInterpolationTypeAtKey(k, KeyframeInterpolationType.HOLD);
  }
  var under = solid(AMBER, "active line", 620, 8, inF, outF);
  var p = tr(under).property("ADBE Position");
  for (var q = 0; q < states.length; q++) {
    if (q > 0) p.setValueAtTime(fr(states[q][0] - 1), [xs[states[q - 1][1]], y + 64]);
    p.setValueAtTime(fr(states[q][0] + 3), [xs[states[q][1]], y + 64]);
  }
}
addText("KICK STORE", "Inter Bold", 54, 280, WHITE, 340, 120, 0, n(124));
var ti = addText("THRØNE", "Inter Bold", 280, 520, WHITE, W / 2, 900, title0, n(14));
ramp(tr(ti).property("ADBE Opacity"), title0, title0 + 8, 0, 100, easeOut(2));
ramp(tr(ti).property("ADBE Scale"), title0, n(14), [96, 96], [104, 104], easeOut(1));
addText("THRØNE", "Inter Bold", 300, 520, WHITE, W / 2, H / 2 + 100, n(31), n(32), false);
modeRow(["ANIMATION OFF", "DYNAMIC ANIMATION", "GLOW LIGHTS"], [860, 1920, 2980], 2040, n(64), n(84), [[n(64), 0], [n(70), 1], [n(77), 2]]);
modeRow(["RED LINE OFF", "RED LINE ON"], [1280, 2560], 2040, n(84), n(96), [[n(84), 0], [n(90), 1]]);
strip("label strip", n(96), n(100));
addText("RED LINE ON", "Inter Bold", 66, 150, WHITE, 760, 2040, n(96), n(100), false);
addText("RED LINE OFF", "Inter Bold", 66, 150, WHITE, 3080, 2040, n(96), n(100), false);

// ================================================================== end card (v6), drawn natively at 4K in the brand colours
// Split layout: the THRØNE car (Glow Lights, night) behind, softened and dark; on the left the KICK STORE wordmark with a
// light sweep, a yellow rule and a round subscribe placeholder; on the right two 16:9 video placeholders sized for YouTube's
// end-screen elements, with yellow corner brackets. Brand tokens (brands/kickstore/brand.css): yellow #f5c518, red #d0102a,
// near-black #0b0a0a. Text only for the name: the real logo has not been supplied. No handle (the user's rule).
var ES = n(126), YEL = [0.961, 0.773, 0.094], KRED = [0.816, 0.063, 0.165], KBG = [0.043, 0.039, 0.039];
solid(KBG, "end base", W, H, ES, END);
var endCar = shot("15", ES, END, 1.0, constant(0.6));
var endGrade = fx(endCar, "Lumetri Color");
endGrade.property("Exposure").setValue(-0.9);
endGrade.property("Saturation").setValue(85);
fx(endCar, "Gaussian Blur").property("Blurriness").setValue(14);
ramp(tr(endCar).property("ADBE Scale"), ES, END, [108, 108], [118, 118], easeOut(1.4));
tr(endCar).property("ADBE Position").setValue([W / 2 + 260, H / 2]);
ramp(tr(endCar).property("ADBE Opacity"), ES, ES + 18, 0, 70, easeOut(2));
function softShade(name, w, h, pos, blur, opacity) {
  var l = solid([0, 0, 0], name, w, h, ES, END, pos);
  fx(l, "Gaussian Blur").property("Blurriness").setValue(blur);
  tr(l).property("ADBE Opacity").setValue(opacity);
  return l;
}
softShade("end shade left", 2600, 3000, [500, H / 2], 520, 88);
softShade("end shade bottom", 4600, 1100, [W / 2, H + 260], 380, 70);
function arrive(t, pos, delay, dx, dy) {
  ramp(tr(t).property("ADBE Position"), ES + delay, ES + delay + 14, [pos[0] + (dx || 0), pos[1] + (dy === undefined ? 40 : dy)], pos, easeOut(3));
  ramp(tr(t).property("ADBE Opacity"), ES + delay, ES + delay + 12, 0, 100, easeOut(2));
}
// Left column, centred on x = 1150.
var LX = 1150;
arrive(addText("THRØNE", "Inter Bold", 58, 700, YEL, LX, 780, ES, END, false), [LX, 780], 6);
var word = addText("KICK STORE", "Inter Bold", 236, 130, WHITE, LX, 1010, ES, END, false);
arrive(word, [LX, 1010], 10);
var rule = solid(YEL, "end rule", 560, 10, ES, END, [LX, 1120]);
ramp(tr(rule).property("ADBE Scale"), ES + 18, ES + 34, [0, 100], [100, 100], easeOut(3));
// Light sweep across the wordmark, twice: a soft tilted bar matted to a copy of the type.
function sweep(f0) {
  var m = addText("KICK STORE", "Inter Bold", 236, 130, WHITE, LX, 1010, f0, f0 + 24, false);
  var b = solid([1, 0.97, 0.85], "end sweep", 240, 1400, f0, f0 + 24);
  fx(b, "Gaussian Blur").property("Blurriness").setValue(70);
  tr(b).property("ADBE Rotate Z").setValue(18);
  tr(b).property("ADBE Opacity").setValue(90);
  ramp(tr(b).property("ADBE Position"), f0, f0 + 24, [LX - 900, 1010], [LX + 900, 1010], easeIn(1.3));
  b.setTrackMatte(m, TrackMatteType.ALPHA);
  m.enabled = false;
  m.moveBefore(b);
}
// Subscribe placeholder: a ring that scales in (YouTube's subscribe element is round), and its label. Not drawn on with a
// trim path: a growing arc reads as a loading spinner, which the user flagged at 0:04.
var ring = shapeLayer(film, "subscribe ring");
var rg = group(ring);
rg.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([300, 300]);
var rf = rg.addProperty("ADBE Vector Graphic - Fill"); rf.property("ADBE Vector Fill Color").setValue([0, 0, 0]); rf.property("ADBE Vector Fill Opacity").setValue(55);
var rs = rg.addProperty("ADBE Vector Graphic - Stroke"); rs.property("ADBE Vector Stroke Width").setValue(8); rs.property("ADBE Vector Stroke Color").setValue(YEL);
ring.inPoint = fr(ES); ring.outPoint = fr(END);
tr(ring).property("ADBE Position").setValue([LX, 1470]);
ramp(tr(ring).property("ADBE Scale"), ES + 22, ES + 38, [70, 70], [100, 100], easeOut(3));
ramp(tr(ring).property("ADBE Opacity"), ES + 22, ES + 34, 0, 100, easeOut(2));
glow(ring, 30, 0.9, YEL);
arrive(addText("SUBSCRIBE", "Inter Bold", 54, 560, YEL, LX, 1700, ES, END, false), [LX, 1700], 30);
// Right column: WATCH NEXT with a red dot, two 16:9 slots with yellow corner brackets.
var RX = 2920;
arrive(addText("WATCH NEXT", "Inter Bold", 50, 560, WHITE, RX + 20, 330, ES, END, false), [RX + 20, 330], 14, 120, 0);
var dot = shapeLayer(film, "watch dot");
var dg = group(dot);
dg.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([20, 20]);
fill(dg, KRED);
dot.inPoint = fr(ES); dot.outPoint = fr(END);
arrive(dot, [RX - 340, 312], 14, 120, 0);
function slot(cy, delay) {
  var l = shapeLayer(film, "video slot");
  var c = group(l);
  var r = c.addProperty("ADBE Vector Shape - Rect");
  r.property("ADBE Vector Rect Size").setValue([1280, 720]);
  r.property("ADBE Vector Rect Roundness").setValue(18);
  var f = c.addProperty("ADBE Vector Graphic - Fill"); f.property("ADBE Vector Fill Color").setValue([0, 0, 0]); f.property("ADBE Vector Fill Opacity").setValue(72);
  var s = c.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Width").setValue(3); s.property("ADBE Vector Stroke Color").setValue([1, 1, 1]); s.property("ADBE Vector Stroke Opacity").setValue(28);
  var k = group(l), L = 96, hx = 640, hy = 360;
  var corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (var q = 0; q < corners.length; q++) {
    var cx = corners[q][0] * hx, cy2 = corners[q][1] * hy;
    path(k, [[cx, cy2 - corners[q][1] * L], [cx, cy2], [cx - corners[q][0] * L, cy2]], false);
  }
  var ks = stroke(k, YEL, 7);
  l.inPoint = fr(ES); l.outPoint = fr(END);
  arrive(l, [RX, cy], delay, 160, 0);
  return l;
}
slot(800, 16);
slot(1600, 22);
sweep(ES + 40);
sweep(ES + 160);
// Close: fade to black over the last half second, with the music's own fade.
var endFade = solid([0, 0, 0], "end fade", W, H, END - 15, END);
ramp(tr(endFade).property("ADBE Opacity"), END - 15, END, 0, 100, easeIn(1.5));

writeLn("film built: " + film.numLayers + " layers");
