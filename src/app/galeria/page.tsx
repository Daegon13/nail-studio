import { PageContainer } from "@/components/Shell";
import { StickyCTA } from "@/components/StickyCTA";
import { GalleryClient } from "@/components/GalleryClient";

export default function GaleriaPage() {
  return (
    <>
      <PageContainer>
        <GalleryClient />
      </PageContainer>
      <StickyCTA />
    </>
  );
}
