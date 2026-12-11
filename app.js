const STORAGE_KEY = 'pustakakita_ebook_v1';

const createId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : 'bab-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);

function createDefaultBook() {
  return {
    title: 'Judul E-Book Saya',
    subtitle: 'Panduan Praktis & Catatan Pilihan',
    author: 'Nama Penulis',
    coverTheme: 'indigo',
    coverImage: '',
    fontStyle: 'serif',
    chapters: [
      {
        id: createId(),
        title: 'Pendahuluan',
        content:
          '<p>Selamat datang di <b>PustakaKita</b>. Mulailah menulis isi bab pertama Anda di sini.</p><p>Anda dapat menambahkan bab baru dari panel sebelah kiri, mengatur sampul, lalu mengekspornya menjadi <b>PDF</b> atau <b>HTML</b>.</p>'
      }
    ]
  };
}

function createSampleBook() {
  return {
    title: 'Seni Menulis E-Book Pertama Anda',
    subtitle: 'Langkah Sederhana dari Ide hingga Terbit',
    author: 'Raka Pratama',
    coverTheme: 'emerald',
    coverImage: '',
    fontStyle: 'serif',
    chapters: [
      {
        id: createId(),
        title: 'Mengapa Menulis E-Book?',
        content:
          '<p>Menulis e-book adalah cara paling efektif untuk membagikan pengetahuan, membangun kredibilitas, dan mendokumentasikan pengalaman Anda secara terstruktur.</p><blockquote>“Buku adalah jembatan ilmu yang tak lekang oleh waktu.”</blockquote><p>Anda tidak perlu menunggu sempurna untuk memulai—cukup mulai dari kerangka sederhana.</p>'
      },
      {
        id: createId(),
        title: 'Menyusun Kerangka Bab',
        content:
          '<p>Agar pembaca mudah mengikuti alur tulisan Anda, bagi e-book menjadi beberapa bab yang fokus:</p><ul><li><b>Pendahuluan:</b> Jelaskan masalah yang ingin diselesaikan.</li><li><b>Isi Utama:</b> Uraikan langkah demi langkah atau studi kasus.</li><li><b>Penutup:</b> Rangkum poin penting dan ajakan bertindak.</li></ul>'
      },
      {
        id: createId(),
        title: 'Menyunting & Menerbitkan',
        content:
          '<p>Setelah semua bab selesai ditulis, baca ulang melalui panel <i>Pratinjau E-Book</i> di sebelah kanan.</p><p>Jika sudah rapi, klik <b>Ekspor PDF</b> untuk mencetak atau menyimpan e-book Anda dalam format siap baca.</p>'
      }
    ]
  };
}

// State
let book = loadBook();
let activeChapterId = book.chapters[0]?.id || null;
let saveTimer = null;

// Elements
const el = {
  bookTitle: document.getElementById('bookTitle'),
  bookSubtitle: document.getElementById('bookSubtitle'),
  bookAuthor: document.getElementById('bookAuthor'),
  coverThemes: document.getElementById('coverThemes'),
  btnUploadCover: document.getElementById('btnUploadCover'),
  btnRemoveCover: document.getElementById('btnRemoveCover'),
  coverImageInput: document.getElementById('coverImageInput'),
  chapterList: document.getElementById('chapterList'),
  btnAddChapter: document.getElementById('btnAddChapter'),
  chapterTitle: document.getElementById('chapterTitle'),
  chapterEditor: document.getElementById('chapterEditor'),
  chapterStats: document.getElementById('chapterStats'),
  totalStats: document.getElementById('totalStats'),
  previewContainer: document.getElementById('previewContainer'),
  printArea: document.getElementById('printArea'),
  fontStyleSelect: document.getElementById('fontStyleSelect'),
  saveStatus: document.getElementById('saveStatus'),
  btnLoadSample: document.getElementById('btnLoadSample'),
  btnNewBook: document.getElementById('btnNewBook'),
  btnImportJson: document.getElementById('btnImportJson'),
  importJsonInput: document.getElementById('importJsonInput'),
  btnExportJson: document.getElementById('btnExportJson'),
  btnExportHtml: document.getElementById('btnExportHtml'),
  btnPrintPdf: document.getElementById('btnPrintPdf'),
  btnInsertImage: document.getElementById('btnInsertImage'),
  inlineImageInput: document.getElementById('inlineImageInput')
};

function loadBook() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultBook();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.chapters) || parsed.chapters.length === 0) {
      return createDefaultBook();
    }
    return parsed;
  } catch {
    return createDefaultBook();
  }
}

