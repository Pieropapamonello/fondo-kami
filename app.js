const DEFAULT_STORIES = [
  {
    name: 'Kami',
    status: 'Nel cuore 🤍',
    owner: 'Il tuo umano',
    photo: 'assets/kami-1.jpg',
    text: 'Sorella di Nello, dolcezza infinita. Se n’è andata per un tumore, ma da lei nasce questo fondo per aiutare altri cani a non restare soli.'
  },
  {
    name: 'Nello',
    status: 'Con noi 🐾',
    owner: 'Il tuo umano',
    photo: '',
    text: '12 anni, il fratello di Kami. Ogni giorno insieme è un regalo: è per lui e per tutti i cani senior che vogliamo costruire qualcosa di concreto.'
  }
];

const DEFAULT_TOPICS = [
  {
    author: 'Il tuo umano',
    tag: 'Cani Senior',
    title: 'Come gestite la routine quotidiana di un cane di 12 anni?',
    body: 'Nello ha 12 anni e cerco sempre di capire come bilanciare passeggiate, riposo e piccoli segnali a cui fare attenzione.',
    replies: []
  },
  {
    author: 'Il tuo umano',
    tag: 'Oncologia & Cure',
    title: 'Esperienze e supporto quando arriva una diagnosi difficile',
    body: 'Uno spazio aperto per chi sta affrontando un tumore con il proprio cane: cosa vi ha aiutato di più nei momenti complicati?',
    replies: []
  }
];

function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function resizeImage(file, maxWidth = 640) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

let stories = loadData('kami_stories', DEFAULT_STORIES);
let topics = loadData('kami_topics', DEFAULT_TOPICS);

function renderStories() {
  const grid = document.getElementById('stories-grid');
  grid.innerHTML = stories
    .map(
      (s) => `
      <article class="story-card">
        ${s.photo ? `<img class="story-photo" src="${escapeHtml(s.photo)}" alt="Foto di ${escapeHtml(s.name)}" />` : ''}
        <div class="story-top">
          <span class="story-name">${escapeHtml(s.name)}</span>
          <span class="story-status">${escapeHtml(s.status)}</span>
        </div>
        <p class="story-text">${escapeHtml(s.text)}</p>
        <span class="story-author">Di ${escapeHtml(s.owner)}</span>
      </article>
    `
    )
    .join('');

  document.getElementById('stat-storie').textContent = stories.length;
}

function renderTopics() {
  const list = document.getElementById('topics-list');
  list.innerHTML = topics
    .map((t, idx) => {
      const replies = t.replies || [];
      const repliesHtml = replies.length
        ? `<div class="replies-list">
            ${replies
              .map(
                (r) => `<div class="reply-item"><strong>${escapeHtml(r.author)}:</strong> ${escapeHtml(r.text)}</div>`
              )
              .join('')}
          </div>`
        : '';

      return `
      <article class="topic-card">
        <div class="topic-meta">
          <span class="topic-tag">${escapeHtml(t.tag)}</span>
          <span>Aperto da <strong>${escapeHtml(t.author)}</strong></span>
        </div>
        <h3>${escapeHtml(t.title)}</h3>
        <p>${escapeHtml(t.body)}</p>
        ${repliesHtml}
        <form class="reply-form" data-topic-index="${idx}">
          <input type="text" name="replyAuthor" placeholder="Il tuo nome" required />
          <input type="text" name="replyText" placeholder="Scrivi una risposta..." required />
          <button type="submit" class="btn btn-sm btn-primary">Rispondi</button>
        </form>
      </article>
    `;
    })
    .join('');

  document.getElementById('stat-discussioni').textContent = topics.length;
}

document.getElementById('story-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = document.getElementById('dog-name').value.trim();
  const status = document.getElementById('dog-status').value;
  const owner = document.getElementById('owner-name').value.trim();
  const text = document.getElementById('dog-story').value.trim();
  const photoInput = document.getElementById('dog-photo');

  if (!name || !owner || !text) return;

  let photo = '';
  if (photoInput.files && photoInput.files[0]) {
    photo = await resizeImage(photoInput.files[0]);
  }

  stories.unshift({ name, status, owner, photo, text });
  saveData('kami_stories', stories);
  renderStories();
  e.target.reset();
});

document.getElementById('topic-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const author = document.getElementById('topic-author').value.trim();
  const tag = document.getElementById('topic-tag').value;
  const title = document.getElementById('topic-title').value.trim();
  const body = document.getElementById('topic-body').value.trim();

  if (!author || !title || !body) return;

  topics.unshift({ author, tag, title, body, replies: [] });
  saveData('kami_topics', topics);
  renderTopics();
  e.target.reset();
});

document.getElementById('topics-list').addEventListener('submit', (e) => {
  if (!e.target.classList.contains('reply-form')) return;
  e.preventDefault();
  const idx = Number(e.target.dataset.topicIndex);
  const author = e.target.replyAuthor.value.trim();
  const text = e.target.replyText.value.trim();

  if (!author || !text || !topics[idx]) return;

  topics[idx].replies = topics[idx].replies || [];
  topics[idx].replies.push({ author, text });
  saveData('kami_topics', topics);
  renderTopics();
});

renderStories();
renderTopics();
