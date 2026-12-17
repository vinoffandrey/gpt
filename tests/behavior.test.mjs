import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContact } from '../src/core/contactValidation.js';
import { VideoRenderer } from '../src/tree/renderers/videoRenderer.js';
import { treeConfig } from '../src/tree/tree-config.js';

test('Контакт соответствует способу связи, пробелы не считаются цифрами',()=>{
  assert(validateContact('+7 (900) 123-45-67','Звонок'));
  assert(validateContact('@demo_user','Telegram'));
  assert(!validateContact('@demo_user','Звонок'));
  assert(!validateContact('1 (   ) ----','Звонок'));
  assert(!validateContact('+1234567890123456','Звонок'));
  assert(!validateContact('@ab','Telegram'));
});

class Media extends EventTarget {
  constructor(){super();this.style={};this.classes=new Set();this.classList={add:x=>this.classes.add(x),remove:x=>this.classes.delete(x)};this.readyState=0;this.ended=false;this.duration=.001;}
  set src(value){this._src=value;this.readyState=0;this.ended=false;queueMicrotask(()=>{if(this._src!==value)return;this.readyState=value.includes('missing')?0:4;this.dispatchEvent(new Event(this.readyState?'canplay':'error'));});}
  get src(){return this._src;}
  play(){this.paused=false;if(!this.loop)setTimeout(()=>{this.ended=true;this.dispatchEvent(new Event('ended'));},2);return Promise.resolve();}
  pause(){this.paused=true;}
  setAttribute(){} removeAttribute(){} load(){}
}
globalThis.Image=class extends EventTarget {set src(value){queueMicrotask(()=>this.dispatchEvent(new Event(value.includes('missing')?'error':'load')));}};
globalThis.document={createElement:()=>new Media()};
function renderer({missing=false,postersOnly=false}={}){
  const config=structuredClone(treeConfig);
  config.video.crossfadeMs=1;config.video.loadTimeoutMs=30;
  config.stages.forEach(s=>{s.idle=(missing?'missing-':'')+s.id;s.poster='missing-poster';});
  const r=new VideoRenderer(config,{postersOnly});
  r.fallback={el:{style:{}},setStage(id){this.stage=id;},setLemonsHidden(){},setProgress(){}};
  r.poster=new Media();r.layers=postersOnly?[]:[new Media(),new Media()];r.fallbackActive=true;
  return r;
}
test('Нет файлов: SVG остаётся на нужной стадии',async()=>{
  const r=renderer({missing:true});r.setStage('blooming');await r.ready;
  assert.equal(r.current,'blooming');assert.equal(r.fallback.stage,'blooming');assert(r.fallbackActive);r.destroy();
});
test('Быстрое переключение: последний запрос побеждает, старый слой не останавливает новый',async()=>{
  const r=renderer();r.setStage('sprout');r.setStage('watering');r.setStage('fruiting');await r.ready;
  assert.equal(r.layers[r.active].src,'fruiting');assert.equal(r.layers[r.active].paused,false);assert.equal(r.fallbackActive,false);r.destroy();
});
test('Шаг вперёд проигрывает transition, назад сразу включает idle',async()=>{
  const r=renderer();const played=[];const original=r.playClip.bind(r);
  r.playClip=(src,...args)=>{played.push(src);return original(src,...args);};
  r.setStage('sprout');await r.ready;r.setStage('watering');await r.ready;
  assert(played.includes('videos/sprout-to-watering.mp4'));
  played.length=0;r.setStage('sprout');await r.ready;assert.deepEqual(played,['sprout']);r.destroy();
});
test('Прыжок через стадии не запускает промежуточные клипы',async()=>{
  const r=renderer();const played=[];const original=r.playClip.bind(r);
  r.playClip=(src,...args)=>{played.push(src);return original(src,...args);};
  r.setStage('sprout');await r.ready;played.length=0;r.setStage('blooming');await r.ready;
  assert.deepEqual(played,['blooming']);r.destroy();
});
test('Мобильный режим не запрашивает видео, отсутствующий постер заменяется SVG',async()=>{
  const r=renderer({postersOnly:true});r.playClip=()=>{throw new Error('Video should not load');};
  r.setStage('fruiting');await r.ready;assert(r.fallbackActive);assert.equal(r.layers.length,0);r.destroy();
});
test('Зависшее воспроизведение ограничено таймаутом и допускает отмену',async()=>{
  const r=renderer();const c=new AbortController();const promise=r.bounded(new Promise(()=>{}),c.signal);
  c.abort();assert.equal(await promise,false);r.destroy();
});
