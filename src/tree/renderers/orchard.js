const frames = {sprout:0, watering:1, growing:2, branching:3, blooming:5, fruiting:4, drop:4};
const fruit = [[331,234],[250,264],[294,279],[354,285],[271,303]];

export class Orchard {
  mount(layer) {
    this.scene = document.createElement('div');
    this.scene.className = 'orchard';
    layer.append(this.scene);
    this.layers = Array.from({length:6}, (_, i) => {
      const frame = document.createElement('div');
      frame.className = 'plant';
      frame.style.backgroundPosition = (i%3)*50+'% '+(i<3?'0%':'100%');
      if(i<3) frame.classList.add('young');
      if(i===3) frame.classList.add('canopy');
      this.scene.append(frame);
      return frame;
    });
    fruit.forEach(([x,y],i)=>{
      const lemon=document.createElement('span');
      lemon.className='ripening';
      lemon.style.left=(x-200)/2+'%';
      lemon.style.top=(y-176)/2.24+'%';
      lemon.style.setProperty('--delay',i*115+'ms');
      lemon.style.backgroundPosition=((x-11)/578*100)+'% '+((y-15)/370*100)+'%';
      this.scene.append(lemon);
    });
  }
  setStage(id) {
    this.id = id;
    this.section=document.querySelector('[data-tree-stage="'+id+'"]');
    this.show(frames[id]);
  }
  show(index) {
    this.layers.forEach((frame,i)=>frame.classList.toggle('visible',i===(index===4?5:index)));
    this.scene.dataset.stage=this.id;
    this.scene.classList.toggle('ripe',index===4);
  }
  setProgress(p) {
    if(this.section && matchMedia('(max-width:1023px)').matches) {
      const bottom=this.section.getBoundingClientRect().bottom;
      const clearance=Math.min(bottom-innerHeight*.84,innerHeight*1.08-bottom);
      this.scene.style.opacity=String(Math.max(0,Math.min(1,clearance/(innerHeight*.075))));
    } else this.scene.style.opacity='';
    this.scene.style.setProperty('--travel',p.toFixed(3));
  }
  getLemonOrigins() {
    const r=this.scene.getBoundingClientRect();
    return fruit.map(([x,y])=>({x:r.left+r.width*(x-200)/200,y:r.top+r.height*(y-176)/224,size:r.width*.098}));
  }
  setLemonsHidden(hidden) {
    if(this.id==='drop') this.show(hidden?5:4);
  }
}
