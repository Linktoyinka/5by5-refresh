import { RegisterFlow } from "@/components/register/RegisterFlow";
import { EVENT } from "@/data/event";

export const metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <div className="wrap pb-16 pt-6 md:pt-10">
      <p className="mb-4 text-[15px] text-muted">
        {EVENT.name}, {EVENT.venue.name}, {EVENT.venue.city} and online
      </p>
      <RegisterFlow />
    </div>
  );
}
