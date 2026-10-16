import { BY_ID, WIDTH, HEIGHT } from './world.mjs';
import { getObjective } from './game.mjs';

const TILE = 48;
const TAU = Math.PI * 2;
const seeded = (a, b, seed = 1) => {
  let n = (a * 1664525 + b * 1013904223 + seed * 374761393) | 0;
  n = Math.imul(n ^ (n >>> 16), 2246822519);
  n = Math.imul(n ^ (n >>> 13), 3266489917);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
function circle(ctx, x, y, r, fill, alpha = 1) {
  ctx.globalAlpha = alpha;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill();
  ctx.globalAlpha = 1;
}
function line(ctx, coordinates, stroke, width = 2) {
  ctx.beginPath(); ctx.moveTo(coordinates[0], coordinates[1]);
  for (let i = 2; i < coordinates.length; i += 2) ctx.lineTo(coordinates[i], coordinates[i + 1]);
  ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke();
}

function tree(ctx, x, y, scale = 1, climate = 'prairie') {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#1e2d2b70'; ctx.beginPath(); ctx.ellipse(5, 10, 15, 7, 0, 0, TAU); ctx.fill();
  if (climate === 'desert') {
    line(ctx, [0, 4, 0, -9, -6, -18], '#6c5944', 4);
    circle(ctx, -6, -20, 7, '#aa8b59'); circle(ctx, 2, -15, 6, '#cf9b55');
  } else if (climate === 'oasis') {
    line(ctx, [0, 9, -2, -15], '#9e764e', 6);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6;
      line(ctx, [-2, -15, -2 + Math.cos(a) * 19, -15 + Math.sin(a) * 12], '#438a60', 5);
    }
  } else {
    circle(ctx, -4, -7, 12, '#1d544b');
    circle(ctx, 7, -10, 10, '#2f755d');
    circle(ctx, -2, -17, 9, '#3c8664');
    circle(ctx, -7, -17, 4, '#82a86f', .35);
  }
  ctx.restore();
}

function home(ctx, x, y, fill = '#ceaa7c') {
  ctx.save();ctx.translate(x, y);
  ctx.fillStyle = '#0b141953'; ctx.beginPath();ctx.ellipse(5, 13, 29, 8, 0, 0, TAU);ctx.fill();
  roundRect(ctx, -24, -11, 48, 28, 3, fill);
  ctx.fillStyle = '#714c43';ctx.beginPath();ctx.moveTo(-30,-11);ctx.lineTo(0,-31);ctx.lineTo(30,-11);ctx.closePath();ctx.fill();
  roundRect(ctx, -5, 1, 10, 16, 1, '#544c41');
  roundRect(ctx, 10, -3, 8, 8, 1, '#f3d99e');
  ctx.restore();
}
function rock(ctx, x, y, s = 1) {
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  ctx.fillStyle = '#21303a77';ctx.beginPath();ctx.ellipse(4,7,13,5,0,0,TAU);ctx.fill();
  ctx.fillStyle = '#aa9485';ctx.beginPath();ctx.moveTo(-12,4);ctx.lineTo(-5,-9);ctx.lineTo(7,-11);ctx.lineTo(15,0);ctx.lineTo(9,7);ctx.closePath();ctx.fill();
  ctx.fillStyle = '#ead0b4';ctx.beginPath();ctx.moveTo(-5,-9);ctx.lineTo(7,-11);ctx.lineTo(3,0);ctx.lineTo(-10,2);ctx.closePath();ctx.fill();
  ctx.restore();
}
function forge(ctx, x, y) {
  home(ctx, x, y, '#b99779');
  circle(ctx, x + 21, y - 21, 10, '#f2ad61', .4);
  circle(ctx, x + 23, y - 20, 4, '#ffd394');
}
function flagpole(ctx, x, y) {
  line(ctx, [x, y+20, x, y-25], '#e2c598', 3);
  ctx.fillStyle='#bf7854';ctx.beginPath();ctx.moveTo(x,y-25);ctx.lineTo(x+22,y-19);ctx.lineTo(x,y-12);ctx.closePath();ctx.fill();
}
function boat(ctx, x, y) {
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#1f303a';ctx.beginPath();ctx.moveTo(-38,12);ctx.lineTo(30,12);ctx.lineTo(18,25);ctx.lineTo(-24,25);ctx.closePath();ctx.fill();
  line(ctx,[0,12,0,-42],'#e8cd9b',3);
  ctx.fillStyle='#f5e2c2';ctx.beginPath();ctx.moveTo(-3,-40);ctx.lineTo(-25,3);ctx.lineTo(-3,4);ctx.closePath();ctx.fill();
  ctx.fillStyle='#e4bf86';ctx.beginPath();ctx.moveTo(4,-35);ctx.lineTo(23,-4);ctx.lineTo(4,-4);ctx.closePath();ctx.fill();
  ctx.restore();
}
function observatory(ctx, x, y) {
  ctx.save();ctx.translate(x,y);
  circle(ctx,0,0,34,'#121d377d');
  roundRect(ctx,-31,-14,62,43,7,'#556078');
  ctx.fillStyle='#c0c3c1';ctx.beginPath();ctx.arc(0,-13,30,Math.PI,2*Math.PI);ctx.fill();
  line(ctx,[0,-42,0,-5],'#e2d4b1',2);
  circle(ctx,0,-42,5,'#e9cc89');
  ctx.restore();
}
function pond(ctx, x, y, radius = 72) {
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#1b746b';ctx.beginPath();ctx.ellipse(0,0,radius,radius*.52,-.15,0,TAU);ctx.fill();
  ctx.strokeStyle='#9ad1b2';ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(0,0,radius-5,radius*.52-3,-.15,0,TAU);ctx.stroke();
  ctx.strokeStyle='#91e9e1a1';ctx.lineWidth=2;
  for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(-23+i*20,-3+i*5,16-i*3,4,0,0,TAU);ctx.stroke();}
  ctx.restore();
}

