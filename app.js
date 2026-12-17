// Renders the "All work" page from data/work-items.json.
// This is the starting point of the assignment: change anything you like.

const STATUS_LABELS = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDue(iso) {
  const [, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function renderRow(item, today) {
  const done = item.status === "done";
  const overdue = !done && item.due < today;
  return `
    <tr class="${done ? "is-done" : ""}">
      <td class="id">${escapeHtml(item.id)}</td>
      <td class="title">${escapeHtml(item.title)}</td>
      <td class="client">${escapeHtml(item.client)}</td>
      <td class="brand-cell">${escapeHtml(item.brand)}</td>
      <td class="type">${escapeHtml(item.type)}</td>
      <td><span class="status ${item.status === "todo" ? "todo" : done ? "done" : ""}">${STATUS_LABELS[item.status]}</span></td>
      <td><span class="priority ${item.priority}">${escapeHtml(item.priority)}</span></td>
      <td class="owners">${item.owners.map(escapeHtml).join(" · ")}</td>
      <td class="due ${overdue ? "is-overdue" : ""}">${formatDue(item.due)}</td>
    </tr>`;
}

async function main() {
  const res = await fetch("data/work-items.json");
  const { today, items } = await res.json();

  const clients = [...new Set(items.map((i) => i.client))];
  document.getElementById("subtitle").textContent = `${items.length} items across ${clients.length} clients`;
  document.getElementById("client-links").innerHTML = clients
    .map((c) => `<a class="nav-link" href="#">${escapeHtml(c)}</a>`)
    .join("");
  document.getElementById("rows").innerHTML = items.map((item) => renderRow(item, today)).join("");
}

main();




async function showSummary() {
  const get = async url => (await fetch(url)).json();
  const { today, items } = await get('data/work-items.json');
  const { people, clients } = await get('data/people-and-clients.json');
  const names = Object.fromEntries(people.map(p => [p.initials, p.name]));

  const end = new Date(today);
  end.setDate(end.getDate() + 2);
  const soon = end.toISOString().slice(0, 10);

  const option = (value, label) => `<option value="${value}">${label}</option>`;
  const box = document.createElement('section');
  box.className = 'board';
  box.innerHTML = `
    <div class="filters">
      <select id="client">${option('', 'All clients') + clients.map(c => option(c.name, c.name)).join('')}</select>
      <select id="owner">${option('', 'All owners') + people.map(p => option(p.initials, p.name)).join('')}</select>
      <input id="search" type="search" placeholder="Search title">
    </div>
    <div id="tabs"></div>
    <div id="list"></div>`;
  document.querySelector('.page-head').after(box);

  const $ = id => box.querySelector('#' + id);
  let active = 'Late';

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
    $('list').innerHTML = `<h2>${active}</h2>` + (rows.map(i => {
      const days = Math.round((new Date(today) - new Date(i.due)) / 86400000);
      const when = i.status !== 'done' && days > 0 ? `${days} days late` : `Due ${i.due}`;
      return `
        <details>
          <summary>${i.title} | ${i.owners.map(o => names[o] || o).join(', ')} | ${when}</summary>
          <p>${i.id} | ${i.client} | ${i.brand} | ${i.type} | ${i.status} | ${i.priority}</p>
        </details>`;
    }).join('') || '<p>No work here.</p>');
  }

  box.addEventListener('input', render);
  box.addEventListener('click', e => {
    const button = e.target.closest('button[data-group]');
    if (!button) return;
    active = button.dataset.group;
    render();
  });

  render();
}

showSummary();
