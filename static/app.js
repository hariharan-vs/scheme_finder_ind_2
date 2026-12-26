(() => {
'use strict';
const $ = id => document.getElementById(id);
const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));

const OCC = [['farmer','Farmer','விவசாயி'],['student','Student','மாணவர்'],['worker','Daily-wage / unorganised worker','தினக்கூலி / அமைப்புசாரா தொழிலாளி'],['self_employed','Shop / small business owner','கடை / சிறு தொழில் உரிமையாளர்'],['entrepreneur','Starting a new business','புதிய தொழில் தொடங்குபவர்'],['salaried','Salaried employee','சம்பளப் பணியாளர்'],['unemployed','Looking for a job','வேலை தேடுபவர்'],['homemaker','Homemaker','இல்லத்தரசி'],['vendor','Street vendor','தெருவோர வியாபாரி'],['artisan','Artisan / craftsperson','கைவினைஞர்'],['retired','Retired / senior citizen','ஓய்வு பெற்றவர்']];
const GEN = [['female','Female','பெண்'],['male','Male','ஆண்'],['other','Other','மற்றவை']];
const CAT = [['General','General / OC','பொது / OC'],['OBC','OBC / BC / MBC','BC / MBC / OBC'],['SC','SC','SC (ஆதிதிராவிடர்)'],['ST','ST','ST (பழங்குடியினர்)']];
const INC = [[100000,'Up to ₹1 lakh','₹1 லட்சம் வரை'],[150000,'₹1–2.5 lakh','₹1–2.5 லட்சம்'],[350000,'₹2.5–5 lakh','₹2.5–5 லட்சம்'],[650000,'₹5–8 lakh','₹5–8 லட்சம்'],[1000000,'Above ₹8 lakh','₹8 லட்சத்துக்கு மேல்']];
const FLG = [['disability','Disability in my family','குடும்பத்தில் மாற்றுத்திறனாளி உள்ளார்'],['bpl','BPL / priority ration card','BPL / முன்னுரிமை குடும்ப அட்டை'],['pregnant','Pregnant / new mother','கர்ப்பிணி / புதிய தாய்'],['no_house','No pucca house of my own','சொந்த பக்கா வீடு இல்லை'],['girl_child','Girl child under 10','10 வயதுக்குக் கீழ் பெண் குழந்தை'],['widow','Widow','விதவை'],['rural','Live in a village','கிராமத்தில் வசிக்கிறேன்'],['land','Own farmland','விவசாய நிலம் உள்ளது'],['minority','Minority community','சிறுபான்மை சமூகம்']];
const CATS = {agri:['Agriculture','விவசாயம்','🌾'],health:['Health','சுகாதாரம்','🏥'],edu:['Education','கல்வி','🎓'],housing:['Housing & Energy','வீடு & எரிசக்தி','🏠'],women:['Women & Child','பெண்கள் & குழந்தைகள்','👩‍👧'],jobs:['Jobs & Skills','வேலை & திறன்','💼'],biz:['Business & Loans','தொழில் & கடன்','🏪'],social:['Pensions & Welfare','ஓய்வூதியம் & நலன்','🤝'],fin:['Banking & Insurance','வங்கி & காப்பீடு','🏦']};
const POP = ['Tamil Nadu','Kerala','Karnataka','Andhra Pradesh','Telangana','Maharashtra','Uttar Pradesh','Delhi'];

