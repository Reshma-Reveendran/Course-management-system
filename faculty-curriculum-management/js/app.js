/* Faculty Curriculum Management System - application logic.
   All content comes from js/config.js and the JSON files in materials/. */
(() => {
'use strict';
const C = window.SITE_CONFIG;
const $ = (s, r = document) => r.querySelector(s);
const page = document.body.dataset.page;
const main = $('#main');
const PH = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#cfd9e6"/><circle cx="50" cy="38" r="16" fill="#8a9bb3"/><rect x="22" y="60" width="56" height="30" rx="14" fill="#8a9bb3"/></svg>');

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const list = a => Array.isArray(a) ? a.filter(x => String(x).trim()) : [];
const has = v => typeof v === 'string' ? v.trim() !== '' : Array.isArray(v) ? list(v).length > 0 : !!v;
const params = new URLSearchParams(location.search);
const state = (msg, err) => `<div class="state${err ? ' err' : ''}" role="${err ? 'alert' : 'status'}">${esc(msg)}</div>`;
const title = s => s.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

/* Reject anything that could point outside the content folder. Returns an encoded relative path or null. */
function safePath(p) {
  if (typeof p !== 'string' || !p || /^[a-z][a-z0-9+.-]*:/i.test(p) || p.startsWith('/') || p.includes('\\') || p.includes('\0')) return null;
  const parts = p.split('/').filter(Boolean);
  if (!parts.length || parts.some(x => x === '..' || x === '.')) return null;
  return parts.map(encodeURIComponent).join('/');
}
const safeBase = p => { const e = safePath(p); return e && e.startsWith('materials/') ? e.replace(/\/?$/, '/') : null; };

const cache = {};
async function getJSON(url) {
  if (cache[url]) return cache[url];
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url} (HTTP ${r.status})`);
  return (cache[url] = await r.json());
}
const getIndex = async () => {
  const d = await getJSON('materials/academic-index.json');
  return (d.subjects || []).filter(s => s.id && s.academicYear && s.branch && s.semester && safeBase(s.path));
};
const loadSubject = async s => {
  const base = safeBase(s.path);
  const [meta, mats] = await Promise.all([getJSON(base + 'subject.json'), getJSON(base + 'materials.json').catch(() => ({ materials: [] }))]);
  return { base, meta, mats: (mats.materials || []).filter(m => safePath(m.file)) };
};

/* ---------- file types ---------- */
const EXT = {
  pdf: ['PDF', 'pdf'], doc: ['DOC'], docx: ['DOC'], ppt: ['PPT'], pptx: ['PPT'], txt: ['TXT', 'text'], md: ['MD', 'text'],
  jpg: ['IMG', 'img'], jpeg: ['IMG', 'img'], png: ['IMG', 'img'], webp: ['IMG', 'img'],
  py: ['PY', 'text'], c: ['C', 'text'], cpp: ['C++', 'text'], java: ['JAVA', 'text'], js: ['JS', 'text'], sql: ['SQL', 'text'],
  csv: ['CSV', 'text'], xls: ['XLS'], xlsx: ['XLS'], zip: ['ZIP']
};
const extOf = f => (f.split('.').pop() || '').toLowerCase();
const kind = f => (EXT[extOf(f)] || ['FILE'])[1] || null;

/* ---------- layout ---------- */
function layout() {
  const root = document.documentElement;
  root.style.setProperty('--primary', C.theme?.primary || '#12305a');
  root.style.setProperty('--accent', C.theme?.accent || '#0f9d94');
  const saved = localStorage.getItem('theme');
  root.dataset.theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const siteTitle = C.websiteTitle || `${C.facultyName} | Course Resources`;
  const sub = { index: '', subjects: 'Subjects', subject: 'Subject', archive: 'Academic Archive', profile: 'Faculty Profile' }[page];
  document.title = sub ? `${sub} | ${siteTitle}` : siteTitle;
  const links = [['index.html', 'Home', 'index'], ['subjects.html', 'Subjects', 'subjects'], ['archive.html', 'Academic Archive', 'archive'], ['profile.html', 'Faculty Profile', 'profile']];
  $('#site-header').innerHTML = `<div class="wrap"><a class="brand" href="index.html"><img src="${esc(C.collegeLogo)}" alt="${esc(C.collegeShortName)} logo"><span>${esc(C.facultyName)}</span></a>
    <button class="icon-btn" id="menu" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav id="nav" aria-label="Main">${links.map(l => `<a href="${l[0]}"${(page === l[2] || (page === 'subject' && l[2] === 'subjects')) ? ' aria-current="page"' : ''}>${l[1]}</a>`).join('')}<a href="profile.html#contact">Contact</a>
    <button class="icon-btn" id="theme" aria-label="Toggle light or dark mode">Theme</button></nav></div>`;
  $('#menu').onclick = e => { const o = $('#nav').classList.toggle('open'); e.target.setAttribute('aria-expanded', o); };
  $('#theme').onclick = () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; root.dataset.theme = t; try { localStorage.setItem('theme', t); } catch (e) {} };
  $('#site-footer').innerHTML = `<div class="wrap"><p>${esc(C.facultyName)}, ${esc(C.designation)}, ${esc(C.department)}.
    <a href="${esc(C.collegeWebsite)}" target="_blank" rel="noopener">${esc(C.collegeName)}</a></p>
    <p>This is an individual faculty resource portal, not the official college website.</p></div>`;
}
document.addEventListener('error', e => { if (e.target.tagName === 'IMG' && !e.target.dataset.f) { e.target.dataset.f = 1; e.target.src = PH; } }, true);

/* ---------- cards & catalog ---------- */
const card = (s, info) => `<article class="card"><h3>${esc(s.subjectName)}</h3><p class="meta">${esc(s.subjectCode)}</p>
  <p class="meta">${esc(s.academicYear)}, ${esc(s.branch)}, ${esc(s.semester)}</p>
  <p class="meta">${info ? `${info.meta.modules?.length || 0} modules, ${info.mats.length} resources` : 'Details unavailable'}</p>
  <a class="btn sm" href="subject.html?id=${encodeURIComponent(s.id)}">View Subject</a></article>`;

async function catalog(archive) {
  let subs;
  try { subs = await getIndex(); } catch (e) { main.innerHTML = `<div class="wrap">${state('Could not load the academic index. Serve the site over HTTP and check materials/academic-index.json. ' + e.message, true)}</div>`; return; }
  if (archive) subs = subs.filter(s => s.academicYear < C.currentAcademicYear);
  const uniq = a => [...new Set(a)].sort();
  const years = uniq(subs.map(s => s.academicYear)).reverse();
  const f = { year: params.get('year') ?? (archive ? '' : (years.includes(C.currentAcademicYear) ? C.currentAcademicYear : '')), branch: params.get('branch') || '', sem: params.get('semester') || '', q: '' };
  main.innerHTML = `<div class="wrap"><h1>${archive ? 'Academic Archive' : 'Subjects'}</h1>
    ${archive ? `<p class="meta">Previous academic years, before ${esc(C.currentAcademicYear)}.</p>` : ''}
    <div class="filters"><label>Academic year<select id="fy"></select></label><label>Branch<select id="fb"></select></label>
    <label>Semester<select id="fs"></select></label><label>Search<input type="search" id="fq" placeholder="Name or code"></label></div>
    <div id="out"></div></div>`;
  const fill = (id, vals, cur, all) => { $(id).innerHTML = `<option value="">${all}</option>` + vals.map(v => `<option${v === cur ? ' selected' : ''}>${esc(v)}</option>`).join(''); };
  const render = async () => {
    const inY = s => !f.year || s.academicYear === f.year;
    fill('#fy', years, f.year, archive ? 'All previous years' : 'All years');
    const brs = uniq(subs.filter(inY).map(s => s.branch)); if (!brs.includes(f.branch)) f.branch = '';
    fill('#fb', brs, f.branch, 'All branches');
    const sems = uniq(subs.filter(s => inY(s) && (!f.branch || s.branch === f.branch)).map(s => s.semester)); if (!sems.includes(f.sem)) f.sem = '';
    fill('#fs', sems, f.sem, 'All semesters');
    const q = f.q.toLowerCase();
    const shown = subs.filter(s => inY(s) && (!f.branch || s.branch === f.branch) && (!f.sem || s.semester === f.sem) && (!q || (s.subjectName + ' ' + s.subjectCode).toLowerCase().includes(q)));
    const out = $('#out');
    if (!shown.length) { out.innerHTML = state(archive && !subs.length ? 'No archived subjects yet.' : 'No subjects match these filters.'); return; }
    out.innerHTML = state('Loading subjects…');
    const infos = await Promise.all(shown.map(s => loadSubject(s).catch(() => null)));
    out.innerHTML = `<div class="grid">${shown.map((s, i) => card(s, infos[i])).join('')}</div>`;
  };
  $('#fy').onchange = e => { f.year = e.target.value; render(); };
  $('#fb').onchange = e => { f.branch = e.target.value; render(); };
  $('#fs').onchange = e => { f.sem = e.target.value; render(); };
  $('#fq').oninput = e => { f.q = e.target.value.trim(); render(); };
  render();
}

/* ---------- subject details ---------- */
const CAT = { syllabus: 'Syllabus', modules: 'Module materials', presentations: 'Presentations', assignments: 'Assignments', 'lab-materials': 'Lab manuals', 'sample-programs': 'Sample programs', 'question-papers': 'Question papers', references: 'Reference materials', 'additional-resources': 'Additional resources' };
const catName = c => CAT[c] || title(String(c || 'other'));

function matRow(m, base) {
  const url = base + safePath(m.file), ext = extOf(m.file), k = kind(m.file);
  return `<div class="mat"><span class="badge" aria-hidden="true">${esc((EXT[ext] || ['FILE'])[0])}</span>
    <div class="info"><b>${esc(m.title)}</b><span class="meta">${esc(m.type || '')} · .${esc(ext)} · ${esc(catName(m.category))}</span>
    ${has(m.description) ? `<span class="meta">${esc(m.description)}</span>` : ''}</div>
    <div class="row">${k ? `<button class="btn ghost sm" data-pv="${esc(url)}" data-k="${k}" data-t="${esc(m.title)}">Preview</button>` : ''}
    <a class="btn sm" href="${esc(url)}" download>Download</a>${k ? '' : `<a class="btn ghost sm" href="${esc(url)}" target="_blank" rel="noopener">Open</a>`}</div></div>`;
}

async function subjectPage() {
  const id = params.get('id') || '';
  let s, info;
  try {
    const subs = await getIndex();
    s = /^[A-Za-z0-9_-]+$/.test(id) && subs.find(x => x.id === id);
    if (!s) throw new Error('Subject not found. Check the link or choose a subject from the Subjects page.');
    info = await loadSubject(s);
  } catch (e) { main.innerHTML = `<div class="wrap">${state(e.message, true)}<p><a href="subjects.html">Back to subjects</a></p></div>`; return; }
  const m = info.meta;
  const crumb = (l, o) => `<a href="subjects.html?${new URLSearchParams(o)}">${esc(l)}</a>`;
  document.title = `${m.subjectName} | ${C.websiteTitle || C.facultyName}`;
  main.innerHTML = `<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb">${crumb(s.academicYear, { year: s.academicYear })} → ${crumb(s.branch, { year: s.academicYear, branch: s.branch })} → ${crumb(s.semester, { year: s.academicYear, branch: s.branch, semester: s.semester })} → ${esc(s.subjectName)}</nav>
    <h1>${esc(m.subjectName)} <span class="meta">${esc(m.subjectCode)}</span></h1>
    <p class="meta">${esc(m.academicYear)}, ${esc(m.branch)}, ${esc(m.semester)}${has(m.scheme) ? ', Scheme: ' + esc(m.scheme) : ''}</p>
    ${has(m.description) ? `<p>${esc(m.description)}</p>` : ''}
    <div class="filters"><label>Search materials<input type="search" id="mq" placeholder="Title or description"></label></div><div id="mats"></div></div>`;
  const draw = () => {
    const qq = $('#mq').value.trim().toLowerCase();
    const ok = x => !qq || [x.title, x.description, x.type, x.category].join(' ').toLowerCase().includes(qq);
    const mats = info.mats.filter(ok), modIds = (m.modules || []).map(x => x.id);
    const html = [];
    (m.modules || []).forEach((mod, i) => {
      const items = mats.filter(x => x.module === mod.id);
      if (qq && !items.length) return;
      html.push(`<details${qq || i === 0 ? ' open' : ''}><summary>Module ${i + 1}: ${esc(mod.name)} (${items.length})</summary><div>${items.length ? items.map(x => matRow(x, info.base)).join('') : state('No materials added for this module yet.')}</div></details>`);
    });
    const others = mats.filter(x => !modIds.includes(x.module));
    const cats = [...new Set(others.map(x => x.category))];
    cats.forEach(c => html.push(`<details open><summary>${esc(catName(c))}</summary><div>${others.filter(x => x.category === c).map(x => matRow(x, info.base)).join('')}</div></details>`));
    $('#mats').innerHTML = (html.join('') || state(qq ? 'No materials match your search.' : 'No materials have been added yet.'));
  };
  $('#mq').oninput = draw; draw();
}

/* ---------- preview dialog (text is inserted as text, never executed) ---------- */
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-pv]'); if (!b) return;
  const dlg = $('#pv'), url = b.dataset.pv, k = b.dataset.k;
  dlg.innerHTML = `<div class="bar"><strong>${esc(b.dataset.t)}</strong><span class="row"><a class="btn sm" href="${esc(url)}" download>Download</a><button class="btn ghost sm" id="pvx">Close</button></span></div><div class="body" id="pvb">${state('Loading preview…')}</div>`;
  $('#pvx').onclick = () => dlg.close();
  dlg.showModal();
  const body = $('#pvb');
  if (k === 'pdf') body.innerHTML = `<iframe src="${esc(url)}" title="${esc(b.dataset.t)}"></iframe>`;
  else if (k === 'img') body.innerHTML = `<img src="${esc(url)}" alt="${esc(b.dataset.t)}">`;
  else try {
    const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status);
    const t = await r.text(), pre = document.createElement('pre');
    pre.textContent = t.length > 200000 ? t.slice(0, 200000) + '\n… (truncated, download for full file)' : t;
    body.replaceChildren(pre);
  } catch (err) { body.innerHTML = state('Preview failed. The file may be missing. Use Download instead.', true); }
});

/* ---------- home & profile ---------- */
async function home() {
  const w = C.welcomeMessage || `Welcome to the course resource portal of ${C.facultyName}.`;
  const tags = list(C.expertise).map(t => `<span class="tag">${esc(t)}</span>`).join('');
  let cur = '';
  try {
    const subs = (await getIndex()).filter(s => s.academicYear === C.currentAcademicYear);
    const infos = await Promise.all(subs.map(s => loadSubject(s).catch(() => null)));
    cur = subs.length ? `<div class="grid">${subs.map((s, i) => card(s, infos[i])).join('')}</div>` : state('No subjects listed for this academic year yet.');
  } catch (e) { cur = state('Could not load subjects. Serve the site over HTTP.', true); }
  main.innerHTML = `<section class="hero"><div class="wrap"><div>
    <p class="row"><img class="brand-logo" style="width:44px;height:44px;background:#fff;border-radius:8px;padding:2px;object-fit:contain" src="${esc(C.collegeLogo)}" alt="${esc(C.collegeShortName)} logo"> <span>${esc(C.collegeName)} (${esc(C.collegeShortName)})</span></p>
    <h1>${esc(C.facultyName)}</h1><p>${esc(C.designation)}, Department of ${esc(C.department)}</p><p>${esc(w)}</p>
    ${has(C.biography) ? `<p>${esc(C.biography)}</p>` : ''}
    <div class="row"><a class="btn" href="subjects.html">Browse learning materials</a><a class="btn ghost" href="archive.html">Academic archive</a><a class="btn ghost" href="profile.html">Faculty profile</a></div></div>
    <img class="photo" src="${esc(C.photo)}" alt="Photograph of ${esc(C.facultyName)}"></div></section>
  <div class="wrap"><section class="block"><h2>Subjects in ${esc(C.currentAcademicYear)}</h2>${cur}</section>
  ${tags ? `<section class="block"><h2>Areas of expertise</h2>${tags}</section>` : ''}
  <section class="block"><a href="${esc(C.collegeWebsite)}" target="_blank" rel="noopener">Visit the official ${esc(C.collegeShortName)} website</a></section></div>`;
}

function profile() {
  const sec = (t, body) => has(body) ? `<section class="block"><h2>${t}</h2>${body}</section>` : '';
  const ul = a => list(a).length ? `<ul>${list(a).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  const tags = a => list(a).map(t => `<span class="tag">${esc(t)}</span>`).join('');
  const L = C.links || {}, links = [];
  if (has(L.linkedin)) links.push(`<a class="btn sm" href="${esc(L.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>`);
  if (has(L.scholar)) links.push(`<a class="btn sm" href="${esc(L.scholar)}" target="_blank" rel="noopener">Google Scholar</a>`);
  const contact = [has(C.email) ? `<p>Email: <a href="mailto:${esc(C.email)}">${esc(C.email)}</a></p>` : '', has(C.phone) ? `<p>Phone: <a href="tel:${esc(C.phone)}">${esc(C.phone)}</a></p>` : ''].join('');
  main.innerHTML = `<div class="wrap"><div class="profile"><div><img class="photo" src="${esc(C.photo)}" alt="Photograph of ${esc(C.facultyName)}"></div><div>
    <h1>${esc(C.facultyName)}</h1><p class="meta">${esc(C.designation)}, Department of ${esc(C.department)}, ${esc(C.collegeName)}</p>
    ${has(C.qualifications) ? `<p>Qualifications: ${esc(C.qualifications)}</p>` : ''}${has(C.teachingExperience) ? `<p>Teaching experience: ${esc(C.teachingExperience)}</p>` : ''}
    ${sec('About', has(C.biography) ? `<p>${esc(C.biography)}</p>` : '')}${sec('Areas of expertise', tags(C.expertise))}${sec('Research interests', tags(C.researchInterests))}
    ${sec('Research publications', ul(C.publications))}${sec('Professional achievements', ul(C.achievements))}${sec('Professional links', links.length ? `<div class="row">${links.join('')}</div>` : '')}
    <section class="block" id="contact"><h2>Contact</h2>${contact || state('No contact details provided.')}</section></div></div></div>`;
}

/* ---------- start ---------- */
layout();
({ index: home, subjects: () => catalog(false), archive: () => catalog(true), subject: subjectPage, profile })[page]();
})();
