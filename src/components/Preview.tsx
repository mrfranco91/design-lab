import React from 'react';
import { useBlueprint } from '../context/BlueprintContext';
import { cn } from '../lib/utils';

export function Preview() {
  const { liveCss, darkMode, setSelectedComponentSelector } = useBlueprint();

  const handleComponentClick = (e: React.MouseEvent, selector: string) => {
    e.stopPropagation();
    setSelectedComponentSelector(selector);
  };

  // Helper to wrap elements with click handler
  const ComponentWrapper = ({ selector, children, className }: { selector: string, children: React.ReactNode, className?: string }) => (
    <div 
      className={cn("relative group cursor-pointer border border-transparent hover:border-emerald-500/50 rounded p-1 transition-all", className)}
      onClick={(e) => handleComponentClick(e, selector)}
      title={`Edit ${selector}`}
    >
      {children}
    </div>
  );

  return (
    <div className="flex-1 bg-zinc-950 relative overflow-hidden flex flex-col">
      {/* Style Injection */}
      <style>{liveCss}</style>

      {/* Preview Container */}
      <div className={cn("flex-1 overflow-y-auto p-8 transition-colors duration-300", darkMode ? "dark bg-zinc-900" : "bg-white")}>
        <div className="max-w-4xl mx-auto space-y-12 pb-20">
          
          {/* Typography Section */}
          <section className="space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">Typography</h2>
            <div className="space-y-4">
              <ComponentWrapper selector=".bp-page-title">
                <h1 className="bp-page-title">Page Title</h1>
              </ComponentWrapper>
              <ComponentWrapper selector=".bp-section-title">
                <h2 className="bp-section-title">Section Title</h2>
              </ComponentWrapper>
              <ComponentWrapper selector=".bp-card-title">
                <h3 className="bp-card-title">Card Title</h3>
              </ComponentWrapper>
              <ComponentWrapper selector=".bp-subtitle">
                <p className="bp-subtitle">Subtitle Text</p>
              </ComponentWrapper>
              <ComponentWrapper selector=".bp-body">
                <p className="bp-body">Body text. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
              </ComponentWrapper>
              <ComponentWrapper selector=".bp-body-sm">
                <p className="bp-body-sm">Small body text for secondary information.</p>
              </ComponentWrapper>
              <ComponentWrapper selector=".bp-caption">
                <p className="bp-caption">Caption text</p>
              </ComponentWrapper>
              <ComponentWrapper selector=".bp-overline">
                <p className="bp-overline">OVERLINE TEXT</p>
              </ComponentWrapper>
            </div>
          </section>

          {/* Buttons Section */}
          <section className="space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">Buttons</h2>
            <div className="flex flex-wrap gap-4 items-center">
              <ComponentWrapper selector=".bp-btn-primary">
                <button className="bp-btn-primary">Primary Button</button>
              </ComponentWrapper>
              <ComponentWrapper selector=".bp-btn-secondary">
                <button className="bp-btn-secondary">Secondary Button</button>
              </ComponentWrapper>
              <ComponentWrapper selector=".bp-btn-ghost">
                <button className="bp-btn-ghost">Ghost Button</button>
              </ComponentWrapper>
              <ComponentWrapper selector=".bp-btn-disabled">
                <button className="bp-btn-disabled" disabled>Disabled Button</button>
              </ComponentWrapper>
            </div>
          </section>

          {/* Input Section */}
          <section className="space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">Inputs</h2>
            <div className="space-y-4 max-w-md">
              <ComponentWrapper selector=".bp-input">
                <input type="text" className="bp-input" placeholder="Input field..." />
              </ComponentWrapper>
              <ComponentWrapper selector=".bp-input-readonly">
                <input type="text" className="bp-input-readonly" value="Read-only value" readOnly />
              </ComponentWrapper>
            </div>
          </section>

          {/* Container Section */}
          <section className="space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">Containers</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ComponentWrapper selector=".bp-container-compact">
                <div className="bp-container-compact p-4 border border-dashed border-zinc-300 dark:border-zinc-700">
                  Compact Container
                </div>
              </ComponentWrapper>
              <ComponentWrapper selector=".bp-container-tall">
                <div className="bp-container-tall p-4 border border-dashed border-zinc-300 dark:border-zinc-700">
                  Tall Container
                </div>
              </ComponentWrapper>
            </div>
          </section>

           {/* Navigation Section */}
           <section className="space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">Navigation</h2>
            <ComponentWrapper selector=".bp-bottomnav">
              <nav className="bp-bottomnav flex gap-4 p-4 border border-dashed border-zinc-300 dark:border-zinc-700">
                <div className="bp-bottomnav-item">
                  <span className="bp-bottomnav-label">Home</span>
                </div>
                <div className="bp-bottomnav-item">
                  <span className="bp-bottomnav-label">Search</span>
                </div>
                <div className="bp-bottomnav-item">
                  <span className="bp-bottomnav-label">Profile</span>
                </div>
              </nav>
            </ComponentWrapper>
          </section>

        </div>
      </div>
    </div>
  );
}