const T = {
 en:{ui:{brandSub:'Government Scheme Assistant',eyebrow:'FREE · PRIVATE · NO LOGIN',title:'Find the government schemes made for you',lead:'Answer a few simple questions in English, Tamil or Tanglish. We match you with Central and State schemes and link you to the official application page.',cta:'Start in 1 minute →',cta2:'Or describe yourself',tr1:'Official government links only',tr2:'Your answers are never stored',tr3:'Works in English, தமிழ் & Tanglish',st1:'schemes',st2:'states & UTs',st3:'languages',botName:'SchemeFinder Assistant',botSub:'Online · replies instantly',disc:'SchemeFinder gives indicative guidance only. Eligibility rules change – always confirm on the official website before applying. Your answers stay in your browser session and are not stored. Voice input uses the speech service built into your browser.'},
  send:'Send',skip:'Skip',done:'Done',none:'None of these',other:'Other state…',start:'Start questions',describe:'Describe myself',
  step:(n,t)=>`Question ${n} of ${t}`,ready:'Ready',
  hello:'Namaste! 🙏 I will help you find government schemes. Tap “Start questions”, or just type about yourself in English, Tamil or Tanglish – for example “naan oru vivasayi, 45 vayasu”.',
  q:{state:'Which state do you live in?',age:'How old are you? Type your age.',gender:'What is your gender?',occupation:'What do you do for a living?',category:'Which social category do you belong to?',income:'What is your yearly family income? Tap a range or type it (e.g. 2 lakh or 200000).',flags:'Do any of these apply to you? Select all that apply, then tap Done.'},
  ph:{num:'Type your age…',income:'e.g. 2 lakh / 200000…',def:'Type here (English / தமிழ் / Tanglish)…'},
  got:'Got it → ',nope:"Sorry, I couldn't understand that. Please tap an option or try different words.",fin:'Great, I have what I need. Finding your schemes…',err:'Something went wrong. Please try again.',
  eyebrowR:'YOUR RESULTS',found:'schemes found',likelyS:'likely eligible',maybeS:'to confirm',print:'Print / Save PDF',restart:'Start over',search:'Search schemes, e.g. pension, loan, scholarship…',
  all:'All',likely:'Likely eligible',maybe:'To confirm',saved:'Saved',check:'Please confirm:',official:'Apply on official site ↗',central:'Central',why:'Why this matches',
  allMatch:'All criteria matched',confirmN:n=>`${n} detail${n>1?'s':''} to confirm`,save:'Save',
  noRes:'No schemes found here. Try another filter or start over.',
  f:{state:'State',age:'Age',gender:'Gender',income:'Income',category:'Category',occupation:'Occupation'},x:{me:'Me',details:'Details',elig:'Who can apply',docs:'Documents to keep ready',docNote:'Indicative list – the office may ask for more. Confirm on the official site.',ready:(n,t)=>`${n} of ${t} ready`,steps:'How to apply',help:'Need help applying?',source:'Official source',updated:'Data updated',linkOk:'Link verified on',share:'💬 Share on WhatsApp',shareHead:'Government schemes that may suit',shareFoot:'Find yours on SchemeFinder (confirm eligibility on the official site):',close:'Close',addp:'+ Family member',whoQ:'Who would you like to check schemes for?',cancel:'Cancel',prefill:'I have reused your state, category and income. Just a few details about this person.',mic:'Speak',listening:'Listening… speak now',micDenied:'Microphone access was blocked. Please allow it in your browser, or type instead.',noSpeech:"I didn't hear anything. Tap the mic and try again.",micErr:'Voice input is not working right now. Please type instead.'}},
 ta:{ui:{brandSub:'அரசுத் திட்ட உதவியாளர்',eyebrow:'இலவசம் · தனியுரிமை · உள்நுழைவு தேவையில்லை',title:'உங்களுக்கான அரசுத் திட்டங்களைக் கண்டறியுங்கள்',lead:'தமிழ், ஆங்கிலம் அல்லது தங்கிலீஷில் சில எளிய கேள்விகளுக்குப் பதிலளியுங்கள். மத்திய, மாநிலத் திட்டங்களைப் பொருத்தி, அதிகாரப்பூர்வ விண்ணப்பப் பக்கத்தை இணைக்கிறோம்.',cta:'1 நிமிடத்தில் தொடங்கு →',cta2:'அல்லது உங்களைப் பற்றி எழுதுங்கள்',tr1:'அதிகாரப்பூர்வ அரசு இணைப்புகள் மட்டும்',tr2:'உங்கள் பதில்கள் சேமிக்கப்படாது',tr3:'தமிழ், English & Tanglish ஆதரவு',st1:'திட்டங்கள்',st2:'மாநிலங்கள் & UT',st3:'மொழிகள்',botName:'SchemeFinder உதவியாளர்',botSub:'ஆன்லைனில் · உடனே பதில்',disc:'SchemeFinder வழிகாட்டுதல் மட்டுமே. தகுதி விதிகள் மாறக்கூடும் – விண்ணப்பிக்கும் முன் அதிகாரப்பூர்வ இணையதளத்தில் உறுதி செய்யவும். உங்கள் பதில்கள் உலாவியிலேயே இருக்கும்; சேமிக்கப்படுவதில்லை. குரல் உள்ளீடு உங்கள் உலாவியின் பேச்சு சேவையைப் பயன்படுத்துகிறது.'},
  send:'அனுப்பு',skip:'தவிர்',done:'முடிந்தது',none:'எதுவும் இல்லை',other:'வேறு மாநிலம்…',start:'கேள்விகளைத் தொடங்கு',describe:'என்னைப் பற்றி எழுதுகிறேன்',
  step:(n,t)=>`கேள்வி ${n} / ${t}`,ready:'தயார்',
  hello:'வணக்கம்! 🙏 அரசுத் திட்டங்களைக் கண்டறிய உதவுகிறேன். “கேள்விகளைத் தொடங்கு” அழுத்தவும், அல்லது தமிழ் / ஆங்கிலம் / தங்கிலீஷில் உங்களைப் பற்றி எழுதவும் – எ.கா. “naan oru vivasayi, 45 vayasu”.',
  q:{state:'நீங்கள் எந்த மாநிலத்தில் வசிக்கிறீர்கள்?',age:'உங்கள் வயது என்ன? எண்ணைத் தட்டச்சு செய்யவும்.',gender:'உங்கள் பாலினம் என்ன?',occupation:'உங்கள் தொழில் என்ன?',category:'உங்கள் சமூகப் பிரிவு என்ன?',income:'உங்கள் குடும்ப ஆண்டு வருமானம் என்ன? வரம்பைத் தேர்வு செய்யவும் அல்லது தட்டச்சு செய்யவும் (எ.கா. 2 லட்சம்).',flags:'இவற்றில் ஏதேனும் பொருந்துமா? பொருந்துபவற்றைத் தேர்ந்து “முடிந்தது” அழுத்தவும்.'},
  ph:{num:'வயதைத் தட்டச்சு செய்யவும்…',income:'எ.கா. 2 லட்சம் / 200000…',def:'இங்கே தட்டச்சு செய்யவும் (தமிழ் / English / Tanglish)…'},
  got:'புரிந்தது → ',nope:'மன்னிக்கவும், புரியவில்லை. விருப்பத்தைத் தொடவும் அல்லது வேறு வார்த்தைகளில் எழுதவும்.',fin:'நன்றி! உங்களுக்கான திட்டங்களைத் தேடுகிறேன்…',err:'ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்.',
  eyebrowR:'உங்கள் முடிவுகள்',found:'திட்டங்கள் கிடைத்தன',likelyS:'தகுதி இருக்கலாம்',maybeS:'உறுதி செய்ய',print:'அச்சிடு / PDF',restart:'மீண்டும் தொடங்கு',search:'திட்டங்களைத் தேடு – ஓய்வூதியம், கடன், உதவித்தொகை…',
  all:'அனைத்தும்',likely:'தகுதி இருக்கலாம்',maybe:'உறுதி செய்ய',saved:'சேமித்தவை',check:'உறுதி செய்யவும்:',official:'அதிகாரப்பூர்வ தளத்தில் விண்ணப்பி ↗',central:'மத்திய அரசு',why:'ஏன் பொருந்துகிறது',
  allMatch:'அனைத்துத் தகுதிகளும் பொருந்துகின்றன',confirmN:n=>`${n} விவரம் உறுதி செய்ய`,save:'சேமி',
  noRes:'திட்டங்கள் இல்லை. வேறு வடிகட்டியை முயலவும் அல்லது மீண்டும் தொடங்கவும்.',
  f:{state:'மாநிலம்',age:'வயது',gender:'பாலினம்',income:'வருமானம்',category:'பிரிவு',occupation:'தொழில்'},x:{me:'நான்',details:'விவரங்கள்',elig:'யார் விண்ணப்பிக்கலாம்',docs:'தயாராக வைத்திருக்க வேண்டிய ஆவணங்கள்',docNote:'இது குறிப்புப் பட்டியல் மட்டுமே – அலுவலகம் கூடுதல் ஆவணங்கள் கேட்கலாம். அதிகாரப்பூர்வ தளத்தில் உறுதி செய்யவும்.',ready:(n,t)=>`${n} / ${t} தயார்`,steps:'எப்படி விண்ணப்பிப்பது',help:'விண்ணப்பிக்க உதவி வேண்டுமா?',source:'அதிகாரப்பூர்வ மூலம்',updated:'தகவல் புதுப்பிப்பு',linkOk:'இணைப்பு சரிபார்க்கப்பட்டது',share:'💬 WhatsApp-ல் பகிர்',shareHead:'உங்களுக்குப் பொருந்தக்கூடிய அரசுத் திட்டங்கள்',shareFoot:'SchemeFinder-ல் உங்களுக்கானவற்றைக் கண்டறியுங்கள் (தகுதியை அதிகாரப்பூர்வ தளத்தில் உறுதி செய்யவும்):',close:'மூடு',addp:'+ குடும்ப உறுப்பினர்',whoQ:'யாருக்கான திட்டங்களைப் பார்க்க விரும்புகிறீர்கள்?',cancel:'ரத்து',prefill:'உங்கள் மாநிலம், பிரிவு, வருமானத்தை மீண்டும் பயன்படுத்தியுள்ளேன். இவரைப் பற்றி சில விவரங்கள் மட்டும்.',mic:'பேசு',listening:'கேட்கிறேன்… இப்போது பேசுங்கள்',micDenied:'மைக்ரோபோன் அனுமதி மறுக்கப்பட்டது. உலாவியில் அனுமதி அளிக்கவும் அல்லது தட்டச்சு செய்யவும்.',noSpeech:'எதுவும் கேட்கவில்லை. மைக்கைத் தொட்டு மீண்டும் முயலவும்.',micErr:'குரல் உள்ளீடு தற்போது வேலை செய்யவில்லை. தட்டச்சு செய்யவும்.'}}
};
const Q = [{k:'state',t:'select'},{k:'age',t:'num'},{k:'gender',t:'choice',o:GEN},{k:'occupation',t:'choice',o:OCC},{k:'category',t:'choice',o:CAT},{k:'income',t:'income',o:INC},{k:'flags',t:'multi',o:FLG}];
const SIMPLE = ['state','age','gender','income','category','occupation'];

