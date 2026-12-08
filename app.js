const KEY = 'sleep_records_v1'
let state = { currentStart: null, sessions: [] }

function load() {
  try { state = JSON.parse(localStorage.getItem(KEY)) || state } catch {}
  if (!state.sessions) state.sessions = []
}
function save() { localStorage.setItem(KEY, JSON.stringify(state)) }

function fmtDur(ms) {
  if (!Number.isFinite(ms) || ms < 0) ms = 0
  const totalMin = Math.round(ms / 60000)
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  return h > 0 ? `${h}小时${m}分` : `${m}分`
}
function fmtTime(ts) {
  return new Date(ts).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

const els = {
  statusValue: document.getElementById('statusValue'),
  statusSub: document.getElementById('statusSub'),
  startBtn: document.getElementById('startBtn'),
  stopBtn: document.getElementById('stopBtn'),
  count: document.getElementById('count'),
  avg: document.getElementById('avg'),
  total: document.getElementById('total'),
  list: document.getElementById('list'),
  empty: document.getElementById('empty'),
  clearBtn: document.getElementById('clearBtn'),
  exportBtn: document.getElementById('exportBtn'),
}

function render() {
  if (state.currentStart) {
    const dur = Date.now() - state.currentStart
    els.statusValue.textContent = '睡眠中'
    els.statusSub.textContent = `已 ${fmtDur(dur)} · 开始于 ${fmtTime(state.currentStart)}`
  } else if (state.sessions.length) {
    els.statusValue.textContent = '未开始'
    els.statusSub.textContent = `上次 ${fmtDur(state.sessions[0].duration)}`
  } else {
    els.statusValue.textContent = '未开始'
    els.statusSub.textContent = '—'
  }
  const count = state.sessions.length
  els.count.textContent = count
  const totalMs = state.sessions.reduce((a, s) => a + (s.duration || 0), 0)
  els.total.textContent = count ? fmtDur(totalMs) : '—'
  els.avg.textContent = count ? fmtDur(totalMs / count) : '—'

  els.list.innerHTML = ''
  if (count === 0) {
    els.empty.style.display = 'block'
  } else {
    els.empty.style.display = 'none'
    state.sessions.slice(0, 50).forEach((s) => {
      const li = document.createElement('li')
      li.innerHTML = `<div><div class="main">${fmtTime(s.start)} → ${fmtTime(s.end)}</div><div class="sub">${new Date(s.start).toLocaleDateString('zh-CN')}</div></div><div class="dur">${fmtDur(s.duration)}</div>`
      els.list.appendChild(li)
    })
  }
}

els.startBtn.addEventListener('click', () => {
  if (state.currentStart) { alert('已在睡眠中'); return }
  state.currentStart = Date.now()
  save(); render()
})
els.stopBtn.addEventListener('click', () => {
  if (!state.currentStart) { alert('没有进行中的睡眠'); return }
  const end = Date.now()
  const dur = end - state.currentStart
  state.sessions.unshift({ start: state.currentStart, end, duration: dur })
  if (state.sessions.length > 100) state.sessions = state.sessions.slice(0, 100)
  state.currentStart = null
  save(); render()
})
els.clearBtn.addEventListener('click', () => {
  if (!confirm('确定清空所有记录？')) return
  state = { currentStart: null, sessions: [] }
  save(); render()
})
els.exportBtn.addEventListener('click', () => {
  const rows = [['开始时间', '结束时间', '时长(分钟)']]
  state.sessions.forEach((s) => rows.push([new Date(s.start).toISOString(), new Date(s.end).toISOString(), Math.round(s.duration / 60000)]))
  const csv = rows.map((r) => r.join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = `sleep-${new Date().toISOString().slice(0, 10)}.csv`
  a.click(); URL.revokeObjectURL(url)
})

load(); render()
if (state.currentStart) setInterval(render, 60000)
EOF
echo done