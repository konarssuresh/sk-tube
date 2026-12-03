import { requireCurrentUser } from "@/lib/auth/require-current-user";
import { PageContainer } from "@/components/shared/page-container";
import { PastePlayPage } from "@/features/discovery/components/paste-play-page";

export const metadata = {
  title: "Paste & Play — SKTube",
};

export default async function PastePlayRoute() {
  await requireCurrentUser();

  return (
    <PageContainer>
      <PastePlayPage />
    </PageContainer>
  );
}
