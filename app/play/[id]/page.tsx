"use client";

import { useParams } from "next/navigation";
import { TopBar } from "@/components/TopBar";
import { BlackspotMission } from "@/components/blackspot/BlackspotMission";
import { SegregationMission } from "@/components/segregation/SegregationMission";
import { MissedCollectionChat } from "@/components/missed/MissedCollectionChat";
import { SanitationMission } from "@/components/sanitation/SanitationMission";
import { RecyclingMission } from "@/components/recycling/RecyclingMission";
import { CollectionMission } from "@/components/collection/CollectionMission";

export default function PlayGame() {
  const params = useParams<{ id: string }>();

  if (params.id === "blackspot") return <BlackspotMission />;
  if (params.id === "segregation") return <SegregationMission />;
  if (params.id === "missed-collection") return <MissedCollectionChat />;
  if (params.id === "sanitation-worker") return <SanitationMission />;
  if (params.id === "recycling") return <RecyclingMission />;
  if (params.id === "collection-vehicle") return <CollectionMission />;

  return (
    <main className="flex flex-1 flex-col">
      <TopBar title="Not found" backHref="/" />
      <div className="flex flex-1 items-center justify-center px-6 text-center text-slate-500">
        This mission isn’t available yet.
      </div>
    </main>
  );
}
