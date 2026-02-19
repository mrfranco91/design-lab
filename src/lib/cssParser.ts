export interface Token {
  name: string;
  value: string;
  scope: 'root' | 'dark';
  startIndex: number;
  endIndex: number;
}

export interface ComponentProperty {
  name: string;
  value: string;
  startIndex: number;
  endIndex: number;
}

export interface ComponentBlock {
  selector: string;
  startIndex: number;
  endIndex: number;
  contentStartIndex: number;
  contentEndIndex: number;
  properties: ComponentProperty[];
  isDarkOverride: boolean;
}

export interface ParsedCSS {
  tokens: Token[];
  components: ComponentBlock[];
  originalCss: string;
}

export function parseCSS(css: string): ParsedCSS {
  const tokens: Token[] = [];
  const components: ComponentBlock[] = [];

  // Helper to remove comments for parsing (but keep indices valid)
  // We replace comments with spaces to preserve indices
  const cssNoComments = css.replace(/\/\*[\s\S]*?\*\//g, (match) => ' '.repeat(match.length));

  // Helper to find matching brace
  function findClosingBrace(str: string, startIndex: number): number {
    let depth = 0;
    for (let i = startIndex; i < str.length; i++) {
      if (str[i] === '{') depth++;
      else if (str[i] === '}') {
        depth--;
        if (depth === 0) return i;
      }
    }
    return -1;
  }

  // 1. Parse Tokens in :root
  const rootRegex = /:root\s*\{/g;
  let match;
  while ((match = rootRegex.exec(cssNoComments)) !== null) {
    const blockStart = match.index;
    const contentStart = match.index + match[0].length;
    const blockEnd = findClosingBrace(cssNoComments, blockStart);
    
    if (blockEnd !== -1) {
      const originalBlockContent = css.substring(contentStart, blockEnd);
      parseTokensInBlock(originalBlockContent, contentStart, 'root', tokens);
    }
  }

  // 2. Parse Tokens in .dark
  const darkTokenRegex = /\.dark\s*\{/g;
  while ((match = darkTokenRegex.exec(cssNoComments)) !== null) {
    const blockStart = match.index;
    const contentStart = match.index + match[0].length;
    const blockEnd = findClosingBrace(cssNoComments, blockStart);
    
    if (blockEnd !== -1) {
      const originalBlockContent = css.substring(contentStart, blockEnd);
      parseTokensInBlock(originalBlockContent, contentStart, 'dark', tokens);
    }
  }

  // 3. Parse Component Blocks
  const ruleRegex = /([^{]+)\{/g;
  ruleRegex.lastIndex = 0;

  while ((match = ruleRegex.exec(cssNoComments)) !== null) {
    const selectorRaw = match[1];
    const selector = selectorRaw.trim();
    const blockStart = match.index;
    const contentStart = match.index + match[0].length;
    const blockEnd = findClosingBrace(cssNoComments, blockStart);

    if (blockEnd === -1) continue;

    const isBpComponent = /\.bp-[\w-]+/.test(selector);
    const isDarkOverride = /\.dark\s+\.bp-[\w-]+/.test(selector);

    if (selector.includes('@')) continue;
    if (selector === ':root') continue;
    if (selector === '.dark') continue;

    if (isBpComponent) {
      const originalBlockContent = css.substring(contentStart, blockEnd);
      const properties = parsePropertiesInBlock(originalBlockContent, contentStart);
      
      components.push({
        selector,
        startIndex: blockStart,
        endIndex: blockEnd,
        contentStartIndex: contentStart,
        contentEndIndex: blockEnd,
        properties,
        isDarkOverride: isDarkOverride || selector.startsWith('.dark .bp-')
      });
    }
    
    ruleRegex.lastIndex = blockEnd + 1;
  }

  return { tokens, components, originalCss: css };
}

function parseTokensInBlock(content: string, offset: number, scope: 'root' | 'dark', tokens: Token[]) {
  const tokenRegex = /(--[\w-]+)\s*:\s*([^;]+);/g;
  let match;
  while ((match = tokenRegex.exec(content)) !== null) {
    const name = match[1];
    const value = match[2];
    
    const fullMatch = match[0];
    const valueStartIndex = fullMatch.indexOf(value);
    
    const absoluteValueStart = offset + match.index + valueStartIndex;
    const absoluteValueEnd = absoluteValueStart + value.length;

    tokens.push({
      name,
      value: value,
      scope,
      startIndex: absoluteValueStart,
      endIndex: absoluteValueEnd
    });
  }
}

function parsePropertiesInBlock(content: string, offset: number): ComponentProperty[] {
  const props: ComponentProperty[] = [];
  const propRegex = /(?<!-)(?<!\w)([\w-]+)\s*:\s*([^;]+);/g;
  
  let match;
  while ((match = propRegex.exec(content)) !== null) {
    const name = match[1];
    if (name.startsWith('--')) continue;

    const value = match[2];
    const fullMatch = match[0];
    const valueStartIndex = fullMatch.indexOf(value);
    
    const absoluteValueStart = offset + match.index + valueStartIndex;
    const absoluteValueEnd = absoluteValueStart + value.length;

    props.push({
      name: name,
      value: value,
      startIndex: absoluteValueStart,
      endIndex: absoluteValueEnd
    });
  }
  return props;
}
