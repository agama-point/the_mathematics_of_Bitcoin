(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const text = (id, value) => { el(id).textContent = value; };
  const click = (id, fn) => { el(id).onclick = fn; };
  const {G, n} = window.ECC_PARAMS;
  const point = p => p ? '(' + p.join(', ') + ')' : '𝒪';
  const hex = h => hex24(h).toUpperCase();
  const byte = x => x.toString(16).padStart(2,'0').toUpperCase();
  const bytes = s => new TextEncoder().encode(s);
  const hash = s => ASH24(bytes(s));
  const gold = '#ffb14f', blue = '#66d5ff', green = '#68e0a4';
  const marker = (point,color,size) => ({point,color,size});
  const keys = OBTTorus(el('key-view'),el('rotate-key'));
  const signing = OBTTorus(el('sign-view'),el('rotate-sign'));
  const checking = OBTTorus(el('verify-view'),el('rotate-verify'));
  const sequence = AgamaMath.multiples(G,{p:251,a:0,b:7});
  let d = 111, baseline = el('message').value, signed, received, replay;
  const formats = {dec:10, hex:16, bin:2};

  function flatGrid() {
    const ctx = el('flat').getContext('2d');
    ctx.clearRect(0,0,560,560);
    const xy = ([x,y]) => [30+2*x,530-2*y];
    ctx.strokeStyle = '#304457';
    ctx.fillStyle = '#a4bacc';
    ctx.font = '15px monospace';
    for (let i=0;i<=250;i+=50) {
      ctx.beginPath();
      ctx.moveTo(30+i*2,30); ctx.lineTo(30+i*2,530);
      ctx.moveTo(30,530-i*2); ctx.lineTo(530,530-i*2);
      ctx.stroke();
      ctx.fillText(i,26+2*i,551); ctx.fillText(i,0,535-2*i);
    }
    if (el('lines').checked) {
      ctx.beginPath();
      for (let i=1;i<=d;i++) ctx.lineTo(...xy(sequence[i]));
      ctx.strokeStyle = 'rgba(255,170,70,.34)';
      ctx.stroke();
    }
    for (let i=1;i<n;i++) {
      ctx.beginPath();
      ctx.arc(...xy(sequence[i]),i===d?7:3,0,2*Math.PI);
      ctx.fillStyle = i===d ? '#fff' : i<d ? gold : '#566577';
      ctx.fill();
    }
  }
  function showKey(value, editing) {
    d = value;
    el('key').value = d;
    text('key-error','');
    for (const [id,radix] of Object.entries(formats)) {
      if (id!==editing) el(id).value = d.toString(radix).toUpperCase().padStart(radix===2?8:radix===16?2:1,'0');
    }
    text('pub','Q = '+d+' ⋅ G = '+point(sequence[d]));
    text('key-math',point(sequence[d-1])+' + '+point(G)+' = '+point(sequence[d])+'\n'+
      d+' ⋅ G + G = '+point(sequence[d+1])+'\n2Q = '+point(sequence[2*d%n]));
    keys({count:d,lines:el('lines').checked});
    if (!el('flat').hidden) flatGrid();
    draft();
  }
  for (const [id,radix] of Object.entries(formats)) {
    const field = el(id);
    field.oninput = () => {
      const value = Number.parseInt(field.value,radix);
      if (!({dec:/^\d+$/,hex:/^[a-f\d]+$/i,bin:/^[01]+$/}[id].test(field.value)) || !(value>0 && value<n)) {
        text('key-error','Enter a scalar from 1 to 251. The previous key is still active.');
        return;
      }
      showKey(value,id);
    };
    field.onblur = () => showKey(d);
  }
  el('key').oninput = () => showKey(+el('key').value);
  el('lines').onchange = () => showKey(d);
  click('step',()=>{
    if (d===251) text('key-error','Q + G = 𝒪. Choose a new key to continue.');
    else showKey(d+1);
  });
  click('double',()=>{
    if (2*d%n===0) text('key-error','2Q = 𝒪. The identity cannot be a public key. Keeping d = 126.');
    else showKey(2*d%n);
  });
  click('random',()=>showKey(1+Math.floor(Math.random()*251)));
  click('reset',()=>showKey(111));
  click('mode',()=>{
    const flat = el('flat').hidden;
    el('flat').hidden = !flat;
    el('key-view').hidden = el('rotate-key').hidden = flat;
    text('mode',flat?'Show 3D':'Show 2D');
    if (flat) flatGrid();
  });

  function bits(id, value, reference) {
    const group = el(id);
    group.replaceChildren();
    [...bin24(value)].forEach((v,i)=>{
      const box = document.createElement('span');
      box.textContent = v;
      if (reference && reference[i]!==v) box.className='changed';
      group.append(box);
    });
  }
  function draft() {
    const message = el('message').value;
    text('draft','d = '+d+' · “'+message+'” · ASH24 = '+hex(hash(message)));
    if (signed) text('notice', signed.d!==d || signed.message!==message ?
      'Draft changed. Bob still has the last signed message.' : 'Showing the last signed message.');
  }
  function digest() {
    const msg = el('message').value, input = bytes(msg), base = hash(baseline);
    const trace = ['Input   '+Array.from(input,byte).join(' '),'Block   A  B  C'];
    const h = ASH24(input,false,(m0,m1,a,b,c)=>trace.push(byte(m0)+' '+byte(m1)+'   '+[a,b,c].map(byte).join(' ')));
    text('reference','Baseline “'+baseline+'” · '+hex(base));
    text('digest','Current '+hex(h)+' · '+h);
    bits('original',base);
    bits('bits',h,bin24(base));
    text('difference',el('bits').querySelectorAll('.changed').length+' / 24 bits changed');
    text('trace',trace.join('\n'));
    el('flip').disabled = !input.length;
    draft();
  }
  el('message').oninput = digest;
  click('pin',()=>{ baseline=el('message').value; digest(); });
  click('undo',()=>{ el('message').value=baseline; digest(); });
  click('flip',()=>{
    const field = el('message'), data = bytes(field.value);
    // Keep the result valid UTF-8 and avoid newlines in a single-line input.
    for (const mask of [1,2,4,8,16,32]) {
      const changed = data.slice();
      changed[changed.length-1] ^= mask;
      try {
        const str = new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(changed);
        if (!/[\r\n]/.test(str)) { field.value=str; digest(); return; }
      } catch { /* Try the next bit. */ }
    }
  });

  let step = 5;
  function showSteps() {
    const {d,h,Q,k,R,s} = signed;
    const steps = [
      'Q = '+d+' ⋅ G = '+point(Q),
      'h = 0x'+hex(h)+' = '+h+'\ne = h mod 252 = '+h%n,
      'k = (h XOR 0x55) mod 252 = '+((h^85)%n || '0 → use 1'),
      'R = '+k+' ⋅ G = '+point(R),
      's = ('+k+' + '+h%n+' ⋅ '+d+') mod 252 = '+s+'\ns ⋅ G = '+point(scalar_mult(s,G))
    ];
    text('formula',steps.slice(0,step).join('\n'));
    text('next',step===5?'Step through':'Next step');
    const markers = [marker(G,gold,5),marker(Q,green,8)];
    if (step>=4) markers.push(marker(R,blue,11));
    if (step===5) markers.push(marker(scalar_mult(s,G),'#fff',14));
    signing({tracks:[],markers});
  }
  function sign() {
    const message = el('message').value, h = hash(message);
    const {R_point:R,s} = signToy(d,h);
    const Q = scalar_mult(d,G);
    text('sent','Alice signed '+JSON.stringify(message));
    signed = {message,h,d,Q,k:(h^85)%n || 1,R,s};
    text('signature','R = '+point(R)+' · s = '+s);
    text('packet',JSON.stringify({message,Q,R,s},null,2));
    step=5;
    showSteps();
    draft();
    restore();
    text('notice','Signed and sent. Bob has a separate copy.');
  }
  click('send',sign);
  click('next',()=>{ step=step%5+1; showSteps(); });
  click('all',()=>{ step=5; showSteps(); });

  // Bob only receives the message, public point and signature.
  function restore() {
    const {message,Q,R,s} = signed;
    received = {Q:[...Q],R:[...R],s};
    el('received').value = message;
    verify();
  }
  function pathFor(value,base) {
    const path = [null];
    let p = null;
    for (const bit of value.toString(2)) {
      if (p) { p=point_doubling(p); path.push(p); }
      if (bit==='1') { p=point_adding(p,base); path.push(p); }
    }
    return path;
  }
  function verify(animate=false) {
    clearInterval(replay);
    const {Q,R,s} = received;
    const h = hash(el('received').value), e = h%n;
    const left = scalar_mult(s,G), right = point_adding(R,scalar_mult(e,Q));
    const valid = verifyToy(Q,h,{R_point:R,s,r:R[0]});
    text('public','Q = '+point(Q)+'    R = '+point(R)+'    s = '+s+'\nASH24 = '+hex(h)+'    e = '+e);
    text('verdict',(valid?'✓ VALID':'× INVALID')+'   '+point(left)+(valid?' = ':' ≠ ')+point(right));
    el('verdict').dataset.ok = valid;
    text('proof','s ⋅ G = '+s+' ⋅ G = '+point(left)+'\nR + e ⋅ Q = '+point(R)+' + '+point(scalar_mult(e,Q))+' = '+point(right));
    const l = pathFor(s,G), rightPath = pathFor(e,Q).map(p=>point_adding(R,p));
    const count = Math.max(l.length,rightPath.length);
    let frame = animate?1:count;
    function render() {
      const a = l.slice(0,frame), b = rightPath.slice(0,frame);
      checking({tracks:[{path:a,color:gold},{path:b,color:blue}],
        markers:[marker(a[a.length-1],gold,6),marker(b[b.length-1],blue,11)]});
      if (frame++>=count) clearInterval(replay);
    }
    if (animate) replay=setInterval(render,300);
    render();
  }
  el('received').oninput = ()=>verify();
  click('tamper',()=>{ el('received').value+='!'; verify(); });
  click('corrupt',()=>{ received.s=(received.s+1)%n; verify(); });
  click('restore',restore);
  click('replay',()=>verify(true));

  let collision, batch=0;
  click('search',()=>{
    const seen = new Map(), prefix = 'OBT '+(++batch)+' / ';
    el('trial').disabled=el('search').disabled=el('use').disabled=true;
    let i=0;
    function search() {
      for (let j=0;j<500;j++,i++) {
        const msg=prefix+i, h=hash(msg);
        if (seen.has(h)) {
          collision=[seen.get(h),msg];
          text('collision',collision.join('  ≠  ')+'\nBoth hash to '+hex(h)+' after '+(i+1)+' trials.');
          el('trial').disabled=el('use').disabled=el('search').disabled=false;
          return;
        }
        seen.set(h,msg);
      }
      if (i>=40000) {
        text('collision','No match in 40,000 messages. Try another batch.');
        el('search').disabled=false;
        return;
      }
      text('collision',i+' messages checked…');
      setTimeout(search,0);
    }
    search();
  });
  click('use',()=>{
    baseline=collision[0];
    el('message').value=collision[1];
    digest();
    location.hash='hash';
  });
  click('trial',()=>{
    baseline=el('message').value=collision[0];
    digest();
    sign();
    el('received').value=collision[1];
    verify(true);
    location.hash='verify';
  });
  showKey(d);
  digest();
  sign();
})();
