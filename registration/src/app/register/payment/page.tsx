import { PaymentStep } from "@/components/register/PaymentStep";

export const metadata = { title: "Payment" };

export default function PaymentPage() {
  return (
    <div className="wrap min-h-[80vh] pb-16 pt-6 md:pt-10">
      <PaymentStep />
    </div>
  );
}
