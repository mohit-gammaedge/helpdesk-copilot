import { LifeBuoy, ShieldCheck, Ticket, Zap } from 'lucide-react';

const points = [
  { icon: Ticket, text: 'Track every customer issue in one place' },
  { icon: ShieldCheck, text: 'Role-based access for customers, agents and admins' },
  { icon: Zap, text: 'Fast, secure and reliable' },
];

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-white">
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-brand-950 p-12 text-white lg:flex">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/20" />
        <div className="absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-brand-500/10" />
        <div className="relative flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500"><LifeBuoy size={22} /></span>
          <span className="text-xl font-semibold">HelpDesk Copilot</span>
        </div>
        <div className="relative">
          <h2 className="max-w-md text-4xl font-semibold leading-tight">Support that your customers will love.</h2>
          <ul className="mt-8 space-y-4">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-brand-100">
                <Icon size={20} className="text-brand-300" /> {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-brand-300">© {new Date().getFullYear()} HelpDesk Copilot</p>
      </div>

      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-semibold text-gray-900">{title}</h1>
          <p className="mb-8 mt-2 text-sm text-gray-500">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}