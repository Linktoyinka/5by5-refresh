import Link from "next/link";

export const metadata = { title: "Payment" };

export default function PaymentPage() {
  return (
    <section className="wrap py-16">
      <h1 className="text-[42px]">Payment</h1>
      <p className="mt-3 max-w-xl">The demo payment step is being set up. Your registration is saved on this device.</p>
      <Link href="/register" className="btn btn-primary mt-6">Back to your order</Link>
    </section>
  );
}