let L = 'en', profile = {flags: []}, skipped = new Set(), states = [], results = [], saved = new Set();
let filt = {cat:'all', tab:'all', q:''}, started = false, busy = false, seq = 0, stack = [];
let people = [], cur = 0, rel = null;
const chat = $('chat'), controls = $('controls'), input = $('input');
const pick = row => L === 'ta' ? row[2] : row[1];
const lookup = (arr, v) => { const r = arr.find(x => x[0] === v); return r ? pick(r) : String(v); };
const clone = o => JSON.parse(JSON.stringify(o));
const scrollChat = () => { chat.scrollTop = chat.scrollHeight; };

function botSay(text) { const r = h('div', 'row bot'); r.append(h('div', 'av', '🇮🇳'), h('div', 'msg', text)); chat.appendChild(r); scrollChat(); }
function userSay(text) { const r = h('div', 'row user'); r.append(h('div', 'msg', text)); chat.appendChild(r); scrollChat(); }
function typing() { const r = h('div', 'row bot typing'); r.append(h('div', 'av', '🇮🇳')); const m = h('div', 'msg'); m.append(h('i'), h('i'), h('i')); r.append(m); chat.appendChild(r); scrollChat(); return r; }

const isDone = q => q.k === 'flags' ? !!profile.flags_done : (profile[q.k] !== undefined || skipped.has(q.k));
const nextQ = () => Q.find(q => !isDone(q)) || null;

