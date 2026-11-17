// state lives in localStorage so a click on one page shows up on the others
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('op_' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('op_' + k, JSON.stringify(v)); } catch {} },
  clear() { try { Object.keys(localStorage).filter(k => k.startsWith('op_')).forEach(k => localStorage.removeItem(k)); } catch {} }
};
const status = () => store.get('status', { 1: 'saved', 7: 'applied', 12: 'interview', 23: 'rejected' });
const cats = () => store.get('cats', {});
const mySkills = () => store.get('skills', CV_SKILLS);
const typeOf = o => cats()[o.id] || o.type;

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const daysLeft = d => d ? Math.round((new Date(d) - TODAY) / 864e5) : null;
const fmt = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const LABEL = { internship: 'Internship', job: 'Job', scholarship: 'Scholarship', event: 'Event', other: 'Other' };

// a small note at the bottom says what the last click did
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t.timer); t.timer = setTimeout(() => t.classList.remove('show'), 2400);
}

function shell(page) {
  const links = [['dashboard', 'Dashboard'], ['stand', 'Where you stand'], ['tracker', 'Tracker'], ['profile', 'Profile and CV'], ['settings', 'Settings']];
  $('.side').innerHTML = `<a class="wordmark" href="dashboard.html">opportune</a>
    <nav>${links.map(([f, t]) => `<a href="${f}.html"${f === page ? ' class="on" aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
    <div class="me"><b>${USER.name}</b><br><span class="muted">Synced 2 min ago</span><br>
    <button class="btn ghost small" style="margin-top:8px" onclick="toast('Checked your inbox. Nothing new since the last sync.')">Refresh</button></div>`;
}

function due(o) {
  const d = daysLeft(o.deadline);
  if (d === null) return '<span class="muted">No deadline</span>';
  return `<span class="mono ${d <= 7 ? 'soon' : 'muted'}">${d === 0 ? 'today' : d === 1 ? '1 day left' : d + ' days left'}</span>`;
}

// one opportunity as a row in the list, like a line in an inbox
function row(o) {
  const have = mySkills();
  return `<a class="opp" href="detail.html?id=${o.id}">
    <span><b>${esc(o.title)}</b><br><span class="muted">${esc(o.org)}</span></span>
    <span class="right"><span class="tag ${typeOf(o)}">${LABEL[typeOf(o)]}</span><br>${due(o)}</span>
    ${o.skills.length ? `<span class="sk">${o.skills.map(s => have.includes(s) ? `<em>${s}</em>` : s).join(' · ')}</span>` : ''}
  </a>`;
}

function bars(rows, mark) {
  const max = Math.max(...rows.map(r => r[1]), 1);
  return rows.map(([k, v]) => `<div class="bar"><span>${k}</span><div><i style="width:${v / max * 100}%"${mark && mark(k) ? ' class="have"' : ''}></i></div><b>${v}</b></div>`).join('');
}

function dashboard() {
  shell('dashboard');
  let tab = 'all';
  const open = OPPS.filter(o => !o.deadline || daysLeft(o.deadline) >= 0);
  const fit = o => o.skills.filter(s => mySkills().includes(s)).length;
  const names = { all: 'All', internship: 'Internships', job: 'Jobs', scholarship: 'Scholarships', event: 'Events', other: 'Other', foryou: 'For you' };
  const inTab = (o, t) => t === 'all' || (t === 'foryou' ? fit(o) > 0 : typeOf(o) === t);

  function render() {
    const q = $('#q').value.trim().toLowerCase();
    let list = open.filter(o => inTab(o, tab) && (o.title + o.org + o.skills).toLowerCase().includes(q));
    if (tab === 'foryou') list.sort((a, b) => fit(b) - fit(a));
    else if ($('#sort').value === 'deadline') list.sort((a, b) => (a.deadline || '9') < (b.deadline || '9') ? -1 : 1);
    else list.sort((a, b) => a.received < b.received ? 1 : -1);
    $('#tabs').innerHTML = Object.keys(names).map(t => `<button class="${t === tab ? 'on' : ''}" data-t="${t}">${names[t]} <span class="muted">${open.filter(o => inTab(o, t)).length}</span></button>`).join('');
    $('#list').innerHTML = list.map(row).join('') || `<p class="muted empty">Nothing ${q ? 'matches "' + esc(q) + '"' : 'here yet'}.</p>`;
    $("#count").textContent = (list.length === open.length ? `${open.length} open` : `${list.length} of ${open.length} open`) + ` on ${fmt(TODAY)}`;
  }
  $('#tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; render(); } };
  $('#q').oninput = render;
  $('#sort').onchange = render;

  const soon = open.filter(o => o.deadline && daysLeft(o.deadline) <= 7).sort((a, b) => a.deadline < b.deadline ? -1 : 1);
  $('#soon').innerHTML = soon.slice(0, 3).map(o => `<a href="detail.html?id=${o.id}">${esc(o.title)}</a> <span class="mono soon">${fmt(o.deadline)}</span>`).join(', ')
    + (soon.length > 3 ? `, and ${soon.length - 3} more` : '');

  const wk = o => Math.max(1, Math.ceil(daysLeft(o.deadline) / 7));
  $('#weeks').innerHTML = bars([1, 2, 3, 4].map(w => [w === 1 ? 'This week' : `In ${w} weeks`, open.filter(o => o.deadline && wk(o) === w).length]));
  render();
}

function detail() {
  shell('dashboard');
  const o = OPPS.find(x => x.id == new URLSearchParams(location.search).get('id')) || OPPS[0];
  const have = mySkills(), got = o.skills.filter(s => have.includes(s)), miss = o.skills.filter(s => !have.includes(s));
  document.title = o.title + ' · Opportune';
  $('#title').textContent = o.title;
  $('#org').textContent = o.org;
  $('#snippet').textContent = o.snippet;
  $('#skills').innerHTML = o.skills.length
    ? `<p>On your CV: ${got.join(', ') || 'none of them'}</p><p class="muted" style="margin:0">Not on your CV yet: ${miss.join(', ') || 'none'}</p>`
    : '<p class="muted" style="margin:0">The email does not mention any skills.</p>';
  $('#facts').innerHTML = `<dt>Deadline</dt><dd>${o.deadline ? fmt(o.deadline) + ' 2026<br>' + due(o) : 'Not stated'}</dd>
    <dt>Type</dt><dd><span class="tag ${typeOf(o)}" id="tag">${LABEL[typeOf(o)]}</span></dd>
    <dt>Received</dt><dd>${fmt(o.received)}</dd>`;
  const st = $('#status'); st.value = status()[o.id] || 'none';
  st.onchange = () => { const s = status(); s[o.id] = st.value; store.set('status', s); toast(st.value === 'none' ? 'Removed from your tracker' : `Marked as ${st.value}`); };
  const cat = $('#cat'); cat.value = typeOf(o);
  cat.onchange = () => { const c = cats(); c[o.id] = cat.value; store.set('cats', c); $('#tag').className = 'tag ' + cat.value; $('#tag').textContent = LABEL[cat.value];
    toast(`Saved. Future mail from ${o.org} will be sorted as ${LABEL[cat.value].toLowerCase()}.`); };
  $('#apply').onclick = () => { toast(`This opens ${o.org}'s own application page`); };
  $('#orig').onclick = () => { toast('This opens the original email in Gmail'); };
}

function stand() {
  shell('stand');
  let month = 'all';
  const months = ['06', '07', '08', '09', '10', '11'], mname = m => new Date(`2026-${m}-01`).toLocaleDateString('en-GB', { month: 'short' });
  function render() {
    const pool = OPPS.filter(o => o.skills.length && (month === 'all' || o.received.slice(5, 7) === month));
    const count = {};
    pool.forEach(o => o.skills.forEach(s => count[s] = (count[s] || 0) + 1));
    const top = Object.entries(count).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 10);
    const have = mySkills(), got = top.filter(([s]) => have.includes(s)).length;
    $('#months').innerHTML = ['all', ...months].map(m => `<button class="${m === month ? 'on' : ''}" data-m="${m}">${m === 'all' ? 'All 6 months' : mname(m)}</button>`).join('');
    $('#based').textContent = `From ${pool.length} opportunity emails in your inbox${month === 'all' ? ' over the last 6 months' : ' in ' + mname(month)}.`;
    $('#match').innerHTML = top.length ? `Your CV covers <b>${got} of the ${top.length}</b> skills asked for most.` : 'No skills mentioned this month.';
    $('#skillbars').innerHTML = bars(top, s => have.includes(s));
    $('#gaps').innerHTML = top.filter(([s]) => !have.includes(s)).slice(0, 4).map(([s, n]) => `<li><b>${s}</b>, asked for in ${n} emails<br>` +
      (LEARN[s] ? `<a href="${LEARN[s][1]}" target="_blank" rel="noopener">${LEARN[s][0]}</a>` : '<span class="muted">Best learnt through projects and societies.</span>') + '</li>').join('')
      || '<li class="muted">Your CV already has every skill in this list.</li>';
  }
  $('#months').onclick = e => { const b = e.target.closest('button'); if (b) { month = b.dataset.m; render(); } };
  render();
}

