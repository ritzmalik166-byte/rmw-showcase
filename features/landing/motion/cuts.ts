// Film-to-film transitions, drawn on a 2D canvas. Canvas can draw videos from other sites
// (it only blocks reading them back), so the moving footage itself bends, burns and breaks.
// `p` follows the scroll; `time` keeps water, fire and light alive when scrolling stops.
type Source = CanvasImageSource;
type Pen = CanvasRenderingContext2D;
export type Cut = (pen: Pen, from: Source, to: Source, w: number, h: number, p: number, time: number) => void;

const TAU = Math.PI * 2;
const clamp = (n: number, low = 0, high = 1) => Math.min(high, Math.max(low, n));
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const smooth = (n: number) => n * n * (3 - 2 * n);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ice = (alpha: number) => `rgba(200,218,255,${clamp(alpha).toFixed(3)})`;
/** Repeatable scatter, so scrolling back replays the same break. */
const noise = (n: number) => Math.abs(Math.sin(n * 127.1 + 11.7) * 43758.5453) % 1;

const layers = new Map<string, HTMLCanvasElement>();
/** A cleared scratch canvas, reused between frames. */
function layer(name: string, w: number, h: number) {
  let canvas = layers.get(name);
  if (!canvas) layers.set(name, (canvas = document.createElement("canvas")));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const pen = canvas.getContext("2d")!;
  pen.setTransform(1, 0, 0, 1, 0, 0);
  pen.globalCompositeOperation = "source-over";
  pen.globalAlpha = 1;
  pen.clearRect(0, 0, w, h);
  return { canvas, pen };
}

