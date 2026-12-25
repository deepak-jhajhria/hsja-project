export function indiaFiscalYear(now:Date){const local=new Date(now.getTime()+330*60000);return local.getUTCFullYear()-(local.getUTCMonth()<3?1:0);}
export function fiscalYearRange(year:number){if(!Number.isInteger(year)||year<2000||year>2100)throw new Error("Invalid fiscal year");return {gte:new Date(Date.UTC(year,3,1)),lt:new Date(Date.UTC(year+1,3,1))};}