function tracker() {
  shell('tracker');
  const cols = ['saved', 'applied', 'interview', 'rejected'];
  function render() {
    const s = status();
    $('#board').innerHTML = cols.map(c => {
      const items = OPPS.filter(o => s[o.id] === c);
      return `<section><h2>${c[0].toUpperCase() + c.slice(1)} <span class="muted">${items.length}</span></h2><div class="rows">
        ${items.map(o => `<div class="item"><a href="detail.html?id=${o.id}">${esc(o.title)}</a><p class="muted">${esc(o.org)}</p>
        <select data-id="${o.id}" aria-label="Status of ${esc(o.title)}">${cols.map(x => `<option${x === c ? ' selected' : ''}>${x}</option>`).join('')}<option value="none">remove</option></select></div>`).join('')
        || '<p class="muted item" style="margin:0">Nothing here yet.</p>'}</div></section>`;
    }).join('');
  }
  $('#board').onchange = e => { const s = status(); s[e.target.dataset.id] = e.target.value; store.set('status', s); render(); toast(e.target.value === 'none' ? 'Removed from your tracker' : `Moved to ${e.target.value}`); };
  render();
}

function profile() {
  shell('profile');
  const render = () => $('#tags').innerHTML = mySkills().map(s => `<span class="tagx">${s}<button aria-label="Remove ${s}" data-s="${s}">×</button></span>`).join('');
  $('#cv').onchange = () => { const f = $('#cv').files[0]; if (!f) return;
    $('#cvname').textContent = f.name + ', uploaded just now'; store.set('skills', CV_SKILLS); render(); toast(`Read ${f.name}. Found ${CV_SKILLS.length} skills.`); };
  $('#tags').onclick = e => { const s = e.target.dataset.s; if (!s) return; store.set('skills', mySkills().filter(x => x !== s)); render(); toast(`Removed ${s}`); };
  $('#add').onsubmit = e => { e.preventDefault(); const v = $('#newskill').value.trim(); if (!v || mySkills().includes(v)) return;
    store.set('skills', [...mySkills(), v]); $('#newskill').value = ''; render(); toast(`Added ${v}`); };
  $('#interests').onchange = e => toast(`${e.target.checked ? 'Added' : 'Removed'} ${e.target.parentNode.textContent.trim()}`);
  render();
}

function settings() {
  shell('settings');
  $('#del').onclick = () => $('#modal').classList.add('open');
  $('#cancel').onclick = () => { $('#modal').classList.remove('open'); toast('Nothing was deleted'); };
  $('#confirm').onclick = () => { store.clear(); location.href = 'index.html?deleted=1'; };
}
