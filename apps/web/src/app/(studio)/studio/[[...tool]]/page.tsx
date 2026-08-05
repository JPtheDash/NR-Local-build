import { getPublishedSections } from "@/sanity/get-published-sections";
import { StudioInstance } from "@/sanity/studio";

export { metadata, viewport } from "next-sanity/studio";

export default async function StudioPage() {
  const sections = await getPublishedSections();

  return <StudioInstance sections={sections} />;
}
