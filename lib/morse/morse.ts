export const CHAR_TO_MORSE: Readonly<Record<string,string>> = {
 A:".-",B:"-...",C:"-.-.",D:"-..",E:".",F:"..-.",G:"--.",H:"....",I:"..",J:".---",K:"-.-",L:".-..",M:"--",N:"-.",O:"---",P:".--.",Q:"--.-",R:".-.",S:"...",T:"-",U:"..-",V:"...-",W:".--",X:"-..-",Y:"-.--",Z:"--..",
 "0":"-----","1":".----","2":"..---","3":"...--","4":"....-","5":".....","6":"-....","7":"--...","8":"---..","9":"----.",
 ".":".-.-.-",",":"--..--","?":"..--..","'":".----.","!":"-.-.--","/":"-..-.","(":"-.--.",")":"-.--.-","&":".-...",":":"---...",";":"-.-.-.","=":"-...-","+":".-.-.","-":"-....-","_":"..--.-",'"':".-..-.","$":"...-..-","@":".--.-.",
};
export const MORSE_TO_CHAR: Readonly<Record<string,string>> = Object.fromEntries(Object.entries(CHAR_TO_MORSE).map(([c,m])=>[m,c]));
export const PROSIGNS = [
 {name:"SOS",code:"...---...",meaning:"Distress"},
 {name:"AR",code:".-.-.",meaning:"End of message"},
 {name:"SK",code:"...-.-",meaning:"End of contact"},
 {name:"BT",code:"-...-",meaning:"Break / separator"},
 {name:"KN",code:"-.--.",meaning:"Go ahead, named station"},
 {name:"BK",code:"-...-.-",meaning:"Break in"},
 {name:"AS",code:".-...",meaning:"Wait"},
 {name:"CT",code:"-.-.-",meaning:"Start of transmission"},
] as const;

export type SeparatorId="slash"|"space"|"double-space"|"letter-slashes"|"line-per-word"|"pipe";
export const SEPARATORS:{id:SeparatorId;label:string;word:string}[]=[
 {id:"slash",label:"Slash  / ",word:" / "},
 {id:"space",label:"Space only",word:"   "},
 {id:"double-space",label:"Double space",word:"  "},
 {id:"letter-slashes",label:"Letter slashes //",word:" // "},
 {id:"line-per-word",label:"Line per word",word:"\n"},
 {id:"pipe",label:"Pipe  | ",word:" | "},
];

export interface EncodeResult{output:string;unsupported:string[]}
export function encodeMorse(input:string,separator:SeparatorId="slash"):EncodeResult{
 const sep=SEPARATORS.find(s=>s.id===separator)?.word??" / ";
 const unsupported=new Set<string>();
 const lines=input.split(/\r?\n/).map(line=>{
   const words=line.trim().split(/\s+/).filter(Boolean).map(word=>{
     const codes:string[]=[];
     for(const raw of Array.from(word.toUpperCase())){
       const code=CHAR_TO_MORSE[raw];
       if(code)codes.push(code); else unsupported.add(raw);
     }
     return codes.join(" ");
   }).filter(Boolean);
   return words.join(sep);
 });
 return {output:lines.join("\n").trim(),unsupported:[...unsupported]};
}
export interface DecodeResult{output:string;unknown:string[]}
export function decodeMorse(input:string):DecodeResult{
 const unknown=new Set<string>();
 // Normalize common dot/dash variants
 const norm=input.replace(/[·•]/g,".").replace(/[−–—]/g,"-");
 const lines=norm.split(/\r?\n/).map(line=>{
   // word separators: / // | or 3+ spaces
   const words=line.trim().split(/\s*(?:\/\/|\/|\|)\s*|\s{3,}/).filter(w=>w.trim().length>0);
   return words.map(word=>word.trim().split(/\s+/).filter(Boolean).map(tok=>{
     const ch=MORSE_TO_CHAR[tok];
     if(ch)return ch; unknown.add(tok); return "�";
   }).join("")).join(" ");
 });
 return {output:lines.join("\n").trim(),unknown:[...unknown]};
}

