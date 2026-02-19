export interface Patch {
  startIndex: number;
  endIndex: number;
  value: string;
}

export function applyPatches(originalCss: string, patches: Patch[]): string {
  // Sort patches by start index descending to avoid index shifting
  const sortedPatches = [...patches].sort((a, b) => b.startIndex - a.startIndex);
  
  let result = originalCss;
  
  for (const patch of sortedPatches) {
    // Basic validation
    if (patch.startIndex < 0 || patch.endIndex > result.length || patch.startIndex > patch.endIndex) {
      console.warn('Invalid patch ignored:', patch);
      continue;
    }
    
    const before = result.substring(0, patch.startIndex);
    const after = result.substring(patch.endIndex);
    result = before + patch.value + after;
  }
  
  return result;
}
