const $ = (sel) => document.querySelector(sel);

const STATUS_LABELS = {
  want_to_read: 'Want to read',
  reading: 'Reading',
  finished: 'Finished',
};

// ---------- helpers ----------
async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function say(message, isError = false) {
  const el = $('#status');
  el.textContent = message;
  el.classList.toggle('error', isError);
}

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  children.forEach((c) => node.append(c));
  return node;
}

function coverEl(url, title) {
  if (url) return el('img', { src: url, alt: `Cover of ${title}`, loading: 'lazy' });
  return el('div', { className: 'nocover' }, 'No cover');
}

// ---------- view switching ----------
function showLoggedIn(user) {
  $('#auth-section').hidden = true;
  $('#app-section').hidden = false;
  $('#user-nav').hidden = false;
  $('#user-email').textContent = user.email;
  loadBooks();
}

function showLoggedOut() {
  $('#auth-section').hidden = false;
  $('#app-section').hidden = true;
  $('#user-nav').hidden = true;
  $('#results').replaceChildren();
  $('#library').replaceChildren();
}

// ---------- auth ----------
async function authenticate(kind) {
  const email = $('#email').value;
  const password = $('#password').value;
  try {
    const user = await api(`/api/auth/${kind}`, { method: 'POST', body: { email, password } });
    $('#password').value = '';
    say(kind === 'register' ? 'Account created. You are logged in.' : 'Logged in.');
    showLoggedIn(user);
  } catch (err) {
    say(err.message, true);
  }
}

$('#auth-form').addEventListener('submit', (e) => {
  e.preventDefault();
  authenticate('login');
});
$('#register-btn').addEventListener('click', () => authenticate('register'));

$('#logout-btn').addEventListener('click', async () => {
  try {
    await api('/api/auth/logout', { method: 'POST' });
    say('Logged out.');
    showLoggedOut();
  } catch (err) {
    say(err.message, true);
  }
});

// ---------- search (external API) ----------
$('#search-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = $('#search-input').value.trim();
  if (!q) return;
  say('Searching...');
  try {
    const results = await api(`/api/search?q=${encodeURIComponent(q)}`);
    renderResults(results);
    say(results.length ? `${results.length} results for "${q}".` : `No results for "${q}".`);
  } catch (err) {
    say(err.message, true);
  }
});

function renderResults(results) {
  const list = $('#results');
  list.replaceChildren();
  results.forEach((r) => {
    const addBtn = el('button', { type: 'button' }, 'Add to list');
    addBtn.setAttribute('aria-label', `Add ${r.title} to my list`);
    addBtn.addEventListener('click', async () => {
      addBtn.disabled = true;
      try {
        await api('/api/books', {
          method: 'POST',
          body: { title: r.title, author: r.author, cover_url: r.cover_url },
        });
        say(`Added "${r.title}" to your list.`);
        loadBooks();
      } catch (err) {
        say(err.message, true);
      } finally {
        addBtn.disabled = false;
      }
    });

    const body = el('div', { className: 'body' },
      el('h3', {}, r.title),
      el('p', { className: 'meta' }, r.year ? `${r.author} (${r.year})` : r.author),
      addBtn
    );
    list.append(el('li', { className: 'card' }, coverEl(r.cover_url, r.title), body));
  });
}

// ---------- reading list (CRUD) ----------
async function loadBooks() {
  try {
    const books = await api('/api/books');
    renderBooks(books);
  } catch (err) {
    say(err.message, true);
    if (/log in/i.test(err.message)) showLoggedOut();
  }
}

function renderBooks(books) {
  const list = $('#library');
  list.replaceChildren();
  $('#empty').hidden = books.length > 0;

  books.forEach((b) => {
    const statusId = `status-${b.id}`;
    const notesId = `notes-${b.id}`;

    const select = el('select', { id: statusId });
    Object.entries(STATUS_LABELS).forEach(([value, label]) => {
      select.append(el('option', { value, selected: value === b.status }, label));
    });

    const notes = el('textarea', { id: notesId, value: b.notes || '' });

    const saveBtn = el('button', { type: 'button' }, 'Save changes');
    saveBtn.addEventListener('click', async () => {
      try {
        await api(`/api/books/${b.id}`, {
          method: 'PUT',
          body: { status: select.value, notes: notes.value },
        });
        say(`Saved "${b.title}".`);
      } catch (err) {
        say(err.message, true);
      }
    });

    const deleteBtn = el('button', { type: 'button', className: 'danger' }, 'Remove');
    deleteBtn.setAttribute('aria-label', `Remove ${b.title} from my list`);
    deleteBtn.addEventListener('click', async () => {
      try {
        await api(`/api/books/${b.id}`, { method: 'DELETE' });
        say(`Removed "${b.title}".`);
        loadBooks();
      } catch (err) {
        say(err.message, true);
      }
    });

    const body = el('div', { className: 'body' },
      el('h3', {}, b.title),
      el('p', { className: 'meta' }, b.author || 'Unknown author'),
      el('label', { htmlFor: statusId }, 'Status'), select,
      el('label', { htmlFor: notesId }, 'Notes'), notes,
      el('div', { className: 'row' }, saveBtn, deleteBtn)
    );
    list.append(el('li', { className: 'card' }, coverEl(b.cover_url, b.title), body));
  });
}

// ---------- on page load: are we already logged in? ----------
(async function init() {
  try {
    const user = await api('/api/auth/me');
    showLoggedIn(user);
  } catch {
    showLoggedOut();
  }
})();
