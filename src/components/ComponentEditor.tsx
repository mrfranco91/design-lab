import React, { useState } from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { Plus, X } from 'lucide-react';
import { cn } from '../lib/utils';

export function ComponentEditor() {
  const { 
    components, 
    selectedComponentSelector, 
    updateComponentProperty, 
    addComponentProperty,
    darkMode 
  } = useBlueprint();

  const [newPropName, setNewPropName] = useState('');
  const [newPropValue, setNewPropValue] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  // Find the component block
  const selectedComponent = components.find(c => {
    if (!selectedComponentSelector) return false;
    
    // Check if selector matches strictly
    // Escape the dot for regex
    const escapedSelector = selectedComponentSelector.replace(/\./g, '\\.');
    // Match exact class name in the selector list (comma separated or space separated for descendants)
    // But we want to match the *target* class.
    // If selector is `.dark .bp-btn`, and we look for `.bp-btn`, it should match.
    // If selector is `.bp-btn, .bp-other`, it should match.
    // If selector is `.bp-btn-group .bp-btn`, it should match? Maybe.
    // For now, let's match if the selector *contains* the class name as a distinct word.
    const regex = new RegExp(`(^|\\s|,)${escapedSelector}($|\\s|,)`);
    const targetsClass = regex.test(c.selector);
    
    if (!targetsClass) return false;
    
    if (darkMode) {
      return c.isDarkOverride;
    } else {
      return !c.isDarkOverride;
    }
  });

  // Fallback: If in dark mode but no override exists, do we show the base component?
  // The prompt says "Editing patches .dark scope only".
  // If I edit a property that doesn't exist in dark scope, I should probably add it to the dark scope block?
  // But if the dark scope block *doesn't exist*, I can't add to it without creating a new block.
  // "Never fabricate missing structures."
  // So if no dark block exists, maybe I just show "No dark mode override found for this component."
  
  // However, for usability, maybe I should show the base component but read-only?
  // Or just show nothing.
  
  // Let's try to find the base component if dark override is missing, just to show *something*, 
  // but maybe warn or disable editing?
  // Actually, let's just stick to the strict rule: "Editing patches .dark scope only".
  // If I can't find the block, I can't edit it.
  
  const componentToEdit = selectedComponent;

  if (!selectedComponentSelector) {
    return (
      <div className="p-4 text-zinc-500 text-sm text-center">
        Select a component in the preview to edit.
      </div>
    );
  }

  if (!componentToEdit) {
    return (
      <div className="p-4 text-zinc-500 text-sm text-center">
        {darkMode 
          ? `No dark mode override found for ${selectedComponentSelector}.` 
          : `No CSS block found for ${selectedComponentSelector}.`}
      </div>
    );
  }

  const handleAddProperty = () => {
    if (newPropName && newPropValue) {
      addComponentProperty(componentToEdit.selector, newPropName, newPropValue);
      setNewPropName('');
      setNewPropValue('');
      setIsAdding(false);
    }
  };

  // Combine existing and added properties for display
  const allProperties = [
    ...componentToEdit.properties,
    ...componentToEdit.addedProperties
  ];

  return (
    <div className="h-full overflow-y-auto bg-zinc-900 border-l border-white/10 w-80 shrink-0 flex flex-col">
      <div className="p-4 border-b border-white/10 sticky top-0 bg-zinc-900 z-10">
        <h2 className="font-semibold text-zinc-100 text-sm truncate" title={componentToEdit.selector}>
          {componentToEdit.selector}
        </h2>
        <p className="text-xs text-zinc-500 mt-1">
          {darkMode ? 'Dark Mode Override' : 'Base Component'}
        </p>
      </div>

      <div className="p-4 space-y-4 pb-20">
        {allProperties.map((prop, idx) => (
          <div key={prop.name + idx} className="group">
            <label className="block text-xs text-zinc-400 mb-1 font-mono truncate" title={prop.name}>
              {prop.name}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={prop.value}
                onChange={(e) => updateComponentProperty(componentToEdit.selector, prop.name, e.target.value)}
                className="w-full bg-zinc-800 border border-white/10 rounded px-2 py-1 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 transition-colors font-mono"
              />
            </div>
          </div>
        ))}

        {/* Add Property */}
        {isAdding ? (
          <div className="bg-zinc-800/50 p-3 rounded border border-white/10 space-y-2">
            <input
              type="text"
              placeholder="Property (e.g. color)"
              value={newPropName}
              onChange={(e) => setNewPropName(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 rounded px-2 py-1 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 font-mono"
              autoFocus
            />
            <input
              type="text"
              placeholder="Value (e.g. red)"
              value={newPropValue}
              onChange={(e) => setNewPropValue(e.target.value)}
              className="w-full bg-zinc-900 border border-white/10 rounded px-2 py-1 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 font-mono"
              onKeyDown={(e) => e.key === 'Enter' && handleAddProperty()}
            />
            <div className="flex gap-2 justify-end">
              <button 
                onClick={() => setIsAdding(false)}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <X size={14} />
              </button>
              <button 
                onClick={handleAddProperty}
                className="p-1 text-emerald-500 hover:text-emerald-400"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full py-2 border border-dashed border-white/10 rounded text-xs text-zinc-500 hover:text-zinc-300 hover:border-white/20 transition-colors flex items-center justify-center gap-2"
          >
            <Plus size={14} />
            Add Property
          </button>
        )}
      </div>
    </div>
  );
}
