export default function Empty({ title, text, action }) {
  return (
    <div className="rounded-lg border border-dashed border-rule bg-white px-6 py-12 text-center">
      <h3 className="text-base font-bold">{title}</h3>
      {text && <p className="mx-auto mt-1 max-w-sm text-sm text-gray-600">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
