const STORAGE_KEY = 'engineering-portal-calendar-v1'

const REVIEW_STATUS_LABELS = {
  pending: 'Pending review',
  acknowledged_no_action: 'Acknowledged - no further action',
  work_item_raised: 'Work item raised'
}

const REVIEW_STATUS_BADGES = {
  pending: 'bg-amber-100 text-amber-800 border-amber-300',
  acknowledged_no_action: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  work_item_raised: 'bg-blue-100 text-blue-800 border-blue-300'
}

const NAV_ITEMS = [
  { id: 'home', label: 'Welcome' },
  { id: 'monitoring', label: 'Monitoring' },
  { id: 'calendar', label: 'Team Calendar' },
  { id: 'project', label: 'Project 3 (Placeholder)' }
]

const SOCIETY_OPTIONS = [
  'Platform Guild',
  'Reliability Society',
  'Security Council',
  'Delivery Chapter',
  'Observability Circle'
]

const EVENT_TYPE_OPTIONS = [
  'Standup',
  'Release Review',
  'Maintenance Window',
  'Training',
  'Town Hall'
]

export function renderApp() {
  return `
    <div class="portal-shell min-h-screen">
      <header class="sticky top-0 z-20 border-b border-cyan-200/70 bg-white/85 backdrop-blur">
        <div class="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <p class="text-xs font-bold uppercase tracking-[0.18em] text-cyan-700">Internal Engineering Portal</p>
            <h1 class="text-lg font-black text-slate-900">Platform Enablement Hub</h1>
          </div>
          <nav class="flex flex-wrap gap-2" id="top-nav">
            ${NAV_ITEMS.map(renderNavButton).join('')}
          </nav>
        </div>
      </header>

      <main class="mx-auto max-w-6xl px-6 py-8">
        <section id="portal-message" class="mb-4 hidden rounded-xl border px-4 py-3 text-sm font-medium"></section>
        <section id="portal-view"></section>
      </main>
    </div>
  `
}

export async function initApp(options = {}) {
  const state = {
    currentView: 'home',
    apiBaseUrl: options.apiBaseUrl || 'http://127.0.0.1:8000',
    releaseNotes: [],
    calendarMonthDate: new Date(),
    calendarEntries: loadCalendarEntries()
  }

  const viewEl = document.querySelector('#portal-view')
  const navEl = document.querySelector('#top-nav')
  const messageEl = document.querySelector('#portal-message')

  if (!viewEl || !navEl || !messageEl) {
    return
  }

  const renderCurrentView = async () => {
    setActiveNav(navEl, state.currentView)

    if (state.currentView === 'home') {
      viewEl.innerHTML = renderHomeView()
      return
    }

    if (state.currentView === 'monitoring') {
      viewEl.innerHTML = renderMonitoringShell()
      await hydrateMonitoring(state, messageEl)
      return
    }

    if (state.currentView === 'calendar') {
      viewEl.innerHTML = renderCalendarView(state)
      wireCalendarInteractions(state, viewEl, messageEl, renderCurrentView)
      return
    }

    viewEl.innerHTML = renderPlaceholderView()
  }

  navEl.addEventListener('click', async (event) => {
    const target = event.target
    if (!(target instanceof HTMLButtonElement)) {
      return
    }

    const viewId = target.dataset.viewId
    if (!viewId || viewId === state.currentView) {
      return
    }

    state.currentView = viewId
    hideMessage(messageEl)
    await renderCurrentView()
  })

  await renderCurrentView()
}

function renderNavButton(item) {
  return `
    <button
      type="button"
      data-view-id="${item.id}"
      class="nav-item rounded-lg border border-transparent px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:bg-cyan-100"
    >
      ${item.label}
    </button>
  `
}

