import {timingSafeEqual} from "node:crypto";
export function validSchedulerAuth(header:string|null,secret:string|undefined){if(!secret||secret.length<32||secret.length>512||!header||!header.startsWith("Bearer "))return false;const expected=Buffer.from(secret);const supplied=Buffer.from(header.slice(7));return supplied.length===expected.length&&timingSafeEqual(supplied,expected);}