function glow(pen: Pen, x: number, y: number, radius: number, stops: [number, string][]) {
  const light = pen.createRadialGradient(x, y, 0, x, y, Math.max(1, radius));
  for (const [at, color] of stops) light.addColorStop(at, color);
  pen.fillStyle = light;
  pen.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

// ---- Bullet shots ----

const SHOTS = [[0.3, 0.36], [0.68, 0.28], [0.5, 0.62], [0.16, 0.72], [0.84, 0.66], [0.44, 0.2]];
const shotAt = (i: number) => 0.04 + i * 0.085;

/** Shots punch holes through the film; the cracked glass then drops away. */
const bullets: Cut = (pen, from, to, w, h, p) => {
  const glass = layer("glass", w, h);
  glass.pen.drawImage(from, 0, 0, w, h);
  let kick = 0;
  SHOTS.forEach(([sx, sy], i) => {
    const age = p - shotAt(i);
    if (age <= 0) return;
    kick = Math.max(kick, 1 - age / 0.04);
    const [x, y] = [sx * w, sy * h];
    const spread = 1 - (1 - span(age, 0, 0.07)) ** 3;
    const hole = h * 0.035 * spread * (1 + span(p, 0.5, 0.62) * 0.6);
    const crack = h * (0.2 + noise(i + 40) * 0.2) * spread;
    // Frosted glass round the wound.
    glow(glass.pen, x, y, hole * 3.6, [[0, "rgba(235,242,255,0.9)"], [0.45, "rgba(214,228,255,0.45)"], [1, "rgba(214,228,255,0)"]]);
    const rays = 13;
    const reach = (k: number) => crack * (0.45 + noise(i * 31 + k) * 0.75);
    const angle = (k: number) => (k / rays) * TAU + noise(i * 17 + (k % rays)) * 0.34;
    for (const [color, width, shift] of [["rgba(6,10,34,0.65)", 2.6, 1.6], ["rgba(238,244,255,0.9)", 1.3, 0]] as const) {
      glass.pen.strokeStyle = color;
      glass.pen.lineWidth = width;
      glass.pen.beginPath();
      for (let k = 0; k < rays; k++) {
        const a = angle(k);
        const bend = a + (noise(i * 7 + k) - 0.5) * 0.3;
        const r = reach(k);
        glass.pen.moveTo(x + Math.cos(a) * hole + shift, y + Math.sin(a) * hole + shift);
        glass.pen.lineTo(x + Math.cos(bend) * r * 0.5 + shift, y + Math.sin(bend) * r * 0.5 + shift);
        glass.pen.lineTo(x + Math.cos(a) * r + shift, y + Math.sin(a) * r + shift);
      }
      for (const ring of [0.2, 0.42]) {
        for (let k = 0; k < rays; k++) {
          if (noise(i * 53 + k + ring * 10) < 0.28) continue;
          const r = crack * ring * (0.85 + noise(k + i) * 0.3);
          glass.pen.moveTo(x + Math.cos(angle(k)) * r + shift, y + Math.sin(angle(k)) * r + shift);
          const next = k + 1 === rays ? angle(0) + TAU : angle(k + 1);
          glass.pen.lineTo(x + Math.cos(next) * r + shift, y + Math.sin(next) * r + shift);
        }
      }
      glass.pen.stroke();
    }
    glass.pen.globalCompositeOperation = "destination-out";
    glass.pen.beginPath();
    for (let k = 0; k < 16; k++) {
      const r = hole * (0.72 + noise(i * 11 + k) * 0.5);
      glass.pen.lineTo(x + Math.cos((k / 16) * TAU) * r, y + Math.sin((k / 16) * TAU) * r);
    }
    glass.pen.fill();
    glass.pen.globalCompositeOperation = "source-over";
  });

  pen.drawImage(to, 0, 0, w, h);
  const fall = span(p, 0.56, 1);
  pen.save();
  pen.translate((noise(Math.floor(p * 400)) - 0.5) * kick * w * 0.02, (noise(Math.floor(p * 400) + 9) - 0.5) * kick * h * 0.03);
  if (fall === 0) {
    pen.drawImage(glass.canvas, 0, 0);
  } else {
    pieces(w, h).forEach((piece, i) => {
      const [cx, cy] = [(piece[0][0] + piece[1][0] + piece[2][0]) / 3, (piece[0][1] + piece[1][1] + piece[2][1]) / 3];
      const near = Math.min(...SHOTS.map(([x, y]) => Math.hypot(cx / w - x, cy / h - y)));
      const local = span(fall, near * 0.7 + noise(i) * 0.12, near * 0.7 + 0.62);
      if (local >= 1) return;
      const drop = local * local;
      pen.save();
      pen.translate(cx + (cx - w / 2) * drop * 0.5, cy + drop * h * 1.5);
      pen.rotate((noise(i) - 0.5) * 4 * drop);
      pen.scale((1 + drop * 0.5) * Math.cos(drop * 1.4 * noise(i + 3)), 1 + drop * 0.5);
      pen.beginPath();
      piece.forEach(([x, y]) => pen.lineTo(x - cx, y - cy));
      pen.closePath();
      if (local > 0) {
        pen.strokeStyle = ice(0.9 * (1 - local));
        pen.lineWidth = 2;
        pen.stroke();
      }
      pen.clip();
      pen.drawImage(glass.canvas, -cx, -cy);
      pen.restore();
    });
  }
  pen.restore();

  SHOTS.forEach(([sx, sy], i) => {
    const flash = 1 - Math.abs(p - shotAt(i) - 0.012) / 0.026;
    if (flash <= 0) return;
    pen.globalCompositeOperation = "lighter";
    glow(pen, sx * w, sy * h, h * 0.42 * flash, [[0, `rgba(255,255,255,${flash})`], [0.2, `rgba(180,204,255,${flash * 0.7})`], [1, "rgba(29,78,216,0)"]]);
    pen.globalCompositeOperation = "source-over";
  });
};

type Triangle = [number, number][];
let cached: { key: string; list: Triangle[] } | null = null;
/** The film cut into uneven triangles, like broken glass. */
function pieces(w: number, h: number) {
  const key = `${w}x${h}`;
  if (cached?.key === key) return cached.list;
  const [cols, rows] = [8, 5];
  const corner = (x: number, y: number): [number, number] => {
    const seed = x * 13 + y * 57;
    return [
      (x + (x === 0 || x === cols ? 0 : (noise(seed) - 0.5) * 0.8)) * (w / cols),
      (y + (y === 0 || y === rows ? 0 : (noise(seed + 5) - 0.5) * 0.8)) * (h / rows),
    ];
  };
  const list: Triangle[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const [a, b, c, d] = [corner(x, y), corner(x + 1, y), corner(x + 1, y + 1), corner(x, y + 1)];
      if ((x + y) % 2) list.push([a, b, c], [a, c, d]);
      else list.push([a, b, d], [b, c, d]);
    }
  }
  cached = { key, list };
  return list;
}