function setActiveNav(navEl, viewId) {
  navEl.querySelectorAll('[data-view-id]').forEach((button) => {
    if (!(button instanceof HTMLButtonElement)) {
      return
    }

    const active = button.dataset.viewId === viewId
    button.classList.toggle('bg-cyan-500', active)
    button.classList.toggle('text-white', active)
    button.classList.toggle('border-cyan-500', active)
    button.classList.toggle('shadow-sm', active)
  })
}

function renderHomeView() {
  return `
    <section class="rounded-3xl border border-cyan-200 bg-white/90 p-8 shadow-xl shadow-cyan-100/80">
      <p class="inline-flex rounded-full border border-emerald-200 bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-emerald-800">
        Notification Enablement
      </p>
      <h2 class="mt-4 text-4xl font-black tracking-tight text-slate-900">Welcome to the Internal Engineering Portal</h2>
      <p class="mt-4 max-w-3xl text-lg leading-8 text-slate-700">
        New features are coming soon. This portal is evolving into a notification enablement and self-service destination for platform engineering teams.
      </p>
      <div class="mt-8 grid gap-4 md:grid-cols-3">
        <div class="rounded-2xl border border-cyan-200 bg-cyan-50 p-4">
          <h3 class="text-sm font-black uppercase tracking-[0.14em] text-cyan-700">Monitoring</h3>
          <p class="mt-2 text-sm text-slate-700">Track and acknowledge release notes for critical toolchain services.</p>
        </div>
        <div class="rounded-2xl border border-indigo-200 bg-indigo-50 p-4">
          <h3 class="text-sm font-black uppercase tracking-[0.14em] text-indigo-700">Team Calendar</h3>
          <p class="mt-2 text-sm text-slate-700">Plan society-based events with persistent monthly scheduling.</p>
        </div>
        <div class="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <h3 class="text-sm font-black uppercase tracking-[0.14em] text-amber-700">Project 3</h3>
          <p class="mt-2 text-sm text-slate-700">Reserved placeholder for your next internal engineering project.</p>
        </div>
      </div>
    </section>
  `
}

function renderMonitoringShell() {
  return `
    <section class="rounded-3xl border border-cyan-200 bg-white/85 p-6 shadow-xl shadow-cyan-100/80 lg:p-8">
      <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-2xl font-black tracking-tight text-slate-900">Monitoring: Release Notes Adoption</h2>
          <p class="mt-1 text-sm text-slate-600">Review change logs for core services and mark acknowledgement outcomes.</p>
        </div>
        <p id="release-notes-meta" class="text-sm text-slate-600"></p>
      </div>
      <div id="release-notes-list" class="grid gap-5 lg:grid-cols-3"></div>
    </section>
  `
}

async function hydrateMonitoring(state, messageEl) {
  const listEl = document.querySelector('#release-notes-list')
  const metaEl = document.querySelector('#release-notes-meta')
  if (!listEl || !metaEl) {
    return
  }

  listEl.innerHTML = renderLoadingCards()

  try {
    const response = await fetch(`${state.apiBaseUrl}/api/release-notes`)
    if (!response.ok) {
      throw new Error(`Failed to load release notes: ${response.status}`)
    }

    const payload = await response.json()
    state.releaseNotes = payload.items || []
    metaEl.textContent = `Last fetched: ${formatDate(payload.generated_at)}`
    listEl.innerHTML = state.releaseNotes.map(renderReleaseNoteCard).join('')
  } catch (error) {
    listEl.innerHTML = ''
    showMessage(messageEl, `Unable to load release notes from ${state.apiBaseUrl}.`, 'error')
    return
  }

  listEl.addEventListener('click', async (event) => {
    const target = event.target
    if (!(target instanceof HTMLButtonElement)) {
      return
    }

    const noteId = target.dataset.noteId
    if (!noteId) {
      return
    }

    if (target.dataset.action === 'todo-work-item') {
      showMessage(messageEl, 'TODO: work item integration is a placeholder for now.', 'info')
      return
    }

    if (target.dataset.action === 'acknowledge') {
      target.disabled = true
      target.textContent = 'Saving...'

      try {
        const response = await fetch(`${state.apiBaseUrl}/api/release-notes/${noteId}/ack`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ decision: 'acknowledged_no_action' })
        })

        if (!response.ok) {
          throw new Error(`Failed to save acknowledgment: ${response.status}`)
        }

        const updated = await response.json()
        state.releaseNotes = state.releaseNotes.map((item) => (item.id === noteId ? updated : item))
        listEl.innerHTML = state.releaseNotes.map(renderReleaseNoteCard).join('')
        showMessage(messageEl, `${updated.tool_name} marked acknowledged.`, 'success')
      } catch (error) {
        showMessage(messageEl, 'Could not save acknowledgment. Try again.', 'error')
      }
    }
  })
}

