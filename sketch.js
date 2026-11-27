/* DM3008 Generative Art — Week 9: Fractals & Recursion
 * Project: Amaltas
 * Author: Leah Chakola, 2026
 * A recursive tree inspired by the Amaltas that grows in my backyard (golden shower tree), which
 * fills with bright yellow flowers. The tips sway in the wind, and petals drift down to the ground.
 *
 * Move the mouse left/right to open or close the branches.
 * Press R for a new tree, S to save an image.
 *
 * What I did:
 * - Completed the Living Tree guide: recursion with two rotated branches,
 *   base case, mouse-controlled angle, thickness and colour by depth,
 *   random angles and lengths with a fixed seed, and noise-based wind
 * - Yellow glowing blossoms instead of pink, with a brighter centre
 * - Twigs fade from dark bark to a soft olive green
 * - Falling petals that drift sideways using Perlin noise
 *
 * Based on the Week 9 Living Tree starter by Ashley Hi (2026).
 * The dusk sky (paintSky) is from the starter, unchanged.
 */

const DEPTH = 9;
let seed = 7;
let sky;
let petals = [];

function setup() {
  createCanvas(800, 800);
  colorMode(HSB, 360, 100, 100, 100);
  sky = createGraphics(width, height);
  paintSky(sky);

  // scatter some petals around the tree to start with
  for (let i = 0; i < 40; i++) {
    petals.push({ x: random(width * 0.2, width * 0.8), y: random(200, height - 90) });
  }
}

function draw() {
  randomSeed(seed); // same random tree every frame, until R is pressed
  image(sky, 0, 0);

  // mouse x opens and closes the branches
  const angle = map(mouseX, 0, width, 0.15, 0.75, true);

  push();
  translate(width / 2, height - 90); // origin at the bottom centre
  strokeCap(ROUND);
  branch(165, DEPTH, angle);
  pop();

  drawPetals();

  // ground
  noStroke();
  fill(250, 45, 12);
  ellipse(width / 2, height + 40, width * 1.6, 300);
}

// A branch is a line with two smaller branches on top of it
function branch(len, depth, angle) {
  const t = 1 - depth / DEPTH; // 0 at the trunk, 1 at the tips

  // thicker, darker trunk, thinner, greener twigs
  const bark = color(20, 45, 40);
  const twig = color(80, 40, 70);
  stroke(lerpColor(bark, twig, t));
  strokeWeight(map(depth, 0, DEPTH, 0.6, 16));
  line(0, 0, 0, -len);

  translate(0, -len); // move to the end of this branch

  // base case: stop splitting and draw a blossom at the tip
  if (depth === 0) {
    blossom();
    return;
  }

  // wind is multiplied by t, so the tips sway but the trunk stays still
  const wind = (noise(depth * 0.3, frameCount * 0.008) - 0.5) * 0.5 * t;

  // right branch
  push();
  rotate(angle + random(-0.15, 0.15) + wind);
  branch(len * random(0.66, 0.78), depth - 1, angle);
  pop();

  // left branch
  push();
  rotate(-angle + random(-0.15, 0.15) + wind);
  branch(len * random(0.66, 0.78), depth - 1, angle);
  pop();
}

// soft yellow glow with a brighter centre
function blossom() {
  noStroke();
  fill(48, 90, 100, 35);
  circle(0, 0, random(10, 18));
  fill(52, 70, 100, 80);
  circle(random(-2, 2), random(-2, 2), random(3, 6));
}

// petals fall slowly and drift sideways with noise
function drawPetals() {
  noStroke();
  fill(50, 80, 100, 70);
  for (let p of petals) {
    p.y += 0.8;
    p.x += (noise(p.y * 0.01, frameCount * 0.005) - 0.5) * 2;
    ellipse(p.x, p.y, 5, 3);

    // when a petal reaches the ground, it starts again inside the tree
    if (p.y > height - 90) {
      p.x = random(width * 0.25, width * 0.75);
      p.y = random(250, 450);
    }
  }
}

// --- dusk sky from the starter (unchanged) ---
function paintSky(g) {
  g.colorMode(HSB, 360, 100, 100, 100);
  g.noStroke();
  for (let y = 0; y < g.height; y++) {
    const t = y / g.height;
    g.fill(lerpColor(color(250, 60, 14), color(15, 55, 75), pow(t, 1.8)));
    g.rect(0, y, g.width, 1);
  }
  randomSeed(3);
  for (let i = 0; i < 140; i++) {
    g.fill(0, 0, 100, random(20, 80));
    g.circle(random(g.width), random(g.height * 0.55), random(0.8, 2.2));
  }
  g.fill(40, 20, 100, 90);
  g.circle(g.width * 0.78, g.height * 0.24, 70);
}

function keyPressed() {
  if (key === "r" || key === "R") seed = floor(random(100000));
  if (key === "s" || key === "S") saveCanvas("amaltas", "png");
}