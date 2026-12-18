import AlbumDetail from "@/components/AlbumDetail";
import { ALBUMS } from "@/lib/albums";
export function generateStaticParams() { return ALBUMS.map(a => ({ id: a.id })); }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AlbumDetail id={id} />;
}