export class WorldRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.background = document.createElement('canvas');
    this.background.width = WIDTH * TILE;
    this.background.height = HEIGHT * TILE;
    this.zone = null;
    this.hovered = null;
    this.path = [];
    this.reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  terrain(zone) {
    const w = BY_ID[zone];
    if (!w) return;
    this.zone = zone;
    const ctx = this.background.getContext('2d');
    const [dark, mid, light, sand] = w.palette;
    const W = this.background.width, H = this.background.height;
    const gradient = ctx.createLinearGradient(0,0,W,H);
    gradient.addColorStop(0, mid); gradient.addColorStop(.55,dark);gradient.addColorStop(1,mid);
    ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);
    // Subtle tile pattern. The decorative textures are deterministic, not obstacles.
    for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
      const n=seeded(x,y,zone.length);
      ctx.fillStyle=n>.6?'#ffffff05':'#00000005';ctx.fillRect(x*TILE,y*TILE,TILE-1,TILE-1);
      for(let j=0;j<3;j++){
        const xx=(x+.15+seeded(x*11+j,y,5)*.7)*TILE;
        const yy=(y+.12+seeded(x,y*10+j,9)*.76)*TILE;
        circle(ctx,xx,yy,seeded(x+j,y,13)*2+1,light,.065);
      }
    }
    // Meandering trail, landscaped across each region.
    ctx.beginPath();ctx.moveTo(0,H*.78);ctx.bezierCurveTo(W*.27,H*.58,W*.46,H*.67,W*.65,H*.46);ctx.bezierCurveTo(W*.86,H*.29,W*.86,H*.64,W,H*.5);
    ctx.strokeStyle=sand+'36';ctx.lineWidth=80;ctx.stroke();
    ctx.strokeStyle=sand+'25';ctx.lineWidth=47;ctx.stroke();
    // Decorative silhouettes and landmarks vary with region.
    if(w.climate==='prairie'){
      for(let i=0;i<31;i++){
        const x=(seeded(i,3,2)*W),y=(seeded(i,7,4)*H);
        if(y>H*.5&&x>W*.27&&x<W*.82)continue;
        tree(ctx,x,y,.65+seeded(i,3,5)*.53);
      }
      home(ctx,115,182);home(ctx,730,470,'#bda889');
      for(let i=0;i<38;i++){const x=seeded(i,88,6)*W,y=seeded(i,29,7)*H;line(ctx,[x,y,x+2,y-8],i%3?'#a4b876':'#d8c278',1.4);}
    }
    if(w.climate==='coast'){
      ctx.fillStyle='#295967';ctx.fillRect(0,0,W,95);
      for(let i=0;i<30;i++){const x=seeded(i,2,8)*W,y=seeded(i,7,10)*105;line(ctx,[x,y,x+12,y],'#b3d7c6'+(i%2?'55':'88'),1.5);}
      ctx.fillStyle='#bd986d';ctx.fillRect(W*.77, H*.67, W*.23, 55);
      for(let i=0;i<6;i++)line(ctx,[W*.77+i*40,H*.67,W*.77+i*40,H*.67+55],'#6c543f',2);
      boat(ctx,200,60);home(ctx,260,385,'#cbb49c');home(ctx,640,510,'#bba383');flagpole(ctx,780,175);
    }
    if(w.climate==='city'){
      for(let y=0;y<HEIGHT;y++)for(let x=0;x<WIDTH;x++){
        if(seeded(x,y,4)>.66){roundRect(ctx,x*TILE+4,y*TILE+4,TILE-8,TILE-8,3,'#cfbaa41a');}
      }
      forge(ctx,130,160);home(ctx,735,430,'#c5a39e');home(ctx,475,74,'#d3b88a');
      for(let i=0;i<14;i++){const x=seeded(i,18,22)*W,y=seeded(i,7,23)*H;circle(ctx,x,y,4, i%2?'#f3ce8e':'#a7e5d6', .22);}
    }
    if(w.climate==='desert'){
      for(let i=0;i<22;i++){
        const x=seeded(i,1,34)*W,y=seeded(i,12,24)*H;
        ctx.strokeStyle='#ffe0ae22';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-33,y);ctx.quadraticCurveTo(x+12,y-14,x+46,y+2);ctx.stroke();
      }
      for(let i=0;i<20;i++){const x=seeded(i,25,47)*W,y=seeded(i,17,44)*H;if(x>430&&x<590&&y>370)continue;rock(ctx,x,y,.4+seeded(i,7,55)*.6);}
      roundRect(ctx,442,501,78,30,7,'#624338');ctx.fillStyle='#f8d9a5';ctx.beginPath();ctx.moveTo(440,501);ctx.lineTo(481,462);ctx.lineTo(524,501);ctx.closePath();ctx.fill();
      circle(ctx,480,520,8,'#f2aa5c');
    }
    if(w.climate==='oasis'){
      pond(ctx,570,435,98);home(ctx,165,70,'#a0b79d');
      for(let i=0;i<20;i++){const x=seeded(i,24,36)*W,y=seeded(i,36,20)*H;if(Math.abs(x-570)<125&&Math.abs(y-435)<95)continue;tree(ctx,x,y,.7+seeded(i,3,13)*.6,'oasis');}
      for(let i=0;i<12;i++){const x=seeded(i,4,5)*W,y=seeded(i,15,3)*H;circle(ctx,x,y,2,'#f9d3ab',.8);}
    }
    if(w.climate==='night'){
      observatory(ctx,350,92);home(ctx,810,435,'#827b95');
      for(let i=0;i<70;i++){const x=seeded(i,12,72)*W,y=seeded(i,32,19)*H;circle(ctx,x,y,(i%5===0?2.5:1.2),'#f7e5c5',.2+seeded(i,7,15)*.6);}
      for(let i=0;i<15;i++){rock(ctx,seeded(i,34,4)*W,seeded(i,57,11)*H,.4);}
    }
    if(w.climate==='sanctuary'){
      circle(ctx,WIDTH*TILE*.55,HEIGHT*TILE*.45,150,'#e5ca9370',.25);
      for(let i=0;i<3;i++){
        ctx.beginPath();ctx.arc(W*.55,H*.42,105-i*29,0,TAU);ctx.strokeStyle='#ecd49f'+(i===0?'78':'58');ctx.lineWidth=i===0?5:3;ctx.stroke();
      }
      for(let i=0;i<12;i++){const a=i*TAU/12;circle(ctx,W*.55+Math.cos(a)*125,H*.42+Math.sin(a)*125,5,'#dfc18a',.7);}
      for(let i=0;i<22;i++){const x=seeded(i,24,2)*W,y=seeded(i,30,8)*H;if(Math.abs(x-W*.55)<155&&Math.abs(y-H*.42)<155)continue;rock(ctx,x,y,.3+seeded(i,5,4)*.3);}
    }
    // Soft painterly edge and highlights.
    const shade=ctx.createRadialGradient(W*.5,H*.52,80,W*.5,H*.5,W*.7);
    shade.addColorStop(0,'#fff2dc08');shade.addColorStop(.6,'#00000008');shade.addColorStop(1,'#06121e72');
    ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  }

  render(state, timestamp = 0) {
    if (this.zone !== state.zone) this.terrain(state.zone);
    const ctx = this.ctx;
    ctx.clearRect(0,0,WIDTH*TILE,HEIGHT*TILE);
    ctx.drawImage(this.background,0,0);
    const time=this.reduceMotion?0:timestamp/1000;
    const target = getObjective(state).target;
    this.drawPath(ctx);
    if(this.hovered){
      ctx.strokeStyle='#f2dc9bb3';ctx.lineWidth=2;ctx.setLineDash([5,4]);
      ctx.strokeRect(this.hovered.x*TILE+4,this.hovered.y*TILE+4,TILE-8,TILE-8);
      ctx.setLineDash([]);
    }
    const scene=BY_ID[state.zone];
    for(const item of scene.objects){
      if(item.collectible && state.flags[item.id])continue;
      this.drawObject(ctx,item,time,item.id===target);
    }
    this.drawCharacter(ctx,state.x,state.y,time);
    if(scene.climate==='desert')this.drawParticles(ctx,time,'#fff3cd',19);
    else if(scene.climate==='night'||scene.climate==='sanctuary')this.drawParticles(ctx,time,'#eddcb1',17);
    else this.drawParticles(ctx,time,'#fff7d2',9);
  }

  drawParticles(ctx,time,color,count){
    for(let i=0;i<count;i++){
      const baseX=seeded(i,2,345)*WIDTH*TILE,baseY=seeded(i,34,42)*HEIGHT*TILE;
      const x=baseX+Math.sin(time*.38+i)*13,y=(baseY-time*(i%3+1)*2+HEIGHT*TILE)%(HEIGHT*TILE);
      circle(ctx,x,y,i%5===0?2.1:1.1,color,.23+.12*Math.sin(time*1.2+i));
    }
  }

  drawPath(ctx){
    if(!this.path.length)return;
    ctx.fillStyle='#eed6a5a6';
    this.path.forEach((p,index)=>{const x=p.x*TILE+TILE/2,y=p.y*TILE+TILE/2;circle(ctx,x,y,2.8,'#ffda95',Math.max(.1,1-index/this.path.length*.55));});
  }

  drawObject(ctx,o,time,objective){
    const x=o.x*TILE+TILE/2,y=o.y*TILE+TILE/2;
    const pulse=Math.sin(time*2.3+o.x)*2;
    const radius=o.gate?20:19;
    circle(ctx,x,y+7,23,'#071a2088');
    if(objective){circle(ctx,x,y,31+pulse,'#edc989',.14);ctx.strokeStyle='#ffdf8eaa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,28+pulse,0,TAU);ctx.stroke();}
    if(o.collectible){circle(ctx,x,y,24+pulse,'#f6db9b',.22);circle(ctx,x,y,13,'#f8e5c2',.82);}
    else if(o.gate){
      ctx.fillStyle='#bd9d70';ctx.beginPath();ctx.arc(x,y,27,Math.PI,2*Math.PI);ctx.lineTo(x+27,y+21);ctx.lineTo(x+17,y+21);ctx.lineTo(x+17,y);ctx.arc(x,y,17,0,Math.PI,true);ctx.lineTo(x-17,y+21);ctx.lineTo(x-27,y+21);ctx.closePath();ctx.fill();
      circle(ctx,x,y,18,'#243842');
    } else {
      circle(ctx,x,y,radius,'#203d44');
      ctx.strokeStyle=objective?'#f2d691':'#c5bd997a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,radius,0,TAU);ctx.stroke();
    }
    ctx.font='25px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=o.collectible?'#75502c':'#f3dbad';ctx.fillText(o.icon,x,y-1);
    const label=o.name;
    ctx.font='600 11px system-ui, sans-serif';
    const width=Math.min(192,ctx.measureText(label).width+19);
    roundRect(ctx,x-width/2,y+25,width,20,6,'#091e2edb');
    ctx.fillStyle='#f1e4c7';ctx.fillText(label,x,y+35);
  }

  drawCharacter(ctx,gx,gy,time){
    const x=gx*TILE+TILE/2,y=gy*TILE+TILE/2+(this.reduceMotion?0:Math.sin(time*4)*1.9);
    circle(ctx,x,y+16,18,'#061923',.62);
    circle(ctx,x,y+3,22,'#f0cb82',.17);
    ctx.fillStyle='#ac754a';ctx.beginPath();ctx.ellipse(x,y+13,13,8,0,0,TAU);ctx.fill();
    // Cloth travelling mantle, boots, and straw-coloured brim.
    ctx.fillStyle='#233448';ctx.beginPath();ctx.moveTo(x-10,y-1);ctx.lineTo(x+10,y-1);ctx.lineTo(x+13,y+12);ctx.lineTo(x-14,y+12);ctx.closePath();ctx.fill();
    ctx.fillStyle='#bfa177';ctx.fillRect(x-5,y-8,10,11);
    circle(ctx,x,y-12,8,'#d6a57d');
    ctx.fillStyle='#e9c78c';ctx.beginPath();ctx.ellipse(x,y-18,15,5,0,0,TAU);ctx.fill();
    roundRect(ctx,x-9,y-27,18,10,4,'#b7864b');
    ctx.fillStyle='#fff0c6';ctx.fillRect(x-2,y-15,4,2);
    ctx.strokeStyle='#ffdf9680';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y+1,22,0,TAU);ctx.stroke();
    ctx.font='bold 10px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';ctx.fillStyle='#fff6df';ctx.fillText('SANTIAGO',x,y-31);
  }

  pointerTile(event){
    const rect=this.canvas.getBoundingClientRect();
    return {x:Math.floor((event.clientX-rect.left)/rect.width*WIDTH),y:Math.floor((event.clientY-rect.top)/rect.height*HEIGHT)};
  }
}
