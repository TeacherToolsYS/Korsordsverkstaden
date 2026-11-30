'use strict';
function boot() {
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths = {
    arrow:'M5 12h14m-6-6 6 6-6 6', search:'m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
    cards:'M8 5h12v16H8zM4 17V2h12',chat:'M4 4h16v12H9l-5 4V4zm4 5h8m-8 3h5',check:'M9 11l3 3 8-9M20 12v8H4V4h12',
    grid:'M3 3h18v18H3zM9 3v18m6-18v18M3 9h18M3 15h18',math:'M5 7h6M8 4v6m7-3h5M5 16l5 5m0-5-5 5m10-4h5m-5 3h5',
    book:'M12 5C8 2 5 3 2 4v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-3-1-6-2-10 1zm0 0v15',
    language:'M3 5h12M9 3v2m-4 3c1 5 5 7 9 9M12 5c0 6-5 11-9 12m11 4 4-11 4 11m-7-3h6',
    bulb:'M9 18h6m-6 3h6M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7H9z',
    brain:'M12 4c-4-4-8 0-6 3-5 1-4 7-1 7-3 5 4 8 7 4 3 4 10 1 7-4 3 0 4-6-1-7 2-3-2-7-6-3zm0 0v14M6 7l3 2m9-2-3 2M5 14l4-2m10 2-4-2',
    scales:'M12 3v17m-5 1h10M4 6h16M6 6l-4 8h8L6 6zm12 0-4 8h8l-4-8z',
    compass:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM16 8l-3 5-5 3 3-5 5-3z',
    download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',print:'M7 8V3h10v5M7 17H3V8h18v9h-4M7 13h10v8H7z',plus:'M12 4v16M4 12h16'
  };
  const icon = name => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.cards}"/></svg>`;
  const main = $('main');
  let cleanup = () => {}, toastTimeout;
  function toast(text) { $('toast').textContent=text; clearTimeout(toastTimeout); toastTimeout=setTimeout(()=>$('toast').textContent='',4500); }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }
  function save(key,value) { try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch { return false; } }
  function shuffle(items) { const copy=items.slice(); for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];} return copy; }
  function hash(text) { let h=2166136261;for(const c of text){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(36); }
  function download(text,name,type) { const url=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000); }
  const filename = title => (title.replace(/[^a-zåäö0-9 _-]/gi,'').trim().slice(0,70)||'ovning');
  const button=(id,label,primary=false)=>`<button type="button" id="${id}" class="btn${primary?' primary':''}">${label}</button>`;
  function breadcrumbs(items=[]) { return `<div class="breadcrumbs"><a href="#">Alla verktyg</a>${items.map(x=>`<span aria-hidden="true">/</span>${x.href?`<a href="${x.href}">${esc(x.text)}</a>`:`<span>${esc(x.text)}</span>`}`).join('')}</div>`; }
  function card(name,description,href,ico,color='',label='Öppna verktyg') { return `<a class="tool-card" href="${href}" data-search="${esc((name+' '+description).toLocaleLowerCase('sv'))}"><span class="badge-icon ${color}">${icon(ico)}</span><h3>${esc(name)}</h3><p>${esc(description)}</p><span class="card-action">${label}${icon('arrow')}</span></a>`; }
  function genericCards(subject='') {return card('Korsordsverkstaden','Skapa korsord med text- och bildledtrådar. Skriv ut eller dela en elevfil.','../','grid')+Object.entries(TOOL_INFO).map(([id,t])=>card(t.name,t.description,`#${id}${subject?'/'+subject:''}`,t.icon,t.color)).join('');}
  function subjectCards() {return Object.entries(SUBJECTS).map(([id,s])=>`<a class="subject-card" href="#amne/${id}" data-search="${esc((s.name+' '+s.activity).toLocaleLowerCase('sv'))}"><span class="badge-icon ${s.color}">${icon(s.icon)}</span><div><h3>${esc(s.name)}</h3><p>${esc(s.activity)}</p></div>${icon('arrow')}</a>`).join('');}
  function home(onlySubjects=false) {
    main.innerHTML=`${onlySubjects?breadcrumbs([{text:'Ämneslådor'}]):`<section class="hero"><div><div class="eyebrow"><span class="dot"></span>Din verkstad för undervisning</div><h1>Små verktyg.<br><em>Stora möjligheter.</em></h1><p>Gör begrepp begripliga och ge samtalen en start. Skapa egna övningar, anpassa innehållet och ta med det in i klassrummet.</p><div class="hero-foot"><span>✦ För gymnasiets klassrum</span><span>✦ Fritt att utforska</span></div></div><div class="hero-art" aria-hidden="true"><div class="art-grid"><span class="art-tile filled">A</span><span class="art-tile">${icon('chat')}</span><span class="art-tile">?</span><span class="art-tile">${icon('cards')}</span><span class="art-tile orange">%</span><span class="art-tile">${icon('bulb')}</span><span class="art-tile">x</span><span class="art-tile filled">${icon('check')}</span><span class="art-tile">${icon('book')}</span></div><div class="art-note">En idé. Flera sätt att lära.</div></div></section>`}
      <div class="toolbar"><div class="section-heading"><div class="eyebrow">${onlySubjects?'Hitta ditt ämne':'Börja med en idé'}</div><h${onlySubjects?'1':'2'}>${onlySubjects?'Dina ämneslådor':'Verktyg för alla ämnen'}</h${onlySubjects?'1':'2'}><p>${onlySubjects?'Ett eget rum för varje ämne.':'Ditt innehåll, på flera sätt.'}</p></div><div class="search">${icon('search')}<input id="search" type="search" placeholder="Sök verktyg eller ämne" aria-label="Sök verktyg eller ämne"></div></div>
      ${onlySubjects?'':`<div class="cards">${genericCards()}</div>`}<section class="section-block">${onlySubjects?'':`<div class="toolbar"><div class="section-heading"><div class="eyebrow">Ett ämne i taget</div><h2>Öppna en ämneslåda</h2><p>En första aktivitet i varje låda. Här finns plats att växa.</p></div><span class="pill">7 ämnen</span></div>`}<div class="subject-grid">${subjectCards()}</div></section>
      <p class="empty" id="no-results" hidden>Inget matchar din sökning. Prova ett annat ord.</p><section class="about-strip"><div><h3>01 · Gör det till ditt</h3><p>Börja med ett exempel eller skriv egna frågor och begrepp. Allt lärarinnehåll går att ändra.</p></div><div><h3>02 · Ta med till eleverna</h3><p>Skriv ut eller ladda ner en elevfil. Bifoga filen i Teams så att eleverna kan öppna den i sin webbläsare.</p></div><div><h3>03 · Fortsätt nästa gång</h3><p>Spara ett redigerbart underlag på datorn. Utkast sparas också i den här webbläsaren när det går.</p></div></section>`;
    $('search').oninput=e=>{let count=0;const q=e.target.value.trim().toLocaleLowerCase('sv');main.querySelectorAll('[data-search]').forEach(el=>{el.hidden=!el.dataset.search.includes(q);if(!el.hidden)count++;});$('no-results').hidden=count>0;};
  }
  function subjectPage(id) {
    const s=SUBJECTS[id];
    main.innerHTML=breadcrumbs([{text:s.name}])+`<div class="page-head"><div><div class="eyebrow">Ämneslåda</div><h1>${esc(s.name)}</h1><p>${esc(s.tagline)}</p></div><span class="badge-icon ${s.color}">${icon(s.icon)}</span></div><section class="subject-feature"><div><div class="eyebrow">Ämnets egen aktivitet</div><h2>${esc(s.activity)}</h2><p>${esc(s.description)}</p></div><a class="btn primary" href="#aktivitet/${id}">Öppna ${esc(s.activity)} ${icon('arrow')}</a></section><div class="toolbar"><div class="section-heading"><h2>Fler sätt att arbeta med ämnet</h2><p>Begrepp, diskussion och quiz öppnas med redigerbara ämnesexempel.</p></div></div><div class="cards">${genericCards(id)}</div>`;
  }
  function about() {
    main.innerHTML=breadcrumbs([{text:'Så fungerar det'}])+`<article class="info-page"><h1>Från idé till lektion.</h1><p>Lärarverkstaden samlar små verktyg för undervisning. Du väljer innehållet och anpassar det till din grupp.</p><h2>Skapa och dela</h2><ol><li>Välj ett verktyg eller en ämneslåda.</li><li>Ändra exemplet eller skriv eget innehåll. Klicka på <b>Uppdatera övning</b>.</li><li>Välj <b>Ladda ner elevfil</b> eller skriv ut ett arbetsblad.</li><li>Bifoga HTML-filen i Teams. Eleven laddar ner den och öppnar den i Edge eller Chrome. Elevfilen fungerar utan internet.</li></ol><h2>Spara ditt underlag</h2><p><b>Spara underlag</b> laddar ner en JSON-fil som du kan öppna med <b>Öppna underlag</b> i samma verktyg. Elevfilen används för att göra övningen; underlaget används för att redigera den.</p><h2>Vad sparas?</h2><p>Utkasten sparas lokalt i din webbläsare när den tillåter det. De synkas inte mellan datorer eller kollegor. Ladda ner underlaget om du vill behålla en säker kopia. På delade datorer kan du ta bort verktygets lokala utkast med knappen i redigeraren.</p><p>Elevernas skrivsvar sparas lokalt när det går. De kan också ladda ner sina svar som text. Inget skickas automatiskt till läraren.</p><h2>Om innehållet</h2><p>Exemplen är färdiga startpunkter, inte AI-genererade svar. Läraren granskar och anpassar innehållet. Öppna skriv- och analysuppgifter har inget automatiskt facit.</p></article>`;
  }
  function defaults(tool,subject) {
    const s=SUBJECTS[subject]||SUBJECTS.psykologi;
    const base={v:1,tool,subject:subject||'',title:tool==='aktivitet'?s.activity:`${TOOL_INFO[tool].short} – ${s.name}`,text:'',support:'',prompts:'',minutes:2,source:'manual',mathType:'mixed',count:10};
    if(tool==='begrepp')base.text=s.pairs.map(p=>p.join(' ; ')).join('\n');
    if(tool==='diskussion')base.text=s.discussion.join('\n');
    if(tool==='quiz')base.text=s.pairs.map((p,i)=>[`Vilket begrepp passar: ${p[1]}`,p[0],s.pairs[(i+1)%s.pairs.length][0],s.pairs[(i+2)%s.pairs.length][0],s.pairs[(i+3)%s.pairs.length][0]].join(' ; ')).join('\n');
    if(tool==='aktivitet'){base.text=s.context||'';base.support=s.support||'';base.prompts=(s.tasks||[]).join('\n');}
    return base;
  }
  function cleanDraft(d,tool,subject) {
    if(!d||d.v!==1||d.tool!==tool||d.subject!==(subject||''))throw Error('Underlaget hör till ett annat verktyg eller en annan ämneslåda. Öppna det där det skapades.');
    const out=defaults(tool,subject);
    for(const k of ['title','text','support','prompts']){if(typeof d[k]!=='string'||d[k].length>(k==='title'?180:20000))throw Error('Underlaget innehåller ogiltig eller för lång text.');out[k]=d[k];}
    out.minutes=Number.isFinite(+d.minutes)?Math.min(30,Math.max(1,+d.minutes)):2;
    out.count=Number.isInteger(+d.count)?Math.min(30,Math.max(1,+d.count)):10;
    out.source=d.source==='concepts'?'concepts':'manual';out.mathType=['mixed','part','rate','change'].includes(d.mathType)?d.mathType:'mixed';return out;
  }
  function lines(text,min,max) { const rows=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);if(rows.length<min||rows.length>max)throw Error(`Använd ${min}–${max} rader med innehåll.`);if(rows.some(x=>x.length>3000))throw Error('En rad är för lång. Använd högst 3 000 tecken per rad.');return rows; }
  function parsePairs(text,min=2) {
    const pairs=lines(text,min,40).map((line,i)=>{const at=line.indexOf(';');const term=line.slice(0,at).trim(),definition=line.slice(at+1).trim();if(at<1||!definition)throw Error(`Rad ${i+1}: skriv begrepp ; förklaring.`);return {term,definition};});
    if(new Set(pairs.map(p=>p.term.toLocaleLowerCase('sv'))).size!==pairs.length)throw Error('Varje begrepp behöver vara unikt. Ta bort dubbletterna.');return pairs;
  }
  function exercise(d) {
    if(!d.title.trim())throw Error('Ge övningen en rubrik.');
    const ex={v:1,kind:d.tool,title:d.title.trim(),lang:SUBJECTS[d.subject]?.lang||'sv'};
    if(d.tool==='begrepp')ex.pairs=parsePairs(d.text);
    if(d.tool==='diskussion'){ex.questions=lines(d.text,1,60);ex.minutes=d.minutes;}
    if(d.tool==='quiz'){
      if(d.source==='concepts'){
        const pairs=parsePairs(d.text,4);if(new Set(pairs.map(p=>p.definition.toLocaleLowerCase('sv'))).size!==pairs.length)throw Error('Använd olika förklaringar så att varje quizfråga har ett entydigt svar.');ex.questions=pairs.map(p=>({q:p.definition,correct:p.term,options:[p.term,...shuffle(pairs.filter(x=>x!==p)).slice(0,3).map(x=>x.term)]}));
      }else ex.questions=lines(d.text,1,40).map((line,i)=>{const bits=line.split(';').map(x=>x.trim());if(bits.length<4||bits.length>5||bits.some(x=>!x))throw Error(`Rad ${i+1}: skriv fråga ; rätt svar ; fel svar ; fel svar (och eventuellt ett tredje fel svar).`);if(new Set(bits.slice(1).map(x=>x.toLocaleLowerCase('sv'))).size!==bits.length-1)throw Error(`Rad ${i+1}: svarsalternativen måste vara olika.`);return {q:bits[0],correct:bits[1],options:bits.slice(1)};});
    }
    if(d.tool==='aktivitet'){
      const s=SUBJECTS[d.subject];ex.kind=s.kind;ex.subject=d.subject;ex.support=d.support;
      if(s.kind==='math'){ex.mathType=d.mathType;ex.questions=mathQuestions(d.mathType,d.count);}
      else{if(!d.text.trim())throw Error('Skriv en uppgift eller ett fall.');ex.context=d.text;ex.tasks=lines(d.prompts,1,12);}
    }
    return ex;
  }
  function field(id,label,value,rows=0,hint='') {return `<div class="field"><label for="${id}">${label}</label>${rows?`<textarea id="${id}" rows="${rows}"${hint?` aria-describedby="${id}-hint"`:''}>${esc(value)}</textarea>`:`<input id="${id}" value="${esc(value)}" maxlength="180">`}${hint?`<p id="${id}-hint" class="hint">${hint}</p>`:''}</div>`;}
  function editor(tool,subject) {
    const key=`lv:draft:${tool}:${subject||'alla'}`;let d;
    try{d=cleanDraft(read(key),tool,subject);}catch{d=defaults(tool,subject);}
    const s=SUBJECTS[subject],info=tool==='aktivitet'?{name:s.activity,description:s.description}:TOOL_INFO[tool];
    const math=tool==='aktivitet'&&s.kind==='math';
    main.innerHTML=breadcrumbs([...(s?[{text:s.name,href:`#amne/${subject}`}]:[]),{text:info.name}])+`<div class="page-head"><div><div class="eyebrow">${s?esc(s.name):'Verktyg för alla ämnen'}</div><h1>${esc(info.name)}</h1><p>${esc(info.description)}</p></div><span class="pill">Redigerbart · Utskrift · Elevfil</span></div><div class="workbench"><section class="panel editor"><div class="panel-head"><h2>Gör övningen till din</h2><span class="preview-label">Lärarvy</span></div><div class="panel-body">${field('edit-title','Rubrik',d.title)}
      ${tool==='quiz'?`<div class="field"><label for="edit-source">Typ av underlag</label><select id="edit-source"><option value="manual">Egna flervalsfrågor</option><option value="concepts">Begreppslista → quiz</option></select></div>`:''}
      ${math?`<div class="field"><label for="edit-mathType">Vad ska eleverna träna?</label><select id="edit-mathType"><option value="mixed">Blandade uppgifter</option><option value="part">Beräkna delen</option><option value="rate">Beräkna procentandelen</option><option value="change">Ökning och minskning</option></select></div><div class="field"><label for="edit-count">Antal uppgifter</label><input type="number" id="edit-count" min="1" max="30" value="${d.count}"></div><p class="hint">Uppdatera övningen för att skapa nya tal. Samma uppgifter följer med i elevfilen och på utskriften.</p>`:field('edit-text',tool==='begrepp'?'Begrepp och förklaringar':tool==='diskussion'?'Diskussionsfrågor':tool==='quiz'?'Frågor eller begrepp':'Uppgift / fall',d.text,tool==='aktivitet'?8:11,tool==='begrepp'?'En rad per begrepp: <b>begrepp ; förklaring</b>. 2–40 begrepp.':tool==='diskussion'?'En fråga per rad. 1–60 frågor.':tool==='quiz'?'<span id="quiz-format"></span>':'Beskriv uppgiften. All text följer med i elevfilen.')}
      ${tool==='diskussion'?`<div class="field"><label for="edit-minutes">Tanketid per kort (minuter)</label><input id="edit-minutes" type="number" min="1" max="30" value="${d.minutes}"></div>`:''}
      ${tool==='aktivitet'&&!math?field('edit-prompts','Frågor / skrivrutor',d.prompts,6,'En rubrik per rad. 1–12 skrivrutor.')+field('edit-support','Stöd till eleverna',d.support,4):''}
      <div id="editor-error" class="notice error" role="alert" hidden></div><div class="actions">${button('update','Uppdatera övning',true)}${button('example','Ladda exempel')}</div><p class="hint" id="draft-status" role="status">Utkast sparas i den här webbläsaren när det går.</p><div class="actions">${button('save-draft','Spara underlag')}${button('load-draft','Öppna underlag')}</div><input id="draft-file" type="file" accept=".json,application/json" hidden>${tool==='begrepp'?`<div class="actions">${button('to-quiz','Använd listan i ett quiz')}</div>`:''}<button id="delete-draft" class="danger-link">Ta bort lokalt utkast</button></div></section><section class="panel preview"><div class="panel-head"><h2>Prova övningen</h2><span class="preview-label">Förhandsvisning</span></div><div class="panel-body"><div class="actions no-print" style="margin-top:0">${button('export-student',icon('download')+'Ladda ner elevfil',true)}${button('print-sheet',icon('print')+'Skriv ut')}${['quiz','begrepp'].includes(tool)||math?button('print-key','Skriv ut facit'):''}</div><p class="hint no-print" style="margin-bottom:24px">Bifoga elevfilen i Teams. Eleverna laddar ner den och öppnar den i Edge eller Chrome.</p><div id="exercise"></div></div></section></div>`;
    if($('edit-source'))$('edit-source').value=d.source;
    if($('edit-mathType'))$('edit-mathType').value=d.mathType;
    function quizHint(){if($('quiz-format'))$('quiz-format').innerHTML=d.source==='concepts'?'En rad per begrepp: <b>begrepp ; förklaring</b>. Minst 4 unika begrepp. Eleven väljer vilket begrepp som passar förklaringen.':'En rad per fråga: <b>fråga ; rätt svar ; fel svar ; fel svar</b>. Du kan lägga till ett tredje fel svar. Använd inte semikolon inne i en fråga eller ett svar.';}
    function collect(){for(const k of ['title','text','prompts','support','source','mathType'])if($('edit-'+k))d[k]=$('edit-'+k).value;for(const k of ['minutes','count'])if($('edit-'+k)){const n=Number($('edit-'+k).value);if(!Number.isInteger(n)||n<1||n>30)throw Error('Antal uppgifter och minuter ska vara heltal mellan 1 och 30.');d[k]=n;}return d;}
    function persist(){try{collect();const ok=save(key,d);$('draft-status').textContent=ok?'Utkast sparat här. Klicka på Uppdatera övning för att se ändringar.':'Utkastet kunde inte sparas här. Använd Spara underlag.';quizHint();}catch(e){$('draft-status').textContent=e.message;}}
    main.querySelectorAll('.editor input:not([type=file]),.editor textarea,.editor select').forEach(el=>el.addEventListener('input',persist));
    function fail(e){$('editor-error').textContent=e.message||'Något gick fel.';$('editor-error').hidden=false;$('editor-error').scrollIntoView({block:'nearest'});}
    function valid(){try{collect();const ex=exercise(d);$('editor-error').hidden=true;return ex;}catch(e){fail(e);return null;}}
    let activeEx=null;
    function update(){const ex=valid();if(ex){activeEx=ex;renderExercise($('exercise'),ex,false);save(key,d);$('draft-status').textContent='Förhandsvisningen är uppdaterad.';}}
    $('update').onclick=update;
    // Exports reflect the current editor. Reuse the displayed math set until inputs change.
    function current(){const ex=valid();if(!ex)return null;if(math&&activeEx&&ex.title===activeEx.title&&ex.mathType===activeEx.mathType&&ex.questions.length===activeEx.questions.length)return activeEx;return ex;}
    $('export-student').onclick=()=>{const ex=current();if(ex){exportStudent(ex);toast('Elevfilen laddas ner. Bifoga den i Teams.');}};
    $('print-sheet').onclick=()=>{const ex=current();if(ex)printExercise(ex,false);};
    if($('print-key'))$('print-key').onclick=()=>{const ex=current();if(ex)printExercise(ex,true);};
    $('save-draft').onclick=()=>{if(!valid())return;download(JSON.stringify(d,null,2),filename(d.title)+'-underlag.json','application/json');toast('Underlaget laddas ner. Öppna det senare i samma verktyg.');};
    $('load-draft').onclick=()=>$('draft-file').click();
    $('draft-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>250000)throw Error('Filen är för stor. Välj ett underlag från Lärarverkstaden.');const imported=cleanDraft(JSON.parse(await f.text()),tool,subject);exercise(imported);if(!confirm('Ersätta innehållet i redigeraren med underlaget från filen?'))return;save(key,imported);editor(tool,subject);toast('Underlaget är öppnat.');}catch(err){fail(err);}finally{e.target.value='';}};
    $('example').onclick=()=>{if(!confirm('Ersätta innehållet i redigeraren med ämnesexemplet? Spara ditt underlag först om du vill behålla det.'))return;save(key,defaults(tool,subject));editor(tool,subject);};
    $('delete-draft').onclick=()=>{if(!confirm('Ta bort det sparade utkastet för det här verktyget från den här webbläsaren? Nedladdade filer finns kvar.'))return;try{localStorage.removeItem(key);toast('Det lokala utkastet är borttaget.');$('draft-status').textContent='Utkastet är borttaget. Redigerarens innehåll finns kvar tills du lämnar sidan.';}catch{toast('Kunde inte ta bort utkastet.');}};
    if($('to-quiz'))$('to-quiz').onclick=()=>{try{collect();parsePairs(d.text,4);const next=defaults('quiz',subject);next.title=d.title+' – quiz';next.source='concepts';next.text=d.text;const qkey=`lv:draft:quiz:${subject||'alla'}`;if(read(qkey)&&!confirm('Ersätta det sparade quizutkastet med den här begreppslistan?'))return;if(!save(qkey,next))throw Error('Webbläsaren tillåter inte lokal lagring. Kopiera listan till quizverktyget och välj Begreppslista → quiz.');location.hash=`quiz${subject?'/'+subject:''}`;}catch(e){fail(e);}};
    quizHint();update();
  }
  function mathQuestions(type,count){
    const choose=xs=>xs[Math.floor(Math.random()*xs.length)];const fmt=n=>Number(n.toFixed(2)).toLocaleString('sv-SE');
    return Array.from({length:count},()=>{const mode=type==='mixed'?choose(['part','rate','change']):type,p=choose([5,10,15,20,25,30,40,50,60,75]),total=choose([100,200,300,400,500,600,800,1000]);
      if(mode==='part')return {q:`Hur mycket är ${p} % av ${total}?`,answer:total*p/100,unit:'',explain:`${p} % = ${fmt(p/100)}. Multiplicera: ${total} × ${fmt(p/100)} = ${fmt(total*p/100)}.`};
      if(mode==='rate')return {q:`Hur många procent är ${fmt(total*p/100)} av ${total}?`,answer:p,unit:'%',explain:`Dela delen med det hela och multiplicera med 100: ${fmt(total*p/100)} / ${total} × 100 = ${p} %.`};
      const increase=Math.random()>.5,factor=1+(increase?1:-1)*p/100;return {q:`Ett pris på ${total} kr ${increase?'höjs':'sänks'} med ${p} %. Vad blir det nya priset?`,answer:Math.round(total*factor*100)/100,unit:'kr',explain:`Förändringsfaktorn är ${increase?'1 +':'1 −'} ${fmt(p/100)} = ${fmt(factor)}. Det nya priset är ${total} × ${fmt(factor)} = ${fmt(total*factor)} kr.`};
    });
  }
  function renderExercise(container,ex,student){
    cleanup();cleanup=()=>{};
    container.innerHTML=`<div class="live-exercise"><div class="preview-header"><h2>${esc(ex.title)}</h2></div><div id="activity-body"></div></div><div class="print-only print-sheet" id="print-content"></div>`;
    const body=$('activity-body');
    if(ex.kind==='begrepp')concepts(body,ex);
    else if(ex.kind==='diskussion')discussion(body,ex);
    else if(ex.kind==='quiz')quiz(body,ex);
    else if(ex.kind==='math')mathRun(body,ex);
    else worksheet(body,ex,student);
    $('print-content').innerHTML=printMarkup(ex,false);
  }
  function concepts(body,ex){
    let mode='cards',index=0,flipped=false,known=new Set(),deck=ex.pairs.map((_,i)=>i),round=[],left=null,right=null,matched=new Set(),matchedRight=new Set(),cursor=0;
    function render(){
      body.innerHTML=`<div class="segmented" aria-label="Träningssätt"><button id="flash-mode" aria-pressed="${mode==='cards'}">Begreppskort</button><button id="match-mode" aria-pressed="${mode==='match'}">Para ihop</button></div><div id="concept-game"></div>`;
      $('flash-mode').onclick=()=>{mode='cards';render();};$('match-mode').onclick=()=>{mode='match';deck=shuffle(ex.pairs.map((_,i)=>i));cursor=0;startRound();render();};
      if(mode==='cards')renderCard();else renderMatch();
    }
    function renderCard(){const p=ex.pairs[index];$('concept-game').innerHTML=`<div class="progress-line"><span>Kort ${index+1} av ${ex.pairs.length}</span><span>${known.size} markerade som inlärda</span></div><button id="flip-card" class="study-card"><small>${flipped?'Förklaring':'Begrepp'}</small><strong>${esc(flipped?p.definition:p.term)}</strong><span class="hint">Klicka eller tryck Enter för att vända</span></button><div class="actions">${button('prev-card','← Föregående')}${button('next-card','Nästa →')}${button('known-card',known.has(index)?'Repetera igen':'Det här kan jag',true)}</div>`;$('flip-card').onclick=()=>{flipped=!flipped;renderCard();$('flip-card').focus();};$('prev-card').onclick=()=>{index=(index+ex.pairs.length-1)%ex.pairs.length;flipped=false;renderCard();};$('next-card').onclick=()=>{index=(index+1)%ex.pairs.length;flipped=false;renderCard();};$('known-card').onclick=()=>{known.has(index)?known.delete(index):known.add(index);renderCard();};}
    let rightOrder=[];
    function startRound(){round=deck.slice(cursor,cursor+6);rightOrder=shuffle(round);left=null;right=null;matched=new Set();matchedRight=new Set();}
    function renderMatch(){
      $('concept-game').innerHTML=`<p class="mode-description">Välj ett begrepp till vänster och dess förklaring till höger.</p><div class="progress-line"><span>Omgång ${Math.floor(cursor/6)+1} av ${Math.ceil(ex.pairs.length/6)}</span><span>${matched.size} av ${round.length} par</span></div><div class="match-grid" style="margin-top:16px"><div class="match-column">${round.map(i=>matchButton(i,'left',ex.pairs[i].term)).join('')}</div><div class="match-column">${rightOrder.map(i=>matchButton(i,'right',ex.pairs[i].definition)).join('')}</div></div><p id="match-feedback" class="notice" role="status">${matched.size===round.length?'Alla par i omgången är rätt!':'Välj två kort som hör ihop.'}</p>${matched.size===round.length?button('next-round',cursor+round.length<deck.length?'Nästa omgång':'Börja en ny omgång',true):''}`;
      body.querySelectorAll('[data-side]').forEach(btn=>btn.onclick=()=>{
        const n=Number(btn.dataset.index);
        if(btn.dataset.side==='left')left=n;else right=n;
        if(left!==null&&right!==null){
          const ok=ex.pairs[left].definition===ex.pairs[right].definition;
          if(ok){matched.add(left);matchedRight.add(right);}
          left=null;right=null;renderMatch();
          if(!ok)$('match-feedback').textContent='De hör inte ihop. Försök igen.';
        }else renderMatch();
      });
      if($('next-round'))$('next-round').onclick=()=>{cursor+=round.length;if(cursor>=deck.length){deck=shuffle(deck);cursor=0;}startRound();renderMatch();};
    }
    function matchButton(i,side,text){
      const selected=side==='left'?left===i:right===i,done=(side==='left'?matched:matchedRight).has(i);
      return `<button class="match-button${done?' matched':''}" data-side="${side}" data-index="${i}" aria-pressed="${selected}" ${done?'disabled':''}>${done?'✓ ':''}${esc(text)}</button>`;
    }

    render();
  }
  function discussion(body,ex){
    let deck=shuffle(ex.questions),index=0,seconds=ex.minutes*60,timer=null;
    function stop(){if(timer)clearInterval(timer);timer=null;}
    cleanup=stop;
    function timerLabel(){return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;}
    function render(){
      stop();body.innerHTML=`<div class="progress-line"><span>Fråga ${index+1} av ${deck.length}</span><span>Tänk · prata · jämför</span></div><div class="study-card discussion-card"><small>Ta samtalet vidare</small><strong>${esc(deck[index])}</strong></div><div class="actions">${button('previous-question','← Föregående')}${button('next-question',index===deck.length-1?'Blanda om korten':'Nästa kort →',true)}</div><div class="support"><p><b>1.</b> Tänk själv och skriv några stödord.</p><p><b>2.</b> Dela med en partner. Be om ett exempel.</p><p><b>3.</b> Jämför era resonemang med ett annat par.</p></div><div class="timer"><output id="clock" aria-label="Återstående tanketid">${timerLabel()}</output>${button('timer-toggle','Starta tanketid')}${button('timer-reset','Återställ')}</div><p id="timer-message" class="hint" role="status">Timern är valfri.</p>`;
      $('previous-question').disabled=index===0;$('previous-question').onclick=()=>{index--;seconds=ex.minutes*60;render();};$('next-question').onclick=()=>{if(index===deck.length-1){deck=shuffle(ex.questions);index=0;}else index++;seconds=ex.minutes*60;render();};
      $('timer-toggle').onclick=()=>{if(timer){stop();$('timer-toggle').textContent='Fortsätt';return;}if(seconds===0)seconds=ex.minutes*60;$('timer-toggle').textContent='Pausa';$('timer-message').textContent='Tanketiden pågår.';const end=Date.now()+seconds*1000;timer=setInterval(()=>{seconds=Math.max(0,Math.ceil((end-Date.now())/1000));$('clock').textContent=timerLabel();if(seconds===0){stop();$('timer-toggle').textContent='Starta igen';$('timer-message').textContent='Tanketiden är slut. Dela era tankar med varandra.';}},250);};
      $('timer-reset').onclick=()=>{seconds=ex.minutes*60;render();};
    }render();
  }
  function quiz(body,ex){
    let questions=ex.questions.map(q=>({...q,options:shuffle(q.options)})),index=0,answers=[];
    function render(){
      if(index===questions.length){results();return;}
      const q=questions[index];body.innerHTML=`<div class="progress-line"><span>Fråga ${index+1} av ${questions.length}</span><span>${answers.filter(x=>x.ok).length} rätt hittills</span></div><div class="progress"><span style="width:${index/questions.length*100}%"></span></div><h3 class="quiz-question">${esc(q.q)}</h3><div class="options">${q.options.map((o,i)=>`<button class="option" data-option="${i}"><b>${String.fromCharCode(65+i)}</b><span>${esc(o)}</span></button>`).join('')}</div><div id="quiz-feedback" role="status"></div><div class="actions">${button('next-quiz',index===questions.length-1?'Visa resultat':'Nästa fråga →',true)}</div>`;$('next-quiz').disabled=true;
      body.querySelectorAll('[data-option]').forEach(btn=>btn.onclick=()=>{const answer=q.options[Number(btn.dataset.option)],ok=answer===q.correct;answers.push({q:q.q,answer,correct:q.correct,ok});body.querySelectorAll('[data-option]').forEach(b=>{b.disabled=true;if(q.options[Number(b.dataset.option)]===q.correct)b.classList.add('correct');});if(!ok)btn.classList.add('incorrect');$('quiz-feedback').className='notice '+(ok?'success':'');$('quiz-feedback').textContent=ok?'Rätt!':'Rätt svar är: '+q.correct;$('next-quiz').disabled=false;});
      $('next-quiz').onclick=()=>{index++;render();};
    }
    function results(){const right=answers.filter(x=>x.ok).length;body.innerHTML=`<div class="result-screen"><p>Du har gått igenom alla frågor</p><div class="result-number">${right}<span style="font-size:25px;letter-spacing:0"> / ${questions.length}</span></div><h3>${right===questions.length?'Alla rätt!':'Bra jobbat med repetitionen.'}</h3><p>${right===questions.length?'Förklara gärna svaren med egna ord.':'Läs igenom svaren och prova gärna igen.'}</p><div class="actions" style="justify-content:center">${button('retry-quiz','Gör hela quizet igen',true)}${right<questions.length?button('retry-missed','Öva på missade frågor'):''}</div><ul class="review-list">${answers.map(a=>`<li><b>${a.ok?'✓':'↺'} ${esc(a.q)}</b><br>Ditt svar: ${esc(a.answer)}${a.ok?'':`<br>Rätt svar: ${esc(a.correct)}`}</li>`).join('')}</ul></div>`;
      $('retry-quiz').onclick=()=>{questions=ex.questions.map(q=>({...q,options:shuffle(q.options)}));answers=[];index=0;render();};if($('retry-missed'))$('retry-missed').onclick=()=>{questions=questions.filter((_,i)=>!answers[i].ok).map(q=>({...q,options:shuffle(q.options)}));answers=[];index=0;render();};
    }render();
  }
  function mathRun(body,ex){
    let index=0,answers=[];
    function render(){
      if(index===ex.questions.length){body.innerHTML=`<div class="result-screen"><p>Övningen är klar</p><div class="result-number">${answers.filter(x=>x.ok).length}<span style="font-size:25px;letter-spacing:0"> / ${answers.length}</span></div><h3>Fortsätt förklara hur du tänker.</h3><ul class="review-list">${answers.map((a,i)=>`<li><b>${a.ok?'✓':'↺'} ${esc(ex.questions[i].q)}</b><br>Ditt svar: ${esc(a.value)}. Rätt svar: ${esc(ex.questions[i].answer)} ${esc(ex.questions[i].unit)}<br>${esc(ex.questions[i].explain)}</li>`).join('')}</ul>${button('restart-math','Gör samma uppgifter igen',true)}</div>`;$('restart-math').onclick=()=>{index=0;answers=[];render();};return;}
      const q=ex.questions[index];body.innerHTML=`<div class="progress-line"><span>Uppgift ${index+1} av ${ex.questions.length}</span><span>${answers.filter(x=>x.ok).length} rätt hittills</span></div><div class="progress"><span style="width:${index/ex.questions.length*100}%"></span></div><p class="math-problem">${esc(q.q)}</p><form id="math-form"><label for="math-answer">Ditt svar ${q.unit?'('+esc(q.unit)+')':''}</label><div class="answer-row"><input id="math-answer" inputmode="decimal" autocomplete="off" placeholder="Skriv ett tal" required><button class="btn primary" type="submit" id="check-math">Kontrollera</button></div></form><div id="math-feedback" role="status"></div><div class="actions">${button('next-math',index===ex.questions.length-1?'Visa resultat':'Nästa uppgift →',true)}</div><p class="hint">Använd punkt eller komma som decimaltecken. Skriv bara talet.</p>`;$('next-math').disabled=true;
      $('math-form').onsubmit=e=>{e.preventDefault();const raw=$('math-answer').value.trim().replace(',','.');if(!/^-?\d+(\.\d+)?$/.test(raw)||!Number.isFinite(+raw)){$('math-feedback').className='notice';$('math-feedback').textContent='Skriv ett tal, till exempel 25 eller 12,5.';return;}const ok=Math.abs(Number(raw)-q.answer)<0.005;answers.push({value:$('math-answer').value,ok});$('check-math').disabled=true;$('math-answer').disabled=true;$('next-math').disabled=false;$('math-feedback').className='notice '+(ok?'success':'');$('math-feedback').textContent=(ok?'Rätt! ':'Rätt svar: '+q.answer.toLocaleString('sv-SE')+' '+q.unit+'. ')+q.explain;};$('next-math').onclick=()=>{index++;render();};
    }render();
  }
  function worksheet(body,ex,student){
    const key='lv:answers:'+hash(JSON.stringify(ex));const stored=student?read(key):null;const values=ex.tasks.map((_,i)=>typeof stored?.[i]==='string'?stored[i].slice(0,10000):'');
    body.innerHTML=`<div lang="${ex.lang||'sv'}"><div class="worksheet-case">${esc(ex.context)}</div>${ex.support?`<div class="support">${esc(ex.support)}</div>`:''}<div class="${ex.kind==='canvas'?'canvas-grid':''}">${ex.tasks.map((q,i)=>`<div class="writing-field"><label for="response-${i}">${i+1}. ${esc(q)}</label><textarea id="response-${i}" data-response="${i}" rows="4" maxlength="10000" placeholder="${ex.lang==='en'?'Write your thoughts here…':'Skriv dina tankar här…'}">${esc(values[i])}</textarea></div>`).join('')}</div></div><div class="actions">${button('save-responses','Ladda ner mina svar')}${button('print-responses','Skriv ut mina svar')}</div><p class="hint" id="response-status" role="status">${student?'Svaren sparas på den här enheten när webbläsaren tillåter det. Ladda ner dem om du vill lämna in.':'Här kan du prova skrivrutorna. Förhandsvisningens svar sparas inte.'}</p>`;
    body.querySelectorAll('[data-response]').forEach(el=>el.oninput=()=>{values[Number(el.dataset.response)]=el.value;if(student){const ok=save(key,values);$('response-status').textContent=ok?'Svaren är sparade på den här enheten.':'Kunde inte spara här. Ladda ner dina svar innan du stänger filen.';}});
    $('save-responses').onclick=()=>download([ex.title,ex.context,...ex.tasks.map((q,i)=>`${i+1}. ${q}\n${values[i]||'(Inget svar ännu)'}`)].join('\n\n'),filename(ex.title)+'-mina-svar.txt','text/plain;charset=utf-8');$('print-responses').onclick=()=>printExercise(ex,false,values);
  }
  function printMarkup(ex,key=false,responses=[]){
    let content='';
    if(ex.kind==='begrepp')content=ex.pairs.map((p,i)=>`<article><h3>${i+1}. ${esc(p.term)}</h3>${key?`<p>${esc(p.definition)}</p>`:'<div class="blank-line"></div><div class="blank-line"></div>'}</article>`).join('');
    if(ex.kind==='quiz')content=ex.questions.map((q,i)=>`<article><h3>${i+1}. ${esc(q.q)}</h3>${key?`<p class="print-key">${esc(q.correct)}</p>`:`<ul>${shuffle(q.options).map(o=>`<li>□ ${esc(o)}</li>`).join('')}</ul>`}</article>`).join('');
    if(ex.kind==='diskussion')content=ex.questions.map((q,i)=>`<article><h3>${i+1}. ${esc(q)}</h3><div class="blank-line"></div><div class="blank-line"></div></article>`).join('');
    if(ex.kind==='math')content=ex.questions.map((q,i)=>`<article><h3>${i+1}. ${esc(q.q)}</h3>${key?`<p>${esc(q.explain)}</p>`:'<div class="blank-line"></div><div class="blank-line"></div>'}</article>`).join('');
    if(['worksheet','canvas'].includes(ex.kind))content=`<p class="worksheet-case">${esc(ex.context)}</p>${ex.support?`<p>${esc(ex.support)}</p>`:''}`+ex.tasks.map((q,i)=>`<article><h3>${i+1}. ${esc(q)}</h3>${responses[i]?`<p>${esc(responses[i])}</p>`:'<div class="blank-line"></div><div class="blank-line"></div><div class="blank-line"></div>'}</article>`).join('');
    return `<h1>${esc(ex.title)}${key?' – facit':''}</h1><div class="print-meta">${key?'Lärarunderlag':'Namn: ____________________________ Datum: ______________'}</div>${content}`;
  }
  function printExercise(ex,key,responses=[]){$('print-content').innerHTML=printMarkup(ex,key,responses);window.print();}
  function exportStudent(ex){
    const css=Array.from(document.styleSheets).map(sheet=>{try{return Array.from(sheet.cssRules).map(r=>r.cssText).join('\n');}catch{return '';}}).join('\n');
    const data=JSON.stringify(ex).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
    const runtime=boot.toString().replace(/<\/script/gi,'<\\/script');
    const html=`<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(ex.title)}</title><style>${css}</style></head><body class="student"><header class="site-header"><b>Lärarverkstaden</b><p>Din övning · Öppnas direkt i webbläsaren</p></header><main id="main"></main><div id="toast" role="status"></div><script>globalThis.STUDENT_EXERCISE=${data};(${runtime})();<`+`/script></body></html>`;
    download(html,filename(ex.title)+'-elev.html','text/html;charset=utf-8');
  }
  if(globalThis.STUDENT_EXERCISE){
    const ex=globalThis.STUDENT_EXERCISE;main.innerHTML=`<div class="student-heading"><h1>${esc(ex.title)}</h1><p>Arbeta i din egen takt.</p></div><section class="panel"><div class="panel-body"><div id="exercise"></div><div class="actions no-print">${button('student-print','Skriv ut arbetsblad')}</div></div></section>`;renderExercise($('exercise'),ex,true);$('student-print').onclick=()=>printExercise(ex,false);return;
  }
  function route(){cleanup();cleanup=()=>{};const [page,subject]=location.hash.slice(1).split('/');document.title='Lärarverkstaden';
    if(!page||page==='main')home();else if(page==='amnen')home(true);else if(page==='om')about();else if(page==='amne'&&SUBJECTS[subject])subjectPage(subject);else if((TOOL_INFO[page]&&(!subject||SUBJECTS[subject]))||(page==='aktivitet'&&SUBJECTS[subject]))editor(page,subject||'');else{main.innerHTML=`<div class="empty"><h1>Sidan hittades inte</h1><p>Välj ett verktyg från startsidan.</p><a class="btn" href="#">Till alla verktyg</a></div>`;}window.scrollTo(0,0);main.focus({preventScroll:true});
  }
  window.addEventListener('hashchange',route);route();
}
boot();
