(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const source=window.QUIZ_LIBRARY||[];
  const keys=window.QUIZ_ANSWER_KEYS||{};
  const practiceKeys=window.QUIZ_PRACTICE_ANSWER_KEYS||{};
  let movies=structuredClone(source).map(q=>({ ...q,questions:q.questions.map(x=>({...x,accepted:[...((q.id==='practice'?practiceKeys:keys)[q.id]?.[x.id]||[])]})) }));
  // Unedited movie revisions must remain stable so updating the practice quiz
  // never invalidates Die Hard entries (or changes its questions/answers).
  const originals=new Map(movies.map(m=>[m.id,JSON.stringify(m)]));
  let active=0;
  const note=(s)=>$('editor-note').textContent=s;
  function current(){return movies[active];}
  function saveMetadata(){
    if(!current())return;
    const q=current();q.title=$('edit-title').value;q.movie=$('edit-movie').value;q.tagline=$('edit-tagline').value;
    const opt=$('editor-movie').options[active];if(opt)opt.textContent=q.title||'Untitled movie';
  }
  function refresh(){
    const sel=$('editor-movie');sel.replaceChildren();movies.forEach((q,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=q.title||'Untitled movie';sel.add(o);});
    if(!movies.length){active=-1;$('editor-questions').replaceChildren();['edit-title','edit-movie','edit-tagline'].forEach(id=>{$(id).value='';$(id).disabled=true;});$('editor-count').textContent='0 questions';return;}
    active=Math.min(Math.max(0,active),movies.length-1);sel.value=String(active);
    ['edit-title','edit-movie','edit-tagline'].forEach(id=>$(id).disabled=false);
    $('edit-title').value=current().title;$('edit-movie').value=current().movie;$('edit-tagline').value=current().tagline||'';
    renderQuestions();
  }
  function mini(text,action,title,disabled=false){const b=document.createElement('button');b.type='button';b.className='mini-btn';b.textContent=text;b.title=title;b.disabled=disabled;b.addEventListener('click',action);return b;}
  function renderQuestions(){
    const box=$('editor-questions');box.replaceChildren();
    const q=current();if(!q)return;
    $('editor-count').textContent=`${q.questions.length} questions`;
    q.questions.forEach((item,i)=>{
      const row=document.createElement('div');row.className='editor-row';
      const top=document.createElement('div');top.className='editor-row-head';
      const count=document.createElement('strong');count.textContent=`QUESTION ${String(i+1).padStart(2,'0')}`;
      const ctr=document.createElement('div');ctr.className='editor-controls';
      ctr.append(mini('↑',()=>move(i,-1),'Move up',i===0),mini('↓',()=>move(i,1),'Move down',i===q.questions.length-1),mini('✕',()=>remove(i),'Remove question'));
      top.append(count,ctr);
      const textField=document.createElement('label');textField.className='field';textField.textContent='Question (fill in the blank)';
      const question=document.createElement('textarea');question.className='editor-area';question.rows=2;question.maxLength=1200;question.value=item.text;question.addEventListener('input',()=>item.text=question.value);textField.append(question);
      const acceptedField=document.createElement('label');acceptedField.className='field';acceptedField.textContent='Accepted answer(s) · separate alternatives with |';
      const accepted=document.createElement('input');accepted.className='editor-input';accepted.maxLength=1200;accepted.value=item.accepted.join(' | ');
      accepted.addEventListener('input',()=>item.accepted=accepted.value.split('|').map(s=>s.trim()).filter(Boolean));acceptedField.append(accepted);
      row.append(top,textField,acceptedField);box.append(row);
    });
  }
  function move(i,delta){const a=current().questions,j=i+delta;[a[i],a[j]]=[a[j],a[i]];renderQuestions();}
  function remove(i){if(confirm('Remove this question?')){current().questions.splice(i,1);renderQuestions();}}
  const slug=(s)=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
  function addMovie(){
    const title=prompt('Name of the next movie:');if(!title?.trim())return;
    const base=slug(title)||'movie';let id=base,n=2;while(movies.some(m=>m.id===id))id=`${base}-${n++}`;
    movies.push({id,revision:'draft',title:title.trim(),movie:'',tagline:'Watch closely. No peeking.',questions:[]});active=movies.length-1;refresh();note('New movie added to the editor only. Add questions, then export both files to publish.');
  }
  // A small ZIP writer for two uncompressed UTF-8 files; no service or library needed.
  function zipFiles(files){
    const enc=new TextEncoder();const parts=[],central=[];let offset=0;
    const u16=(n)=>[n&255,(n>>>8)&255],u32=(n)=>[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255];
    function crc(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
    for(const [name,text] of files){
      const fname=enc.encode(name),content=enc.encode(text),checksum=crc(content),size=content.length;
      const local=new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0),...u32(checksum),...u32(size),...u32(size),...u16(fname.length),...u16(0),...fname]);
      const head=new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0),...u32(checksum),...u32(size),...u32(size),...u16(fname.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(offset),...fname]);
      central.push(head);parts.push(local,content);offset+=local.length+content.length;
    }
    const centralSize=central.reduce((a,b)=>a+b.length,0),end=new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(centralSize),...u32(offset),...u16(0)]);
    return new Blob([...parts,...central,end],{type:'application/zip'});
  }
  function download(filename,blob){const href=URL.createObjectURL(blob);const a=document.createElement('a');a.href=href;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),2000);}
  function exportFiles(){
    saveMetadata();if(!movies.length)return note('Add a movie before exporting.');
    for(const movie of movies){
      if(!movie.title.trim()||!movie.movie.trim()||!movie.questions.length)return note(`“${movie.title||'Untitled'}” needs a title, subtitle/year, and at least one question.`);
      if(movie.questions.some(q=>!q.text.trim()||!q.text.includes('_')||!q.accepted.length))return note(`“${movie.title}” needs a blank and accepted answer for every question.`);
      if(movie.questions.some(q=>q.accepted.some(a=>!a.trim())))return note('Answer variants cannot be empty.');
    }
    const newLibrary=movies.map(m=>({id:m.id,revision:originals.get(m.id)===JSON.stringify(m)?m.revision:`${m.id}-${Date.now().toString(36)}`,title:m.title,movie:m.movie,tagline:m.tagline,questions:m.questions.map((q,i)=>({id:String(i+1),text:q.text}))}));
    const newKeys={},newPracticeKeys={};movies.forEach(m=>{const target=m.id==='practice'?newPracticeKeys:newKeys;target[m.id]={};m.questions.forEach((q,i)=>target[m.id][String(i+1)]=q.accepted);});
    const header='/* Movie Night quiz data. Generated in editor.html. Keep both files together. */\n';
    const script=(obj)=>JSON.stringify(obj,null,2).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
    const files=[['questions.js',`${header}window.QUIZ_LIBRARY = ${script(newLibrary)};\n`],['answer-key.js',`/* SPOILERS. Loaded by the player only when results are revealed. */\nwindow.QUIZ_ANSWER_KEYS = ${script(newKeys)};\n`],['practice-answer-key.js',`/* PRACTICE ANSWERS ONLY. Loaded on practice Reveal. */\nwindow.QUIZ_PRACTICE_ANSWER_KEYS = ${script(newPracticeKeys)};\n`]];
    download('movie-night-quiz-update.zip',zipFiles(files));
    note('Quiz update ZIP downloaded. Unzip and replace all three quiz files on your website. Unchanged movie rounds keep their existing revisions.');
  }
  $('editor-movie').addEventListener('change',()=>{saveMetadata();active=Number($('editor-movie').value);refresh();});
  ['edit-title','edit-movie','edit-tagline'].forEach(id=>$(id).addEventListener('input',saveMetadata));
  $('add-movie').addEventListener('click',addMovie);
  $('remove-movie').addEventListener('click',()=>{if(!current())return;if(confirm(`Remove ${current().title} from the exported library?`)){movies.splice(active,1);refresh();}});
  $('add-question').addEventListener('click',()=>{if(!current())return note('Add a movie first.');const q=current();q.questions.push({id:String(q.questions.length+1),text:'Your question __________.',accepted:[]});renderQuestions();$('editor-questions').lastElementChild?.scrollIntoView({behavior:'smooth',block:'center'});});
  $('export-btn').addEventListener('click',exportFiles);
  refresh();
})();
