"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CursiveImageFonts, MONOSPACE_IMAGE_FONTS } from "@/components/CursiveImageFonts";
import {
  CHAR_TO_MORSE, MORSE_STYLES, PRACTICE_WORDS, PROSIGNS, SEPARATORS,
  breakdown, decodeMorse, encodeMorse, morseTiming, morseWavBytes,
  type SeparatorId,
} from "@/lib/morse/morse";

const btn="min-h-10 cursor-pointer rounded-xl border border-border-subtle bg-white px-3 text-sm font-semibold text-text-main hover:border-brand-primary hover:text-brand-primary disabled:opacity-50";
const primary="min-h-10 cursor-pointer rounded-xl bg-brand-primary px-4 text-sm font-bold text-white disabled:opacity-50";
const card="rounded-2xl border border-[#0F0F14]/[0.08] bg-white p-4 sm:p-5";

function download(blob:Blob,name:string){
  const url=URL.createObjectURL(blob);const a=document.createElement("a");
  a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}

export function MorseTool(){
  const [tab,setTab]=useState<"converter"|"styles"|"image">("converter");
  const [direction,setDirection]=useState<"encode"|"decode">("encode");
  const [input,setInput]=useState("SOS Hello 123");
  const [separator,setSeparator]=useState<SeparatorId>("slash");
  const [wpm,setWpm]=useState(15);
  const [pitch,setPitch]=useState(600);
  const [waveform,setWaveform]=useState<OscillatorType>("sine");
  const [volume,setVolume]=useState(0.8);
  const [farnsworth,setFarnsworth]=useState(false);
  const [loop,setLoop]=useState(false);
  const [flashOn,setFlashOn]=useState(true);
  const [vibrateOn,setVibrateOn]=useState(false);
  const [playing,setPlaying]=useState(false);
  const [paused,setPaused]=useState(false);
  const [lit,setLit]=useState(false);
  const [toast,setToast]=useState("");
  const [styleSearch,setStyleSearch]=useState("");
  const [chartSearch,setChartSearch]=useState("");
  const [practiceWord,setPracticeWord]=useState<string>("HELLO");
  const [practiceAnswer,setPracticeAnswer]=useState("");
  const [practiceResult,setPracticeResult]=useState("");
  const [score,setScore]=useState({right:0,total:0});

  const ctxRef=useRef<AudioContext|null>(null);
  const nodesRef=useRef<OscillatorNode[]>([]);
  const rafRef=useRef<number>(0);
  const loopRef=useRef(loop);
  const playRef=useRef<(m:string)=>void>(()=>{});
  useEffect(()=>{loopRef.current=loop;},[loop]);

  const encoded=useMemo(()=>encodeMorse(direction==="encode"?input:decodeMorse(input).output,separator),[input,direction,separator]);
  const decoded=useMemo(()=>decodeMorse(input),[input]);
  const plainText=direction==="encode"?input:decoded.output;
  const canonicalMorse=useMemo(()=>encodeMorse(plainText,"slash").output,[plainText]);
  const output=direction==="encode"?encoded.output:decoded.output;
  const unsupported=direction==="encode"?encoded.unsupported:decoded.unknown;
  const timing=useMemo(()=>morseTiming(canonicalMorse,{wpm,farnsworth}),[canonicalMorse,wpm,farnsworth]);
  const letters=useMemo(()=>breakdown(plainText).filter(x=>x.char.trim()),[plainText]);

  const copy=useCallback(async(text:string,label="Copied ✓")=>{
    try{await navigator.clipboard.writeText(text);setToast(label);}catch{setToast("Copy failed");}
    setTimeout(()=>setToast(""),2000);
  },[]);

  const stopPlayback=useCallback(()=>{
    cancelAnimationFrame(rafRef.current);
    nodesRef.current.forEach(n=>{try{n.stop()}catch{/*noop*/}});
    nodesRef.current=[];setPlaying(false);setPaused(false);setLit(false);
    if(typeof navigator!=="undefined"&&navigator.vibrate)navigator.vibrate(0);
  },[]);
  useEffect(()=>()=>{stopPlayback();ctxRef.current?.close().catch(()=>{});},[stopPlayback]);

  const playMorse=useCallback((morse:string)=>{
    if(!morse.trim())return;
    stopPlayback();
    const AC=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;
    if(!ctxRef.current)ctxRef.current=new AC();
    const ctx=ctxRef.current; void ctx.resume();
    const {events,durationMs}=morseTiming(morse,{wpm,farnsworth});
    const gain=ctx.createGain();gain.gain.value=volume;gain.connect(ctx.destination);
    const start=ctx.currentTime+0.05;
    let t=start;const timeline:{at:number;on:boolean}[]=[];
    for(const [on,dur] of events){
      timeline.push({at:t-start,on});
      if(on){
        const osc=ctx.createOscillator();osc.type=waveform;osc.frequency.value=pitch;
        const g=ctx.createGain();const d=dur/1000;
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+0.005);
        g.gain.setValueAtTime(1,Math.max(t+0.005,t+d-0.005));g.gain.linearRampToValueAtTime(0,t+d);
        osc.connect(g);g.connect(gain);osc.start(t);osc.stop(t+d+0.02);
        nodesRef.current.push(osc);
        if(vibrateOn&&navigator.vibrate){
          const delay=(t-ctx.currentTime)*1000;
          setTimeout(()=>navigator.vibrate(Math.max(20,dur)),Math.max(0,delay));
        }
      }
      t+=dur/1000;
    }
    setPlaying(true);setPaused(false);
    const tick=()=>{
      const elapsed=ctx.currentTime-start;
      let on=false;for(const e of timeline){if(e.at<=elapsed)on=e.on;else break;}
      setLit(flashOn&&on);
      if(elapsed*1000>durationMs+150){
        if(loopRef.current){playRef.current(morse);return;}
        stopPlayback();return;
      }
      rafRef.current=requestAnimationFrame(tick);
    };
    rafRef.current=requestAnimationFrame(tick);
  },[wpm,farnsworth,volume,waveform,pitch,vibrateOn,flashOn,stopPlayback]);

  useEffect(()=>{playRef.current=playMorse;},[playMorse]);
  const togglePause=async()=>{
    const ctx=ctxRef.current;if(!ctx)return;
    if(paused){await ctx.resume();setPaused(false);}else{await ctx.suspend();setPaused(true);setLit(false);}
  };

  const downloadPng=()=>{
    const canvas=document.createElement("canvas");canvas.width=1200;canvas.height=630;
    const c=canvas.getContext("2d");if(!c)return;
    c.fillStyle="#1f1220";c.fillRect(0,0,1200,630);
    c.fillStyle="#4ADE80";c.font="700 44px monospace";c.textAlign="center";
    const words=canonicalMorse.split(" ");const lines:string[]=[];let line="";
    for(const w of words){if((line+" "+w).length>34){lines.push(line);line=w;}else line=line?line+" "+w:w;}
    if(line)lines.push(line);
    lines.slice(0,8).forEach((l,i)=>c.fillText(l,600,180+i*64));
    c.fillStyle="#ffffff";c.font="600 30px sans-serif";c.fillText(plainText.slice(0,60),600,110);
    canvas.toBlob(b=>{if(b)download(b,"lingojam-morse.png");},"image/png");
  };

  const newPractice=()=>{
    const w=PRACTICE_WORDS[Math.floor(Math.random()*PRACTICE_WORDS.length)]??"HELLO";
    setPracticeWord(w);setPracticeAnswer("");setPracticeResult("");
  };
  const checkPractice=()=>{
    const ok=practiceAnswer.trim().toUpperCase()===practiceWord;
    setScore(s=>({right:s.right+(ok?1:0),total:s.total+1}));
    setPracticeResult(ok?`Correct ✓ It was ${practiceWord}`:`Not quite — it was ${practiceWord}`);
  };

  const chartEntries=Object.entries(CHAR_TO_MORSE).filter(([ch,code])=>{
    const q=chartSearch.trim().toLowerCase();
    return !q||ch.toLowerCase().includes(q)||code.includes(q);
  });
  const filteredStyles=MORSE_STYLES.filter(s=>s.name.toLowerCase().includes(styleSearch.toLowerCase()));

  return (
    <div className="mx-auto max-w-[1000px] space-y-5 px-3 pt-5 pb-10 sm:px-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Morse tool tabs">
        {([["converter","Translator"],["styles",`Morse Styles (${MORSE_STYLES.length})`],["image","Image Fonts (PNG)"]] as const).map(([id,label])=>(
          <button key={id} type="button" role="tab" aria-selected={tab===id} data-testid={`morse-tab-${id}`}
            onClick={()=>setTab(id)}
            className={tab===id?primary:btn}>{label}</button>
        ))}
        {toast?<span role="status" aria-live="polite" data-testid="morse-toast" className="self-center text-sm font-semibold text-brand-primary">{toast}</span>:null}
      </div>

      {tab==="image"?(
        <CursiveImageFonts text={canonicalMorse||"SOS"} filePrefix="lingojam-morse" ariaLabel="Morse image fonts"
          fallbackText="... --- ..." fonts={MONOSPACE_IMAGE_FONTS} fontDir="morse" genericFamily="monospace"
          initialColor="#4ADE80" initialBackgroundId="dark"
          note="24 mono/tech image fonts showing your Morse code — download PNG or SVG for posters, stickers and profile art." />
      ):(
      <>
      <section className={card} aria-label="Morse translator">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-xl bg-bg-subtle p-1">
            <button type="button" data-testid="converter-dir-encode" onClick={()=>setDirection("encode")}
              className={direction==="encode"?primary:btn}>Text → Morse</button>
            <button type="button" data-testid="converter-dir-decode" onClick={()=>setDirection("decode")}
              className={direction==="decode"?primary:btn}>Morse → Text</button>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="flex items-center gap-2 text-xs font-semibold text-text-secondary">Separator
              <select data-testid="morse-separator" value={separator} onChange={e=>setSeparator(e.target.value as SeparatorId)}
                className="min-h-10 rounded-xl border border-border-subtle bg-white px-2 text-sm text-text-main">
                {SEPARATORS.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
            </label>
            {output?<button type="button" className={btn} data-testid="morse-swap"
              onClick={()=>{setInput(output);setDirection(d=>d==="encode"?"decode":"encode");}}>Swap</button>:null}
          </div>
        </div>

        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="converter-input" className="text-xs font-semibold tracking-[0.06em] text-text-secondary uppercase">Input</label>
          <button type="button" className={btn} data-testid="converter-clear-button" onClick={()=>setInput("")}>Clear</button>
        </div>
        <textarea id="converter-input" data-testid="converter-input" rows={3} value={input}
          onChange={e=>setInput(e.target.value)}
          placeholder={direction==="encode"?"Type text (e.g. SOS Hello 123)":"Paste Morse (e.g. ... --- ... / .... ..)"}
          className="w-full resize-y rounded-xl border border-border-subtle bg-[#FAFAF7] p-3.5 text-base text-text-main focus:bg-white focus:outline-none" />

        <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Prosigns">
          <span className="self-center text-xs font-semibold text-text-secondary">Prosigns:</span>
          {PROSIGNS.map(p=>(
            <button key={p.name} type="button" title={`${p.code} — ${p.meaning}`} data-testid={`morse-prosign-${p.name}`}
              className="min-h-9 cursor-pointer rounded-full border border-border-subtle bg-white px-2 text-xs font-bold hover:border-brand-primary"
              onClick={()=>setInput(v=>(v.trim()?v.trim()+" ":"")+(direction==="encode"?p.name:p.code))}>
              {p.name} <span className="font-mono font-normal">{p.code}</span>
            </button>
          ))}
        </div>

        {unsupported.length>0?(
          <p role="alert" data-testid="morse-unsupported" className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">
            {direction==="encode"
              ?`No Morse equivalent for: ${unsupported.join(" ")} — skipped in the output.`
              :`Unknown Morse token(s): ${unsupported.join(" ")} — shown as �.`}
          </p>
        ):null}

        <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-[0.06em] text-text-secondary uppercase">Output</span>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btn} data-testid="converter-copy-button" onClick={()=>copy(output)}>Copy Output</button>
            <button type="button" className={btn} data-testid="morse-download-wav"
              onClick={()=>download(new Blob([morseWavBytes(canonicalMorse,{wpm,farnsworth,pitch,waveform,volume}) as BlobPart],{type:"audio/wav"}),"lingojam-morse.wav")}>Download WAV</button>
            <button type="button" className={btn} data-testid="morse-download-txt"
              onClick={()=>download(new Blob([`${plainText}\n${canonicalMorse}\n`],{type:"text/plain"}),"lingojam-morse.txt")}>Download TXT</button>
            <button type="button" className={btn} data-testid="morse-download-png" onClick={downloadPng}>Download PNG</button>
          </div>
        </div>
        <pre data-testid="converter-output" className="min-h-[5rem] overflow-x-auto rounded-xl bg-[#FAFAF7] p-3.5 font-mono text-base break-words whitespace-pre-wrap text-text-main">
          {output||"Your converted output will appear here…"}
        </pre>
        <p data-testid="morse-duration" className="mt-2 text-xs text-text-secondary">
          Duration ≈ {(timing.durationMs/1000).toFixed(1)}s at {wpm} WPM{farnsworth?" (Farnsworth spacing)":""} · {letters.length} characters
        </p>
        {letters.length>0?(
          <div data-testid="morse-breakdown" className="mt-3 flex flex-wrap gap-1.5" aria-label="Letter by letter breakdown">
            {letters.slice(0,120).map((l,i)=>(
              <span key={i} className="rounded-lg bg-bg-subtle px-2 py-1 text-center">
                <span className="block text-xs font-bold">{l.char}</span>
                <span className="block font-mono text-[11px] text-text-secondary">{l.code}</span>
              </span>
            ))}
          </div>
        ):null}
      </section>

      <section className={card} aria-label="Morse audio player">
        <div className="flex flex-wrap items-center gap-4">
          <div data-testid="morse-flash" aria-hidden="true"
            className={`h-16 w-16 shrink-0 rounded-full border-4 transition-colors duration-75 ${lit?"border-amber-300 bg-amber-300 shadow-[0_0_40px_12px_rgba(252,211,77,0.8)]":"border-border-subtle bg-bg-subtle"}`} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} data-testid="morse-play" onClick={()=>playMorse(canonicalMorse)}>▶ Play</button>
            <button type="button" className={btn} data-testid="morse-pause" disabled={!playing} onClick={togglePause}>{paused?"Resume":"Pause"}</button>
            <button type="button" className={btn} data-testid="morse-stop" disabled={!playing} onClick={stopPlayback}>Stop</button>
            <span data-testid="morse-playing-state" className="self-center text-sm font-semibold text-text-secondary">
              {playing?(paused?"Paused":"Playing…"):"Ready"}
            </span>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-xs font-semibold text-text-secondary">Speed {wpm} WPM
            <input type="range" min={5} max={40} value={wpm} data-testid="morse-wpm" onChange={e=>setWpm(Number(e.target.value))} className="w-full" /></label>
          <label className="text-xs font-semibold text-text-secondary">Pitch {pitch} Hz
            <input type="range" min={300} max={1000} step={10} value={pitch} data-testid="morse-pitch" onChange={e=>setPitch(Number(e.target.value))} className="w-full" /></label>
          <label className="text-xs font-semibold text-text-secondary">Volume {Math.round(volume*100)}%
            <input type="range" min={0} max={100} value={Math.round(volume*100)} data-testid="morse-volume" onChange={e=>setVolume(Number(e.target.value)/100)} className="w-full" /></label>
          <label className="text-xs font-semibold text-text-secondary">Waveform
            <select data-testid="morse-waveform" value={waveform} onChange={e=>setWaveform(e.target.value as OscillatorType)}
              className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-white px-2 text-sm text-text-main">
              <option value="sine">Sine</option><option value="square">Square</option>
              <option value="triangle">Triangle</option><option value="sawtooth">Sawtooth</option>
            </select></label>
          <div className="flex flex-wrap items-end gap-3 pb-1">
            {([["Farnsworth",farnsworth,setFarnsworth,"morse-farnsworth"],["Loop",loop,setLoop,"morse-loop"],
               ["Flash light",flashOn,setFlashOn,"morse-flash-toggle"],["Vibrate",vibrateOn,setVibrateOn,"morse-vibrate"]] as const).map(([label,val,set,id])=>(
              <label key={id} className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold">
                <input type="checkbox" checked={val} data-testid={id} onChange={e=>set(e.target.checked)} />{label}
              </label>
            ))}
          </div>
        </div>
        <p className="mt-2 text-xs text-text-secondary">Pasted Morse plays too — switch to Morse → Text, paste dots and dashes, press Play.</p>
      </section>

      {tab==="styles"?(
        <section className={card} aria-label="Morse styles">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-heading text-lg font-bold">Morse Styles ({filteredStyles.length})</h2>
            <div className="flex gap-2">
              <input data-testid="morse-style-search" value={styleSearch} onChange={e=>setStyleSearch(e.target.value)}
                placeholder="Search styles…" className="min-h-10 min-w-[180px] rounded-xl border border-border-subtle px-3 text-sm" />
              <button type="button" className={btn} data-testid="morse-copy-all-styles"
                onClick={()=>copy(filteredStyles.map((s,i)=>`${i+1}. ${s.name}: ${s.render(canonicalMorse)}`).join("\n"),"All styles copied ✓")}>Copy All</button>
            </div>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {filteredStyles.map(s=>(
              <li key={s.id} data-testid={`morse-stylecard-${s.id}`} className="flex min-w-0 items-center justify-between gap-2 overflow-hidden rounded-xl border border-border-subtle p-3">
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-text-secondary">{s.name}</span>
                  <span className="block truncate font-mono text-sm">{s.render(canonicalMorse)||"…"}</span>
                </span>
                <button type="button" className={btn} data-testid={`morse-copy-style-${s.id}`}
                  onClick={()=>copy(s.render(canonicalMorse))}>Copy</button>
              </li>
            ))}
          </ul>
        </section>
      ):null}

      <section className={card} aria-label="Morse alphabet chart">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-lg font-bold">Morse Alphabet Chart</h2>
          <input data-testid="morse-chart-search" value={chartSearch} onChange={e=>setChartSearch(e.target.value)}
            placeholder="Search letter or code…" className="min-h-10 rounded-xl border border-border-subtle px-3 text-sm" />
        </div>
        <p className="mb-3 text-xs text-text-secondary">Tap a tile to hear it · copy button copies the code.</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-7">
          {chartEntries.map(([ch,code])=>(
            <div key={ch} data-testid={`morse-chart-${ch}`} className="rounded-xl border border-border-subtle p-2 text-center">
              <button type="button" className="w-full cursor-pointer" data-testid={`morse-hear-${ch}`}
                aria-label={`Hear Morse for ${ch}`} onClick={()=>playMorse(code)}>
                <span className="block text-base font-extrabold">{ch}</span>
                <span className="block font-mono text-xs text-text-secondary">{code}</span>
              </button>
              <button type="button" className="mt-1 cursor-pointer text-[11px] font-bold text-brand-primary"
                data-testid={`morse-copy-chart-${ch}`} onClick={()=>copy(code)}>Copy</button>
            </div>
          ))}
        </div>
        {chartEntries.length===0?<p className="text-sm text-text-secondary">No matches.</p>:null}
      </section>

      <section className={card} aria-label="Morse practice quiz">
        <h2 className="font-heading text-lg font-bold">Practice Quiz</h2>
        <p className="mt-1 text-sm text-text-secondary">Listen to the Morse, type the word you hear. Score: <span data-testid="morse-practice-score">{score.right}/{score.total}</span></p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" className={primary} data-testid="morse-practice-play"
            onClick={()=>playMorse(encodeMorse(practiceWord).output)}>▶ Play word</button>
          <button type="button" className={btn} data-testid="morse-practice-new" onClick={newPractice}>New word</button>
          <input data-testid="morse-practice-answer" value={practiceAnswer} onChange={e=>setPracticeAnswer(e.target.value)}
            placeholder="Your answer" className="min-h-10 rounded-xl border border-border-subtle px-3 text-sm uppercase" />
          <button type="button" className={btn} data-testid="morse-practice-check" onClick={checkPractice}>Check</button>
          {practiceResult?<span data-testid="morse-practice-result" className="text-sm font-semibold">{practiceResult}</span>:null}
        </div>
        <p data-testid="morse-practice-code" className="mt-2 font-mono text-sm text-text-secondary">{encodeMorse(practiceWord).output}</p>
      </section>
      </>
      )}
    </div>
  );
}
