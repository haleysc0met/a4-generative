// =============================================
// remix.js — your combined sketch
// This is where sketch1 and sketch2 come together
// into something new
// =============================================

// ! sketch 1 
let nodeArray = [];
let linkArray = [];
const cutHistory = [];

const gridCount = 35;
const friction = 0.99;
const forceMultiplier = 0.25;
const knifeRange = 25;
const speedLimit = 8;

function setup() {
  const m = min(windowWidth, windowHeight);
  createCanvas(m, m);
  nodeArray = createNodes();
  linkArray = createLinks(nodeArray);
  pixelDensity(5);
	
  let canvas = createCanvas(
		min(windowWidth, windowHeight), 
		min(windowWidth, windowHeight), 
		WEBGL);
	
	canvas.canvas.oncontextmenu = () => true;  // Removes right-click menu.
	noCursor();

	shaderTexture = createGraphics(width, height, WEBGL);
	shaderTexture.noStroke();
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

// ? sketch 2 particles
function Particle(x, y, vx, vy) {
	this.pos = new p5.Vector(x, y);
	this.vel = new p5.Vector(vx, vy);
	this.vel.mult(random(10));
	this.vel.rotate(radians(random(-30, 25)));
	this.mass = random(1, 20);
	this.airDrag = random(0.92, 0.98);
	this.colorIndex = int(random(colorScheme.length));
	
	this.move = function() {
		this.vel.mult(this.airDrag);
		this.pos.add(this.vel);
	}
}

// ? sketch 2 functions 
function preload() {
	theShader = new p5.Shader(this.renderer, vertShader, fragShader);
}


const MAX_PARTICLE_COUNT = 70;
const MAX_TRAIL_COUNT = 30;

var colorScheme = ["#E69F66", "#DF843A", "#D8690F", "#B1560D", "#8A430A"];
var shaded = false;
var theShader;
var shaderTexture;
var trail = [];
var particles = [];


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

let x = 30 * cos(frameCount * 0.1) + 50;
  let y = 10 * sin(frameCount * 0.2) + 50;

  // Draw the point.
  point(x, y);
	
	// Trim end of trail.
	trail.push([mouseX, mouseY]);
	
	let removeCount = 1;
	if (mouseIsPressed && mouseButton == CENTER) {
		removeCount++;
	}
  for (let i = 0; i < removeCount; i++) {
		if (trail.length == 0) {
			break;
		}
		
		if (mouseIsPressed || trail.length > MAX_TRAIL_COUNT) {
			trail.splice(0, 1);
		}
	}