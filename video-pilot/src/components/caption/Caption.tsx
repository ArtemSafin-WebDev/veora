import React from 'react';
import {interpolate} from 'remotion';
import './caption.css';
type Cue={from:number;duration:number;text:string};
export const Caption:React.FC<{cue:Cue;frame:number;fps:number}>=({cue,frame,fps})=>{
 const local=frame-cue.from*fps;
 const opacity=interpolate(local,[0,5],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
 return <div className="caption" style={{opacity}}><div className="caption__text">{cue.text}</div></div>;
};