function scheduleSave() {
  el.saveStatus.textContent = 'Menyimpan...';
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(book));
      el.saveStatus.textContent = 'Tersimpan otomatis';
    } catch {
      el.saveStatus.textContent = 'Gagal menyimpan (memori penuh)';
    }
  }, 250);
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function countWords(html = '') {
  const div = document.createElement('div');
  div.innerHTML = html;
  const text = (div.textContent || '').trim();
  if (!text) return 0;
  return text.split(/\s+/).length;
}

function getActiveChapter() {
  return book.chapters.find((c) => c.id === activeChapterId) || book.chapters[0];
}

function renderMetadata() {
  el.bookTitle.value = book.title || '';
  el.bookSubtitle.value = book.subtitle || '';
  el.bookAuthor.value = book.author || '';
  el.fontStyleSelect.value = book.fontStyle || 'serif';
  el.btnRemoveCover.hidden = !book.coverImage;

  const swatches = el.coverThemes.querySelectorAll('.swatch');
  swatches.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.theme === book.coverTheme);
  });

  const fontClass = book.fontStyle === 'sans' ? 'font-sans' : 'font-serif';
  el.previewContainer.className = `preview-scroll ${fontClass}`;
  el.printArea.className = `print-only ${fontClass}`;
}

function renderChapterList() {
  el.chapterList.innerHTML = '';
  let totalWords = 0;

  book.chapters.forEach((chapter, index) => {
    const words = countWords(chapter.content);
    totalWords += words;

    const li = document.createElement('li');
    li.className = `chapter-item ${chapter.id === activeChapterId ? 'active' : ''}`;
    li.dataset.id = chapter.id;

    li.innerHTML = `
      <div class="chapter-item-info">
        <div class="chapter-item-title">${index + 1}. ${escapeHtml(chapter.title || 'Tanpa Judul')}</div>
        <div class="chapter-item-meta">${words} kata</div>
      </div>
      <div class="chapter-item-actions">
        <button type="button" class="icon-btn move-up" title="Naikkan" ${index === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="icon-btn move-down" title="Turunkan" ${index === book.chapters.length - 1 ? 'disabled' : ''}>↓</button>
        <button type="button" class="icon-btn delete" title="Hapus bab">✕</button>
      </div>
    `;

    li.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      selectChapter(chapter.id);
    });

    li.querySelector('.move-up').addEventListener('click', () => moveChapter(index, -1));
    li.querySelector('.move-down').addEventListener('click', () => moveChapter(index, 1));
    li.querySelector('.delete').addEventListener('click', () => deleteChapter(chapter.id));

    el.chapterList.appendChild(li);
  });

  el.totalStats.textContent = `${book.chapters.length} bab • ${totalWords} kata`;
}

function renderEditor() {
  const chapter = getActiveChapter();
  if (!chapter) return;
  activeChapterId = chapter.id;
  el.chapterTitle.value = chapter.title || '';
  el.chapterEditor.innerHTML = chapter.content || '';
  updateChapterStats();
}

function updateChapterStats() {
  const chapter = getActiveChapter();
  const words = countWords(chapter ? chapter.content : '');
  const readMins = Math.max(1, Math.ceil(words / 200));
  el.chapterStats.textContent = words > 0 ? `${words} kata • ~${readMins} mnt baca` : '0 kata';
}

function buildBookPagesHtml() {
  const coverImgHtml = book.coverImage
    ? `<img class="book-cover-img" src="${book.coverImage}" alt="Sampul E-Book" />`
    : '';

  const coverHtml = `
    <section class="book-page book-cover theme-${escapeHtml(book.coverTheme || 'indigo')}">
      <div></div>
      <div>
        ${coverImgHtml}
        <h1 class="book-cover-title">${escapeHtml(book.title || 'Judul E-Book')}</h1>
        ${book.subtitle ? `<p class="book-cover-subtitle">${escapeHtml(book.subtitle)}</p>` : ''}
      </div>
      <div class="book-cover-author">${escapeHtml(book.author || 'Penulis')}</div>
    </section>
  `;

  const tocItems = book.chapters
    .map(
      (ch, idx) =>
        `<li><span>Bab ${idx + 1}: ${escapeHtml(ch.title || 'Tanpa Judul')}</span><span>${idx + 1}</span></li>`
    )
    .join('');

  const tocHtml = `
    <section class="book-page book-toc">
      <h2>Daftar Isi</h2>
      <ul class="toc-list">${tocItems}</ul>
    </section>
  `;

  const chaptersHtml = book.chapters
    .map(
      (ch, idx) => `
      <article class="book-page">
        <div class="book-chapter-num">Bab ${idx + 1}</div>
        <h2 class="book-chapter-title">${escapeHtml(ch.title || 'Tanpa Judul')}</h2>
        <div class="book-chapter-body">${ch.content || '<p><i>(Belum ada isi)</i></p>'}</div>
      </article>
    `
    )
    .join('');

  return coverHtml + tocHtml + chaptersHtml;
}