export interface MorseStyle{id:string;name:string;render:(morse:string)=>string}
function swap(m:string,dot:string,dash:string){return m.replace(/\./g,"\u0001").replace(/-/g,dash).replace(/\u0001/g,dot)}
export const MORSE_STYLES:MorseStyle[]=[
 {id:"classic",name:"Classic Dot Dash",render:m=>m},
 {id:"middle-dot",name:"Middle Dot",render:m=>swap(m,"·","−")},
 {id:"bullet",name:"Bullet & Bar",render:m=>swap(m,"•","▬")},
 {id:"emoji",name:"Emoji Circles",render:m=>swap(m,"⚪","⚫")},
 {id:"hearts",name:"Hearts",render:m=>swap(m,"♡","♥")},
 {id:"stars",name:"Stars",render:m=>swap(m,"✦","★")},
 {id:"binary",name:"Binary 0 1",render:m=>swap(m,"0","1")},
 {id:"bracketed",name:"Bracketed",render:m=>m.split(" ").map(t=>t==="/"?"/":`[${t}]`).join(" ")},
 {id:"bars",name:"Bars",render:m=>swap(m,"|","▮")},
 {id:"blocks",name:"Blocks",render:m=>swap(m,"▖","▬")},
 {id:"braille-ish",name:"Braille Dots",render:m=>swap(m,"⠂","⠿")},
 {id:"diamonds",name:"Diamonds",render:m=>swap(m,"◇","◆")},
 {id:"squares",name:"Squares",render:m=>swap(m,"□","■")},
 {id:"triangles",name:"Triangles",render:m=>swap(m,"△","▲")},
 {id:"music",name:"Music Notes",render:m=>swap(m,"♪","♫")},
 {id:"flowers",name:"Flowers",render:m=>swap(m,"✿","❀")},
 {id:"moons",name:"Moons",render:m=>swap(m,"☾","☽")},
 {id:"arrows",name:"Arrows",render:m=>swap(m,"→","⟶")},
 {id:"plus-minus",name:"Plus Minus",render:m=>swap(m,"+","−")},
 {id:"x-o",name:"X and O",render:m=>swap(m,"o","x")},
 {id:"timing",name:"Timing Spaced",render:m=>m.replace(/-/g,"- -").replace(/\//g,"/")},
 {id:"no-space",name:"Compact No Spaces",render:m=>m.replace(/\s+\/\s+/g,"/").replace(/\s+/g,"")},
];

export interface TimingOptions{wpm:number;farnsworth:boolean}
export function unitMs(wpm:number){return 1200/Math.max(1,wpm)}
/** events: [on, durationMs] */
export function morseTiming(morse:string,{wpm,farnsworth}:TimingOptions):{events:[boolean,number][];durationMs:number}{
 const unit=unitMs(wpm);
 const gapUnit=farnsworth?unit*2.2:unit;
 const events:[boolean,number][]=[];
 const tokens=morse.trim().split(/\s+/).filter(Boolean);
 tokens.forEach((tok,ti)=>{
   if(tok==="/"||tok==="|"||tok==="//"){events.push([false,gapUnit*7]);return}
   Array.from(tok).forEach((sym,si)=>{
     if(sym==="."||sym==="·"||sym==="•")events.push([true,unit]);
     else if(sym==="-"||sym==="−")events.push([true,unit*3]);
     else return;
     if(si<tok.length-1)events.push([false,unit]);
   });
   const next=tokens[ti+1];
   if(next&&next!=="/"&&next!=="|"&&next!=="//")events.push([false,gapUnit*3]);
 });
 const durationMs=events.reduce((a,[,d])=>a+d,0);
 return {events,durationMs};
}
export function breakdown(text:string){
 return Array.from(text.toUpperCase()).map(ch=>({char:ch,code:ch===" "?" / ":(CHAR_TO_MORSE[ch]??"—")}));
}

/** Generate 16-bit PCM WAV bytes for morse. */
export function morseWavBytes(morse:string,opts:TimingOptions&{pitch:number;waveform:OscillatorType;volume:number}):Uint8Array{
 const sampleRate=22050;
 const {events,durationMs}=morseTiming(morse,opts);
 const total=Math.max(1,Math.ceil(((durationMs+200)/1000)*sampleRate));
 const data=new Int16Array(total);
 let pos=0; const amp=Math.min(1,Math.max(0,opts.volume))*0.85;
 for(const [on,dur] of events){
   const n=Math.round((dur/1000)*sampleRate);
   for(let i=0;i<n&&pos<total;i++,pos++){
     if(!on)continue;
     const t=pos/sampleRate; const phase=2*Math.PI*opts.pitch*t;
     let v=0;
     if(opts.waveform==="square")v=Math.sign(Math.sin(phase))||1;
     else if(opts.waveform==="triangle")v=(2/Math.PI)*Math.asin(Math.sin(phase));
     else if(opts.waveform==="sawtooth")v=2*((opts.pitch*t)%1)-1;
     else v=Math.sin(phase);
     // short fade to avoid clicks
     const fade=Math.min(1,i/80,(n-i)/80);
     data[pos]=Math.round(v*amp*fade*32767);
   }
 }
 const bytes=new Uint8Array(44+data.length*2);
 const dv=new DataView(bytes.buffer);
 const wstr=(off:number,s:string)=>{for(let i=0;i<s.length;i++)bytes[off+i]=s.charCodeAt(i)};
 wstr(0,"RIFF");dv.setUint32(4,36+data.length*2,true);wstr(8,"WAVEfmt ");
 dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);
 dv.setUint32(24,sampleRate,true);dv.setUint32(28,sampleRate*2,true);
 dv.setUint16(32,2,true);dv.setUint16(34,16,true);wstr(36,"data");
 dv.setUint32(40,data.length*2,true);
 data.forEach((v,i)=>dv.setInt16(44+i*2,v,true));
 return bytes;
}
export const PRACTICE_WORDS=["SOS","HELLO","RADIO","SIGNAL","MORSE","CODE","WORLD","LIGHT","SOUND","WAVE","NIGHT","OCEAN","BRAVO","ALPHA","DELTA","ECHO","FOXTROT","HOTEL","INDIA","JULIET"] as const;
