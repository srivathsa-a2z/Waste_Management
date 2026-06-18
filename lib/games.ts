import type { Meters } from "./store";

export type Game = {
  id: string;
  title: string;
  emoji: string;
  /** Soft-3D art thumbnail for the card (falls back to emoji if missing). */
  image?: string;
  tagline: string;
  status: "playable" | "soon";
  featured?: boolean;
  /** Dashboard effect applied on completion (placeholder values for M1). */
  reward?: Partial<Meters>;
};

export const GAMES: Game[] = [
  {
    id: "segregation",
    title: "Waste Segregation",
    emoji: "♻️",
    image: "/assets/props/bin-dry.png",
    tagline: "Swipe to sort. Chase the combo.",
    status: "playable",
    reward: { cleanliness: 15 },
  },
  {
    id: "missed-collection",
    title: "Missed Collection",
    emoji: "💬",
    image: "/assets/char/kumar-avatar.png",
    tagline: "Talk your way to a clean solution.",
    status: "playable",
    reward: { satisfaction: 15 },
  },
  {
    id: "blackspot",
    title: "Blackspot Crisis",
    emoji: "🗑️",
    image: "/assets/items/cardboard-box.png",
    tagline: "Featured mission — clean it for good.",
    status: "playable",
    featured: true,
    reward: { cleanliness: 10, satisfaction: 10, environment: 15 },
  },
  {
    id: "sanitation-worker",
    title: "Sanitation Worker",
    emoji: "🧹",
    image: "/assets/char/kumar.png",
    tagline: "Spot the badly-sorted bins.",
    status: "playable",
    reward: { satisfaction: 12 },
  },
  {
    id: "recycling",
    title: "Recycling Challenge",
    emoji: "🔁",
    image: "/assets/items/plastic-bottle.png",
    tagline: "Match waste to what it becomes.",
    status: "playable",
    reward: { environment: 14 },
  },
  {
    id: "collection-vehicle",
    title: "Collection Route",
    emoji: "🚛",
    image: "/assets/props/truck.png",
    tagline: "Drive the route, collect the bins.",
    status: "playable",
    reward: { cleanliness: 10 },
  },
];

export const getGame = (id: string) => GAMES.find((g) => g.id === id);
