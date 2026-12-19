import type { Metadata } from "next";
import { WatchPage } from "@/components/pages";
import { watchBySlug, WATCHES } from "@/lib/content";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => WATCHES.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const w = watchBySlug(slug);
  return { title: w?.name.ar, description: w?.intro.ar, alternates: { languages: { ar: `/watches/${slug}`, en: `/en/watches/${slug}` } } };
}

export default async function Page({ params }: Props) {
  return <WatchPage locale="ar" slug={(await params).slug} />;
}
