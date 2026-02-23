const STORAGE_KEY = 'engineering-portal-calendar-v1'
const STORAGE_TEAM_KEY = 'engineering-portal-teams-v1'

const NAV_ITEMS = [
  { id: 'home', label: 'Welcome' },
  { id: 'monitoring', label: 'Monitoring' },
  { id: 'calendar', label: 'Team Calendar' },
  { id: 'teams', label: 'Teams' },
  { id: 'project', label: 'Project 3 (Placeholder)' }
]

const SOCIETIES = ['Platform Guild', 'Reliability Society', 'Security Council', 'Delivery Chapter', 'Observability Circle']
const EVENT_TYPES = ['Standup', 'Release Review', 'Maintenance Window', 'Training', 'Town Hall']
const STATUS_LABEL = { pending: 'Pending', acknowledged_no_action: 'Acknowledged', work_item_raised: 'Work item raised' }
const STATUS_CLASS = { pending: 'border-amber-300 bg-amber-100 text-amber-800', acknowledged_no_action: 'border-emerald-300 bg-emerald-100 text-emerald-800', work_item_raised: 'border-blue-300 bg-blue-100 text-blue-800' }

export function renderApp() {
  return `<div class="portal-shell min-h-screen">
    <header class="sticky top-0 z-20 border-b border-cyan-200/70 bg-white/85 backdrop-blur">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div><p class="text-xs font-bold uppercase tracking-[0.18em] text-cyan-700">Internal Engineering Portal</p><h1 class="text-lg font-black text-slate-900">DevOps Command Center</h1></div>
        <nav class="flex flex-wrap gap-2" id="top-nav">${NAV_ITEMS.map((n) => `<button type="button" data-view-id="${n.id}" class="rounded-lg border border-transparent px-3 py-2 text-sm font-semibold text-slate-700 hover:border-cyan-300 hover:bg-cyan-100">${n.label}</button>`).join('')}</nav>
      </div>
    </header>
    <main class="mx-auto max-w-6xl px-6 py-8"><section id="portal-message" class="mb-4 hidden rounded-xl border px-4 py-3 text-sm font-medium"></section><section id="portal-view"></section></main>
  </div>`
}

export async function initApp(options = {}) {
  const state = { view: 'home', api: options.apiBaseUrl || 'http://127.0.0.1:8000', notes: [], noteFilter: { tool: 'all', status: 'all', query: '' }, month: new Date(), entries: loadEntries(), calFilter: { society: 'all', eventType: 'all' }, editId: null, teams: loadTeams(), teamDraftImages: {} }
  const viewEl = document.querySelector('#portal-view')
  const navEl = document.querySelector('#top-nav')
  const msgEl = document.querySelector('#portal-message')
  if (!viewEl || !navEl || !msgEl) return

  const rerender = async () => {
    navEl.querySelectorAll('[data-view-id]').forEach((b) => b.classList.toggle('bg-cyan-500', b.dataset.viewId === state.view))
    navEl.querySelectorAll('[data-view-id]').forEach((b) => b.classList.toggle('text-white', b.dataset.viewId === state.view))
    if (state.view === 'home') viewEl.innerHTML = renderHome()
    if (state.view === 'monitoring') {
      viewEl.innerHTML = renderMonitoring(state)
      await wireMonitoring(state, viewEl, msgEl)
    }
    if (state.view === 'calendar') {
      viewEl.innerHTML = renderCalendar(state)
      wireCalendar(state, viewEl, msgEl, rerender)
    }
    if (state.view === 'teams') {
      viewEl.innerHTML = renderTeams(state)
      wireTeams(state, viewEl, msgEl, rerender)
    }
    if (state.view === 'project') viewEl.innerHTML = renderProject()
  }

  navEl.addEventListener('click', async (e) => {
    const b = e.target
    if (!(b instanceof HTMLButtonElement) || !b.dataset.viewId) return
    state.view = b.dataset.viewId
    hideMessage(msgEl)
    await rerender()
  })

  await rerender()
}

