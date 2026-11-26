const modes = { all: 'все', desktop: 'ноутбук', mobile: 'телефон' };
const devices = {
  desktop: { className: 'laptop', width: 1200, height: 750 },
  mobile: { className: 'phone', width: 390, height: 844 },
};

// Each iframe keeps its real viewport. Only its rendered preview is scaled.
const previewObserver = new ResizeObserver((entries) => {
  for (const entry of entries) {
    if (entry.contentRect.width === 0) continue;
    const frame = entry.target.querySelector('iframe');
    frame.style.transform = `scale(${entry.contentRect.width / Number(frame.width)})`;
  }
});

const gallery = document.querySelector('#projects');

for (const project of projects) {
  const card = document.createElement('article');
  card.className = 'project';
  const stage = document.createElement('div');
  stage.className = 'stage';
  stage.dataset.mode = 'all';

  for (const [mode, device] of Object.entries(devices)) {
    const mockup = document.createElement('div');
    mockup.className = 'device ' + device.className;
    mockup.dataset.device = mode;
    mockup.setAttribute('role', 'img');
    mockup.setAttribute('aria-label', project.title + ' · ' + modes[mode]);
    const screen = document.createElement('div');
    screen.className = 'device-screen';
    screen.inert = true;
    if (project.images) {
      const image = document.createElement('img');
      image.src = project.images[mode];
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.style.objectFit = project.imageFit || 'cover';
      screen.append(image);
    } else {
      const frame = document.createElement('iframe');
      frame.title = project.title + ' · ' + modes[mode];
      frame.src = project.preview;
      frame.width = device.width;
      frame.height = device.height;
      frame.style.width = device.width + 'px';
      frame.style.height = device.height + 'px';
      frame.tabIndex = -1;
      frame.setAttribute('aria-hidden', 'true');
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin');
      screen.append(frame);
      previewObserver.observe(screen);
    }
    mockup.append(screen);
    stage.append(mockup);
  }

  const caption = document.createElement('div');
  caption.className = 'caption';
  const info = document.createElement('div');
  const title = document.createElement('h3');
  title.textContent = project.title;
  const description = document.createElement('p');
  description.textContent = project.description;
  info.append(title, description);
  const controls = document.createElement('div');
  controls.className = 'switch';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'Устройство для просмотра проекта «' + project.title + '»');

  for (const [mode, label] of Object.entries(modes)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-pressed', String(mode === 'all'));
    button.addEventListener('click', () => {
      stage.dataset.mode = mode;
      for (const mockup of stage.querySelectorAll('.device')) {
        mockup.hidden = mode !== 'all' && mockup.dataset.device !== mode;
      }
      for (const option of controls.children) {
        option.setAttribute('aria-pressed', String(option === button));
      }
    });
    controls.append(button);
  }

  caption.append(info, controls);
  card.append(stage, caption);
  gallery.append(card);
}
