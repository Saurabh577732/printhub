import { useConfig } from '../../context/ConfigContext';
export default function About() {
  const { settings: s } = useConfig();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-extrabold">About {s?.siteName}</h1>
      <div className="mt-6 space-y-4 text-gray-700">
        <p>{s?.siteName} is a print shop that works online. You send the file, choose how you want it printed, and we do the rest. No back-and-forth messages to get a quote.</p>
        <p>We print documents, books, photographs and certificates, and we bind and laminate them in-house. Every price is shown before you pay, and every order can be tracked.</p>
        <p>Visit us at {s?.address}.</p>
      </div>
    </div>
  );
}
