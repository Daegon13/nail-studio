import { PageContainer } from "@/components/Shell";
import { ShareClient } from "@/components/share/ShareClient";

export default function SharePage({
  searchParams
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const token = typeof searchParams?.d === "string" ? searchParams.d : "";

  return (
    <PageContainer>
      <ShareClient token={token} />
    </PageContainer>
  );
}
