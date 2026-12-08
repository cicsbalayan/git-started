// Tiny markdown renderer tailored to these lessons.
// Supports: front matter, h2/h3, paragraphs, ul/ol, fenced code (```bash ...),
// blockquotes, inline code/bold/italic/links, --- rules and :::check blocks.

export function parseLesson(text) {
  const { meta, body } = splitFrontMatter(text);
  return { meta, html: renderBlocks(body) };
}

function splitFrontMatter(text) {
  const meta = {};
  if (!text.startsWith('---')) return { meta, body: text };
  const end = text.indexOf('\n---', 3);
  if (end === -1) return { meta, body: text };
  for (const line of text.slice(4, end).split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: text.slice(end + 4).replace(/^\n/, '') };
}

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function escHtml(s) { return esc(s); }

// Inline: `code`, **bold**, *italic*, [text](url) — code first, verbatim.
function inline(s) {
  let out = '';
  let rest = esc(s);
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)]+)\)/;
  let m;
  while ((m = re.exec(rest))) {
    out += rest.slice(0, m.index);
    if (m[1] !== undefined) out += `<code>${m[1]}</code>`;
    else if (m[2] !== undefined) out += `<strong>${m[2]}</strong>`;
    else if (m[3] !== undefined) out += `<em>${m[3]}</em>`;
    else out += `<a href="${m[5]}" target="_blank" rel="noopener">${m[4]}</a>`;
    rest = rest.slice(m.index + m[0].length);
  }
  return out + rest;
}

function codeBlock(lang, lines) {
  const bar = `<div class="code-bar">${lang ? `<span class="lang">${lang}</span>` : ''}
    <button class="copy" type="button">copy</button></div>`;
  return `<figure class="code">${bar}<pre>${colorize(lang, lines.join('\n'))}</pre></figure>`;
}

// Very light bash/gh-aware colouring: comments, $ prompts, flags, strings.
function colorize(lang, code) {
  if (lang && !/^(bash|sh|shell|console|gh|zsh|fish)$/.test(lang)) return esc(code);
  return code.split('\n').map((line) => {
    if (/^\s*#/.test(line)) return `<span class="cmt">${esc(line)}</span>`;
    const m = line.match(/^(\s*\$\s+|\s*gh\s+|\s*git\s+)(.*)$/);
    if (!m) return `<span class="out">${esc(line)}</span>`;
    const head = `<span class="cmd">${esc(m[1].trim())}</span> `;
    const body = m[2]
      .replace(/("[^"]*")/g, '<span class="str">$1</span>')
      .replace(/(^|\s)(--?[a-zA-Z][\w-]*)/g, '$1<span class="flag">$2</span>');
    return head + body;
  }).join('\n');
}

function renderBlocks(src) {
  const lines = src.split('\n');
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
      i++; // closing fence
      out.push(codeBlock(lang, buf));
      continue;
    }

    if (line.startsWith(':::')) {
      const kind = line.slice(3).trim() || 'check';
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].startsWith(':::')) buf.push(lines[i++]);
      i++;
      out.push(renderCheck(kind, buf.join('\n')));
      continue;
    }

    if (/^#{2,3}\s/.test(line)) {
      const level = line.match(/^#+/)[0].length;
      const text = inline(line.replace(/^#+\s*/, ''));
      out.push(`<h${level}>${text}</h${level}>`);
      i++;
      continue;
    }

    if (/^(-|\*)\s/.test(line)) {
      const buf = [];
      while (i < lines.length && /^(-|\*)\s/.test(lines[i])) buf.push(lines[i++]);
      out.push(`<ul>${buf.map((l) => `<li>${inline(l.replace(/^(-|\*)\s*/, ''))}</li>`).join('')}</ul>`);
      continue;
    }

    if (/^\d+\.\s/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) buf.push(lines[i++]);
      out.push(`<ol>${buf.map((l) => `<li>${inline(l.replace(/^\d+\.\s*/, ''))}</li>`).join('')}</ol>`);
      continue;
    }

    if (line.startsWith('&gt;') || line.startsWith('>')) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith('>')) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote>${buf.map((b) => `<p>${inline(b)}</p>`).join('')}</blockquote>`);
      continue;
    }

    if (line.trim() === '---') { out.push('<hr>'); i++; continue; }

    if (line.trim() === '') { i++; continue; }

    // paragraph: gather until blank line
    const buf = [line];
    i++;
    while (i < lines.length && lines[i].trim() !== '' && !/^(#{2,3}\s|(-|\*)\s|\d+\.\s|```|:::|>)/.test(lines[i])) {
      buf.push(lines[i++]);
    }
    out.push(`<p>${inline(buf.join(' '))}</p>`);
  }
  return out.join('\n');
}

// :::check renders a Q & A box. Lines like: Q: question  A: answer
function renderCheck(kind, src) {
  const items = src.split(/\n(?=Q:)/).filter(Boolean).map((chunk) => {
    const q = chunk.match(/Q:\s*(.+?)(?:\n|$)/);
    const a = chunk.match(/A:\s*([\s\S]+)/);
    const answer = a ? a[1].trim() : '';
    return `<details><summary>${inline(q ? q[1] : chunk.trim())}</summary>
      ${answer ? `<p>${inline(answer.replace(/\n/g, ' '))}</p>` : ''}</details>`;
  }).join('');
  return `<aside class="check">
    <div class="check-head"><span aria-hidden="true">&#10003;</span> Check yourself — click a question to reveal the answer</div>
    <div class="check-body">${items}</div>
  </aside>`;
}
