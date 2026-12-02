import { Link } from 'react-router-dom';
const steps = [
  ['Create an account', 'Sign up with your email. It takes under a minute.'],
  ['Upload your files', 'Drag in PDFs, Word files or images. PDFs are page-counted automatically. For Word files you enter the page count.'],
  ['Set your print options', 'Choose service, size, paper, colour, single or double-sided, binding, lamination and copies. See the price update live.'],
  ['Add to cart and check out', 'Pick pickup or delivery, apply a coupon, and pay online or at the counter.'],
  ['Track your order', 'Follow the order from Accepted to Printing to Ready. You get an email at each important step.'],
  ['Collect and download your invoice', 'Pick up your prints or receive them at home. Your invoice is always in your account.'],
];
export default function HowItWorks() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-extrabold">How it works</h1>
      <ol className="mt-8 space-y-6 border-l-2 border-rule pl-6">
        {steps.map(([t, d], i) => (<li key={t} className="relative"><span className="absolute -left-[37px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-key text-xs font-bold text-white">{i + 1}</span><h2 className="text-lg font-bold">{t}</h2><p className="mt-1 text-gray-700">{d}</p></li>))}
      </ol>
      <Link to="/upload" className="btn-primary mt-10">Start with an upload</Link>
    </div>
  );
}