function label(k, v) {
  switch (k) {
    case 'gender': return lookup(GEN, v);
    case 'occupation': return lookup(OCC, v);
    case 'category': return lookup(CAT, v);
    case 'income': return '₹' + Number(v).toLocaleString('en-IN');
    case 'flags': return v.map(x => lookup(FLG, x)).join(', ');
    default: return String(v);
  }
}

function updateProgress() {
  const total = Q.length, done = Q.filter(isDone).length;
  $('pfill').style.width = Math.round(done / total * 100) + '%';
  $('pbar').setAttribute('aria-valuenow', done);
  $('pstep').textContent = started ? T[L].step(Math.min(done + 1, total), total) : T[L].ready;
  $('ppct').textContent = Math.round(done / total * 100) + '%';
  $('back').hidden = !(started && stack.length >= 2);
}

async function ask() {
  const my = ++seq, q = nextQ();
  controls.replaceChildren(); busy = true; updateProgress();
  if (!q) { busy = false; return finish(); }
  stack.push({p: clone(profile), s: [...skipped], n: chat.children.length});
  const tp = typing(); await wait(420);
  if (my !== seq) return;
  tp.remove(); botSay(T[L].q[q.k]); drawControls(q);
  input.placeholder = q.t === 'num' ? T[L].ph.num : q.t === 'income' ? T[L].ph.income : T[L].ph.def;
  busy = false; updateProgress();
}

function back() {
  if (busy || stack.length < 2) return;
  stack.pop(); const s = stack.pop();
  profile = s.p; skipped = new Set(s.s);
  while (chat.children.length > s.n) chat.lastChild.remove();
  ask();
}

function chip(text, fn, cls) { const b = h('button', 'qr ' + (cls || ''), text); b.type = 'button'; b.addEventListener('click', fn); controls.appendChild(b); return b; }

function drawControls(q) {
  controls.replaceChildren();
  if (q.t === 'select') {
    POP.forEach(s => chip(s, () => answer(q, s, s)));
    const sel = h('select'); sel.setAttribute('aria-label', T[L].other);
    sel.appendChild(new Option(T[L].other, ''));
    states.filter(s => !POP.includes(s)).forEach(s => sel.appendChild(new Option(s, s)));
    sel.addEventListener('change', () => { if (sel.value) answer(q, sel.value, sel.value); });
    controls.appendChild(sel);
  } else if (q.t === 'choice' || q.t === 'income') {
    q.o.forEach(row => chip(pick(row), () => answer(q, row[0], pick(row))));
  } else if (q.t === 'multi') {
    const sel = new Set(profile.flags || []);
    q.o.forEach(row => {
      const b = chip(pick(row), () => { sel.has(row[0]) ? sel.delete(row[0]) : sel.add(row[0]); b.classList.toggle('on', sel.has(row[0])); b.setAttribute('aria-pressed', sel.has(row[0])); });
      b.classList.toggle('on', sel.has(row[0])); b.setAttribute('aria-pressed', sel.has(row[0]));
    });
    chip(T[L].done, () => { profile.flags = [...sel]; profile.flags_done = true; userSay(sel.size ? label('flags', [...sel]) : T[L].none); ask(); }, 'pri');
    return;
  }
  chip(T[L].skip, () => { skipped.add(q.k); userSay(T[L].skip); ask(); }, 'ghost');
}

