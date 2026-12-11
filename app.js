(() => {
  const { profile, projects } = window.portfolio;
  const $ = selector => document.querySelector(selector);
  const dialog = $('#detail-dialog');
  const dialogContent = $('#dialog-content');
  const canvas = $('#world');
  const [erebo, tunning, clickfast] = ['erebo', 'tunning', 'clickfast'].map(id => projects.find(project => project.id === id));
  const zoneList = [
    { id: erebo.id, title: 'Laboratorio ' + erebo.name, description: [erebo.type, ...erebo.technology].join(' · ') },
    { id: tunning.id, title: 'Taller móvil', description: [tunning.name, clickfast.name].join(' · ') },
    { id: 'perfil', title: 'Escritorio del Señor 00', description: 'Perfil · Tecnologías · Contacto' }
  ];

  function node(tag, className = '', value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  }

  function action(label, className, handler) {
    const button = node('button', className, label);
    button.type = 'button';
    button.addEventListener('click', handler);
    return button;
  }

  function link(label, url, className = 'quiet-link') {
    const anchor = node('a', className, label);
    anchor.href = url;
    return anchor;
  }

  function withArrow(element) {
    const arrow = node('span', 'arrow-up-right');
    arrow.setAttribute('aria-hidden', 'true');
    element.append(arrow);
    return element;
  }

  function listTags(technologies) {
    if (!technologies.length) return node('p', 'pending', 'Pendiente de confirmar.');
    const list = node('ul', 'tags');
    list.setAttribute('aria-label', 'Tecnologías');
    for (const technology of technologies) list.append(node('li', '', technology));
    return list;
  }

  let soundEnabled = false;
  let audio;

  function sound(effect) {
    if (!soundEnabled) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const notes = { select: [440, 660], win: [523, 659, 784], caught: [294, 196] };
      for (const [index, pitch] of notes[effect].entries()) {
        const oscillator = audio.createOscillator();
        const level = audio.createGain();
        const start = audio.currentTime + index * .085;
        oscillator.type = 'triangle';
        oscillator.frequency.value = pitch;
        level.gain.setValueAtTime(.055, start);
        level.gain.exponentialRampToValueAtTime(.001, start + .11);
        oscillator.connect(level).connect(audio.destination);
        oscillator.start(start);
        oscillator.stop(start + .12);
      }
    } catch {
      soundEnabled = false;
      setSoundState();
    }
  }

  function setSoundState() {
    $('#sound').setAttribute('aria-pressed', String(soundEnabled));
    $('#sound-state').textContent = soundEnabled ? 'ON' : 'OFF';
  }

  $('#sound').addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    setSoundState();
    sound('select');
  });

  document.querySelectorAll('[data-profile]').forEach(element => {
    element.textContent = profile[element.dataset.profile];
  });
  document.querySelectorAll('[data-linkedin]').forEach(element => {
    element.href = profile.links.linkedin;
  });

  const greeting = document.createDocumentFragment();
  greeting.append('Soy ', node('strong', '', profile.name), '. ' + profile.studies +
    ' y creador de los proyectos que encontrarás en este estudio.');
  $('#intro').append(greeting);
  $('#portfolio-intro').textContent = profile.name + ' · ' + profile.studies + ' · ' + profile.location + '.';

  let cleanupDetail;
  let restoreFocus;
  let route;

  const game = createGame(canvas, {
    sound,
    labels: { erebo: zoneList[0].title, tunning: tunning.name, clickfast: clickfast.name, perfil: zoneList[2].title },
    isPaused: () => dialog.open,
    onOpen: id => openDetail(id),
    onComplete: () => openDetail('erebo', { completed: true }),
    onStatus: text => { $('#game-status').textContent = text; },
    onScene: scene => {
      const inMission = scene === 'mission';
      $('#console-title').textContent = inMission ? 'EREBO / MISIÓN' : 'ESTUDIO DEL SEÑOR 00';
      $('#console-state').textContent = inMission ? 'EN MISIÓN' : 'EN LÍNEA';
      $('#exit-mission').hidden = !inMission;
      $('#studio-shortcuts').hidden = inMission;
      canvas.setAttribute('aria-label', inMission
        ? 'Misión de EREBO. Muévete con WASD o flechas y pulsa E junto al terminal y la salida.'
        : 'Mapa del estudio. Usa WASD o las flechas y pulsa E junto a un objeto.');
    }
  });

  const contactLinks = (className = 'quiet-link') => {
    const links = node('div', 'link-list');
    if (profile.links.linkedin) links.append(withArrow(link('LinkedIn', profile.links.linkedin, className)));
    if (profile.links.github) links.append(withArrow(link('GitHub', profile.links.github, className)));
    if (profile.links.email) links.append(link('Escríbeme', 'mailto:' + profile.links.email, className));
    return links;
  };

  function profileContent(target, inDialog) {
    target.append(node('p', 'eyebrow', 'PERFIL PROFESIONAL'));
    const title = node('h2', '', profile.name);
    title.id = inDialog ? 'dialog-title' : 'contact-title';
    if (!inDialog) title.tabIndex = -1;
    target.append(title, node('p', 'profile-role', profile.studies + ' · ' + profile.location),
      node('p', '', profile.introduction));
    const availability = node('p', 'availability');
    const dot = node('i');
    dot.setAttribute('aria-hidden', 'true');
    availability.append(dot, profile.availability);
    target.append(availability, node('h3', '', 'Tecnologías'), listTags(profile.technology));
  }

  profileContent($('#profile-content'), false);
  $('#profile-links').append(node('h3', '', 'Contacto'), contactLinks('button primary'));

  function projectBody(project) {
    const contents = document.createDocumentFragment();
    contents.append(node('p', 'detail-summary', project.summary));
    const description = node('dl', 'facts');
    for (const [label, value] of [['Reto', project.challenge], ['Mi contribución', project.contribution]]) {
      const group = node('div');
      group.append(node('dt', '', label), node('dd', value ? '' : 'pending', value || 'Pendiente de completar.'));
      description.append(group);
    }
    const tech = node('div');
    const techValue = node('dd');
    techValue.append(listTags(project.technology));
    tech.append(node('dt', '', 'Tecnologías'), techValue);
    description.append(tech);
    contents.append(description);
    const links = node('div', 'link-list');
    if (project.links.repository) links.append(withArrow(link('Repositorio', project.links.repository)));
    if (project.links.demo) links.append(withArrow(link('Demo del proyecto', project.links.demo)));
    if (links.childElementCount) contents.append(links);
    return contents;
  }

  function missionNotes(project) {
    const details = node('details', 'mission-notes');
    details.append(node('summary', '', 'Cómo está hecho EREBO'));
    const list = node('dl', 'facts');
    for (const item of project.missionNotes) {
      const row = node('div');
      row.append(node('dt', '', item.title), node('dd', '', item.text));
      list.append(row);
    }
    details.append(list);
    return details;
  }

  function displayCar(target) {
    const demo = node('section', 'demo-panel');
    demo.append(node('h3', '', 'Microdemo de pintura'), node('p', '', 'Elige un color para el coche.'));
    const car = node('canvas', 'car-canvas');
    car.width = 192;
    car.height = 84;
    car.setAttribute('role', 'img');
    const group = node('div', 'swatches');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Color del coche');
    const swatches = [
      ['Violeta', '#ab7bee'], ['Coral', '#ee7f78'], ['Ámbar', '#edb76b'],
      ['Verde', '#7ec7a1'], ['Azul', '#78a9ee']
    ];
    const select = (name, color, button) => {
      pixelArt.car(car.getContext('2d'), color);
      car.setAttribute('aria-label', 'Coche pixel art de color ' + name.toLowerCase());
      group.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      live.textContent = 'Color: ' + name;
    };
    for (const [name, color] of swatches) {
      const button = action(name, 'swatch', () => select(name, color, button));
      button.style.setProperty('--swatch', color);
      group.append(button);
    }
    const live = node('p', 'color-name');
    live.setAttribute('aria-live', 'polite');
    demo.append(car, group, live);
    target.append(demo);
    select(...swatches[0], group.firstElementChild);
  }

  function displayReaction(target) {
    const demo = node('section', 'demo-panel');
    const stage = node('p', 'reaction-state', 'Pulsa «Empezar» cuando quieras.');
    stage.setAttribute('aria-live', 'polite');
    let timer;
    let state = 'idle';
    let displayedAt;
    const run = action('Empezar', 'button secondary', () => {
      if (state === 'waiting') {
        clearTimeout(timer);
        state = 'idle';
        stage.textContent = 'Te adelantaste. Vuelve a intentarlo.';
        run.textContent = 'Reintentar';
      } else if (state === 'ready') {
        const milliseconds = Math.round(performance.now() - displayedAt);
        state = 'idle';
        stage.textContent = milliseconds + ' ms';
        run.textContent = 'Reintentar';
      } else {
        state = 'waiting';
        stage.textContent = 'Espera a que aparezca «¡Ahora!».';
        run.textContent = 'Pulsar';
        timer = setTimeout(() => {
          state = 'ready';
          stage.textContent = '¡Ahora!';
          displayedAt = performance.now();
          demo.dataset.state = state;
        }, 850 + Math.random() * 1300);
      }
      demo.dataset.state = state;
    });
    demo.append(node('h3', '', 'Prueba de reacción'), stage, run);
    target.append(demo);
    cleanupDetail = () => clearTimeout(timer);
  }

  function buildIcon(id) {
    const icon = node('canvas', 'zone-icon');
    icon.width = 40;
    icon.height = 40;
    icon.setAttribute('aria-hidden', 'true');
    pixelArt.icon(icon.getContext('2d'), id);
    return icon;
  }

  function openDetail(id, { completed = false } = {}) {
    cleanupDetail?.();
    cleanupDetail = undefined;
    if (!dialog.open) restoreFocus = document.activeElement;
    game.clearInput();
    dialogContent.replaceChildren();
    dialog.dataset.theme = id;
    if (id === 'perfil') {
      profileContent(dialogContent, true);
      dialogContent.append(contactLinks('button primary'));
    } else {
      const project = projects.find(item => item.id === id);
      if (!project) return;
      dialogContent.append(node('p', 'eyebrow', project.type));
      const title = node('h2', '', project.name);
      title.id = 'dialog-title';
      dialogContent.append(title);
      if (completed) {
        const success = node('p', 'mission-success', '✓ Misión completada. Has abierto la salida.');
        success.setAttribute('role', 'status');
        dialogContent.append(success);
      }
      dialogContent.append(projectBody(project));
      if (id === 'erebo') {
        const notes = missionNotes(project);
        notes.open = completed;
        dialogContent.append(notes, action(completed ? 'Volver al estudio' : 'Jugar misión EREBO', 'button primary', () => {
          dialog.close();
          if (completed) {
            game.setScene('studio', true);
          } else {
            if (route !== 'estudio') {
              history.pushState(null, '', '#estudio');
              showRoute({ focus: false });
            }
            game.setScene('mission', true);
            showConsole();
          }
        }));
      } else if (id === 'tunning') {
        displayCar(dialogContent);
      } else {
        displayReaction(dialogContent);
      }
    }
    if (id === 'tunning' || id === 'clickfast') {
      const other = projects.find(item => item.id === (id === 'tunning' ? 'clickfast' : 'tunning'));
      dialogContent.append(withArrow(action('Otro dispositivo · ' + other.name, 'device-switch text-button', () => {
        openDetail(other.id);
        $('.close-button').focus({ preventScroll: true });
      })));
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  $('.close-button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    // Un cambio de escena puede cerrar la ficha y enfocar el Canvas antes de este evento.
    if (dialog.open) return;
    cleanupDetail?.();
    cleanupDetail = undefined;
    if (game.scene === 'complete') game.setScene('studio', true);
    if (document.activeElement !== canvas && restoreFocus?.isConnected && !restoreFocus.closest('[hidden]')) {
      restoreFocus.focus({ preventScroll: true });
    }
  });

  for (const zone of zoneList) {
    const card = node('button', 'zone-card');
    card.type = 'button';
    card.dataset.theme = zone.id;
    const icon = node('span', 'icon-tile');
    icon.append(buildIcon(zone.id));
    const copy = node('span', 'zone-copy');
    copy.append(node('strong', '', zone.title), node('small', '', zone.description));
    const arrow = withArrow(node('span', 'zone-arrow'));
    arrow.setAttribute('aria-hidden', 'true');
    card.append(icon, copy, arrow);
    card.addEventListener('click', () => openDetail(zone.id));
    $('#zone-grid').append(card);
  }

  for (const project of projects) {
    const card = node('article', 'project-card');
    card.dataset.theme = project.id;
    const lead = node('div', 'project-lead');
    const icon = node('span', 'icon-tile');
    icon.append(buildIcon(project.id));
    const titles = node('div');
    titles.append(node('p', 'eyebrow', project.type), node('h2', '', project.name));
    lead.append(icon, titles);
    const label = project.id === 'erebo' ? 'Abrir ficha y misión' : project.id === 'tunning' ? 'Probar microdemo' : 'Probar la reacción';
    card.append(lead, projectBody(project), withArrow(action(label, 'button secondary', () => openDetail(project.id))));
    $('#project-grid').append(card);
  }

  document.querySelectorAll('[data-detail]').forEach(button => {
    const id = button.dataset.detail;
    if (!button.textContent) button.textContent = projects.find(project => project.id === id).name;
    button.addEventListener('click', () => openDetail(id));
  });
  $('#touch-interact').addEventListener('click', () => game.interact());
  $('#exit-mission').addEventListener('click', () => game.setScene('studio', true));

  function showConsole() {
    if (matchMedia('(max-width: 760px)').matches) $('#game-view').scrollIntoView({ block: 'start' });
  }

  function showRoute({ focus = true } = {}) {
    const hash = location.hash.slice(1);
    if (hash === 'contenido') return;
    route = ['estudio', 'proyectos', 'contacto'].includes(hash) ? hash : 'inicio';
    const web = route === 'proyectos' || route === 'contacto';
    $('#studio-view').hidden = web;
    $('#portfolio-view').hidden = !web;
    $('#game-tools').hidden = route !== 'estudio';
    document.body.dataset.route = route;
    document.querySelectorAll('[data-nav]').forEach(anchor => {
      if (anchor.dataset.nav === route) anchor.setAttribute('aria-current', 'page');
      else anchor.removeAttribute('aria-current');
    });
    game.setVisible(!web);
    if (route === 'estudio') {
      if (game.scene === 'preview') game.setScene('studio', focus);
      else if (focus) canvas.focus({ preventScroll: true });
    } else if (route === 'inicio' && game.scene !== 'preview') {
      game.setScene('preview');
    }
    if (route === 'contacto') {
      if (focus) $('#contact-title').focus({ preventScroll: true });
      $('#contacto').scrollIntoView();
    } else if (route === 'estudio') {
      window.scrollTo(0, 0);
      showConsole();
    } else if (route === 'proyectos') {
      window.scrollTo(0, 0);
      if (focus) $('#portfolio-title').focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
    }
  }

  window.addEventListener('hashchange', () => showRoute());
  $('#explore').addEventListener('click', () => {
    if (route === 'estudio') {
      canvas.focus({ preventScroll: true });
      showConsole();
    }
  });
  showRoute({ focus: location.hash === '#estudio' });
})();
