export function Field({ label, error, hint, children }: {
  label: string; error?: string; hint?: string; children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-gray-700 text-start">{label}</span>
        {children}
      </label>
      {error ? (
        <p role="alert" className="mt-1.5 text-xs font-medium text-red-600 text-start">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-gray-500">{hint}</p>
      ) : null}
    </div>
  );
}