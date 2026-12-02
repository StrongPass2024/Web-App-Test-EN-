'use strict';
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const copy = value => JSON.parse(JSON.stringify(value));
const prefix = 'folio-english-1:';
let storageIssue = false;
function read(key, fallback) {
  try { const raw = localStorage.getItem(prefix+key); return raw === null ? fallback : JSON.parse(raw); }
  catch { storageIssue = true; return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(prefix+key,JSON.stringify(value)); }
  catch { storageIssue = true; notify(t('ບຣາວເຊີບັນທຶກຂໍ້ມູນບໍ່ໄດ້. ຂໍ້ມູນຮອບນີ້ຈະຫາຍເມື່ອປິດໜ້າເວັບ.','Storage unavailable. This session is in memory only.')); }
}
let lang = read('lang','lo') === 'en' ? 'en' : 'lo';
let dark = read('dark',false);
const t = (lo,en) => lang==='lo'?lo:en;
const skills = ['Grammar','Vocabulary','Reading','Listening'];
const levels = ['A1','A2','B1','B2','C1','C2'];
const skillName = skill => t(({Grammar:'ໄວຍາກອນ',Vocabulary:'ຄຳສັບ',Reading:'ການອ່ານ',Listening:'ການຟັງ',Mixed:'ຫຼາຍທັກສະ'})[skill],skill);
function laoSetTitle(set) {
  const seed = FolioSeed.sets.find(item => item.id === (set.setId || set.id));
  return seed && seed.legacyTitle === set.title ? seed.title : set.title;
}
const setTitle = set => lang === 'en' && set.en ? set.en : laoSetTitle(set);
function explanationText(q) {
  if (lang === 'en') return q.explanation || q.explanationLo || '';
  if (q.explanationLo) return q.explanationLo;
  const seed = FolioSeed.questions.find(item => item.id === q.id);
  return seed && seed.explanation === q.explanation ? seed.explanationLo : q.explanation || '';
}
const selector = (name,values,active,placeholder,labels=x=>x) => `<select name="${name}" aria-label="${esc(placeholder)}">${placeholder?`<option value="">${esc(placeholder)}</option>`:''}${values.map(v=>`<option value="${esc(v)}" ${v===active?'selected':''}>${esc(labels(v))}</option>`).join('')}</select>`;
const act = (action,label,id='',css='') => `<button type="button" class="${css}" data-act="${action}" data-id="${esc(id)}">${esc(label)}</button>`;
const tag = value => `<span class="pill">${esc(value)}</span>`;
const uniqueId = () => crypto.randomUUID();
const data = read('catalog',copy(FolioSeed));
let session = read('session',{active:null,results:[]});
const filters = {skill:'',level:'',search:''};
let wrongOnly = false;
let noticeTimer;
function notify(message){ $('#notice').textContent=message; $('#notice').hidden=false; clearTimeout(noticeTimer); noticeTimer=setTimeout(()=>$('#notice').hidden=true,4500); }
function dialog(content){$('#modal-body').innerHTML=content;if(!$('#modal').open) $('#modal').showModal();}
function closeDialog(){if($('#modal').open) $('#modal').close();}
function shuffle(values){
  const result=[...values];
  for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
  return result;
}
function locationParts(){return location.hash.slice(1).split('/');}
function go(path){if(location.hash==='#'+path) render();else location.hash=path;}
function saveSession(){write('session',session);}
function persistCatalog(){write('catalog',data);}
function nav(){
  const [page]=locationParts();
  $('#nav').innerHTML=[['library',t('ຊຸດຂໍ້ສອບ','Test library')],['history',t('ຜົນສອບຂອງຂ້ອຍ','My results')],['studio',t('ຫ້ອງຄູ','Teacher studio')]].map(([key,label])=>`<a href="#${key}" ${(page||'library')===key?'aria-current="page"':''}>${label}</a>`).join('');
  document.title = 'Folio · ' + t('ຝຶກພາສາອັງກິດ','English practice');
  $('#nav').setAttribute('aria-label',t('ເມນູຫຼັກ','Main navigation'));
  $('#lang').setAttribute('aria-label', t('Switch to English','ປ່ຽນເປັນພາສາລາວ'));
  document.documentElement.lang=lang; document.documentElement.classList.toggle('dark',dark);
  $('#lang').textContent=lang==='lo'?'EN':'ລາວ'; $('#theme').textContent=dark?'☀':'◐'; $('#theme').setAttribute('aria-label',t('ສະຫຼັບໂໝດແຈ້ງແລະໂໝດມືດ','Toggle theme'));
}
function tile(skill){const [glyph,cls]=({Grammar:['Aa',''],Vocabulary:['W','v'],Reading:['¶','r'],Mixed:['A+','r']})[skill]||['♪','v'];return `<span class="tile ${cls}" aria-hidden="true">${glyph}</span>`;}
function library(){
  const active=session.active;
  const cards=data.sets.filter(s=>(!filters.skill||s.ids.some(id=>data.questions.some(q=>q.id===id&&q.skill===filters.skill)))&&(!filters.level||s.ids.some(id=>data.questions.some(q=>q.id===id&&q.level===filters.level))));
  return `<section class="hero"><div><h1>${t('ຝຶກພາສາອັງກິດ','English practice')}</h1><p>${active?t('ເຈົ້າຍັງມີຂໍ້ສອບທີ່ເຮັດຄ້າງໄວ້. ເປີດເຮັດຕໍ່ຈາກຂໍ້ເດີມໄດ້ເລີຍ.','Your test is in progress. Pick up where you left off.'):t('ເລືອກທັກສະແລະລະດັບທີ່ຢາກຝຶກ. ຫຼັງຈາກສົ່ງຄຳຕອບແລ້ວ ເຈົ້າສາມາດເບິ່ງຄຳຕອບທີ່ຖືກພ້ອມຄຳອະທິບາຍ.','Choose a skill and level. Review your answers and explanations after each test.')}</p>${active?act('resume',t('ເຮັດຂໍ້ສອບຕໍ່','Resume test'),'','primary'):'<a class="btn primary" href="#sets" data-act="browse">'+t('ເລືອກຊຸດຂໍ້ສອບ','Browse tests')+'</a>'}</div><div class="hero-art" aria-hidden="true"><strong>Aa</strong><span></span></div></section>
  <section id="sets"><div class="bar"><h2>${t('ຊຸດຂໍ້ສອບ','Test library')} <small class="meta">(${cards.length})</small></h2><div class="filters">${selector('skill',skills.filter(x=>x!=='Listening'),filters.skill,t('ທຸກທັກສະ','All skills'),skillName)}${selector('level',levels,filters.level,t('ທຸກລະດັບ','All levels'))}</div></div>
  <div class="cards">${cards.map(s=>`<article class="card"><div class="tags">${tile(s.skill)}${tag(s.level)}</div><div><p class="meta">${esc(skillName(s.skill))}</p><h3>${esc(setTitle(s))}</h3></div><p class="meta">${s.ids.length} ${t('ຂໍ້','questions')} · ${s.minutes} ${t('ນາທີ','min')}</p>${act('start',active?.set.id===s.id?t('ເຮັດຕໍ່','Resume'):t('ເປີດຊຸດຂໍ້ສອບ','Open test'),s.id,'action')}</article>`).join('')||empty(t('ບໍ່ພົບຊຸດຂໍ້ສອບຕາມເງື່ອນໄຂທີ່ເລືອກ.','No tests match these filters.'))}</div></section>`;
}
function empty(message){return `<p class="panel muted">${esc(message)}</p>`;}
function startInfo(id){
  const set=data.sets.find(s=>s.id===id); if(!set)return;
  if(session.active){if(session.active.set.id===id)go('exam');else dialog(`<div class="stack"><h2>${t('ມີຊຸດຂໍ້ສອບທີ່ເຮັດຄ້າງໄວ້','A test is already in progress')}</h2><p>${esc(setTitle(session.active.set))}</p><div class="actions">${act('resume',t('ເຮັດຊຸດເດີມຕໍ່','Resume current test'),'','primary')}${act('close',t('ປິດ','Close'))}</div></div>`);return;}
  const used=session.results.filter(r=>r.setId===id).length;
  const allowed=!set.limit||used<set.limit;
  dialog(`<div class="stack"><h2>${esc(setTitle(set))}</h2><p>${set.ids.length} ${t('ຂໍ້','questions')} · ${set.minutes} ${t('ນາທີ','min')} · ${t('ເກນຜ່ານ','Pass mark')} ${set.pass}%</p><p>${t('ເວລາຈະເລີ່ມນັບເມື່ອກົດເລີ່ມສອບ. ຄຳຕອບຈະຖືກບັນທຶກໄວ້ໃນບຣາວເຊີນີ້.','The clock starts when you begin. Answers are saved in this browser.')}</p>${set.log?'<p>'+t('ຊຸດນີ້ບັນທຶກຈຳນວນຄັ້ງທີ່ອອກຈາກແຖບຂໍ້ສອບ.','This set counts tab exits.')+'</p>':''}${set.limit?'<p>'+t('ຈຳນວນຄັ້ງທີ່ສອບແລ້ວ','Attempts used')+' '+used+' / '+set.limit+'</p>':''}<div class="actions">${allowed?act('begin',t('ເລີ່ມສອບ','Begin test'),id,'primary'):t('ສອບຄົບຈຳນວນຄັ້ງທີ່ກຳນົດແລ້ວ','Attempt limit reached')}${act('close',t('ກັບຄືນ','Back'))}</div></div>`);
}
function begin(id){
  const set=data.sets.find(s=>s.id===id);
  if(!set||session.active||(set.limit&&session.results.filter(r=>r.setId===id).length>=set.limit))return;
  const items=set.ids.map(id=>data.questions.find(q=>q.id===id)).filter(Boolean).map(copy);
  if(!items.length)return;
  // เก็บชุดข้อสอบ ณ เวลาเริ่ม เพื่อให้การแก้คลังไม่เปลี่ยนคำตอบของรอบนี้
  for(const q of items)q.options=shuffle(q.options);
  session.active={id:uniqueId(),set:copy(set),items:set.shuffle?shuffle(items):items,index:0,answers:{},flags:{},deadline:Date.now()+set.minutes*60000,exits:0};
  saveSession();closeDialog();go('exam');
}
const hasAnswer = value => Array.isArray(value)?value.length>0:Boolean(String(value??'').trim());
function timerText(a){const seconds=Math.max(0,Math.ceil((a.deadline-Date.now())/1000));return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');}
function exam(){
  const a=session.active;if(!a)return empty(t('ຕອນນີ້ຍັງບໍ່ມີການສອບ. ເລືອກຊຸດຂໍ້ສອບຈາກເມນູດ້ານເທິງເພື່ອເລີ່ມ.','No active test. Choose a test from the library.'));
  const q=a.items[a.index],value=a.answers[q.id]??'',done=a.items.filter(item=>hasAnswer(a.answers[item.id])).length;
  const controls=q.type==='fill'?`<label class="field">${t('ຄຳຕອບ','Answer')}<input id="fill" autocomplete="off" value="${esc(value)}"></label>`:q.options.map(opt=>`<label class="choice"><input name="answer" type="${q.type==='multiple'?'checkbox':'radio'}" value="${esc(opt)}" ${(Array.isArray(value)?value.includes(opt):value===opt)?'checked':''}> ${esc(opt)}</label>`).join('');
  return `<div class="bar"><h2>${esc(setTitle(a.set))}</h2><span class="time" id="clock" aria-label="${t('ເວລາທີ່ເຫຼືອ','Time remaining')}">${timerText(a)}</span></div><div class="layout"><section class="panel stack"><div class="tags">${tag(skillName(q.skill)+' · '+q.level)}${act('flag',a.flags[q.id]?t('★ ເອົາເຄື່ອງໝາຍອອກ','★ Unflag'):t('☆ ໝາຍໄວ້ທົບທວນ','☆ Flag'))}</div><p class="meta">${t('ຄຳຖາມ','Question')} ${a.index+1} / ${a.items.length}</p>${q.passage?'<blockquote lang="en">'+esc(q.passage)+'</blockquote>':''}<h3 lang="en">${esc(q.prompt)}</h3>${q.type==='multiple'?'<p class="meta">'+t('ເລືອກທຸກຄຳຕອບທີ່ຖືກຕ້ອງ.','Select all correct answers.')+'</p>':''}<fieldset class="choices" aria-label="${t('ຄຳຕອບ','Answers')}">${controls}</fieldset><div class="actions"><button data-act="move" data-id="-1" ${a.index===0?'disabled':''}>${t('ຂໍ້ກ່ອນ','Previous')}</button>${a.index<a.items.length-1?act('move',t('ຂໍ້ຕໍ່ໄປ','Next'),'1','primary'):act('submit',t('ກວດຄືນແລະສົ່ງ','Review and submit'),'','primary')}</div></section><aside class="panel stack"><h3>${t('ໃບຄຳຕອບ','Answer sheet')}</h3><p id="done">${done} / ${a.items.length} ${t('ຂໍ້ທີ່ຕອບແລ້ວ','answered')}</p><progress id="progress" class="progress" max="${a.items.length}" value="${done}"></progress><div class="gridnums">${a.items.map((item,i)=>act('jump',String(i+1)+(a.flags[item.id]?' ★':''),i,(hasAnswer(a.answers[item.id])?'done ':'')+(i===a.index?'current':''))).join('')}</div>${act('submit',t('ສົ່ງຄຳຕອບ','Submit test'))}</aside></div>`;
}
function answer(value){
  const a=session.active;if(!a)return;if(checkDeadline())return;
  a.answers[a.items[a.index].id]=value;saveSession();
  const n=Object.values(a.answers).filter(hasAnswer).length;
  $('#done').textContent=n+' / '+a.items.length+' '+t('ຂໍ້ທີ່ຕອບແລ້ວ','answered');$('#progress').value=n;$('.gridnums .current').classList.toggle('done',hasAnswer(value));
}
const normalize = text => String(text).normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
function isCorrect(q,value){
  if(!hasAnswer(value))return false;
  if(q.type==='fill')return q.key.some(v=>normalize(v)===normalize(value));
  const chosen=Array.isArray(value)?value:[value];
  return chosen.length===q.key.length&&q.key.every(v=>chosen.includes(v));
}
function finish(timedOut=false){
  const a=session.active;if(!a)return;
  const rows=a.items.map(q=>({q,value:a.answers[q.id]??'',ok:isCorrect(q,a.answers[q.id])}));
  const score=rows.filter(r=>r.ok).length;
  const result={id:a.id,setId:a.set.id,title:a.set.title,en:a.set.en,level:a.set.level,pass:a.set.pass,at:Date.now(),score,rows,timedOut,exits:a.set.log?a.exits:null};
  // บันทึกผลและล้างรอบที่กำลังทำพร้อมกันในค่าเดียว
  session={active:null,results:[result,...session.results]};saveSession();wrongOnly=false;closeDialog();go('result/'+result.id);
}
function checkDeadline(){if(session.active&&Date.now()>=session.active.deadline){finish(true);return true;}return false;}
function resultPage(id){
  const r=session.results.find(x=>x.id===id);if(!r)return empty(t('ບໍ່ພົບຜົນສອບ.','Result unavailable.'));
  const pct=Math.round(r.score*100/r.rows.length);
  const breakdown=skills.map(s=>[s,r.rows.filter(x=>x.q.skill===s)]).filter(([,rows])=>rows.length);
  return `<div class="bar"><h2>${t('ຜົນການສອບ','Test result')}</h2><a class="btn" href="#library">${t('ຊຸດຂໍ້ສອບ','Test library')}</a></div><section class="hero"><div><p>${esc(setTitle(r))}</p><div class="score">${r.score} / ${r.rows.length}</div><h3>${pct}% · ${r.score*100>=r.pass*r.rows.length?t('ຜ່ານ','Passed'):t('ຍັງບໍ່ຜ່ານ','Below pass mark')}</h3><p>${t('ລະດັບຂອງບົດຝຶກ','Practice content level')} ${esc(r.level)} · ${t('ເກນຜ່ານ','Pass mark')} ${r.pass}%</p></div><div class="stack">${breakdown.map(([s,rows])=>`<div>${esc(skillName(s))} · ${rows.filter(x=>x.ok).length}/${rows.length}<progress class="progress" value="${rows.filter(x=>x.ok).length}" max="${rows.length}"></progress></div>`).join('')}${r.timedOut?'<p>'+t('ສົ່ງຄຳຕອບອັດຕະໂນມັດເມື່ອໝົດເວລາ.','Submitted when time expired.')+'</p>':''}${r.exits!==null?'<p>'+t('ຈຳນວນຄັ້ງທີ່ອອກຈາກແຖບຂໍ້ສອບ','Tab exits')+' '+r.exits+'</p>':''}</div></section><div class="bar"><h2>${t('ທົບທວນຄຳຕອບ','Answer review')}</h2><label class="checkline"><input id="wrongOnly" type="checkbox" ${wrongOnly?'checked':''}>${t('ສະແດງສະເພາະຂໍ້ທີ່ຕອບຜິດ','Incorrect only')}</label></div><div class="stack">${r.rows.map((row,i)=>wrongOnly&&row.ok?'':`<article class="panel stack"><p class="${row.ok?'correct':'wrong'}">${i+1} · ${row.ok?t('ຕອບຖືກ','Correct'):t('ຕອບຜິດ','Incorrect')}</p>${row.q.passage?'<blockquote>'+esc(row.q.passage)+'</blockquote>':''}<h3>${esc(row.q.prompt)}</h3><p>${t('ຄຳຕອບຂອງເຈົ້າ','Your answer')} · ${esc((Array.isArray(row.value)?row.value.join(', '):row.value)||t('ບໍ່ໄດ້ຕອບ','Blank'))}</p><p>${t('ຄຳຕອບທີ່ຖືກ','Answer key')} · ${row.q.key.map(esc).join(' / ')}</p><p class="muted">${esc(explanationText(row.q))}</p></article>`).join('')||(empty(t('ເຈົ້າຕອບຖືກທຸກຂໍ້.','All answers were correct.')))}</div>`;
}
function historyPage(){return `<div class="bar"><h2>${t('ຜົນສອບຂອງຂ້ອຍ','My results')}</h2></div><div class="stack">${session.results.map(r=>`<article class="panel flex flex-wrap items-center justify-between gap-2"><div><h3>${esc(setTitle(r))}</h3><p class="meta">${new Date(r.at).toLocaleString(lang==='lo'?'lo-LA':'en-GB')} · ${r.score}/${r.rows.length}</p></div><a class="btn" href="#result/${r.id}">${t('ທົບທວນ','Review')}</a></article>`).join('')||empty(t('ຜົນສອບຈະປາກົດຢູ່ນີ້ຫຼັງຈາກສົ່ງຄຳຕອບ.','Your results will appear here after you submit a test.'))}</div>`;}
function bankRows(){
  const query=filters.search.trim().toLowerCase();
  return data.questions.filter(q=>[q.prompt,q.level,q.skill,skillName(q.skill)].join(' ').toLowerCase().includes(query)).map(q=>`<tr><td lang="en">${esc(q.prompt)}</td><td>${esc(skillName(q.skill))}</td><td>${q.level}</td><td>${act('edit',t('ແກ້ໄຂ','Edit'),q.id)}</td></tr>`).join('')||`<tr><td colspan="4">${t('ບໍ່ພົບຄຳຖາມທີ່ຄົ້ນຫາ.','No matching questions.')}</td></tr>`;
}
function studio(){
  return `<div class="bar"><div><h2>${t('ຫ້ອງຄູ','Teacher studio')}</h2><p class="muted">${t('ຄຳຖາມທີ່ແກ້ໄຂຈະຖືກເກັບໄວ້ໃນເຄື່ອງນີ້. ທຸກຄົນທີ່ໃຊ້ບຣາວເຊີນີ້ສາມາດເບິ່ງຄຳຕອບທີ່ຖືກໄດ້.','Local editor. Anyone using this browser can view the answer keys.')}</p></div><div class="actions">${act('new-q',t('ເພີ່ມຄຳຖາມ','Add question'))}${act('new-set',t('ສ້າງຊຸດຂໍ້ສອບ','Build test'),'','primary')}</div></div><section class="panel"><div class="bar"><h3>${t('ຄັງຄຳຖາມ','Question bank')} (${data.questions.length})</h3><input id="search" aria-label="${t('ຄົ້ນຫາ','Search')}" placeholder="${t('ຄົ້ນຫາຄຳຖາມ, ທັກສະ ຫຼື ລະດັບ','Search question, skill or level')}" value="${esc(filters.search)}"></div><div class="tablewrap"><table><thead><tr><th>${t('ຄຳຖາມ','Question')}</th><th>${t('ທັກສະ','Skill')}</th><th>CEFR</th><th>${t('ຈັດການ','Manage')}</th></tr></thead><tbody id="bankRows">${bankRows()}</tbody></table></div></section>`;
}
const field=(label,html)=>`<label class="field">${esc(label)}${html}</label>`;
const input=(name,value='',attrs='')=>`<input name="${name}" value="${esc(value)}" ${attrs}>`;
const area=(name,value='',attrs='')=>`<textarea name="${name}" ${attrs}>${esc(value)}</textarea>`;
function questionEditor(id){
  const q=data.questions.find(x=>x.id===id)||{skill:'Grammar',level:'A1',type:'single',options:[],key:[]};
  dialog(`<form id="qForm" data-id="${esc(id||'')}"><h2>${id?t('ແກ້ໄຂຄຳຖາມ','Edit question'):t('ເພີ່ມຄຳຖາມ','New question')}</h2>
    ${field(t('ທັກສະ','Skill'),selector('skill',skills,q.skill,'',skillName))}${field('CEFR',selector('level',levels,q.level,''))}
    ${field(t('ຮູບແບບ','Format'),selector('type',['single','multiple','fill'],q.type,'',v=>({single:t('ເລືອກຄຳຕອບດຽວ','Single choice'),multiple:t('ເລືອກຫຼາຍຄຳຕອບ','Multiple choice'),fill:t('ຕື່ມຄຳໃສ່ບ່ອນຫວ່າງ','Fill in the blank')})[v]))}
    ${field(t('ຄຳຖາມ','Prompt'),area('prompt',q.prompt,'required maxlength="1400"'))}
    ${field(t('ບົດອ່ານ ຫຼື ບົດສຳລັບຟັງ (ຖ້າມີ)','Passage / audio script (optional)'),area('passage',q.passage,'maxlength="12000"'))}
    ${field(t('ຕົວເລືອກ ແຖວລະໜຶ່ງຄຳຕອບ (ປະຫວ່າງຖ້າເປັນຂໍ້ຕື່ມຄຳ)','Choices, one per line (leave blank for fill-in)'),area('options',q.options.join('\n')))}
    ${field(t('ຄຳຕອບທີ່ຖືກ ແຖວລະໜຶ່ງຄຳຕອບ','Correct answers, one per line'),area('key',q.key.join('\n'),'required'))}
    ${field(t('ຄຳອະທິບາຍ','Explanation'),area('explanation',explanationText(q),'required maxlength="2000"'))}
    <p role="alert" class="wrong" id="formError"></p><div class="actions spaced"><button class="primary">${t('ບັນທຶກ','Save')}</button>${act('close',t('ຍົກເລີກ','Cancel'))}${id?act('delete-q',t('ລຶບຄຳຖາມ','Delete question'),id):''}</div></form>`);
}
function saveQuestion(form){
  const f=new FormData(form), str=k=>String(f.get(k)||'').trim(), lines=k=>str(k).split(/\r?\n/).map(v=>v.trim()).filter(Boolean);
  const id=form.dataset.id||uniqueId(), type=str('type'), options=type==='fill'?[]:lines('options'), key=lines('key');
  const existing=data.questions.find(q=>q.id===id);
  if(!str('prompt')||!str('explanation')||!key.length||(type==='single'&&key.length!==1)||(type==='multiple'&&key.length<2)||new Set(key).size!==key.length||(type!=='fill'&&(options.length<2||new Set(options).size!==options.length||key.some(v=>!options.includes(v))))){
    $('#formError').textContent=t('ກວດຄືນຄຳຖາມແລະຄຳຕອບ. ຕົວເລືອກຕ້ອງບໍ່ຊ້ຳກັນ ແລະຕ້ອງມີຄຳຕອບທີ່ຖືກຄົບທຸກຂໍ້. ຂໍ້ທີ່ໃຫ້ເລືອກຫຼາຍຄຳຕອບຕ້ອງມີຄຳຕອບຖືກຢ່າງໜ້ອຍສອງຄຳຕອບ.','Check the prompt and key. Use distinct choices, match each key to a choice, and give at least two keys for multiple choice.');return;
  }
  if(str('skill')==='Listening'&&data.sets.some(s=>s.ids.includes(id))){$('#formError').textContent=t('ຊຸດຂໍ້ສອບທີ່ເປີດໃຊ້ຢູ່ຮອງຮັບສະເພາະຄຳຖາມແບບຂຽນ.','Published sets currently support written questions only.');return;}
  const q={id,skill:str('skill'),level:str('level'),type,prompt:str('prompt'),passage:str('passage'),explanation:str('explanation'),options,key};
  if (lang === 'lo') {
    q.explanationLo = q.explanation;
    if (existing) q.explanation = existing.explanation;
  } else if (existing && existing.explanation !== q.explanation) {
    q.explanationLo = '';
  }
  if(existing)Object.assign(existing,q);else data.questions.push(q);
  data.sets.filter(s=>s.ids.includes(id)).forEach(s=>Object.assign(s,setMeta(s.ids)));
  persistCatalog();closeDialog();render();notify(t('ບັນທຶກຄຳຖາມແລ້ວ.','Question saved.'));
}
function deleteQuestion(id){
  if(data.sets.some(s=>s.ids.includes(id))){$('#formError').textContent=t('ເອົາຄຳຖາມນີ້ອອກຈາກຊຸດຂໍ້ສອບກ່ອນລຶບ.','Remove this question from its tests before deleting it.');return;}
  dialog(`<div class="stack"><h3>${t('ລຶບຄຳຖາມນີ້ອອກຈາກຄັງໃນເຄື່ອງນີ້ບໍ?','Delete this question from the local bank?')}</h3><p>${esc(data.questions.find(q=>q.id===id)?.prompt)}</p><div class="actions">${act('confirm-delete',t('ລຶບຄຳຖາມ','Delete question'),id)}${act('close',t('ຍົກເລີກ','Cancel'))}</div></div>`);
}
function setMeta(ids){
  const selected=data.questions.filter(q=>ids.includes(q.id)), ranges=levels.filter(v=>selected.some(q=>q.level===v));
  const skillsUsed=[...new Set(selected.map(q=>q.skill))];
  return {skill:skillsUsed.length===1?skillsUsed[0]:'Mixed',level:ranges.length>1?ranges[0]+'–'+ranges.at(-1):ranges[0]};
}
function setEditor(id=''){
  const s=data.sets.find(set=>set.id===id)||{title:'',minutes:10,pass:70,limit:0,shuffle:true,log:false,ids:[]};
  dialog(`<form id="setForm" data-id="${esc(id)}"><h2>${id?t('ແກ້ໄຂຊຸດຂໍ້ສອບ','Edit test'):t('ສ້າງຊຸດຂໍ້ສອບ','Build test')}</h2>
    ${field(t('ຊື່ຊຸດຂໍ້ສອບ','Test title'),input('title',laoSetTitle(s),'required maxlength="100"'))}
    ${field(t('ຊື່ພາສາອັງກິດ (ຖ້າມີ)','English title (optional)'),input('en',s.en,'maxlength="100"'))}
    ${field(t('ເວລາສອບ (ນາທີ)','Time limit (minutes)'),input('minutes',s.minutes,'type="number" min="1" max="240" required'))}
    ${field(t('ເກນຜ່ານ (%)','Pass mark (%)'),input('pass',s.pass,'type="number" min="0" max="100" required'))}
    ${field(t('ຈຳນວນຄັ້ງທີ່ສອບໄດ້ (0 = ບໍ່ຈຳກັດ)','Maximum attempts (0 = unlimited)'),input('limit',s.limit,'type="number" min="0" max="100" required'))}
    <label class="checkline"><input name="shuffle" type="checkbox" ${s.shuffle?'checked':''}>${t('ສັບລຳດັບຄຳຖາມ','Shuffle questions')}</label>
    <label class="checkline"><input name="log" type="checkbox" ${s.log?'checked':''}>${t('ນັບຈຳນວນຄັ້ງທີ່ອອກຈາກແຖບຂໍ້ສອບ','Count tab exits')}</label>
    <div class="bar"><h3>${t('ເລືອກຄຳຖາມ','Select questions')}</h3></div><div class="filters">${selector('pickSkill',skills.slice(0,3),'',t('ທຸກທັກສະ','All skills'),skillName)}${selector('pickLevel',levels,'',t('ທຸກລະດັບ','All levels'))}</div>
    <div class="actions spaced">${field(t('ຈຳນວນຂໍ້ທີ່ຈະສຸ່ມ','Number to draw'),input('draw',3,'type="number" min="1" max="500"'))}${act('draw',t('ສຸ່ມຂໍ້ໃໝ່ແທນຂໍ້ທີ່ເລືອກໄວ້','Replace selection with random draw'))}</div>
    <div class="picklist">${data.questions.filter(q=>q.skill!=='Listening').map(q=>`<label data-s="${q.skill}" data-l="${q.level}"><input name="ids" type="checkbox" value="${esc(q.id)}" ${s.ids.includes(q.id)?'checked':''}> ${q.level} · ${esc(q.prompt)}</label>`).join('')}</div>
    <p id="formError" role="alert" class="wrong"></p><div class="actions spaced"><button class="primary">${t('ບັນທຶກຊຸດຂໍ້ສອບ','Save test')}</button>${act('close',t('ຍົກເລີກ','Cancel'))}</div></form>`);
}
function pickRows(){
  const form=$('#setForm');if(!form)return [];
  const {pickSkill,pickLevel}=form.elements;
  return [...form.querySelectorAll('.picklist label')].filter(row=>{
    row.hidden=Boolean((pickSkill.value&&pickSkill.value!==row.dataset.s)||(pickLevel.value&&pickLevel.value!==row.dataset.l));return !row.hidden;
  });
}
function saveSet(form){
  const f=new FormData(form), ids=f.getAll('ids'), title=f.get('title').trim();
  if(!ids.length||!title){$('#formError').textContent=t('ຕັ້ງຊື່ຊຸດຂໍ້ສອບ ແລ້ວເລືອກຢ່າງໜ້ອຍໜຶ່ງຄຳຖາມ.','Enter a title and choose at least one question.');return;}
  const id=form.dataset.id||uniqueId(), s={id,ids,title,en:f.get('en').trim(),...setMeta(ids),minutes:Number(f.get('minutes')),pass:Number(f.get('pass')),limit:Number(f.get('limit')),log:f.has('log'),shuffle:f.has('shuffle')};
  const existing=data.sets.find(x=>x.id===id);if(existing)Object.assign(existing,s);else data.sets.unshift(s);
  persistCatalog();closeDialog();go('library');notify(t('ບັນທຶກຊຸດຂໍ້ສອບແລ້ວ.','Test saved.'));
}
function render(){
  if(checkDeadline())return;nav();
  const [page,id]=locationParts();
  let html;
  if(page==='studio')html=studio()+`<section class="panel spaced"><h3>${t('ຈັດການຊຸດຂໍ້ສອບ','Manage tests')}</h3><div class="tablewrap"><table><tbody>${data.sets.map(s=>`<tr><td>${esc(setTitle(s))}</td><td>${s.ids.length} ${t('ຂໍ້','questions')}</td><td>${act('edit-set',t('ແກ້ໄຂ','Edit'),s.id)}</td></tr>`).join('')}</tbody></table></div></section>`;
  else if(page==='history')html=historyPage();
  else if(page==='result')html=resultPage(id);
  else if(page==='exam')html=exam();
  else html=library();
  $('#app').innerHTML=html;
}
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-act]');if(!button)return;
  event.preventDefault();if(checkDeadline())return;
  const {act:action,id}=button.dataset,a=session.active;
  switch(action){
    case 'browse':$('#sets').scrollIntoView();break;
    case 'start':startInfo(id);break;
    case 'begin':begin(id);break;
    case 'resume':closeDialog();go('exam');break;
    case 'close':closeDialog();break;
    case 'move':case 'jump':if(a){a.index=Math.max(0,Math.min(a.items.length-1,action==='jump'?Number(id):a.index+Number(id)));saveSession();render();}break;
    case 'flag':if(a){const key=a.items[a.index].id;a.flags[key]=!a.flags[key];saveSession();render();}break;
    case 'submit':if(a){const remaining=a.items.filter(q=>!hasAnswer(a.answers[q.id])).length;dialog(`<div class="stack"><h2>${t('ຢືນຢັນສົ່ງຄຳຕອບບໍ?','Submit your answers?')}</h2><p>${t('ຈຳນວນຂໍ້ທີ່ຍັງບໍ່ໄດ້ຕອບ','Unanswered questions')} · ${remaining} / ${a.items.length}</p><div class="actions">${act('finish',t('ສົ່ງແລະເບິ່ງຜົນສອບ','Submit and view result'),'','primary')}${act('close',t('ກັບໄປເຮັດຕໍ່','Keep working'))}</div></div>`);}break;
    case 'finish':finish();break;
    case 'new-q':case 'edit':questionEditor(id);break;
    case 'delete-q':deleteQuestion(id);break;
    case 'confirm-delete':data.questions=data.questions.filter(q=>q.id!==id);persistCatalog();closeDialog();render();break;
    case 'new-set':case 'edit-set':setEditor(id);break;
    case 'draw':{
      const form=$('#setForm'),rows=pickRows(),n=Number(form.elements.draw.value);
      if(!Number.isInteger(n)||n<1||n>rows.length){$('#formError').textContent=t('ຈຳນວນຂໍ້ທີ່ສຸ່ມໄດ້','Available questions')+' · '+rows.length;break;}
      form.querySelectorAll('[name=ids]').forEach(el=>el.checked=false);
      shuffle(rows).slice(0,n).forEach(row=>row.querySelector('input').checked=true);$('#formError').textContent='';break;
    }
  }
});
document.addEventListener('input',event=>{
  if(event.target.id==='fill')answer(event.target.value);
  if(event.target.id==='search'){filters.search=event.target.value;$('#bankRows').innerHTML=bankRows();}
});
document.addEventListener('change',event=>{
  const el=event.target;
  if(el.name==='answer'){answer(el.type==='checkbox'?[...document.querySelectorAll('[name=answer]:checked')].map(x=>x.value):el.value);return;}
  if(el.closest('#sets .filters')){filters[el.name]=el.value;render();}
  if(el.id==='wrongOnly'){wrongOnly=el.checked;render();}
  if(el.name==='pickSkill'||el.name==='pickLevel')pickRows();
});
document.addEventListener('submit',event=>{
  event.preventDefault();if(checkDeadline())return;
  if(event.target.id==='qForm')saveQuestion(event.target);
  if(event.target.id==='setForm')saveSet(event.target);
});
$('#lang').onclick=()=>{lang=lang==='lo'?'en':'lo';write('lang',lang);render();};
$('#theme').onclick=()=>{dark=!dark;write('dark',dark);nav();};
window.addEventListener('hashchange',()=>{closeDialog();wrongOnly=false;render();window.scrollTo(0,0);});
document.addEventListener('visibilitychange',()=>{
  if(checkDeadline())return;
  const a=session.active;
  if(a&&a.set.log&&document.hidden&&locationParts()[0]==='exam'){a.exits++;saveSession();}
});
// นับจากเวลาสิ้นสุดที่บันทึกไว้ เพื่อให้ปิดหน้าแล้วกลับมาทำต่อได้
setInterval(()=>{if(checkDeadline())return;if(session.active&&$('#clock'))$('#clock').textContent=timerText(session.active);},500);
render();
if(storageIssue)notify(t('ບຣາວເຊີບັນທຶກຂໍ້ມູນບໍ່ໄດ້.','Browser storage is unavailable.'));
