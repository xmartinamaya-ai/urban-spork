const editor = document.getElementById('editor');
const preview = document.getElementById('preview');
const visualPreview = document.getElementById('visualPreview');
const docTitle = document.getElementById('docTitle');
const docType = document.getElementById('docType');
const docTags = document.getElementById('docTags');
const docObjective = document.getElementById('docObjective');

const templateBtn = document.getElementById('applyTemplate');
const clearBtn = document.getElementById('clearAll');
const downloadBtn = document.getElementById('downloadMd');
const copyBtn = document.getElementById('copyMd');
const showVisualBtn = document.getElementById('showVisual');
const showMarkdownBtn = document.getElementById('showMarkdown');

const templates = {
  'Informe tàctic': `## Context\n- Rival:\n- Sistema rival:\n- Moment de temporada:\n\n## Idees clau\n- \n- \n\n## Desenvolupament\n### Fase ofensiva\n\n### Fase defensiva\n\n### Transicions\n\n## Conclusions i properes accions\n- `,
  "Sessió d'entrenament": `## Objectiu de la sessió\n\n## Continguts\n- Tècnic:\n- Tàctic:\n- Físic:\n\n## Tasques\n1. Escalfament\n2. Tasca principal\n3. Joc aplicat\n\n## Criteris d'observació\n- `,
  'Anàlisi de partit': `## Dades bàsiques\n- Partit:\n- Resultat:\n- Competició:\n\n## Lectura general\n\n## Moments clau\n- Minut:\n- Situació:\n- Impacte:\n\n## Aprenentatges aplicables\n- `,
  'Article de coneixement': `## Idea central\n\n## Desenvolupament\n\n## Exemples pràctics\n- \n\n## Relació amb el model de joc\n\n## Preguntes obertes\n- `,
};

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function markdownToHtml(md) {
  const escaped = escapeHtml(md);
  const withHeadings = escaped
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/^\- (.*$)/gim, '<li>$1</li>')
    .replace(/^\d+\. (.*$)/gim, '<li>$1</li>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    .replace(/\n\n/g, '<br/><br/>');

  return withHeadings.replace(/(<li>.*?<\/li>)/gims, '<ul>$1</ul>');
}

function splitSections(markdown) {
  const lines = markdown.split('\n');
  const sections = [];
  let current = { title: 'Contingut', body: [] };

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (current.body.length || sections.length === 0) {
        sections.push(current);
      }
      current = { title: line.replace('## ', '').trim(), body: [] };
    } else if (!line.startsWith('# ')) {
      current.body.push(line);
    }
  }

  sections.push(current);
  return sections
    .map((section) => ({
      title: section.title,
      body: section.body.join('\n').trim(),
    }))
    .filter((section) => section.body || section.title !== 'Contingut');
}

function buildVisualCard() {
  const title = escapeHtml(docTitle.value.trim() || 'Sense títol');
  const type = escapeHtml(docType.value);
  const objective = escapeHtml(docObjective.value.trim() || 'No definit');
  const tags = docTags.value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => `<span class="badge">#${escapeHtml(tag.replaceAll(' ', '-'))}</span>`)
    .join('');

  const sections = splitSections(editor.value)
    .map(
      (section) => `
        <section class="section">
          <h3>${escapeHtml(section.title)}</h3>
          <div>${markdownToHtml(section.body || '*Sense contingut*')}</div>
        </section>
      `
    )
    .join('');

  return `
    <div class="doc-card">
      <header>
        <h2>${title}</h2>
      </header>
      <section class="doc-meta">
        <p><strong>Tipus:</strong> ${type}</p>
        <p><strong>Objectiu:</strong> ${objective}</p>
        <div class="badges">${tags || '<span class="empty">Sense etiquetes</span>'}</div>
      </section>
      ${sections || '<p class="empty">Afegeix contingut per veure la maqueta.</p>'}
    </div>
  `;
}

function refreshPreview() {
  preview.innerHTML = markdownToHtml(editor.value) || '<p>La vista prèvia apareixerà aquí...</p>';
  visualPreview.innerHTML = buildVisualCard();
}

function buildHeader() {
  const title = docTitle.value.trim() || 'Sense títol';
  const type = docType.value;
  const tags = docTags.value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => `#${tag.replaceAll(' ', '-')}`)
    .join(' ');

  return `# ${title}\n\n**Tipus:** ${type}  \n**Etiquetes:** ${tags || 'cap'}  \n**Objectiu:** ${docObjective.value.trim() || 'No definit'}\n\n`;
}

templateBtn.addEventListener('click', () => {
  editor.value = buildHeader() + templates[docType.value];
  refreshPreview();
});

clearBtn.addEventListener('click', () => {
  docTitle.value = '';
  docTags.value = '';
  docObjective.value = '';
  editor.value = '';
  refreshPreview();
});

editor.addEventListener('input', refreshPreview);
docTitle.addEventListener('input', refreshPreview);
docTags.addEventListener('input', refreshPreview);
docObjective.addEventListener('input', refreshPreview);
docType.addEventListener('change', refreshPreview);

showVisualBtn.addEventListener('click', () => {
  visualPreview.classList.remove('hidden');
  preview.classList.add('hidden');
  showVisualBtn.classList.add('active');
  showMarkdownBtn.classList.remove('active');
});

showMarkdownBtn.addEventListener('click', () => {
  preview.classList.remove('hidden');
  visualPreview.classList.add('hidden');
  showMarkdownBtn.classList.add('active');
  showVisualBtn.classList.remove('active');
});

copyBtn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(editor.value);
    copyBtn.textContent = 'Copiat!';
    setTimeout(() => (copyBtn.textContent = 'Copiar al porta-retalls'), 1300);
  } catch {
    copyBtn.textContent = 'Error en copiar';
  }
});

downloadBtn.addEventListener('click', () => {
  const content = editor.value;
  const title = (docTitle.value || 'document').replace(/[^a-zA-Z0-9-_]/g, '_');
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title}.md`;
  a.click();
  URL.revokeObjectURL(url);
});

refreshPreview();
