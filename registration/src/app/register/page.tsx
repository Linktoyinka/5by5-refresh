import Link from "next/link";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <section className="wrap py-16">
      <h1 className="text-[42px]">Register</h1>
      <p className="mt-3 max-w-xl">The registration form is being set up. In the meantime, the passes and programme are on the event page.</p>
      <Link href="/" className="btn btn-primary mt-6">Back to the event</Link>
    </section>
  );
}
