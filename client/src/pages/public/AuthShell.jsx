import Logo from '../../components/Logo';
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <div className="overflow-hidden rounded-lg border border-rule bg-white"><div className="colorbar h-1.5" />
          <div className="p-6"><h1 className="text-2xl font-extrabold">{title}</h1>{subtitle && <p className="mt-1 text-sm text-gray-600">{subtitle}</p>}<div className="mt-5">{children}</div></div>
        </div>
      </div>
    </div>
  );
}