function answer(q, v, text) { if (busy) return; profile[q.k] = v; userSay(text); ask(); }

async function api(path, body) {
  const r = await fetch(path, body ? {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)} : undefined);
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

$('form').addEventListener('submit', async e => {
  e.preventDefault();
  const text = input.value.trim(); if (!text || busy) return;
  input.value = ''; userSay(text);
  const q = started ? nextQ() : null;
  if (q && q.k === 'flags' && /^(no|none|nothing|illa|illai|இல்லை|இல்ல)$/i.test(text)) { profile.flags_done = true; ask(); return; }
  if (q && q.k === 'age' && /^\d{1,3}$/.test(text) && +text <= 120) { profile.age = +text; ask(); return; }
  busy = true;
  try {
    const d = await api('/api/parse', {text, hint: q ? q.k : null});
    const p = d.profile, found = [];
    SIMPLE.forEach(k => { if (p[k] !== undefined) { profile[k] = p[k]; skipped.delete(k); found.push(T[L].f[k] + ': ' + label(k, p[k])); } });
    if (p.flags && p.flags.length) { profile.flags = [...new Set([...(profile.flags || []), ...p.flags])]; found.push(label('flags', p.flags)); }
    busy = false;
    if (found.length) { botSay(T[L].got + found.join(' · ')); begin(); ask(); }
    else { botSay(T[L].nope); if (q) drawControls(q); }
  } catch { busy = false; botSay(T[L].err); }
});

function begin() { if (!started) { started = true; document.body.classList.add('started'); } }

async function finish() {
  controls.replaceChildren(); botSay(T[L].fin); await wait(500);
  try {
    const d = await api('/api/match', {profile});
    people.push({rel, profile: clone(profile), results: d.results}); rel = null;
    $('landing').hidden = true; $('results').hidden = false; switchPerson(people.length - 1); window.scrollTo({top: 0});
  } catch { botSay(T[L].err); }
}

