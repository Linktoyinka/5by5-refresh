import Link from "next/link";

export const metadata = { title: "Staff desk" };

export default function DeskPage() {
  return (
    <section className="wrap py-16">
      <h1 className="text-[42px]">Staff desk</h1>
      <p className="mt-3 max-w-xl">Check-in and the organizer dashboard are being set up.</p>
      <Link href="/" className="btn btn-primary mt-6">Back to the event</Link>
    </section>
  );
}
