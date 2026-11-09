// YouTube thumbnail: a real frame of the glow-light clip, untouched apart from framing, with the name and the feature beside the car.
// Build:  effectcraft-cli --gpu --empty script thumbnail.jsx --save-as thumbnail.ecproj
// Render: effectcraft-cli --gpu --project thumbnail.ecproj render-frame --comp Thumbnail --frame 60 --out thumbnail.png
var W = 1920, H = 1080, FPS = 30;
var c = app.project.items.addComp("Thumbnail", W, H, 1, 4, FPS);
var clip = c.layers.add(app.project.importFile(new ImportOptions(new File("C:/Users/kisho/Documents/GitHub/Video-Editing/videos/kickstore/2026-11-09-throne/media/clips/c15.mp4"))));
var t = clip.property("ADBE Transform Group");
t.property("ADBE Anchor Point").setValue([935, 635]);
t.property("ADBE Scale").setValue([170, 170]);
t.property("ADBE Position").setValue([1250, 560]);
// Darkens the left side so the type reads; the car on the right is not touched.
var shade = c.layers.addSolid([0, 0, 0], "shade", W, H, 1, 4);
var ramp = shade.property("ADBE Effect Parade").addProperty("Gradient Ramp");
var m = c.layers.addSolid([1, 1, 1], "shade ramp", W, H, 1, 4);
var g = m.property("ADBE Effect Parade").addProperty("Gradient Ramp");
g.property("Start of Ramp").setValue([0, H / 2]);
g.property("End of Ramp").setValue([980, H / 2]);
g.property("Start Color").setValue([0.95, 0.95, 0.95]);
g.property("End Color").setValue([0, 0, 0]);
shade.property("ADBE Effect Parade").property(1).enabled = false;
shade.setTrackMatte(m, TrackMatteType.LUMA);
m.enabled = false;
m.moveBefore(shade);
function text(str, font, size, tracking, color, x, y) {
  var l = c.layers.addText(str);
  var dp = l.property("ADBE Text Properties").property("ADBE Text Document");
  var d = dp.value;
  d.fontSize = size; d.fillColor = color; d.font = font; d.tracking = tracking;
  dp.setValue(d);
  l.property("ADBE Transform Group").property("ADBE Position").setValue([x, y]);
  return l;
}
text("THRØNE", "Inter Bold", 170, 40, [1, 1, 1], 400, 500);
text("GLOW LIGHTS", "Inter Bold", 62, 90, [1, 0.62, 0.12], 400, 610);
text("KICK STORE", "Inter Bold", 34, 300, [0.75, 0.75, 0.77], 400, 700);
