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

// Each duration represents one hypothetical movement, in milliseconds.
function initStudy(panel) {
  const soap = [50,100,125,150,200,225,250,300,350,400,450,600];
  const water = [250,350,450,500,550,600,675,700,750,825,900,975];
  const slider = panel.querySelector('#delay');
  const duration = panel.querySelector('#duration');
  const reset = panel.querySelector('#reset-study');
  function drawTrace(id, samples, label) {
    const row = panel.querySelector(id);
    const title = document.createElement('span');
    title.textContent = label;
    row.appendChild(title);
    return samples.map(ms => {
      const bar = document.createElement('i');
      bar.style.width = (ms / 10) + '%';
      row.appendChild(bar);
      return bar;
    });
  }
  const reaches = drawTrace('#soap', soap, 'Reaching for soap');
  const requests = drawTrace('#water', water, 'Asking for water');
  function updateStudy() {
    const wait = Number(slider.value);
    duration.textContent = wait + ' ms';
    slider.setAttribute('aria-valuetext', wait + ' milliseconds');
    panel.style.setProperty('--threshold', (wait / 10) + '%');
    reaches.forEach((bar,i) => bar.classList.toggle('error',soap[i] >= wait));
    requests.forEach((bar,i) => bar.classList.toggle('error',water[i] < wait));
    const count = bars => bars.filter(b => b.classList.contains('error')).length + ' / 12';
    panel.querySelector('#starts').textContent = count(reaches);
    panel.querySelector('#misses').textContent = count(requests);
  }
  document.querySelector('#samples').textContent = 'Soap (ms) — ' + soap.join(', ') + '. Water (ms) — ' + water.join(', ') + '.';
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
