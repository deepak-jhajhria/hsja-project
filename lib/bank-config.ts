import {bankConfig} from "@/lib/legal-bank-policy";
export function configuredBank(orgId:string){return bankConfig({enabled:process.env.HSJA_DIRECT_UPI_ENABLED,organizationId:process.env.HSJA_DIRECT_UPI_ORGANIZATION_ID,vpa:process.env.HSJA_DIRECT_UPI_VPA,name:process.env.HSJA_DIRECT_UPI_PAYEE_NAME},orgId);}
