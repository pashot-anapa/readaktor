const $ = (q) => document.querySelector(q),
  side = $("aside"),
  panel = $("footer"),
  cv = $("#art"),
  ic = (n) => icons[n] || "",
  cream = "#fff6e6",
  orange = "#ff7027",
  pics = [],
  fonts = ["unbounded", "manrope", "caveat", "Georgia"],
  names = ["Макеты", "Фото", "Текст", "Фильтры", "Стикеры", "Фактуры", "Слои"],
  symbols = [
    "layout-grid",
    "image",
    "type",
    "sliders-horizontal",
    "sticker",
    "blend",
    "layers",
  ];
document
  .querySelectorAll("[data-i]")
  .forEach((e) => (e.innerHTML = ic(e.dataset.i)));
const designs = [
  ["Кофе", "ВРЕМЯ\nКОФЕ", "вкусно здесь", 0],
  ["Интерьер", "НЕМНОГО\nИНТЕРЬЕРА", "тепла и деталей", 1],
  ["Завтраки", "ДОБРОЕ\nУТРО", "завтраки в Пашот", 2],
  ["Акция", "ЛОТОТРОН\nПРИЗОВ", "при заказе от 1 500 ₽", 0],
  ["Атмосфера", "МЕСТО\nВСТРЕЧИ", "за чашкой кофе", 2],
  ["Анонс", "СКОРО\nОТКРЫТИЕ", "ждём вас", 1],
];
const filters = [
    "Оригинал",
    "Янтарь",
    "Эспрессо",
    "Плёнка",
    "Молоко",
    "Графит",
    "Закат",
    "Сепия",
  ],
  fx = [
    [1, 1, 1, 0],
    [1.13, 1, 0.83, 0],
    [0.9, 0.78, 0.7, 0.15],
    [1.02, 0.96, 0.85, 0.36],
    [1.1, 1.05, 1, 0.23],
    [0.96, 0.97, 1, 1],
    [1.23, 0.92, 0.78, 0.14],
    [1.13, 0.97, 0.78, 1],
  ];
const stickers = [
  "Мазок",
  "Стрелка",
  "Овал",
  "Искра",
  "Сердце",
  "Чашка",
  "Метка",
  "Лучики",
  "Волна",
  "Линия",
  "Печать",
  "Бирка",
];
const paths = [
  "M3 63 Q58 23 95 27 L33 59 Q120 28 197 31",
  "M6 80 Q80 6 190 44 M155 12 L192 44 L147 62",
  "M172 18 C52 -14 -52 78 53 89 S265 19 131 15",
  "M100 3 Q102 47 146 50 Q103 53 100 97 Q97 53 54 50 Q97 46 100 3Z",
  "M100 91 C-4 26 81 -18 100 33 C124 -19 202 27 100 91Z",
  "M51 36 H136 Q136 89 94 89 Q51 89 51 36 M136 41 Q182 41 130 69 M46 94 H145 M80 25 Q67 17 81 5 M104 25 Q91 17 105 5",
  "M100 96 C-24 -20 224 -20 100 96 M113 38 A13 13 0 1 1 87 38 A13 13 0 1 1 113 38",
  "M100 4V96 M54 50H146 M67 17L133 83 M67 83L133 17",
  "M4 55 Q28 15 52 55 T100 55 T148 55 T196 55",
  "M5 50H195",
  "M144 50 A44 44 0 1 1 56 50 A44 44 0 1 1 144 50",
  "M5 25H195V75H5Z",
];
function layer(t, f = 0, z = 90, x = 55, y = 0.4, c = cream) {
  return { t, f, z, x, y, c, r: 0, a: 0, alpha: 100 };
}
function make(k) {
  let [, t, b, p] = designs[k],
    right = k % 3 === 2;
  return {
    k,
    p,
    h: 1350,
    zoom: 100,
    x: 50,
    y: 50,
    filter: 0,
    amount: 90,
    dark: 65,
    grain: 0,
    glow: 0,
    vig: 20,
    l: [
      layer("П А Ш О Т", 1, 29, 55, 0.035),
      layer(t, 0, [145, 92, 115, 98, 118, 92][k], 55, right ? 0.53 : 0.09),
      {
        anchor: true,
        ...layer(
          b,
          2,
          68,
          58,
          right ? 0.73 : 0.09 + ([145, 92, 115, 98, 118, 92][k] * 1.86) / 1350,
          orange,
        ),
      },
      layer("Г. А Н А П А   /   У Л. Г О Р Ь К О Г О,  6", 1, 21, 55, 0.936),
      layer("Е Д А  +  К О Ф Е", 1, 21, 835, 0.936),
      { ...layer("", 0, 86, 54, 0.88, orange), s: 9 },
    ],
  };
}
let state = make(0),
  idx = 1,
  tab = 0,
  historyList = [],
  future = [],
  boxes = [],
  drag,
  cache = document.createElement("canvas"),
  key = "";