function renderReleaseNoteCard(item) {
  const statusClass = REVIEW_STATUS_BADGES[item.review_status] || REVIEW_STATUS_BADGES.pending
  const statusLabel = REVIEW_STATUS_LABELS[item.review_status] || REVIEW_STATUS_LABELS.pending

  return `
    <article class="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div class="flex items-start justify-between gap-3">
        <h3 class="text-lg font-bold leading-6 text-slate-900">${escapeHtml(item.tool_name)}</h3>
        <span class="rounded-full border px-3 py-1 text-xs font-semibold ${statusClass}">
          ${statusLabel}
        </span>
      </div>
      <p class="mt-2 text-sm text-slate-600">Version: <strong>${escapeHtml(item.version)}</strong></p>
      <p class="mt-1 text-sm text-slate-600">Published: ${formatDate(item.published_at)}</p>
      <p class="mt-3 text-sm leading-6 text-slate-700">${escapeHtml(item.summary)}</p>
      <h4 class="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-slate-700">Highlights</h4>
      <ul class="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
        ${item.highlights.map((point) => `<li>${escapeHtml(point)}</li>`).join('')}
      </ul>
      <div class="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          data-action="acknowledge"
          data-note-id="${escapeHtml(item.id)}"
          class="rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Acknowledge
        </button>
        <button
          type="button"
          data-action="todo-work-item"
          data-note-id="${escapeHtml(item.id)}"
          class="rounded-lg bg-blue-500 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-600"
        >
          Raise Work Item (TODO)
        </button>
        <a
          href="${escapeHtml(item.source_url)}"
          target="_blank"
          rel="noreferrer noopener"
          class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
        >
          View source
        </a>
      </div>
    </article>
  `
}

function renderCalendarView(state) {
  const monthLabel = state.calendarMonthDate.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric'
  })
  const grid = buildMonthGrid(state.calendarMonthDate, state.calendarEntries)

  return `
    <section class="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <article class="rounded-3xl border border-indigo-200 bg-white/90 p-6 shadow-xl shadow-indigo-100/80">
        <div class="mb-4 flex items-center justify-between gap-4">
          <h2 class="text-2xl font-black text-slate-900">Team Calendar</h2>
          <div class="flex items-center gap-2">
            <button type="button" data-cal-action="prev-month" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Prev</button>
            <p class="w-40 text-center text-sm font-bold text-slate-800">${monthLabel}</p>
            <button type="button" data-cal-action="next-month" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Next</button>
          </div>
        </div>
        <div class="grid grid-cols-7 gap-2 text-center text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
          <p>Sun</p><p>Mon</p><p>Tue</p><p>Wed</p><p>Thu</p><p>Fri</p><p>Sat</p>
        </div>
        <div class="mt-2 grid grid-cols-7 gap-2">
          ${grid.map(renderDayCell).join('')}
        </div>
      </article>

      <article class="rounded-3xl border border-indigo-200 bg-white/90 p-6 shadow-xl shadow-indigo-100/80">
        <h3 class="text-lg font-black text-slate-900">Add / Update Event</h3>
        <p class="mt-1 text-sm text-slate-600">Entries persist in your browser for monthly planning.</p>
        <form id="calendar-form" class="mt-4 space-y-3">
          <label class="block text-sm font-semibold text-slate-700">
            Date
            <input required type="date" name="date" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400" />
          </label>
          <label class="block text-sm font-semibold text-slate-700">
            Activity
            <input required type="text" name="title" placeholder="e.g. Sprint release review" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400" />
          </label>
          <label class="block text-sm font-semibold text-slate-700">
            Society
            <select name="society" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400">
              ${SOCIETY_OPTIONS.map((option) => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join('')}
            </select>
          </label>
          <label class="block text-sm font-semibold text-slate-700">
            Event type
            <select name="eventType" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-400">
              ${EVENT_TYPE_OPTIONS.map((option) => `<option value="${escapeHtml(option)}">${escapeHtml(option)}</option>`).join('')}
            </select>
          </label>
          <div class="flex gap-2">
            <button type="submit" class="rounded-lg bg-indigo-500 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-600">Save event</button>
            <button type="button" data-cal-action="clear-form" class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Clear</button>
          </div>
        </form>
        <div class="mt-6">
          <h4 class="text-sm font-black uppercase tracking-[0.12em] text-slate-600">This month</h4>
          <div class="mt-2 space-y-2" id="calendar-entry-list">
            ${renderEntryList(state.calendarMonthDate, state.calendarEntries)}
          </div>
        </div>
      </article>
    </section>
  `
}

