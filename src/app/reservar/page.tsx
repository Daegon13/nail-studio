import { PageContainer } from "@/components/Shell";
import { BookingFlow } from "@/components/booking/BookingFlow";

export default function ReservarPage({
  searchParams
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const service = typeof searchParams?.service === "string" ? searchParams?.service : null;
  const designId = typeof searchParams?.design === "string" ? searchParams?.design : null;

  return (
    <PageContainer>
      <BookingFlow preselectServiceId={service} designId={designId} />
    </PageContainer>
  );
}
