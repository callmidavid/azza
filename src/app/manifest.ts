import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Azza — Your friends. Your secrets. Your Christmas.",
    short_name: "Azza",
    description:
      "Anonymous Secret Gift Exchange and shareable Friendship Awards for your favourite people.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF7F0",
    theme_color: "#0F3D2E",
  };
}