function renderResults() {
  const t = T[L], likely = results.filter(r => r.status === 'likely').length;
  $('rEyebrow').textContent = t.eyebrowR;
  $('rtitle').textContent = results.length + ' ' + t.found;
  $('rsub').textContent = likely + ' ' + t.likelyS + ' · ' + (results.length - likely) + ' ' + t.maybeS;
  $('print').textContent = t.print; $('restart').textContent = t.restart; $('search').placeholder = t.search;
  $('share').textContent = t.x.share; $('addp').textContent = t.x.addp;
  if (people[cur]) $('rEyebrow').textContent = t.eyebrowR + (people.length > 1 ? ' · ' + personLabel(people[cur]) : '');
  const pp = $('people'); pp.replaceChildren(); pp.hidden = people.length < 2;
  people.forEach((p, i) => { const b = h('button', 'pill' + (i === cur ? ' on' : ''), personLabel(p)); b.type = 'button'; b.addEventListener('click', () => { if (i !== cur) switchPerson(i); }); pp.appendChild(b); });
  const sum = $('summary'); sum.replaceChildren();
  SIMPLE.forEach(k => { if (profile[k] !== undefined) sum.appendChild(h('span', 'tag', t.f[k] + ': ' + label(k, profile[k]))); });
  if (profile.flags && profile.flags.length) sum.appendChild(h('span', 'tag', label('flags', profile.flags)));

  const tabs = $('tabs'); tabs.replaceChildren();
  [['all', t.all, results.length], ['likely', t.likely, likely], ['maybe', t.maybe, results.length - likely], ['saved', '★ ' + t.saved, saved.size]].forEach(([k, name, n]) => {
    const b = h('button', 'pill' + (filt.tab === k ? ' on' : ''), name + ' (' + n + ')'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', filt.tab === k);
    b.addEventListener('click', () => { filt.tab = k; renderResults(); }); tabs.appendChild(b);
  });
  const cc = $('catChips'); cc.replaceChildren();
  [['all', t.all], ...[...new Set(results.map(r => r.c))].map(c => [c, CATS[c][2] + ' ' + CATS[c][L === 'ta' ? 1 : 0]])].forEach(([k, name]) => {
    const b = h('button', 'pill' + (filt.cat === k ? ' on' : ''), name); b.type = 'button';
    b.addEventListener('click', () => { filt.cat = k; renderResults(); }); cc.appendChild(b);
  });

  const q = filt.q.toLowerCase();
  const rows = results.filter(r => (filt.tab === 'all' || (filt.tab === 'saved' ? saved.has(r.id) : r.status === filt.tab)) && (filt.cat === 'all' || r.c === filt.cat) && (!q || (r.n + r.ta + r.b + r.bt + r.level).toLowerCase().includes(q)));
  const list = $('list'); list.replaceChildren();
  if (!rows.length) { const e = h('div', 'empty'); e.append(h('b', '', '🔍'), h('span', '', t.noRes)); list.appendChild(e); return; }
  if (filt.tab === 'all') {
    [['likely', t.likely], ['maybe', t.maybe]].forEach(([st, title]) => {
      const g = rows.filter(r => r.status === st); if (!g.length) return;
      list.appendChild(h('h3', 'group ' + st, title + ' (' + g.length + ')')); g.forEach(s => list.appendChild(card(s)));
    });
  } else rows.forEach(s => list.appendChild(card(s)));
}

function card(s) {
  const t = T[L], ci = CATS[s.c], c = h('article', 'rc ' + s.status + ' cat-' + s.c);
  const col = {agri:'#2e9e4f',health:'#d6336c',edu:'#3b6fd4',housing:'#a86a2c',women:'#9c4fd1',jobs:'#0f8b9d',biz:'#e67e00',social:'#5a6acf',fin:'#138808'}[s.c];
  c.style.setProperty('--c', col);
  const body = h('div', 'rc-body'), top = h('div', 'rc-top');
  const star = h('button', 'star', saved.has(s.id) ? '★' : '☆'); star.type = 'button'; star.setAttribute('aria-pressed', saved.has(s.id)); star.setAttribute('aria-label', t.save);
  star.addEventListener('click', () => { saved.has(s.id) ? saved.delete(s.id) : saved.add(s.id); renderResults(); });
  top.append(h('h3', '', L === 'ta' ? s.ta : s.n), star);
  const badges = h('div', 'badges');
  badges.append(h('span', 'badge ' + (s.level === 'Central' ? 'central' : 'state'), s.level === 'Central' ? t.central : s.level), h('span', 'badge', ci[L === 'ta' ? 1 : 0]), h('span', 'badge ' + s.status, s.status === 'likely' ? t.likely : t.maybe));
  const n = s.reasons.length, m = s.missing.length, meter = h('div', 'meter'), bar = h('span'); bar.style.width = Math.round(n / (n + m) * 100) + '%'; meter.appendChild(bar);
  body.append(top, h('p', 'alt', L === 'ta' ? s.n : s.ta), badges, h('p', 'benefit', L === 'ta' ? s.bt : s.b), meter, h('p', 'mt', m ? t.confirmN(m) : t.allMatch));
  if (n) { const d = h('details'); d.appendChild(h('summary', '', t.why)); const ul = h('ul', 'why'); s.reasons.forEach(r => ul.appendChild(h('li', '', r[L]))); d.appendChild(ul); body.appendChild(d); }
  if (m) body.appendChild(h('p', 'chk', t.check + ' ' + s.missing.map(x => x[L]).join(', ')));
  const acts = h('div', 'acts'), db = h('button', 'btn ghost', t.x.details); db.type = 'button'; db.addEventListener('click', () => openDetail(s.id, db));
  const a = h('a', 'btn', t.official); a.href = s.u; a.target = '_blank'; a.rel = 'noopener noreferrer'; acts.append(db, a); body.appendChild(acts);
  c.append(h('div', 'rc-icon', ci[2]), body);
  return c;
}

function applyLang() {
  document.documentElement.lang = L === 'ta' ? 'ta' : 'en';
  document.querySelectorAll('[data-i]').forEach(e => { e.textContent = T[L].ui[e.dataset.i]; });
  $('send').setAttribute('aria-label', T[L].send); $('back').setAttribute('aria-label', 'Back');
  input.placeholder = T[L].ph.def;
  document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.l === L));
  $('mic').setAttribute('aria-label', T[L].x.mic); $('mic').title = T[L].x.mic;
  updateProgress(); if (!$('results').hidden) renderResults(); if (!$('detail').hidden && dData) renderDetail();
}

function welcome() {
  profile = {flags: []}; skipped = new Set(); results = []; stack = []; started = false; busy = false; seq++;
  document.body.classList.remove('started'); chat.replaceChildren(); controls.replaceChildren();
  botSay(T[L].hello);
  chip(T[L].start, () => { begin(); ask(); }, 'pri');
  chip(T[L].describe, () => input.focus());
  updateProgress();
}

