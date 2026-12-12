import MarkdownIt from 'markdown-it';
import footnote from 'markdown-it-footnote';
import { parseDocument } from 'htmlparser2';
import type { AnyNode } from 'domhandler';

export interface Entity { type: string; offset: number; length: number; language?: string; url?: string }
export interface TextPayload { text: string; entities: Entity[] }
export interface FormattedPart { html?: string; fallback: TextPayload[] }
export interface AnswerPlan { version: 1; parts: FormattedPart[] }
const md = new MarkdownIt({html:true,breaks:true}).use(footnote);
const originalText = md.inline.ruler.getRules('').find(rule=>rule.name==='text')!;
md.inline.ruler.at('text',(state,silent)=>{
  const max=state.posMax;
  const next=['||','==','$'].map(d=>state.src.indexOf(d,state.pos+1)).filter(p=>p>=0);
  if(next.length)state.posMax=Math.min(max,...next);
  try{return originalText(state,silent);}finally{state.posMax=max;}
});
for (const [delimiter,tag] of [['||','tg-spoiler'],['==','mark'],['$','tg-math']]) {
  md.inline.ruler.before('text',tag,(state,silent)=>{
    if(!state.src.startsWith(delimiter,state.pos))return false;
    const end=state.src.indexOf(delimiter,state.pos+delimiter.length);
    if(end<=state.pos+delimiter.length)return false;
    if(!silent){const token=state.push('html_inline','',0);token.content=`<${tag}>${escape(state.src.slice(state.pos+delimiter.length,end))}</${tag}>`;}
    state.pos=end+delimiter.length;return true;
  });
}
function escape(s:string):string{return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
const allowed=new Set('p b strong i em u ins s strike del code pre mark sub sup tg-spoiler tg-math math-block a h1 h2 h3 h4 h5 h6 hr ul ol li blockquote details summary table thead tbody tr th td br'.split(' '));
const styles:Record<string,string>={b:'bold',strong:'bold',i:'italic',em:'italic',u:'underline',ins:'underline',s:'strikethrough',strike:'strikethrough',del:'strikethrough','tg-spoiler':'spoiler',code:'code',pre:'pre',blockquote:'blockquote'};
function safeUrl(value:string):boolean{return /^(https?:\/\/|mailto:|tel:|#)/i.test(value)||/^tg:\/\/user\?id=\d+$/.test(value);}
function render(nodes:AnyNode[]):{html:string;text:string;entities:Entity[]} {
  let html='',text='';const entities:Entity[]=[];
  const visit=(node:AnyNode,ancestors:string[]=[])=>{
    if(node.type==='text'){html+=escape(node.data);text+=node.data;return;}
    if(!('children' in node))return;
    const tag='name' in node?node.name:'';
    if(['script','style','iframe'].includes(tag))return;
    const attrs='attribs' in node?node.attribs:{};
    if(tag==='img'){html+=escape(attrs.alt??'');text+=attrs.alt??'';return;}
    const permitted=allowed.has(tag);let attributes='';
    if(tag==='a'&&safeUrl(attrs.href??''))attributes=` href="${escape(attrs.href)}"`;
    if(tag==='code'&&/^language-[\w+-]{1,40}$/.test(attrs.class??''))attributes=` class="${attrs.class}"`;
    if(tag==='blockquote'&&'expandable' in attrs)attributes=' expandable';
    if(tag==='ol'&&/^\d+$/.test(attrs.start??''))attributes=` start="${attrs.start}"`;
    if(permitted)html+=`<${tag}${attributes}>`;
    const start=text.length;
    if(tag==='br')text+='\n';if(tag==='hr')text+='────\n';
    if(tag==='li'){
      const parent=node.parent;
      const siblings=parent&&'children' in parent?parent.children.filter(n=>'name' in n&&n.name==='li'):[];
      text+=parent&&'name' in parent&&parent.name==='ol'?`${Number(parent.attribs.start??1)+siblings.indexOf(node)}. `:'• ';
    }
    if((tag==='td'||tag==='th')&&text&&!text.endsWith('\n'))text+=' | ';
    for(const child of node.children)visit(child,[...ancestors,tag]);
    const length=text.length-start;
    let type=styles[tag];
    if(/^h[1-6]$/.test(tag)||tag==='summary')type='bold';
    if(tag==='a'&&attributes&&!attrs.href.startsWith('#'))type='text_link';
    if(type&&length&&!ancestors.includes('pre')&&!ancestors.includes('code')&&!(tag==='blockquote'&&ancestors.includes('blockquote'))){
      const entity:Entity={type,offset:start,length};
      if(type==='text_link')entity.url=attrs.href;
      if(type==='pre'){const child=node.children.find(n=>'name' in n&&n.name==='code');if(child&&'attribs' in child)entity.language=child.attribs.class?.replace(/^language-/,'');}
      entities.push(entity);
    }
    if(permitted&&!['hr','br'].includes(tag))html+=`</${tag}>`;
    if(['p','pre','blockquote','li','tr','details','summary','hr'].includes(tag)||/^h[1-6]$/.test(tag))text+='\n';
  };
  nodes.forEach(n=>visit(n));
  // Telegram disallows formatting overlap with code/pre and nesting other entities.
  const exclusive=entities.filter(e=>['code','pre','text_link','blockquote'].includes(e.type));
  const safe=entities.filter(e=>!exclusive.some(c=>c!==e&&c.type!== 'blockquote'&&e.offset<c.offset+c.length&&e.offset+e.length>c.offset));
  html=html.replace(/<li>\s*(<p>)?\[([ xX])\]\s*/g,(_,p,checked)=>`<li${checked.toLowerCase()==='x'?' checked':''}>${p??''}`);
  return {html,text,entities:safe};
}
export function splitEntities(payload:TextPayload):TextPayload[]{
  const result:TextPayload[]=[];
  for(let start=0;start<payload.text.length;){let end=Math.min(start+4096,payload.text.length);
    if(end<payload.text.length&&/[\uD800-\uDBFF]/.test(payload.text[end-1]))end--;
    if(payload.text.slice(start,end).trim())result.push({text:payload.text.slice(start,end),entities:payload.entities.flatMap(e=>{
      const a=Math.max(start,e.offset),b=Math.min(end,e.offset+e.length);return b>a?[{...e,offset:a-start,length:b-a}]:[];
    }).sort((a,b)=>a.offset-b.offset||b.length-a.length).slice(0,100)});start=end;
  }
  return result.length?result:[{text:'…',entities:[]}];
}
export function formatAnswer(source:string,rich=false):AnswerPlan{
  const nodes=parseDocument(md.render(source)).children;
  const parts:FormattedPart[]=[];
  for(const node of nodes){if(node.type==='text'&&!node.data.trim())continue;
    const stack=[{node,level:0}];let maxDepth=0,plain='';
    while(stack.length){const current=stack.pop()!;maxDepth=Math.max(maxDepth,current.level);
      if(current.node.type==='text')plain+=current.node.data;
      else if('children' in current.node&&!('name' in current.node&&['script','style','iframe'].includes(current.node.name)))
        for(let i=current.node.children.length-1;i>=0;i--)stack.push({node:current.node.children[i],level:current.level+1});
    }
    if(maxDepth>64){if(plain.trim())parts.push({fallback:splitEntities({text:plain,entities:[]})});continue;}
    const output=render([node]);if(!output.text.trim())continue;
    const tags=(output.html.match(/</g)??[]).length;
    const html=rich&&new TextEncoder().encode(output.html).length<=12000&&tags<=200&&maxDepth<=12?output.html:undefined;
    parts.push({...(html?{html}:{}),fallback:splitEntities(output)});
  }
  return {version:1,parts:parts.length?parts:[{fallback:splitEntities({text:source||'…',entities:[]})}]};
}
