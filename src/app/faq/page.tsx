import { PageContainer } from "@/components/Shell";
import { StickyCTA } from "@/components/StickyCTA";
import { FAQClient } from "@/components/FAQClient";

export default function FAQPage() {
  return (
    <>
      <PageContainer>
        <FAQClient />
      </PageContainer>
      <StickyCTA />
    </>
  );
}