function restart() { people = []; cur = 0; rel = null; $('results').hidden = true; $('landing').hidden = false; welcome(); window.scrollTo({top: 0}); }

document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
  L = b.dataset.l; applyLang();
  const q = nextQ(); if (started && q && !busy && $('results').hidden) drawControls(q);
  if (!started) { controls.replaceChildren(); chip(T[L].start, () => { begin(); ask(); }, 'pri'); chip(T[L].describe, () => input.focus()); }
}));
$('back').addEventListener('click', back);
$('restart').addEventListener('click', restart);
$('print').addEventListener('click', () => window.print());
$('search').addEventListener('input', e => { filt.q = e.target.value.trim(); renderResults(); });
$('cta').addEventListener('click', () => { if (!started) { begin(); ask(); } $('assistant').scrollIntoView({behavior: 'smooth', block: 'start'}); });
$('cta2').addEventListener('click', () => { $('assistant').scrollIntoView({behavior: 'smooth', block: 'start'}); input.focus(); });

const REL = [['mother','Mother','அம்மா','female'],['father','Father','அப்பா','male'],['spouse','Spouse','துணைவர் / துணைவி',null],['son','Son','மகன்','male'],['daughter','Daughter','மகள்','female'],['other','Someone else','வேறு ஒருவர்',null]];
const personLabel = p => p.rel ? lookup(REL, p.rel) : T[L].x.me;
let dData = null, dFocus = null, dTicks = new Set(), rec = null;

function switchPerson(i) {
  cur = i; results = people[i].results; profile = clone(people[i].profile);
  filt = {cat: 'all', tab: 'all', q: ''}; $('search').value = ''; renderResults();
}
function addPerson() {
  $('results').hidden = true; $('landing').hidden = false;
  profile = {flags: []}; skipped = new Set(); stack = []; started = false; busy = false; seq++; rel = null;
  document.body.classList.remove('started'); chat.replaceChildren(); controls.replaceChildren();
  botSay(T[L].x.whoQ);
  REL.forEach(r => chip(pick(r), () => pickRel(r)));
  chip(T[L].x.cancel, () => { $('landing').hidden = true; $('results').hidden = false; switchPerson(cur); }, 'ghost');
  updateProgress(); window.scrollTo({top: 0});
}
function pickRel(r) {
  const base = (people[0] || {}).profile || {}; rel = r[0]; userSay(pick(r));
  profile = {flags: (base.flags || []).filter(f => ['bpl','rural','no_house','minority'].includes(f))};
  ['state','category','income'].forEach(k => { if (base[k] !== undefined) profile[k] = base[k]; });
  if (r[3]) profile.gender = r[3];
  if (profile.state !== undefined || profile.income !== undefined) botSay(T[L].x.prefill);
  begin(); ask();
}

