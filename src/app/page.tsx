import { DEFAULT_SERVICES, DEFAULT_SITE_CONTENT } from "@/lib/defaults";
import { AutoServiceSite } from "@/components/AutoServiceSite";

export default function HomePage() {
  return (
    <AutoServiceSite
      initialContent={DEFAULT_SITE_CONTENT}
      initialServices={DEFAULT_SERVICES}
    />
  );
}
