import { ActionButton } from "@/components/common/action-button";
import { PageHeader } from "@/components/common/page";
import { StationCard } from "@/components/stations/station-card";
import { EmptyState } from "@/components/ui/card";
import { requireRole } from "@/lib/auth/dal";
import { Favourite } from "@/models/misc";
import { stationsByIds } from "@/services/station.service";

export default async function Page() {
  const user = await requireRole("user");
  const favourites = await Favourite.find({ userId: user.id }).lean();
  const stations = await stationsByIds(favourites.map((f) => f.locationId));
  return (
    <>
      <PageHeader title="Favourites" />
      <div className="grid gap-3 md:grid-cols-2">
        {stations.map((s) => <StationCard key={s.id} s={s}><ActionButton url={`/api/users/favourites/${s.id}`} method="DELETE" confirm="Remove this station from your favourites?">Remove</ActionButton></StationCard>)}
      </div>
      {!stations.length && <EmptyState title="No favourites yet">Open a station and choose “Add to favourites”.</EmptyState>}
    </>
  );
}
