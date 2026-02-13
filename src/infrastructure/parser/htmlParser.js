const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function parseAttributes(tagSource) {
  const attributes = {};
  const attrRegex = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let match;
  while ((match = attrRegex.exec(tagSource)) !== null) {
    const [, key, doubleQuoted, singleQuoted, bare] = match;
    if (key.startsWith("<") || key.startsWith("/")) {
      continue;
    }
    attributes[key.toLowerCase()] = doubleQuoted ?? singleQuoted ?? bare ?? "";
  }
  return attributes;
}

function parseSelector(selector) {
  const trimmed = selector.trim();
  const selectorRegex =
    /^([a-zA-Z][\w-]*)?(#[\w-]+)?((?:\.[\w-]+)*)(?:\[([^\]=\s]+)(?:=['"]?([^'"\]]+)['"]?)?\])?$/;
  const match = selectorRegex.exec(trimmed);
  if (!match) {
    throw new Error(
      "Unsupported selector. Use: tag, #id, .class, tag.class, [attr], [attr=value]"
    );
  }
  const [, tag, id, classBlock, attrName, attrValue] = match;
  return {
    tag: tag ? tag.toLowerCase() : null,
    id: id ? id.slice(1) : null,
    classes: classBlock
      ? classBlock
          .split(".")
          .filter(Boolean)
          .map((item) => item.toLowerCase())
      : [],
    attrName: attrName ? attrName.toLowerCase() : null,
    attrValue: attrValue ?? null,
  };
}

function matchesSelector(node, parsedSelector) {
  if (parsedSelector.tag && node.tagName !== parsedSelector.tag) {
    return false;
  }

  if (parsedSelector.id) {
    if ((node.attributes.id ?? "") !== parsedSelector.id) {
      return false;
    }
  }

  if (parsedSelector.classes.length > 0) {
    const rawClass = (node.attributes.class ?? "").toLowerCase();
    const present = new Set(rawClass.split(/\s+/).filter(Boolean));
    for (const className of parsedSelector.classes) {
      if (!present.has(className)) {
        return false;
      }
    }
  }

  if (parsedSelector.attrName) {
    const hasAttr = Object.prototype.hasOwnProperty.call(
      node.attributes,
      parsedSelector.attrName
    );
    if (!hasAttr) {
      return false;
    }
    if (
      parsedSelector.attrValue !== null &&
      node.attributes[parsedSelector.attrName] !== parsedSelector.attrValue
    ) {
      return false;
    }
  }

  return true;
}

export function findMatches(html, selector) {
  const parsedSelector = parseSelector(selector);
  const tagRegex = /<\/?([a-zA-Z][\w-]*)([^>]*)>/g;
  const stack = [];
  const matches = [];

  let tagMatch;
  while ((tagMatch = tagRegex.exec(html)) !== null) {
    const [rawTag, rawTagName, rawAttrs] = tagMatch;
    const tagName = rawTagName.toLowerCase();
    const isClosing = rawTag.startsWith("</");
    const isSelfClosing = rawTag.endsWith("/>") || VOID_TAGS.has(tagName);
    const start = tagMatch.index;
    const end = start + rawTag.length;

    if (!isClosing) {
      const node = {
        tagName,
        attributes: parseAttributes(rawAttrs),
        start,
        startTagEnd: end,
        end: null,
      };

      if (isSelfClosing) {
        node.end = end;
        if (matchesSelector(node, parsedSelector)) {
          matches.push({
            ...node,
            outerHTML: html.slice(node.start, node.end),
          });
        }
      } else {
        stack.push(node);
      }
      continue;
    }

    for (let i = stack.length - 1; i >= 0; i -= 1) {
      if (stack[i].tagName === tagName) {
        const [node] = stack.splice(i, 1);
        node.end = end;
        if (matchesSelector(node, parsedSelector)) {
          matches.push({
            ...node,
            outerHTML: html.slice(node.start, node.end),
          });
        }
        break;
      }
    }
  }

  return matches.sort((a, b) => a.start - b.start);
}

export function extractFirst(html, selector) {
  const matches = findMatches(html, selector);
  if (matches.length === 0) {
    return null;
  }
  return matches[0];
}

export function parseFirstTag(htmlFragment) {
  const match = /^<([a-zA-Z][\w-]*)([^>]*)>/i.exec(htmlFragment.trim());
  if (!match) {
    return null;
  }
  return {
    tagName: match[1].toLowerCase(),
    attributes: parseAttributes(match[2] ?? ""),
  };
}

export function extractFormFields(formHtml) {
  const inputRegex = /<input([^>]*)>/gi;
  const fields = [];
  let match;
  while ((match = inputRegex.exec(formHtml)) !== null) {
    const attrs = parseAttributes(match[1] ?? "");
    if (!attrs.name) {
      continue;
    }
    fields.push({
      name: attrs.name,
      value: attrs.value ?? "",
    });
  }
  return fields;
}

