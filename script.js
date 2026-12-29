(() => {
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('mainNav');

  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open navigation');
      });
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open navigation');
        menuToggle.focus();
      }
    });
  }

  const models = {
    prototype: {
      src: 'https://vignette.wikia.nocookie.net/wipeout/images/1/16/Qirex_Prototype.png/revision/latest?cb=20170622135627',
      alt: 'Qirex Prototype in-game model from WipEout 2048, with a dark carbon-fibre finish',
      edition: 'WIPEOUT 2048 / PROTOTYPE',
      caption: 'QIREX PROTOTYPE',
      description: 'A dark, stripped-back frame with a compact profile and visible hardpoints.'
    },
    speed: {
      src: 'https://vignette.wikia.nocookie.net/wipeout/images/f/f6/Qirex_Speed.png/revision/latest?cb=20170622135459',
      alt: 'Qirex Speed anti-gravity craft from WipEout 2048, shown in purple and white livery',
      edition: 'WIPEOUT 2048 / SPEED',
      caption: 'QIREX SPEED',
      description: 'The purple-and-white Qirex livery, green canopy and broad armoured shoulders.'
    }
  };

  const modelImage = document.getElementById('modelImage');
  const modelEdition = document.getElementById('modelEdition');
  const modelCaption = document.getElementById('modelCaption');
  const modelDescription = document.getElementById('modelDescription');

  document.querySelectorAll('.qx-model-button').forEach(button => {
    button.addEventListener('click', () => {
      const model = models[button.dataset.model];
      if (!model || !modelImage) return;

      document.querySelectorAll('.qx-model-button').forEach(item => {
        item.setAttribute('aria-pressed', String(item === button));
      });

      modelImage.src = model.src;
      modelImage.alt = model.alt;
      modelEdition.textContent = model.edition;
      modelCaption.textContent = model.caption;
      modelDescription.textContent = model.description;
    });
  });

  // Preserve the layout if an external image host is temporarily unavailable.
  document.querySelectorAll('.qx-body img').forEach(image => {
    image.addEventListener('error', () => {
      image.classList.add('qx-image-unavailable');
      image.setAttribute('alt', image.alt + ' (external image currently unavailable)');
    }, { once: true });
  });
})();
