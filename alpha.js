'use strict';
const $ = selector => document.querySelector(selector);
const playlist = [...document.querySelectorAll('.playlist a')];
const chapters = [...document.querySelectorAll('.timeline a')];
const screenPlayer = $('#screen');
const descriptions = [
  $('#context').textContent,
  'Oben wartet Salva mit Hund und Gästeliste. Emre entscheidet sich für den Kampf. Automatisierter Durchlauf mit Spielton und zuschaltbaren Untertiteln.',
  'Kelterstraße 1. Emre wählt den dritten Spruch und kauft den Dietrich für 15 Dollar. Automatisierter Durchlauf mit Spielton und zuschaltbaren Untertiteln.',
  'Der Ankündigungstrailer aus Build 15 erzählt von Emres Alibi und der Flucht durchs Basler Tor.',
  'Vom Titel über die Profilauswahl bis zu Emre und Mira am Revier. Für diese Vorschau wurde die Ladezeit gekürzt.',
  'Vom Typic über den Markt bis zur Bergstation. Der zeitgesteuerte Durchlauf wurde in Unreal aufgenommen und für die Tour geschnitten.',
  'Ausschnitt aus der Gameplay-Tour. Emre steigt am Brunnen aus. Ein Blick aufs Rathaus, die Stadtkarte und das Journal.',
  'Die letzte Etappe der Gameplay-Tour führt aus den Gassen hinauf zum Turmberg.'
];
let requestedTime = null;
let captionsOn = false;
function chapterFilm(link) {
  return link.hash.slice(0, link.hash.lastIndexOf('-'));
}
function markTime() {
  const film = playlist.find(a => a.hasAttribute('aria-current'));
  const time = requestedTime ?? screenPlayer.currentTime;
  const current = chapters.filter(a => chapterFilm(a) === film?.hash &&
    time >= Number(a.hash.split('-')[1])).pop();
  for (const link of chapters) {
    if (link === current) link.setAttribute('aria-current', 'time');
    else link.removeAttribute('aria-current');
  }
}
function seek() {
  if (requestedTime !== null && screenPlayer.readyState >= 1) {
    screenPlayer.currentTime = requestedTime;
    requestedTime = null;
  }
}
screenPlayer.addEventListener('loadedmetadata', seek);
screenPlayer.addEventListener('timeupdate', markTime);
function selectFilm(hash, autoplay) {
  const chapter = chapters.find(a => a.hash === hash);
  const film = playlist.find(a => a.hash === (chapter ? chapterFilm(chapter) : hash));
  if (!film) return false;
  const src = (['#salva','#aba','#trailer'].includes(film.hash)?'alpha/':'video/') + film.dataset.source + '.mp4';
  const changed = screenPlayer.getAttribute('src') !== src;
  if (changed) {
    screenPlayer.pause();
    screenPlayer.poster = film.querySelector('img').src;
    if (screenPlayer.textTracks[0]) captionsOn = screenPlayer.textTracks[0].mode === 'showing';
    screenPlayer.querySelectorAll('track').forEach(t=>t.remove());
    screenPlayer.src = src;
    if (['#salva','#aba','#trailer'].includes(film.hash)) {
      const t = document.createElement('track');
      t.kind='captions'; t.srclang='de'; t.label='Deutsch';
      t.src=src.replace('.mp4','.vtt'); t.default=captionsOn;
      screenPlayer.append(t);
      if (captionsOn) t.track.mode='showing';
    }
  }
  screenPlayer.setAttribute('aria-label', film.querySelector('b').firstChild.textContent);
  requestedTime = chapter ? Number(chapter.hash.split('-')[1]) : 0;
  screenPlayer.preload = 'metadata';
  if (chapter) {
    const archive = chapter.closest('details');
    if (archive) archive.open = true;
    if (!screenPlayer.readyState) screenPlayer.load();
  }
  seek();
  for (const a of playlist) {
    if (a === film) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  }
  markTime();
  const raw = $('#raw').cloneNode(true);
  raw.setAttribute('href', src);
  raw.setAttribute('aria-label', film.querySelector('b').firstChild.textContent + ' als MP4 öffnen');
  $('#raw').replaceWith(raw);
  $('#context').textContent = descriptions[playlist.indexOf(film)];
  if (autoplay) {
    screenPlayer.focus({preventScroll:true});
    screenPlayer.play().catch(() => {});
  }
  screenPlayer.scrollIntoView({block:'start',behavior:autoplay?'auto':'instant'});
  return true;
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (selectFilm(link.hash,true)) {
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null,'',link.hash);
  }
});
window.addEventListener('hashchange',()=>selectFilm(location.hash,false));
if (location.hash) selectFilm(location.hash,false);