// ---- Flashlight ----

/** The lights go out; a torch searches the dark and finds the next film. */
const flashlight: Cut = (pen, from, to, w, h, p, time) => {
  const found = p > 0.42;
  const image = found ? to : from;
  const dark = smooth(span(p, 0, 0.14));
  const open = smooth(span(p, 0.74, 1));
  pen.drawImage(image, 0, 0, w, h);
  pen.fillStyle = `rgba(3,5,18,${(found ? 0.97 : 0.97 * dark).toFixed(3)})`;
  pen.fillRect(0, 0, w, h);

  // The hand is never quite still, and the torch stutters as it changes films.
  const x = w * (0.5 + Math.sin(p * 11 + 0.6) * 0.33 * (1 - open)) + Math.sin(time * 1.7) * w * 0.008;
  const y = h * (0.5 + Math.sin(p * 17 + 2) * 0.24 * (1 - open)) + Math.cos(time * 1.3) * h * 0.012;
  const stutter = Math.abs(p - 0.42) < 0.035 ? (noise(Math.floor(p * 260)) > 0.5 ? 0.75 : 0.08) : 1;
  const power = dark * stutter;
  const radius = h * 0.27 + open * Math.hypot(w, h);

  const beam = layer("beam", w, h);
  glow(beam.pen, x, y, radius, [[0, "#fff"], [0.62, "rgba(255,255,255,0.96)"], [0.8, "rgba(255,255,255,0.4)"], [1, "rgba(255,255,255,0)"]]);
  beam.pen.globalCompositeOperation = "source-in";
  beam.pen.drawImage(image, 0, 0, w, h);
  pen.globalAlpha = power;
  pen.drawImage(beam.canvas, 0, 0);

  // Dusty shaft of light from the torch, below the frame.
  pen.globalCompositeOperation = "lighter";
  pen.globalAlpha = power * (1 - open);
  const [hx, hy] = [w * 0.5 + (x - w / 2) * 0.25, h * 1.12];
  const angle = Math.atan2(y - hy, x - hx);
  const edge = h * 0.25;
  const shaft = pen.createLinearGradient(hx, hy, x, y);
  shaft.addColorStop(0, "rgba(180,204,255,0.34)");
  shaft.addColorStop(1, "rgba(180,204,255,0.02)");
  pen.fillStyle = shaft;
  pen.beginPath();
  pen.moveTo(hx, hy);
  pen.lineTo(x + Math.sin(angle) * edge, y - Math.cos(angle) * edge);
  pen.lineTo(x - Math.sin(angle) * edge, y + Math.cos(angle) * edge);
  pen.fill();
  glow(pen, x, y, h * 0.27, [[0, "rgba(214,226,255,0.26)"], [1, "rgba(214,226,255,0)"]]);
  for (let i = 0; i < 26; i++) {
    const along = (noise(i) + time * 0.02 * (0.4 + noise(i + 5))) % 1;
    const side = (noise(i + 90) - 0.5) * edge * 1.5 * along;
    pen.fillStyle = ice(0.5 * Math.sin(along * Math.PI));
    pen.beginPath();
    pen.arc(mix(hx, x, along) + Math.sin(angle) * side, mix(hy, y, along) - Math.cos(angle) * side, 1 + noise(i + 3) * 1.8, 0, TAU);
    pen.fill();
  }
  pen.globalAlpha = 1;
  pen.globalCompositeOperation = "source-over";
};

// ---- Lightning ----

const BOLT = Array.from({ length: 15 }, (_, i): [number, number] => [0.6 - (i / 14) * 0.2 + (i % 14 ? (noise(i + 2) - 0.5) * 0.15 : 0), i / 14]);

function strokeBolt(pen: Pen, points: [number, number][], width: number) {
  for (const [color, size] of [["rgba(29,78,216,0.35)", 11], ["rgba(79,134,255,0.6)", 5], ["#f2f6ff", 1.6]] as const) {
    pen.strokeStyle = color;
    pen.lineWidth = width * size;
    pen.beginPath();
    points.forEach(([x, y]) => pen.lineTo(x, y));
    pen.stroke();
  }
}

