let koiImage;
let koiLoading;
const TAU = Math.PI * 2;

export async function prepareKoi() {
  if (koiImage?.complete && koiImage.naturalWidth) return koiImage;
  if (!koiLoading) koiLoading = new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => { koiImage = img; resolve(img); };
    img.onerror = () => { koiLoading = undefined; reject(new Error('Unable to load /media/koi.png')); };
    img.src = new URL('../media/koi.png',import.meta.url).href;
  });
  return koiLoading;
}

function intersects(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function drawKoi(ctx, opts = {}) {
  const img = koiImage;
  if (!img?.complete || !img.naturalWidth) return;
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const t = ((opts.time || 0) % 12 + 12) % 12;
  const strength = Math.max(0, Math.min(1, opts.strength ?? 1));
  if (!W || !H || strength <= 0) return;
  const nrm = opts.water || { x: 0, y: 0, w: 1, h: 1 };
  let pond = { x: nrm.x * W, y: nrm.y * H, w: nrm.w * W, h: nrm.h * H };
  if (pond.w < 12 || pond.h < 12) return;
  const excludes = (opts.protect || []).slice(0, 5).map(r => ({ x:r.x*W, y:r.y*H, w:r.w*W, h:r.h*H }));
  // Pick a contiguous route once in pond space. Never blink a fish out mid-turn.
  let routes=[pond];
  for(const r of excludes) {
    routes=routes.flatMap(p=>{
      if(!intersects(p,r))return [p];
      return [{...p,w:r.x-p.x},{...p,h:r.y-p.y},
              {...p,x:r.x+r.w,w:p.x+p.w-r.x-r.w},
              {...p,y:r.y+r.h,h:p.y+p.h-r.y-r.h}].filter(a=>a.w>12&&a.h>12);
    });
  }
  const score=r=>r.w*r.h*Math.min(r.w,r.h);
  pond=routes.sort((a,b)=>score(b)-score(a))[0];
  if(!pond)return;
  const count = Math.min(5, Math.max(2, Math.floor((pond.w * pond.h / (W * H)) * 5) + 1));
  // Keep the full turning envelope inside the pond, even in a narrow water patch.
  const fishLength = Math.min(pond.w * .40, pond.h * .74, Math.max(40, Math.min(W,H) * .29));
  const orbitX = Math.max(0, (pond.w - fishLength * 1.12) * .36);
  const orbitY = Math.max(0, (pond.h - fishLength * 1.12) * .36);
  ctx.save();
  ctx.beginPath(); ctx.rect(pond.x, pond.y, pond.w, pond.h);
  ctx.clip();
  for (let i=0; i<count; i++) {
    const a = t / 12 * TAU + i * TAU / count;
    // Integer harmonics make both position and heading exactly periodic at 12 seconds.
    const cx = pond.x + pond.w*.5 + orbitX * Math.cos(a);
    const cy = pond.y + pond.h*.5 + orbitY * Math.sin(2*a + i*.73);
    const vx = -orbitX * Math.sin(a);
    const vy = 2 * orbitY * Math.cos(2*a + i*.73);
    const angle = Math.atan2(vy, vx);
    const L = fishLength * (.87 + .09 * Math.sin(a*2 + i));
    const h = L * img.naturalHeight / img.naturalWidth;
    const amp = Math.sin(t / 12 * TAU * 2 + i*1.9);
    ctx.save(); ctx.translate(cx,cy); ctx.rotate(angle); ctx.globalAlpha = .88 * strength;
    // Soft shadow shifts gently with the tail beat.
    ctx.save(); ctx.translate(-L*.025, h*.13); ctx.scale(1,.58); ctx.filter = `blur(${Math.max(2,L*.035)}px)`;
    ctx.fillStyle='rgba(2,17,21,.28)'; ctx.beginPath(); ctx.ellipse(0,0,L*.49,h*.55,0,0,TAU); ctx.fill(); ctx.restore();
    // Short articulated slices bend the leftward tail while leaving the head stable.
    const strips=52, sw=img.naturalWidth/strips;
    for(let s=0;s<strips;s++) {
      const u=(s+.5)/strips, tail=1-u;
      const bend=amp * tail*tail * L*.105 * Math.sin(tail*2.5);
      const slope=amp * L*.105 * (2*tail*Math.sin(tail*2.5)-2.5*tail*tail*Math.cos(tail*2.5));
      const destX=-L/2 + u*L;
      ctx.save(); ctx.translate(destX,bend); ctx.rotate(-slope/L);
      ctx.drawImage(img,s*sw,0,sw+1,img.naturalHeight,-L/(2*strips),-h/2,L/strips+1,h);
      ctx.restore();
    }
    // A subtle narrow caustic glimmer rides the dorsal scale line.
    ctx.globalAlpha=.18*strength; ctx.strokeStyle='rgba(255,250,227,.9)'; ctx.lineWidth=Math.max(.7,L*.003);
    ctx.beginPath(); ctx.moveTo(-L*.25,-h*.035); ctx.quadraticCurveTo(0,-h*.21,L*.29,-h*.04); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
