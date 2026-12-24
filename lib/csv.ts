// Escape cells and neutralise spreadsheet formula injection.
export function csvCell(value:unknown){let s=value==null?"":String(value);if(/^[\s]*[=+@-]|^[\t\r\n]/.test(s))s="'"+s;return `"${s.replaceAll('"','""')}"`;}
export function csv(rows:unknown[][]){return rows.map(row=>row.map(csvCell).join(",")).join("\r\n");}
