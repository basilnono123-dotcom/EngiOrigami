/**
 * EduFest 2026 — Origami Flapping Bird (12 Steps)
 * Responsive, magical, Quicksand font
 * Drop into any React + Tailwind project
 */
import { useState, useEffect, useRef, useCallback } from "react";

// ── PAPER TYPES ──────────────────────────────────────────
const PAPERS = [
  { id:"white",   name:"White Paper",      nameTH:"กระดาษขาว",    desc:"Pure & Classic",   light:"#ffffff", mid:"#e0e0e0", dark:"#bdbdbd", stroke:"#9e9e9e", emoji:"📄" },
  { id:"japanese",name:"Japanese Pattern", nameTH:"ลายญี่ปุ่น",   desc:"Sakura",           light:"#fce4ec", mid:"#f48fb1", dark:"#e91e8c", stroke:"#e91e8c", emoji:"🌸" },
  { id:"thai",    name:"Thai Pattern",     nameTH:"ลายไทย",       desc:"Royal Heritage",   light:"#fff8e1", mid:"#ffe082", dark:"#f9a825", stroke:"#f9a825", emoji:"✨" },
  { id:"leaf",    name:"Leaf & Nature",    nameTH:"ลายใบไม้",     desc:"Organic Serenity", light:"#e8f5e9", mid:"#81c784", dark:"#2e7d32", stroke:"#43a047", emoji:"🍃" },
  { id:"coffee",  name:"Coffee Vintage",   nameTH:"กระดาษวินเทจ", desc:"Nostalgic",        light:"#efebe9", mid:"#bcaaa4", dark:"#6d4c41", stroke:"#795548", emoji:"☕" },
  { id:"pink",    name:"Pastel Pink",      nameTH:"ชมพูพาสเทล",  desc:"Dreamy Romance",   light:"#fce4ec", mid:"#f48fb1", dark:"#e91e63", stroke:"#f06292", emoji:"🌷" },
  { id:"sky",     name:"Sky Blue",         nameTH:"ฟ้าสวรรค์",    desc:"Infinite Horizon", light:"#e3f2fd", mid:"#90caf9", dark:"#1565c0", stroke:"#1976d2", emoji:"☁️" },
  { id:"galaxy",  name:"Galaxy Dream",     nameTH:"กาแล็กซีฝัน",  desc:"Cosmic Wonder",    light:"#ce93d8", mid:"#7b1fa2", dark:"#ffffff", stroke:"#ce93d8", emoji:"🌌", isDark:true },
  { id:"edufest", name:"EduFest Special",  nameTH:"พิเศษ EduFest",desc:"Dream & Hope",     light:"#f3e5f5", mid:"#ce93d8", dark:"#7b1fa2", stroke:"#7b1fa2", emoji:"🦋", special:true },
];

// ── 12 FOLDING STEPS (matching image) ────────────────────
const FOLD_STEPS = [
  { label:"Choosing your dream paper…", th:"กำลังเลือกกระดาษในฝัน…",    emoji:"📄", craneStep:0 }, // 1 flat square
  { label:"Mark the fold lines…",       th:"ขีดเส้นพับ…",                emoji:"📐", craneStep:0 }, // 2 lines on square
  { label:"Fold corner to corner…",     th:"พับมุมทแยง…",                emoji:"🔄", craneStep:1 }, // 3 collapsed
  { label:"Collapse into a square…",    th:"พับเป็นสี่เหลี่ยม…",          emoji:"🟥", craneStep:2 }, // 4 smaller square
  { label:"Shaping the base…",          th:"ปรับฐานรูปทรง…",              emoji:"💎", craneStep:2 }, // 5 base
  { label:"Pulling up the points…",     th:"ดึงปลายขึ้น…",                emoji:"⬆️", craneStep:3 }, // 6 points up
  { label:"Opening the diamond…",       th:"กางเพชร…",                   emoji:"✨", craneStep:3 }, // 7 diamond open
  { label:"Lifting the wings…",         th:"ยกปีกขึ้น…",                  emoji:"🕊️", craneStep:4 }, // 8 wings spread
  { label:"Tilting the bird…",          th:"เอียงตัว…",                  emoji:"↩️", craneStep:4 }, // 9 tilt
  { label:"Forming the neck & tail…",   th:"พับคอและหาง…",               emoji:"🦢", craneStep:5 }, // 10 neck+tail
  { label:"Shaping the bird…",          th:"ปรับรูปนก…",                  emoji:"💫", craneStep:5 }, // 11 refine
  { label:"Pull the tail to flap!",     th:"ดึงหางให้นกบินได้!",          emoji:"🎉", craneStep:6 }, // 12 complete!
];

// ── CANVAS DRAW ENGINE ────────────────────────────────────
function darken(hex, amt) {
  try {
    let r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    return `rgb(${Math.max(0,Math.floor(r*(1-amt)))},${Math.max(0,Math.floor(g*(1-amt)))},${Math.max(0,Math.floor(b*(1-amt)))})`;
  } catch { return hex; }
}

