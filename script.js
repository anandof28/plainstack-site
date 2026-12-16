const menu = document.querySelector('button');
const nav = document.querySelector('nav');
document.documentElement.classList.add('js');
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close ×' : 'Menu ☰';
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    menu.click();
    menu.focus();
  }
});
nav.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link) return;
  if (nav.classList.contains('open')) menu.click();
  document.querySelector(link.hash)?.focus({preventScroll:true});
});
function showLinkedDetails() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}
window.addEventListener('hashchange', showLinkedDetails);
showLinkedDetails();

const machine = document.querySelector('.machine');
if (machine) {
  const control = machine.querySelector('.motion-toggle');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function setPaused(paused) {
    machine.classList.toggle('paused', paused);
    control.textContent = paused ? 'Play animation' : 'Pause animation';
  }
  setPaused(reducedMotion.matches);
  machine.classList.add('running');
  control.hidden = false;
  control.addEventListener('click', () => setPaused(!machine.classList.contains('paused')));
  reducedMotion.addEventListener('change', event => setPaused(event.matches));
}

// Simulated press durations in milliseconds.
function initStudy(panel) {
  const accidental = [30,45,55,70,90,110,140,165,210,245,300,425];
  const intentional = [130,195,240,300,350,390,425,490,560,650,810,940];
  const slider = panel.querySelector('#threshold');
  const reading = panel.querySelector('#reading');
  const reset = panel.querySelector('#reset-study');
  function drawTrace(id, samples, label) {
    const row = panel.querySelector(id);
    const title = document.createElement('span');
    title.textContent = label;
    row.appendChild(title);
    return samples.map(duration => {
      const bar = document.createElement('i');
      bar.style.width = (duration / 10) + '%';
      row.appendChild(bar);
      return bar;
    });
  }
  const accidentalBars = drawTrace('#accidental', accidental, 'Accidental touches');
  const intentionalBars = drawTrace('#intentional', intentional, 'Intentional presses');
  function updateStudy() {
    const limit = Number(slider.value);
    reading.textContent = limit + ' ms';
    slider.setAttribute('aria-valuetext', limit + ' milliseconds');
    panel.style.setProperty('--threshold', (limit / 10) + '%');
    accidentalBars.forEach((bar,i) => bar.classList.toggle('error',accidental[i] >= limit));
    intentionalBars.forEach((bar,i) => bar.classList.toggle('error',intentional[i] < limit));
    const count = bars => bars.filter(b => b.classList.contains('error')).length + ' / 12';
    panel.querySelector('#unwanted').textContent = count(accidentalBars);
    panel.querySelector('#misses').textContent = count(intentionalBars);
  }
  document.querySelector('#samples').textContent = 'Accidental touches (ms) — ' + accidental.join(', ') + '. Intentional presses (ms) — ' + intentional.join(', ') + '.';
  slider.addEventListener('input',updateStudy);
  reset.addEventListener('click',() => {
    slider.value = slider.defaultValue;
    updateStudy();
  });
  updateStudy();
  panel.hidden = false;
}
const study = document.querySelector('.experiment');
if (study) initStudy(study);
