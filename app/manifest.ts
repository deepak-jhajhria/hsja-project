
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "HSJA HINDWAN SEWA JYOTI ASSOCIATION",
    short_name: "HSJA",
    description:
      "Education, computer training, skill development and community welfare initiatives.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F8F5",
    theme_color: "#123D32",
    lang: "en-IN",
    categories: ["education", "social"],
    icons: [{src:"/hsja-icon.svg",sizes:"any",type:"image/svg+xml",purpose:"any"}],
  };
}
