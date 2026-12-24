import {createHash,randomBytes} from "node:crypto";
export function attendanceDay(now=new Date()){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(now);}
export function attendanceToken(){return randomBytes(24).toString("hex");}
export function tokenHash(token:string){return createHash("sha256").update(token).digest("hex");}
export function canCheckIn(session:{day:Date;expiresAt:Date;closedAt:Date|null},now=new Date()){return !session.closedAt&&session.expiresAt>now&&session.day.toISOString().slice(0,10)===attendanceDay(now);}
