export const homeBlocks=["quick-links","about-mission","journey","objectives","initiatives","impact","values","education-career","team","events","news","join","faq"] as const;
export type HomeBlock=typeof homeBlocks[number];
export function parseHomeLayout(raw:unknown):HomeBlock[]|null{if(!Array.isArray(raw)||raw.length>homeBlocks.length)return null;const seen=new Set<string>();for(const key of raw){if(typeof key!=="string"||!homeBlocks.includes(key as HomeBlock)||seen.has(key))return null;seen.add(key);}return raw as HomeBlock[];}
export function readHomeLayout(raw:unknown):HomeBlock[]{return parseHomeLayout(raw)??[...homeBlocks];}
