import {ApplicationTracker} from "@/components/website/application-form";
export const metadata={title:"Application status",robots:{index:false,follow:false}};
export default function Page(){return <main className="hsja-container hsja-section max-w-xl space-y-4"><h1 className="hsja-heading">Track your application</h1><p>Use the reference and private tracking code saved after submission.</p><ApplicationTracker/></main>}
