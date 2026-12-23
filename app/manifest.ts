
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "HSJA HINDWAN SEVA JYOTI ASSOCIATION",
    short_name: "HSJA",
    description:
      "Education, computer training, skill development and community welfare initiatives.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#10294d",
    lang: "en-IN",
    orientation: "portrait",
    categories: ["education"],
  };
}
