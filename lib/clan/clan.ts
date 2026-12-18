import { platformLimit } from "@/lib/platform-limits";
import { countUnicodeCharacters} from "@/lib/unicode/limits";
import { CLAN_FILTER_GROUPS} from "@/lib/clan/groups";
import { buildClanTags, GN_SYMBOLS} from "@/lib/gamingnick/gamingnick";

export { CLAN_FILTER_GROUPS, buildClanTags, GN_SYMBOLS as CLAN_SYMBOLS};

export const CLAN_STYLE_IDS: readonly string[] = CLAN_FILTER_GROUPS.filter(
(g) => g.id!== "all" && g.id!== "safe",
).flatMap((g) => [...g.styleIds]);

export type ClanGameId = "free-fire-guild" | "pubg-clan" | "discord-server" | "generic";
export interface ClanGame { id: ClanGameId; label: string; short: string; limit: number; note: string}
/** Budgets are commonly reported helpers, unverified in-game here. */
export const CLAN_GAMES: readonly ClanGame[] = [
{ id: "free-fire-guild", label: "Free Fire Guild", short: "FF Guild", limit: platformLimit("freeFireGuild"), note: "Strictest guild budget"},
{ id: "pubg-clan", label: "PUBG / BGMI Clan", short: "PUBG Clan", limit: platformLimit("pubgClan"), note: "Clan-name helper budget"},
{ id: "discord-server", label: "Discord Server", short: "Discord", limit: platformLimit("discordServer"), note: "Server-name budget"},
{ id: "generic", label: "Generic Clan", short: "Clan", limit: platformLimit("genericClan"), note: "Conservative all-game budget"},
] as const;
export function getClanGame(id: ClanGameId): ClanGame { return CLAN_GAMES.find(g=>g.id===id)?? CLAN_GAMES[0]!;}
export function countClan(text:string,limit:number){const visible=countUnicodeCharacters(text);const utf16=text.length;return{visible,utf16,fitsVisible:visible<=limit,fitsUtf16:utf16<=limit};}
export function clanFitsGames(text:string):ClanGameId[]{return CLAN_GAMES.filter(g=>countUnicodeCharacters(text)<=g.limit).map(g=>g.id);}

/** Initials-based tag suggestions: Shadow Wolves -> SW, SWLV, SHDW... */
export function tagSuggestions(clanName:string):string[]{
const words=(clanName.trim()||"Shadow Wolves").split(/[^A-Za-z0-9]+/).filter(Boolean);
const initials=words.map(w=>w[0]!.toUpperCase()).join("");
const consonants=words.map(w=>w.replace(/[aeiou]/gi,"")).join("").toUpperCase();
const first=(words[0]??"SW").toUpperCase();
const cands=[initials, initials+"X", consonants.slice(0,4), consonants.slice(0,3), first.slice(0,3), first.slice(0,4),
words.length>1? (words[0]![0]+words[words.length-1]!.slice(0,2)).toUpperCase():"", initials+"OP", initials+"07"];
return [...new Set(cands.filter(c=>c.length>=2&&c.length<=5))].slice(0,8);
}