function renderHome() {
  const tile = (t, d, c) => `<div class="rounded-2xl border p-4 ${c}"><h3 class="text-sm font-black uppercase tracking-[0.14em]">${t}</h3><p class="mt-2 text-sm leading-6 text-slate-700">${d}</p></div>`
  return `<section class="rounded-3xl border border-cyan-200 bg-white/90 p-8 shadow-xl shadow-cyan-100/80">
    <p class="inline-flex rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">DevOps First</p>
    <h2 class="mt-4 text-4xl font-black tracking-tight text-slate-900">Welcome to the Internal Engineering Portal</h2>
    <p class="mt-4 max-w-3xl text-lg leading-8 text-slate-700">New features are coming soon. This is your notification enablement and self-service portal, designed first for DevOps operations and reliability.</p>
    <div class="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      ${tile('Monitoring', 'Review toolchain release notes and track acknowledgment status.', 'border-cyan-200 bg-cyan-50 text-cyan-700')}
      ${tile('Team Calendar', 'Society-based monthly planning with persistent event data.', 'border-indigo-200 bg-indigo-50 text-indigo-700')}
      ${tile('Teams', 'Build expandable scrum teams with owners and profile images.', 'border-rose-200 bg-rose-50 text-rose-700')}
      ${tile('Change Risk Board', 'Coming soon: release risk and readiness checkpoints.', 'border-amber-200 bg-amber-50 text-amber-700')}
      ${tile('Incident Readiness', 'Coming soon: runbooks, escalation, and DR drill links.', 'border-emerald-200 bg-emerald-50 text-emerald-700')}
      ${tile('Pipeline Health', 'Coming soon: CI/CD status snapshots and trend indicators.', 'border-sky-200 bg-sky-50 text-sky-700')}
      ${tile('Self-Service Catalog', 'Coming soon: templates and automation entry points.', 'border-violet-200 bg-violet-50 text-violet-700')}
    </div>
  </section>`
}

function renderMonitoring(state) {
  const s = state.notes.reduce((a, n) => ((a[n.review_status] = (a[n.review_status] || 0) + 1), a), {})
  const stat = (l, v, c) => `<div class="rounded-xl border p-3 ${c}"><p class="text-xs font-bold uppercase tracking-[0.12em]">${l}</p><p class="mt-1 text-2xl font-black">${v || 0}</p></div>`
  return `<section class="space-y-4 rounded-3xl border border-cyan-200 bg-white/85 p-6 shadow-xl shadow-cyan-100/80 lg:p-8">
    <div class="flex flex-wrap items-center justify-between gap-3"><div><h2 class="text-2xl font-black tracking-tight text-slate-900">Monitoring: Release Notes Adoption</h2><p class="mt-1 text-sm text-slate-600">Filter, review, and acknowledge toolchain updates.</p></div><p id="release-notes-meta" class="text-sm text-slate-600"></p></div>
    <div class="grid gap-3 md:grid-cols-3">${stat('Pending', s.pending, 'border-amber-200 bg-amber-50 text-amber-800')}${stat('Acknowledged', s.acknowledged_no_action, 'border-emerald-200 bg-emerald-50 text-emerald-800')}${stat('Work Items', s.work_item_raised, 'border-blue-200 bg-blue-50 text-blue-800')}</div>
    <div class="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:grid-cols-[1.2fr_1fr_1fr_auto_auto]">
      <input id="m-q" value="${escapeHtml(state.noteFilter.query)}" placeholder="Search tool/version/summary" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-400" />
      <select id="m-tool" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-400"><option value="all">All tools</option><option value="sonarcloud">SonarCloud</option><option value="jfrog">JFrog</option><option value="azure-devops">Azure DevOps</option></select>
      <select id="m-status" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-cyan-400"><option value="all">All statuses</option><option value="pending">Pending</option><option value="acknowledged_no_action">Acknowledged</option><option value="work_item_raised">Work item raised</option></select>
      <button type="button" data-m-action="refresh" class="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Refresh</button>
      <button type="button" data-m-action="ack-visible" class="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600">Acknowledge Visible</button>
    </div>
    <div id="release-notes-list" class="grid gap-5 lg:grid-cols-3"></div>
  </section>`
}

