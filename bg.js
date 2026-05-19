// Interactive background: floating embers + mouse-follow red bloom + scanline
(function(){
  const c = document.getElementById('bg-canvas');
  if(!c) return;
  const ctx = c.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  let W=0, H=0;
  const mouse = { x: 0.6, y: 0.3, tx: 0.6, ty: 0.3, active: false };
  const embers = [];
  const sparks = [];
  let scanY = -0.2;
  let t0 = performance.now();

  function resize(){
    W = c.width = Math.floor(window.innerWidth * DPR);
    H = c.height = Math.floor(window.innerHeight * DPR);
    c.style.width = window.innerWidth + 'px';
    c.style.height = window.innerHeight + 'px';
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('mousemove', e=>{
    mouse.tx = e.clientX / window.innerWidth;
    mouse.ty = e.clientY / window.innerHeight;
    mouse.active = true;
  });
  window.addEventListener('mouseleave', ()=>{ mouse.active = false; });

  function spawnEmber(){
    embers.push({
      x: Math.random()*W,
      y: H + Math.random()*40,
      vy: -(0.2 + Math.random()*0.7) * DPR,
      vx: (Math.random()-0.5) * 0.25 * DPR,
      r: (0.4 + Math.random()*1.6) * DPR,
      o: 0.15 + Math.random()*0.55,
      hue: 350 + Math.random()*22,
      life: 0,
      max: 400 + Math.random()*400,
      tw: Math.random()*Math.PI*2
    });
  }
  for (let i=0;i<70;i++) {
    spawnEmber();
    embers[i].y = Math.random()*H;
  }

  function spawnSpark(x, y){
    sparks.push({ x, y, r: (1+Math.random()*2)*DPR, vx:(Math.random()-.5)*1.4*DPR, vy:(Math.random()-.5)*1.4*DPR, life: 0, max: 30+Math.random()*30, o: 0.8 });
  }

  // periodic sparks near mouse
  setInterval(()=>{
    if (mouse.active && Math.random()<0.6) {
      spawnSpark(mouse.x*W + (Math.random()-.5)*80*DPR, mouse.y*H + (Math.random()-.5)*80*DPR);
    }
  }, 90);

  function frame(now){
    const dt = Math.min(40, now - t0); t0 = now;

    // ease mouse
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;

    // fade
    ctx.fillStyle = 'rgba(6,6,10,0.32)';
    ctx.fillRect(0,0,W,H);

    // big soft red bloom centered top-right of viewport
    const bgGrad = ctx.createRadialGradient(W*0.78, -H*0.1, 0, W*0.78, -H*0.1, Math.max(W,H)*0.9);
    bgGrad.addColorStop(0, 'rgba(232,17,45,0.06)');
    bgGrad.addColorStop(0.4, 'rgba(232,17,45,0.02)');
    bgGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0,0,W,H);

    // mouse bloom
    if (true) {
      const mx = mouse.x*W, my = mouse.y*H;
      const grad = ctx.createRadialGradient(mx, my, 0, mx, my, Math.max(W,H)*0.28);
      grad.addColorStop(0, 'rgba(232,17,45,0.22)');
      grad.addColorStop(0.3, 'rgba(232,17,45,0.08)');
      grad.addColorStop(1, 'rgba(232,17,45,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0,0,W,H);

      // small hot core
      const core = ctx.createRadialGradient(mx, my, 0, mx, my, 80*DPR);
      core.addColorStop(0, 'rgba(255,80,100,0.18)');
      core.addColorStop(1, 'rgba(255,80,100,0)');
      ctx.fillStyle = core;
      ctx.fillRect(0,0,W,H);
    }

    // scanline (slow)
    scanY += 0.0009;
    if (scanY > 1.2) scanY = -0.3;
    const sy = scanY * H;
    const scan = ctx.createLinearGradient(0, sy-120*DPR, 0, sy+120*DPR);
    scan.addColorStop(0, 'rgba(232,17,45,0)');
    scan.addColorStop(0.5, 'rgba(232,17,45,0.10)');
    scan.addColorStop(1, 'rgba(232,17,45,0)');
    ctx.fillStyle = scan;
    ctx.fillRect(0, sy-120*DPR, W, 240*DPR);
    // hot line
    ctx.fillStyle = 'rgba(255,46,66,0.35)';
    ctx.fillRect(0, sy-0.5*DPR, W, 1*DPR);

    // embers
    ctx.globalCompositeOperation = 'lighter';
    for (let i = embers.length-1; i >= 0; i--) {
      const p = embers[i];
      p.x += p.vx;
      p.y += p.vy;
      p.tw += 0.04;
      p.life += dt;
      const flick = 0.7 + Math.sin(p.tw)*0.3;
      const lifeRatio = 1 - p.life/p.max;
      const alpha = p.o * lifeRatio * flick;
      if (alpha <= 0 || p.y < -10) {
        embers.splice(i,1); spawnEmber();
        continue;
      }
      const r = p.r * (0.6 + flick*0.5);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r*6);
      g.addColorStop(0, `hsla(${p.hue},90%,60%,${alpha})`);
      g.addColorStop(0.4, `hsla(${p.hue},90%,50%,${alpha*0.4})`);
      g.addColorStop(1, `hsla(${p.hue},90%,40%,0)`);
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, r*6, 0, Math.PI*2); ctx.fill();
      // bright core
      ctx.fillStyle = `hsla(${p.hue},100%,80%,${alpha})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, r*0.7, 0, Math.PI*2); ctx.fill();
    }

    // sparks
    for (let i=sparks.length-1; i>=0; i--) {
      const s = sparks[i];
      s.x += s.vx; s.y += s.vy; s.life += 1;
      const a = s.o * (1 - s.life/s.max);
      if (a <= 0) { sparks.splice(i,1); continue; }
      ctx.fillStyle = `rgba(255,80,100,${a})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI*2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
