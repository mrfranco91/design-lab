import React from 'react';
import { Header } from './Header';
import { TokenEditor } from './TokenEditor';
import { ComponentEditor } from './ComponentEditor';
import { Preview } from './Preview';

export function Layout() {
  return (
    <div className="h-screen w-screen flex flex-col bg-zinc-950 text-zinc-200 overflow-hidden font-sans">
      <Header />
      <div className="flex-1 flex overflow-hidden">
        <TokenEditor />
        <Preview />
        <ComponentEditor />
      </div>
    </div>
  );
}
