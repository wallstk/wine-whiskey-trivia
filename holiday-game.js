(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const movieId = new URLSearchParams(location.search).get('movie');
  const movie = window.WW_MOVIES?.[movieId];
  const field = $('playerName');
  let player = '', current = null, partner = null, results = null;
  const storagePrefix = `wwtc2:${movieId}:`;
  const warn = message => { $('toast').textContent = message; setTimeout(() => { if ($('toast').textContent === message) $('toast').textContent = ''; }, 6500); };
  if (!movie || !Array.isArray(movie.questions) || movie.questions.length !== 20) {
    $('movieTitle').textContent = 'Choose a movie 🎬';
    $('movieSubtitle').textContent = 'Use a movie link from the trivia homepage.';
    $('startPanel').hidden = true;
    return;
  }
  document.title = `${movie.icon} ${movie.title} | Steve & Bec's Trivia`;
  $('movieTitle').textContent = movie.title;
  $('movieIcon').textContent = movie.icon;
  $('movieSubtitle').textContent = movie.subtitle;
  try { field.value = localStorage.getItem('wwtc2:lastPlayer') || ''; } catch {}

  const storageKey = name => storagePrefix + name.toLocaleLowerCase('en');
  function readSaved(name) {
    try { return JSON.parse(localStorage.getItem(storageKey(name)) || 'null'); } catch { return null; }
  }
  function persist() { try { localStorage.setItem(storageKey(player), JSON.stringify({ current, partner, results })); } catch { warn('Your browser storage is unavailable. Keep this tab open until you lock and share.'); } }
  function makeText(tag, text, className='') { const el = document.createElement(tag); el.textContent = text; if (className) el.className = className; return el; }
  function makeEntry() { return { version: 2, movie: movieId, player, id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`, answers: Array.from({ length: 20 }, () => ''), lockedAt: null }; }
  function validEntry(o) {
    return o && o.version === 2 && o.movie === movieId && typeof o.player === 'string' && o.player.trim().length > 0 && o.player.length <= 36 &&
       typeof o.id === 'string' && o.id.length < 150 && typeof o.lockedAt === 'string' && Number.isFinite(Date.parse(o.lockedAt)) &&
       Array.isArray(o.answers) && o.answers.length === 20 && o.answers.every(v => typeof v === 'string' && v.length <= 300);
  }
  function fillQuestions() {
    const form = $('quizForm'); form.replaceChildren();
    movie.questions.forEach((q, i) => {
      const wrap = makeText('div', '', 'question');
      const label = makeText('label', `${i+1}. ${q}`); label.htmlFor = `q${i}`;
      const input = document.createElement('input'); input.type='text'; input.id=`q${i}`; input.maxLength=300; input.autocomplete='off';
      input.placeholder='Your short answer…'; input.value=current.answers[i] || ''; input.disabled=Boolean(current.lockedAt);
      input.addEventListener('input', () => { if (current.lockedAt) return; current.answers[i]=input.value; persist(); });
      wrap.append(label,input); form.append(wrap);
    });
  }
  function show() {
    $('startPanel').hidden = true; $('gamePanel').hidden=false;
    $('playerLabel').textContent = `${movie.icon} Playing as ${player}`;
    $('statusLabel').textContent = current.lockedAt ? `🔒 Locked: ${new Date(current.lockedAt).toLocaleString()}` : '✍️ Answers save as you type on this iPhone.';
    fillQuestions(); $('lockBtn').hidden=Boolean(current.lockedAt); $('lockedPanel').hidden=!current.lockedAt;
    if (current.lockedAt) {
      $('shareText').value = encode(current);
      $('partnerStatus').textContent = partner ? `✅ ${partner.player}'s answers imported and locked.` : 'Waiting for the other player’s locked code.';
      $('revealBtn').disabled = !partner;
    }
    $('resultsPanel').hidden = !results;
    $('revealBtn').hidden = Boolean(results);
    if (results) {
      loadKey().then(drawResults).catch(() => { results=null; persist(); $('revealBtn').hidden=false; $('resultsPanel').hidden=true; warn('Could not reload the revealed results. Please reveal again.'); });
    }
  }
  $('startBtn').addEventListener('click', () => {
    player=field.value.trim().replace(/\s+/g,' ');
    if (!player) { warn('Enter your player name first. 🥂'); field.focus(); return; }
    try { localStorage.setItem('wwtc2:lastPlayer', player); } catch {}
    const saved=readSaved(player);
    current = saved?.current?.movie === movieId && saved.current.player === player && Array.isArray(saved.current.answers) && saved.current.answers.length === 20 ? saved.current : makeEntry();
    partner = saved?.partner && validEntry(saved.partner) ? saved.partner : null;
    results = saved?.results || null;
    show();
  });
  $('lockBtn').addEventListener('click', () => {
    if (current.lockedAt) return;
    const missing=current.answers.reduce((xs, a, i) => { if(!a.trim())xs.push(i+1); return xs; },[]);
    if (missing.length && !confirm(`${missing.length} question(s) are blank (${missing.join(', ')}). Lock anyway? Blanks score zero.`)) return;
    if (!confirm('🔒 Lock all 20 answers? You cannot edit them after this.')) return;
    current.lockedAt = new Date().toISOString(); persist(); show(); warn('🔒 Answers locked. Share the entry code with the other player!');
  });
  function encode(o) {
    const bytes=new TextEncoder().encode(JSON.stringify(o)); let raw=''; bytes.forEach(x=>raw+=String.fromCharCode(x));
    return 'WWTC2.'+btoa(raw).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function decode(raw) {
    const text=raw.trim().replace(/\s+/g,'');
    if (!text.startsWith('WWTC2.') || text.length > 20000) throw Error('That is not a valid locked-entry code.');
    const base64=text.slice(6).replace(/-/g,'+').replace(/_/g,'/');
    const bin=atob(base64);const bytes=Uint8Array.from(bin, c=>c.charCodeAt(0));
    const obj=JSON.parse(new TextDecoder('utf-8', { fatal:true }).decode(bytes));
    if (!validEntry(obj)) throw Error('Entry is invalid, unfinished, or belongs to a different movie.');
    return obj;
  }
  $('copyBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('shareText').value); warn('📋 Locked entry copied! Paste it into iMessage.'); }
    catch { $('shareText').focus();$('shareText').select(); warn('Select and copy the locked entry code above, then send it in iMessage.'); }
  });
  $('shareBtn').addEventListener('click', async () => {
    const data={title:`🔒 ${movie.title} — ${player}`, text:`🔒 ${player}’s locked ${movie.title} trivia answers:\n${encode(current)}`};
    if (navigator.share) { try { await navigator.share(data); return; } catch(e) { if(e.name==='AbortError') return; } }
    try { await navigator.clipboard.writeText(data.text); warn('📲 Copied! Paste into an iMessage to the other player.'); }
    catch { $('shareText').focus();$('shareText').select(); warn('Copy the code shown and send it via iMessage.'); }
  });
  $('importBtn').addEventListener('click', () => {
    if (!current?.lockedAt) return;
    try {
      const input=$('partnerText').value;
      const hit=input.match(/WWTC2\.[A-Za-z0-9_-]+/);
      if (!hit) throw Error('Paste a WWTC2 locked entry code first.');
      const other=decode(hit[0]);
      if (other.id === current.id || other.player.trim().toLowerCase()===player.trim().toLowerCase()) throw Error('Import the other player’s entry, not your own.');
      if (partner && partner.id !== other.id && !confirm(`Replace ${partner.player}'s already-imported entry?`)) return;
      partner=other; results=null; persist(); $('partnerText').value=''; show(); warn(`✅ Imported ${other.player}'s 20 locked answers!`);
    } catch(e) { warn(`⚠️ ${e.message}`); }
  });
  function normalize(s) { return String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,'and').replace(/[^a-z0-9]/g,''); }
  function editDistance(a,b) {
    if (Math.abs(a.length-b.length)>2) return 99;
    let row=Array.from({length:b.length+1}, (_,i)=>i);
    for(let i=1;i<=a.length;i++) {let next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next;}
    return row[b.length];
  }
  function correct(answer, acceptable) {
    const a=normalize(answer.trim()); if (!a) return false;
    return acceptable.some(v => {const b=normalize(v);if(!b)return false;return a===b || (a.length>=5 && b.length>=5 && editDistance(a,b)<=((Math.max(a.length,b.length)>9)?2:1));});
  }
  function loadKey() {
    return new Promise((resolve,reject) => {
      if (window.WW_KEYS?.[movieId]) { resolve(window.WW_KEYS[movieId]);return; }
      const script=document.createElement('script');script.src=(['white-christmas','batman-returns','mickeys-christmas-carol'].includes(movieId) ? 'holiday-extra-answer-key.js' : 'holiday-answer-key.js');script.onload=()=>{
        const key=window.WW_KEYS?.[movieId]; if(key && key.length===20 && key.every(a=>Array.isArray(a) && a.length))resolve(key);
        else reject(Error('Answer key is missing or invalid.'));
      };script.onerror=()=>reject(Error('Answer key file could not load.'));
      document.head.append(script);
    });
  }
  function scores(keys, overrides) {
    return [current, partner].map((entry, pi) => ({entry, marks:entry.answers.map((answer,i)=>overrides?.[pi]?.[i] ?? correct(answer,keys[i]))}));
  }
  function drawResults() {
    if (!results || !window.WW_KEYS?.[movieId] || !partner) { $('resultsPanel').hidden=true;return; }
    const keys=window.WW_KEYS[movieId];
    const overrides=results.overrides || [Array(20).fill(null), Array(20).fill(null)];
    const scored=scores(keys, overrides);
    $('resultsPanel').hidden=false;
    const counts=scored.map(x=>x.marks.filter(Boolean).length);
    const winner=counts[0]===counts[1] ? '🤝 It’s a tie! Cheers to both players! 🥂' : `🏆 ${scored[counts[0]>counts[1]?0:1].entry.player} wins! 🎉`;
    const summary=$('resultsSummary');summary.replaceChildren();
    summary.append(makeText('p', `${scored[0].entry.player}: ${counts[0]}/20 · ${scored[1].entry.player}: ${counts[1]}/20`, 'score'), makeText('p', winner, 'winner'));
    const list=$('resultDetails');list.replaceChildren();
    movie.questions.forEach((q,i)=>{
      const wrap=makeText('div','', 'result-question');wrap.append(makeText('h3', `${i+1}. ${q}`),makeText('p',`✅ Answer key: ${keys[i][0]}`,'key'));
      scored.forEach(({entry, marks},pi)=>{
        const line=makeText('p', `${marks[i]?'✅':'❌'} ${entry.player}: ${entry.answers[i]||'(blank)'}`,'answer-line');
        const button=makeText('button', marks[i]?'Remove point':'Award point','grade');button.type='button';
        button.addEventListener('click',()=>{
          const scoreResult=results.overrides || [Array(20).fill(null), Array(20).fill(null)];
          scoreResult[pi][i]=!marks[i];results.overrides=scoreResult;persist();drawResults();
        });
        line.append(' ',button);wrap.append(line);
      });list.append(wrap);
    });
  }
  $('revealBtn').addEventListener('click', async () => {
    if (!current?.lockedAt || !partner || !validEntry(partner)) {warn('Both locked entries are needed to reveal.');return;}
    if (!confirm(`🏆 Reveal answers and calculate scores for ${player} and ${partner.player}? No more spoilers are hidden after this.`)) return;
    $('revealBtn').disabled=true;
    try { await loadKey(); results={ revealedAt:new Date().toISOString(), overrides:[Array(20).fill(null),Array(20).fill(null)] };persist();drawResults(); $('resultsPanel').scrollIntoView({behavior:'smooth'}); }
    catch(e) {warn(`⚠️ ${e.message}`);$('revealBtn').disabled=false;}
  });
  $('resetBtn').addEventListener('click',()=>{
    if (!confirm('Reset this movie for this player? All saved answers and scores for this movie will be lost.'))return;
    try {localStorage.removeItem(storageKey(player));} catch {} location.reload();
  });
})();
