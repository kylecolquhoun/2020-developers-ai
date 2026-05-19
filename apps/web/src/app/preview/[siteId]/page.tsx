import { SiteTemplateRenderer } from "@/components/site-templates/site-template-renderer";
import { getDemoSiteById } from "@/lib/data";
import Link from "next/link";
import { notFound } from "next/navigation";

type PreviewPageProps = {
  params: Promise<{ siteId: string }>;
};

export default async function PreviewPage({ params }: PreviewPageProps) {
  const { siteId } = await params;
  const result = await getDemoSiteById(siteId);

  if (!result) {
    notFound();
  }

  return (
    <>
      <div className="fixed bottom-4 right-4 z-50">
        <Link
          href="/sites"
          className="rounded-full border border-white/20 bg-black/70 px-4 py-2 text-xs text-white backdrop-blur hover:bg-black/90"
        >
          Back to Site Manager
        </Link>
      </div>
      <SiteTemplateRenderer config={result.config} />
    </>
  );
}
