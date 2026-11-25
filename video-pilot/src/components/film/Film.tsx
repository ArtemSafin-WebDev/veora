import React from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import data from '../../data/film.json';
import {GroupField} from '../group-field/GroupField';
import {Caption} from '../caption/Caption';
import './film.css';
type Scene=typeof data.scenes[number];
const SceneView:React.FC<{scene:Scene}>=({scene})=>{
 const local=useCurrentFrame();
 const p=interpolate(local,[0,21],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.out(Easing.cubic)});
 // The opening starts with legible content; subsequent scenes use a soft dissolve.
 const opacity=scene.from===0?1:interpolate(local,[0,18],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 const global=local+Math.round(scene.from*data.fps);
 const cue=scene.cues.find(c=>global>=Math.round(c.from*data.fps)&&global<Math.round((c.from+c.duration)*data.fps));
 return <AbsoluteFill className={`film__scene film__scene--${scene.theme}`} style={{opacity}}>
   <div className="film__header"><span className="film__brand"><i/>ЧЕЛОВЕК И ОБЩЕСТВО</span><span>ВИДЕОЭССЕ / 01</span></div>
   <div className="film__copy" style={{transform:`translateY(${1.5*(1-p)}rem)`}}>
    <div className="film__eyebrow">{scene.id==='hook'?'ПОЧЕМУ МЫ ДЕЛИМ МИР':scene.kicker}</div>
    <h1 className={`film__title ${scene.id==='hook'?'film__title--opening':''} ${scene.id==='ending'?'film__title--ending':''}`}>{scene.title}</h1>
    {scene.id==='hook' && <p className="film__deck">Где проходит граница<br/>между «мы» и «они»?</p>}
    {scene.id==='difference' && <p className="film__deck">Граница между группами —<br/>ещё не конфликт.</p>}
    {scene.id==='meaning' && <p className="film__deck">Как возникает образ другого</p>}
   </div>
   <GroupField frame={local} mode={scene.art} dark={scene.theme==='navy'}/>
   {cue && <Caption cue={cue} frame={global} fps={data.fps}/>}
   <div className="film__footer"><span>СВОИ И ЧУЖИЕ</span><span>{String(data.scenes.indexOf(scene)+1).padStart(2,'0')} / 12</span></div>
 </AbsoluteFill>;
};
export const Film:React.FC=()=> <AbsoluteFill className="film">
 {data.scenes.map((scene,i)=>{
  const start=Math.round(scene.from*data.fps);
  const extra=i===data.scenes.length-1?0:24;
  return <Sequence key={scene.id} name={scene.title.replaceAll('\n',' ')} from={start} durationInFrames={Math.round(scene.duration*data.fps)+extra}><SceneView scene={scene}/></Sequence>;
 })}
 {data.scenes.flatMap(s=>s.cues).map(c=><Sequence key={`voice-${c.id}`} name={`Озвучка ${c.id+1}`} from={Math.round(c.from*data.fps)} durationInFrames={Math.round(c.duration*data.fps)}><Audio src={staticFile(c.audio)}/></Sequence>)}
</AbsoluteFill>;
