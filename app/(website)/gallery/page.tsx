import {staticPageMetadata} from "@/lib/brand-metadata";
import { ManagedSections } from "@/components/website/managed-sections";
import { PublishedWorkspace } from "@/components/website/workspace-public";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { Images } from "lucide-react";

async function PublishedGallery(){await connection();const items=await prisma.news.findMany({where:{isPublished:true,isArchived:false,featuredImageUrl:{not:null}},orderBy:{publishedAt:"desc"},take:30,select:{id:true,title:true,slug:true,featuredImageUrl:true,publishedAt:true}});return items.length?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map(item=><Link key={item.id} href={`/news/${item.slug}`} className="group overflow-hidden rounded-2xl border bg-white shadow-sm"><div className="relative h-64 bg-slate-100"><Image src={item.featuredImageUrl!} alt={item.title} fill unoptimized className="object-cover transition duration-500 group-hover:scale-105"/></div><div className="p-5"><h2 className="font-bold text-foreground group-hover:text-primary">{item.title}</h2>{item.publishedAt&&<p className="mt-2 text-xs text-muted-foreground">{item.publishedAt.toLocaleDateString("en-IN")}</p>}</div></Link>)}</div>:<div className="rounded-2xl border border-dashed border-[#D5DDD7] bg-white px-6 py-16 text-center"><Images className="mx-auto h-12 w-12 text-slate-300"/><h2 className="mt-4 text-xl font-bold text-foreground">Photo updates coming soon</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Photos will appear here when HSJA publishes news and activity updates with images.</p></div>}
const galleryVideos: {key: string; title: string; description?: string; width: number; height: number}[] = [
  {
    "key": "animal-welfare-video",
    "title": "Animal welfare",
    "description": "A short video showing a dog lying outdoors.",
    "width": 848,
    "height": 478
  },
  {
    "key": "hsja-video-3627",
    "title": "HSJA video update 2",
    "width": 464,
    "height": 832
  },
  {
    "key": "hsja-video-3629",
    "title": "HSJA video update 3",
    "width": 1024,
    "height": 576
  },
  {
    "key": "hsja-video-3630",
    "title": "HSJA video update 4",
    "width": 848,
    "height": 478
  }
];

function PublishedVideo(){return (
  <section aria-labelledby="gallery-videos-heading" className="mb-10">
    <h2 id="gallery-videos-heading" className="mb-4 text-xl font-bold text-primary">Videos</h2>
    <div className="grid gap-5 sm:grid-cols-2">
      {galleryVideos.map(({key,title,description,width,height})=>(
        <figure key={key} className="min-w-0 overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
          <video controls playsInline preload="none" width={width} height={height} poster={`/media/${key}.jpg`} aria-label={title} aria-describedby={description ? `${key}-description` : undefined} className="block aspect-video h-auto w-full bg-black object-contain">
            <source src={`/media/${key}.mp4`} type="video/mp4"/>
            Your browser does not support embedded video. <a href={`/media/${key}.mp4`} className="underline">Open the video file.</a>
          </video>
          <figcaption className="p-5">
            <h3 className="font-bold text-primary">{title}</h3>
            {description && <p id={`${key}-description`} className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>}
            <p className="mt-3 border-t border-border pt-3 text-sm leading-6 text-primary"><span className="font-semibold">Video &amp; photo credit:</span> <span lang="hi" className="font-medium">डॉ. सुनीता कासनी दादरी — HSJA स्टेट प्रभारी</span></p>
          </figcaption>
        </figure>
      ))}
    </div>
  </section>
);}
function GalleryPageOriginal(){return <main><section className="bg-primary px-5 py-16 text-white sm:px-8"><div className="mx-auto max-w-7xl"><p className="text-xs font-bold uppercase tracking-[.22em] text-[#F0CD7B]">Moments & updates</p><h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">Gallery</h1><p className="mt-5 max-w-2xl leading-8 text-white/80">Explore videos and photographs shared as part of HSJA news and activity updates.</p></div></section><section className="mx-auto max-w-7xl px-5 py-14 sm:px-8"><PublishedVideo/><h2 className="mb-4 text-xl font-bold text-primary">Photos</h2><Suspense fallback={<div className="rounded-xl bg-background p-12 text-center text-muted-foreground">Loading gallery…</div>}><PublishedGallery/></Suspense><h2 className="my-6 text-xl font-bold text-primary">Published gallery items</h2><Suspense fallback={<p>Loading gallery items…</p>}><PublishedWorkspace kind="GALLERY"/></Suspense><p className="mt-8 text-center text-xs text-muted-foreground">Only media published by HSJA is displayed in this gallery.</p></section></main>}

export default function GalleryPage(){return <><GalleryPageOriginal/><Suspense fallback={null}><ManagedSections page="gallery"/></Suspense></>}

export const metadata=staticPageMetadata("/gallery");