function renderPreview() {
  el.previewContainer.innerHTML = buildBookPagesHtml();
}

function selectChapter(id) {
  activeChapterId = id;
  renderChapterList();
  renderEditor();
}

function addChapter() {
  const newChapter = {
    id: createId(),
    title: `Bab Baru ${book.chapters.length + 1}`,
    content: '<p></p>'
  };
  book.chapters.push(newChapter);
  activeChapterId = newChapter.id;
  scheduleSave();
  renderChapterList();
  renderEditor();
  renderPreview();
  el.chapterTitle.focus();
  el.chapterTitle.select();
}

function moveChapter(index, direction) {
  const target = index + direction;
  if (target < 0 || target >= book.chapters.length) return;
  const [moved] = book.chapters.splice(index, 1);
  book.chapters.splice(target, 0, moved);
  scheduleSave();
  renderChapterList();
  renderPreview();
}

function deleteChapter(id) {
  if (book.chapters.length <= 1) {
    alert('E-book minimal harus memiliki 1 bab.');
    return;
  }
  const idx = book.chapters.findIndex((c) => c.id === id);
  if (idx === -1) return;
  if (!confirm(`Hapus "${book.chapters[idx].title || 'bab ini'}"?`)) return;

  book.chapters.splice(idx, 1);
  if (activeChapterId === id) {
    activeChapterId = book.chapters[Math.max(0, idx - 1)].id;
  }
  scheduleSave();
  renderChapterList();
  renderEditor();
  renderPreview();
}

function syncActiveChapterContent() {
  const chapter = getActiveChapter();
  if (!chapter) return;
  chapter.content = el.chapterEditor.innerHTML;
  scheduleSave();
  updateChapterStats();
  renderChapterList();
  renderPreview();
}

function readImageAsDataUrl(file, callback) {
  if (!file || !file.type.startsWith('image/')) return;
  const reader = new FileReader();
  reader.onload = () => callback(reader.result);
  reader.readAsDataURL(file);
}