function snapshot() {
  return JSON.stringify([state, idx]);
}
function record() {
  if (historyList.at(-1) != snapshot()) historyList.push(snapshot());
  if (historyList.length > 80) historyList.shift();
  future = [];
}
function restore(a, b) {
  if (!a.length) return;
  b.push(snapshot());
  [state, idx] = JSON.parse(a.pop());
  render();
}
$("#undo").onclick = () => restore(historyList, future);
$("#redo").onclick = () => restore(future, historyList);
function background(ctx, d, w, h) {
  let im = pics[d.p],
    demo = d.p < 3,
    sy = demo ? [434, 398, 390][d.p] : 0,
    ih = demo ? 1250 - sy : im.height,
    iw = im.width;
  let scale = (Math.max(w / iw, h / ih) * d.zoom) / 100;
  if (demo) scale = (Math.max(w / iw, (h * 0.72) / ih) * d.zoom) / 100;
  let dh = ih * scale,
    dw = iw * scale,
    dy = dh < h ? (h - dh) * 0.82 : ((h - dh) * d.y) / 100,
    dx = ((w - dw) * d.x) / 100;
  ctx.fillStyle = "#140e09";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(im, 0, sy, iw, ih, dx, dy, dw, dh);
  if (dy > 0) {
    for (let [a, b, c] of [
      [dy, dy + h * 0.19, 0],
      [dy + dh, dy + dh - h * 0.14, h],
    ]) {
      let g = ctx.createLinearGradient(0, a, 0, b);
      g.addColorStop(0, "#140e09");
      g.addColorStop(1, "#140e0900");
      ctx.fillStyle = g;
      ctx.fillRect(0, Math.min(c, b), w, Math.abs(c - b));
    }
  }
  if (d.filter || d.grain) {
    let data = ctx.getImageData(0, 0, w, h),
      v = data.data,
      m = fx[d.filter],
      u = d.amount / 100,
      seed = 12;
    for (let i = 0; i < v.length; i += 4) {
      let l = v[i] * 0.3 + v[i + 1] * 0.59 + v[i + 2] * 0.11,
        g = ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * d.grain;
      for (let j = 0; j < 3; j++) {
        let n = v[i + j];
        v[i + j] =
          n +
          u * ((n + (l - n) * m[3]) * m[j] + (d.filter === 3 ? 14 : 0) - n) +
          g;
      }
    }
    ctx.putImageData(data, 0, 0);
  }
  let g = ctx.createLinearGradient(0, 0, 0, h);
  for (let [p, a] of [
    [0, 1],
    [0.5, 0],
    [0.7, 0],
    [1, 1],
  ])
    g.addColorStop(p, "rgba(6,5,4," + (a * d.dark) / 100 + ")");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  for (let [x, y, a, b] of [
    [0.5, 0.5, "transparent", "rgba(0,0,0," + d.vig / 100 + ")"],
    [0, 0.62, "rgba(255,96,0," + d.glow / 100 + ")", "transparent"],
  ]) {
    g = ctx.createRadialGradient(w * x, h * y, 0, w * x, h * y, h * 0.68);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
}
function paint(c, d, main = false) {
  let w = c.width,
    h = Math.round((w * d.h) / 1080);
  if (c.height !== h) c.height = h;
  let ctx = c.getContext("2d");
  if (main) {
    let k = JSON.stringify({ ...d, l: null });
    if (k !== key) {
      cache.width = w;
      cache.height = h;
      background(cache.getContext("2d"), d, w, h);
      key = k;
    }
    ctx.drawImage(cache, 0, 0);
    boxes = [];
  } else background(ctx, d, w, h);
  ctx.save();
  ctx.scale(w / 1080, w / 1080);
  d.l.forEach((o, i) => {
    ctx.save();
    ctx.globalAlpha = o.alpha / 100;
    ctx.fillStyle = ctx.strokeStyle = o.c;
    let z = o.z,
      lines = o.t.split("\n"),
      lh = z * (o.f ? 1.14 : 0.94),
      sw = o.f ? 1 : 1.13;
    ctx.font = z + "px " + fonts[o.f];
    ctx.textBaseline = "alphabetic";
    let width =
        o.s != null
          ? z
          : Math.max(20, ...lines.map((t) => ctx.measureText(t).width)) * sw,
      height = o.s != null ? z / 2 : lines.length * lh;
    let x = o.x,
      y =
        o.y * d.h +
        (o.anchor
          ? (1350 - d.h) * (([145, 92, 115, 98, 118, 92][d.k] * 1.86) / 1350)
          : 0),
      angle = (o.r * Math.PI) / 180;
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(angle);
    ctx.translate(-width / 2, -height / 2);
    if (main) boxes.push({ x, y, width, height, angle });
    if (o.s != null) {
      ctx.scale(z / 200, z / 200);
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.lineWidth = 4;
      let path = new Path2D(paths[o.s]);
      if ([3, 11].includes(o.s)) ctx.fill(path);
      else ctx.stroke(path);
      if (o.s >= 10) {
        ctx.fillStyle = o.s === 11 ? "#141414" : o.c;
        ctx.font = (o.s === 11 ? 18 : 13) + "px unbounded";
        ctx.textAlign = "center";
        ctx.fillText(o.s === 11 ? "НОВИНКА" : "ПАШОТ", 100, 55);
      }
    } else {
      ctx.scale(sw, 1);
      ctx.textAlign = ["left", "center", "right"][o.a];
      lines.forEach((t, j) =>
        ctx.fillText(t, ((width / sw) * o.a) / 2, z * 0.8 + j * lh),
      );
    }
    if (main && drag && idx === i) {
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = orange;
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 6, y - 6, width + 12, height + 12);
    }
    ctx.restore();
  });
  ctx.restore();
}
function draw() {
  paint(cv, state, true);
  cv.style.setProperty("--ratio", 1080 / state.h);
  $("#format").value = state.h;
  $("#dims").textContent = "1080 × " + state.h;
  $("#undo").disabled = !historyList.length;
  $("#redo").disabled = !future.length;
}
function btn(root, t, fn, cl = "wide") {
  let b = document.createElement("button");
  b.innerHTML = t;
  b.className = cl;
  b.onclick = fn;
  root.append(b);
  return b;
}
function row(root) {
  let r = document.createElement("div");
  r.className = "row";
  root.append(r);
  return r;
}
function range(root, o, k, t, min = 0, max = 100) {
  let r = row(root);
  r.outerHTML = "<h3 class=row>" + t + "<output>" + o[k] + "</output></h3>";
  let a = document.createElement("input");
  a.type = "range";
  a.min = min;
  a.max = max;
  a.value = o[k];
  a.onpointerdown = record;
  a.onkeydown = record;
  a.oninput = () => {
    o[k] = +a.value;
    a.previousSibling.lastChild.textContent = a.value;
    draw();
  };
  root.append(a);
}
function select(i) {
  idx = i;
  document.body.classList.toggle("edit", i >= 0);
  properties();
  draw();
}
function add(o) {
  record();
  state.l.push(o);
  select(state.l.length - 1);
  if (tab === 6) menu();
}
function properties() {
  let o = state.l[idx];
  panel.innerHTML =
    "<h2>" + (o ? (o.s != null ? "Стикер" : "Текст") : "Фото") + "</h2>";
  if (!o) {
    btn(panel, ic("upload") + "Заменить фото", () => $("#file").click());
    range(panel, state, "zoom", "Масштаб", 100, 300);
    range(panel, state, "x", "По горизонтали");
    range(panel, state, "y", "По вертикали");
    range(panel, state, "dark", "Затемнение");
    return;
  }
  if (o.s == null) {
    let a = document.createElement("textarea");
    a.rows = 2;
    a.value = o.t;
    a.onfocus = record;
    a.oninput = () => {
      o.t = a.value;
      draw();
      if (tab === 6) menu();
    };
    panel.append(a);
    panel.insertAdjacentHTML(
      "beforeend",
      "<h3>Шрифт</h3><select>" +
        ["Unbounded Black", "Manrope", "Caveat", "Georgia"]
          .map(
            (t, i) =>
              "<option " +
              (i === o.f ? "selected" : "") +
              ">" +
              t +
              "</option>",
          )
          .join("") +
        "</select>",
    );
    panel.querySelector("select").onchange = (e) => {
      record();
      o.f = e.target.selectedIndex;
      draw();
    };
    let r = row(panel);
    ["left", "center", "right"].forEach((t, i) =>
      btn(
        r,
        ic("align-" + t),
        () => {
          record();
          o.a = i;
          select(idx);
        },
        i === o.a ? "on" : "",
      ),
    );
  }
  range(panel, o, "z", "Размер", 12, o.s != null ? 1080 : 240);
  panel.insertAdjacentHTML("beforeend", "<h3>Цвет</h3>");
  let r = row(panel);
  [cream, orange, "#ffffff", "#1c1917", "#b69a77"].forEach(
    (c) =>
      (btn(
        r,
        "",
        () => {
          record();
          o.c = c;
          select(idx);
        },
        "dot " + (c === o.c ? "chosen" : ""),
      ).style.background = c),
  );
  let color = document.createElement("input");
  color.type = "color";
  color.value = o.c;
  color.onclick = record;
  color.oninput = () => {
    o.c = color.value;
    draw();
  };
  r.append(color);
  range(panel, o, "r", "Поворот", -180, 180);
  range(panel, o, "alpha", "Непрозрачность");
  panel.insertAdjacentHTML("beforeend", "<hr>");
  r = row(panel);
  ["arrow-down", "arrow-up", "copy", "trash-2"].forEach((t, i) => {
    let b = btn(
      r,
      ic(t),
      () => {
        if (i === 2) return add({ ...o, y: Math.min(0.9, o.y + 0.06) });
        record();
        state.l.splice(idx, 1);
        if (i < 2) {
          idx += i ? 1 : -1;
          state.l.splice(idx, 0, o);
        } else idx = -1;
        render();
      },
      "",
    );
    b.title = ["На слой ниже", "На слой выше", "Копировать", "Удалить"][i];
    b.disabled = (i === 0 && !idx) || (i === 1 && idx === state.l.length - 1);
  });
  panel.insertAdjacentHTML(
    "beforeend",
    "<p>Перетащите текст или стикер на фото, чтобы изменить положение.</p>",
  );
}
function menu() {
  document
    .querySelectorAll("nav button")
    .forEach((b, i) => (b.className = i === tab ? "on" : ""));
  side.innerHTML = "<h2>" + names[tab] + "</h2>";
  let grid = document.createElement("div");
  grid.className = "grid";
  side.append(grid);
  function tile(t, d, fn, on) {
    let b = btn(
      grid,
      "<canvas width=220></canvas>" + t,
      fn,
      "tile " + (on ? "active" : ""),
    );
    paint(b.firstChild, d);
  }
  if (tab === 0) {
    designs.forEach(([t], i) =>
      tile(
        t,
        make(i),
        () => {
          record();
          let next = make(i);
          state = {
            ...state,
            k: i,
            l: next.l,
            p: state.p >= 3 ? state.p : next.p,
          };
          idx = 1;
          render();
        },
        state.k === i,
      ),
    );
    side.insertAdjacentHTML(
      "beforeend",
      "<p>Макет заменит надписи и стикеры. Загруженное фото останется.</p>",
    );
  }
  if (tab === 1) {
    btn(
      side,
      ic("upload") + "Загрузить фото",
      () => $("#file").click(),
      "orange wide",
    );
    side.append(grid);
    pics.forEach((p, i) =>
      tile(
        i < 3 ? ["Кофе", "Зал", "Панорама"][i] : "Фото " + (i - 2),
        { ...make(0), p: i, l: [] },
        () => {
          record();
          Object.assign(state, { p: i, zoom: 100, x: 50, y: 50 });
          idx = -1;
          render();
        },
        i === state.p,
      ),
    );
  }
  if (tab === 2) {
    ["ЗАГОЛОВОК", "Подпись", "От руки", "Классика"].forEach(
      (t, i) =>
        (btn(side, t, () => {
          add(
            layer(
              t,
              i,
              [85, 42, 90, 64][i],
              65,
              0.42,
              i === 2 ? orange : cream,
            ),
          );
          panel.querySelector("textarea").select();
        }).style.font = [16, 20, 30, 22][i] + "px " + fonts[i]),
    );
    side.insertAdjacentHTML("beforeend", "<h3>Готовые фразы</h3>");
    [
      "вкусно здесь",
      "КОФЕ С СОБОЙ",
      "П А Ш О Т",
      "Горького, 6",
      "от 1 500 ₽",
      "С добрым утром!",
    ].forEach((t, i) =>
      btn(side, t, () =>
        add(layer(t, i % 2 ? 1 : 2, 58, 65, 0.48, i % 2 ? cream : orange)),
      ),
    );
  }
  if (tab === 3) {
    filters.forEach((t, i) =>
      tile(
        t,
        { ...state, h: 1080, l: [], amount: 100, dark: 0, filter: i },
        () => {
          record();
          state.filter = i;
          render();
        },
        i === state.filter,
      ),
    );
    range(side, state, "amount", "Сила фильтра");
    range(side, state, "dark", "Затемнение");
  }
  if (tab === 4)
    stickers.forEach((t, i) =>
      tile(
        t,
        {
          ...make(0),
          h: 1080,
          dark: 100,
          p: 1,
          l: [{ ...layer("", 0, 840, 120, 0.31, orange), s: i }],
        },
        () => add({ ...layer("", 0, 380, 350, 0.43, orange), s: i }),
      ),
    );
  if (tab === 5) {
    ["Без фактуры", "Плёнка", "Свет из окна", "Виньетка"].forEach((t, i) => {
      let [grain, glow, vig] = [
        [0, 0, 0],
        [36, 9, 38],
        [5, 68, 22],
        [0, 0, 95],
      ][i];
      tile(t, { ...state, h: 1080, l: [], grain, glow, vig }, () => {
        record();
        Object.assign(state, { grain, glow, vig });
        render();
      });
    });
    range(side, state, "grain", "Зерно");
    range(side, state, "glow", "Тёплый свет");
    range(side, state, "vig", "Виньетка");
  }
  if (tab === 6) {
    for (let i = state.l.length - 1; i >= 0; i--) {
      let o = state.l[i];
      btn(
        side,
        "",
        () => {
          select(i);
          menu();
        },
        "wide clip " + (idx === i ? "on" : ""),
      ).textContent = stickers[o.s] || o.t || "Пустой текст";
    }
    btn(side, "Фоновое фото", () => {
      select(-1);
      menu();
    });
  }
}
function render() {
  menu();
  properties();
  draw();
}
names.forEach((n, i) =>
  btn(
    $("nav"),
    ic(symbols[i]) + n,
    () => {
      tab = i;
      document.body.classList.remove("edit");
      if (i === 1) idx = -1;
      render();
    },
    "",
  ),
);
$("#format").onchange = (e) => {
  record();
  state.h = +e.target.value;
  draw();
};
$("#upload").onclick = () => $("#file").click();
$("#file").onchange = async (e) => {
  let f = e.target.files[0];
  if (!f) return;
  let im = new Image();
  im.src = URL.createObjectURL(f);
  try {
    await im.decode();
    record();
    pics.push(im);
    Object.assign(state, { p: pics.length - 1, zoom: 100, x: 50, y: 50 });
    idx = -1;
    tab = 1;
    render();
  } catch {
    alert("Попробуйте фото в формате JPG или PNG");
  }
  e.target.value = "";
};
function point(e) {
  let b = cv.getBoundingClientRect();
  return [
    ((e.clientX - b.left) * 1080) / b.width,
    ((e.clientY - b.top) * 1080) / b.width,
  ];
}
cv.onpointerdown = (e) => {
  let [x, y] = point(e),
    i = boxes.findLastIndex((b) => {
      let u = x - b.x - b.width / 2,
        v = y - b.y - b.height / 2,
        c = Math.cos(b.angle),
        s = Math.sin(b.angle);
      return (
        Math.abs(u * c + v * s) < b.width / 2 + 12 &&
        Math.abs(v * c - u * s) < b.height / 2 + 12
      );
    });
  select(i);
  if (tab === 6) menu();
  if (i < 0) return;
  record();
  let o = state.l[i];
  drag = [x - o.x, y - boxes[i].y];
  cv.setPointerCapture(e.pointerId);
  draw();
};
cv.onpointermove = (e) => {
  if (!drag) return;
  let [x, y] = point(e),
    o = state.l[idx];
  o.anchor = false;
  o.x = Math.max(0, Math.min(1040, x - drag[0]));
  o.y = Math.max(0, Math.min(0.97, (y - drag[1]) / state.h));
  draw();
};
cv.onpointerup = cv.onpointercancel = () => {
  drag = null;
  draw();
};
Promise.all([
  ...Array.from({ length: 3 }, (_, i) => {
    let im = (pics[i] = new Image());
    im.src = i + ".jpg";
    return im.decode();
  }),
  ...fonts
    .slice(0, 3)
    .map((f) => document.fonts.load("40px " + f, "Пашот Cafe")),
]).then(render);
const dialog = document.createElement('dialog');
dialog.innerHTML = '<div class=row><b>Готовый PNG</b><button style="flex:none;margin-left:auto">Назад</button></div><img alt="Готовый пост"><p role="status"></p><div class=row><button class=orange hidden>Поделиться</button><a class=orange>Скачать PNG</a></div>';
document.body.append(dialog);
const [back,share] = dialog.querySelectorAll('button');
const preview = dialog.querySelector('img'), link = dialog.querySelector('a'), note = dialog.querySelector('p');
let png, blobURL;
back.onclick = () => dialog.close();
share.onclick = async () => {
  try {
    await navigator.share({ files: [png] });
  } catch (error) {
    if (error.name !== 'AbortError') note.textContent = 'Удерживайте картинку и выберите сохранение в «Фото» или откройте редактор в Safari.';
  }
};
link.onclick = () => {
  note.textContent = 'Проверьте «Загрузки» в приложении «Файлы». Если загрузка не началась, удерживайте изображение для сохранения.';
};
$('#save').onclick = () => {
  drag = null;
  draw();
  const filename = 'Pashot-1080x' + cv.height + '.png';
  preview.removeAttribute('src');
  share.hidden = link.hidden = true;
  note.textContent = 'Подготовка PNG…';
  dialog.showModal();
  cv.toBlob(blob => {
    if (!blob) {
      note.textContent = 'Не удалось создать файл. Попробуйте ещё раз.';
      return;
    }
    if (blobURL) URL.revokeObjectURL(blobURL);
    blobURL = URL.createObjectURL(blob);
    preview.src = link.href = blobURL;
    link.download = filename;
    link.hidden = false;
    png = new File([blob], filename, {type:'image/png'});
    try { share.hidden = !navigator.canShare?.({files:[png]}); } catch { share.hidden = true; }
    note.textContent = share.hidden ? 'На iPhone удерживайте картинку для сохранения в «Фото». Если меню не появилось, откройте редактор в Safari.' : 'На iPhone нажмите «Поделиться» → «Сохранить изображение». Для загрузки в «Файлы» выберите «Скачать PNG».';
  }, 'image/png');
};