const series = {
  'Build 21': [
    ['abend','Pfinztalstraße nach dem Schauer'], ['markt','Rathaus und Stadtkirche'], ['aba','Kelterstraße · Schlüsseldienst Aba'],
    ['typic','Badische Backstub und Typic'], ['regen','Am Rand der Schienen'], ['linie','Blick Richtung Markt'],
    ['dm','Die dm-Filiale'], ['gasse','Altstadt im Abendlicht'], ['tal','Bergstation · Talfahrt'], ['salva','Salva am Ausgang']
  ],
  'Story': [
    ['revier','Amthausstraße 11'], ['torbogen','Der Weg aus dem Hof'], ['emre','Emre'],
    ['mira','Mira'], ['wiedersehen','Wiedersehen am Revier'], ['beweis','Kamera 02'],
    ['tasche','Die rote Tasche'], ['murats','Murat’s Bar'], ['rappen','Der Rappen'],
    ['wagen','KA DS 227'], ['rueckspiegel','Blaulicht im Rückspiegel'], ['tor','Durchs Basler Tor']
  ],
  'Gameplay': [
    ['typic','Vor dem Typic'], ['tresen','Am Tresen'], ['tram','Zurück auf der Straße'],
    ['fahrt','Fahrt in die Altstadt'], ['pfinztal','Pfinztalstraße'], ['gasse','Blick auf die Schienen'],
    ['gleise','Auf Augenhöhe mit der Tram'], ['frischemarkt','Vor dem Frischemarkt'], ['markt','Am Marktbrunnen'],
    ['karte','Die Stadtkarte'], ['journal','Offene Aufgaben'], ['bergfahrt','Raus aus der Stadt'],
    ['serpentinen','Die Serpentinen'], ['oben','Ankunft am Turmberg']
  ],
  'Intro & Stadt': [
    ['auswahl','Profilauswahl'], ['optionen','Spieloptionen'], ['altstadt','Über den Dächern'],
    ['rathaus','Rathaus und Stadtkirche'], ['linie-1','Linie 1'], ['karlsburg','Karlsburg'],
    ['pfinz','Am Wasser'], ['turmberg','Blick auf den Turmberg'], ['turm','Unter der badischen Fahne'],
    ['terrasse','Abend am Belvedere']
  ]
};
const shots = Object.entries(series).flatMap(([group,items]) =>
  items.map(([name,caption])=>({group,caption,src:group==='Build 21'?'alpha/'+name+'.webp':'bilder/'+name+'.jpg'})));
const modal = $('#lightbox');
let visible = shots;
let currentIndex = 0;
function show(index) {
  currentIndex = (index+visible.length)%visible.length;
  const {src,caption,group} = visible[currentIndex];
  $('#photo').src = src;
  $('#photo').alt = caption;
  $('#caption').textContent = caption;
  $('#counter').textContent = group + ' · ' + (currentIndex+1) + ' / ' + visible.length;
  if (!modal.open) {
    screenPlayer.pause();
    modal.showModal();
  }
}
function filter(group) {
  visible = group === 'Alle' ? shots : shots.filter(a=>a.group===group);
  for (const b of $('#filters').children) b.setAttribute('aria-pressed',String(b.dataset.group===group));
  $('#grid').replaceChildren(...visible.map(({src,caption},index)=>{
    const tile = document.createElement('button');
    tile.className = 'tile';
    const photo = document.createElement('img');
    photo.loading = 'lazy';
    photo.decoding = 'async';
    photo.alt = '';
    photo.src = src;
    const label = document.createElement('span');
    label.textContent = caption;
    tile.append(photo,label);
    tile.addEventListener('click',()=>show(index));
    return tile;
  }));
}
for (const group of ['Alle',...Object.keys(series)]) {
  const button = document.createElement('button');
  button.dataset.group = group;
  button.textContent = group + ' · ' + (series[group] || shots).length;
  button.addEventListener('click',()=>filter(group));
  $('#filters').append(button);
}
filter('Build 21');
$('#close').addEventListener('click',()=>modal.close());
$('#prev').addEventListener('click',()=>show(currentIndex-1));
$('#next-button').addEventListener('click',()=>show(currentIndex+1));
modal.addEventListener('click',e=>{ if(e.target === modal) modal.close(); });
modal.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight') show(currentIndex+1);
  if(e.key==='ArrowLeft') show(currentIndex-1);
});
let startX;
$('#photo').addEventListener('touchstart',e=>{startX=e.touches[0].clientX;},{passive:true});
$('#photo').addEventListener('touchend',e=>{
  const delta = e.changedTouches[0].clientX-startX;
  if(Math.abs(delta)>48) show(currentIndex+(delta<0?1:-1));
},{passive:true});
