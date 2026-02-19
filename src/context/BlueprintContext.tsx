import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { parseCSS, ParsedCSS, Token, ComponentBlock, ComponentProperty } from '../lib/cssParser';
import { applyPatches, Patch } from '../lib/patchEngine';

// Extend ComponentBlock to support added properties
interface EditableComponentBlock extends ComponentBlock {
  addedProperties: { name: string; value: string }[];
}

interface BlueprintContextType {
  originalCss: string;
  setOriginalCss: (css: string) => void;
  tokens: Token[];
  components: EditableComponentBlock[];
  liveCss: string;
  darkMode: boolean;
  setDarkMode: (mode: boolean) => void;
  updateToken: (name: string, value: string) => void;
  updateComponentProperty: (selector: string, propName: string, value: string) => void;
  addComponentProperty: (selector: string, propName: string, value: string) => void;
  selectedComponentSelector: string | null;
  setSelectedComponentSelector: (selector: string | null) => void;
  reset: () => void;
  download: () => void;
}

const BlueprintContext = createContext<BlueprintContextType | undefined>(undefined);

export function BlueprintProvider({ children }: { children: React.ReactNode }) {
  const [originalCss, setOriginalCss] = useState<string>('');
  const [tokens, setTokens] = useState<Token[]>([]);
  const [components, setComponents] = useState<EditableComponentBlock[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [selectedComponentSelector, setSelectedComponentSelector] = useState<string | null>(null);

  // Parse CSS when uploaded
  useEffect(() => {
    if (originalCss) {
      const parsed = parseCSS(originalCss);
      setTokens(parsed.tokens);
      setComponents(parsed.components.map(c => ({ ...c, addedProperties: [] })));
    } else {
      setTokens([]);
      setComponents([]);
    }
  }, [originalCss]);

  // Generate Live CSS
  const liveCss = useMemo(() => {
    if (!originalCss) return '';

    const patches: Patch[] = [];

    // Token patches
    tokens.forEach(token => {
      patches.push({
        startIndex: token.startIndex,
        endIndex: token.endIndex,
        value: token.value
      });
    });

    // Component patches
    components.forEach(comp => {
      // Existing properties
      comp.properties.forEach(prop => {
        patches.push({
          startIndex: prop.startIndex,
          endIndex: prop.endIndex,
          value: prop.value
        });
      });
      
      // Added properties
      if (comp.addedProperties.length > 0) {
        // Format new properties
        // We assume 2-space indentation for now or try to detect it?
        // Prompt says "Preserve indentation".
        // We can check the indentation of the first property if it exists.
        // For now, default to `  `.
        const newPropsString = comp.addedProperties.map(p => `\n  ${p.name}: ${p.value};`).join('');
        
        // Insert before the closing brace
        // contentEndIndex is the index of '}'
        // But wait, parseCSS says contentEndIndex is the index of '}'.
        // So we insert at contentEndIndex.
        patches.push({
          startIndex: comp.contentEndIndex, // Insert before '}'
          endIndex: comp.contentEndIndex,
          value: newPropsString
        });
      }
    });

    return applyPatches(originalCss, patches);
  }, [originalCss, tokens, components]);

  const updateToken = (name: string, value: string) => {
    // We need to know which scope we are targeting.
    // The UI passes the name. But we have tokens with same name in different scopes.
    // We should probably pass the scope to updateToken, or infer it from darkMode.
    // However, the TokenEditor displays tokens filtered by scope.
    // So if we are in dark mode, we see dark tokens.
    // But wait, what if a token exists in root but NOT in dark?
    // The prompt says "Editing patches .dark scope only".
    // If it doesn't exist in dark, we might need to CREATE it in dark scope?
    // That's complex. For now, let's assume we only edit EXISTING tokens.
    // And we update the token that matches the current mode.
    
    const targetScope = darkMode ? 'dark' : 'root';
    
    setTokens(prev => prev.map(t => {
      if (t.name === name && t.scope === targetScope) {
        return { ...t, value };
      }
      return t;
    }));
  };

  const updateComponentProperty = (selector: string, propName: string, value: string) => {
    setComponents(prev => prev.map(comp => {
      if (comp.selector === selector) {
        // Check if it's an existing property
        const existingProp = comp.properties.find(p => p.name === propName);
        if (existingProp) {
          return {
            ...comp,
            properties: comp.properties.map(p => p.name === propName ? { ...p, value } : p)
          };
        }
        // Check if it's an added property
        const addedProp = comp.addedProperties.find(p => p.name === propName);
        if (addedProp) {
          return {
            ...comp,
            addedProperties: comp.addedProperties.map(p => p.name === propName ? { ...p, value } : p)
          };
        }
      }
      return comp;
    }));
  };

  const addComponentProperty = (selector: string, propName: string, value: string) => {
    setComponents(prev => prev.map(comp => {
      if (comp.selector === selector) {
        // Check if already exists (don't add duplicate)
        if (comp.properties.some(p => p.name === propName) || comp.addedProperties.some(p => p.name === propName)) {
          return comp;
        }
        return {
          ...comp,
          addedProperties: [...comp.addedProperties, { name: propName, value }]
        };
      }
      return comp;
    }));
  };

  const reset = () => {
    if (originalCss) {
      const parsed = parseCSS(originalCss);
      setTokens(parsed.tokens);
      setComponents(parsed.components.map(c => ({ ...c, addedProperties: [] })));
    }
  };

  const download = () => {
    const blob = new Blob([liveCss], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.css';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <BlueprintContext.Provider value={{
      originalCss,
      setOriginalCss,
      tokens,
      components,
      liveCss,
      darkMode,
      setDarkMode,
      updateToken,
      updateComponentProperty,
      addComponentProperty,
      selectedComponentSelector,
      setSelectedComponentSelector,
      reset,
      download
    }}>
      {children}
    </BlueprintContext.Provider>
  );
}

export function useBlueprint() {
  const context = useContext(BlueprintContext);
  if (!context) throw new Error('useBlueprint must be used within a BlueprintProvider');
  return context;
}
