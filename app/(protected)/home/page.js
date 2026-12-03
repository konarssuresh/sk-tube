import { requireCurrentUser } from "@/lib/auth/require-current-user";
import { HomePage } from "@/features/feed/components/home-page";
import { loadFeedPreferences } from "@/features/feed/services/feed-preferences";
import { PageContainer } from "@/components/shared/page-container";

export default async function HomeRoute() {
  const user = await requireCurrentUser();
  const feedPreferences = await loadFeedPreferences(user.id);

  return (
    <PageContainer>
      <HomePage userName={user.name} feedPreferences={feedPreferences} />
    </PageContainer>
  );
}
