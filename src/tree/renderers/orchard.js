const frames = {sprout:0, watering:1, growing:2, branching:3, blooming:5, fruiting:4, drop:4};
const fruit = [[331,234],[250,264],[294,279],[354,285],[271,303]];

export class Orchard {
  mount(layer) {
    this.scene = document.createElement('div');
    this.scene.className = 'orchard';
    layer.append(this.scene);
    const pot = document.createElement('div');
    pot.className='fixed-pot';
    this.scene.append(pot);
    this.layers = Array.from({length:6}, (_, i) => {
      const frame = document.createElement('div');
      frame.className = 'plant';
      frame.style.backgroundPosition = (i%3)*50+'% '+(i<3?'0%':'100%');
      if(i<3) frame.classList.add('young');
      if(i===3) frame.classList.add('canopy');
      const crown=document.createElement('div');
      crown.className='crown';
      crown.append(frame);
      this.scene.append(crown);
      return crown;
    });
    fruit.forEach(([x,y],i)=>{
      const lemon=document.createElement('span');
      lemon.className='ripening';
      lemon.style.left=(x-200)/2+'%';
      lemon.style.top=(y-176)/2.24+'%';
      lemon.style.setProperty('--delay',i*115+'ms');
      lemon.style.backgroundPosition=((x-11)/578*100)+'% '+((y-15)/370*100)+'%';
      this.layers[5].append(lemon);
    });
  }
  setStage(id) {
    this.id = id;
    this.section=document.querySelector('[data-tree-stage="'+id+'"]');
    this.show(frames[id]);
  }
  show(index) {
    const next = index === 4 ? 5 : index;
    if (this.current !== next) {
      this.changeCrown(next);
    }
    this.scene.dataset.stage=this.id;
    this.scene.classList.toggle('ripe',index===4);
  }
  changeCrown(next) {
    cancelAnimationFrame(this.animation);
    const previous=this.current;
    this.current=next;
    const incoming=this.layers[next];
    const outgoing=this.layers[previous];
    const finish=()=>{
      this.layers.forEach(layer=>{
        layer.hidden=layer!==incoming;
        layer.style.maskImage='';
      });
    };
    if (!outgoing || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    const start=performance.now();
    const grow=next>previous;
    const paint=now=>{
      const t=Math.max(0, Math.min(1,(now-start)/820));
      if(t===1){ finish(); return; }
      const radius=100*t*t*(3-2*t);
      const edge=(grow?radius:100-radius).toFixed(2)+'%';
      const mask='radial-gradient(circle farthest-corner at 50% 72%,';
      const inside=mask+'black '+edge+', transparent '+edge+')';
      const outside=mask+'transparent '+edge+', black '+edge+')';
      incoming.style.maskImage=grow?inside:outside;
      outgoing.style.maskImage=grow?outside:inside;
      this.animation=requestAnimationFrame(paint);
    };
    finish();
    outgoing.hidden=false;
    paint(start);
  }
  setProgress() {}
  getLemonOrigins() {
    const r=this.scene.getBoundingClientRect();
    return fruit.map(([x,y])=>({x:r.left+r.width*(x-200)/200,y:r.top+r.height*(y-176)/224,size:r.width*.098}));
  }
  setLemonsHidden(hidden) {
    if(this.id==='drop') this.show(hidden?5:4);
  }
}
