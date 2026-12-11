// ComingSoonPage.tsx
import { Hammer } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';

export function ComingSoonPage({ title }: { title: string }) {
  return (
    <>
      <PageHeader title={title} />
      <div className="card flex flex-col items-center px-6 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-500"><Hammer size={26} /></div>
        <p className="mt-4 text-lg font-semibold text-gray-900">Coming soon</p>
        <p className="mt-1 max-w-sm text-sm text-gray-500">We are working on this module. It will be available shortly.</p>
      </div>
    </>
  );
}