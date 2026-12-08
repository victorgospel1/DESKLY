import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Tallyo",
    short_name: "Tallyo",
    description: "Record every sale. Know who owes you. Works offline on phone and PC.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#f5f4ef",
    theme_color: "#3d34f5",
    categories: ["business", "finance", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Add a sale", short_name: "Sale", url: "/#/ledger?new=sale", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Add an expense", short_name: "Expense", url: "/#/ledger?new=expense", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Scan a receipt", short_name: "Scan", url: "/#/scan", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
