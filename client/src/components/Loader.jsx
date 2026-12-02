export default function Loader({ full, label = 'Loading' }) {
  return (
    <div role="status" className={`flex items-center justify-center gap-2 text-sm text-gray-500 ${full ? 'min-h-[60vh]' : 'py-10'}`}>
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-rule border-t-cyan" /> {label}…
    </div>
  );
}