function buildStandaloneHtml() {
  const fontFamily =
    book.fontStyle === 'sans'
      ? "'Inter', system-ui, -apple-system, sans-serif"
      : "'Merriweather', Georgia, serif";

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(book.title || 'E-Book')}</title>
  <style>
    body { margin: 0; padding: 32px 16px; background: #e5e7eb; font-family: ${fontFamily}; color: #1f2937; }
    .ebook-wrap { max-width: 680px; margin: 0 auto; display: flex; flex-direction: column; gap: 28px; }
    .book-page { background: #fffdf9; padding: 48px 42px; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.08); line-height: 1.8; }
    .book-cover { min-height: 520px; display: flex; flex-direction: column; justify-content: space-between; color: #fff; text-align: center; }
    .theme-indigo { background: linear-gradient(135deg, #312e81, #4f46e5); }
    .theme-emerald { background: linear-gradient(135deg, #064e3b, #10b981); }
    .theme-amber { background: linear-gradient(135deg, #78350f, #d97706); }
    .theme-rose { background: linear-gradient(135deg, #881337, #e11d48); }
    .theme-slate { background: linear-gradient(135deg, #0f172a, #334155); }
    .book-cover-img { max-width: 100%; max-height: 240px; object-fit: cover; border-radius: 6px; margin-bottom: 18px; }
    .book-cover-title { font-size: 32px; margin: 0 0 10px; }
    .book-cover-subtitle { font-size: 16px; opacity: 0.9; margin: 0; }
    .book-cover-author { font-size: 14px; letter-spacing: 0.08em; text-transform: uppercase; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.3); }
    .book-toc h2, .book-chapter-title { font-size: 24px; margin: 0 0 18px; padding-bottom: 10px; border-bottom: 1px solid #e5e7eb; }
    .toc-list { list-style: none; padding: 0; margin: 0; }
    .toc-list li { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #e5e7eb; }
    .book-chapter-num { font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #6b7280; }
    .book-chapter-body img { max-width: 100%; height: auto; border-radius: 6px; }
    .book-chapter-body blockquote { margin: 14px 0; padding: 8px 14px; border-left: 3px solid #6366f1; background: #f9fafb; font-style: italic; }
  </style>
</head>
<body>
  <main class="ebook-wrap">
    ${buildBookPagesHtml()}
  </main>
</body>
</html>`;
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function safeSlug(str) {
  return (str || 'ebook')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'ebook';
}

// Event Listeners
el.bookTitle.addEventListener('input', (e) => {
  book.title = e.target.value;
  scheduleSave();
  renderPreview();
});

el.bookSubtitle.addEventListener('input', (e) => {
  book.subtitle = e.target.value;
  scheduleSave();
  renderPreview();
});

el.bookAuthor.addEventListener('input', (e) => {
  book.author = e.target.value;
  scheduleSave();
  renderPreview();
});

el.fontStyleSelect.addEventListener('change', (e) => {
  book.fontStyle = e.target.value;
  scheduleSave();
  renderMetadata();
});

el.coverThemes.addEventListener('click', (e) => {
  const btn = e.target.closest('.swatch');
  if (!btn) return;
  book.coverTheme = btn.dataset.theme;
  scheduleSave();
  renderMetadata();
  renderPreview();
});

el.btnUploadCover.addEventListener('click', () => el.coverImageInput.click());
el.coverImageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  readImageAsDataUrl(file, (dataUrl) => {
    book.coverImage = dataUrl;
    scheduleSave();
    renderMetadata();
    renderPreview();
  });
  e.target.value = '';
});

el.btnRemoveCover.addEventListener('click', () => {
  book.coverImage = '';
  scheduleSave();
  renderMetadata();
  renderPreview();
});

el.btnAddChapter.addEventListener('click', addChapter);

el.chapterTitle.addEventListener('input', (e) => {
  const chapter = getActiveChapter();
  if (!chapter) return;
  chapter.title = e.target.value;
  scheduleSave();
  renderChapterList();
  renderPreview();
});

el.chapterEditor.addEventListener('input', syncActiveChapterContent);

// Toolbar actions
document.querySelector('.editor-toolbar').addEventListener('click', (e) => {
  const btn = e.target.closest('.tool-btn');
  if (!btn) return;

  if (btn.id === 'btnInsertImage') {
    el.inlineImageInput.click();
    return;
  }

  el.chapterEditor.focus();
  if (btn.dataset.cmd) {
    document.execCommand(btn.dataset.cmd, false, null);
  } else if (btn.dataset.block) {
    document.execCommand('formatBlock', false, btn.dataset.block);
  }
  syncActiveChapterContent();
});

el.inlineImageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  readImageAsDataUrl(file, (dataUrl) => {
    el.chapterEditor.focus();
    document.execCommand('insertImage', false, dataUrl);
    syncActiveChapterContent();
  });
  e.target.value = '';
});

// Header Actions
el.btnLoadSample.addEventListener('click', () => {
  if (!confirm('Muat contoh e-book? Perubahan saat ini akan diganti.')) return;
  book = createSampleBook();
  activeChapterId = book.chapters[0].id;
  scheduleSave();
  initRender();
});

el.btnNewBook.addEventListener('click', () => {
  if (!confirm('Reset semua isi e-book dan mulai dari awal?')) return;
  book = createDefaultBook();
  activeChapterId = book.chapters[0].id;
  scheduleSave();
  initRender();
});

el.btnExportJson.addEventListener('click', () => {
  downloadFile(
    `${safeSlug(book.title)}.json`,
    JSON.stringify(book, null, 2),
    'application/json'
  );
});

el.btnImportJson.addEventListener('click', () => el.importJsonInput.click());
el.importJsonInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!parsed || !Array.isArray(parsed.chapters) || parsed.chapters.length === 0) {
        alert('Format file JSON tidak valid.');
        return;
      }
      book = parsed;
      activeChapterId = book.chapters[0].id;
      scheduleSave();
      initRender();
    } catch {
      alert('Gagal membaca file JSON.');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

el.btnExportHtml.addEventListener('click', () => {
  downloadFile(`${safeSlug(book.title)}.html`, buildStandaloneHtml(), 'text/html;charset=utf-8');
});

el.btnPrintPdf.addEventListener('click', () => {
  el.printArea.innerHTML = buildBookPagesHtml();
  window.print();
});

function initRender() {
  renderMetadata();
  renderChapterList();
  renderEditor();
  renderPreview();
}

initRender();