export type ClanVibe="tactical"|"elite"|"dark"|"royal"|"funny"|"cute";
export const CLAN_VIBES:readonly{id:ClanVibe;label:string}[]=[
{id:"tactical",label:"Tactical"},{id:"elite",label:"Elite"},{id:"dark",label:"Dark"},
{id:"royal",label:"Royal"},{id:"funny",label:"Funny"},{id:"cute",label:"Cute"}] as const;
const VIBE:Record<ClanVibe,{pre:string[];post:string[];motto:string[]}>={
tactical:{pre:["Alpha","Delta","Recon","Silent","Iron","Ghost","Rapid","Viper"],post:["Squad","Unit","Force","Ops","Division","Regiment","Strike","Command"],motto:["Move silent, strike first.","No retreat, no surrender.","Precision over power.","One squad, one mission."]},
elite:{pre:["Elite","Prime","Apex","Supreme","Ultra","Grand","Omega","Titan"],post:["Legends","Empire","Dynasty","Order","Alliance","Guard","Legion","Elite"],motto:["Only the best wear this tag.","Earned, never given.","Top of the lobby, always.","Excellence is our habit."]},
dark:{pre:["Dark","Shadow","Void","Night","Grim","Raven","Blood","Cursed"],post:["Legion","Covenant","Reapers","Wolves","Crypt","Order","Fang","Dominion"],motto:["Fear the dark, we own it.","From shadows we rise.","No mercy in the moonlight.","Darkness is our banner."]},
royal:{pre:["Royal","Crown","Golden","Imperial","Noble","Majestic","Sovereign","Regal"],post:["Empire","Kingdom","Dynasty","Court","Guard","Throne","Realm","House"],motto:["Bow to no one, rule together.","Crowns are earned in battle.","Honor above all.","Long live the clan."]},
funny:{pre:["Noob","Potato","Laggy","Chicken","Banana","Sleepy","Clumsy","Derpy"],post:["Squad","Gang","Club","Army","Bandits","Potatoes","Legends","Crew"],motto:["We came, we lagged, we won.","Pro at missing shots.","Chicken dinner or bust.","Serious clan, silly members."]},
cute:{pre:["Mochi","Boba","Peachy","Honey","Pudding","Mimi","Coco","Panda"],post:["Club","Paws","Bears","Buns","Garden","Family","Crew","Squad"],motto:["Soft hearts, sharp aim.","Cute but deadly.","Hugs first, headshots second.","Sweet squad, strong bond."]},
};
function seeded(seed:number){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
export function generateClanIdeas(opts:{keyword:string;vibe:ClanVibe;seed?:number;count?:number}):string[]{
const count=opts.count??30;
const keyword=opts.keyword.trim().replace(/\s+/g," ").slice(0,24)||"Shadow";
const core=keyword.replace(/\s+/g,"");
const rand=seeded(opts.seed??[...`${core}${opts.vibe}`].reduce((a,c)=>a*31+c.charCodeAt(0),7));
const w=VIBE[opts.vibe];const pick=<T,>(a:readonly T[])=>a[Math.floor(rand()*a.length)]!;
const ideas=new Set<string>();let guard=0;
while(ideas.size<count&&guard<count*300){guard++;
const p=Math.floor(rand()*6);const pre=pick(w.pre),post=pick(w.post);
const idea=p===0?`${pre} ${keyword}`:p===1?`${keyword} ${post}`:p===2?`${pre} ${keyword} ${post}`:p===3?`${keyword}${post}`:p===4?`The ${keyword} ${post}`:`${pre}${core} ${post}`;
if(idea.length<=40&&idea.toLowerCase().includes(keyword.split(" ")[0]!.toLowerCase()))ideas.add(idea);
}
let n=1;while(ideas.size<count){ideas.add(`${keyword} ${pick(w.post)} ${n}`);n++;if(n>500)break;}
return [...ideas].slice(0,count);
}
export function generateMottos(clanName:string,vibe:ClanVibe,seed=1):string[]{
const name=clanName.trim()||"Shadow Wolves";const rand=seeded(seed*104729+name.length);
const base=[...VIBE[vibe].motto];
const extra=[`${name} — together we win.`,`One tag, one family: ${name}.`,`${name} never backs down.`,`Wear the tag, honor ${name}.`];
const all=[...base,...extra];
for(let i=all.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[all[i],all[j]]=[all[j]!,all[i]!];}
return all.slice(0,6);
}
/** Member roster formats: [TAG] Name variants, tag length counted. */
export function rosterFormats(tag:string,member:string):{id:string;label:string;text:string;visible:number}[]{
const t=(tag.trim()||"SW").slice(0,8);const m=member.trim()||"Shadow";
const rows:[string,string,string][]=[
["bracket","[TAG] Name",`[${t}] ${m}`],["lenticular","『TAG』Name",`『${t}』${m}`],
["heavy","Name",`${m}`],["emblem","亗TAG Name",`亗${t} ${m}`],
["dot","TAG·Name",`${t}·${m}`],["cross","TAG×Name",`${t}×${m}`],
["pipe","TAG | Name",`${t} | ${m}`],["suffix","Name『TAG』",`${m}『${t}』`]];
return rows.map(([id,label,text])=>({id,label,text,visible:countUnicodeCharacters(text)}));
}
export function ideasToCsv(ideas:readonly string[],tag:string,motto:string):string{
const esc=(s:string)=>`"${s.replace(/"/g,'""')}"`;
const lines=["clan_name,tag,motto,visible_chars",...ideas.map(i=>[esc(i),esc(tag),esc(motto),countUnicodeCharacters(i)].join(","))];
return lines.join("\n");
}
export function generatedClanPresets(input:string):readonly string[]{
const core=input.trim()||"Shadow Wolves";
return [`『${core}』`,`★${core}★`,`亗${core}`,`꧁${core}꧂`,`${core}彡`,``];
}