async function wireMonitoring(state, viewEl, msgEl) {
  const listEl = viewEl.querySelector('#release-notes-list')
  const metaEl = viewEl.querySelector('#release-notes-meta')
  const qEl = viewEl.querySelector('#m-q')
  const toolEl = viewEl.querySelector('#m-tool')
  const statusEl = viewEl.querySelector('#m-status')
  if (!(listEl instanceof HTMLElement) || !(metaEl instanceof HTMLElement) || !(qEl instanceof HTMLInputElement) || !(toolEl instanceof HTMLSelectElement) || !(statusEl instanceof HTMLSelectElement)) return
  toolEl.value = state.noteFilter.tool
  statusEl.value = state.noteFilter.status

  const filtered = () => state.notes.filter((n) => (state.noteFilter.tool === 'all' || (n.tool_id || n.id) === state.noteFilter.tool) && (state.noteFilter.status === 'all' || n.review_status === state.noteFilter.status) && (!state.noteFilter.query.trim() || `${n.tool_name} ${n.version} ${n.summary}`.toLowerCase().includes(state.noteFilter.query.toLowerCase())))
  const renderList = () => {
    const rows = filtered()
    listEl.innerHTML = rows.length ? rows.map(renderNoteCard).join('') : '<div class="col-span-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">No release notes match current filters.</div>'
  }
  const load = async () => {
    listEl.innerHTML = '<div class="h-64 animate-pulse rounded-2xl border border-slate-200 bg-gradient-to-br from-cyan-100 to-blue-100"></div>'
    const res = await fetch(`${state.api}/api/release-notes`)
    if (!res.ok) throw new Error('load failed')
    const data = await res.json()
    state.notes = (data.items || []).sort((a, b) => b.published_at.localeCompare(a.published_at))
    metaEl.textContent = `Last fetched: ${formatDate(data.generated_at)}`
    renderList()
  }
  try { await load() } catch { showMessage(msgEl, `Unable to load release notes from ${state.api}.`, 'error') }

  qEl.addEventListener('input', () => ((state.noteFilter.query = qEl.value), renderList()))
  toolEl.addEventListener('change', () => ((state.noteFilter.tool = toolEl.value), renderList()))
  statusEl.addEventListener('change', () => ((state.noteFilter.status = statusEl.value), renderList()))
  viewEl.addEventListener('click', async (e) => {
    const b = e.target
    if (!(b instanceof HTMLButtonElement)) return
    if (b.dataset.mAction === 'refresh') { try { await load(); showMessage(msgEl, 'Release notes refreshed.', 'info') } catch { showMessage(msgEl, 'Refresh failed.', 'error') }; return }
    if (b.dataset.mAction === 'ack-visible') {
      const rows = filtered().filter((n) => n.review_status === 'pending')
      for (const n of rows) await ack(state.api, n.id)
      await load()
      showMessage(msgEl, `Acknowledged ${rows.length} visible note(s).`, 'success')
      return
    }
    if (!b.dataset.noteId) return
    if (b.dataset.action === 'todo-work-item') { showMessage(msgEl, 'TODO: work item integration placeholder.', 'info'); return }
    if (b.dataset.action === 'acknowledge') { await ack(state.api, b.dataset.noteId); await load(); showMessage(msgEl, 'Release note marked acknowledged.', 'success') }
  })
}

async function ack(api, id) {
  const r = await fetch(`${api}/api/release-notes/${id}/ack`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ decision: 'acknowledged_no_action' }) })
  if (!r.ok) throw new Error('ack failed')
}

