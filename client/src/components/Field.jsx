// Label + input + error message, built for react-hook-form's register()
export default function Field({ label, error, children, hint }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
      {error && <p role="alert" className="err">{error.message}</p>}
    </div>
  );
}
