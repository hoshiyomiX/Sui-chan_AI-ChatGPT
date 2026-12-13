/** Pure Markdown contract helpers shared by snapshot generation and fixture tests. */
export function discover(text: string, kind: 'methods' | 'types'): {name:string;path:string}[] {
  const found = new Map<string, {name:string;path:string}>();
  for (const match of text.matchAll(/\[([^\]]+)\]\((\/bots\/api\/(methods|types)\/[a-z0-9_]+\.md)\)/g)) {
    if (match[3] === kind) found.set(match[2], {name:match[1],path:match[2]});
  }
  return [...found.values()];
}
export function fields(text:string): {name:string;type:string;required:boolean;description:string}[] {
  let mode: 'method' | 'type' | undefined;
  const result: {name:string;type:string;required:boolean;description:string}[]=[];
  for (const line of text.split('\n')) {
    if (/^\|Parameter\|Type\|Required\|/.test(line)) {mode='method';continue;}
    if (/^\|Field\|Type\|Description\|/.test(line)) {mode='type';continue;}
    if (!line.startsWith('|')) {mode=undefined;continue;}
    const cells=line.slice(1,-1).split('|').map(s=>s.trim());
    if (!mode || !/^[a-z][a-z0-9_]*$/.test(cells[0])) continue;
    const description=cells[mode==='method'?3:2] ?? '';
    result.push({name:cells[0],type:cells[1].replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/\*/g,''),required:mode==='method'?cells[2]==='Yes':!/^\*?Optional/.test(description),description});
  }
  return result;
}
export function typeExpression(type:string):string {
  if (type.startsWith('Array of ')) return `Array<${typeExpression(type.slice(9))}>`;
  if (/ or | and |,\s*/.test(type)) return type.split(/,\s*(?:or |and )?| or | and /).map(typeExpression).join(' | ');
  return ({Integer:'number',Float:'number',String:'string',Boolean:'boolean',True:'true',InputFile:'Blob'} as Record<string,string>)[type] ?? (/^[A-Z][A-Za-z0-9]+$/.test(type)?type:'unknown');
}
export function variants(doc:string):string[] {
  return discover(doc.split('\n').filter(line=>/^\s*[-*] \[/.test(line)).join('\n'),'types').map(v=>v.name);
}
export function fieldExpression(field:{type:string;description:string}):string {
  const literal=/must be \*([a-z0-9_]+)\*/.exec(field.description);
  if(field.type==='String'&&literal)return JSON.stringify(literal[1]);
  const expression=typeExpression(field.type);
  return field.type==='String'&&/attach:\/\//.test(field.description)?`${expression} | Blob`:expression;
}
