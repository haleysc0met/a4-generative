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
const forceMultiplier = 0.25;
const knifeRange = 25;
const speedLimit = 8;

const MAX_PARTICLE_COUNT = 70;
const MAX_TRAIL_COUNT = 30;

var colorScheme = ["#E69F66", "#DF843A", "#D8690F", "#B1560D", "#8A430A"];
var shaded = false;
var theShader;
var shaderTexture;
var trail = [];
var particles = [];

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