import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const rawElements = /<!--[\s\S]*?-->|<(script|style)(?=[\s>])((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/\1\s*>/gi;
const attributePattern = /(?:^|\s)([^=\s/"'>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
const javascriptType = /^(?:application\/(?:x-)?(?:java|ecma)script|text\/(?:(?:x-)?(?:java|ecma)script|javascript1\.[0-5]|jscript|livescript))$/;
const generatedMeta = /<meta http-equiv="Content-Security-Policy" data-build-csp="" content="[^"]*">/i;

function inlineScriptRuns(attributes) {
  let type = '';
  for (const [, name, doubleQuoted, singleQuoted, unquoted] of attributes.matchAll(attributePattern)) {
    switch (name.toLowerCase()) {
      case 'src':
        return false;
      case 'type':
        type = (doubleQuoted ?? singleQuoted ?? unquoted ?? '').trim().toLowerCase();
        break;
    }
  }

  return !type || type === 'module' || type === 'importmap' || type === 'speculationrules' || javascriptType.test(type);
}

function inlineHashes(html) {
  const scripts = new Set();
  const styles = new Set();

  for (const [, element, attributes, rawContent] of html.matchAll(rawElements)) {
    if (!element || !rawContent.trim()) continue;

    const isScript = element.toLowerCase() === 'script';
    if (isScript && !inlineScriptRuns(attributes)) continue;

    // HTML tokenization converts CR and CRLF to LF before CSP hashes element text.
    const content = rawContent.replace(/\r\n?/g, '\n');
    const hash = createHash('sha256').update(content, 'utf8').digest('base64');
    (isScript ? scripts : styles).add(`'sha256-${hash}'`);
  }

  return { scripts, styles };
}

function addPolicy(html, path) {
  const source = html.replace(generatedMeta, '');
  const head = /<head(?:\s[^>]*)?>/i.exec(source);
  if (!head) throw new Error(`Missing <head> in ${path}`);

  const { scripts, styles } = inlineHashes(source);
  const policy = [
    "default-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "object-src 'none'",
    "connect-src 'self'",
    "img-src 'self'",
    "font-src 'self'",
    ["script-src 'self'", ...scripts].join(' '),
    ["style-src 'self'", ...styles].join(' '),
    // Motion renders initial styles as element attributes before hydration.
    "style-src-attr 'unsafe-inline'",
  ].join('; ');

  const headStart = head.index + head[0].length;
  const charset = /^\s*<meta\s+charset\s*=[^>]+>/i.exec(source.slice(headStart));
  const insertAt = headStart + (charset?.[0].length ?? 0);
  const meta = `<meta http-equiv="Content-Security-Policy" data-build-csp="" content="${policy}">`;
  return source.slice(0, insertAt) + meta + source.slice(insertAt);
}

async function protectExport(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await protectExport(path);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      const html = await readFile(path, 'utf8');
      const protectedHtml = addPolicy(html, path);
      if (protectedHtml !== html) await writeFile(path, protectedHtml, 'utf8');
    }
  }
}

await protectExport('out');