export function drawCrane(canvas, paper, craneStep, size = 260) {
  canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, size, size);
  const cx = size/2, cy = size/2, S = size/300;

  if (paper.isDark) {
    const gbg = ctx.createRadialGradient(cx,cy,0,cx,cy,size*0.72);
    gbg.addColorStop(0,"#2d1b69"); gbg.addColorStop(1,"#0a0015");
    ctx.fillStyle = gbg; ctx.fillRect(0,0,size,size);
    ctx.fillStyle = "white";
    for (let i = 0; i < 35; i++) {
      ctx.globalAlpha = 0.3+Math.random()*0.5;
      ctx.beginPath(); ctx.arc((Math.sin(i*137.5)*0.5+0.5)*size,(Math.cos(i*97.3)*0.5+0.5)*size,i%5===0?1.4:0.6,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const poly = (pts, a=1, shade=0) => {
    const g = ctx.createLinearGradient(pts[0][0],pts[0][1],pts[pts.length-1][0],pts[pts.length-1][1]);
    g.addColorStop(0, paper.light); g.addColorStop(1, shade<0 ? darken(paper.mid,0.28) : paper.mid);
    ctx.save(); ctx.globalAlpha=a;
    ctx.beginPath(); ctx.moveTo(pts[0][0],pts[0][1]);
    for (let i=1;i<pts.length;i++) ctx.lineTo(pts[i][0],pts[i][1]);
    ctx.closePath(); ctx.fillStyle=g; ctx.fill();
    ctx.strokeStyle = paper.isDark?"rgba(255,255,255,0.22)":paper.stroke+"44"; ctx.lineWidth=0.7; ctx.stroke();
    ctx.restore();
  };
  const dashes = (pts, a=0.2) => {
    ctx.save(); ctx.globalAlpha=a; ctx.strokeStyle=paper.isDark?"rgba(255,255,255,0.6)":paper.stroke;
    ctx.setLineDash([3,5]); ctx.lineWidth=0.7;
    ctx.beginPath(); for(let i=0;i<pts.length;i+=2){ctx.moveTo(pts[i][0],pts[i][1]);ctx.lineTo(pts[i+1][0],pts[i+1][1]);}
    ctx.stroke(); ctx.restore();
  };

  ctx.save(); ctx.filter="blur(8px)"; ctx.globalAlpha=0.1; ctx.fillStyle="#7b1fa2";
  ctx.beginPath(); ctx.ellipse(cx,cy+100*S,70*S,13*S,0,0,Math.PI*2); ctx.fill(); ctx.restore();

  if (craneStep===0) poly([[cx-70*S,cy-60*S],[cx+70*S,cy-60*S],[cx+70*S,cy+60*S],[cx-70*S,cy+60*S]]);
  if (craneStep===1) { poly([[cx-70*S,cy-60*S],[cx+70*S,cy-60*S],[cx+70*S,cy+60*S],[cx-70*S,cy+60*S]]); dashes([[cx-70*S,cy-60*S],[cx+70*S,cy+60*S],[cx+70*S,cy-60*S],[cx-70*S,cy+60*S],[cx-70*S,cy],[cx+70*S,cy],[cx,cy-60*S],[cx,cy+60*S]],0.3); }
  if (craneStep===2) { poly([[cx,cy-80*S],[cx-60*S,cy],[cx,cy+60*S],[cx+60*S,cy]]); dashes([[cx,cy-80*S],[cx,cy+60*S],[cx-60*S,cy],[cx+60*S,cy]],0.25); }
  if (craneStep===3) { poly([[cx,cy-90*S],[cx-52*S,cy+10*S],[cx,cy+70*S],[cx+52*S,cy+10*S]]); poly([[cx-52*S,cy+10*S],[cx-100*S,cy-55*S],[cx-62*S,cy+10*S],[cx-52*S,cy+10*S]],0.88,-0.08); poly([[cx+52*S,cy+10*S],[cx+100*S,cy-55*S],[cx+62*S,cy+10*S],[cx+52*S,cy+10*S]],0.88,-0.12); dashes([[cx,cy-90*S],[cx,cy+70*S],[cx-52*S,cy+10*S],[cx+52*S,cy+10*S]],0.2); }
  if (craneStep===4) { poly([[cx,cy-80*S],[cx-55*S,cy+18*S],[cx,cy+75*S],[cx+55*S,cy+18*S]]); poly([[cx-55*S,cy+18*S],[cx-145*S,cy-30*S],[cx-110*S,cy+55*S],[cx-55*S,cy+55*S]],0.93,-0.12); poly([[cx+55*S,cy+18*S],[cx+145*S,cy-30*S],[cx+110*S,cy+55*S],[cx+55*S,cy+55*S]],0.93,-0.15); dashes([[cx,cy-80*S],[cx,cy+75*S],[cx-55*S,cy+18*S],[cx+55*S,cy+18*S]],0.18); }
  if (craneStep===5) { poly([[cx,cy-78*S],[cx-55*S,cy+15*S],[cx,cy+72*S],[cx+55*S,cy+15*S]]); poly([[cx-55*S,cy+15*S],[cx-140*S,cy-28*S],[cx-108*S,cy+52*S],[cx-55*S,cy+52*S]],0.92,-0.12); poly([[cx+55*S,cy+15*S],[cx+140*S,cy-28*S],[cx+108*S,cy+52*S],[cx+55*S,cy+52*S]],0.92,-0.15); poly([[cx,cy-78*S],[cx-16*S,cy-122*S],[cx-4*S,cy-136*S],[cx+7*S,cy-78*S]],0.9); poly([[cx,cy+72*S],[cx+20*S,cy+108*S],[cx,cy+103*S],[cx-20*S,cy+108*S]],0.88,-0.05); dashes([[cx,cy-78*S],[cx,cy+72*S],[cx-55*S,cy+15*S],[cx+55*S,cy+15*S]],0.15); }
  if (craneStep===6) {
    poly([[cx,cy-75*S],[cx-55*S,cy+15*S],[cx,cy+70*S],[cx+55*S,cy+15*S]]);
    poly([[cx-55*S,cy+15*S],[cx-148*S,cy-38*S],[cx-112*S,cy+50*S],[cx-55*S,cy+50*S]],0.93,-0.1);
    poly([[cx+55*S,cy+15*S],[cx+148*S,cy-38*S],[cx+112*S,cy+50*S],[cx+55*S,cy+50*S]],0.93,-0.14);
    poly([[cx,cy-75*S],[cx-15*S,cy-118*S],[cx-3*S,cy-132*S],[cx+7*S,cy-75*S]],0.9);
    poly([[cx-15*S,cy-118*S],[cx-34*S,cy-138*S],[cx-19*S,cy-148*S],[cx-3*S,cy-132*S]],0.92);
    ctx.save(); ctx.beginPath(); ctx.moveTo(cx-34*S,cy-138*S); ctx.lineTo(cx-50*S,cy-133*S); ctx.lineTo(cx-34*S,cy-131*S); ctx.closePath(); ctx.fillStyle=paper.mid; ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(cx-22*S,cy-141*S,2.4*S,0,Math.PI*2); ctx.fillStyle=paper.isDark?"rgba(255,255,255,0.9)":"#222"; ctx.fill(); ctx.restore();
    poly([[cx,cy+70*S],[cx+22*S,cy+110*S],[cx,cy+104*S],[cx-22*S,cy+110*S]],0.9,-0.05);
    if(paper.id==="edufest"){ctx.save();ctx.globalAlpha=0.1;ctx.strokeStyle="#7b1fa2";ctx.lineWidth=0.5;for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(cx,cy,(36+i*20)*S,0,Math.PI*2);ctx.stroke();}ctx.restore();}
    if(paper.isDark){[[cx-72*S,cy-32*S],[cx+82*S,cy-6*S],[cx-26*S,cy+36*S],[cx+46*S,cy+48*S]].forEach(([sx,sy])=>{ctx.save();ctx.globalAlpha=0.7;ctx.strokeStyle="#fff";ctx.lineWidth=1;const r=3.8*S;ctx.beginPath();ctx.moveTo(sx-r,sy);ctx.lineTo(sx+r,sy);ctx.moveTo(sx,sy-r);ctx.lineTo(sx,sy+r);ctx.stroke();ctx.restore();});}
    dashes([[cx,cy-75*S],[cx,cy+70*S],[cx-55*S,cy+15*S],[cx+55*S,cy+15*S]],0.12);
  }
}

// ── RESPONSIVE CRANE COMPONENT ────────────────────────────
function CraneCanvas({ paper, craneStep }) {
  const ref = useRef(null);
  const wrapRef = useRef(null);
  const [size, setSize] = useState(220);

  useEffect(() => {
    const obs = new ResizeObserver(entries => {
      for (const e of entries) {
        const w = e.contentRect.width;
        setSize(Math.min(Math.max(Math.floor(w * 0.9), 140), 280));
      }
    });
    if (wrapRef.current) obs.observe(wrapRef.current);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (ref.current && paper) drawCrane(ref.current, paper, craneStep, size);
  }, [paper, craneStep, size]);

  return (
    <div ref={wrapRef} style={{ width:"100%" }}>
      <canvas ref={ref} style={{ display:"block", margin:"0 auto", borderRadius:12 }} />
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("desktop");
  const [paper, setPaper] = useState(null);
  const [foldStep, setFoldStep] = useState(0);
  const [view, setView] = useState("crane");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 860 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent));
    check(); window.addEventListener("resize", check); return () => window.removeEventListener("resize", check);
  }, []);

  // ... (screen routing — plug in the screen components from the full widget above)
  return <div>/* See inline widget for full implementation */</div>;
}
