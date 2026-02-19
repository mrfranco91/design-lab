import React, { useMemo } from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { Token } from '../lib/cssParser';
import { cn } from '../lib/utils';

export function TokenEditor() {
  const { tokens, updateToken, darkMode } = useBlueprint();

  const groupedTokens = useMemo(() => {
    const groups: Record<string, Token[]> = {
      'Foundation Colors': [],
      'Text Tokens': [],
      'Surface Tokens': [],
      'Component Tokens': [],
      'Other': []
    };

    tokens.forEach(token => {
      // Filter by scope based on current preview mode?
      // The prompt says: "When ON (dark mode): Show dark token values. Editing patches .dark scope only."
      // So we should filter tokens by scope === (darkMode ? 'dark' : 'root').
      if (token.scope !== (darkMode ? 'dark' : 'root')) return;

      if (token.name.startsWith('--color-')) groups['Foundation Colors'].push(token);
      else if (token.name.startsWith('--text-')) groups['Text Tokens'].push(token);
      else if (token.name.startsWith('--surface-')) groups['Surface Tokens'].push(token);
      else if (['--primary', '--card', '--border', '--radius'].some(p => token.name.startsWith(p))) groups['Component Tokens'].push(token);
      else groups['Other'].push(token);
    });

    return groups;
  }, [tokens, darkMode]);

  if (tokens.length === 0) {
    return (
      <div className="p-4 text-zinc-500 text-sm text-center">
        No tokens found. Upload a Blueprint CSS file.
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-zinc-900 border-r border-white/10 w-80 shrink-0 flex flex-col">
      <div className="p-4 border-b border-white/10 sticky top-0 bg-zinc-900 z-10">
        <h2 className="font-semibold text-zinc-100 text-sm uppercase tracking-wider">
          {darkMode ? 'Dark Mode Tokens' : 'Root Tokens'}
        </h2>
      </div>
      
      <div className="p-4 space-y-8 pb-20">
        {Object.entries(groupedTokens).map(([group, groupTokens]) => (
          groupTokens.length > 0 && (
            <div key={group} className="space-y-3">
              <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wider">{group}</h3>
              <div className="space-y-2">
                {groupTokens.map(token => (
                  <TokenInput key={token.name + token.scope} token={token} onUpdate={updateToken} />
                ))}
              </div>
            </div>
          )
        ))}
      </div>
    </div>
  );
}

function TokenInput({ token, onUpdate }: { token: Token, onUpdate: (name: string, value: string) => void }) {
  const isColor = token.value.trim().startsWith('#') || token.value.trim().startsWith('rgb') || token.value.trim().startsWith('hsl');

  return (
    <div className="group">
      <label className="block text-xs text-zinc-400 mb-1 font-mono truncate" title={token.name}>
        {token.name}
      </label>
      <div className="flex items-center gap-2">
        {isColor && (
          <div 
            className="w-6 h-6 rounded border border-white/10 shrink-0"
            style={{ backgroundColor: token.value }}
          />
        )}
        <input
          type="text"
          value={token.value}
          onChange={(e) => onUpdate(token.name, e.target.value)}
          className={cn(
            "w-full bg-zinc-800 border border-white/10 rounded px-2 py-1 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 transition-colors font-mono",
            isColor && "pl-2"
          )}
        />
        {isColor && (
           <input 
             type="color" 
             value={token.value.trim().length === 7 ? token.value.trim() : '#000000'} // simple fallback
             onChange={(e) => onUpdate(token.name, e.target.value)}
             className="w-6 h-6 p-0 border-0 bg-transparent opacity-0 absolute ml-1 cursor-pointer"
           />
        )}
      </div>
    </div>
  );
}
