(() => {
  'use strict';
  const {G,n,p} = window.ECC_PARAMS;
  const $ = id => document.getElementById(id);
  const text = (id,s) => { $(id).textContent = s; };
  const val = id => Number($(id).value);
  const point = P => P ? '(' + P.join(', ') + ')' : '𝒪';
  const residues = Array.from({length:n}, (_,i) => i);
  const valid = id => $(id).value !== '' && $(id).validity.valid;
  const multiples = P => residues.map(k => scalar_mult(k,P));
  const A = multiples(G);
  const index = new Map(A.map((P,i) => [point(P),i]));
  let Q, B, line, candidates, samples, secret, signature, searches;
  const presets = {
    A: {q:[14,50], frequencies:[6,7], lesson:'Why 6 and 7? Both divide 252. The first equation fixes d modulo 42 (252 ÷ 6), the second modulo 36 (252 ÷ 7). Each leaves several possibilities. Subtract the first equation from the second and the coefficient of d becomes 7 − 6 = 1.'},
    B: {q:[114,20], frequencies:[5], lesson:'Why 5? It shares no factor greater than 1 with 252. Its inverse is 101 because 5 × 101 = 2 × 252 + 1. Multiply the measured v by 101 modulo 252 to recover d in one guided sample.'},
    C: {q:[122,11], frequencies:[6,12,7], lesson:'Why 6, 12, then 7? Watch the candidate count after each draw. Doubling the first equation gives the second, so it removes no candidates. The third equation adds new information. Subtract the first from the third to isolate d.'}
  };
  let sequence;
  const matches = d => point(scalar_mult(d,G)) === point(Q);

  // The drawing uses the zero coset. Each row has exactly one solution.
  const map = $('map'), ctx = map.getContext('2d');
  let left, bottom, size;
  function grid() {
    if (!valid('a') || !valid('b')) return;
    const a = val('a'), b = val('b');
    size = [252,126,63,36,18][val('zoom')];
    const start = x => Math.max(0, Math.min(n-size,x-Math.floor(size/2)));
    left = start(a);
    bottom = start(b);
    const step = map.width/size;
    ctx.fillStyle = '#09111c';
    ctx.fillRect(0,0,map.width,map.height);
    for (let j=0;j<size;j++) {
      const row = bottom+j, y = (size-1-j)*step;
      for (let i=0;i<size;i++) {
        const hit = left+i === line[row];
        ctx.fillStyle = hit ? '#ffb14f' : '#224457';
        ctx.fillRect(i*step,y,step-1,step-1);
        if (hit && step<10) {
          ctx.fillStyle = '#ffb14f';
          ctx.fillRect(i*step-1,y-1,step+2,step+2);
        }
      }
    }
    const marker = Math.max(10,step);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.strokeRect((a-left+.5)*step-marker/2,(bottom+size-b-.5)*step-marker/2,marker,marker);
    text('scale',(n/size)+'×');
    text('bounds', 'a → '+left+'…'+(left+size-1)+' · b ↑ '+bottom+'…'+(bottom+size-1));
    text('cell',a+'G + '+b+'Q = '+point(point_adding(A[a],B[b])));
  }
  map.onclick = e => {
    const rect = map.getBoundingClientRect();
    const cell = f => Math.min(size-1,Math.max(0,Math.floor(f*size)));
    $('a').value = left + cell((e.clientX-rect.left)/rect.width);
    $('b').value = bottom+size-1-cell((e.clientY-rect.top)/rect.height);
    grid();
  };
  for (const id of ['a','b','zoom']) $(id).oninput = grid;

  // Direct finite Fourier sum on H. Normalize by n for the plotted mean.
  const tau = 2*Math.PI;
  const cos = residues.map(k => Math.cos(tau*k/n));
  const sin = residues.map(k => Math.sin(tau*k/n));
  function sum(u,v) {
    let re=0, im=0;
    for (let b=0;b<n;b++) {
      const k = (u*line[b]+v*b)%n;
      re += cos[k];
      im += sin[k];
    }
    return [re/n,im/n];
  }
  function peak(u) {
    // At fixed u all probability lies on one v in this ideal model.
    let best=-1, result;
    for (const v of residues) {
      const [x,y] = sum(u,v);
      const power = x*x+y*y;
      if (power>best) { best=power; result=v; }
    }
    return result;
  }

  const wave = $('waves').getContext('2d');
  let phase=0, frame, last, playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  let phases=[], mean, view=0;
  function draw() {
    wave.clearRect(0,0,1000,300);
    function curve(angle, height, color, width) {
      wave.beginPath();
      for (let x=0;x<=1000;x+=4) {
        wave.lineTo(x,150-height*Math.sin(x*tau/500+angle-phase));
      }
      wave.strokeStyle=color;
      wave.lineWidth=width;
      wave.stroke();
    }
    for (const k of phases) curve(tau*k/n,120,'rgba(102,213,255,.09)',1.5);
    curve(Math.atan2(mean[1],mean[0]),120*Math.hypot(...mean),'#ffb14f',5);
  }
  function updateWaves() {
    if (!valid('u') || !valid('v')) return;
    const u=val('u'), v=val('v');
    phases=line.map((a,b)=>(a*u+b*v)%n);
    mean=sum(u,v);
    const height=Math.hypot(...mean);
    text('amplitude','Mean amplitude '+height.toFixed(3)+(height>.5?' · constructive · ideal probability 1/252':' · cancelled · ideal probability 0'));
    text('rate',(val('speed')/5).toFixed(1)+'×');
    draw();
  }
  function animate(now) {
    phase += Math.min(80,now-last)*val('speed')*.0004;
    last=now;
    draw();
    frame=requestAnimationFrame(animate);
  }
  function playback() {
    cancelAnimationFrame(frame);
    text('play',playing?'Pause':'Play');
    if (playing && view===1 && !document.hidden) {
      last=performance.now();
      frame=requestAnimationFrame(animate);
    }
  }
  document.addEventListener('visibilitychange',playback);
  $('play').onclick=()=>{ playing=!playing; playback(); };
  for (const id of ['u','v','speed']) $(id).oninput=updateWaves;
  $('peak').onclick=()=>{ if (valid('u')) { $('v').value=peak(val('u')); updateWaves(); } };
  $('offset').onclick=()=>{ $('v').value=(val('v')+1)%n; updateWaves(); };
  const buttons=document.querySelectorAll('.steps button');
  function show(i) {
    view=i;
    buttons.forEach((button,j)=>button.setAttribute('aria-pressed',j===i));
    document.querySelectorAll('.view').forEach((panel,j)=>panel.hidden=j!==i);
    playback();
  }
  buttons.forEach((button,i)=>button.onclick=()=>show(i));
  $('next').onclick=()=>show(1);
  $('recover').onclick=()=>show(2);

  function explainSamples() {
    if (!samples.length) return 'No equations yet. The identity corresponds to d = 0, so we exclude it from the start.';
    const six=samples.find(s=>s.u===6), seven=samples.find(s=>s.u===7);
    if (six && seven) {
      return 'Subtract the two equations. (7 − 6)d ≡ '+seven.v+' − '+six.v+
        ' = '+(seven.v-six.v)+' ≡ '+modN(seven.v-six.v,n)+' (mod 252). The difference is already the key because 7 − 6 = 1.';
    }
    const {u,v}=samples[samples.length-1];
    if (u===12 && six) return 'The second clue repeats the first. Doubling 6d ≡ '+six.v+
      ' gives 12d ≡ '+v+' (mod 252). Every remaining key already satisfies it. Try u = 7 next.';
    if (!u) return 'The pair (0, 0) gives 0 · d ≡ 0 for every key. This sample removes no candidates. Draw again.';
    let g=n, r=u;
    while (r) [g,r]=[r,g%r];
    const m=n/g, inverse=inv_mod(u/g,m);
    const reduction=g>1 ? 'Divide both sides and the modulus by '+g+
      (u===g ? '. ' : ' to get '+(u/g)+'d ≡ '+(v/g)+' (mod '+m+'). ') : '';
    const invert=u/g===1 ? '' : 'Multiply by '+inverse+', the inverse of '+(u/g)+' modulo '+m+'. ';
    return reduction+invert+'This sample gives d ≡ '+((v/g)*inverse%m)+' (mod '+m+'). '+
      (g>1 ? 'Its solutions are spaced '+m+' apart. Keep only nonzero keys that also fit the earlier samples.' :
        'This equation alone fixes the key.');
  }
  function report() {
    secret=candidates.length===1 && matches(candidates[0]) ? candidates[0] : null;
    text('secret',secret || '?');
    text('reason',explainSamples());
    text('guide',secret?'Guided sample':'Guided sample · u = '+guidedU());
    text('result',secret ? 'Verified · d = '+secret+' · '+secret+'G = '+point(Q)+' = Q'
      : candidates.length+' candidates left'+(candidates.length<=14?' · '+candidates.join(', '):''));
    $('meter').firstElementChild.style.width=(100*candidates.length/(n-1))+'%';
    text('history',samples.slice(-20).reverse().map(({u,v,count},i)=>
      '#'+(samples.length-i)+'   '+u+'d ≡ '+v+' (mod 252) → '+count+' left').join('\n'));
    $('inspect').disabled=!samples.length;
    $('sample').disabled=$('guide').disabled=!!secret;
    $('sign').disabled=$('signLink').hidden=!secret;
    text('lock',secret?'Signing with d = '+secret+' · verifying against Q = '+point(Q):'Recover and verify d in step 03 to unlock signing.');
    compare();
  }
  function clear() {
    candidates=residues.slice(1);
    samples=[];
    signature=null;
    $('change').disabled=true;
    text('proof','');
    report();
  }
  function sample(u) {
    const v=peak(u);
    candidates=candidates.filter(d=>u*d%n===v);
    samples.push({u,v,count:candidates.length});
    report();
  }
  const guidedU=()=>sequence.find(u=>!samples.some(s=>s.u===u));
  $('guide').onclick=()=>sample(guidedU());
  $('sample').onclick=()=>sample(Math.floor(Math.random()*n));
  $('clear').onclick=clear;
  $('inspect').onclick=()=>{
    const {u,v}=samples[samples.length-1];
    $('u').value=u;
    $('v').value=v;
    updateWaves();
    show(1);
  };

  function resetSearches() {
    searches=[{name:'Random',count:0},{name:'Ordered',count:0}];
  }
  function compare(limit=0) {
    searches.forEach((search,i)=>{
      for (let j=0;j<limit && !search.hit;j++) {
        search.count++;
        const d=i ? search.count : 1+Math.floor(Math.random()*(n-1));
        if (matches(d)) search.hit=d;
      }
    });
    text('comparison',['Fourier · '+samples.length+' samples · '+(secret?'verified':'pending'),
      ...searches.map(s=>s.name+' · '+s.count+' checks · '+(s.hit?'match at d = '+s.hit:'no match yet'))].join('\n'));
  }
  $('once').onclick=()=>compare(1);
  $('batch').onclick=()=>compare(100);
  $('resetCompare').onclick=()=>{ resetSearches(); compare(); };

  const hash=()=>ASH24(new TextEncoder().encode($('message').value));
  function verify() {
    if (!signature) return;
    const h=hash(), e=h%n, {R_point:R,s}=signature;
    const ok=verifyToy(Q,h,signature);
    const L=scalar_mult(s,G), right=point_adding(R,scalar_mult(e,Q));
    text('proof',(ok?'VALID':'INVALID')+' · ASH24 = '+hex24(h)+' · e = '+e+
      '\nR = '+point(R)+' · s = '+s+'\nsG = '+point(L)+' · R + eQ = '+point(right));
  }
  $('sign').onclick=()=>{
    if (!secret) return;
    signature=signToy(secret,hash());
    $('change').disabled=false;
    verify();
  };
  $('message').oninput=verify;
  $('change').onclick=()=>{ $('message').value+='!'; verify(); };

  function load(name) {
    const x=val('qx'), y=val('qy');
    if (!valid('qx') || !valid('qy') || (y*y-x*x*x-7)%p!==0) {
      text('error','Invalid curve point. The previous Q remains active.');
      return;
    }
    text('error','');
    Q=[x,y];
    B=multiples(Q);
    line=B.map(P=>index.get(point(P?[P[0],(p-P[1])%p]:null)));
    const preset=presets[name] || presets.A;
    sequence=preset.frequencies;
    document.querySelectorAll('[data-case]').forEach(button=>{
      button.setAttribute('aria-pressed',button.dataset.case===name);
    });
    $('custom').open=false;
    text('active',(name?'Example '+name:'Custom')+' · Q = '+point(Q)+' · Guided u = '+sequence.join(' → '));
    text('lesson',preset.lesson);
    text('firstU','u = '+sequence[0]);
    text('public','Q = '+point(Q));
    for (const id of ['a','b','zoom','v']) $(id).value=0;
    $('u').value=sequence[0];
    resetSearches();
    clear();
    grid();
    updateWaves();
    show(view);
  }
  $('key').onsubmit=e=>{ e.preventDefault(); load(); };
  function selectExample(name) {
    [$('qx').value,$('qy').value]=presets[name].q;
    load(name);
  }
  document.querySelectorAll('[data-case]').forEach(button=>{
    button.onclick=()=>selectExample(button.dataset.case);
  });
  selectExample('A');
})();
