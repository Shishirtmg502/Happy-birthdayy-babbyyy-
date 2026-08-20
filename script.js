/* ============ EDIT THIS: set her actual birthday ============ */
const BIRTHDAY_TARGET = new Date("2026-08-21T00:00:00");
/* ============================================================= */

function updateCountdown(){
  const daysEl = document.getElementById('cd-days');
  if(!daysEl) return; // this page has no countdown
  const now = new Date();
  let diff = BIRTHDAY_TARGET - now;
  const els = {
    days: document.getElementById('cd-days'),
    hours: document.getElementById('cd-hours'),
    mins: document.getElementById('cd-mins'),
    secs: document.getElementById('cd-secs'),
  };
  if(diff <= 0){
    els.days.textContent = '00';
    els.hours.textContent = '00';
    els.mins.textContent = '00';
    els.secs.textContent = '00';
    const h1 = document.querySelector('.page-hero h1');
    if(h1) h1.innerHTML = "Happy Birthday,<br><em>My Love</em> 🎉";
    return;
  }
  const days = Math.floor(diff / (1000*60*60*24));
  const hours = Math.floor((diff % (1000*60*60*24)) / (1000*60*60));
  const mins = Math.floor((diff % (1000*60*60)) / (1000*60));
  const secs = Math.floor((diff % (1000*60)) / 1000);
  els.days.textContent = String(days).padStart(2,'0');
  els.hours.textContent = String(hours).padStart(2,'0');
  els.mins.textContent = String(mins).padStart(2,'0');
  els.secs.textContent = String(secs).padStart(2,'0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

/* ---------- scroll reveal ---------- */
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if(e.isIntersecting){
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, {threshold:0.15});
revealEls.forEach(el => io.observe(el));

/* ---------- soft ambient pad using Web Audio API ---------- */
let audioCtx = null;
let padNodes = [];
let isPlaying = false;
const toggleBtn = document.getElementById('musicToggle');

function startPad(){
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const masterGain = audioCtx.createGain();
  masterGain.gain.value = 0;
  masterGain.connect(audioCtx.destination);
  masterGain.gain.linearRampToValueAtTime(0.06, audioCtx.currentTime + 2.5);

  const freqs = [130.81, 164.81, 196.00, 246.94];
  freqs.forEach((f, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    const lfo = audioCtx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.08 + i*0.02;
    const lfoGain = audioCtx.createGain();
    lfoGain.gain.value = 3;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    const voiceGain = audioCtx.createGain();
    voiceGain.gain.value = 0.6 / freqs.length;
    osc.connect(voiceGain);
    voiceGain.connect(masterGain);
    osc.start();
    lfo.start();
    padNodes.push(osc, lfo);
  });
  padNodes.push(masterGain);
  isPlaying = true;
  toggleBtn.classList.add('playing');
}

function stopPad(){
  if(!audioCtx) return;
  const masterGain = padNodes[padNodes.length - 1];
  masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);
  setTimeout(() => {
    padNodes.forEach(n => { try{ n.stop && n.stop(); }catch(e){} });
    padNodes = [];
    audioCtx.close();
    audioCtx = null;
  }, 1100);
  isPlaying = false;
  toggleBtn.classList.remove('playing');
}

function toggleMusic(){
  if(isPlaying){ stopPad(); } else { startPad(); }
}
if(toggleBtn){
  toggleBtn.addEventListener('click', toggleMusic);
  toggleBtn.addEventListener('keydown', (e) => {
    if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggleMusic(); }
  });
}