/** A bolt strikes from the top and splits the film in two. */
const lightning: Cut = (pen, from, to, w, h, p, time) => {
  const strike = span(p, 0.03, 0.3);
  const part = smooth(span(p, 0.36, 1));
  const points = BOLT.map(([x, y]): [number, number] => [x * w, y * h]);
  pen.lineJoin = "round";
  pen.drawImage(to, 0, 0, w, h);
  pen.fillStyle = `rgba(6,10,34,${((1 - part) * 0.55).toFixed(3)})`;
  pen.fillRect(0, 0, w, h);

  for (const side of [-1, 1]) {
    pen.save();
    pen.translate(side * part * w * 0.78, part * h * 0.1);
    pen.translate(w / 2, h);
    pen.rotate(side * part * 0.34);
    pen.translate(-w / 2, -h);
    pen.beginPath();
    points.forEach(([x, y]) => pen.lineTo(x - side * (part ? 0 : 0.6), y));
    pen.lineTo(side < 0 ? 0 : w, h);
    pen.lineTo(side < 0 ? 0 : w, 0);
    pen.closePath();
    pen.save();
    pen.clip();
    pen.drawImage(from, 0, 0, w, h);
    pen.fillStyle = `rgba(6,10,34,${(strike * 0.45).toFixed(3)})`;
    pen.fillRect(0, 0, w, h);
    pen.restore();
    if (part > 0) {
      pen.globalAlpha = 1 - part * 0.8;
      strokeBolt(pen, points, 1.2);
      pen.globalAlpha = 1;
    }
    pen.restore();
  }

  if (part > 0.35 || strike === 0) return;
  pen.save();
  pen.globalCompositeOperation = "lighter";
  const shimmer = 0.75 + Math.sin(time * 31) * 0.15;
  pen.globalAlpha = shimmer * (1 - part / 0.35);
  const shown = Math.max(2, Math.ceil(strike * points.length));
  if (part === 0) strokeBolt(pen, points.slice(0, shown), h / 460);
  for (let i = 2; i < shown - 1; i += 2) {
    const side = i % 4 ? 1 : -1;
    const [x, y] = points[i];
    const reach = w * (0.09 + noise(i) * 0.16) * span(strike, i / 15, i / 15 + 0.2);
    const branch = Array.from({ length: 6 }, (_, k): [number, number] => [
      x + (side * reach * k) / 5,
      y + (k / 5) * reach * 0.75 + (k ? (noise(i * 9 + k) - 0.5) * h * 0.07 : 0),
    ]);
    strokeBolt(pen, branch, h / 1100);
  }
  const flash = Math.max(0, 1 - Math.abs(p - 0.32) / 0.07);
  pen.globalAlpha = flash * 0.5;
  pen.fillStyle = "#b4ccff";
  pen.fillRect(0, 0, w, h);
  pen.restore();
};

// ---- Bubbles ----

const BUBBLE_COLS = 8;
const BUBBLE_ROWS = 5;

function bubbleSkin(pen: Pen, x: number, y: number, r: number, alpha: number) {
  if (alpha <= 0.01 || r < 1) return;
  pen.save();
  pen.globalAlpha = alpha;
  const skin = pen.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.2, x, y, r);
  skin.addColorStop(0, "rgba(255,255,255,0)");
  skin.addColorStop(0.72, "rgba(180,204,255,0.06)");
  skin.addColorStop(0.92, "rgba(120,165,255,0.4)");
  skin.addColorStop(1, "rgba(240,246,255,0.9)");
  pen.fillStyle = skin;
  pen.beginPath();
  pen.arc(x, y, r, 0, TAU);
  pen.fill();
  pen.fillStyle = "rgba(255,255,255,0.85)";
  pen.beginPath();
  pen.ellipse(x - r * 0.42, y - r * 0.5, r * 0.2, r * 0.09, -0.7, 0, TAU);
  pen.fill();
  pen.strokeStyle = "rgba(255,255,255,0.55)";
  pen.lineWidth = Math.max(1, r * 0.03);
  pen.beginPath();
  pen.arc(x, y, r * 0.82, 0.35, 1.15);
  pen.stroke();
  pen.restore();
}

