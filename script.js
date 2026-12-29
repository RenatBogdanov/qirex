(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // Scroll progress and subtle reveal transitions.
  const progress = $('#progress');
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    $$('.doctrine-card, .fleet-intro, .fleet-layout, .engineering-heading, .engineering-layout, .pilots-layout, .enlist-layout').forEach(el => {
      el.classList.add('reveal');
      revealObserver.observe(el);
    });
  }

  // Mobile navigation.
  const menuToggle = $('#menuToggle');
  const nav = $('.main-nav');
  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  $$('.main-nav a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));

  // Pointer parallax for the hero craft (disabled on touch / reduced motion).
  const hero = $('.hero');
  const machine = $('#heroMachine');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      machine.style.transform = `translate3d(${x * -14}px, ${y * -10}px, 0) rotateY(${x * 2.4}deg)`;
    });
    hero.addEventListener('pointerleave', () => { machine.style.transform = ''; });
  }

  // Craft selector.
  const crafts = {
    fx350: {
      number: '01', name: 'FX350', cls: 'HEAVY CLASS / FX SERIES', description: 'A reinforced platform built around a singular idea: put the power down and make it count. The FX350 favours stability and overwhelming thrust over delicate manoeuvres.', thrust: 'MAX OVERDRIVE', chassis: 'REINFORCED', flight: 'HEAVY / STABLE', watermark: 'FX350', tag: 'QIREX / RACING DIVISION'
    },
    ls07: {
      number: '02', name: 'LS-07', cls: 'LEGACY CLASS / LS SERIES', description: 'A nod to the long, low Qirex silhouette: a machine imagined around clean lines, direct feedback and speed that feels mechanical rather than effortless.', thrust: 'SUSTAINED OUTPUT', chassis: 'LOW PROFILE', flight: 'DIRECT / PRECISE', watermark: 'LS—07', tag: 'QIREX / LEGACY ARCHIVE'
    },
    prototype: {
      number: '03', name: 'PROTOTYPE', cls: 'R&D CLASS / FLIGHT TEST', description: 'An experimental frame for engineers who would rather question the brief than follow it. Adaptive field geometry and an unproven propulsion layout define this concept.', thrust: 'ADAPTIVE VECTOR', chassis: 'EXPERIMENTAL', flight: 'UNVALIDATED', watermark: 'QX—R&D', tag: 'QIREX / RESEARCH DIVISION'
    }
  };
  const craftImage = $('#craftImage');
  $$('.fleet-option').forEach(button => button.addEventListener('click', () => {
    const craft = crafts[button.dataset.craft];
    if (!craft) return;
    $$('.fleet-option').forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
    });
    $('#craftNumber').textContent = craft.number;
    $('#craftName').textContent = craft.name;
    $('#craftClass').textContent = craft.cls;
    $('#craftDescription').textContent = craft.description;
    $('#statThrust').textContent = craft.thrust;
    $('#statChassis').textContent = craft.chassis;
    $('#statFlight').textContent = craft.flight;
    $('#craftWatermark').textContent = craft.watermark;
    $('.craft-tag').textContent = craft.tag;
    craftImage.alt = `Qirex ${craft.name} fan concept craft`;
    craftImage.style.transform = 'scale(.94) rotate(-2deg)';
    window.setTimeout(() => { craftImage.style.transform = ''; }, 180);
  }));

  // Interactive engineering diagram.
  const systems = [
    { id: 'reactor', no: '01', symbol: 'ϟ', title: 'POWER CORE', text: 'The heart of the platform. A fictional high-output core concept designed to deliver a sustained surge instead of a short, fragile peak. Power is only useful when the chassis can accept it.', priority: 'CONTINUOUS OUTPUT', maintenance: 'RESTRICTED' },
    { id: 'coils', no: '02', symbol: '⌁', title: 'FIELD COILS', text: 'A distributed magnetic field system imagined to keep a heavy craft composed through long, loaded corners. The objective is not delicate agility; it is predictable force at the edge of grip.', priority: 'FIELD STABILITY', maintenance: 'CALIBRATION REQUIRED' },
    { id: 'thrusters', no: '03', symbol: '»', title: 'THRUST ARRAY', text: 'Vectorised propulsion channels translate raw output into forward commitment. The geometry is deliberately overbuilt: thrust should arrive when the pilot asks for it, not a moment later.', priority: 'INSTANT RESPONSE', maintenance: 'HIGH LOAD' }
  ];
  let activeSystem = 0;
  const showSystem = index => {
    activeSystem = (index + systems.length) % systems.length;
    const system = systems[activeSystem];
    $('#systemNo').textContent = system.no;
    $('#systemSymbol').textContent = system.symbol;
    $('#systemTitle').textContent = system.title;
    $('#systemText').textContent = system.text;
    $('#systemPriority').textContent = system.priority;
    $('#systemMaintenance').textContent = system.maintenance;
    $('#systemCounter').textContent = `${system.no} / 03`;
    $$('.hotspot').forEach(button => button.classList.toggle('is-selected', button.dataset.system === system.id));
  };
  $$('.hotspot').forEach(button => button.addEventListener('click', () => {
    const index = systems.findIndex(system => system.id === button.dataset.system);
    if (index >= 0) showSystem(index);
  }));
  $('#systemPrev').addEventListener('click', () => showSystem(activeSystem - 1));
  $('#systemNext').addEventListener('click', () => showSystem(activeSystem + 1));

  // A small live readout, deliberately illustrative rather than a real performance measurement.
  const thrust = $('#thrustValue');
  const started = performance.now();
  const animateReadout = now => {
    const value = 94.8 + Math.sin((now - started) / 1400) * 0.6;
    thrust.textContent = value.toFixed(1);
    if (!reduceMotion) requestAnimationFrame(animateReadout);
  };
  if (!reduceMotion) requestAnimationFrame(animateReadout);

  // Front-end-only form confirmation.
  $('#enlistForm').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = new FormData(form).get('name').toString().trim();
    if (name.length < 2) return;
    const code = `QX-${Math.floor(1000 + Math.random() * 9000)}`;
    $('#formMessage').textContent = `SIMULATION COMPLETE / ${code} — APPLICATION STORED IN THIS PAGE SESSION ONLY. NOTHING WAS TRANSMITTED.`;
    $('#formMessage').style.color = '#7b3b99';
    form.querySelector('button[type="submit"]').innerHTML = 'APPLICATION LOGGED <span>✓</span>';
  });
})();