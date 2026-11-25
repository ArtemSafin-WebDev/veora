import React from 'react';
import {Easing, interpolate} from 'remotion';
import './group-field.css';

type Props={frame:number; mode:string; dark:boolean};
const smooth=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
const positions=[[-94,-43],[-14,-106],[80,-61],[-73,54],[30,24],[94,96],[-8,112]];
export const GroupField:React.FC<Props>=({frame,mode,dark})=>{
 const ink=dark?'#f1eadc':'#233442';const accent='#cd6745';
 const connected=mode==='bridge';const gathered=mode==='belonging';const meaning=mode==='meaning';
 const progress=smooth(frame,0,90);
 const left=connected?286:gathered?335:208;const right=connected?514:gathered?465:592;
 const radius=gathered?225:connected?205:177;
 return <div className="group-field">
  <svg className="group-field__canvas" viewBox="0 0 800 640" role="img" aria-label="Условные общности и связи между ними">
   <defs><pattern id="field-grid" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill={ink} opacity=".10"/></pattern></defs>
   <rect x="0" y="0" width="800" height="640" fill="url(#field-grid)"/>
   <path d="M 20 530 H 780" stroke={ink} opacity=".15" strokeWidth="1"/>
   {!gathered && <path d="M400 50V515" stroke={ink} strokeDasharray="4 10" opacity={connected?.07:.18} strokeWidth="1"/>}
   <g transform={`translate(0 ${6*Math.sin(frame/160)})`}>
    <circle cx={left} cy="286" r={radius} fill={accent} fillOpacity=".065" stroke={accent} strokeOpacity=".65" strokeWidth="1.5"/>
    {!gathered && <circle cx={right} cy="286" r={radius} fill={ink} fillOpacity=".025" stroke={ink} strokeOpacity=".38" strokeWidth="1.5"/>}
    {gathered && <circle cx="400" cy="286" r="110" fill="none" stroke={accent} strokeOpacity=".22" strokeWidth="1"/>}
    {connected && positions.slice(0,5).map(([x,y],i)=><path key={`link-${i}`} d={`M${left+x} ${286+y} Q400 ${260+y} ${right-x*.6} ${286+y*.6}`} fill="none" stroke={accent} strokeWidth="1.3" opacity={.45*progress} strokeDasharray="650" strokeDashoffset={650*(1-progress)}/>)}
    {[0,1].map(group=>positions.map(([dx,dy],i)=>{
     const center=group===0?left:right;
     const x=center+dx*(gathered?.65:1)+3*Math.sin(frame/85+i+group);
     const y=286+dy+3*Math.cos(frame/110+i*1.4);
     const color=group===0?accent:ink;
     return <g key={`${group}-${i}`}>
      {i===4 && <circle cx={x} cy={y} r="22" fill="none" stroke={color} opacity=".24" strokeWidth="1"/>}
      <circle cx={x} cy={y} r={i===4?10:7} fill={color} opacity={group===1?.74:1}/>
     </g>;
    }))}
   </g>
   {meaning && <g opacity={.4+.25*progress} transform={`translate(${12*(1-progress)} 0)`} fill="none" stroke={accent} strokeWidth="1.5">
    <path d="M70 130V95H300M500 95H730V130M730 440V475H500M300 475H70V440"/>
   </g>}
   <text className="group-field__label" x={gathered?400:left} y="58" textAnchor="middle" fill={accent}>{gathered?'МЫ ВМЕСТЕ':'МЫ'}</text>
   {!gathered && <text className="group-field__label" x={right} y="58" textAnchor="middle" fill={ink}>ОНИ</text>}
   <text className="group-field__note" x="400" y="585" textAnchor="middle" fill={ink}>{gathered?'язык  ·  привычки  ·  память':connected?'различия оставляют место для связи':meaning?'одни люди — разные интерпретации':'две группы — один человеческий мир'}</text>
  </svg>
 </div>;
};
