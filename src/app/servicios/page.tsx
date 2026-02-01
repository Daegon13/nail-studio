import { PageContainer } from "@/components/Shell";
import { StickyCTA } from "@/components/StickyCTA";
import { ServicesClient } from "@/components/ServicesClient";

export default function ServiciosPage() {
  return (
    <>
      <PageContainer>
        <ServicesClient />
      </PageContainer>
      <StickyCTA />
    </>
  );
}
