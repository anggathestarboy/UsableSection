export type TokenType =
  | 'plain'
  | 'tag'
  | 'attrName'
  | 'attrValue'
  | 'antlers'
  | 'comment'
  | 'punctuation';

export interface CodeToken {
  type: TokenType;
  value: string;
}

/**
 * Lightweight, zero-dependency syntax tokenizer for HTML + Tailwind CSS + Statamic Antlers.
 * Preserves every character verbatim so highlighted output matches the copied source code byte-for-byte.
 */
export function tokenizeHtmlAntlers(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let i = 0;
  const len = code.length;

  while (i < len) {
    // 1. HTML comment
    if (code.startsWith('<!--', i)) {
      const end = code.indexOf('-->', i + 4);
      const stop = end === -1 ? len : end + 3;
      tokens.push({ type: 'comment', value: code.slice(i, stop) });
      i = stop;
      continue;
    }

    // 2. Statamic Antlers comment {{# ... #}}
    if (code.startsWith('{{#', i)) {
      const end = code.indexOf('#}}', i + 3);
      const stop = end === -1 ? len : end + 3;
      tokens.push({ type: 'comment', value: code.slice(i, stop) });
      i = stop;
      continue;
    }

    // 3. Statamic Antlers expression {{ ... }}
    if (code.startsWith('{{', i)) {
      const end = code.indexOf('}}', i + 2);
      const stop = end === -1 ? len : end + 2;
      tokens.push({ type: 'antlers', value: code.slice(i, stop) });
      i = stop;
      continue;
    }

    // 4. HTML tag
    if (code[i] === '<' && (code[i + 1] === '/' || code[i + 1] === '!' || /[a-zA-Z]/.test(code[i + 1] ?? ''))) {
      tokens.push({ type: 'punctuation', value: code[i] });
      i++;
      if (code[i] === '/') {
        tokens.push({ type: 'punctuation', value: '/' });
        i++;
      }
      const nameStart = i;
      while (i < len && /[a-zA-Z0-9:-]/.test(code[i])) i++;
      if (i > nameStart) {
        tokens.push({ type: 'tag', value: code.slice(nameStart, i) });
      }

      // Attributes inside the tag
      while (i < len && code[i] !== '>') {
        if (code.startsWith('{{', i)) {
          const end = code.indexOf('}}', i + 2);
          const stop = end === -1 ? len : end + 2;
          tokens.push({ type: 'antlers', value: code.slice(i, stop) });
          i = stop;
          continue;
        }
        if (/\s/.test(code[i])) {
          const wsStart = i;
          while (i < len && /\s/.test(code[i])) i++;
          tokens.push({ type: 'plain', value: code.slice(wsStart, i) });
          continue;
        }
        if (code.startsWith('/>', i)) {
          tokens.push({ type: 'punctuation', value: '/>' });
          i += 2;
          break;
        }
        if (code[i] === '=') {
          tokens.push({ type: 'punctuation', value: '=' });
          i++;
          continue;
        }
        if (code[i] === '"' || code[i] === "'") {
          const quote = code[i];
          tokens.push({ type: 'punctuation', value: quote });
          i++;
          const valStart = i;
          while (i < len && code[i] !== quote) {
            if (code.startsWith('{{', i)) {
              if (i > valStart) {
                tokens.push({ type: 'attrValue', value: code.slice(valStart, i) });
              }
              const end = code.indexOf('}}', i + 2);
              const stop = end === -1 ? len : end + 2;
              tokens.push({ type: 'antlers', value: code.slice(i, stop) });
              i = stop;
              return tokenizeQuotedTail(code, i, quote, tokens);
            }
            i++;
          }
          if (i > valStart) {
            tokens.push({ type: 'attrValue', value: code.slice(valStart, i) });
          }
          if (code[i] === quote) {
            tokens.push({ type: 'punctuation', value: quote });
            i++;
          }
          continue;
        }
        const attrStart = i;
        while (i < len && !/[\s=/>"']/.test(code[i]) && !code.startsWith('{{', i)) {
          i++;
        }
        if (i > attrStart) {
          tokens.push({ type: 'attrName', value: code.slice(attrStart, i) });
        } else {
          tokens.push({ type: 'plain', value: code[i] });
          i++;
        }
      }
      if (code[i] === '>') {
        tokens.push({ type: 'punctuation', value: '>' });
        i++;
      }
      continue;
    }

    // 5. Plain text run
    const plainStart = i;
    while (
      i < len &&
      !code.startsWith('{{', i) &&
      !code.startsWith('<!--', i) &&
      !(code[i] === '<' && (code[i + 1] === '/' || code[i + 1] === '!' || /[a-zA-Z]/.test(code[i + 1] ?? '')))
    ) {
      i++;
    }
    if (i > plainStart) {
      tokens.push({ type: 'plain', value: code.slice(plainStart, i) });
    } else {
      tokens.push({ type: 'plain', value: code[i] });
      i++;
    }
  }

  return tokens;
}

function tokenizeQuotedTail(
  code: string,
  startIdx: number,
  quote: string,
  tokens: CodeToken[],
): CodeToken[] {
  let i = startIdx;
  const len = code.length;
  let chunkStart = i;
  while (i < len && code[i] !== quote) {
    if (code.startsWith('{{', i)) {
      if (i > chunkStart) {
        tokens.push({ type: 'attrValue', value: code.slice(chunkStart, i) });
      }
      const end = code.indexOf('}}', i + 2);
      const stop = end === -1 ? len : end + 2;
      tokens.push({ type: 'antlers', value: code.slice(i, stop) });
      i = stop;
      chunkStart = i;
      continue;
    }
    i++;
  }
  if (i > chunkStart) {
    tokens.push({ type: 'attrValue', value: code.slice(chunkStart, i) });
  }
  if (code[i] === quote) {
    tokens.push({ type: 'punctuation', value: quote });
    i++;
  }
  // Remainder processed via recursive call from clean boundary
  if (i < len) {
    return tokens.concat(tokenizeHtmlAntlers(code.slice(i)));
  }
  return tokens;
}
