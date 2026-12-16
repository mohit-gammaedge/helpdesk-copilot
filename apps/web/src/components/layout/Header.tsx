import { LifeBuoy, Menu } from 'lucide-react';

// Header mein sirf project ka naam (mobile par hamburger menu bhi)
export function Header({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-gray-200 bg-white px-4 lg:px-6">
      <button onClick={onMenu} aria-label="Open menu" className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 lg:hidden">
        <Menu size={20} />
      </button>
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white">
        <LifeBuoy size={20} />
      </span>
      <h1 className="text-lg font-semibold text-gray-900">HelpDesk Copilot</h1>
    </header>
  );
}