function renderNoteCard(n) {
  return `<article class="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
    <div class="flex items-start justify-between gap-3"><h3 class="text-lg font-bold leading-6 text-slate-900">${escapeHtml(n.tool_name)}</h3><span class="rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_CLASS[n.review_status] || STATUS_CLASS.pending}">${STATUS_LABEL[n.review_status] || STATUS_LABEL.pending}</span></div>
    <p class="mt-2 text-sm text-slate-600">Version: <strong>${escapeHtml(n.version)}</strong></p><p class="mt-1 text-sm text-slate-600">Published: ${formatDate(n.published_at)}</p><p class="mt-3 text-sm leading-6 text-slate-700">${escapeHtml(n.summary)}</p>
    <ul class="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">${n.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
    <div class="mt-5 flex flex-wrap gap-2"><button type="button" data-action="acknowledge" data-note-id="${escapeHtml(n.id)}" class="rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-600">Acknowledge</button><button type="button" data-action="todo-work-item" data-note-id="${escapeHtml(n.id)}" class="rounded-lg bg-blue-500 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-600">Raise Work Item (TODO)</button><a href="${escapeHtml(n.source_url)}" target="_blank" rel="noreferrer noopener" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">View source</a></div>
  </article>`
}

function renderCalendar(state) {
  const month = state.month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const editing = state.entries.find((e) => e.id === state.editId)
  return `<section class="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
    <article class="rounded-3xl border border-indigo-200 bg-white/90 p-6 shadow-xl shadow-indigo-100/80">
      <div class="mb-4 flex items-center justify-between gap-4"><h2 class="text-2xl font-black text-slate-900">Team Calendar</h2><div class="flex items-center gap-2"><button type="button" data-cal-action="prev-month" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Prev</button><p class="w-40 text-center text-sm font-bold text-slate-800">${month}</p><button type="button" data-cal-action="next-month" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Next</button></div></div>
      <div class="mb-4 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 md:grid-cols-2"><select id="cal-society" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-400"><option value="all">All societies</option>${SOCIETIES.map((s) => `<option${state.calFilter.society === s ? ' selected' : ''}>${s}</option>`).join('')}</select><select id="cal-type" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-400"><option value="all">All event types</option>${EVENT_TYPES.map((t) => `<option${state.calFilter.eventType === t ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="grid grid-cols-7 gap-2 text-center text-xs font-bold uppercase tracking-[0.12em] text-slate-500"><p>Sun</p><p>Mon</p><p>Tue</p><p>Wed</p><p>Thu</p><p>Fri</p><p>Sat</p></div>
      <div class="mt-2 grid grid-cols-7 gap-2">${buildGrid(state.month, state.entries, state.calFilter).map(dayCell).join('')}</div>
    </article>
    <article class="rounded-3xl border border-indigo-200 bg-white/90 p-6 shadow-xl shadow-indigo-100/80">
      <h3 class="text-lg font-black text-slate-900">${editing ? 'Edit Event' : 'Add Event'}</h3><p class="mt-1 text-sm text-slate-600">Entries persist in your browser for monthly planning.</p>
      <form id="cal-form" class="mt-4 space-y-3"><input required type="date" name="date" value="${editing ? escapeHtml(editing.date) : ''}" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400" /><input required type="text" name="title" value="${editing ? escapeHtml(editing.title) : ''}" placeholder="Activity" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400" /><select name="society" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400">${SOCIETIES.map((s) => `<option${editing && editing.society === s ? ' selected' : ''}>${s}</option>`).join('')}</select><select name="eventType" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400">${EVENT_TYPES.map((t) => `<option${editing && editing.eventType === t ? ' selected' : ''}>${t}</option>`).join('')}</select><div class="flex gap-2"><button type="submit" class="rounded-lg bg-indigo-500 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-600">${editing ? 'Update event' : 'Save event'}</button><button type="button" data-cal-action="clear-form" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Clear</button></div></form>
      <div class="mt-6 space-y-2">${entryList(state.month, state.entries, state.calFilter)}</div>
    </article>
  </section>`
}

function buildGrid(monthDate, entries, filter) {
  const y = monthDate.getFullYear(), m = monthDate.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), cells = []
  const filtered = entries.filter((e) => (filter.society === 'all' || e.society === filter.society) && (filter.eventType === 'all' || e.eventType === filter.eventType))
  for (let i = 0; i < first; i += 1) cells.push({ empty: true, entries: [] })
  for (let d = 1; d <= days; d += 1) { const k = isoDate(new Date(y, m, d)); cells.push({ empty: false, day: d, entries: filtered.filter((e) => e.date === k) }) }
  while (cells.length % 7 !== 0) cells.push({ empty: true, entries: [] })
  return cells
}

function dayCell(c) { if (c.empty) return '<div class="h-28 rounded-xl border border-slate-100 bg-slate-50"></div>'; return `<div class="h-28 rounded-xl border border-indigo-100 bg-indigo-50 p-2"><p class="text-xs font-black text-indigo-700">${c.day}</p><div class="mt-2 space-y-1">${c.entries.slice(0, 2).map((e) => `<p class="truncate rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">${escapeHtml(e.title)}</p>`).join('')}${c.entries.length > 2 ? `<p class="text-[11px] font-semibold text-indigo-700">+${c.entries.length - 2} more</p>` : ''}</div></div>` }

function entryList(monthDate, entries, filter) {
  const m = monthDate.getMonth(), y = monthDate.getFullYear()
  const rows = entries.filter((e) => (filter.society === 'all' || e.society === filter.society) && (filter.eventType === 'all' || e.eventType === filter.eventType)).filter((e) => { const d = new Date(e.date); return d.getMonth() === m && d.getFullYear() === y }).sort((a, b) => a.date.localeCompare(b.date))
  if (!rows.length) return '<p class="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-600">No events for this month with current filters.</p>'
  return rows.map((e) => `<div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2"><div class="flex items-center justify-between gap-3"><div><p class="text-sm font-bold text-slate-900">${escapeHtml(e.title)}</p><p class="text-xs text-slate-600">${formatDate(e.date)} - ${escapeHtml(e.society)} - ${escapeHtml(e.eventType)}</p></div><div class="flex gap-1"><button type="button" data-cal-action="edit-entry" data-entry-id="${escapeHtml(e.id)}" class="rounded-md border border-sky-300 bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-100">Edit</button><button type="button" data-cal-action="delete-entry" data-entry-id="${escapeHtml(e.id)}" class="rounded-md border border-rose-300 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100">Delete</button></div></div></div>`).join('')
}

function wireCalendar(state, viewEl, msgEl, rerender) {
  const form = viewEl.querySelector('#cal-form')
  const sf = viewEl.querySelector('#cal-society')
  const tf = viewEl.querySelector('#cal-type')
  if (sf instanceof HTMLSelectElement) sf.addEventListener('change', () => ((state.calFilter.society = sf.value), rerender()))
  if (tf instanceof HTMLSelectElement) tf.addEventListener('change', () => ((state.calFilter.eventType = tf.value), rerender()))
  if (form instanceof HTMLFormElement) form.addEventListener('submit', (e) => {
    e.preventDefault()
    const f = new FormData(form), date = String(f.get('date') || '').trim(), title = String(f.get('title') || '').trim(), society = String(f.get('society') || '').trim(), eventType = String(f.get('eventType') || '').trim()
    if (!date || !title) return showMessage(msgEl, 'Date and activity are required.', 'error')
    if (state.editId) { state.entries = state.entries.map((x) => (x.id === state.editId ? { ...x, date, title, society, eventType } : x)); state.editId = null; showMessage(msgEl, 'Calendar event updated.', 'success') } else { state.entries.push({ id: globalThis.crypto?.randomUUID?.() || String(Date.now()), date, title, society, eventType }); showMessage(msgEl, 'Calendar event saved.', 'success') }
    persistEntries(state.entries); form.reset(); rerender()
  })
  viewEl.addEventListener('click', (e) => {
    const b = e.target
    if (!(b instanceof HTMLButtonElement) || !b.dataset.calAction) return
    if (b.dataset.calAction === 'prev-month') { state.month = new Date(state.month.getFullYear(), state.month.getMonth() - 1, 1); rerender(); return }
    if (b.dataset.calAction === 'next-month') { state.month = new Date(state.month.getFullYear(), state.month.getMonth() + 1, 1); rerender(); return }
    if (b.dataset.calAction === 'clear-form') { state.editId = null; showMessage(msgEl, 'Form cleared.', 'info'); rerender(); return }
    if (b.dataset.calAction === 'edit-entry') { state.editId = b.dataset.entryId || null; rerender(); return }
    if (b.dataset.calAction === 'delete-entry') { const id = b.dataset.entryId; state.entries = state.entries.filter((x) => x.id !== id); if (state.editId === id) state.editId = null; persistEntries(state.entries); showMessage(msgEl, 'Calendar event deleted.', 'info'); rerender() }
  })
}

function renderTeams(state) {
  return `<section class="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
    <article class="rounded-3xl border border-rose-200 bg-white/90 p-6 shadow-xl shadow-rose-100/80">
      <h2 class="text-2xl font-black text-slate-900">Teams</h2>
      <p class="mt-1 text-sm text-slate-600">Create scrum teams, assign owners, and capture profile images.</p>
      <form id="team-form" class="mt-4 space-y-3">
        <input required type="text" name="name" placeholder="Scrum team name" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-rose-400" />
        <textarea name="description" rows="3" placeholder="Optional description" class="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-rose-400"></textarea>
        <button type="submit" class="rounded-lg bg-rose-500 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-600">Create team</button>
      </form>
    </article>
    <article class="space-y-4">${state.teams.length ? state.teams.map((team) => teamCard(team, state.teamDraftImages[team.id] || '')).join('') : '<div class="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">No teams yet. Create your first scrum team.</div>'}</article>
  </section>`
}

function teamCard(team, previewImage) {
  return `<div class="rounded-3xl border border-rose-200 bg-white/90 p-5 shadow-lg shadow-rose-100/70">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div><h3 class="text-lg font-black text-slate-900">${escapeHtml(team.name)}</h3>${team.description ? `<p class="mt-1 text-sm text-slate-600">${escapeHtml(team.description)}</p>` : ''}</div>
      <div class="flex gap-2">
        <button type="button" data-team-action="toggle" data-team-id="${escapeHtml(team.id)}" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">${team.expanded ? 'Collapse' : 'Expand'}</button>
        <button type="button" data-team-action="delete-team" data-team-id="${escapeHtml(team.id)}" class="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100">Delete team</button>
      </div>
    </div>
    ${team.expanded ? `<div class="mt-4 border-t border-rose-100 pt-4">
      <form data-team-member-form="${escapeHtml(team.id)}" class="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
        <input required type="text" name="memberName" placeholder="Person name" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-rose-400" />
        <input required type="text" name="memberTitle" placeholder="Title" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-rose-400" />
        <label class="inline-flex items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" name="isOwner" class="h-4 w-4 rounded border-slate-300 text-rose-500 focus:ring-rose-400" />Team owner</label>
        <input type="file" name="memberImage" accept="image/*" data-team-file-input="${escapeHtml(team.id)}" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
        <div data-team-dropzone="${escapeHtml(team.id)}" class="md:col-span-2 rounded-xl border border-dashed border-rose-300 bg-rose-50 px-4 py-5 text-sm text-rose-800">Drag and drop an image here, or use the file picker above.</div>
        ${previewImage ? `<div class="md:col-span-2"><img src="${previewImage}" alt="Member preview" class="h-20 w-20 rounded-lg border border-rose-200 object-cover" /></div>` : ''}
        <button type="submit" class="rounded-lg bg-rose-500 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-600">Add person</button>
      </form>
      <div class="mt-4 grid gap-3 md:grid-cols-2">${team.members.length ? team.members.map((m) => memberCard(team.id, m)).join('') : '<p class="md:col-span-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-600">No members yet.</p>'}</div>
    </div>` : ''}
  </div>`
}

function memberCard(teamId, member) {
  const initials = member.name.split(/\s+/).map((p) => p[0] || '').join('').slice(0, 2).toUpperCase()
  return `<div class="rounded-2xl border border-slate-200 bg-slate-50 p-3">
    <div class="flex items-center gap-3">
      ${member.image ? `<img src="${member.image}" alt="${escapeHtml(member.name)}" class="h-14 w-14 rounded-lg border border-slate-200 object-cover" />` : `<div class="flex h-14 w-14 items-center justify-center rounded-lg border border-slate-200 bg-white text-sm font-black text-slate-700">${escapeHtml(initials)}</div>`}
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-bold text-slate-900">${escapeHtml(member.name)}</p>
        <p class="truncate text-xs text-slate-600">${escapeHtml(member.title)}</p>
        ${member.isOwner ? '<span class="mt-1 inline-flex rounded-full border border-emerald-300 bg-emerald-100 px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.1em] text-emerald-800">Owner</span>' : ''}
      </div>
      <button type="button" data-team-action="delete-member" data-team-id="${escapeHtml(teamId)}" data-member-id="${escapeHtml(member.id)}" class="rounded-md border border-rose-300 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100">Remove</button>
    </div>
  </div>`
}

function wireTeams(state, viewEl, msgEl, rerender) {
  const teamForm = viewEl.querySelector('#team-form')
  if (teamForm instanceof HTMLFormElement) teamForm.addEventListener('submit', (e) => {
    e.preventDefault()
    const f = new FormData(teamForm), name = String(f.get('name') || '').trim(), description = String(f.get('description') || '').trim()
    if (!name) return showMessage(msgEl, 'Team name is required.', 'error')
    state.teams.push({ id: globalThis.crypto?.randomUUID?.() || String(Date.now()), name, description, expanded: true, members: [] })
    persistTeams(state.teams)
    teamForm.reset()
    showMessage(msgEl, 'Team created.', 'success')
    rerender()
  })

  viewEl.querySelectorAll('[data-team-dropzone]').forEach((zone) => {
    if (!(zone instanceof HTMLElement)) return
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('bg-rose-100') })
    zone.addEventListener('dragleave', () => zone.classList.remove('bg-rose-100'))
    zone.addEventListener('drop', async (e) => {
      e.preventDefault()
      zone.classList.remove('bg-rose-100')
      const teamId = zone.dataset.teamDropzone
      const file = e.dataTransfer?.files?.[0]
      if (!teamId || !file || !file.type.startsWith('image/')) return
      state.teamDraftImages[teamId] = await readAsDataUrl(file)
      rerender()
    })
  })

  viewEl.querySelectorAll('[data-team-file-input]').forEach((input) => {
    if (!(input instanceof HTMLInputElement)) return
    input.addEventListener('change', async () => {
      const teamId = input.dataset.teamFileInput
      const file = input.files?.[0]
      if (!teamId || !file || !file.type.startsWith('image/')) return
      state.teamDraftImages[teamId] = await readAsDataUrl(file)
      rerender()
    })
  })

  viewEl.querySelectorAll('[data-team-member-form]').forEach((form) => {
    if (!(form instanceof HTMLFormElement)) return
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      const teamId = form.dataset.teamMemberForm
      if (!teamId) return
      const f = new FormData(form), name = String(f.get('memberName') || '').trim(), title = String(f.get('memberTitle') || '').trim(), isOwner = String(f.get('isOwner') || '') === 'on'
      if (!name || !title) return showMessage(msgEl, 'Person name and title are required.', 'error')
      state.teams = state.teams.map((team) => {
        if (team.id !== teamId) return team
        const members = isOwner ? team.members.map((m) => ({ ...m, isOwner: false })) : [...team.members]
        members.push({ id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`, name, title, isOwner, image: state.teamDraftImages[teamId] || '' })
        return { ...team, members }
      })
      delete state.teamDraftImages[teamId]
      persistTeams(state.teams)
      showMessage(msgEl, 'Team member added.', 'success')
      rerender()
    })
  })

  viewEl.addEventListener('click', (e) => {
    const b = e.target
    if (!(b instanceof HTMLButtonElement) || !b.dataset.teamAction) return
    const teamId = b.dataset.teamId
    if (b.dataset.teamAction === 'toggle' && teamId) {
      state.teams = state.teams.map((team) => (team.id === teamId ? { ...team, expanded: !team.expanded } : team))
      persistTeams(state.teams)
      rerender()
      return
    }
    if (b.dataset.teamAction === 'delete-team' && teamId) {
      state.teams = state.teams.filter((team) => team.id !== teamId)
      delete state.teamDraftImages[teamId]
      persistTeams(state.teams)
      showMessage(msgEl, 'Team deleted.', 'info')
      rerender()
      return
    }
    if (b.dataset.teamAction === 'delete-member' && teamId && b.dataset.memberId) {
      const memberId = b.dataset.memberId
      state.teams = state.teams.map((team) => (team.id === teamId ? { ...team, members: team.members.filter((m) => m.id !== memberId) } : team))
      persistTeams(state.teams)
      showMessage(msgEl, 'Team member removed.', 'info')
      rerender()
    }
  })
}

function loadEntries() { try { const s = localStorage.getItem(STORAGE_KEY); const arr = s ? JSON.parse(s) : []; return Array.isArray(arr) ? arr.filter((x) => x && x.id && x.date && x.title) : [] } catch { return [] } }
function persistEntries(entries) { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)) }
function loadTeams() { try { const s = localStorage.getItem(STORAGE_TEAM_KEY); const arr = s ? JSON.parse(s) : []; return Array.isArray(arr) ? arr.filter((x) => x && x.id && x.name && Array.isArray(x.members)).map((x) => ({ ...x, expanded: Boolean(x.expanded), members: x.members.map((m) => ({ ...m, image: m.image || '', isOwner: Boolean(m.isOwner) })) })) : [] } catch { return [] } }
function persistTeams(teams) { localStorage.setItem(STORAGE_TEAM_KEY, JSON.stringify(teams)) }
function renderProject() { return '<section class="rounded-3xl border border-amber-200 bg-white/90 p-8 shadow-xl shadow-amber-100/80"><p class="inline-flex rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-amber-800">Placeholder</p><h2 class="mt-4 text-3xl font-black text-slate-900">Project 3 Space</h2><p class="mt-3 max-w-2xl text-lg text-slate-700">This area is intentionally empty for your next internal DevOps project.</p><div class="mt-6 rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-6 text-sm text-slate-700">TODO: Define scope, ownership, KPIs, and integration path for this module.</div></section>' }
function showMessage(el, text, type) { const s = { success: 'border-emerald-300 bg-emerald-50 text-emerald-900', error: 'border-rose-300 bg-rose-50 text-rose-900', info: 'border-sky-300 bg-sky-50 text-sky-900' }; el.className = `mb-4 rounded-xl border px-4 py-3 text-sm font-medium ${s[type] || s.info}`; el.textContent = text; el.classList.remove('hidden') }
function hideMessage(el) { el.classList.add('hidden'); el.textContent = '' }
function formatDate(v) { const d = new Date(v); return Number.isNaN(d.getTime()) ? v : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' }) }
function isoDate(d) { return d.toISOString().slice(0, 10) }
function readAsDataUrl(file) { return new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result || '')); r.onerror = () => reject(new Error('Image read failed')); r.readAsDataURL(file) }) }
function escapeHtml(v) { return String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;') }
