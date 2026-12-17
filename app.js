(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const library = window.QUIZ_LIBRARY || [];
  const entryPrefix = 'movie-night:entry:';
  const partnerPrefix = 'movie-night:partner:';
  const notice = (msg) => { $('notice').textContent = msg; $('notice').hidden = !msg; };
  const clean = (s) => String(s ?? '').trim();
  const normalize = (s) => clean(s).normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^a-z0-9]/g,'');
  const identity = (quiz) => `${quiz.id}:${quiz.revision}`;
  const safeParse = (text) => { try { return JSON.parse(text); } catch { return null; } };
  const getStored = (key) => { try { return safeParse(localStorage.getItem(key)); } catch { return null; } };
  const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { notice('Browser storage is unavailable. Keep this page open and copy your entry link after locking.'); return false; } };
  const encode = (value) => { const bytes = new TextEncoder().encode(JSON.stringify(value)); let binary=''; bytes.forEach((b)=>binary+=String.fromCharCode(b)); return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
  const decode = (value) => { const base64=value.replace(/-/g,'+').replace(/_/g,'/'); const binary=atob(base64); const data=Uint8Array.from(binary, c=>c.charCodeAt(0)); return JSON.parse(new TextDecoder().decode(data)); };
  const validEntry = (entry, quiz) => !!(entry && typeof entry==='object' && entry.v===1 && entry.id===quiz.id && entry.revision===quiz.revision && typeof entry.name==='string' && clean(entry.name).length>0 && entry.name.length<=32 && Array.isArray(entry.answers) && entry.answers.length===quiz.questions.length && entry.answers.every(a=>typeof a==='string' && clean(a).length>0 && a.length<=180));
  let quiz = library[0], current = null, partner = null, pending = null, scoresShown = false;
  let memory = {};
  function getCurrent() { return memory[entryPrefix+identity(quiz)] || getStored(entryPrefix+identity(quiz)); }
  function saveCurrent(entry) { memory[entryPrefix+identity(quiz)]=entry; store(entryPrefix+identity(quiz),entry); }
  function savePartner(entry) { partner=entry; memory[partnerPrefix+identity(quiz)]=entry; store(partnerPrefix+identity(quiz),entry); }
  function show(section) { $('setup').hidden=section!=='setup'; $('play').hidden=section!=='play'; }
  function movieDetail() { const q=library.find(q=>q.id===$('movie-select').value); $('movie-detail').textContent=q ? `${q.movie} · ${q.questions.length} chronological short-answer questions` : ''; }
  function start() {
    quiz=library.find(q=>q.id===$('movie-select').value);
    if (!quiz) return notice('Choose a movie first.');
    const stored=getCurrent();
    const typed=clean($('player-name').value);
    const name=stored?.name||typed;
    if (!name) return notice('Enter your first name to begin.');
    if (name.length>32) return notice('Keep your name to 32 characters or fewer.');
    current=stored && stored.id===quiz.id && stored.revision===quiz.revision ? stored : {v:1,id:quiz.id,revision:quiz.revision,name,answers:Array(quiz.questions.length).fill(''),locked:false};
    current.answers=Array.isArray(current.answers) && current.answers.length===quiz.questions.length ? current.answers : Array(quiz.questions.length).fill('');
    if (!current.locked) saveCurrent(current);
    partner=memory[partnerPrefix+identity(quiz)] || getStored(partnerPrefix+identity(quiz));
    if (!validEntry(partner,quiz) || !partner.locked) partner=null;
    if (pending && validEntry(pending,quiz) && pending.locked && clean(pending.name).toLowerCase()!==clean(current.name).toLowerCase()) {savePartner(pending);pending=null;notice('Your partner’s locked entry has been imported.');}
    renderQuestions(); updateProgress(); updateState();
    $('playing-as').textContent=`${quiz.movie} · Playing as ${current.name}`;
    show('play');
    $('play').scrollIntoView({block:'start',behavior:'smooth'});
  }
  function renderQuestions() {
    $('question-form').replaceChildren();
    quiz.questions.forEach((q,i)=>{
      const card=document.createElement('div');card.className='question-card';
      const top=document.createElement('div');top.className='question-top';
      const num=document.createElement('span');num.className='qnum';num.textContent=`QUESTION ${String(i+1).padStart(2,'0')}`;
      const done=document.createElement('span');done.className='qdone';done.id=`done-${i}`;
      const label=document.createElement('label');label.htmlFor=`answer-${i}`;label.textContent=q.text;
      const answer=document.createElement('input');answer.className='answer-input';answer.type='text';answer.id=`answer-${i}`;answer.name=`answer-${i}`;answer.placeholder='Type a short answer…';answer.maxLength=180;answer.autocomplete='off';answer.value=current.answers[i]||'';answer.disabled=!!current.locked;
      answer.addEventListener('input',()=>{if(current.locked)return;current.answers[i]=answer.value;saveCurrent(current);updateProgress();});
      top.append(num,done);card.append(top,label,answer);$('question-form').append(card);
    });
  }
  function updateProgress() {
    const count=current.answers.filter(a=>clean(a)).length;
    $('progress-label').textContent=`${count} / ${quiz.questions.length} answered`;
    $('progress-track').setAttribute('aria-valuemax',String(quiz.questions.length));
    $('progress-track').setAttribute('aria-valuenow',String(count));
    $('progress-bar').style.width=`${count/quiz.questions.length*100}%`;
    $('lock-btn').disabled=!!current.locked||count!==quiz.questions.length;
    $('lock-help').textContent=count===quiz.questions.length?'Everything filled in. Ready when you are.':`Fill ${quiz.questions.length-count} more ${quiz.questions.length-count===1?'answer':'answers'} to lock your entry.`;
    quiz.questions.forEach((q,i)=>{ const mark=$(`done-${i}`);mark.textContent=clean(current.answers[i])?'✓ ANSWERED':'NOT YET';mark.classList.toggle('filled',!!clean(current.answers[i])); });
  }
  function updateState() {
    $('lock-panel').hidden=!!current.locked;
    $('locked-panel').hidden=!current.locked;
    $('results-panel').hidden=!scoresShown;
    $('locked-panel').querySelectorAll('button').forEach(()=>{});
    const valid=!!current.locked && !!partner && !!partner.locked && validEntry(partner,quiz) && clean(current.name).toLowerCase()!==clean(partner.name).toLowerCase();
    $('reveal-btn').disabled=!valid;
    $('reveal-btn').hidden=scoresShown;
    const box=$('partner-status');box.classList.toggle('ready',valid);
    box.querySelector('strong').textContent=valid?`${partner.name} is locked in, too!`:'Waiting for the other player';
    box.querySelector('p').textContent=valid?'Both entries are ready. Tap Reveal when you both want to see the results.':'They should finish, lock in, and send you their entry.';
  }
  function lock() {
    if (current.locked || current.answers.some(a=>!clean(a))) return;
    if (!window.confirm('Lock in all your answers? You cannot change them after this.')) return;
    current.answers=current.answers.map(a=>clean(a));current.locked=true;current.lockedAt=new Date().toISOString();saveCurrent(current);
    renderQuestions();updateProgress();updateState();$('locked-panel').scrollIntoView({behavior:'smooth',block:'start'});
    notice('Your answers are locked on this phone.');
  }
  function publicEntry(){return {v:1,id:quiz.id,revision:quiz.revision,name:current.name,answers:current.answers,locked:true};}
  function link(){const url=new URL('index.html',location.href);url.hash='entry='+encode(publicEntry());return url.href;}
  async function copyText(text){
    if(navigator.clipboard && window.isSecureContext){try{await navigator.clipboard.writeText(text);return true;}catch{}}
    const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.focus();ta.select();let ok=false;try{ok=document.execCommand('copy');}catch{}ta.remove();return ok;
  }
  async function share() {
    if (!current?.locked)return;
    const url=link();
    if (navigator.share) {try{await navigator.share({title:'My locked Movie Night entry',text:`${current.name} locked their ${quiz.title} answers. Open to combine our entries.`,url});return;}catch(e){if(e.name==='AbortError')return;}}
    const copied=await copyText(url);notice(copied?'Entry link copied! Send it in Messages.':'Copy failed. Open “Copy link” to copy your entry.');
  }
  function parseEntry(raw){
    let token=clean(raw);
    const m=token.match(/[?#&]entry=([^&#\s]+)/);
    if(m)token=m[1];else if(token.startsWith('entry='))token=token.slice(6);
    try{return decode(decodeURIComponent(token));}catch{return null;}
  }
  function importEntry(entry, fromLink=false){
    if (!entry || !entry.id || !entry.revision) return notice('That entry link or code could not be read.');
    const match=library.find(q=>q.id===entry.id && q.revision===entry.revision);
    if (!match||!validEntry(entry,match))return notice('This entry is invalid, or uses a different version of the quiz.');
    if (!current || identity(quiz)!==identity(match)){
      pending={...entry,locked:true};
      $('movie-select').value=match.id;quiz=match;store('movie-night:selected-quiz',match.id);const own=getCurrent();$('player-name').value=own?.name||'';movieDetail();
      if (current && identity(quiz)!==identity(match)) { show('setup');notice(`Entry for ${match.title} received. Start that movie to import it.`); }
      else notice(`Entry from ${entry.name} received. Start this movie on your phone and lock your own answers to compare.`);
      return;
    }
    if (clean(entry.name).toLowerCase()===clean(current.name).toLowerCase())return notice('This entry uses the same player name as yours. Both players need different names.');
    if (partner && !scoresShown && partner.name!==entry.name && !window.confirm(`Replace ${partner.name}'s imported entry with ${entry.name}'s?`)) return;
    savePartner({...entry,locked:true});updateState();
    notice(`${entry.name}'s locked entry is ready. Results remain hidden until you tap Reveal.`);
  }
  function loadSharedFromHash(){
    const hash=location.hash;
    if(!hash.startsWith('#entry='))return;
    const incoming=parseEntry(hash.slice(1));
    try{history.replaceState({},'',location.pathname+location.search);}catch{}
    if(incoming)importEntry(incoming,true);else notice('This shared entry link is damaged. Ask your partner to resend it.');
  }
  function injectKey(){
    const practice=quiz.id==='practice';
    const file=practice?'practice-answer-key.js':'answer-key.js';
    const existing=practice?window.QUIZ_PRACTICE_ANSWER_KEYS:window.QUIZ_ANSWER_KEYS;
    return new Promise((resolve,reject)=>{
      if(existing)return resolve();
      const script=document.createElement('script');script.src=file;script.onload=resolve;script.onerror=()=>reject(Error(`The scoring key could not be loaded. Check that ${file} was uploaded.`));document.head.appendChild(script);
    });
  }
  const esc=(s)=>{const d=document.createElement('div');d.textContent=String(s);return d.innerHTML;};
  function score(entry,key) {
    return quiz.questions.reduce((sum,q,i)=>sum+(Array.isArray(key[q.id])&&key[q.id].some(k=>normalize(k)===normalize(entry.answers[i]))?1:0),0);
  }
  async function reveal() {
    if(!current?.locked || !partner || !validEntry(partner,quiz) || scoresShown)return;
    if(!window.confirm('Both entries are locked. Reveal both scores and the answer key now?'))return;
    $('reveal-btn').disabled=true;
    try{
      await injectKey();const key=(quiz.id==='practice'?window.QUIZ_PRACTICE_ANSWER_KEYS:window.QUIZ_ANSWER_KEYS)?.[quiz.id];
      if(!key || quiz.questions.some(q=>!Array.isArray(key[q.id])||!key[q.id].length))throw Error('This quiz is missing an answer in its key.');
      const points=[score(current,key),score(partner,key)];
      $('score-grid').replaceChildren();
      [current,partner].forEach((entry,i)=>{
        const card=document.createElement('div');card.className='score-card';
        card.innerHTML=`<div class="who">${esc(entry.name)}</div><div class="score">${points[i]}<span style="font-size:18px;color:#7a8d83;letter-spacing:0"> / ${quiz.questions.length}</span></div><small>${points[i]===quiz.questions.length?'Perfect round!':'Correct answers'}</small>`;
        $('score-grid').append(card);
      });
      $('answer-review').replaceChildren();
      quiz.questions.forEach((q,i)=>{
        const row=document.createElement('div');row.className='review-row';
        const qText=document.createElement('p');qText.className='review-q';qText.textContent=`${i+1}. ${q.text}`;
        const accepted=document.createElement('div');accepted.className='correct-answer';accepted.textContent=`Answer: ${key[q.id][0]}`;
        const pair=document.createElement('div');pair.className='answer-pair';
        [current,partner].forEach(entry=>{
          const pill=document.createElement('div');const good=key[q.id].some(a=>normalize(a)===normalize(entry.answers[i]));
          pill.className=`answer-pill ${good?'good':'bad'}`;
          const who=document.createElement('strong');who.textContent=`${entry.name} · ${good?'✓ Correct':'○ Check'}`;
          const val=document.createElement('span');val.textContent=entry.answers[i];pill.append(who,val);pair.append(pill);
        });row.append(qText,accepted,pair);$('answer-review').append(row);
      });
      scoresShown=true;updateState();$('results-panel').scrollIntoView({behavior:'smooth',block:'start'});notice('');
    }catch(e){notice(e.message||'The answer key could not load. Please try again.');$('reveal-btn').disabled=false;}
  }
  function reset(){
    if(!window.confirm('Start a fresh round? This will delete both saved entries for this movie from this phone. Save any results you need first.'))return;
    try{localStorage.removeItem(entryPrefix+identity(quiz));localStorage.removeItem(partnerPrefix+identity(quiz));}catch{}
    delete memory[entryPrefix+identity(quiz)];delete memory[partnerPrefix+identity(quiz)];current=null;partner=null;scoresShown=false;pending=null;
    $('player-name').value='';show('setup');notice('Fresh round ready.');window.scrollTo({top:0,behavior:'smooth'});
  }
  if(!library.length){notice('No movies were found. Check questions.js.');return;}
  library.forEach(q=>{const o=document.createElement('option');o.value=q.id;o.textContent=`${q.title} (${q.questions.length})`;$('movie-select').append(o);});
  const lastMovie=getStored('movie-night:selected-quiz');
  if(typeof lastMovie==='string' && library.some(q=>q.id===lastMovie)){$('movie-select').value=lastMovie;quiz=library.find(q=>q.id===lastMovie);}
  $('movie-select').addEventListener('change',()=>{quiz=library.find(q=>q.id===$('movie-select').value)||library[0];store('movie-night:selected-quiz',quiz.id);const saved=getCurrent();$('player-name').value=saved?.name||'';movieDetail();});movieDetail();
  $('practice-select-btn').addEventListener('click',()=>{$('movie-select').value='practice';quiz=library.find(q=>q.id==='practice');store('movie-night:selected-quiz','practice');const saved=getCurrent();$('player-name').value=saved?.name||'';movieDetail();notice('🎁 Practice round selected — eight easy questions and zero movie spoilers.');$('player-name').focus();});
  $('start-btn').addEventListener('click',start);
  $('player-name').addEventListener('keydown',e=>{if(e.key==='Enter')start();});
  $('lock-btn').addEventListener('click',lock);
  $('share-btn').addEventListener('click',share);
  $('copy-btn').addEventListener('click',async()=>notice(await copyText(link())?'Entry link copied! Send it in Messages.':'Copy failed. Use Send my locked entry.'));
  $('import-btn').addEventListener('click',()=>importEntry(parseEntry($('partner-code').value)));
  $('reveal-btn').addEventListener('click',reveal);
  $('new-round-btn').addEventListener('click',reset);
  $('switch-btn').addEventListener('click',()=>{show('setup');notice('');window.scrollTo({top:0,behavior:'smooth'});});
  const saved=getCurrent();if(saved && saved.id===quiz.id && saved.revision===quiz.revision){$('player-name').value=saved.name;}
  loadSharedFromHash();
})();
