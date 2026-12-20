(() => {
  const lines = [
    'Clothes for being here.',
    'The taste is the cut.',
    'WTF... Why are you...',
    'I give up, just buy and you will be amazing.',
    'Brodog, buy the Porsche.',
    'Holmes, get the resto Defender.'
  ];
  const heading = document.querySelector('.collection-heading h1');
  if (!heading) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  heading.classList.add('rotating-headline');
  heading.textContent = '';
  const accessible = document.createElement('span');
  accessible.className = 'sr-only';
  accessible.textContent = lines[0];
  heading.append(accessible);
  const spans = lines.map((line, i) => {
    const span = document.createElement('span');
    span.textContent = line;
    span.className = 'headline-line' + (i === 0 ? ' is-current' : '');
    span.setAttribute('aria-hidden', 'true');
    heading.append(span);
    return span;
  });
  let index = 0, timer;
  function schedule() {
    clearTimeout(timer);
    if (motion.matches || document.hidden) return;
    timer = setTimeout(() => {
      spans[index].classList.remove('is-current');
      index = (index + 1) % spans.length;
      spans[index].classList.add('is-current');
      schedule();
    }, Math.max(4200, lines[index].length * 140));
  }
  document.addEventListener('visibilitychange', schedule);
  motion.addEventListener('change', () => {
    if (motion.matches) {
      spans[index].classList.remove('is-current'); index = 0;
      spans[index].classList.add('is-current');
    }
    schedule();
  });
  schedule();
})();
