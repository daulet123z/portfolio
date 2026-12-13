// Пиксельный питомец для сайта: спрайты и поведение перенесены из cyber_pet.pyw
(() => {
const B = "................";
const BASE = [B, B, B, B,
  "..bbbbbbbbbbbb..", "..bbbbbbbbbbbb..", "..bbbbbbbbbbbb..",
  ".bbkkbbbbbbkkbb.", ".bbkkbbbbbbkkbb.", ".bbbbbbbbbbbbbb.",
  "..bbbbbbbbbbbb..", "..bbbbbbbbbbbb..", "..bbbbbbbbbbbb..",
  "..bb.bb..bb.bb..", "..bb.bb..bb.bb..", "..bb.bb..bb.bb.."];
const patch = (rows, ch) => rows.map((l, i) => ch[i] ?? l);
const cells = (rows, list) => {
  const g = rows.map(l => l.split(""));
  for (const [r, c, v] of list) g[r][c] = v;
  return g.map(l => l.join(""));
};
const CLOSED = {7: ".bbbbbbbbbbbbbb.", 8: ".bbkkbbbbbbkkbb."};
const RIGHT = {7: ".bbbkkbbbbbbkkb.", 8: ".bbbkkbbbbbbkkb."};
const SQUINT = {6: "..bkbbbbbbbbkb..", 7: ".bbbkbbbbbbkbbb.", 8: ".bbkbbbbbbbbkbb."};
const HAPPY = {7: ".bbbkbbbbbbkbbb.", 8: ".bbkbkbbbbkbkbb."};
const LA = {15: ".....bb.....bb.."}, LB = {15: "..bb.....bb....."};
const L_UP = [[8,1,"."],[9,1,"."],[6,0,"b"],[5,0,"b"]];
const R_UP = [[8,14,"."],[9,14,"."],[6,15,"b"],[5,15,"b"]];
const W_HI = [[8,14,"."],[9,14,"."],[6,15,"b"],[5,15,"b"],[4,15,"b"]];
const W_LO = [[8,14,"."],[9,14,"."],[7,15,"b"],[6,15,"b"]];
const WIDE = [[6,3,"k"],[6,4,"k"],[6,11,"k"],[6,12,"k"]];
const YAWN = [[10,7,"k"],[10,8,"k"],[11,7,"k"],[11,8,"k"]];
const UP = {6: "..bkkbbbbbbkkb..", 7: ".bbkkbbbbbbkkbb.", 8: ".bbbbbbbbbbbbbb."};
const SIT = patch(BASE, {...UP, 14: B, 15: B});
const squat = r => [B, B, ...r.slice(0, 13), r[15]];
const S = {
  stand: BASE, blink: patch(BASE, CLOSED),
  step_a: patch(BASE, {...RIGHT, ...LA}), step_b: patch(BASE, {...RIGHT, ...LB}),
  look: patch(BASE, RIGHT), fall: patch(BASE, SQUINT),
  sleep: squat(patch(BASE, CLOSED)),
  wave_a: cells(patch(BASE, HAPPY), W_HI), wave_b: cells(patch(BASE, HAPPY), W_LO),
  alarm_a: cells(patch(BASE, LA), [...WIDE, ...L_UP, ...R_UP]),
  alarm_b: cells(patch(BASE, LB), [...WIDE, ...L_UP, ...R_UP]),
  yawn: cells(patch(BASE, CLOSED), [...L_UP, ...R_UP, ...YAWN]),
  dance_a: cells(patch(BASE, {...HAPPY, ...LA}), L_UP),
  dance_b: cells(patch(BASE, {...HAPPY, ...LB}), R_UP),
  sit: SIT, sit_blink: patch(SIT, {6: "..bbbbbbbbbbbb..", 7: ".bbkkbbbbbbkkbb."}),
  sit_toss: cells(SIT, R_UP), sit_chew: cells(SIT, [[10,7,"k"],[10,8,"k"]]),
};
window.PET_SPRITES = S;
const PAL = {b: "#d97757", k: "#000000"};
const SOFA_PAL = {d: "#3a479b", m: "#5b6ee1", c: "#8796f2", l: "#3b2a20"};
const SOFA = ["...dddddddddddddddddd...", "..dmmmmmmmmmmmmmmmmmmd..", "..dmmmmmmmmmmmmmmmmmmd..",
  "..dmmmmmmmmmmmmmmmmmmd..", "dddmmmmmmmmmmmmmmmmmmddd", "dmmdccccccccccccccccdmmd",
  "dmmdccccccccccccccccdmmd", "dmmddddddddddddddddddmmd", "dmmmmmmmmmmmmmmmmmmmmmmd",
  "dddddddddddddddddddddddd", ".ll..................ll."];
const POP_PAL = {y: "#ffe08a", o: "#f4b942", r: "#e23b3b", w: "#ffffff"};
const POP = [".yyo.", "yyoyy", "rwrwr", "rwrwr", ".rwr."];

const PHRASES = [
  "Пароль 123456 — это не пароль, это приглашение.", "Задача D на Codeforces сама себя не решит.",
  "Не забудь поесть!", "Обновись уже, там патчи безопасности.", "Включи 2FA — это минута, а спасает годы.",
  "Попей воды, хакер.", "Ctrl+S. Просто на всякий случай.", "Сделай бэкап. Будущий ты скажет спасибо.",
  "Пароли в .txt на рабочем столе? Серьёзно?", "TLE? Может, не O(n²)?",
  "WA на 2-м тесте — проверь переполнение int.", "Отведи глаза от экрана на 20 секунд.",
  "Ты молодец. Серьёзно.", "git commit -m \"работает, не трогать\"", "Выпрями спину!",
  "sudo сделай мне бутерброд", "Прочитай условие ещё раз. Медленно.",
];
const LIFT = ["эй! поставь меня!", "аааа! высоко!", "куда мы?!", "я боюсь высоты!"];
const LAND = ["фух…", "больше так не делай!", "я в порядке!", "мягкая посадка!"];
const pick = a => a[Math.floor(Math.random() * a.length)];
const G = 2600, JUMP = 720, BOUNCE = 0.28, WALK = 55;

function draw(ctx, rows, pal, x, y, s, flip) {
  const w = rows[0].length;
  rows.forEach((line, r) => {
    for (let c = 0; c < w; c++) {
      const ch = line[c];
      if (ch === ".") continue;
      ctx.fillStyle = pal[ch];
      const d = devicePixelRatio || 1, cc = flip ? w - 1 - c : c;
      const x0 = Math.round((x + cc * s) * d) / d, x1 = Math.round((x + (cc + 1) * s) * d) / d;
      const y0 = Math.round((y + r * s) * d) / d, y1 = Math.round((y + (r + 1) * s) * d) / d;
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
  });
}

window.createPet = function (stage, opt = {}) {
  const cv = document.createElement("canvas");
  const bub = document.createElement("div");
  bub.className = "bubble";
  bub.hidden = true;
  stage.append(cv, bub);
  const ctx = cv.getContext("2d");
  const s = opt.scale || 5, P = 16 * s;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0, H = 0;
  const p = {x: 40, y: 0, vx: 0, vy: 0, dir: 1, air: false, state: "stand", t: 0, until: 2,
    dist: 0, squint: 0, blink: 0, sofa: null, kernel: null, chew: 0, nextToss: 2, end: 0};
  const ro = new ResizeObserver(() => {
    const r = stage.getBoundingClientRect(), d = devicePixelRatio || 1;
    W = r.width; H = r.height;
    cv.width = W * d; cv.height = H * d;
    cv.style.width = W + "px"; cv.style.height = H + "px";
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.imageSmoothingEnabled = false;
    if (!p.air && p.state !== "held") p.y = H - P;
    p.x = Math.min(p.x, Math.max(0, W - P));
  });
  ro.observe(stage);

  let bubT = 0, bubText = "", bubShown = 0;
  function say(text) {
    bubText = text; bubShown = 0;
    bubT = Math.max(5, text.length * 0.065) + text.length / 70;
    bub.hidden = false; bub.textContent = "";
  }
  function set(state, dur) { p.state = state; p.t = 0; p.until = dur; }
  function jump() { if (p.air) return; p.air = true; p.vy = -JUMP; p.vx = 0; set("jump", 9); }
  function idle() {
    const r = Math.random();
    if (r < 0.5) { p.dir = Math.random() < 0.5 ? -1 : 1; set("walk", 3 + Math.random() * 5); }
    else if (r < 0.75) set("stand", 2 + Math.random() * 3);
    else if (r < 0.88) set("look", 2.4);
    else if (r < 0.95) set("dance", 4);
    else set("sleep", 8 + Math.random() * 6);
  }
  const api = {
    say, jump: () => { jump(); say(pick(PHRASES)); },
    wave: () => { stopCinema(); set("wave", 1.8); say("привет!"); },
    dance: () => { stopCinema(); set("dance", 4); },
    sleep: () => { stopCinema(); set("sleep", 10); },
    cinema: () => startCinema(),
  };

  function startCinema() {
    if (p.air || p.state === "held") return;
    const sx = Math.max(10, Math.min(W - 24 * s - 10, W / 2 - 12 * s));
    p.sofa = {x: sx, y: H - 11 * s};
    p.state = "to_sofa"; p.t = 0; p.end = 25; p.nextToss = 1.5;
    say("о, кино! щас вернусь…");
  }
  function stopCinema() {
    if (!p.sofa) return;
    p.sofa = null; p.kernel = null; p.y = H - P;
  }

  // мышь: клик — прыжок, тащить — бросить
  let drag = null;
  cv.addEventListener("pointerdown", e => {
    const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    if (mx < p.x || mx > p.x + P || my < p.y + 3 * s || my > p.y + P) return;
    drag = {ox: mx - p.x, oy: my - p.y, sx: mx, sy: my, moved: false, hist: [[mx, my, performance.now()]]};
    cv.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  cv.addEventListener("pointermove", e => {
    const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    const over = mx > p.x && mx < p.x + P && my > p.y + 3 * s && my < p.y + P;
    cv.style.cursor = drag ? "grabbing" : over ? "grab" : "";
    if (!drag) return;
    if (!drag.moved && Math.hypot(mx - drag.sx, my - drag.sy) > 4) {
      drag.moved = true; stopCinema(); p.air = false; set("held", 99); say(pick(LIFT));
    }
    if (drag.moved) {
      p.x = Math.max(0, Math.min(W - P, mx - drag.ox));
      p.y = Math.max(-2 * s, Math.min(H - P, my - drag.oy));
      drag.hist.push([mx, my, performance.now()]);
      if (drag.hist.length > 5) drag.hist.shift();
    }
  });
  const up = () => {
    if (!drag) return;
    if (!drag.moved) {
      if (p.sofa) say(pick(["тсс! смотрим!", "не мешай, тут самое интересное", "*хрум*"]));
      else api.jump();
    } else {
      const h = drag.hist, a = h[0], b = h[h.length - 1], dt = Math.max(16, b[2] - a[2]) / 1000;
      const cl = v => Math.max(-1500, Math.min(1500, v));
      p.vx = cl((b[0] - a[0]) / dt); p.vy = cl((b[1] - a[1]) / dt);
      p.air = true; set("fall", 9);
    }
    drag = null;
  };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);

  function frame() {
    const st = p.state, t = p.t, blink = p.blink > 0;
    if (p.squint > 0) return "fall";
    switch (st) {
      case "walk": case "to_sofa": return Math.floor(p.dist / 9) % 2 ? "step_a" : "step_b";
      case "jump": return "look";
      case "fall": return "fall";
      case "held": return Math.floor(t * 8) % 2 ? "alarm_a" : "alarm_b";
      case "wave": return Math.floor(t * 6) % 2 ? "wave_a" : "wave_b";
      case "dance": return Math.floor(t * 4) % 2 ? "dance_a" : "dance_b";
      case "sleep": return "sleep";
      case "yawn": return "yawn";
      case "look": return "look";
      case "sit":
        if (p.kernel && p.kernel.t < 0.25) return "sit_toss";
        if (p.chew > 0) return Math.floor(p.chew * 8) % 2 ? "sit_chew" : "sit";
        return blink ? "sit_blink" : "sit";
      default: return blink ? "blink" : "stand";
    }
  }

  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (W) step(dt), render(dt);
    requestAnimationFrame(tick);
  }
  function step(dt) {
    p.t += dt;
    if (p.squint > 0) p.squint -= dt;
    p.blink -= dt;
    if (p.blink < -3.5 + Math.random() * 0.02) p.blink = 0.16;
    const ground = H - P;
    if (p.air) {
      p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < 0 || p.x > W - P) { p.x = Math.max(0, Math.min(W - P, p.x)); p.vx *= -0.5; }
      if (p.y >= ground) {
        p.y = ground;
        if (p.vy > 500) { p.vy *= -BOUNCE; p.vx *= 0.6; }
        else {
          p.air = false; p.vy = p.vx = 0;
          if (p.state === "fall") { p.squint = 0.6; if (Math.random() < 0.5) say(pick(LAND)); }
          set("stand", 1.5);
        }
      }
      return;
    }
    if (p.state === "held") return;
    if (p.state === "walk" || p.state === "to_sofa") {
      let target = p.dir * WALK;
      if (p.state === "to_sofa") {
        const goal = p.sofa.x + 4 * s;
        if (Math.abs(goal - p.x) < 3) { p.state = "sit"; p.t = 0; p.y = p.sofa.y - 10 * s; return; }
        p.dir = goal > p.x ? 1 : -1; target = p.dir * WALK * 1.6;
      }
      p.vx += (target - p.vx) * Math.min(1, 6 * dt);
      p.x += p.vx * dt; p.dist += Math.abs(p.vx * dt);
      if (p.x < 0 || p.x > W - P) { p.x = Math.max(0, Math.min(W - P, p.x)); p.dir *= -1; p.vx = 0; }
    } else p.vx = 0;
    if (p.state === "sit") return cinema(dt);
    if (p.state === "to_sofa") return;
    if (p.t > p.until) {
      if (p.state === "sleep") { set("yawn", 1.3); return; }
      if (p.state === "yawn") { say("доброе утро!"); set("stand", 2); return; }
      if (calm) set("stand", 5); else idle();
    }
  }
  function cinema(dt) {
    p.end -= dt;
    if (p.end <= 0) { say(pick(["хорошее было кино!", "титры? я пошёл"])); stopCinema(); set("stand", 2); return; }
    if (p.chew > 0) p.chew -= dt;
    const k = p.kernel;
    if (k) {
      k.t += dt;
      if (k.t >= 0.5) {
        p.kernel = null;
        if (k.miss) say("ой"); else { p.chew = 1; if (Math.random() < 0.3) say("хрум"); }
      }
    } else if ((p.nextToss -= dt) <= 0) {
      p.kernel = {t: 0, miss: Math.random() < 0.15}; p.nextToss = 2 + Math.random() * 2;
    }
  }
  function render(dt) {
    ctx.clearRect(0, 0, W, H);
    const sf = p.sofa;
    if (sf) {
      draw(ctx, SOFA, SOFA_PAL, sf.x, sf.y, s, false);
    }
    const name = frame();
    const flip = ["step_a", "step_b", "look", "jump", "to_sofa"].includes(name) || name.startsWith("step") ? p.dir < 0 : false;
    draw(ctx, S[name], PAL, p.x, p.y, s, flip);
    if (sf) {
      const ps = s * 5 / 6, px = sf.x + 20 * s, py = sf.y + 4 * s - 5 * ps;
      draw(ctx, POP, POP_PAL, px, py, ps, false);
      const k = p.kernel;
      if (k && k.t > 0.1) {
        const u = (k.t - 0.1) / 0.4, x0 = p.x + 15 * s, x1 = p.x + (k.miss ? 3 : 7.5) * s;
        const y0 = p.y + 4 * s, y1 = p.y + (k.miss ? 16 : 10) * s;
        ctx.fillStyle = "#ffe08a";
        ctx.fillRect(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 6 * s, s, s);
      }
    }
    if (p.state === "sleep") {
      ctx.fillStyle = "#d97757"; ctx.font = `bold ${12 + s}px Consolas, monospace`;
      const z = (p.t * 0.8) % 1;
      ctx.fillText("z", p.x + 10 * s + z * 10, p.y + 2 * s - z * 24);
      ctx.fillText("z", p.x + 12 * s + z * 8, p.y - 1 * s - z * 18);
    }
    if (p.state === "held") {
      ctx.fillStyle = "#ffcc33"; ctx.font = `bold ${14 + s * 2}px Consolas, monospace`;
      ctx.fillText("!", p.x + P + 2, p.y + 6 * s);
    }
    // облачко
    if (!bub.hidden) {
      bubT -= dt;
      if (bubShown < bubText.length) { bubShown += 70 * dt; bub.textContent = bubText.slice(0, Math.ceil(bubShown)); }
      const bw = bub.offsetWidth;
      bub.style.left = Math.max(4, Math.min(W - bw - 4, p.x + P / 2 - bw / 2)) + "px";
      bub.style.top = (p.y + 3 * s - bub.offsetHeight - 8) + "px";
      if (bubT <= 0) bub.hidden = true;
    }
  }
  bub.addEventListener("click", () => (bub.hidden = true));
  p.x = opt.startX ?? 40;
  requestAnimationFrame(tick);
  if (opt.greet !== false) setTimeout(() => api.wave(), 600);
  return api;
};
})();
