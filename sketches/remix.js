// =============================================
// remix.js — your combined sketch
// This is where sketch1 and sketch2 come together
// into something new
// =============================================

function setup() {
  createCanvas(800, 500);
}
// ! sketch 1 nodes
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

// ! sketch 1 links
function createLinks(nodes) {
  const links = [];
  nodes.forEach((current, index) => {
    const rest = nodes.slice(index + 1);
    const neighbors = rest.filter(
      (target) => current.pos.dist(target.pos) <= width / gridCount
    );
    neighbors.forEach(
      (target) =>
        (current.pinned && target.pinned) ||
        links.push(new link(current, target))
    );
  });
  return links;
}


function draw() {
  background(220);
  // your combined code here
  background("yellow");
  stroke("black");
  fill("pink");
  rectMode(CENTER);

  linkArray.forEach((link) => link.update());
  nodeArray.forEach((node) => node.update());

  linkArray.forEach((link) => link.show());
  nodeArray.forEach((node) => node.show());

  if (keyIsPressed && (key == " " || key == "u" || key == "U")) undo();
 
}