function waOpen(text) { window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener'); }
function shareResults() {
  if (!results.length) return;
  const x = T[L].x, likely = results.filter(r => r.status === 'likely'), list = (likely.length ? likely : results).slice(0, 8);
  const rows = list.map((r, i) => `${i + 1}. ${L === 'ta' ? r.ta : r.n} – ${L === 'ta' ? r.bt : r.b}\n${r.u}`);
  waOpen(`${x.shareHead} (${personLabel(people[cur])})\n\n${rows.join('\n\n')}\n\n${x.shareFoot}\n${location.origin}`);
}
function shareScheme(d) {
  const x = T[L].x;
  waOpen(`${L === 'ta' ? d.ta : d.n}\n${L === 'ta' ? d.bt : d.b}\n${d.u}\n\n${x.shareFoot}\n${location.origin}/#s-${d.id}`);
}

function fmtDate(s) { try { return new Date(s + 'T00:00:00').toLocaleDateString(L === 'ta' ? 'ta-IN' : 'en-IN', {day: 'numeric', month: 'short', year: 'numeric'}); } catch { return s; } }
async function openDetail(id, opener) {
  try { dData = await api('/api/scheme/' + encodeURIComponent(id) + (profile.state ? '?state=' + encodeURIComponent(profile.state) : '')); } catch { return; }
  dFocus = opener || document.activeElement; dTicks = new Set();
  renderDetail(); $('detail').hidden = false; document.body.classList.add('lock');
  try { history.replaceState(null, '', '#s-' + id); } catch {}
  $('dClose').focus();
}
function closeDetail() {
  $('detail').hidden = true; document.body.classList.remove('lock'); dData = null;
  try { history.replaceState(null, '', location.pathname + location.search); } catch {}
  if (dFocus && dFocus.focus) dFocus.focus();
}
function renderDetail() {
  const d = dData, x = T[L].x, ci = CATS[d.c], body = $('dBody'); body.replaceChildren();
  $('dIcon').textContent = ci[2]; $('dTitle').textContent = L === 'ta' ? d.ta : d.n; $('dClose').setAttribute('aria-label', x.close);
  const sec = (title, el) => { const s = h('section', 'dsec'); s.append(h('h4', '', title), el); body.appendChild(s); };
  const badges = h('div', 'badges');
  badges.append(h('span', 'badge ' + (d.level === 'Central' ? 'central' : 'state'), d.level === 'Central' ? T[L].central : d.level), h('span', 'badge', ci[L === 'ta' ? 1 : 0]));
  body.append(h('p', 'alt', L === 'ta' ? d.n : d.ta), badges, h('p', 'benefit', L === 'ta' ? d.bt : d.b));
  const el = h('ul', 'why'); d.eligibility.forEach(r => el.appendChild(h('li', '', r[L]))); sec(x.elig, el);
  const wrap = h('div'), cnt = h('p', 'note'), ul = h('ul', 'checks');
  const upd = () => { cnt.textContent = x.ready(dTicks.size, d.docs.length); };
  d.docs.forEach((doc, i) => {
    const li = h('li'), lb = h('label'), cb = h('input'); cb.type = 'checkbox'; cb.checked = dTicks.has(i);
    cb.addEventListener('change', () => { cb.checked ? dTicks.add(i) : dTicks.delete(i); upd(); });
    lb.append(cb, h('span', '', doc[L])); li.appendChild(lb); ul.appendChild(li);
  });
  upd(); wrap.append(ul, cnt, h('p', 'note', x.docNote)); sec(x.docs, wrap);
  const ol = h('ol', 'steps'); d.steps.forEach(s => ol.appendChild(h('li', '', s[L]))); sec(x.steps, ol);
  const hp = h('div', 'help');
  d.help.forEach(k => { const a = h('a', '', k.n[L] + ' ↗'); a.href = k.u; a.target = '_blank'; a.rel = 'noopener noreferrer'; hp.appendChild(a); }); sec(x.help, hp);
  let meta = x.source + ': ' + d.source + ' · ' + x.updated + ': ' + fmtDate(d.updated);
  if (d.link) meta += ' · ✓ ' + x.linkOk + ' ' + fmtDate(d.link.checked);
  body.appendChild(h('p', 'meta', meta));
  const acts = h('div', 'dact'), a = h('a', 'btn', T[L].official); a.href = d.u; a.target = '_blank'; a.rel = 'noopener noreferrer';
  const sb = h('button', 'btn wa', x.share); sb.type = 'button'; sb.addEventListener('click', () => shareScheme(d)); acts.append(a, sb); body.appendChild(acts);
}
function openFromHash() { const m = /^#s-([a-z0-9-]+)$/.exec(location.hash); if (m) openDetail(m[1], null); }

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SR) $('mic').hidden = false;
$('mic').addEventListener('click', () => {
  if (rec) { rec.stop(); return; }
  if (busy) return;
  const x = T[L].x, r = new SR(); rec = r; r.lang = L === 'ta' ? 'ta-IN' : 'en-IN'; r.interimResults = false; r.maxAlternatives = 1;
  $('mic').classList.add('rec'); input.placeholder = x.listening;
  r.onresult = ev => { const tx = ((ev.results[0] || [])[0] || {}).transcript; if (tx && tx.trim()) { input.value = tx.trim(); $('form').dispatchEvent(new Event('submit', {cancelable: true})); } };
  r.onerror = ev => { if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') botSay(x.micDenied); else if (ev.error === 'no-speech') botSay(x.noSpeech); else if (ev.error !== 'aborted') botSay(x.micErr); };
  r.onend = () => { rec = null; $('mic').classList.remove('rec'); input.placeholder = T[L].ph.def; };
  try { r.start(); } catch { rec = null; $('mic').classList.remove('rec'); botSay(x.micErr); }
});
$('share').addEventListener('click', shareResults);
$('addp').addEventListener('click', addPerson);
$('dClose').addEventListener('click', closeDetail);
$('detail').addEventListener('click', e => { if (e.target === $('detail')) closeDetail(); });
document.addEventListener('keydown', e => {
  if ($('detail').hidden) return;
  if (e.key === 'Escape') { closeDetail(); return; }
  if (e.key === 'Tab') {
    const f = [...$('detail').querySelectorAll('button,a[href],input')].filter(n => !n.disabled);
    if (!f.length) return; const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});
window.addEventListener('hashchange', () => { if (/^#s-/.test(location.hash)) openFromHash(); else if (!$('detail').hidden) closeDetail(); });

(async () => {
  applyLang();
  try { const m = await api('/api/meta'); states = m.states; $('nSchemes').textContent = m.schemes; } catch { states = []; }
  welcome();
  openFromHash();
})();
})();
