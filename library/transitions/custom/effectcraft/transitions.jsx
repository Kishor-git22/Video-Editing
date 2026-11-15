// Reusable EffectCraft (ExtendScript) transitions, copied from the KICK STORE THRØNE v2 film
// (videos/kickstore/2026-11-09-throne/film/effectcraft/film4k.jsx), where each one was approved.
// Numbers (T1, T21...) match the transitions menu and library/transitions/custom/README.md.
//
// Use: paste this file at the top of a drop's script (EffectCraft runs one file), then call
//   lib.init(comp, beatFrames)   e.g. lib.init(film, 12.4138) for 145 BPM at 30 fps.
// Layers passed in are layers of that comp. Frame numbers are comp frames.
// Clip holders (time remap per frame) stay in the drop script: they depend on its clip list and clean ranges.

var lib = (function () {
  var C = null, W = 0, H = 0, FPS = 30, BEAT = 0;

  function init(comp, beatFrames) {
    C = comp; W = comp.width; H = comp.height; FPS = comp.frameRate; BEAT = beatFrames;
  }
  function n(b) { return Math.round(b * BEAT); }
  function fr(f) { return f / FPS; }
  function easeIn(p) { return function (u) { return Math.pow(u, p); }; }
  function easeOut(p) { return function (u) { return 1 - Math.pow(1 - u, p); }; }
  function fx(l, match) { return l.property("ADBE Effect Parade").addProperty(match); }
  function tr(l) { return l.property("ADBE Transform Group"); }
  // Keys a property on every frame from f0 to f1 (EffectCraft has no reliable bezier easing in scripts).
  function ramp(prop, f0, f1, v0, v1, curve) {
    var steps = Math.max(1, f1 - f0);
    for (var i = 0; i <= steps; i++) {
      var u = curve(i / steps);
      prop.setValueAtTime(fr(f0 + i), v0 instanceof Array ? [v0[0] + (v1[0] - v0[0]) * u, v0[1] + (v1[1] - v0[1]) * u] : v0 + (v1 - v0) * u);
    }
  }
  function solid(color, name, w, h, inF, outF, pos) {
    var l = C.layers.addSolid(color, name, w, h, 1, C.duration);
    l.inPoint = fr(inF); l.outPoint = fr(outF);
    if (pos) tr(l).property("ADBE Position").setValue(pos);
    return l;
  }
  function glow(l, radius, intensity, color) {
    // Glow Colors 2 (A & B) keeps the colour; "Original Colors" blows neon out to white.
    var g = fx(l, "Glow");
    g.property("Glow Threshold").setValue(10); g.property("Glow Radius").setValue(radius); g.property("Glow Intensity").setValue(intensity);
    g.property("Glow Colors").setValue(2); g.property("Color A").setValue(color); g.property("Color B").setValue(color);
  }
  function shapeLayer(comp, name) { var l = comp.layers.addShape(); l.name = name; return l; }
  function group(l) { return l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group").property("ADBE Vectors Group"); }
  function path(c, pts, closed) { var sh = new Shape(); sh.vertices = pts; sh.closed = closed; c.addProperty("ADBE Vector Shape - Group").property("ADBE Vector Shape").setValue(sh); }
  function fill(c, color) { c.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(color); }
  function stroke(c, color, w) { var s = c.addProperty("ADBE Vector Graphic - Stroke"); s.property("ADBE Vector Stroke Width").setValue(w); s.property("ADBE Vector Stroke Color").setValue(color); return s; }

  // ---- speed curves for a clip holder's time remap: speedAt(i, frames) -> playback speed at frame i
  // T1 speed-ramp match cut: fast into the cut (last frames) or out of it (first frames). Peak 4.2x.
  function surge(s, last, first) {
    return function (i, frames) {
      var left = frames - i, m = 1;
      if (last && left < last) m += 3.2 * Math.pow(1 - left / last, 2);
      if (first && i < first) m += 3.2 * Math.pow(1 - i / first, 2);
      return s * m;
    };
  }
  // T8 speed ramps on the beat: each beat surges to `fast`, then eases to `slow`. f0 = the shot's first comp frame.
  function onTheBeat(fast, slow, f0) {
    return function (i) {
      var b = (f0 + i) / BEAT, u = b - Math.floor(b);
      return slow + (fast - slow) * Math.pow(1 - u, 2);
    };
  }

  // ---- T10 beat kicks: a scale punch of `amount`% on each listed beat, settling in 7 frames.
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

  // Mirrored tiles so moved or rotated footage never shows an edge (Output 300 works despite bug #369).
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

  // ---- T21 whip pan. dir 1 = to the right. Out: 6 frames before f; in: 7 frames from f.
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

  // ---- T5 slide-in: the next shot slides over the last in 7 frames and lands with a small shake.
  // Keep the outgoing shot running under the slide, or the uncovered edge is black.
  function slideIn(l, f, dir) {
    ramp(tr(l).property("ADBE Position"), f - 1, f + 6, [W / 2 + dir * 3000, H / 2], [W / 2, H / 2], easeOut(3));
    ramp(blurLine(l), f - 1, f + 7, 320, 0, easeOut(2));
    var shake = [[1, -0.6], [-0.8, 0.7], [0.6, 0.5], [-0.4, -0.4], [0.2, 0.2]];
    for (var k = 0; k < shake.length; k++) tr(l).property("ADBE Position").setValueAtTime(fr(f + 7 + k), [W / 2 + 26 * shake[k][0], H / 2 + 16 * shake[k][1]]);
    tr(l).property("ADBE Position").setValueAtTime(fr(f + 12), [W / 2, H / 2]);
  }

  // ---- T7 rotation match: the orbit spins up into the cut and the next shot unwinds. CC Radial Blur Type 4 = Rotate (one-based).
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

  // ---- T3 katana: makeHalfComp(name, frames) returns a comp of the outgoing shot (its own holder).
  // The slash crosses the frame centre at angleDeg; the halves slide apart over the next shot for 12 frames.
  function katana(slash, angleDeg, makeHalfComp, colors) {
    var ang = angleDeg * Math.PI / 180, DIR = [Math.cos(ang), Math.sin(ang)], UP = [Math.sin(ang), -Math.cos(ang)];
    var L = Math.max(W, H) * 1.36;
    function half(name, normal, along) {
      var c = app.project.items.addComp(name, W, H, 1, fr(13), FPS);
      var hold = c.layers.add(makeHalfComp(name + " shot", 13));
      tr(hold).property("ADBE Position").setValue([W / 2, H / 2]);
      var m = shapeLayer(c, "half matte");
      var g = group(m);
      var a = [-L * DIR[0], -L * DIR[1]], b = [L * DIR[0], L * DIR[1]];
      path(g, [a, b, [b[0] + L * normal[0], b[1] + L * normal[1]], [a[0] + L * normal[0], a[1] + L * normal[1]]], true);
      fill(g, [1, 1, 1]);
      tr(m).property("ADBE Position").setValue([W / 2, H / 2]);
      hold.setTrackMatte(m, TrackMatteType.ALPHA);
      m.enabled = false;
      var l = C.layers.add(c);
      l.name = name; l.startTime = fr(slash); l.inPoint = fr(slash); l.outPoint = fr(slash + 13);
      ramp(tr(l).property("ADBE Position"), slash, slash + 12, [W / 2, H / 2], [W / 2 + 1500 * normal[0] + 440 * DIR[0] * along, H / 2 + 1500 * normal[1] + 440 * DIR[1] * along], easeIn(1.6));
    }
    half("katana upper", UP, 1);
    half("katana lower", [-UP[0], -UP[1]], -1);
    var streak = shapeLayer(C, "katana streak");
    var sg = group(streak), S = L * 0.52;
    path(sg, [[-S * DIR[0], -S * DIR[1]], [S * DIR[0], S * DIR[1]]], false);
    var outer = stroke(sg, colors.edge, 28);
    stroke(sg, colors.core, 8);
    var trim = sg.addProperty("ADBE Vector Filter - Trim");
    streak.inPoint = fr(slash - 4); streak.outPoint = fr(slash + 8);
    tr(streak).property("ADBE Position").setValue([W / 2, H / 2]);
    ramp(trim.property("ADBE Vector Trim End"), slash - 4, slash, 0, 100, easeIn(1.5));
    ramp(trim.property("ADBE Vector Trim Start"), slash + 1, slash + 7, 0, 100, easeIn(2));
    ramp(outer.property("ADBE Vector Stroke Width"), slash, slash + 3, 28, 80, easeOut(2));
    glow(streak, 40, 2.5, colors.edge);
    glow(streak, 180, 1.4, colors.halo);
  }

  // ---- T2 wheel portal: an iris opens on the hub (hubAt(f) = hub position in comp pixels, tracked per frame),
  // the next shot shows through it, then the wheel layer dives through (scale x16, easeIn 3) with a radial blur.
  // `wheel` = the wheel shot layer, `inner` = the next shot layer (below it), `innerSubject` = the point of the
  // inner shot to centre in the iris (its brightest subject, never dark background).
  function wheelPortal(wheel, inner, innerSubject, hubAt, irisIn, dive, diveEnd, irisD, rimColor) {
    var irisOpen = irisIn + 8;
    function diveS(f) { return f <= dive ? 1 : 1 + 15 * Math.pow((f - dive) / (diveEnd - dive), 3); }
    for (var pf = irisIn; pf <= diveEnd; pf++) {
      var S = diveS(pf), hb = hubAt(pf), home = Math.min(1, (S - 1) / 2.5);
      var holeC = [W / 2 + S * (hb[0] - W / 2), H / 2 + S * (hb[1] - H / 2)];
      var at = [holeC[0] + W / 2 - innerSubject[0], holeC[1] + H / 2 - innerSubject[1]];
      tr(inner).property("ADBE Position").setValueAtTime(fr(pf), [at[0] + (W / 2 - at[0]) * home, at[1] + (H / 2 - at[1]) * home]);
    }
    function irisLayer(name) {
      var l = shapeLayer(C, name);
      var c = group(l);
      var e = c.addProperty("ADBE Vector Shape - Ellipse");
      l.inPoint = fr(irisIn); l.outPoint = fr(diveEnd);
      ramp(e.property("ADBE Vector Ellipse Size"), irisIn, irisOpen, [0, 0], [irisD, irisD], easeOut(3));
      for (var f = irisIn; f <= diveEnd; f++) {
        var S2 = diveS(f), h2 = hubAt(f);
        tr(l).property("ADBE Position").setValueAtTime(fr(f), [W / 2 + S2 * (h2[0] - W / 2), H / 2 + S2 * (h2[1] - H / 2)]);
        tr(l).property("ADBE Scale").setValueAtTime(fr(f), [100 * S2, 100 * S2]);
      }
      return { layer: l, contents: c };
    }
    var iris = irisLayer("iris");
    fill(iris.contents, [1, 1, 1]);
    for (var wf = dive; wf <= diveEnd; wf++) { var s3 = 100 * diveS(wf); tr(wheel).property("ADBE Scale").setValueAtTime(fr(wf), [s3, s3]); }
    wheel.setTrackMatte(iris.layer, TrackMatteType.ALPHA_INVERTED);
    iris.layer.enabled = false;
    iris.layer.moveBefore(wheel);
    var rim = irisLayer("iris rim light");
    stroke(rim.contents, [1, 0.85, 0.6], 8);
    glow(rim.layer, 16, 1.3, rimColor);
    glow(rim.layer, 72, 0.8, rimColor);
    ramp(tr(rim.layer).property("ADBE Opacity"), dive - 6, dive, 100, 0, easeIn(1.5));
    var diveBlur = fx(wheel, "CC Radial Fast Blur");
    diveBlur.property("Center").setValue([W / 2, H / 2]);
    ramp(diveBlur.property("Amount"), dive, diveEnd, 0, 70, easeIn(2));
  }

  // ---- light scan reveal (VFX): a wipe matte reveals layer l over the shot below, with a glowing line on the wipe edge.
  // For pixel-aligned clips from a locked camera only (both clips must line up).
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

  return {
    init: init, n: n, fr: fr, easeIn: easeIn, easeOut: easeOut, fx: fx, tr: tr, ramp: ramp, solid: solid, glow: glow,
    shapeLayer: shapeLayer, group: group, path: path, fill: fill, stroke: stroke,
    surge: surge, onTheBeat: onTheBeat, kicks: kicks, tile: tile, blurLine: blurLine,
    whipOut: whipOut, whipIn: whipIn, slideIn: slideIn, spinOut: spinOut, spinIn: spinIn,
    katana: katana, wheelPortal: wheelPortal, reveal: reveal, scanLine: scanLine
  };
})();
