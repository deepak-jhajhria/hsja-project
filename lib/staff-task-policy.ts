export function staffTaskTransition(actor:"STAFF"|"ADMIN",from:string,to:string){
 if(actor==="STAFF")return (from==="OPEN"&&to==="IN_PROGRESS")||(["OPEN","IN_PROGRESS"].includes(from)&&to==="SUBMITTED");
 return (from==="SUBMITTED"&&["COMPLETED","IN_PROGRESS"].includes(to))||(["OPEN","IN_PROGRESS","SUBMITTED"].includes(from)&&to==="CANCELLED");
}
