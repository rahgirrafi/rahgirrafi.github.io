// Each strip of stills jumps its video to that moment and marks where playback is.
document.querySelectorAll('.film').forEach(film => {
  const video = film.querySelector('video');
  const strips = film.querySelectorAll('.strip');

  const seek = t => {
    const go = () => { video.currentTime = t; video.play().catch(() => {}); };
    if (video.readyState >= 1) return go();
    video.addEventListener('loadedmetadata', go, { once: true });
    video.load();
  };

  strips.forEach(strip => {
    const buttons = [...strip.querySelectorAll('button')];
    buttons.forEach(b => b.addEventListener('click', () => seek(+b.dataset.t)));
    video.addEventListener('timeupdate', () => {
      const now = buttons.filter(b => +b.dataset.t <= video.currentTime + 0.05).pop();
      buttons.forEach(b => b.setAttribute('aria-current', b === now));
    });
  });

  // The rover film exists in two simulators, shot for shot: switch and keep the moment.
  film.querySelectorAll('[data-engine]').forEach(choice => choice.addEventListener('click', () => {
    if (choice.getAttribute('aria-pressed') === 'true') return;
    const t = video.currentTime, playing = !video.paused, engine = choice.dataset.engine;
    film.querySelectorAll('[data-engine]').forEach(c => c.setAttribute('aria-pressed', c === choice));
    strips.forEach(s => { s.hidden = s.dataset.for !== engine; });
    video.poster = `assets/img/zenith-${engine}-poster.jpg`;
    video.src = `assets/video/zenith-${engine}.mp4`;
    if (t > 0) {
      video.addEventListener('loadedmetadata', () => {
        video.currentTime = Math.min(t, video.duration - 1);
        if (playing) video.play().catch(() => {});
      }, { once: true });
      video.load();
    }
  }));
});

const hero = document.getElementById('hero-video');
const pause = document.querySelector('.pause');
const label = () => { pause.textContent = hero.paused ? 'Play video' : 'Pause video'; };
hero.addEventListener('play', label);
hero.addEventListener('pause', label);
pause.addEventListener('click', () => hero.paused ? hero.play() : hero.pause());
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) hero.play().catch(() => {});
label();
