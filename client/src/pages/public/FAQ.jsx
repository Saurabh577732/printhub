const faqs = [
  ['Which file types can I upload?', 'PDF, DOC, DOCX, JPG, JPEG and PNG. Each file can be up to the size limit shown on the upload page.'],
  ['Are my documents private?', 'Yes. Files are stored privately and only you and our print staff can open them. They are deleted automatically after the retention period, and you can delete unattached files yourself any time.'],
  ['Why do I have to enter the page count for Word files?', 'We can count PDF pages automatically. Word files can paginate differently on different computers, so for those you enter the count. For the most accurate result, save your Word file as a PDF first.'],
  ['Can I cancel an order?', 'Yes, until it reaches the printing stage. Paid online orders are refunded to the original payment method.'],
  ['How long does printing take?', 'Most orders are ready within one working day. You can track progress from your account.'],
  ['Which payment methods do you accept?', 'UPI, debit and credit cards and net banking through Razorpay. Cash on delivery and pay-at-store may also be available.'],
];
export default function FAQ() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-4xl font-extrabold">Frequently asked questions</h1>
      <div className="mt-8 divide-y divide-rule rounded-lg border border-rule bg-white">
        {faqs.map(([q, a]) => (<details key={q} className="group p-5"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-sm text-gray-700">{a}</p></details>))}
      </div>
    </div>
  );
}
