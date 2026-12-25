
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "HSJA HINDWAN SEVA JYOTI ASSOCIATION",
    short_name: "HSJA",
    description:
      "Community welfare, rural development, education and community participation.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F8F5",
    theme_color: "#123D32",
    lang: "en-IN",
    categories: ["education", "social"],
    shortcuts: [
      {name:"Super Admin workspace",short_name:"Admin",url:"/admin/mobile"},
      {name:"NGO workspace",short_name:"NGO",url:"/admin/ngo-mobile"},
    ],
    icons: [{src:"/hsja-icon.svg",sizes:"any",type:"image/svg+xml",purpose:"any"},{src:"/hsja-icon-192.png",sizes:"192x192",type:"image/png",purpose:"any"},{src:"/hsja-icon-512.png",sizes:"512x512",type:"image/png",purpose:"any"}],
  };
}
