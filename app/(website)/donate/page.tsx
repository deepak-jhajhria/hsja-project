import {DonationPage} from "@/components/website/donation-page";
import {editorialMetadata} from "@/lib/editorial-server";

export default function Page(){return <DonationPage/>;}

export async function generateMetadata(){return editorialMetadata("donate");}
