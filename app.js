const STATUS_LABELS = {
  todo: 'To do',
  in_progress: 'In progress',
  client_review: 'Client review',
  blocked: 'Blocked',
  done: 'Done'
};

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

// ?state=empty and ?state=overload let a reviewer see those states
function applyState(items) {
  const state = new URLSearchParams(location.search).get('state');
  if (state === 'empty') return [];
  if (state === 'overload') return Array(5).fill(items).flat();
  return items;
}

async function main() {
  const get = async url => (await fetch(url)).json();
  const data = await get('data/work-items.json');
  const { people, clients } = await get('data/people-and-clients.json');
  const today = data.today;
  const items = applyState(data.items);
  const names = Object.fromEntries(people.map(p => [p.initials, p.name]));

  const end = new Date(today);
  end.setDate(end.getDate() + 2);
  const soon = end.toISOString().slice(0, 10);

  document.getElementById('subtitle').textContent =
    `${items.length} items across ${new Set(items.map(i => i.client)).size} clients`;
  document.getElementById('client-links').innerHTML = clients
    .map(c => `<a class="nav-link" href="#">${escapeHtml(c.name)}</a>`).join('');

  const option = (value, label) =>
    `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`;
  const box = document.createElement('section');
  box.className = 'board';
  box.innerHTML = `
    <div class="filters">
      <select id="client" aria-label="Client">${option('', 'All clients') + clients.map(c => option(c.name, c.name)).join('')}</select>
      <select id="owner" aria-label="Owner">${option('', 'All owners') + people.map(p => option(p.initials, p.name)).join('')}</select>
      <input id="search" type="search" placeholder="Search title" aria-label="Search title">
    </div>
    <div id="tabs"></div>
    <div id="list"></div>`;
  document.querySelector('.page-head').after(box);

  const $ = id => box.querySelector('#' + id);
  let active = 'Late';
  let limit = 20;

  function render() {
    const text = $('search').value.trim().toLowerCase();
    const shown = items.filter(i =>
      (!$('client').value || i.client === $('client').value) &&
      (!$('owner').value || i.owners.includes($('owner').value)) &&
      i.title.toLowerCase().includes(text));

    const open = shown.filter(i => i.status !== 'done');
    const groups = {
      'Late': open.filter(i => i.due < today),
      'Blocked': open.filter(i => i.status === 'blocked'),
      'Client review': open.filter(i => i.status === 'client_review'),
      'Due soon': open.filter(i => i.due >= today && i.due <= soon),
      'Other open': open.filter(i => i.due > soon && !['blocked', 'client_review'].includes(i.status)),
      'Done': shown.filter(i => i.status === 'done')
    };

    $('tabs').innerHTML = Object.keys(groups).map(name =>
      `<button data-group="${name}" class="${name === active ? 'active' : ''}">${name}: ${groups[name].length}</button>`
    ).join('');

    const rows = [...groups[active]].sort((a, b) => a.due.localeCompare(b.due));
    const list = rows.slice(0, limit).map(i => {
      const days = Math.round((new Date(today) - new Date(i.due)) / 86400000);
      const when = i.status !== 'done' && days > 0
        ? `${days} ${days === 1 ? 'day' : 'days'} late`
        : `Due ${i.due}`;
      const flags = [
        i.status === 'blocked' ? 'Blocked' : '',
        i.priority === 'urgent' ? 'Urgent' : ''
      ].filter(Boolean).join(', ');
      const owners = i.owners.map(o => names[o] || o).join(', ');
      return `
        <details>
          <summary>${escapeHtml(i.title)} | ${escapeHtml(owners)} | ${when}${flags ? ' | ' + flags : ''}</summary>
          <p>${escapeHtml(i.id)} | ${escapeHtml(i.client)} | ${escapeHtml(i.brand)} | ${escapeHtml(i.type)} | ${STATUS_LABELS[i.status]} | ${escapeHtml(i.priority)}</p>
        </details>`;
    }).join('');

    const message = items.length ? 'Nothing matches here.' : 'No work yet. New jobs will show up here.';
    const more = rows.length > limit ? `<button data-more>Show ${rows.length - limit} more</button>` : '';
    $('list').innerHTML = `<h2>${active}</h2>` + (list || `<p>${message}</p>`) + more;
  }

  box.addEventListener('input', render);
  box.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.group) {
      active = button.dataset.group;
      limit = 20;
    } else {
      limit = Infinity;
    }
    render();
  });

  render();
}

main();