const FRONTMATTER_RE = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/;

function stripInlineMarkdown(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\[\^[^\]]+\]/g, '')
    .replace(/<\/?[^>]+>/g, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateText(text, maxLength) {
  if (text.length <= maxLength) {
    return text;
  }
  const sliced = text.slice(0, maxLength).trimEnd();
  return `${sliced}…`;
}

function isSkippableLine(trimmed) {
  if (!trimmed) {
    return true;
  }
  if (/^(import|export)\s/.test(trimmed)) {
    return true;
  }
  if (/^#{1,6}\s/.test(trimmed)) {
    return true;
  }
  if (/^!\[.*\]\(.*\)$/.test(trimmed)) {
    return true;
  }
  if (/^<[^>]+>$/.test(trimmed) || /^<!--[\s\S]*-->$/.test(trimmed)) {
    return true;
  }
  if (/^[-*_]{3,}$/.test(trimmed)) {
    return true;
  }
  if (/^\|/.test(trimmed)) {
    return true;
  }
  if (/^(\*|_)?(Figure|Fig\.|图)\s*\d+(\*|_)?$/i.test(trimmed)) {
    return true;
  }
  return false;
}

function extractExcerptFromMarkdown(rawContent, maxLength = 140) {
  if (!rawContent) {
    return '';
  }
  const body = rawContent.replace(FRONTMATTER_RE, '');
  const lines = body.split(/\r?\n/);
  const paragraphLines = [];
  let inCodeFence = false;
  let inMathBlock = false;

  for (const line of lines) {
    const trimmed = line.trim();

    if (/^(```|~~~)/.test(trimmed)) {
      if (paragraphLines.length > 0) {
        break;
      }
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) {
      continue;
    }

    if (trimmed === '$$') {
      if (paragraphLines.length > 0) {
        break;
      }
      inMathBlock = !inMathBlock;
      continue;
    }
    if (inMathBlock) {
      continue;
    }

    if (!trimmed) {
      if (paragraphLines.length > 0) {
        break;
      }
      continue;
    }

    if (isSkippableLine(trimmed)) {
      if (paragraphLines.length > 0) {
        break;
      }
      continue;
    }

    const cleanedLine = trimmed.replace(/^>\s?/, '');
    if (cleanedLine) {
      paragraphLines.push(cleanedLine);
    }
  }

  const plain = stripInlineMarkdown(paragraphLines.join(' '));
  return truncateText(plain, maxLength);
}

module.exports = {extractExcerptFromMarkdown};
