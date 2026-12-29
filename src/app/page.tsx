import { OverviewGrid } from "@/components/OverviewGrid";
import { getAllAreas } from "@/config/areas";

export default function HomePage() {
  const areas = getAllAreas();
  return <OverviewGrid areas={areas} />;
}
