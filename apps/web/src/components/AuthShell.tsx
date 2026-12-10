export function AuthShell({ subtitle, children }: { subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <h1 className="text-center text-2xl font-semibold text-gray-900">HelpDesk Copilot</h1>
        <p className="mb-6 mt-1 text-center text-sm text-gray-500">{subtitle}</p>
        <div className="card p-20">{children}</div>
      </div>
    </div>
  );
}