import { use } from "react";
import { PaginaRestaurantes } from "@/components/region/PaginaRestaurantes";

export default function RegionPage({
  params,
}: {
  params: Promise<{ estado: string; ciudad: string }>;
}) {
  const { estado, ciudad } = use(params);

  return <PaginaRestaurantes estadoSlug={estado} ciudadSlug={ciudad} />;
}
