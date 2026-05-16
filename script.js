const EMOJIS = ['🎂','🎉','✈️','🎓','💼','🏖️','🎵','🏆','🎁','💍','🏠','🌟'];
let selectedEmoji = EMOJIS[0];
let events = JSON.parse(localStorage.getItem('countdown-events') || '[]');
let ticker;

function save() { localStorage.setItem('countdown-events', JSON.stringify(events)); }

function renderEmojiRow() {
  const row = document.getElementById('emoji-row');
  row.innerHTML = EMOJIS.map(e =>
    `<button class="emoji-btn${e === selectedEmoji ? ' active' : ''}" onclick="selectEmoji('${e}')">${e}</button>`
  ).join('');
}

function selectEmoji(e) { selectedEmoji = e; renderEmojiRow(); }

function addEvent() {
  const name = document.getElementById('input-name').value.trim();
  const date = document.getElementById('input-date').value;
  if (!name || !date) return;
  events.push({ id: Date.now(), name, date, emoji: selectedEmoji });
  events.sort((a,b) => new Date(a.date) - new Date(b.date));
  save();
  document.getElementById('input-name').value = '';
  document.getElementById('input-date').value = '';
  renderEvents();
}

function deleteEvent(id) {
  events = events.filter(e => e.id !== id);
  save();
  renderEvents();
}

function getCountdown(dateStr) {
  const now = new Date();
  const target = new Date(dateStr + 'T00:00:00');
  const diff = target - now;
  if (diff <= 0) return null;
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  return { days, hours, mins, secs };
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function renderEvents() {
  const grid = document.getElementById('events-grid');
  if (!events.length) {
    grid.innerHTML = '<div class="empty">No events yet — add one above.</div>';
    return;
  }
  grid.innerHTML = events.map(ev => {
    const cd = getCountdown(ev.date);
    const countdownHTML = cd
      ? `<div class="countdown">
          <div class="unit"><div class="unit-num" id="d-${ev.id}">${cd.days}</div><div class="unit-label">days</div></div>
          <div class="unit"><div class="unit-num" id="h-${ev.id}">${cd.hours}</div><div class="unit-label">hrs</div></div>
          <div class="unit"><div class="unit-num" id="m-${ev.id}">${cd.mins}</div><div class="unit-label">min</div></div>
          <div class="unit"><div class="unit-num" id="s-${ev.id}">${cd.secs}</div><div class="unit-label">sec</div></div>
         </div>`
      : `<div class="past-label">This event has passed</div>`;
    return `
      <div class="event-card${cd ? '' : ' past'}">
        <div class="card-top">
          <span class="card-icon">${ev.emoji}</span>
          <button class="delete-btn" onclick="deleteEvent(${ev.id})">&#x2715;</button>
        </div>
        <div class="card-name">${ev.name}</div>
        <div class="card-date">${formatDate(ev.date)}</div>
        ${countdownHTML}
      </div>`;
  }).join('');
}

function tick() {
  events.forEach(ev => {
    const cd = getCountdown(ev.date);
    if (!cd) return;
    const d = document.getElementById(`d-${ev.id}`);
    const h = document.getElementById(`h-${ev.id}`);
    const m = document.getElementById(`m-${ev.id}`);
    const s = document.getElementById(`s-${ev.id}`);
    if (d) d.textContent = cd.days;
    if (h) h.textContent = cd.hours;
    if (m) m.textContent = cd.mins;
    if (s) s.textContent = cd.secs;
  });
}

// Initialize when DOM loaded
document.addEventListener('DOMContentLoaded', function() {
  renderEmojiRow();
  renderEvents();
  ticker = setInterval(tick, 1000);
  document.getElementById('input-name').addEventListener('keydown', e => { 
    if (e.key === 'Enter') addEvent(); 
  });
});