function buildMonthGrid(monthDate, entries) {
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const firstDay = new Date(year, month, 1)
  const startDayOfWeek = firstDay.getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells = []
  for (let i = 0; i < startDayOfWeek; i += 1) {
    cells.push({ empty: true, day: '', entries: [] })
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dateKey = isoDate(new Date(year, month, day))
    const dayEntries = entries.filter((entry) => entry.date === dateKey)
    cells.push({ empty: false, day, dateKey, entries: dayEntries })
  }

  while (cells.length % 7 !== 0) {
    cells.push({ empty: true, day: '', entries: [] })
  }

  return cells
}

function renderDayCell(cell) {
  if (cell.empty) {
    return `<div class="h-28 rounded-xl border border-slate-100 bg-slate-50"></div>`
  }

  return `
    <div class="h-28 rounded-xl border border-indigo-100 bg-indigo-50 p-2">
      <p class="text-xs font-black text-indigo-700">${cell.day}</p>
      <div class="mt-2 space-y-1">
        ${cell.entries
          .slice(0, 2)
          .map((entry) => `<p class="truncate rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">${escapeHtml(entry.title)}</p>`)
          .join('')}
        ${cell.entries.length > 2 ? `<p class="text-[11px] font-semibold text-indigo-700">+${cell.entries.length - 2} more</p>` : ''}
      </div>
    </div>
  `
}

function renderEntryList(monthDate, entries) {
  const month = monthDate.getMonth()
  const year = monthDate.getFullYear()
  const monthlyEntries = entries
    .filter((entry) => {
      const date = new Date(entry.date)
      return date.getMonth() === month && date.getFullYear() === year
    })
    .sort((a, b) => a.date.localeCompare(b.date))

  if (monthlyEntries.length === 0) {
    return `<p class="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-600">No events for this month yet.</p>`
  }

  return monthlyEntries
    .map(
      (entry) => `
      <div class="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
        <div class="flex items-center justify-between gap-3">
          <div>
            <p class="text-sm font-bold text-slate-900">${escapeHtml(entry.title)}</p>
            <p class="text-xs text-slate-600">${formatDate(entry.date)} - ${escapeHtml(entry.society)} - ${escapeHtml(entry.eventType)}</p>
          </div>
          <button type="button" data-cal-action="delete-entry" data-entry-id="${escapeHtml(entry.id)}" class="rounded-md border border-rose-300 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100">Delete</button>
        </div>
      </div>
    `
    )
    .join('')
}

