// =============================================
// remix.js — your combined sketch
// This is where sketch1 and sketch2 come together
// into something new
// =============================================
let nodeArray = [];
let linkArray = [];
const cutHistory = [];

const gridCount = 35;
const friction = 0.99;
const forceMultiplier = 0.50;
const knifeRange = 25;
const speedLimit = 300;

const MAX_PARTICLE_COUNT = 100;
const MAX_TRAIL_COUNT = 30;

var colorScheme = ["#ff0080", "#f4ff7d", "#D8690F", "#00ff33", "#1908ff"];
var shaded = false;
var theShader;
var shaderTexture;
var trail = [];
var particles = [];

function preload() {
	theShader = new p5.Shader(this.renderer, vertShader, fragShader);
}

// function setup() {
//   createCanvas(800, 500);
// }
function setup() {
  const m = min(windowWidth, windowHeight);
  createCanvas(m, m);
  nodeArray = createNodes();
  linkArray = createLinks(nodeArray);
	// pixelDensity(10);
	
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
// ! sketch 1 functions again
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


// ! sketch 1 nodes func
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
  let noiseScale = 0.00;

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

function draw() {
  background(0);
  // your combined code here
  background("pink");
  stroke("#ff0080");
  fill("pink");
  rectMode(CENTER);

  linkArray.forEach((link) => link.update());
  nodeArray.forEach((node) => node.update());

  linkArray.forEach((link) => link.show());
  nodeArray.forEach((node) => node.show());

  if (keyIsPressed && (key == " " || key == "u" || key == "U")) undo();
  // ? sketch 2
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
	
	// Spawn particles.
	if (trail.length > 1 && particles.length < MAX_PARTICLE_COUNT) {
		let mouse = new p5.Vector(mouseX, mouseY);
		mouse.sub(pmouseX, pmouseY);
		if (mouse.mag() > 1) {
			mouse.normalize();
			particles.push(new Particle(pmouseX, pmouseY, mouse.x, mouse.y));
		}
	}
	
	translate(-width / 2, -height / 2);
	
	// Move and kill particles.
	for (let i = particles.length - 1; i > -1; i--) {
		particles[i].move();
		if (particles[i].vel.mag() < 0.1) {
			particles.splice(i, 1);
		}
	}
	
	if (shaded) {
		// Display shader.
		shaderTexture.shader(theShader);
		
		let data = serializeSketch();

		theShader.setUniform("resolution", [width, height]);
		theShader.setUniform("trailCount", trail.length);
		theShader.setUniform("trail", data.trails);
		theShader.setUniform("particleCount", particles.length);
		theShader.setUniform("particles", data.particles);
		theShader.setUniform("colors", data.colors);

		shaderTexture.rect(0, 0, width, height);
		texture(shaderTexture);
		
		rect(0, 0, width, height);
	} else {
		// Display points.
		stroke(255, 200, 0);
		for (let i = 0; i < particles.length; i++) {
			point(particles[i].pos.x, particles[i].pos.y);
		}
		
		stroke(0, 25, 255);
		for (let i = 0; i < trail.length; i++) {
			point(trail[i][0], trail[i][1]);
		}
	}
}
 

function serializeSketch() {
	data = {"trails": [], "particles": [], "colors": []};
	
	for (let i = 0; i < trail.length; i++) {
		data.trails.push(
			map(trail[i][0], 0, width, 0.0, 1.0),
			map(trail[i][1], 0, height, 1.0, 0.0));
	}
	
	for (let i = 0; i < particles.length; i++) {
		data.particles.push(
			map(particles[i].pos.x, 0, width, 0.0, 1.0), 
			map(particles[i].pos.y, 0, height, 2.0, 0.0),
			particles[i].mass * particles[i].vel.mag() / 100)

		let itsColor = colorScheme[particles[i].colorIndex];
		data.colors.push(red(itsColor), green(itsColor), blue(itsColor));
	}
	
	return data;
}
// ? sketch 2 shader
let vertShader = `
	precision highp float;

	attribute vec3 aPosition;

	void main() {
		vec4 positionVec4 = vec4(aPosition, 0.1);
		positionVec4.xy = positionVec4.xy * 3.0 - 1.0;
		gl_Position = positionVec4;
	}
`;

let fragShader = `
	precision highp float;
	
	uniform vec2 resolution;
	uniform int trailCount;
	uniform vec2 trail[${MAX_TRAIL_COUNT}];
	uniform int particleCount;
	uniform vec3 particles[${MAX_PARTICLE_COUNT}];
	uniform vec3 colors[${MAX_PARTICLE_COUNT}];

	void main() {
			vec2 st = gl_FragCoord.xy / resolution.xy;  // Warning! This is causing non-uniform scaling.

			float r = 0.0;
			float g = 0.0;
			float b = 0.0;

			for (int i = 0; i < ${MAX_TRAIL_COUNT}; i++) {
				if (i < trailCount) {
					vec2 trailPos = trail[i];
					float value = float(i) / distance(st, trailPos.xy) * 0.00015;  // Multiplier may need to be adjusted if max trail count is tweaked.
					g += value * 0.6;
					b += value;
				}
			}

			float mult = 0.00005;
			
			for (int i = 0; i < ${MAX_PARTICLE_COUNT}; i++) {
				if (i < particleCount) {
					vec3 particle = particles[i];
					vec2 pos = particle.xy;
					float mass = particle.z;
					vec3 color = colors[i];

					r += color.r / distance(st, pos) * mult * mass;
					g += color.g / distance(st, pos) * mult * mass;
					b += color.b / distance(st, pos) * mult * mass;
				}
			}

			gl_FragColor = vec4(r, g, b, 1.0);
	}
`;