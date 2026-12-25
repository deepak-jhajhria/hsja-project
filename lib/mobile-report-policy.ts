import {dateOnly} from "./finance-policy";
import {todayIndia} from "./timetable-policy";
import type {AdminAction} from "./auth/action-grants";

export type MobileView = "admin" | "ngo";
export function mobileRequirements(view:MobileView):{roles:("SUPER_ADMIN"|"CENTRAL_ADMIN")[];action?:AdminAction}{
  return view==="admin"?{roles:["SUPER_ADMIN"]}:{roles:["SUPER_ADMIN","CENTRAL_ADMIN"],action:"NGO"};
}
export type ReportFormat = "json" | "csv";
export type ReportPeriod = {from:string;to:string;days:number};
export type Metric = {key:string;label:string;value:number|string|null;unit:"count"|"percent"|"INR"};
export type ReportSection = {key:string;title:string;basis:"current"|"period";metrics:Metric[]};
export type MobileReport = {version:1;view:MobileView;period:ReportPeriod;generatedAt:string;sections:ReportSection[]};

export function reportPeriod(from:unknown,to:unknown,today=todayIndia()):ReportPeriod|null {
  if(!dateOnly(today)) return null;
  if(from===undefined&&to===undefined){from=today.slice(0,7)+"-01";to=today;}
  if(typeof from!=="string"||typeof to!=="string"||!dateOnly(from)||!dateOnly(to)||from>to||to>today) return null;
  const days=(Date.parse(to+"T00:00:00Z")-Date.parse(from+"T00:00:00Z"))/86400000+1;
  return days>=1&&days<=366?{from,to,days}:null;
}

// SQL DATE columns are stored as calendar dates, while timestamps use IST day boundaries.
export function reportBounds(period:ReportPeriod){
  const dayStart=new Date(period.from+"T00:00:00Z");
  const nextDay=new Date(Date.parse(period.to+"T00:00:00Z")+86400000);
  const shift=330*60000;
  return {day:{gte:dayStart,lt:nextDay},instant:{gte:new Date(dayStart.getTime()-shift),lt:new Date(nextDay.getTime()-shift)}};
}

export function parseReportQuery(params:URLSearchParams,today=todayIndia()):{view:MobileView;format:ReportFormat;period:ReportPeriod}|null{
  const allowed=["view","from","to","format"];
  for(const key of params.keys()) if(!allowed.includes(key)||params.getAll(key).length!==1)return null;
  const view=params.get("view"),format=params.get("format")??"json";
  if((view!=="admin"&&view!=="ngo")||(format!=="json"&&format!=="csv"))return null;
  const period=reportPeriod(params.get("from")??undefined,params.get("to")??undefined,today);
  return period?{view,format,period}:null;
}

export function ratioPercent(numerator:number,denominator:number):number|null {
  if(!Number.isSafeInteger(numerator)||!Number.isSafeInteger(denominator)||numerator<0||denominator<=0||numerator>denominator)return null;
  return Math.round(numerator/denominator*1000)/10;
}

export function countMetric(key:string,label:string,value:number):Metric{return {key,label,value,unit:"count"};}
export function percentMetric(key:string,label:string,value:number|null):Metric{return {key,label,value,unit:"percent"};}
export function moneyMetric(key:string,label:string,value:string):Metric{return {key,label,value,unit:"INR"};}

// Fixed metric codes, numeric values only: no names, IDs, free text or spreadsheet formulas.
export function reportCsv(report:MobileReport):string {
  const rows=["view,from,to,section,basis,metric,value,unit"];
  for(const section of report.sections)for(const metric of section.metrics){
    const value=metric.value===null?"":String(metric.value);
    if(!/^[a-z][a-z0-9_]*$/.test(section.key)||!/^[a-z][a-z0-9_]*$/.test(metric.key)||!/^\d+(?:\.\d+)?$|^$/.test(value))throw new Error("INVALID_METRIC");
    rows.push([report.view,report.period.from,report.period.to,section.key,section.basis,metric.key,value,metric.unit].join(","));
  }
  return rows.join("\r\n")+"\r\n";
}
