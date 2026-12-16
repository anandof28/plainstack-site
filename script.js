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

// The complete sequence is readable without JavaScript.
const processList = document.getElementById('development');
if (processList) {
  const choices = document.createElement('div');
  const panels = document.createElement('div');
  choices.className = 'stage-choices';
  choices.setAttribute('role', 'group');
  choices.setAttribute('aria-label', 'Engineering stages');
  panels.className = 'stage-panels';
  panels.setAttribute('aria-live','polite');
  const stages = Array.from(processList.children);
  stages.forEach((stage, i) => {
    const control = document.createElement('button');
    const content = stage.querySelector('div');
    control.type = 'button';
    control.append(...stage.querySelector('h3').childNodes);
    control.setAttribute('aria-controls', content.id);
    control.setAttribute('aria-pressed', String(i === 0));
    content.hidden = i !== 0;
    choices.append(control);
    panels.append(content);
    control.addEventListener('click', () => {
      Array.from(choices.children).forEach((item, j) => {
        item.setAttribute('aria-pressed', String(i === j));
        panels.children[j].hidden = i !== j;
      });
    });
  });
  processList.replaceChildren(choices, panels);
}
