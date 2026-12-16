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

function setupKiosk(kiosk) {
  const get = id => kiosk.querySelector('#' + id);
  const question = get('question');
  const change = get('simulate');
  const listen = get('listen');
  const speech = window.speechSynthesis;
  let changed = false;
  let playing;
  function stop() {
    if (playing) {
      playing = null;
      speech.cancel();
    }
    listen.textContent = 'Read aloud';
    get('k-audio').textContent = '';
  }
  function display(caption,heading,message) {
    stop();
    get('k-caption').textContent = caption;
    get('k-heading').textContent = heading;
    get('k-message').textContent = message;
  }
  get('ask').onclick = () => {
    const platform = changed ? '7' : '4';
    const answer = {
      board: 'Board your train at Platform ' + platform + '.',
      lift: 'Take lift ' + (changed ? 'B' : 'A') + ' to Platform ' + platform + '.',
      change: changed ? 'Yes. Your train moved from Platform 4 to Platform 7.' : 'No. Your train is still on Platform 4.'
    };
    display(question.selectedOptions[0].textContent,'Platform ' + platform,answer[question.value]);
    change.disabled = changed;
  };
  change.onclick = () => {
    changed = true;
    display('Platform change','Platform 7','Your train has moved from Platform 4 to Platform 7. For step-free access, use lift B.');
    question.focus();
    change.disabled = true;
  };
  get('restart').onclick = () => {
    changed = false;
    change.disabled = true;
    question.selectedIndex = 0;
    display('Ready for your question','Station information','Your answer will appear here. You can also have it read aloud.');
    question.focus();
  };
  listen.onclick = () => {
    if (playing) return stop();
    const unavailable = () => {
      stop();
      get('k-audio').textContent = 'Audio unavailable. The reply is available as text and to screen readers.';
    };
    if (!speech || !window.SpeechSynthesisUtterance) return unavailable();
    const utterance = new SpeechSynthesisUtterance(get('k-caption').textContent + '. ' + get('k-message').textContent);
    utterance.lang = 'en-IN';
    playing = utterance;
    listen.textContent = 'Stop audio';
    utterance.onend = () => { if (playing === utterance) stop(); };
    utterance.onerror = () => { if (playing === utterance) unavailable(); };
    try { speech.speak(utterance); } catch { unavailable(); }
  };
  kiosk.hidden = false;
}
setupKiosk(document.querySelector('.kiosk'));
