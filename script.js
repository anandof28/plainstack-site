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


// Sobel gradients on the interior of the downscaled image.
function edgeStrength(rgba, w, h) {
  const g = new Float32Array(w * h);
  const values = new Uint8Array(w * h);
  for (let i=0; i<g.length; ++i) {
    g[i] = .299*rgba[4*i] + .587*rgba[4*i+1] + .114*rgba[4*i+2];
  }
  for (let y=1; y<h-1; ++y) {
    for (let x=1; x<w-1; ++x) {
      const i=y*w+x, a=i-w, b=i+w;
      const dx = g[a+1]-g[a-1]+2*(g[i+1]-g[i-1])+g[b+1]-g[b-1];
      const dy = g[b-1]-g[a-1]+2*(g[b]-g[a])+g[b+1]-g[a+1];
      values[i] = Math.min(255, Math.round(Math.hypot(dx,dy)/4));
    }
  }
  return values;
}

function initVision() {
  const el = id => document.getElementById(id);
  const input = el('original'), output = el('edges'), cutoff = el('cutoff');
  const src = input.getContext('2d'), dest = output.getContext('2d');
  const photo = el('photo'), status = el('bench-status');
  let scores, frame, request = 0;
  function draw() {
    const threshold = Number(cutoff.value);
    el('level').textContent = cutoff.value;
    if (!scores) return;
    const pixels = frame.data;
    let hits = 0;
    for (let i=0; i<scores.length; ++i) {
      const on = scores[i] >= threshold;
      if (on) ++hits;
      pixels[4*i] = on ? 186 : 10;
      pixels[4*i+1] = on ? 243 : 25;
      pixels[4*i+2] = on ? 38 : 22;
      pixels[4*i+3] = 255;
    }
    dest.putImageData(frame,0,0);
    const percent = (100*hits/((frame.width-2)*(frame.height-2))).toFixed(1)+'%';
    el('coverage').textContent = percent;
    cutoff.setAttribute('aria-valuetext',threshold+' threshold, '+percent+' edge pixels');
  }
  async function loadImage(file) {
    const id = ++request;
    status.textContent = '';
    if (file && (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>20*1024*1024)) {
      status.textContent = 'Choose a JPEG, PNG or WebP image up to 20 MB.';
      return;
    }
    const url = file ? URL.createObjectURL(file) : '/assets/loop.webp';
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (id !== request) return;
      const scale = Math.min(1,640/image.naturalWidth,480/image.naturalHeight);
      const w = Math.round(scale*image.naturalWidth), h = Math.round(scale*image.naturalHeight);
      if (w<3 || h<3) throw new Error('Image too narrow');
      input.width = output.width = w;
      input.height = output.height = h;
      src.fillStyle = '#fff';
      src.fillRect(0,0,w,h);
      src.drawImage(image,0,0,w,h);
      scores = edgeStrength(src.getImageData(0,0,w,h).data,w,h);
      frame = dest.createImageData(w,h);
      el('dimensions').textContent = w+' × '+h;
      input.setAttribute('aria-label',file ? 'Your selected photo' : 'Plainstack loop sample');
      draw();
    } catch {
      if (id === request) status.textContent = 'Couldn’t read this image. Try another photo or reset the sample.';
    } finally {
      if (file) URL.revokeObjectURL(url);
    }
  }
  cutoff.addEventListener('input',draw);
  photo.addEventListener('change',()=>{
    const file = photo.files[0];
    photo.value = '';
    if (file) loadImage(file);
  });
  el('restore').addEventListener('click',()=>{
    cutoff.value = cutoff.defaultValue;
    draw();
    loadImage();
  });
  el('vision-bench').hidden = false;
  loadImage();
}
initVision();
