"use client";
import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
type Row = { name: string; net: number | string; received?: number; refunded?: number; debit?: string; credit?: string };
const config = { collections: [{key:"received",label:"Received"},{key:"refunded",label:"Refunded"},{key:"net",label:"Net collection"}], trial: [{key:"debit",label:"Debit ₹"},{key:"credit",label:"Credit ₹"},{key:"net",label:"Net Dr (+) / Cr (−)"}] } as const;
export function FinancialSummaryTable({kind,rows}: {kind:"collections"|"trial";rows:Row[]}) {
  const fields=config[kind];
  const columns=useMemo<ColumnDef<Row>[]>(()=>[
    {accessorKey:"name",header:kind==="trial"?"Account":"Training centre"},
    ...fields.map((field):ColumnDef<Row>=>({accessorKey:field.key,header:field.label,sortingFn:(a,b)=>Number(a.original[field.key])-Number(b.original[field.key]),cell:({row})=><span className="tabular-nums">{kind==="trial"?String(row.original[field.key]):"₹"+Number(row.original[field.key]).toLocaleString("en-IN",{maximumFractionDigits:2})}</span>})),
  ],[fields,kind]);
  return <DataTable columns={columns} data={rows} getRowId={r=>r.name} label={kind==="trial"?"Trial balance":"Centre-wise collection"} mobileCardBreakpoint="lg" mobileCard={r=><article className="space-y-3"><h3 className="break-words font-semibold">{r.name}</h3><dl className="grid grid-cols-2 gap-3">{fields.map(f=><div key={f.key} className="min-w-0"><dt className="text-xs text-muted-foreground">{f.label}</dt><dd className="break-words tabular-nums font-medium">{kind==="trial"?String(r[f.key]):"₹"+Number(r[f.key]).toLocaleString("en-IN",{maximumFractionDigits:2})}</dd></div>)}</dl></article>} />;
}
