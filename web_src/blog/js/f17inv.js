/* F17 inverse explorer. Local p5, no network dependencies. */
(() => {
  'use strict';
  const modulus = 17;
  const inverseOf = a => {
    for (let b = 1; b < modulus; b++) if ((a * b) % modulus === 1) return b;
    return null;
  };
  const sequenceFor = a => {
    const inverse = inverseOf(a);
    return inverse === null ? [0] : Array.from({length: inverse + 1}, (_, i) => (i * a) % modulus);
  };
  const input = document.getElementById('residue');
  const start = document.getElementById('start');
  const stop = document.getElementById('stop');
  const status = document.getElementById('status');
  for (let a = 0; a < modulus; a++) input.add(new Option(String(a), String(a)));
  let selected = 0;
  let timer = null;
  let changedAt = performance.now();
  const jumpMs = 180;
  function updateText() {
    const inverse = inverseOf(selected);
    input.value = String(selected);
    status.textContent = `${timer === null ? 'Paused' : 'Running'} at ${selected}`;
    document.getElementById('equation').textContent = inverse === null
      ? '0 has no multiplicative inverse'
      : `${selected} × ${inverse} ≡ 1 (mod 17)`;
    document.getElementById('explanation').textContent = inverse === null
      ? '0 × b = 0 for every b. No number of zero-sized jumps can reach 1.'
      : `${selected} × ${inverse} = ${selected * inverse} = ${Math.floor(selected * inverse / modulus)} × 17 + 1. The green badge is a⁻¹; the path lands on residue 1.`;
  }
  function choose(a) { selected = a; changedAt = performance.now(); updateText(); }
  function pause() { clearInterval(timer); timer = null; start.disabled = false; stop.disabled = true; updateText(); }
  start.addEventListener('click', () => {
    if (timer !== null) return;
    changedAt = performance.now();
    // Long enough to see all 16 jumps of the longest path before advancing.
    timer = setInterval(() => choose((selected + 1) % modulus), 4000);
    start.disabled = true; stop.disabled = false; updateText();
  });
  stop.addEventListener('click', pause);
  input.addEventListener('change', () => { const value = Number(input.value); pause(); choose(value); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  const colors = {text:'#edf2f5', muted:'#a3b2bf', line:'#40515f', orange:'#f6a33d', green:'#65dc9a', panel:'#191f25'};
  function clock(container, right) {
    return new p5(p => {
      let size = 0;
      const geometry = () => ({cx:size/2, cy:size/2, r:size*.35});
      const position = value => {
        const {cx,cy,r} = geometry(); const angle = -Math.PI/2 + value * 2*Math.PI/modulus;
        return {x:cx + Math.cos(angle)*r, y:cy + Math.sin(angle)*r, angle};
      };
      const resize = () => { size = Math.max(220, Math.min(660, document.getElementById(container).clientWidth)); p.resizeCanvas(size,size); };
      function arrow(a,b) {
        const from=position(a),to=position(b); const dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy);
        if (!len) return;
        const ux=dx/len,uy=dy/len; const x=to.x-ux*12,y=to.y-uy*12;
        p.line(from.x+ux*12,from.y+uy*12,x,y);
        p.line(x,y,x-ux*8-uy*4,y-uy*8+ux*4);
        p.line(x,y,x-ux*8+uy*4,y-uy*8-ux*4);
      }
      p.setup = () => {
        const canvas=p.createCanvas(300,300); canvas.parent(container);
        canvas.elt.setAttribute('role','img');
        resize(); p.frameRate(30);
      };
      p.windowResized=resize;
      p.draw = () => {
        p.background(colors.panel); const {cx,cy,r}=geometry();
        const inv=inverseOf(selected); const path=sequenceFor(selected);
        const jumps=Math.min(path.length-1,Math.floor((performance.now()-changedAt)/jumpMs));
        p.noFill();p.stroke(colors.line);p.strokeWeight(1);p.circle(cx,cy,r*2);
        if (right && inv !== null) {
          p.stroke(colors.green);p.strokeWeight(1.7);
          for(let i=0;i<jumps;i++) arrow(path[i],path[i+1]);
        }
        if(!right) {const pos=position(selected);p.stroke(colors.orange);p.strokeWeight(2);p.line(cx,cy,pos.x,pos.y);}
        p.textAlign(p.CENTER,p.CENTER);p.textSize(Math.max(12,size*.032));
        for(let a=0;a<modulus;a++) {
          const pos=position(a); const active=right ? a===1 && inv!==null : a===selected;
          p.stroke(active ? (right?colors.green:colors.orange):colors.line);p.strokeWeight(active?2:1);
          p.fill(active?(right?colors.green:colors.orange):colors.panel);p.circle(pos.x,pos.y,active?13:8);
          p.noStroke();p.fill(active?(right?colors.green:colors.orange):colors.text);
          p.text(String(a),cx+Math.cos(pos.angle)*(r+size*.065),cy+Math.sin(pos.angle)*(r+size*.065));
        }
        // Opaque central badge keeps the inverse readable above crossing chords.
        p.noStroke();p.fill(colors.panel);p.rectMode(p.CENTER);p.rect(cx,cy,size*.28,size*.21,12);
        p.fill(right?colors.green:colors.orange);p.textSize(size*.075);
        p.text(right?(inv===null?'—':String(inv)):String(selected),cx,cy-8);
        p.fill(colors.muted);p.textSize(Math.max(11,size*.026));p.text(right?'inverse a⁻¹':'selected a',cx,cy+size*.055);
        if(right) {p.fill(colors.muted);p.textSize(Math.max(11,size*.026));p.text(inv===null?'No path to 1':`${jumps} / ${inv} jumps · +${selected} mod 17`,cx,size*.96);}
        p.canvas.setAttribute('aria-label',right?(inv===null?'Zero has no inverse':`Inverse of ${selected} is ${inv}; ${inv} additions reach residue one`):`F17 clock, selected residue ${selected}`);
      };
      p.mousePressed = () => {
        if(right || p.mouseX<0 || p.mouseY<0 || p.mouseX>size || p.mouseY>size) return;
        for(let a=0;a<modulus;a++) {const pos=position(a);if(Math.hypot(p.mouseX-pos.x,p.mouseY-pos.y)<size*.06){pause();choose(a);return;}}
      };
    });
  }
  updateText(); clock('input-clock',false); clock('inverse-clock',true);
})();
