import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/page-header";
import { t } from "@/locales";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: t.meta.profileTitle },
      { name: "description", content: t.meta.profileDescription },
      { property: "og:title", content: t.meta.profileTitle },
      { property: "og:description", content: t.meta.profileDescription },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

// Screen content is not built yet: the pieces live in src/components.
function Page() {
  return (
    <main dir="rtl" className="mx-auto min-h-dvh w-full max-w-md bg-background px-4 pt-6">
      <PageHeader title={t.profile.title} />
    </main>
  );
}
