import { getSiteContent, listServices } from "@/db/repository";
import { AutoServiceSite } from "@/components/AutoServiceSite";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [content, services] = await Promise.all([
    getSiteContent(),
    listServices(),
  ]);

  return (
    <AutoServiceSite initialContent={content} initialServices={services} />
  );
}
