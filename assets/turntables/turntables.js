(() => {
  'use strict';
  const root = document.getElementById('assets');
  const select = s => root.querySelector(s);
  const grid = select('.rotor-grid'), filters = select('.rotor-filters');
  const toggle = select('.rotor-play'), scrub = select('input'), angle = select('output');
  const base = './assets/turntables/';
  const collections = [
  [
    "Featured",
    [
      [
        "traffic_cone_0000",
        "Traffic cone"
      ],
      [
        "delivery_van_0000",
        "Delivery van"
      ],
      [
        "street_bench_0000",
        "Bench"
      ],
      [
        "fire_hydrant_0000",
        "Fire hydrant"
      ],
      [
        "forklift_0000",
        "Forklift"
      ],
      [
        "traffic_light_0003",
        "Traffic light"
      ],
      [
        "road_work_barrier_fence_0000",
        "Work barrier"
      ],
      [
        "stroller_0000",
        "Stroller"
      ],
      [
        "kiosk_0000",
        "Kiosk"
      ],
      [
        "barrel_0000",
        "Barrel"
      ],
      [
        "roadside_tree_0000",
        "Street tree"
      ],
      [
        "water_barrier_0000",
        "Water barrier"
      ]
    ]
  ],
  [
    "Work zones",
    [
      [
        "road_work_barrier_fence_0002",
        "Work barrier 03"
      ],
      [
        "traffic_cone_0004",
        "Traffic cone"
      ],
      [
        "crash_cushion_0000",
        "Crash cushion"
      ],
      [
        "barrel_0001",
        "Barrel"
      ],
      [
        "water_barrier_0003",
        "Water barrier"
      ],
      [
        "bollard_0002",
        "Bollard"
      ],
      [
        "guardrail_end_terminal_0007",
        "Guardrail end"
      ],
      [
        "road_work_barrier_fence_0001",
        "Work barrier 02"
      ],
      [
        "concrete_wall_barrier_0002",
        "Concrete barrier"
      ],
      [
        "speed_bump_0000",
        "Speed bump"
      ],
      [
        "jersey_barrier_0005",
        "Jersey barrier"
      ],
      [
        "road_work_barrier_fence_0007",
        "Work barrier 08"
      ]
    ]
  ],
  [
    "Streets",
    [
      [
        "bus_stop_shelter_0007",
        "Bus shelter"
      ],
      [
        "mailbox_0003",
        "Mailbox"
      ],
      [
        "lamp_post_0000",
        "Lamp post"
      ],
      [
        "tree_planter_0002",
        "Tree planter"
      ],
      [
        "parking_meter_0002",
        "Parking meter"
      ],
      [
        "street_bench_0006",
        "Bench"
      ],
      [
        "bicycle_rack_0007",
        "Bicycle rack"
      ],
      [
        "phone_booth_0001",
        "Phone booth"
      ],
      [
        "trash_can_0004",
        "Trash can"
      ],
      [
        "fire_hydrant_0003",
        "Fire hydrant"
      ],
      [
        "kiosk_0008",
        "Kiosk"
      ],
      [
        "roadside_tree_0006",
        "Street tree"
      ]
    ]
  ],
  [
    "Vehicles",
    [
      [
        "ambulance_0003",
        "Ambulance 04"
      ],
      [
        "garbage_truck_0002",
        "Garbage truck 03"
      ],
      [
        "taxi_0001",
        "Taxi"
      ],
      [
        "fire_truck_0006",
        "Fire truck"
      ],
      [
        "school_bus_0003",
        "School bus"
      ],
      [
        "police_car_0004",
        "Police car"
      ],
      [
        "street_sweeper_0003",
        "Street sweeper"
      ],
      [
        "forklift_0003",
        "Forklift"
      ],
      [
        "delivery_van_0007",
        "Delivery van"
      ],
      [
        "tow_truck_0003",
        "Tow truck"
      ],
      [
        "garbage_truck_0004",
        "Garbage truck 05"
      ],
      [
        "ambulance_0002",
        "Ambulance 03"
      ]
    ]
  ],
  [
    "Variations",
    [
      [
        "traffic_cone_0003",
        "Traffic cone 04"
      ],
      [
        "traffic_cone_0006",
        "Traffic cone 07"
      ],
      [
        "traffic_cone_0007",
        "Traffic cone 08"
      ],
      [
        "traffic_cone_0008",
        "Traffic cone 09"
      ],
      [
        "traffic_cone_0001",
        "Traffic cone 02"
      ],
      [
        "traffic_cone_0009",
        "Traffic cone 10"
      ],
      [
        "street_bench_0001",
        "Bench 02"
      ],
      [
        "street_bench_0002",
        "Bench 03"
      ],
      [
        "street_bench_0004",
        "Bench 05"
      ],
      [
        "street_bench_0005",
        "Bench 06"
      ],
      [
        "street_bench_0008",
        "Bench 09"
      ],
      [
        "street_bench_0009",
        "Bench 10"
      ]
    ]
  ]
];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches, frame = 0, clock = 0, timer = 0, drag;
  const visible = new Set();
  const imagePath = (kind, id) => base + kind + '/' + id + (kind === 'gif' ? '.gif' : '.webp');
  const draw = el => {
    if (!el.sheet?.naturalWidth || el.last === frame) return;
    el.ctx.drawImage(el.sheet, frame % 10 * 300, Math.floor(frame / 10) * 232,
                     300, 232, 0, 0, 300, 232);
    el.last = frame;
  };
  function load(el) {
    if (el.sheet || el.failed || (!playing && !frame)) return;
    const img = new Image();
    el.sheet = img;
    img.decoding = 'async';
    img.onload = () => { if (el.sheet === img) draw(el); };
    img.onerror = () => {
      if (el.sheet !== img) return;
      el.failed = true;
      el.sheet = null;
      el.querySelector('canvas').hidden = true;
      el.querySelector('img').src = imagePath(playing ? 'gif' : 'posters', el.dataset.id);
    };
    img.src = imagePath('sheets', el.dataset.id);
  }
  function release(el) {
    visible.delete(el);
    if (el.sheet) {
      el.sheet.onload = el.sheet.onerror = null;
      el.sheet = null;
    }
    el.last = -1;
  }
  function rotate(i) {
    frame = (i % 100 + 100) % 100;
    scrub.value = frame;
    angle.value = Math.round(frame * 3.6) + '°';
    scrub.setAttribute('aria-valuetext', angle.value);
    visible.forEach(el => { load(el); draw(el); });
  }
  function tick(now) {
    if (now - clock >= 60) {
      const steps = Math.floor((now - clock) / 60);
      clock += steps * 60;
      rotate(frame + steps);
    }
    timer = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(timer);
    if (playing && visible.size && !document.hidden) {
      clock = performance.now();
      timer = requestAnimationFrame(tick);
    }
  }
  function setPlaying(value) {
    playing = value;
    toggle.classList.toggle('still', !playing);
    toggle.setAttribute('aria-label', playing ? 'Pause rotation' : 'Start rotation');
    toggle.querySelector('span').textContent = playing ? 'Pause' : 'Rotate';
    visible.forEach(el => {
      if (el.failed) el.querySelector('img').src = imagePath(playing ? 'gif' : 'posters', el.dataset.id);
      else if (playing) load(el);
    });
    sync();
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const el = entry.target;
      if (entry.isIntersecting && grid.contains(el)) {
        visible.add(el);
        load(el);
      } else release(el);
    }
    sync();
  });
  function show(groupIndex) {
    const [name, items] = collections[groupIndex];
    observer.disconnect();
    grid.querySelectorAll('.rotor-stage').forEach(release);
    grid.replaceChildren();
    [...filters.children].forEach((b,i) => b.setAttribute('aria-pressed', i === groupIndex));
    select('.rotor-position').textContent = name + ' · ' + items.length + ' assets';
    rotate(0);
    for (const [id, label] of items) {
      const card = document.createElement('figure');
      card.className = 'rotor-item';
      card.innerHTML = '<div class="rotor-stage"><img loading="lazy" width="300" height="232" alt="">' +
        '<canvas width="300" height="232" aria-hidden="true"></canvas></div>' +
        '<figcaption class="rotor-caption"><span></span><a download><svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"><path d="M8 1v9m-3-3 3 3 3-3M2 11v3h12v-3"/></svg>GIF</a></figcaption>';
      const stage = card.firstChild, link = card.querySelector('a');
      stage.dataset.id = id;
      stage.ctx = stage.querySelector('canvas').getContext('2d');
      stage.querySelector('img').alt = label + ' — ' + id;
      stage.querySelector('img').src = imagePath('posters',id);
      card.querySelector('span').textContent = label;
      link.href = imagePath('gif',id);
      link.setAttribute('aria-label', 'Download rotating GIF of ' + label + ' (' + id + ')');
      link.title = id + '.gif';
      grid.appendChild(card);
      observer.observe(stage);
    }
    sync();
  }
  collections.forEach(([name],i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = name;
    tab.addEventListener('click', () => show(i));
    filters.appendChild(tab);
  });
  toggle.addEventListener('click', () => setPlaying(!playing));
  scrub.addEventListener('input', () => { setPlaying(false); rotate(Number(scrub.value)); });
  grid.addEventListener('pointerdown', e => {
    const stage = e.target.closest('.rotor-stage');
    if (!stage || !e.isPrimary || e.button !== 0) return;
    drag = {x: e.clientX, start: frame, width: stage.clientWidth, id: e.pointerId, moved:false};
    stage.setPointerCapture(e.pointerId);
  });
  grid.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < 5) return;
    if (!drag.moved) setPlaying(false);
    drag.moved = true;
    rotate(drag.start + Math.round(dx / drag.width * 100));
  });
  grid.addEventListener('lostpointercapture', () => { drag = null; });
  motion.addEventListener('change', () => setPlaying(!motion.matches));
  document.addEventListener('visibilitychange', sync);
  show(0);
  setPlaying(playing);
})();
