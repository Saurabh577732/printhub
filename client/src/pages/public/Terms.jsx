const sections = [
  ['Orders', 'An order is accepted once placed and, for online payment, once payment is confirmed. Prices shown at checkout are final for that order.'],
  ['Your content', 'You confirm you have the right to print the files you upload. We may refuse content that is unlawful or infringes others\u2019 rights.'],
  ['Print quality', 'Prints match your file. Please check page range, orientation and size before ordering. Colours can differ slightly from your screen.'],
  ['Cancellations and refunds', 'You can cancel until printing begins. Refunds for paid orders go back to the original payment method.'],
  ['Delivery and pickup', 'Delivery times are estimates. Pickup orders must be collected within a reasonable time after they are ready.'],
  ['Liability', 'Our liability is limited to the value of your order.'],
];
export default function Terms() {
  return (<div className="mx-auto max-w-3xl px-4 py-12"><h1 className="text-4xl font-extrabold">Terms and conditions</h1><div className="mt-6 space-y-5">{sections.map(([t, d]) => <section key={t}><h2 className="text-lg font-bold">{t}</h2><p className="mt-1 text-gray-700">{d}</p></section>)}</div><p className="mt-8 text-xs text-gray-500">Sample text. Have it reviewed before you go live.</p></div>);
}
