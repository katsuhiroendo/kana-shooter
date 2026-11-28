const JLS_API_ORIGIN = "https://jls-prod.xendouk.workers.dev";
let studioBest = 0;

function getHighScore() {
  const personalBest = (typeof saved !== 'undefined' && saved[mode]?.best) || 0;
  return Math.max(personalBest, studioBest, typeof score !== 'undefined' ? score : 0);
}

function toApiMode(m) {
  if (m === 'hiragana' || m === 'hira') return 'hira';
  if (m === 'katakana' || m === 'kata') return 'kata';
  return 'kanji';
}

async function submitScore(targetMode = mode, targetScore = score, targetLevel = level + 1) {
  try {
    const ticket = currentSession?.ticket || localStorage.getItem('kana-shooter-sso-ticket');
    if (!ticket || targetScore <= 0) return null;
    const apiM = toApiMode(targetMode);
    const res = await fetch(`${JLS_API_ORIGIN}/api/v1/kana-shooter/scores`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ticket,
        mode: apiM,
        score: targetScore,
        level: targetLevel,
      }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

async function fetchTop3(targetMode = mode) {
  try {
    const ticket = currentSession?.ticket || localStorage.getItem('kana-shooter-sso-ticket') || "";
    const apiM = toApiMode(targetMode);
    const url = `${JLS_API_ORIGIN}/api/v1/kana-shooter/top3?mode=${apiM}${ticket ? `&ticket=${ticket}` : ""}`;
    const res = await fetch(url, { headers: { "Accept": "application/json" } });
    let data = res.ok ? await res.json() : null;

    // If mode-specific ranking has fewer than 3 entries, supplement from studio overall ranking (mode=all)
    if (!data || !data.top3 || data.top3.length < 3) {
      try {
        const allUrl = `${JLS_API_ORIGIN}/api/v1/kana-shooter/top3?mode=all${ticket ? `&ticket=${ticket}` : ""}`;
        const allRes = await fetch(allUrl, { headers: { "Accept": "application/json" } });
        if (allRes.ok) {
          const allData = await allRes.json();
          if (allData && Array.isArray(allData.top3) && allData.top3.length > 0) {
            if (!data) data = { ok: true, mode: targetMode, top3: [], myBest: allData.myBest };
            if (!data.top3) data.top3 = [];
            const currentNames = new Set(data.top3.map(x => x.name));
            for (const item of allData.top3) {
              if (data.top3.length >= 3) break;
              if (!currentNames.has(item.name)) {
                data.top3.push(item);
                currentNames.add(item.name);
              }
            }
          }
        }
      } catch {}
    }
    return data;
  } catch { return null; }
}

async function updateLeaderboard(submit = false) {
  const container = $('arcade-leaderboard');
  if (!container) return;
  const rowsEl = $('leaderboard-rows');
  const myBestEl = $('leaderboard-mybest');

  const myBestScore = Math.max((saved && saved[mode]?.best) || 0, score || 0);
  const myBestLevel = (saved && saved[mode]?.level) || (level + 1);
  const playerName = (currentSession?.name || currentSession?.uid || 'YOU');

  let data = null;
  const ticket = currentSession?.ticket || localStorage.getItem('kana-shooter-sso-ticket');
  if (submit && score > 0) {
    data = await submitScore(mode, score, level + 1);
  } else if (myBestScore > 0 && ticket && !sessionStorage.getItem(`synced-${mode}-${myBestScore}`)) {
    data = await submitScore(mode, myBestScore, myBestLevel);
    if (data) {
      try { sessionStorage.setItem(`synced-${mode}-${myBestScore}`, '1'); } catch {}
    }
  }

  if (!data || !data.top3 || data.top3.length < 3) {
    const supplement = await fetchTop3(mode);
    if (supplement && Array.isArray(supplement.top3) && supplement.top3.length > 0) {
      if (!data) {
        data = supplement;
      } else {
        const currentNames = new Set(data.top3.map(x => x.name));
        for (const item of supplement.top3) {
          if (data.top3.length >= 3) break;
          if (!currentNames.has(item.name)) {
            data.top3.push(item);
            currentNames.add(item.name);
          }
        }
      }
    }
  }

  container.hidden = false;
  const medals = ['🥇', '🥈', '🥉'];
  const rankLabels = ['1ST', '2ND', '3RD'];

  // Start with server top3 or empty array
  let topList = (data && Array.isArray(data.top3)) ? data.top3.map(item => ({ ...item })) : [];

  // Guarantee that the local player's best score is included if they have played!
  if (myBestScore > 0) {
    const existingIndex = topList.findIndex(item => item.isMe || item.name === playerName);
    if (existingIndex >= 0) {
      if (myBestScore > topList[existingIndex].score) {
        topList[existingIndex].score = myBestScore;
        topList[existingIndex].level = myBestLevel;
      }
      topList[existingIndex].isMe = true;
    } else {
      topList.push({
        name: playerName,
        score: myBestScore,
        level: myBestLevel,
        isMe: true
      });
    }
  }

  // Sort descending by score
  topList.sort((a, b) => (b.score || 0) - (a.score || 0));

  if (topList[0]) {
    studioBest = Math.max(studioBest, topList[0].score || 0);
    update();
  }

  // Render top 3 positions
  rowsEl.innerHTML = [0, 1, 2].map(index => {
    const item = topList[index];
    const pos = rankLabels[index];
    const medal = medals[index];

    if (!item) {
      return `
        <div class="sf-row rank-${index + 1} empty">
          <span class="sf-pos">${pos}</span>
          <span class="sf-medal">${medal}</span>
          <span class="sf-name" style="opacity:0.6;">NO RECORD</span>
          <span class="sf-lvl" style="opacity:0.6;">LV.--</span>
          <span class="sf-score" style="opacity:0.6;">-----<small>PTS</small></span>
        </div>
      `;
    }

    const isMe = Boolean(item.isMe);
    const cleanScore = String(item.score).padStart(5, '0');
    const cleanLevel = `LV.${String(item.level).padStart(2, '0')}`;
    const cleanName = (item.name || 'ANON').slice(0, 12);

    return `
      <div class="sf-row rank-${index + 1} ${isMe ? 'is-me' : ''}">
        <span class="sf-pos">${pos}</span>
        <span class="sf-medal">${medal}</span>
        <span class="sf-name">${cleanName}${isMe ? ' <b class="sf-you">YOU</b>' : ''}</span>
        <span class="sf-lvl">${cleanLevel}</span>
        <span class="sf-score">${cleanScore}<small>PTS</small></span>
      </div>
    `;
  }).join('');

  // If the player is ranked 4th or lower, show myBest pill below TOP 3
  const myRank = topList.findIndex(item => item.isMe) + 1;
  if (myRank > 3) {
    myBestEl.hidden = false;
    const cleanScore = String(myBestScore).padStart(5, '0');
    const cleanLevel = `LV.${String(myBestLevel).padStart(2, '0')}`;
    myBestEl.innerHTML = `
      <div class="sf-row my-best is-me">
        <span class="sf-pos">${myRank}TH</span>
        <span class="sf-medal">🎖️</span>
        <span class="sf-name">${playerName.slice(0, 12)} <b class="sf-you">YOU</b></span>
        <span class="sf-lvl">${cleanLevel}</span>
        <span class="sf-score">${cleanScore}<small>PTS</small></span>
      </div>
    `;
  } else {
    myBestEl.hidden = true;
  }
}

const $ = id => document.getElementById(id);
const modes = [...document.querySelectorAll('[data-mode]')];
const languageButtons = document.querySelectorAll('[data-language]');
const SHARED_SECRET = 'jls-kana-shooter-sso-secret-202611';
let currentSession = null;
let storageKey = 'kana-shooter-v1';

const load = () => {
  try { return JSON.parse(localStorage.getItem(storageKey)) || {}; }
  catch { return {}; }
};
let saved = {};
let language = 'en';
let overlayCopy;
let messageCopy = () => '';
const t = key => translations[key]?.[languages.indexOf(language)] || translations[key]?.[0] || key;

function parseBase64Url(str) {
  try {
    let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}

async function verifyTicket(ticket, secret) {
  try {
    if (!ticket || typeof ticket !== 'string') return null;
    const parts = ticket.split('.');
    if (parts.length !== 2) return null;
    const [payloadB64, sigB64] = parts;
    const sigBytes = parseBase64Url(sigB64);
    if (!sigBytes) return null;

    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      sigBytes,
      enc.encode(payloadB64)
    );
    if (!isValid) return null;

    const payloadJsonBytes = parseBase64Url(payloadB64);
    if (!payloadJsonBytes) return null;
    const payloadText = new TextDecoder().decode(payloadJsonBytes);
    const payload = JSON.parse(payloadText);

    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now - 60) return null;
    if (payload.aud !== 'kana-shooter') return null;
    if (!payload.uid) return null;

    return payload;
  } catch (e) {
    return null;
  }
}

function renderOverlayCopy() {
  if (!overlayCopy) return;
  const {title, details, label} = overlayCopy;
  $('heading').textContent = title();
  $('details').textContent = details();
  $('start').textContent = t(label);
}

function setMessage(copy = () => '') {
  messageCopy = copy;
  $('message').textContent = messageCopy();
}

function renderLanguage() {
  document.documentElement.lang = language;
  document.title = language === 'ja' ? 'かなシューター' : 'Kana Shooter';
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  }
  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = t(node.dataset.i18n);
  }
  for (const node of document.querySelectorAll('[data-i18n-label]')) {
    node.setAttribute('aria-label', t(node.dataset.i18nLabel));
  }
  $('extra').textContent = t(shift ? 'basic' : 'more');
  renderOverlayCopy();
  $('message').textContent = messageCopy();
}
let mode = 'hira', level = 0, phase = 'ready', arcade = false, shift = false;
let lightMode = true;
const lightKana = [...(rows.join('').replaceAll('　', '') + extra.join(''))];
let renderedAnswer, renderedTarget, renderedPhase;
let wave = [], queue = [], mistakes = new Map(), bullets = [];
const fleetSize = 6;
const defenseLine = 78;
const launchDuration = .72;
const replacementDelay = 1.15;
const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
const enemyRoutes = [
  {period: 5.4, phase: 0, width: 7},
  {period: 8.1, phase: Math.PI, width: 9},
  {period: 6.7, phase: Math.PI / 3, width: 6}
];
let launchAfter = [0, 0, 0];
let selected, answer = '', score = 0, hits = 0, lives = fleetSize, streak = 0;
let shipX = 50, bank = 0;
let elapsed = 0, nextBullet = 3, lastFrame = 0, ctx, timer;
const musicTrack = $('music-track');
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
    return true;
  } catch { return false; }
}
function tone(freq, duration, type = 'sine', offset = 0) {
  if (!ctx || ctx.state !== 'running' || saved.mute || !freq) return;
  const volume = Number($('effectVolume').value) / 100;
  if (!volume) return;
  const at = ctx.currentTime + offset;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(.001, at);
  gain.gain.linearRampToValueAtTime(volume * .15, at + .015);
  gain.gain.exponentialRampToValueAtTime(.001, at + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + duration);
}
function enableAudio() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  ctx ||= new Audio();
  ctx.resume().catch(() => {});
}
function music() {
  const track = $('bgm');
  track.volume = Number($('musicVolume').value) / 100;
  if (!['play', 'respawn'].includes(phase) || document.hidden || saved.mute || track.volume === 0) {
    track.pause();
  } else {
    track.play().catch(() => {});
  }
}
function selectMusic(value) {
  const option = [...musicTrack.options].find(option => option.value === value);
  musicTrack.value = (option || musicTrack.options[0]).value;
  const track = $('bgm');
  const source = 'assets/' + musicTrack.value + '.mp3';
  if (track.getAttribute('src') !== source) track.src = source;
  music();
}
function effect(name) {
  if (name === 'hit') tone(75, .29, 'sawtooth');
  const sounds = { hit:[440,660,880], wrong:[230,170], clear:[392,494,587,784], damage:[160,95], key:[510] };
  sounds[name].forEach((freq,i) => tone(freq, .1, 'triangle', i * .07));
}
function board() {
  const light = lightMode;
  $('light-mode').setAttribute('aria-pressed', String(light));
  $('extra').hidden = light;
  $('board').classList.toggle('light-board', light);
  $('board').replaceChildren();
  renderedAnswer = answer;
  renderedTarget = selected;
  renderedPhase = phase;
  const nextKana = selected?.reading[answer.length];
  const choices = light ? lightChoices(nextKana) : kana((shift ? extra : rows).join(''), mode);
  for (const c of choices) {
    if (c === '　') { $('board').append(document.createElement('span')); continue; }
    const key = document.createElement('button');
    key.textContent = c;
    key.disabled = phase !== 'play' || (light && !nextKana);
    key.onclick = () => {
      if (phase !== 'play' || !selected || answer.length >= 12) return;
      if (light && c !== nextKana) {
        mistakes.set(selected.prompt, selected.reading);
        score = Math.max(0, score - 50);
        streak = 0;
        setMessage(() => '× ' + t('tryKanaAgain') + ' (-50)');
        effect('wrong');
        update();
        return;
      }
      answer += key.textContent;
      if (light) setMessage();
      effect('key');
      const index = [...$('board').children].indexOf(key);
      const restoreFocus = light && document.activeElement === key;
      update();
      if (restoreFocus) (selected.reading[answer.length] ? $('board').children[index] : $('fire')).focus();
    };
    $('board').append(key);
  }
  $('extra').textContent = t(shift ? 'basic' : 'more');
  $('extra').setAttribute('aria-pressed', String(shift));
}
function lightChoices(correct) {
  if (!correct) return ['—', '—', '—', '—'];
  const pool = lightKana.map(c => kana(c, mode)).filter(c => c !== correct);
  const choices = Array.from({length: 3}, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  choices.splice(Math.floor(Math.random() * 4), 0, correct);
  return choices;
}
const reserveIcons = Array.from({length: fleetSize - 1}, () => {
  const icon = document.createElement('span');
  $('reserve-ships').append(icon);
  return icon;
});
function update() {
  if (lightMode &&
      (renderedAnswer !== answer || renderedTarget !== selected || renderedPhase !== phase)) board();
  $('continue-game').hidden = phase !== 'ready' || saved.checkpoint?.version !== 1;
  $('level').textContent = String(level + 1).padStart(2, '0');
  $('hits').textContent = String(hits).padStart(2, '0');
  $('score').textContent = String(score).padStart(5, '0');
  if ($('high-score')) $('high-score').textContent = String(getHighScore()).padStart(5, '0');
  const reserves = Math.max(0, lives - 1);
  if ($('lives').textContent !== String(reserves)) $('lives').textContent = String(reserves);
  reserveIcons.forEach((icon, index) => { icon.hidden = index >= reserves; });
  $('answer').textContent = answer || '—';
  $('target-label').textContent = selected?.prompt || '—';
  for (const enemy of wave) {
    enemy.node.classList.toggle('target', enemy === selected);
    enemy.node.setAttribute('aria-pressed', String(enemy === selected));
  }
  for (const id of ['fire', 'erase', 'hint', 'previous', 'next', 'pause']) $(id).disabled = phase !== 'play';
}
function clearField() {
  $('enemies').replaceChildren();
  $('bolts').replaceChildren();
  wave = [];
  bullets = [];
  selected = undefined;
  answer = '';
}
function overlay(kind, title, details, action, label) {
  clearTimeout(timer);
  $('wait').hidden = true;
  phase = kind;
  music();
  $('overlay').hidden = false;
  overlayCopy = {title, details, label};
  renderOverlayCopy();
  $('difficultyLabel').hidden = kind !== 'ready';
  $('start').onclick = action;
  board();
  update();
  if (kind === 'ready') updateLeaderboard(false);
}
function ready(newMode) {
  mode = newMode;
  const maxLvl = (words[mode]?.length || 1) - 1;
  level = Math.min(maxLvl, Math.max(0, saved[mode]?.next || 0));
  score = hits = 0;
  lives = fleetSize;
  arcade = $('difficulty').value === 'arcade';
  shift = false;
  clearField();
  if ($('review-panel')) $('review-panel').hidden = true;
  $('ship').hidden = false;
  shipX = 50;
  bank = 0;
  $('ship').style.left = '50%';
  $('ship').style.setProperty('--bank', '0deg');
  setMessage();
  modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
  overlay('ready', () => t('level') + ' ' + (level + 1), () => t('intro'), () => {
    arcade = $('difficulty').value === 'arcade';
    start();
  }, 'start');
}
function populate() {
  for (let slot = 0; slot < launchAfter.length && queue.length; slot++) {
    if (elapsed < launchAfter[slot] || wave.some(enemy => enemy.slot === slot)) continue;
    addEnemy(queue.shift(), slot, elapsed);
  }
  if (!selected) choose(wave.find(enemy => !enemy.node.disabled));
}
function addEnemy(item, slot, born) {
  const node = document.createElement('button');
  const enemy = { ...item, slot, born, node };
  node.className = 'enemy alien-' + slot;
  node.setAttribute('aria-keyshortcuts', String(slot + 1));
  const sprite = document.createElement('span');
  sprite.className = 'alien';
  sprite.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  label.className = 'enemy-label';
  label.lang = mode === 'kanji' ? 'ja' : 'ja-Latn';
  label.textContent = item.prompt;
  const key = document.createElement('small');
  key.className = 'enemy-key';
  key.textContent = slot + 1;
  key.setAttribute('aria-hidden', 'true');
  node.append(key);
  node.append(sprite);
  node.append(label);
  node.disabled = true;
  node.style.left = '50%';
  node.style.top = '12%';
  node.onclick = () => choose(enemy);
  wave.push(enemy);
  $('enemies').append(node);
  return enemy;
}
function choose(enemy) {
  if (phase !== 'play' || !enemy || !wave.includes(enemy) || enemy.node.disabled) return;
  if (selected && selected !== enemy) {
    selected.draft = answer;
  }
  if (selected !== enemy) answer = enemy.draft || '';
  selected = enemy;
  update();
}
function start(keepFleet = false) {
  enableAudio();
  clearTimeout(timer);
  $('wait').hidden = true;
  clearField();
  phase = 'play';
  music();
  if (keepFleet !== true) {
    score = 0;
    lives = fleetSize;
  }
  hits = streak = elapsed = 0;
  $('ship').hidden = false;
  launchAfter = [0, .3, .6];
  nextBullet = 3;
  mistakes = new Map();
  if ($('review-panel')) $('review-panel').hidden = true;
  shift = false;
  queue = words[mode][level].split(' ').map(pair => {
    const [prompt, reading] = pair.split(':');
    return { prompt, reading };
  });
  $('overlay').hidden = true;
  setMessage();
  populate();
  board();
  update();
}
function saveAndExit() {
  if (phase === 'play' || phase === 'paused') {
    const previous = saved.checkpoint;
    saved.checkpoint = {
      version: 1, mode, level, arcade, shift, lightMode, score, hits, lives, streak,
      elapsed, nextBullet, launchAfter, shipX, bank, answer, queue,
      targetSlot: selected?.slot, mistakes: [...mistakes],
      enemies: wave.map(({prompt, reading, draft, slot, born}) => ({prompt, reading, draft, slot, born})),
      bullets: bullets.map(({x, y}) => ({x, y}))
    };
    if (!save()) {
      saved.checkpoint = previous;
      setMessage(() => t('saveFailed'));
      return;
    }
    if (!saved[mode]) saved[mode] = {};
    if (score > (saved[mode].best || 0)) {
      saved[mode].best = score;
      saved[mode].level = level + 1;
    }
    save();
    ready(mode);
    setMessage(() => t('gameSaved'));
    $('continue-game').focus();
    updateLeaderboard(true);
  } else {
    if (save()) {
      setMessage(() => t('gameSaved'));
    } else {
      setMessage(() => t('saveFailed'));
    }
  }
}
function continueGame() {
  const checkpoint = saved.checkpoint;
  if (phase !== 'ready' || checkpoint?.version !== 1) return;
  clearField();
  ({
    mode, level, arcade, shift, lightMode, score, hits, lives, streak,
    elapsed, nextBullet, launchAfter, shipX, bank, answer, queue
  } = checkpoint);
  mistakes = new Map(checkpoint.mistakes);
  for (const {slot, born, ...item} of checkpoint.enemies) {
    const enemy = addEnemy(item, slot, born);
    placeEnemy(enemy);
    if (slot === checkpoint.targetSlot) selected = enemy;
  }
  for (const {x, y} of checkpoint.bullets) addBullet(x, y);
  $('difficulty').value = arcade ? 'arcade' : 'practice';
  modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
  $('ship').style.left = shipX + '%';
  $('ship').style.setProperty('--bank', bank + 'deg');
  delete saved.checkpoint;
  if (!save()) saved.checkpoint = checkpoint;
  setMessage();
  enableAudio();
  resumePlay();
  $('fire').focus();
}
function addBullet(x, y) {
  const node = document.createElement('div');
  node.className = 'bullet';
  node.style.left = x + '%';
  node.style.top = y + '%';
  $('bolts').append(node);
  bullets.push({node, x, y});
}
function remove(enemy) {
  enemy.node.remove();
  wave = wave.filter(item => item !== enemy);
  if (selected === enemy) { selected = undefined; answer = ''; }
}
function beam(enemy) {
  const from = $('ship').getBoundingClientRect();
  const dest = enemy.node.getBoundingClientRect();
  const field = $('arena').getBoundingClientRect();
  const x = from.x + from.width/2, y = from.y;
  const dx = dest.x + dest.width/2 - x, dy = dest.y + dest.height/2 - y;
  const node = document.createElement('div');
  node.className = 'beam';
  Object.assign(node.style, {left: (x-field.x)+'px', top: (y-field.y)+'px',
    height: Math.hypot(dx,dy)+'px', transform: 'rotate('+Math.atan2(-dx,dy)+'rad)'});
  $('bolts').append(node);
  setTimeout(() => node.remove(), 250);
}
function miss(enemy, reading) {
  const field = $('arena').getBoundingClientRect();
  const ship = $('ship').getBoundingClientRect();
  const target = enemy.node.getBoundingClientRect();
  const x = ship.left + ship.width / 2 - field.left;
  const y = ship.top - field.top;
  const targetX = target.left + target.width / 2 - field.left;
  const targetY = target.top + target.height / 2 - field.top;
  const side = targetX < field.width / 2 ? 1 : -1;
  const passingX = targetX + side * (target.width / 2 + 38);
  const distance = Math.max(16, y - targetY);
  const travel = y + 28;
  const shot = document.createElement('div');
  shot.className = 'miss-shot';
  shot.textContent = reading;
  Object.assign(shot.style, {left: x + 'px', top: y + 'px'});
  shot.style.setProperty('--pass-x', (passingX - x) + 'px');
  shot.style.setProperty('--pass-y', -distance + 'px');
  shot.style.setProperty('--exit-x', ((passingX - x) * travel / distance) + 'px');
  shot.style.setProperty('--exit-y', -travel + 'px');
  $('bolts').append(shot);
  setTimeout(() => shot.remove(), 650);
}
function burst(targetNode, colorClass) {
  const field = $('arena').getBoundingClientRect();
  const target = targetNode.getBoundingClientRect();
  const blast = document.createElement('div');
  blast.className = 'blast ' + colorClass;
  blast.style.left = (target.x + target.width / 2 - field.x) + 'px';
  blast.style.top = (target.y + target.height / 2 - field.y) + 'px';
  for (let i = 0; i < 14; i++) {
    const spark = document.createElement('i');
    const angle = 2 * Math.PI * i / 14;
    const distance = 25 + (i * 17) % 53;
    spark.style.setProperty('--dx', Math.round(Math.cos(angle) * distance) + 'px');
    spark.style.setProperty('--dy', Math.round(Math.sin(angle) * distance) + 'px');
    blast.append(spark);
  }
  $('bolts').append(blast);
  setTimeout(() => blast.remove(), 1000);
}
function fire() {
  if (phase !== 'play' || !selected || !answer) return;
  enableAudio();
  const enemy = selected;
  if (answer !== enemy.reading) {
    mistakes.set(enemy.prompt, enemy.reading);
    streak = 0;
    miss(enemy, answer);
    enemy.draft = '';
    answer = '';
    setMessage(() => '× ' + t('miss'));
    effect('wrong');
    update();
    return;
  }
  beam(enemy);
  burst(enemy.node, 'alien-' + enemy.slot);
  launchAfter[enemy.slot] = elapsed + replacementDelay;
  remove(enemy);
  hits++;
  streak++;
  const distPoints = enemy.y <= 40 ? 100 : (enemy.y <= 62 ? 50 : 10);
  const comboBonus = Math.min(streak - 1, 5) * 10;
  score += distPoints + comboBonus;
  const combo = streak;
  setMessage(() => '✓ ' + enemy.reading + ' (+' + distPoints + ')' + (combo > 1 ? ' · ' + combo + ' ' + t('combo') : ''));
  effect('hit');
  if (hits === 10) {
    recordClear();
    phase = 'clearing';
    music();
    board();
    update();
    timer = setTimeout(() => finish(true), 1000);
    return;
  }
  populate();
  update();
}
function damage(breach = false) {
  if (phase !== 'play') return;
  lives--;
  streak = 0;
  score = Math.max(0, score - 300);
  phase = 'respawn';
  burst($('ship'), 'ship-blast');
  $('ship').hidden = true;
  for (const bullet of bullets) bullet.node.remove();
  bullets = [];
  effect('damage');
  setMessage(() => t(breach ? 'breach' : 'destroyed'));
  board();
  update();
  timer = setTimeout(() => {
    if (!lives) { finish(false); return; }
    for (const enemy of wave) {
      enemy.born = elapsed - launchDuration;
      placeEnemy(enemy);
    }
    nextBullet = elapsed + 2.8;
    $('ship').hidden = false;
    phase = 'play';
    setMessage(() => t('deployed'));
    board();
    update();
  }, 1050);
}
function recordClear() {
  const maxLvl = (words[mode]?.length || 1) - 1;
  const record = saved[mode] || {};
  const isFinal = level >= maxLvl;
  saved[mode] = {
    ...record,
    next: isFinal ? 0 : Math.max(record.next || 0, level + 1),
    best: Math.max(record.best || 0, score),
    level: Math.max(record.level || 0, level + 1),
    clearedAll: record.clearedAll || isFinal
  };
  save();
}
function renderReview() {
  const panel = $('review-panel');
  if (!panel) return;
  if (!mistakes || mistakes.size === 0) {
    panel.hidden = true;
    return;
  }
  panel.hidden = false;
  const countEl = $('review-count');
  if (countEl) countEl.textContent = `(${mistakes.size})`;
  const titleEl = $('review-title');
  if (titleEl) titleEl.textContent = t('review');
  const listEl = $('review-list');
  if (listEl) {
    listEl.innerHTML = [...mistakes].map(([q, a]) => `
      <div class="review-chip">
        <span class="review-prompt">${q}</span>
        <span class="review-arrow">→</span>
        <span class="review-reading">${a}</span>
      </div>
    `).join('');
  }
}

function finish(cleared) {
  let clearBonus = 0;
  if (cleared) {
    clearBonus = Math.floor(Math.random() * 201) + 300;
    score += clearBonus;
  }
  const review = [...mistakes].map(([q,a]) => q + ' → ' + a).join(' · ');
  const maxLvl = (words[mode]?.length || 1) - 1;
  const isLastLevelInMode = level >= maxLvl;
  const modeOrder = ['hira', 'kata', 'kanji'];
  const currentModeIndex = modeOrder.indexOf(mode);
  const hasNextMode = currentModeIndex >= 0 && currentModeIndex < modeOrder.length - 1;
  const isAllClear = isLastLevelInMode && !hasNextMode;

  let advance;
  let caption;
  if (!isLastLevelInMode) {
    advance = () => { level++; lives++; start(true); };
    caption = 'nextLevel';
  } else if (hasNextMode) {
    const nextMode = modeOrder[currentModeIndex + 1];
    advance = () => { ready(nextMode); lives++; start(true); };
    caption = 'nextMode';
  } else {
    advance = () => { ready('hira'); };
    caption = 'modeMenu';
  }

  if (cleared) effect('clear');
  const title = cleared ? (isAllClear ? 'complete' : 'clear') : 'over';
  const action = cleared ? advance : start;
  overlay('result', () => t(title), () => t('score') + ' ' + score +
    (cleared ? ' (BONUS +' + clearBonus + ' PTS! +1 JET)' : ''), action, caption);
  renderReview();
  if (!saved[mode]) saved[mode] = {};
  if (score > (saved[mode].best || 0)) {
    saved[mode].best = score;
    saved[mode].level = level + 1;
  }
  if (cleared) {
    saved[mode].level = Math.max(saved[mode].level || 1, level + 1);
  }
  save();
  updateLeaderboard(score > 0);
  if (cleared && !isAllClear && !review) {
    $('wait').hidden = false;
    $('wait').onclick = () => { clearTimeout(timer); $('wait').hidden = true; };
    timer = setTimeout(advance, 4500);
  }
}
function move(direction) {
  const order = wave.filter(enemy => !enemy.node.disabled).sort((a,b) => a.slot-b.slot);
  if (phase !== 'play' || !order.length) return;
  choose(order[(order.indexOf(selected)+direction+order.length)%order.length]);
}
function placeEnemy(enemy) {
  const age = elapsed - enemy.born;
  const flight = Math.min(1, age / launchDuration);
  const progress = reducedMotion?.matches ? 1 : flight * (2 - flight);
  const destinationX = 19 + enemy.slot * 31;
  const destinationY = enemy.slot === 1 ? 24 : 30;
  const drift = Math.max(0, age - launchDuration);
  // Very gentle descent so learners have plenty of time to read and choose
  const speedBonus = Math.min(0.45, (level / 98) * 0.45);
  const descent = (arcade ? 0.95 : 0.55) + speedBonus;
  enemy.x = 50 + (destinationX - 50) * progress;
  enemy.y = 12 + (destinationY - 12) * progress + drift * descent;
  if (!reducedMotion?.matches) {
    const route = enemyRoutes[enemy.slot];
    const sway = Math.sin(drift * 2 * Math.PI / route.period + route.phase);
    const swayWidth = Math.min(10, route.width + Math.sqrt(level) * 0.3);
    enemy.x += sway * swayWidth * Math.min(1, drift / .5);
  }
  enemy.node.disabled = flight < 1;
  enemy.node.style.left = enemy.x + '%';
  enemy.node.style.top = enemy.y + '%';
  enemy.node.style.setProperty('--launch-scale', String(.45 + .55 * progress));
}
function frame(now) {
  const dt = Math.min(.05, (now-lastFrame)/1000 || 0);
  lastFrame = now;
  if (phase === 'play' && !document.hidden) {
    elapsed += dt * (!arcade && answer ? .3 : 1);
    populate();
    for (const enemy of wave) {
      placeEnemy(enemy);
      if (!enemy.node.disabled && enemy.y >= defenseLine) {
        damage(true);
        requestAnimationFrame(frame);
        return;
      }
    }
    if (!selected) choose(wave.find(enemy => !enemy.node.disabled));
    const distance = (selected?.x ?? 50) - shipX;
    shipX += distance * Math.min(1, dt * 8);
    const tilt = Math.max(-22, Math.min(22, distance * 1.3));
    bank += (tilt - bank) * Math.min(1, dt * 10);
    $('ship').style.left = shipX + '%';
    $('ship').style.setProperty('--bank', bank + 'deg');
    if (arcade && elapsed >= nextBullet && phase === 'play') {
      const bulletInterval = Math.max(0.9, 3.1 - Math.min(10, Math.sqrt(level) * 1.5) * 0.22);
      nextBullet = elapsed + bulletInterval;
      const active = wave.filter(enemy => !enemy.node.disabled);
      const source = active[Math.floor(Math.random() * active.length)];
      if (source) addBullet(source.x, source.y);
    }
    for (const bullet of bullets) {
      const bulletSpeed = Math.min(65, 25 + Math.sqrt(level) * 4);
      bullet.y += dt * bulletSpeed;
      bullet.node.style.left = bullet.x+'%';
      bullet.node.style.top = bullet.y+'%';
      const hit = bullet.y > 82 && bullet.y < 94 && Math.abs(bullet.x-shipX) < 4;
      if (hit) { damage(); break; }
      if (bullet.y > 100) bullet.node.remove();
    }
    bullets = bullets.filter(bullet => bullet.y <= 100);
  }
  requestAnimationFrame(frame);
}
function resumePlay() {
  phase = 'play';
  music();
  $('overlay').hidden = true;
  board();
  update();
}

function setupEventListeners() {
  modes.forEach(button => button.onclick = () => ready(button.dataset.mode));
  for (const button of languageButtons) {
    button.onclick = () => {
      language = button.dataset.language;
      saved.language = language;
      save();
      renderLanguage();
    };
  }
  $('fire').onclick = fire;
  $('erase').onclick = () => { answer = answer.slice(0,-1); update(); };
  $('extra').onclick = () => { shift = !shift; board(); };
  $('light-mode').onclick = () => { lightMode = !lightMode; saved.lightMode = lightMode; save(); board(); };
  $('hint').onclick = () => {
    if (phase !== 'play' || !selected) return;
    const enemy = selected;
    mistakes.set(enemy.prompt, enemy.reading);
    setMessage(() => enemy.prompt + ' → ' + enemy.reading + ' · ' + t('hint'));
    remove(enemy);
    queue.push({prompt:enemy.prompt, reading:enemy.reading});
    populate();
    update();
  };
  $('previous').onclick = () => move(-1);
  $('next').onclick = () => move(1);
  $('continue-game').onclick = continueGame;
  $('save-exit').onclick = saveAndExit;
  $('pause').onclick = () => overlay('paused', () => t('paused'), () => '', resumePlay, 'resume');

  $('sound').onclick = () => {
    $('audio').hidden = !$('audio').hidden;
    $('sound').setAttribute('aria-expanded', String(!$('audio').hidden));
  };
  $('mute').onclick = () => {
    enableAudio();
    saved.mute = !saved.mute;
    $('mute').setAttribute('aria-pressed', String(saved.mute));
    music();
    save();
  };
  musicTrack.onchange = () => {
    selectMusic(musicTrack.value);
    saved.musicTrack = musicTrack.value;
    save();
  };
  for (const [id,key] of [['musicVolume','music'],['effectVolume','effect']]) {
    $(id).oninput = () => { saved[key] = Number($(id).value); if (key === 'music') music(); save(); };
  }
  const motionButton = $('background-motion');
  function applyBackgroundMotion() {
    const enabled = saved.backgroundMotion ?? !reducedMotion?.matches;
    motionButton.setAttribute('aria-pressed', String(enabled));
    $('arena').classList.toggle('background-static', !enabled);
  }
  motionButton.onclick = () => {
    saved.backgroundMotion = motionButton.getAttribute('aria-pressed') !== 'true';
    applyBackgroundMotion();
    save();
  };
  reducedMotion?.addEventListener?.('change', applyBackgroundMotion);
  applyBackgroundMotion();

  document.addEventListener('visibilitychange', music);
  document.addEventListener('keydown', event => {
    if (phase !== 'play' || event.altKey || event.metaKey || event.ctrlKey ||
        ['INPUT','SELECT','TEXTAREA'].includes(event.target.tagName) || event.target.isContentEditable ||
        event.target.closest('.language-flags')) return;
    if (/^[123]$/.test(event.key)) {
      event.preventDefault();
      choose(wave.find(enemy => enemy.slot === Number(event.key) - 1));
      return;
    }
    if ((event.code === 'Space' || event.key === ' ') && !event.target.closest('#audio, #sound, #save-exit')) {
      event.preventDefault();
      if (!event.repeat) fire();
      return;
    }
    const id = {Backspace:'erase',ArrowLeft:'previous',ArrowRight:'next',Escape:'pause'}[event.key];
    if (id) { event.preventDefault(); $(id).click(); }
  });
}

async function init() {
  const params = new URLSearchParams(window.location.search);
  const ticketParam = params.get('ticket');
  const langParam = params.get('lang');

  let session = null;
  if (ticketParam) {
    session = await verifyTicket(ticketParam, SHARED_SECRET);
    if (session) {
      session.ticket = ticketParam;
      try {
        sessionStorage.setItem('kana-shooter-jls-session', JSON.stringify(session));
        localStorage.setItem('kana-shooter-sso-ticket', ticketParam);
      } catch {}
      params.delete('ticket');
      const newQuery = params.toString();
      const newUrl = window.location.pathname + (newQuery ? '?' + newQuery : '') + window.location.hash;
      window.history.replaceState({}, document.title, newUrl);
    }
  }

  if (!session) {
    try {
      const stored = sessionStorage.getItem('kana-shooter-jls-session');
      if (stored) {
        session = JSON.parse(stored);
      }
    } catch {}
  }

  if (session && !session.ticket) {
    try {
      const savedTicket = localStorage.getItem('kana-shooter-sso-ticket');
      if (savedTicket) session.ticket = savedTicket;
    } catch {}
  }

  if (!session || !session.uid) {
    const gate = $('jls-auth-gate');
    if (gate) gate.hidden = false;
    if (langParam && languages.includes(langParam)) {
      language = langParam;
    } else {
      const browserLang = (navigator.language || 'en').slice(0, 2);
      if (languages.includes(browserLang)) language = browserLang;
    }
    renderLanguage();
    return;
  }

  currentSession = session;
  storageKey = 'kana-shooter-v1:' + session.uid;
  saved = load();
  if (saved.lightMode !== undefined) lightMode = Boolean(saved.lightMode);
  updateLeaderboard(false);

  // Background sync any saved best scores to JLS server
  if (session?.ticket) {
    ['hira', 'kata', 'kanji'].forEach(m => {
      const best = saved[m]?.best;
      if (best && best > 0) {
        submitScore(m, best, saved[m]?.level || 1).catch(() => {});
      }
    });
  }

  if (langParam && languages.includes(langParam)) {
    language = langParam;
  } else if (session.locale && languages.includes(session.locale)) {
    language = session.locale;
  } else if (saved.language && languages.includes(saved.language)) {
    language = saved.language;
  } else {
    language = 'en';
  }
  saved.language = language;
  save();

  const playerBadge = $('player-badge');
  if (playerBadge) {
    playerBadge.hidden = false;
    const nameEl = $('player-name');
    if (nameEl) nameEl.textContent = session.name || session.uid;
  }

  $('musicVolume').value = saved.music ?? 25;
  $('effectVolume').value = saved.effect ?? 60;
  $('mute').setAttribute('aria-pressed', String(Boolean(saved.mute)));

  setupEventListeners();
  renderLanguage();
  selectMusic(saved.musicTrack);
  ready(mode);
  requestAnimationFrame(frame);
}

init();
