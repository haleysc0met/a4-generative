// =============================================
// sketch1.js — your first source sketch
// Paste your source sketch code here and start hacking
// =============================================

let nodeArray = [];
let linkArray = [];
const cutHistory = [];

const gridCount = 40;
const friction = 0.99;
const forceMultiplier = 0.25;
const knifeRange = 10;
const speedLimit = 8;

const node = function (x, y, pinned) {
  this.pos = createVector(x, y);
  this.vel = createVector(0, 0);
  this.force = createVector(0, 0);
  this.pinned = pinned;

  this.show = () => rect(this.pos.x, this.pos.y, 4);

  this.update = () => {
    if (this.pinned) return;
    const acc = this.force.mult(forceMultiplier);

    this.vel.add(acc);
    this.vel.limit(speedLimit);
    this.pos.add(this.vel);

    this.force.mult(0);
    this.vel.mult(friction);
  };
};

const link = function (node1, node2) {
  this.node1 = node1;
  this.node2 = node2;

  this.getMiddlePoint = () => this.node1.pos.copy().add(this.node2.pos).div(2);

  this.show = () =>
    line(
      this.node1.pos.x,
      this.node1.pos.y,
      this.node2.pos.x,
      this.node2.pos.y
    );

  this.update = () => {

     // Set the noise level and scale.
  let noiseLevel = 10;
  let noiseScale = 0.01;

  // Scale the input coordinate.
  let x = frameCount;
  let nx = noiseScale * x;

  // Compute the noise value.
  let y = noiseLevel * noise(nx);
    const difference = node2.pos.copy().sub(node1.pos);
    this.node1.pinned || this.node1.force.add(y);
    this.node2.pinned || this.node2.force.sub(difference);
  };
};

function setup() {
  const m = min(windowWidth, windowHeight);
  createCanvas(m, m);
  nodeArray = createNodes();
  linkArray = createLinks(nodeArray);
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
  background("white");
  stroke("black");
  fill("white");
  rectMode(CENTER);

  linkArray.forEach((link) => link.update());
  nodeArray.forEach((node) => node.update());

  linkArray.forEach((link) => link.show());
  nodeArray.forEach((node) => node.show());

  if (keyIsPressed && (key == " " || key == "u" || key == "U")) undo();
 
}

function undo() {
  if (!cutHistory.length) return;
  const tail = cutHistory.pop();
  linkArray.push(tail);
}

function mouseDragged() {
  const mouse = createVector(mouseX, mouseY);

  linkArray = linkArray.filter((link) => {
    const middle = link.getMiddlePoint();
    const difference = middle.copy().sub(mouse);
    const distance = Math.hypot(difference.x, difference.y);

    if (distance > knifeRange) return true;
    cutHistory.push(link);
    return false;
  });
}
