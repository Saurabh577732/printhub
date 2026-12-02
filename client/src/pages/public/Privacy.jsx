const sections = [
  ['What we collect', 'Your name, email, phone number, saved addresses, the files you upload and your order history.'],
  ['How we use it', 'To print and deliver your orders, send order updates, process payments and give you support. We do not sell your data.'],
  ['Your documents', 'Uploaded files are stored privately. Only you and authorised staff can open them. Files are deleted automatically after the retention period set by the shop, and you can delete unattached files at any time.'],
  ['Payments', 'Payments are handled by Razorpay. We never see or store your card number, CVV or bank login.'],
  ['Cookies', 'We use secure, HTTP-only cookies only to keep you logged in.'],
  ['Contact', 'Questions about your data? Use the contact page and we will reply.'],
];
export default function Privacy() {
  return (<div className="mx-auto max-w-3xl px-4 py-12"><h1 className="text-4xl font-extrabold">Privacy policy</h1><div className="mt-6 space-y-5">{sections.map(([t, d]) => <section key={t}><h2 className="text-lg font-bold">{t}</h2><p className="mt-1 text-gray-700">{d}</p></section>)}</div><p className="mt-8 text-xs text-gray-500">Sample text. Have it reviewed before you go live.</p></div>);
}
