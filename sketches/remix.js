// =============================================
// remix.js — your combined sketch
// This is where sketch1 and sketch2 come together
// into something new
// =============================================

function setup() {
  createCanvas(800, 500);
}
function createNodes() {
  const nodes = [];
  for (let j = 0; j <= gridCount; j++) {
    for (let i = 0; i <= gridCount; i++) {
      const pinned =
        i == 0 || j == 0 || i == gridCount || j == gridCount ? true : false;
      const x = map(i, 0, gridCount, 0, width - 1);
      const y = map(j, 0, gridCount, 0, height - 1);
      nodes.push(new node(x, y, pinned));
    }
  }
  return nodes;
}

function draw() {
  background(220);
  // your combined code here
}