/** Bubbles float up carrying the next film, swell, and merge into it. */
const bubbles: Cut = (pen, from, to, w, h, p, time) => {
  pen.drawImage(from, 0, 0, w, h);
  const [cw, ch] = [w / BUBBLE_COLS, h / BUBBLE_ROWS];
  const full = Math.hypot(cw, ch) * 0.98;
  for (let i = 0; i < BUBBLE_COLS * BUBBLE_ROWS; i++) {
    const n = (i * 17) % (BUBBLE_COLS * BUBBLE_ROWS);
    const [col, row] = [n % BUBBLE_COLS, Math.floor(n / BUBBLE_COLS)];
    const start = noise(n) * 0.38;
    const rise = 1 - (1 - span(p, start, start + 0.42)) ** 2;
    if (rise === 0) continue;
    const swell = smooth(span(p, start + 0.26, start + 0.62));
    const loose = 1 - swell;
    const x = (col + 0.5) * cw + (Math.sin(time * 1.1 + n * 2.3) * 0.16 + (noise(n + 60) - 0.5) * 0.5) * cw * loose;
    const y = mix(h * 1.2, (row + 0.5) * ch, rise) + Math.cos(time * 0.9 + n) * ch * 0.1 * loose;
    const r = mix(ch * (0.2 + noise(n + 7) * 0.32), full, swell);
    // The film is shrunk inside a small bubble, like a view through a droplet.
    const zoom = mix(0.42, 1, swell);
    pen.save();
    pen.beginPath();
    pen.arc(x, y, r, 0, TAU);
    pen.clip();
    pen.drawImage(to, x - x * zoom, y - y * zoom, w * zoom, h * zoom);
    pen.restore();
    bubbleSkin(pen, x, y, r, 1 - span(swell, 0.55, 1));
  }
  // Loose foam in front.
  const foam = Math.sin(clamp(p) * Math.PI);
  for (let i = 0; i < 30; i++) {
    const lift = (noise(i + 200) + p * (1.1 + noise(i) * 1.4) + time * 0.03) % 1;
    bubbleSkin(pen, (noise(i + 300) + Math.sin(time + i) * 0.008) * w, h * (1.08 - lift * 1.2), h * (0.008 + noise(i + 400) * 0.03), foam);
  }
};

// ---- Water drop ----

/** A drop falls into the film; ripples bend it and carry the next film outwards. */
const waterDrop: Cut = (pen, from, to, w, h, p, time) => {
  const [cx, cy] = [w / 2, h * 0.54];
  const FLAT = 0.72;
  const hit = 0.2;
  const spread = span(p, hit, 0.96);
  const reach = Math.hypot(w / 2, h / 2 / FLAT) * 1.08;
  const front = spread * reach * 1.2;
  const calm = 1 - span(p, 0.72, 0.98);
  pen.drawImage(p >= 0.96 ? to : from, 0, 0, w, h);

  if (spread > 0) {
    // Wavy outlines rather than true circles, so it reads as water and not as a lens.
    const outline = (r: number) => {
      pen.beginPath();
      for (let k = 0; k < 60; k++) {
        const a = (k / 60) * TAU;
        const wobble = 1 + (Math.sin(a * 3 + time * 0.9) * 0.035 + Math.sin(a * 5 - time * 1.3 + 2) * 0.022 + Math.sin(a * 8 + 1) * 0.01) * clamp(r / (h * 0.2));
        pen.lineTo(cx + Math.cos(a) * r * wobble, cy + Math.sin(a) * r * wobble * FLAT);
      }
      pen.closePath();
    };
    // A short swell of three waves at the front; the water behind it is already calm.
    const swellWidth = h * 0.5;
    const steps = 40;
    const shine: [number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      const behind = (i / steps) * swellWidth;
      const r = front - behind;
      if (r <= 1) break;
      const strength = Math.sin((i / steps) * Math.PI) ** 0.8 * (1 - i / steps) * calm;
      const phase = (behind / swellWidth) * TAU * 2.5 - time * 1.4;
      const scale = 1 + (i === steps ? 0 : (Math.sin(phase) * strength * h * 0.075) / Math.max(r, h * 0.14));
      pen.save();
      outline(r);
      pen.clip();
      pen.drawImage(to, cx - cx * scale, cy - cy * scale, w * scale, h * scale);
      pen.restore();
      shine.push([r, Math.cos(phase) * strength]);
    }
    // Light catches the upper left of each wave and shade falls on the lower right.
    const light = pen.createLinearGradient(cx - reach * 0.6, cy - reach * 0.5, cx + reach * 0.6, cy + reach * 0.5);
    light.addColorStop(0, "rgba(235,243,255,1)");
    light.addColorStop(0.5, "rgba(180,204,255,0.12)");
    light.addColorStop(1, "rgba(8,16,54,1)");
    pen.strokeStyle = light;
    pen.lineWidth = swellWidth / steps + 1.2;
    for (const [r, amount] of shine) {
      if (amount < 0.02) continue;
      pen.globalAlpha = amount * 0.34;
      outline(r);
      pen.stroke();
    }
    pen.globalAlpha = 1;
    // Splash crown.
    const air = span(p, hit, hit + 0.3);
    if (air < 1) {
      for (let i = 0; i < 22; i++) {
        const angle = (i / 22) * TAU + noise(i) * 0.3;
        const far = h * (0.14 + noise(i + 8) * 0.3) * air;
        const high = Math.sin(air * Math.PI) * h * (0.14 + noise(i + 4) * 0.26);
        bubbleSkin(pen, cx + Math.cos(angle) * far, cy + Math.sin(angle) * far * FLAT - high, h * (0.008 + noise(i + 2) * 0.014) * (1 - air * 0.5), 1);
      }
    }
    return;
  }

  const fall = span(p, 0, hit) ** 2;
  const r = h * 0.075;
  const y = mix(-r * 3, cy - r * 0.4, fall);
  pen.save();
  pen.beginPath();
  pen.moveTo(cx, y - r * (1.6 + fall * 0.9));
  pen.bezierCurveTo(cx + r * 0.25, y - r * 0.9, cx + r, y - r * 0.5, cx + r, y + r * 0.1);
  pen.arc(cx, y + r * 0.1, r, 0, Math.PI);
  pen.bezierCurveTo(cx - r, y - r * 0.5, cx - r * 0.25, y - r * 0.9, cx, y - r * (1.6 + fall * 0.9));
  pen.save();
  pen.clip();
  // A real drop shows the world upside down.
  pen.translate(cx, y);
  pen.scale(-1, -1);
  pen.drawImage(to, -r * 2.6, -r * 1.7, r * 5.2, (r * 5.2 * h) / w);
  pen.restore();
  pen.strokeStyle = ice(0.85);
  pen.lineWidth = 2;
  pen.stroke();
  pen.restore();
  bubbleSkin(pen, cx, y + r * 0.1, r, 0.9);
};

