(() => {
  'use strict';
  const data = window.PORTFOLIO;
  if (!data) return;
  const media = window.PORTFOLIO_MEDIA || {};
  const allItems = [data.reel, ...data.films, ...data.campaigns, ...data.projects];
  allItems.forEach(item => Object.assign(item, media[item.id] || {}));
  const $ = selector => document.querySelector(selector);
  const grid = $('#work-grid');
  const dialog = $('#project-dialog');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  // Stills that are loops play silently, like GIFs: in the strip while on screen, and full size in the viewer.
  // Reduced motion and data saving keep the still. Strip loops pause under the viewer and in a hidden tab.
  const clipsAllowed = () => !motion.matches && !navigator.connection?.saveData;
  const stripObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    entry.target.classList.toggle('in-view', entry.isIntersecting);
    const video = entry.target.querySelector('video');
    if (entry.isIntersecting) playStripVideo(video); else video.pause();
  }), { threshold: 0.5 });
  function playStripVideo(video) {
    if (document.hidden || $('#still-viewer').open || !clipsAllowed()) return;
    if (!video.getAttribute('src')) video.src = video.dataset.src;
    video.play().catch(() => {});
  }
  const pauseStrip = () => document.querySelectorAll('.still-thumb > video').forEach(video => video.pause());
  const resumeStrip = () => document.querySelectorAll('.still-thumb.in-view > video').forEach(playStripVideo);
  function stopStrip() {
    stripObserver.disconnect();
    document.querySelectorAll('.still-thumb > video').forEach(silence);
  }
  let discipline = 'films';
  let filter = 'All';
  let layout = 'gallery';
  let activePreview = null;
  let previewCleanup = [];
  let dialogOpener = null;
  let dialogPreviousHash = '';
  let closingForHistory = false;
  // Visits are counted by GoatCounter (the script tags at the end of index.html; see the README's Analytics section).
  // Opening a tab or a project, or arriving on one through a link, is also counted as an event. Back and Forward are not.
  let pageReady = false;
  const pendingCounts = [];
  document.querySelector('script[data-goatcounter]')?.addEventListener('load', () => pendingCounts.splice(0).forEach(send => send()));
  function countEvent(name) {
    const send = () => { try { window.goatcounter.count({path: name, title: name, event: true}); } catch (error) { /* counting must never break the page */ } };
    if (typeof window.goatcounter?.count === 'function') send(); else if (pendingCounts.length < 20) pendingCounts.push(send);
  }
  // Emailing and leaving for another site are counted as well, so the dashboard shows who reached out and from where:
  // `Portfolio email: <name>` and `Portfolio link: <name>`. A link on the page names itself with data-count; a link in a
  // project window is named by its text and the project's title. A middle click, which opens a new tab, counts too.
  function countLink(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    const email = /^mailto:/i.test(href);
    if (!email && !/^https?:/i.test(href)) return;
    const text = link.textContent.trim();
    const name = link.dataset.count || (link.closest('#project-dialog') ? `${text}: ${$('#dialog-title').textContent}` : text || link.getAttribute('aria-label') || link.hostname);
    countEvent(`Portfolio ${email ? 'email' : 'link'}: ${name}`);
  }
  document.addEventListener('click', countLink);
  document.addEventListener('auxclick', countLink);
  const palette = [ ['#d8dfd3','#304936'], ['#2d3a37','#e6eadf'], ['#e2d6c4','#514539'], ['#ded9e3','#463c52'], ['#d5dce1','#314751'], ['#e6d3c7','#684438'] ];
  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function svgIcon(name) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', `icon icon-${name}`);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('viewBox', '0 0 16 16');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    if (name === 'plus') {
      path.setAttribute('d', 'M8 4v8M4 8h8');
    } else if (name === 'arrow-up-right') {
      path.setAttribute('d', 'M4.5 11.5L11.5 4.5M6.5 4.5H11.5V9.5');
    }
    svg.appendChild(path);
    return svg;
  }
  function label(item) {
    return item.client && !item.title.toLowerCase().includes(item.client.toLowerCase()) ? `${item.client}: ${item.title}` : item.title;
  }
  function stopPreview() {
    if (!activePreview) return;
    activePreview.cancel();
    activePreview = null;
  }
  function attachPreview(trigger, surface, item) {
    if (!item.preview) return;
    let video;
    let generation = 0;
    let hovered = false;
    let focused = false;
    const cancel = () => {
      generation++;
      surface.classList.remove('is-previewing');
      if (video) { video.pause(); if (video.readyState > 0) video.currentTime = 0; }
    };
    const start = () => {
      if (motion.matches || !finePointer.matches || navigator.connection?.saveData || document.hidden || dialog.open) return;
      stopPreview();
      const thisGeneration = ++generation;
      activePreview = { cancel };
      if (!video) {
        video = node('video', 'preview-video');
        video.muted = true;
        video.defaultMuted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = 'none';
        video.setAttribute('aria-hidden', 'true');
        video.src = item.preview;
        video.addEventListener('error', cancel);
        surface.append(video);
        // The loop is added while the card is already hovered, so it would appear at the hover zoom at once. Starting it
        // at rest lets it grow in step with the still beneath it, and the picture does not jump when the loop fades in.
        video.style.transform = 'none';
        void video.offsetWidth;
        video.style.transform = '';
      }
      video.play().then(() => {
        if (generation !== thisGeneration || (!hovered && !focused) || document.hidden || dialog.open) {
          video.pause();
          return;
        }
        surface.classList.add('is-previewing');
      }).catch(cancel);
    };
    trigger.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') { hovered = true; start(); } });
    trigger.addEventListener('pointerleave', () => { hovered = false; if (!focused) cancel(); });
    trigger.addEventListener('focus', () => { focused = true; start(); });
    trigger.addEventListener('blur', () => { focused = false; if (!hovered) cancel(); });
    const observer = new IntersectionObserver(entries => { if (!entries[0].isIntersecting) cancel(); }, { threshold: .05 });
    observer.observe(trigger);
    return () => { cancel(); observer.disconnect(); };
  }
  function categories() {
    if (discipline === 'films') return ['All', 'Music video', 'Documentary', 'Commercial', 'Short film', 'Live & session'];
    if (discipline === 'campaigns') return ['All', 'Campaign', 'Music & live', 'Spatial'];
    if (discipline === 'photos') return [];
    return ['All', 'Apps', 'Tools & platforms'];
  }
  function matches(item) {
    if (filter === 'All') return true;
    const category = item.category.toLowerCase();
    if (filter === 'Live & session') return /live|session/.test(category);
    if (filter === 'Campaign') return ['apple-iphone','swarovski-ariana','johnnie-walker','vans-off-the-wall','dont-mess-with-texas','don-julio'].includes(item.id);
    if (filter === 'Music & live') return ['ed-sheeran','blink-182','tidal-brooklyn','olympic-handover'].includes(item.id);
    if (filter === 'Spatial') return /spatial|immersive|vr/.test(category);
    const apps = ['somnora','callsheet-companion','today-in-time','squadsync','homeplate','cosmo-trader'];
    if (filter === 'Apps') return apps.includes(item.id);
    if (filter === 'Tools & platforms') return !apps.includes(item.id);
    return category.includes(filter.toLowerCase());
  }
  function renderFilters() {
    const wrapper = $('#filters');
    wrapper.replaceChildren();
    categories().forEach(category => {
      const button = node('button', '', category);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(filter === category));
      button.addEventListener('click', () => {
        filter = category;
        wrapper.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        renderWork();
      });
      wrapper.append(button);
    });
  }
  // A card is drawn about 160 to 360 points wide, but its still is 960 pixels, so scripts/card-sizes.py keeps 400-, 480-
  // and 720-pixel copies beside each one (NAME-400.webp and so on) and the browser fetches the smallest that is sharp at
  // the card's size. The widths follow the grid in styles.css: one, two, three or four columns, and under 701 pixels the
  // card is taller than 16:9, so the still is drawn about a third wider than the card. Change them with the grid.
  // If a copy is missing, the card falls back to the full still.
  const cardSizes = {
    gallery: '(max-width: 380px) calc(108vw - 39px), (max-width: 700px) calc(66.5vw - 41px), (max-width: 900px) calc(45vw - 15px), (max-width: 1199px) calc(30vw - 16px), (max-width: 1599px) calc(22.5vw - 18px), 342px',
    index: '(max-width: 900px) 146px, 155px'
  };
  function setCardStill(image, src) {
    const match = /^(assets\/images\/[^?]+)\.webp(\?.*)?$/.exec(src);
    if (match) {
      const [, base, query = ''] = match;
      image.addEventListener('error', () => {
        if (!image.hasAttribute('srcset')) return;
        image.removeAttribute('srcset');
        image.removeAttribute('sizes');
      });
      image.sizes = cardSizes[layout === 'index' ? 'index' : 'gallery'];
      image.srcset = `${base}-400.webp${query} 400w, ${base}-480.webp${query} 480w, ${base}-720.webp${query} 720w, ${src} 960w`;
    }
    image.src = src;
  }
  function renderWork() {
    stopPreview();
    previewCleanup.forEach(cleanup => cleanup());
    previewCleanup = [];
    grid.replaceChildren();
    $('#work').classList.toggle('is-photos', discipline === 'photos');
    if (discipline === 'photos') { renderPhotos(); return; }
    const items = data[discipline].filter(matches);
    grid.classList.toggle('is-index', layout === 'index');
    $('#work-count').textContent = `${String(items.length).padStart(2, '0')} ${items.length === 1 ? 'project' : 'projects'}`;
    items.forEach((item, index) => {
      const article = node('article', 'work-card');
      const button = node('button', 'card-open');
      button.type = 'button';
      button.setAttribute('aria-label', `Explore ${label(item)}`);
      button.dataset.project = item.id;
      const isProject = discipline === 'projects';
      const imageArea = node('div', `card-image${isProject ? ' project-art' : ''}`);
      if (isProject) {
        const [background, ink] = palette[index % palette.length];
        imageArea.style.setProperty('--project-bg', background);
        imageArea.style.setProperty('--project-ink', ink);
      }
      if (item.image) {
        const image = node('img');
        image.alt = isProject ? `${item.title} icon` : `Frame from ${label(item)}`;
        // Lazy before the address: Safari starts fetching as soon as an image has one, so in the other order it loaded every card at once.
        image.loading = 'lazy';
        image.decoding = 'async';
        if (isProject) image.src = item.image;
        else setCardStill(image, item.image);
        image.width = isProject ? 128 : 960;
        image.height = isProject ? 128 : 600;
        imageArea.append(image);
      }
      if (isProject) {
        const titleArt = node('span', 'project-art-name', item.title);
        titleArt.append(node('small', '', item.category));
        imageArea.append(titleArt);
      } else {
        imageArea.append(node('span', 'card-number', String(index + 1).padStart(2, '0')));
      }
      const action = node('span', 'card-action');
      action.setAttribute('aria-hidden', 'true');
      action.appendChild(svgIcon(isProject || item.embed || item.video ? 'arrow-up-right' : 'plus'));
      imageArea.append(action);
      const meta = node('div', 'card-meta');
      meta.append(node('span', '', isProject ? item.category : item.client || item.category), node('span', '', isProject ? item.status : item.category));
      button.append(imageArea, meta, node('h3', 'card-title', item.title), node('p', 'card-role', item.role), node('p', 'card-description', item.description));
      button.addEventListener('click', () => openProject(item, button));
      article.append(button);
      grid.append(article);
      const cleanup = attachPreview(button, imageArea, item);
      if (cleanup) previewCleanup.push(cleanup);
    });
    if (!items.length) grid.append(node('p', '', 'No projects in this selection. Choose All to see the work.'));
  }
  // Photographs sit in justified rows at their own proportions, with no filters or index view.
  // A click or tap opens one full size in the still viewer, which steps through all of them.
  // A tile is drawn about 80 to 580 points wide, but its thumbnail is 960 pixels on the long side, so
  // scripts/photo-sizes.py keeps copies 400, 480, 600 and 720 pixels wide beside each one (only those narrower than
  // the thumbnail). Each tile's width is measured once the rows are laid out and given as its sizes, so the browser
  // fetches the smallest copy that is sharp at that width. If a copy is missing, the tile falls back to the thumbnail.
  const PHOTO_WIDTHS = [400, 480, 600, 720];
  function renderPhotos() {
    grid.classList.remove('is-index');
    const count = data.photos.length;
    $('#work-count').textContent = `${String(count).padStart(2, '0')} photographs`;
    const images = data.photos.map((photo, index) => {
      const button = node('button', 'photo-tile');
      button.type = 'button';
      button.style.setProperty('--a', (photo.w / photo.h).toFixed(4));
      button.setAttribute('aria-label', `Open photograph ${index + 1} of ${count}: ${photo.alt}`);
      const image = node('img');
      // Lazy before any address: Safari starts fetching an image as soon as it has one unless it is already lazy.
      image.loading = 'lazy';
      image.decoding = 'async';
      image.alt = '';
      image.width = photo.w;
      image.height = photo.h;
      button.append(image);
      button.addEventListener('click', () => openStill(data.photos, index));
      grid.append(button);
      return image;
    });
    const widths = images.map(image => image.parentNode.getBoundingClientRect().width);
    images.forEach((image, index) => setPhotoSources(image, data.photos[index], widths[index]));
  }
  function setPhotoSources(image, photo, width) {
    const match = /^(assets\/photos\/\d+)-t\.webp(\?.*)?$/.exec(photo.thumb);
    if (match && width >= 1) {
      const [, base, query = ''] = match;
      const thumbWidth = Math.round(960 * photo.w / Math.max(photo.w, photo.h));
      image.addEventListener('error', () => {
        if (!image.hasAttribute('srcset')) return;
        image.removeAttribute('srcset');
        image.removeAttribute('sizes');
      });
      image.sizes = `${Math.ceil(width)}px`;
      image.srcset = [
        ...PHOTO_WIDTHS.filter(copy => copy < thumbWidth).map(copy => `${base}-${copy}.webp${query} ${copy}w`),
        `${photo.thumb} ${thumbWidth}w`
      ].join(', ');
    }
    image.src = photo.thumb;
  }
  // When the window changes width, the tiles are measured again. A photograph already showing only ever moves up to a
  // bigger copy, so narrowing the window or turning a phone upright fetches nothing new. A phone's address bar sliding
  // in and out also fires resize, but leaves every width as it was, so nothing is touched.
  let photoResize = 0;
  addEventListener('resize', () => {
    clearTimeout(photoResize);
    photoResize = setTimeout(() => {
      if (discipline !== 'photos') return;
      const images = [...grid.querySelectorAll('.photo-tile > img[sizes]')];
      const widths = images.map(image => Math.ceil(image.parentNode.getBoundingClientRect().width));
      images.forEach((image, index) => {
        const width = widths[index], current = parseFloat(image.sizes);
        if (width >= 1 && width !== current && (!image.naturalWidth || width > current)) image.sizes = `${width}px`;
      });
    }, 200);
  });
  function setDiscipline(next, updateURL = true) {
    if (!data[next]) return;
    if (next !== discipline && (updateURL || !pageReady)) countEvent(`Portfolio tab: ${$(`#tab-${next}`)?.lastChild?.textContent.trim() || next}`);
    discipline = next;
    filter = 'All';
    document.querySelectorAll('[data-discipline]').forEach(button => {
      const selected = button.dataset.discipline === next;
      button.setAttribute('aria-selected', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    $('#work-panel').setAttribute('aria-labelledby', `tab-${next}`);
    renderFilters();
    renderWork();
    if (updateURL) history.replaceState(null, '', `#${{films: 'work', photos: 'photography'}[next] || next}`);
  }
  // Only a click or tap starts playback with sound. Deep links and Back/Forward open the film paused.
  function openProject(item, opener, updateURL = true, autoplay = updateURL) {
    stopPreview();
    dialogOpener = opener || document.activeElement;
    dialogPreviousHash = location.hash;
    if (updateURL || !pageReady) countEvent(`Portfolio opened: ${item.title}`);
    $('#dialog-category').textContent = item.category;
    $('#dialog-client').textContent = item.client || item.status || 'Independent project';
    $('#dialog-title').textContent = item.title;
    $('#dialog-role').textContent = item.role;
    $('#dialog-description').textContent = item.description;
    const container = $('#dialog-media');
    clearMedia();
    container.classList.toggle('is-project', data.projects.includes(item));
    const vr = item.vr ? vrPlayer(item, autoplay) : null;
    if (vr) {
      container.append(vr.element);
      dialogVideo = vr.video;
      dialogVR = vr;
    } else if (item.video) {
      const video = node('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.setAttribute('aria-label', `${label(item)} video`);
      // The window is up to 960 points wide, so a 1920-pixel `large` picture, where one exists, keeps it sharp on Retina screens;
      // the cards keep their lighter 960-pixel `image`.
      if (item.image) video.poster = item.large || item.image;
      video.src = item.video;
      container.append(video);
      dialogVideo = video;
      if (autoplay) video.play().catch(() => {});
    } else if (item.embed) {
      const iframe = node('iframe');
      iframe.title = `${label(item)} video player`;
      iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      // The embed URLs ask the player to start at once; without a click it has to wait for one.
      iframe.src = autoplay ? item.embed : item.embed.replace('autoplay=1', 'autoplay=0');
      container.append(iframe);
    } else if (item.image) {
      const image = node('img');
      image.src = item.large || item.image;
      image.alt = label(item);
      container.append(image);
    }
    // A film whose Vimeo cut is password protected shows that password on a line under its picture, with a copy button.
    $('#dialog-access').hidden = !item.password;
    $('#dialog-password').textContent = item.password || '';
    $('#dialog-copy-password').textContent = 'Copy password';
    // A film with stills shows them as a strip under its picture; a click or tap opens one full size.
    const strip = $('#stills-strip');
    stopStrip();
    strip.replaceChildren();
    $('#dialog-stills').hidden = !item.stills?.length;
    if (item.stills?.length) {
      $('#dialog-stills-label').textContent = `${item.stillsLabel || 'Stills'} · ${item.stills.length}`;
      item.stills.forEach((still, index) => {
        const button = node('button', 'still-thumb');
        button.type = 'button';
        button.setAttribute('aria-label', `Open ${index + 1} of ${item.stills.length}: ${still.alt}`);
        const image = node('img');
        image.src = still.thumb;
        image.alt = '';
        image.loading = 'lazy';
        image.decoding = 'async';
        image.width = 480;
        image.height = 270;
        button.append(image);
        if (still.clip && clipsAllowed()) {
          const video = node('video');
          video.muted = true;
          video.loop = true;
          video.playsInline = true;
          video.preload = 'none';
          video.dataset.src = still.clip;
          video.setAttribute('aria-hidden', 'true');
          video.addEventListener('playing', () => video.classList.add('on'));
          button.append(video);
          stripObserver.observe(button);
        }
        button.addEventListener('click', () => openStill(item.stills, index));
        strip.append(button);
      });
    }
    const details = $('#dialog-details');
    details.replaceChildren();
    if (item.details?.length) {
      const list = node('div', 'detail-list');
      item.details.forEach((detail, index) => {
        const row = node('div', 'detail-item');
        if (Array.isArray(detail)) row.append(node('strong', '', detail[0]), node('p', '', detail[1]));
        else row.append(node('strong', '', `0${index + 1}`), node('p', '', typeof detail === 'string' ? detail : detail.description || detail.title || ''));
        list.append(row);
      });
      details.append(list);
    }
    if (item.stack?.length) {
      const stack = node('div', 'stack-list');
      item.stack.forEach(technology => stack.append(node('span', '', technology)));
      details.append(stack);
    }
    const links = $('#dialog-links');
    links.replaceChildren();
    const itemLinks = item.links?.length ? item.links : item.url ? [{label: item.embed ? 'Watch on original site' : 'Visit project', url: item.url}] : [];
    itemLinks.forEach(link => {
      const a = node('a');
      a.textContent = link.label + ' ';
      a.appendChild(svgIcon('arrow-up-right'));
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      links.append(a);
    });
    if (!itemLinks.length) {
      const a = node('a');
      a.textContent = 'Ask me about this project ';
      a.appendChild(svgIcon('arrow-up-right'));
      a.href = 'mailto:jmcshanedp@gmail.com?subject=' + encodeURIComponent(item.title);
      links.append(a);
    }
    dialog.showModal();
    document.body.classList.add('dialog-open');
    dialog.scrollTop = 0;
    $('.dialog-close').focus({preventScroll:true});
    if (updateURL) history.pushState({portfolioProject: item.id}, '', `#project/${item.id}`);
  }
  // The dialog's video is tracked so it can never keep playing after it leaves the page.
  let dialogVideo = null;
  let dialogVR = null;
  function silence(video) { video.pause(); video.removeAttribute('src'); video.load(); }
  function clearMedia() {
    const container = $('#dialog-media');
    if (dialogVR) dialogVR.destroy();
    dialogVR = null;
    if (dialogVideo) silence(dialogVideo);
    container.querySelectorAll('video').forEach(silence);
    dialogVideo = null;
    container.replaceChildren();
  }
  // VR180 films get a look-around player: one eye of the 180-degree frame drawn on a WebGL canvas, turned by
  // dragging, the arrow keys, or (on a phone, once allowed) the phone's own motion. Without WebGL the flat video plays.
  function vrPlayer(item, autoplay) {
    const canvas = node('canvas', 'vr-canvas');
    const gl = canvas.getContext('webgl', {antialias: false, alpha: false});
    if (!gl) return null;
    const deg = Math.PI / 180;
    const [fovX, fovY] = (item.vr.fov || [180, 180]).map(value => value * deg);
    const view = {yaw: 0, pitch: 0, fov: 70 * deg};
    const wrap = node('div', 'vr-player');
    const video = node('video', 'vr-source');
    video.crossOrigin = 'anonymous';
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('aria-hidden', 'true');
    video.tabIndex = -1;
    video.src = item.vr.src;
    // Until the film plays, the window shows the item's sharp still over the canvas, which otherwise stays black
    // while the film loads. Looking around or seeking takes it away too, so the view the viewer is moving is visible.
    const posterSrc = item.large || item.image;
    const poster = posterSrc ? node('img', 'vr-poster') : null;
    if (poster) { poster.src = posterSrc; poster.alt = ''; poster.decoding = 'async'; }
    const started = () => wrap.classList.add('is-started');
    video.addEventListener('playing', started);
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `${label(item)}, a 180-degree film. Drag or use the arrow keys to look around.`);
    const shader = (type, source) => { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return s; };
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 a;uniform vec2 r;uniform vec2 f;uniform float ready;
      void main(){vec3 d=normalize(vec3(v.x*a.x,v.y*a.y,-1.));float cp=cos(r.y),sp=sin(r.y);d=vec3(d.x,d.y*cp-d.z*sp,d.y*sp+d.z*cp);
      float cy=cos(r.x),sy=sin(r.x);d=vec3(d.x*cy-d.z*sy,d.y,d.x*sy+d.z*cy);vec2 uv=vec2(.5+atan(d.x,-d.z)/f.x,.5-asin(clamp(d.y,-1.,1.))/f.y);
      if(ready<.5||uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){gl_FragColor=vec4(0.,0.,0.,1.);return;}gl_FragColor=vec4(texture2D(t,uv).rgb,1.);}`));
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([key, value]) => gl.texParameteri(gl.TEXTURE_2D, key, value));
    const uniform = name => gl.getUniformLocation(program, name);
    const [uA, uR, uF, uReady] = ['a', 'r', 'f', 'ready'].map(uniform);
    gl.uniform2f(uF, fovX, fovY);
    let hasFrame = false, newFrame = false, dirty = true, frame = 0, alive = true;
    // The zoom (view.fov) spans the screen's shorter side, so a tall phone screen shows as much as a wide one.
    const spans = (w, h) => { const t = Math.tan(view.fov / 2); return w >= h ? [t * w / Math.max(1, h), t] : [t, t * h / Math.max(1, w)]; };
    const limits = () => {
      const [tx, ty] = spans(canvas.clientWidth, canvas.clientHeight);
      return {yaw: Math.max(0, fovX / 2 - Math.atan(tx) + 20 * deg), pitch: Math.max(0, fovY / 2 - Math.atan(ty) + 10 * deg)};
    };
    const clampView = () => {
      view.fov = Math.min(90 * deg, Math.max(40 * deg, view.fov));
      const l = limits();
      view.yaw = Math.min(l.yaw, Math.max(-l.yaw, view.yaw));
      view.pitch = Math.min(l.pitch, Math.max(-l.pitch, view.pitch));
      wrap.dataset.yaw = (view.yaw / deg).toFixed(1);
      wrap.dataset.pitch = (view.pitch / deg).toFixed(1);
      dirty = true;
    };
    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      clampView();
    };
    const sizer = new ResizeObserver(resize);
    sizer.observe(canvas);
    const draw = () => {
      if (!alive) return;
      frame = requestAnimationFrame(draw);
      if (video.readyState >= 2 && (newFrame || (!hasFrame) || (!video.paused && !('requestVideoFrameCallback' in video)))) {
        try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video); hasFrame = true; dirty = true; } catch (error) { /* the frame is not ready yet */ }
        newFrame = false;
      }
      if (!dirty) return;
      dirty = false;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uA, ...spans(canvas.width, canvas.height));
      gl.uniform2f(uR, view.yaw, view.pitch);
      gl.uniform1f(uReady, hasFrame ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      wrap.classList.toggle('is-ready', hasFrame);
    };
    if ('requestVideoFrameCallback' in video) {
      const onFrame = () => { newFrame = true; if (alive) video.requestVideoFrameCallback(onFrame); };
      video.requestVideoFrameCallback(onFrame);
    }
    video.addEventListener('seeked', () => { newFrame = true; });
    video.addEventListener('loadeddata', () => { newFrame = true; });
    // Looking around: drag with one pointer, pinch or scroll to zoom, arrow keys, or the phone's motion.
    const hint = node('p', 'vr-hint', 'Drag to look around');
    const touched = () => { if (!wrap.classList.contains('was-moved')) wrap.classList.add('was-moved'); started(); };
    const pointers = new Map();
    let pinch = 0;
    canvas.addEventListener('pointerdown', event => {
      pointers.set(event.pointerId, [event.clientX, event.clientY]);
      canvas.setPointerCapture(event.pointerId);
      if (pointers.size === 2) { const [p, q] = [...pointers.values()]; pinch = Math.hypot(p[0] - q[0], p[1] - q[1]); }
    });
    canvas.addEventListener('pointermove', event => {
      const last = pointers.get(event.pointerId);
      if (!last) return;
      if (pointers.size === 2) {
        pointers.set(event.pointerId, [event.clientX, event.clientY]);
        const [p, q] = [...pointers.values()];
        const distance = Math.hypot(p[0] - q[0], p[1] - q[1]);
        if (pinch) view.fov *= pinch / Math.max(1, distance);
        pinch = distance;
      } else {
        const perPixel = view.fov / Math.max(1, Math.min(canvas.clientWidth, canvas.clientHeight));
        view.yaw -= (event.clientX - last[0]) * perPixel;
        view.pitch += (event.clientY - last[1]) * perPixel;
        pointers.set(event.pointerId, [event.clientX, event.clientY]);
      }
      touched();
      clampView();
    });
    const release = event => { pointers.delete(event.pointerId); pinch = 0; };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('wheel', event => { event.preventDefault(); view.fov *= Math.exp(event.deltaY * 0.001); touched(); clampView(); }, {passive: false});
    canvas.addEventListener('keydown', event => {
      const step = 5 * deg;
      const moves = {ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step]}[event.key];
      if (moves) { event.preventDefault(); view.yaw += moves[0]; view.pitch += moves[1]; touched(); clampView(); }
      else if (event.key === ' ' || event.key === 'k') { event.preventDefault(); togglePlay(); }
    });
    let motionOn = false, motionBase = null;
    const multiply = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
    const facing = event => {
      // The phone's orientation as a direction to look in, as three.js's DeviceOrientationControls does it.
      const x = event.beta * deg / 2, y = event.alpha * deg / 2, z = -event.gamma * deg / 2;
      const [c1, c2, c3, s1, s2, s3] = [Math.cos(x), Math.cos(y), Math.cos(z), Math.sin(x), Math.sin(y), Math.sin(z)];
      let q = [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 - s1 * s2 * c3, c1 * c2 * c3 + s1 * s2 * s3];
      q = multiply(q, [-Math.SQRT1_2, 0, 0, Math.SQRT1_2]);
      const screenAngle = -((screen.orientation && screen.orientation.angle) || window.orientation || 0) * deg / 2;
      q = multiply(q, [0, 0, Math.sin(screenAngle), Math.cos(screenAngle)]);
      const [qx, qy, qz, qw] = q;
      const forward = [-2 * (qx * qz + qw * qy), -2 * (qy * qz - qw * qx), -(1 - 2 * (qx * qx + qy * qy))];
      return {yaw: Math.atan2(forward[0], -forward[2]), pitch: Math.asin(Math.max(-1, Math.min(1, forward[1])))};
    };
    const onOrientation = event => {
      if (!motionOn || event.alpha === null) return;
      const now = facing(event);
      if (!motionBase) motionBase = {yaw: now.yaw - view.yaw};
      let yaw = now.yaw - motionBase.yaw;
      yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
      view.yaw = yaw;
      view.pitch = now.pitch;
      clampView();
    };
    window.addEventListener('deviceorientation', onOrientation);
    // Controls
    const bar = node('div', 'vr-controls');
    const button = (className, text, labelText) => { const b = node('button', `vr-button ${className}`, text); b.type = 'button'; b.setAttribute('aria-label', labelText); return b; };
    const play = button('vr-play', 'Play', 'Play');
    const time = node('span', 'vr-time', '0:00');
    const seek = node('input', 'vr-seek');
    Object.assign(seek, {type: 'range', min: 0, max: 1000, value: 0, step: 1});
    seek.setAttribute('aria-label', 'Seek');
    const mute = button('vr-mute', 'Sound on', 'Turn sound on');
    const center = button('vr-center', 'Recenter', 'Look straight ahead');
    bar.append(play, time, seek, mute, center);
    let motionButton = null;
    if ('DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches) {
      motionButton = button('vr-motion', 'Motion', 'Look around by moving your phone');
      motionButton.setAttribute('aria-pressed', 'false');
      motionButton.addEventListener('click', async () => {
        if (!motionOn && typeof DeviceOrientationEvent.requestPermission === 'function') {
          try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') return; } catch (error) { return; }
        }
        motionOn = !motionOn;
        motionBase = null;
        motionButton.setAttribute('aria-pressed', String(motionOn));
        touched();
      });
      bar.append(motionButton);
      hint.textContent = 'Drag, or tap Motion and move your phone, to look around';
    }
    // Full screen uses the browser's own where it can. An iPhone can only show a bare video full screen, so there the
    // player fills the screen itself, and Escape or the button brings it back.
    const full = wrap.requestFullscreen || wrap.webkitRequestFullscreen;
    const fullButton = button('vr-full', 'Full screen', 'Full screen');
    const nativeFull = () => document.fullscreenElement === wrap || document.webkitFullscreenElement === wrap;
    const showFull = on => { fullButton.textContent = on ? 'Exit full screen' : 'Full screen'; fullButton.setAttribute('aria-label', fullButton.textContent); };
    const setFill = on => { wrap.classList.toggle('is-fill', on); dialog.classList.toggle('vr-fill', on); showFull(on); resize(); };
    fullButton.addEventListener('click', () => {
      if (nativeFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else if (wrap.classList.contains('is-fill')) setFill(false);
      else if (full) Promise.resolve(full.call(wrap)).catch(() => setFill(true));
      else setFill(true);
    });
    const onFullChange = () => showFull(nativeFull());
    document.addEventListener('fullscreenchange', onFullChange);
    document.addEventListener('webkitfullscreenchange', onFullChange);
    const onCancel = event => { if (wrap.classList.contains('is-fill')) { event.preventDefault(); setFill(false); } };
    dialog.addEventListener('cancel', onCancel);
    bar.append(fullButton);
    const clock = seconds => { const s = Math.max(0, Math.floor(seconds || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    const sync = () => {
      play.textContent = video.paused ? 'Play' : 'Pause';
      play.setAttribute('aria-label', video.paused ? 'Play' : 'Pause');
      mute.textContent = video.muted ? 'Sound on' : 'Mute';
      mute.setAttribute('aria-label', video.muted ? 'Turn sound on' : 'Mute');
      time.textContent = `${clock(video.currentTime)} / ${clock(video.duration)}`;
      if (video.duration && document.activeElement !== seek) seek.value = Math.round(video.currentTime / video.duration * 1000);
      wrap.classList.toggle('is-playing', !video.paused);
    };
    ['play', 'pause', 'timeupdate', 'durationchange', 'volumechange', 'ended'].forEach(type => video.addEventListener(type, sync));
    const togglePlay = () => { if (video.paused) video.play().catch(() => {}); else video.pause(); };
    play.addEventListener('click', togglePlay);
    seek.addEventListener('input', () => { if (video.duration) { video.currentTime = seek.value / 1000 * video.duration; started(); } });
    mute.addEventListener('click', () => { video.muted = !video.muted; if (!video.muted && video.paused) video.play().catch(() => {}); });
    center.addEventListener('click', () => { view.yaw = 0; view.pitch = 0; view.fov = 70 * deg; motionBase = null; clampView(); });
    canvas.addEventListener('webglcontextlost', event => event.preventDefault());
    wrap.append(canvas, video, hint, bar);
    if (poster) canvas.after(poster);
    frame = requestAnimationFrame(draw);
    sync();
    if (autoplay) video.play().catch(() => {});
    return {
      element: wrap,
      video,
      destroy() {
        alive = false;
        cancelAnimationFrame(frame);
        sizer.disconnect();
        window.removeEventListener('deviceorientation', onOrientation);
        document.removeEventListener('fullscreenchange', onFullChange);
        document.removeEventListener('webkitfullscreenchange', onFullChange);
        dialog.removeEventListener('cancel', onCancel);
        dialog.classList.remove('vr-fill');
        if (document.fullscreenElement === wrap) document.exitFullscreen().catch(() => {});
        silence(video);
        const lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
      }
    };
  }
  function closeProject() { dialog.close(); }
  $('.dialog-close').addEventListener('click', closeProject);
  // Stills open full size in a second dialog over the project. The arrows, the arrow keys, a swipe or a click
  // on the picture step through them; Escape, the close button or a click beside the picture closes it.
  // A photograph opens as its 2048-pixel file, and its large one (up to 4096) is laid over that once it has loaded,
  // wherever the screen or a zoom can show more than half of the smaller file's pixels: past that, its compression
  // starts to rub out grain, hair and fabric. Phones, and anyone saving data, get it when they zoom in.
  // A loop plays its large file, over a still of the same size, where the screen shows more than the smaller one's 1280 pixels.
  const viewer = $('#still-viewer');
  const viewerFigure = $('.still-figure');
  const viewerImage = $('#still-image');
  const viewerVideo = $('#still-video');
  let viewerStills = [];
  let viewerIndex = 0;
  let viewerDirection = 1;
  let viewerPhoto = null;
  let viewerLarge = null;
  const viewerZoom = () => window.visualViewport?.scale || 1;
  // The picture, its words and its shape change together once the file is ready, so the photograph before it is never
  // squeezed into its frame. With nothing showing yet, it goes straight in and appears as it loads.
  function showPhoto(photo) {
    const file = new Image();
    file.src = photo.full;
    const show = () => {
      if (!viewer.open || viewerStills[viewerIndex] !== photo) return;
      dropLarge();
      viewerPhoto = photo;
      viewerFigure.style.setProperty('--a', photo.w / photo.h);
      viewerImage.src = photo.full;
      viewerImage.alt = photo.alt;
      const sharpen = () => { if (viewerPhoto === photo) showLarge(); };
      viewerImage.decode().then(sharpen, sharpen);
    };
    if (file.complete || !viewerPhoto) show(); else file.decode().then(show, show);
  }
  // Whether a picture of this shape is drawn across more than this many of the screen's own pixels.
  function drawnWiderThan(pixels, shape) {
    const zoom = viewerZoom();
    if (zoom < 1.01 && (navigator.connection?.saveData || (innerWidth <= 700 && !finePointer.matches))) return false;
    return Math.min(viewerFigure.clientWidth, viewerFigure.clientHeight * shape) * devicePixelRatio * zoom > pixels;
  }
  const wantsLarge = photo => drawnWiderThan(photo.w / 2, photo.w / photo.h);
  const wantsLargeLoop = still => Boolean(still.clipLarge) && drawnWiderThan(1280, 16 / 9);
  const stillPicture = still => wantsLargeLoop(still) ? still.clipPoster : still.full;
  function showLarge() {
    if (!viewerPhoto || viewerLarge || !wantsLarge(viewerPhoto)) return;
    const image = viewerLarge = node('img', 'still-large');
    image.alt = '';
    image.src = viewerPhoto.large;
    image.decode().then(() => {
      if (viewerLarge !== image) return;
      viewerFigure.append(image);
      const next = viewerStills[(viewerIndex + viewerDirection + viewerStills.length) % viewerStills.length];
      if (viewerZoom() < 1.01 && wantsLarge(next)) new Image().src = next.large;
    }, () => {});
  }
  function dropLarge() {
    viewerLarge?.remove();
    viewerLarge?.removeAttribute('src');
    viewerLarge = null;
  }
  function showStill(index) {
    const count = viewerStills.length;
    viewerDirection = index < viewerIndex ? -1 : 1;
    viewerIndex = (index + count) % count;
    const still = viewerStills[viewerIndex];
    // A loop shows over its first frame (the still) as its poster; otherwise the still itself.
    const clip = Boolean(still.clipFull) && clipsAllowed();
    viewerImage.hidden = clip;
    viewerVideo.hidden = !clip;
    if (clip) {
      viewerImage.removeAttribute('src');
      viewerVideo.poster = stillPicture(still);
      viewerVideo.src = wantsLargeLoop(still) ? still.clipLarge : still.clipFull;
      viewerVideo.setAttribute('aria-label', still.alt);
      viewerVideo.play().catch(() => {});
    } else if (still.large) {
      showPhoto(still);
    } else {
      silence(viewerVideo);
      viewerImage.src = stillPicture(still);
      viewerImage.alt = still.alt;
    }
    $('#still-count').textContent = `${viewerIndex + 1} / ${count}`;
    [1, -1].forEach(step => { new Image().src = stillPicture(viewerStills[(viewerIndex + step + count) % count]); });
  }
  // A large loop that cannot be loaded or played gives way to the smaller one.
  viewerVideo.addEventListener('error', () => {
    const still = viewerStills[viewerIndex];
    if (!viewer.open || !still?.clipLarge || viewerVideo.getAttribute('src') !== still.clipLarge) return;
    viewerVideo.src = still.clipFull;
    viewerVideo.play().catch(() => {});
  });
  function openStill(stills, index) {
    viewerStills = stills;
    viewerIndex = index;
    viewerFigure.classList.toggle('is-photo', stills === data.photos);
    pauseStrip();
    document.body.classList.add('dialog-open');
    viewer.showModal();
    showStill(index);
  }
  // Fires for a pinch as well as a resized window. A zoomed photograph is dragged to look around it, not swiped away.
  window.visualViewport?.addEventListener('resize', () => {
    viewer.classList.toggle('is-zoomed', viewerZoom() > 1.01);
    showLarge();
  });
  viewer.querySelectorAll('.still-step').forEach(button => button.addEventListener('click', () => showStill(viewerIndex + Number(button.dataset.step))));
  $('.still-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      showStill(viewerIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  let swipeStart = null;
  let swiped = false;
  viewer.addEventListener('pointerdown', event => {
    swipeStart = event.isPrimary ? event.clientX : null;
    swiped = false;
  });
  viewer.addEventListener('pointerup', event => {
    if (swipeStart === null) return;
    const distance = event.clientX - swipeStart;
    swipeStart = null;
    if (Math.abs(distance) > 50) {
      swiped = true;
      if (viewerZoom() < 1.01) showStill(viewerIndex + (distance < 0 ? 1 : -1));
    }
  });
  viewer.addEventListener('pointercancel', () => { swipeStart = null; });
  viewer.addEventListener('click', event => {
    if (swiped) { swiped = false; return; }
    if (event.target === viewerImage || event.target === viewerVideo) showStill(viewerIndex + 1);
    else if (event.target === viewer || event.target.classList.contains('still-figure')) viewer.close();
  });
  viewer.addEventListener('close', () => {
    dropLarge();
    viewerPhoto = null;
    viewerImage.removeAttribute('src');
    viewerImage.alt = '';
    silence(viewerVideo);
    if (dialog.open) resumeStrip();
    else document.body.classList.remove('dialog-open');
    // Hand focus back to the thumbnail of the still that was showing, scrolled into view in the strip,
    // or to the photograph's tile in the grid.
    const thumb = dialog.open ? $('#stills-strip').children[viewerIndex] : viewerStills === data.photos ? grid.children[viewerIndex] : null;
    if (thumb) {
      thumb.focus({preventScroll: true});
      thumb.scrollIntoView({block: 'nearest', inline: 'nearest'});
    }
  });
  const copyPassword = $('#dialog-copy-password');
  copyPassword.addEventListener('click', async () => {
    const password = $('#dialog-password');
    try {
      await navigator.clipboard.writeText(password.textContent);
      copyPassword.textContent = 'Copied';
    } catch (error) {
      const range = document.createRange();
      range.selectNodeContents(password);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      copyPassword.textContent = 'Selected';
    }
  });
  dialog.addEventListener('click', event => { if (event.target === dialog) { const r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeProject(); } });
  dialog.addEventListener('close', () => {
    // Back/Forward can close this dialog and open the next project before this event arrives; leave that project playing.
    if (dialog.open) { closingForHistory = false; return; }
    if (viewer.open) viewer.close();
    stopStrip();
    clearMedia();
    document.body.classList.remove('dialog-open');
    if (!closingForHistory && location.hash.startsWith('#project/')) history.replaceState(null, '', dialogPreviousHash.startsWith('#project/') ? '#work' : dialogPreviousHash || location.pathname);
    closingForHistory = false;
    if (dialogOpener?.isConnected) dialogOpener.focus({preventScroll:true});
  });
  document.querySelectorAll('[data-discipline]').forEach((button, index, tabs) => {
    button.addEventListener('click', () => setDiscipline(button.dataset.discipline));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      tabs[next].focus();
      setDiscipline(tabs[next].dataset.discipline);
    });
  });
  document.querySelectorAll('[data-layout]').forEach(button => button.addEventListener('click', () => {
    layout = button.dataset.layout;
    document.querySelectorAll('[data-layout]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    grid.classList.toggle('is-index', layout === 'index');
  }));
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      if (viewer.open && !viewerVideo.hidden) viewerVideo.play().catch(() => {});
      else if (dialog.open) resumeStrip();
      return;
    }
    pauseStrip();
    viewerVideo.pause();
    stopPreview();
    if (dialogVideo && !dialogVideo.paused && document.pictureInPictureElement !== dialogVideo) dialogVideo.pause();
  });
  motion.addEventListener('change', stopPreview);
  finePointer.addEventListener('change', stopPreview);
  const reel = $('#reel-button');
  $('#reel-poster').src = data.reel.image;
  reel.addEventListener('click', () => openProject(data.reel, reel));
  attachPreview(reel, reel, data.reel);
  function restoreURL() {
    if (dialog.open) { closingForHistory = true; dialog.close(); }
    const hash = location.hash;
    if (hash.startsWith('#project/')) {
      const item = allItems.find(p => p.id === hash.slice(9));
      if (item) openProject(item, null, false);
    } else if (hash === '#campaigns' || hash === '#projects') {
      setDiscipline(hash.slice(1), false);
    } else if (hash === '#photography') {
      setDiscipline('photos', false);
    } else if (hash === '#work') setDiscipline('films', false);
  }
  window.addEventListener('popstate', restoreURL);
  renderFilters();
  renderWork();
  restoreURL();
  pageReady = true;
})();
