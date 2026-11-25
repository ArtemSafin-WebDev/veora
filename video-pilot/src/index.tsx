import React from 'react';
import {Composition, registerRoot, staticFile} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {Film} from './components/film/Film';
import data from './data/film.json';

for (const [family, file] of [['Golos','golos-text-cyrillic-wght-normal.woff2'],['Golos','golos-text-latin-wght-normal.woff2'],['Literata','literata-cyrillic-wght-normal.woff2'],['Literata','literata-latin-wght-normal.woff2']]) {
  loadFont({family, url:staticFile(`fonts/${file}`), weight:'100 900'});
}
document.documentElement.style.fontSize='10px';
document.body.className='theme-beige';
const Root=()=> <>
  <Composition id="Preview20" component={Film} durationInFrames={data.previewDuration*data.fps} fps={data.fps} width={data.width} height={data.height}/>
  <Composition id="Pilot180" component={Film} durationInFrames={data.duration*data.fps} fps={data.fps} width={data.width} height={data.height}/>
</>;
registerRoot(Root);