function wireCalendarInteractions(state, viewEl, messageEl, rerender) {
  const formEl = viewEl.querySelector('#calendar-form')
  if (formEl instanceof HTMLFormElement) {
    formEl.addEventListener('submit', (event) => {
      event.preventDefault()
      const formData = new FormData(formEl)
      const date = String(formData.get('date') || '').trim()
      const title = String(formData.get('title') || '').trim()
      const society = String(formData.get('society') || '').trim()
      const eventType = String(formData.get('eventType') || '').trim()

      if (!date || !title) {
        showMessage(messageEl, 'Date and activity are required.', 'error')
        return
      }

      state.calendarEntries.push({
        id: globalThis.crypto?.randomUUID?.() || String(Date.now()),
        date,
        title,
        society,
        eventType
      })
      persistCalendarEntries(state.calendarEntries)
      formEl.reset()
      showMessage(messageEl, 'Calendar event saved.', 'success')
      rerender()
    })
  }

  viewEl.addEventListener('click', (event) => {
    const target = event.target
    if (!(target instanceof HTMLButtonElement)) {
      return
    }

    const action = target.dataset.calAction
    if (!action) {
      return
    }

    if (action === 'prev-month') {
      state.calendarMonthDate = new Date(state.calendarMonthDate.getFullYear(), state.calendarMonthDate.getMonth() - 1, 1)
      rerender()
      return
    }

    if (action === 'next-month') {
      state.calendarMonthDate = new Date(state.calendarMonthDate.getFullYear(), state.calendarMonthDate.getMonth() + 1, 1)
      rerender()
      return
    }

    if (action === 'clear-form') {
      const form = viewEl.querySelector('#calendar-form')
      if (form instanceof HTMLFormElement) {
        form.reset()
      }
      return
    }

    if (action === 'delete-entry') {
      const entryId = target.dataset.entryId
      state.calendarEntries = state.calendarEntries.filter((entry) => entry.id !== entryId)
      persistCalendarEntries(state.calendarEntries)
      showMessage(messageEl, 'Calendar event deleted.', 'info')
      rerender()
    }
  })
}

function loadCalendarEntries() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) {
      return []
    }

    const parsed = JSON.parse(stored)
    if (!Array.isArray(parsed)) {
      return []
    }

    return parsed.filter((item) => item && item.id && item.date && item.title)
  } catch (error) {
    return []
  }
}

function persistCalendarEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
}

function renderPlaceholderView() {
  return `
    <section class="rounded-3xl border border-amber-200 bg-white/90 p-8 shadow-xl shadow-amber-100/80">
      <p class="inline-flex rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-amber-800">Placeholder</p>
      <h2 class="mt-4 text-3xl font-black text-slate-900">Project 3 Space</h2>
      <p class="mt-3 max-w-2xl text-lg text-slate-700">
        This area is intentionally empty for your next internal tool project.
      </p>
      <div class="mt-6 rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-6 text-sm text-slate-700">
        TODO: Define scope, ownership, and integration path for this module.
      </div>
    </section>
  `
}

function renderLoadingCards() {
  return [1, 2, 3]
    .map(
      () => `
      <div class="h-64 animate-pulse rounded-2xl border border-slate-200 bg-gradient-to-br from-cyan-100 to-blue-100"></div>
    `
    )
    .join('')
}

function showMessage(messageEl, text, type) {
  const styles = {
    success: 'border-emerald-300 bg-emerald-50 text-emerald-900',
    error: 'border-rose-300 bg-rose-50 text-rose-900',
    info: 'border-sky-300 bg-sky-50 text-sky-900'
  }

  messageEl.className = `mb-4 rounded-xl border px-4 py-3 text-sm font-medium ${styles[type] || styles.info}`
  messageEl.textContent = text
  messageEl.classList.remove('hidden')
}

function hideMessage(messageEl) {
  messageEl.classList.add('hidden')
  messageEl.textContent = ''
}

function formatDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit'
  })
}

function isoDate(date) {
  return date.toISOString().slice(0, 10)
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
