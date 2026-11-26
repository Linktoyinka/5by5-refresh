import { Confirmation } from "@/components/register/Confirmation";

export const metadata = { title: "Your tickets" };

export default function ConfirmationPage() {
  return (
    <div className="wrap min-h-[80vh] pb-16 pt-8 md:pt-12">
      <Confirmation />
    </div>
  );
}
