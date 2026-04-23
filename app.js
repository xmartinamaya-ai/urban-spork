const editor = document.getElementById('editor');
const preview = document.getElementById('preview');
const docTitle = document.getElementById('docTitle');
const docType = document.getElementById('docType');
const docTags = document.getElementById('docTags');
const docObjective = document.getElementById('docObjective');

const templateBtn = document.getElementById('applyTemplate');
const clearBtn = document.getElementById('clearAll');
const downloadBtn = document.getElementById('downloadMd');
const copyBtn = document.getElementById('copyMd');

const templates = {
  'Informe tàctic': `## Context
- Rival:
- Sistema rival:
- Moment de temporada:

## Idees clau
- 
- 

## Desenvolupament
### Fase ofensiva

### Fase defensiva

### Transicions

## Conclusions i properes accions
- `,
  "Sessió d'entrenament": `## Objectiu de la sessió

## Continguts
- Tècnic:
- Tàctic:
- Físic:

## Tasques
1. Escalfament
2. Tasca principal
3. Joc aplicat

## Criteris d'observació
- `,
  'Anàlisi de partit': `## Dades bàsiques
- Partit:
- Resultat:
- Competició:

## Lectura general

## Moments clau
- Minut:
- Situació:
- Impacte:

## Aprenentatges aplicables
- `,
  'Article de coneixement': `## Idea central

## Desenvolupament

## Exemples pràctics
- 

## Relació amb el model de joc

## Preguntes obertes
- `,
};

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function markdownToHtml(md) {
  const escaped = escapeHtml(md);
  return escaped
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/^\- (.*$)/gim, '<li>$1</li>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    .replace(/\n\n/g, '<br/><br/>');
}

function refreshPreview() {
  const html = markdownToHtml(editor.value).replace(/(<li>.*<\/li>)/gims, '<ul>$1</ul>');
  preview.innerHTML = html || '<p>La vista prèvia apareixerà aquí...</p>';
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