// ---- Fire and ink share a cloudy field that decides when each spot changes ----

const FW = 320;
const FH = 180;
let cloud: Float32Array | null = null;

function clouds() {
  if (cloud) return cloud;
  cloud = new Float32Array(FW * FH);
  const lattice = (x: number, y: number) => noise(x * 1.37 + y * 57.31);
  for (let y = 0; y < FH; y++) {
    for (let x = 0; x < FW; x++) {
      let sum = 0;
      for (let octave = 0, size = 64, weight = 0.5; octave < 5; octave++, size /= 2, weight /= 2) {
        const [gx, gy] = [x / size, y / size];
        const [ix, iy] = [Math.floor(gx), Math.floor(gy)];
        const [fx, fy] = [smooth(gx - ix), smooth(gy - iy)];
        const shift = octave * 91;
        sum += weight * mix(
          mix(lattice(ix + shift, iy), lattice(ix + 1 + shift, iy), fx),
          mix(lattice(ix + shift, iy + 1), lattice(ix + 1 + shift, iy + 1), fx),
          fy,
        );
      }
      cloud[y * FW + x] = sum;
    }
  }
  return cloud;
}

/** Shows `to` where `depth` is above 0, and paints an edge in the colour that `tint` returns. */
function eat(
  pen: Pen, to: Source, w: number, h: number,
  depth: (x: number, y: number, cloud: number) => number,
  tint: (depth: number, out: number[]) => void,
) {
  const field = clouds();
  const mask = layer("mask", FW, FH);
  const edge = layer("edge", FW, FH);
  const holes = mask.pen.createImageData(FW, FH);
  const paint = edge.pen.createImageData(FW, FH);
  const color = [0, 0, 0, 0];
  for (let y = 0, i = 0; y < FH; y++) {
    for (let x = 0; x < FW; x++, i++) {
      const d = depth(x / FW, y / FH, field[i]);
      holes.data[i * 4 + 3] = clamp(d * 60) * 255;
      tint(d, color);
      paint.data.set(color, i * 4);
    }
  }
  mask.pen.putImageData(holes, 0, 0);
  edge.pen.putImageData(paint, 0, 0);
  const next = layer("next", w, h);
  next.pen.drawImage(mask.canvas, 0, 0, w, h);
  next.pen.globalCompositeOperation = "source-in";
  next.pen.drawImage(to, 0, 0, w, h);
  pen.drawImage(next.canvas, 0, 0);
  pen.drawImage(edge.canvas, 0, 0, w, h);
}

