import {qrGeometry} from "@/lib/qr-code";
export function QrMark({value,label}:{value:string;label:string}){const qr=qrGeometry(value);return <svg role="img" aria-label={label} viewBox={`0 0 ${qr.size} ${qr.size}`} className="h-40 w-40 max-w-full bg-white p-1" shapeRendering="crispEdges"><rect width={qr.size} height={qr.size} fill="white"/><path d={qr.path} fill="#111"/></svg>}
