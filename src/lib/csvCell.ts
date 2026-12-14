/** Protect spreadsheet consumers from formula injection while preserving CSV quoting. */
export function csvCell(value:unknown):string{let s=String(value??'');if(/^[\s\u0000-\u001f]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