/** Blue fire eats the film from the bottom, leaving the next one behind it. */
const fire: Cut = (pen, from, to, w, h, p, time) => {
  pen.drawImage(from, 0, 0, w, h);
  const t = p * 1.75 - 0.3;
  eat(
    pen, to, w, h,
    (x, y, cloud) => t - ((1 - y) * 0.6 + Math.abs(x - 0.42) * 0.25 + cloud * 0.75 + Math.sin(time * 5 + x * 40 + cloud * 30) * 0.006),
    (d, out) => {
      if (d < -0.13 || d > 0.05) out[3] = 0;
      else if (d < -0.02) {
        // Scorched film ahead of the flame.
        const burn = (d + 0.13) / 0.11;
        out[0] = 4; out[1] = 7; out[2] = 26; out[3] = burn * 235;
      } else {
        const heat = 1 - Math.abs(d - 0.008) / 0.042;
        out[0] = 40 + heat * 215; out[1] = 100 + heat * 150; out[2] = 255; out[3] = clamp(heat * 1.7) * 255;
      }
    },
  );
  const life = Math.sin(clamp(p) * Math.PI);
  pen.save();
  pen.globalCompositeOperation = "lighter";
  glow(pen, w * 0.45, h * (1.15 - p * 1.1), w * 0.45, [[0, `rgba(29,78,216,${(life * 0.5).toFixed(3)})`], [1, "rgba(29,78,216,0)"]]);
  for (let i = 0; i < 60; i++) {
    const age = (noise(i) + time * (0.16 + noise(i + 20) * 0.3)) % 1;
    const x = (noise(i + 40) + Math.sin(time * 2 + i) * 0.012 + age * 0.05) * w;
    const y = h * (1.12 - p * 1.05 - age * 0.55 + noise(i + 70) * 0.2);
    pen.fillStyle = ice(life * (1 - age));
    pen.beginPath();
    pen.arc(x, y, (1 - age) * h * 0.0055 + 0.4, 0, TAU);
    pen.fill();
  }
  pen.restore();
};

const DROPS = [[0.32, 0.4, 0], [0.7, 0.3, 0.1], [0.56, 0.74, 0.18], [0.12, 0.78, 0.26], [0.9, 0.72, 0.3], [0.1, 0.12, 0.34]];

/** Drops of navy ink bloom through the film and clear to show the next one. */
const ink: Cut = (pen, from, to, w, h, p, time) => {
  pen.drawImage(from, 0, 0, w, h);
  eat(
    pen, to, w, h,
    (x, y, cloud) => {
      let best = -9;
      for (const [dx, dy, start] of DROPS) {
        if (p <= start * 0.8) continue;
        const grown = (p - start * 0.8) * 1.75;
        const distance = Math.hypot((x - dx) * 1.78, y - dy);
        best = Math.max(best, grown - distance - (cloud - 0.35) * (0.35 + grown * 0.75) + Math.sin(time * 0.8 + cloud * 24) * 0.012);
      }
      // The ink arrives first; the next film follows once it thins.
      return best - 0.3;
    },
    (d, out) => {
      out[0] = 12; out[1] = 20; out[2] = 60;
      if (d < -0.3) out[3] = 0;
      else if (d < 0) out[3] = clamp((d + 0.3) * 9) * 250;
      else out[3] = clamp(1 - d * 5) * 250;
      if (d > -0.06 && d < 0.2) {
        // A rim of brighter blue where the ink thins out.
        const rim = 1 - Math.abs(d - 0.07) / 0.13;
        out[0] = 12 + rim * 17; out[1] = 20 + rim * 58; out[2] = 60 + rim * 156;
      }
    },
  );
};

/** One per change of film, in order. */
export const cuts: Cut[] = [bullets, flashlight, lightning, bubbles, waterDrop, fire, ink];
