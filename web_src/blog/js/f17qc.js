(() => {
'use strict';
const M=window.F17QC,math=window.AgamaMath,$=id=>document.getElementById(id),n=M.n;
let model=M.build([10,15]),u=5,v=17,samples=[],remaining=M.candidates([]),moving=!matchMedia('(prefers-reduced-motion: reduce)').matches,time=0;
const C={bg:'#19222d',text:'#eaf1f8',muted:'#a2b3c7',green:'#6ce4b1',orange:'#ffbc6b',line:'#34465a',blue:'#78acff'};
const sketches=[];
// Explanations derive numbers from the public-point coset and computed spectrum.
function explainSetting() {
  const amplitude=model.amplitude(u,v),survives=amplitude.power>.5;
  const peak=model.peak(u),first=model.coset[1],second=model.coset[2];
  const dot1=u*first[0]+v*first[1],dot2=u*second[0]+v*second[1];
  const delta=math.mod(dot1,n),distinct=n/math.inverseTrace(delta,n).gcd;
  const mag=Math.hypot(amplitude.re,amplitude.im);
  const gcd=math.inverseTrace(u,n).gcd,smaller=n/gcd;
  const residue=smaller===1?0:math.mod((peak/gcd)*math.inverse(u/gcd,smaller),smaller);
  function reading(id,title,items) {
    const root=$(id);root.replaceChildren();const heading=document.createElement('h3');heading.textContent=title;root.appendChild(heading);
    for(const item of items){const node=document.createElement(item.tex?'div':'p');
      if(item.tex){node.className='reading-equation';window.katex.render(item.tex,node,{displayMode:true,throwOnError:true,trust:false});}
      else node.textContent=item.text;
      root.appendChild(node);
    }
  }
  const tex=value=>({tex:value}),text=value=>({text:value});
  const bs=String.fromCharCode(92);
  // Use a marker for TeX backslashes to keep formulas legible in this source.
  const T=value=>tex(value.replaceAll('@',bs));
  const D=value=>`@textcolor{#ffbc6b}{${value}}`; // Only values that depend on the current setting.
  $('setting-summary').textContent=`Current setting: Q = (${model.Q.join(', ')}), u = ${u}, v = ${v}. ${survives?'Constructive interference: 18 unit contributions align.':'Destructive interference: the contributions cancel.'} The sliders choose a frequency probe; they do not change the public key.`;
  reading('waves-reading','Read this wave picture',[
    text(`The public point is Q = (${model.Q.join(', ')}). The program finds 18 pairs (a,b) satisfying aG + bQ = O using only public point additions. Each pair contributes one unit complex phase. For this probe, u = ${u} and v = ${v}; the first pairs are (0,0), (${first.join(',')}) and (${second.join(',')}).`),
    T(`@theta_1=@frac{2@pi@,(${D(u)}@cdot${D(first[0])}+${D(v)}@cdot${first[1]})}{18}=@frac{2@pi@cdot${D(dot1)}}{18}`),
    T(`@theta_2=@frac{2@pi@,(${D(u)}@cdot${D(second[0])}+${D(v)}@cdot${second[1]})}{18}=@frac{2@pi@cdot${D(dot2)}}{18}`),
    text(survives?`Both phase numerators, and all the other numerators in this coset, are multiples of 18. Their phases are whole turns, so all 18 thin curves lie on top of each other. You see one small wave, but it represents 18 identical contributions. They add constructively to the large orange wave.`:`The phase advances by ${delta}/18 of a turn along the coset. The arrows occupy ${distinct} distinct, evenly spaced directions, each repeated ${18/distinct} time(s). The thin waves are shifted relative to one another; positive and negative contributions cancel at every horizontal position. The orange sum is flat, up to numerical round-off.`),
    T(`w_t(x)=@sin(x+@theta_t),@qquad W(x)=@sum_{t=0}^{17}w_t(x)`),
    text(`The thin curves have unit mathematical amplitude but are displayed at 18 pixels per unit. The orange curve uses 6 pixels per unit. Its amplitude is ${mag.toFixed(0)}, so its height is ${(6*mag).toFixed(0)} pixels from the centre line${survives?', compared with 18 pixels for one magnified thin wave':''}. The lower green curve is W/18, drawn at 65 pixels per unit; its amplitude is ${(mag/18).toFixed(0)}. Different display scales do not change any probability.`),
    text('The horizontal axis is a shared illustrative phase x, not the secret scalar or the input coordinate a. Animation moves this common carrier; it does not change the relative phases, interference result or measured probabilities. The sinusoid picture is one projection of the complex amplitudes, not a physical wave propagating through the curve.')
  ]);
  reading('phasors-reading','The same sum, seen as arrows',[
    text(`Each blue arrow represents exp(iθ) for one of the same 18 coset pairs. Its length is 1. Its angle is the phase used in the left-hand wave picture. ${survives?'All arrows overlap and point right: their angle is 0 modulo a full turn.':'The arrows spread evenly around the unit circle, so their vector sum is zero.'}`),
    T(`S=${D(survives?18:0)}+0i,@qquad @frac{S}{18}=${D(survives?1:0)},@qquad @left|@frac{S}{18}@right|^2=${D(survives?1:0)}`),
    text(survives?'The green arrow is the average, S/18, not the unnormalised sum. It has length 1 and lies over the blue arrows. This is the same normalisation that gives amplitude 1 in the lower green wave.':'The average S/18 is zero. Its green endpoint sits at the centre, matching the flat orange sum and the flat lower green curve.'),
    T(`P(v=${D(v)}@mid u=${D(u)})=${D(survives?1:0)},@qquad P(u=${D(u)},v=${D(v)})=${survives?'@frac{'+D(1)+'}{18}':D(0)}`),
    text(`The conditional probability asks: after fixing u = ${u}, does v = ${v} survive? ${survives?'Yes: it is the unique surviving v for this u.':'No: the surviving v for this u is '+peak+'.'} A real measurement does not let us choose the outcome. The simulator lets us inspect each possible probe; “Simulate a measurement” draws u uniformly and returns its surviving v.`),
    text('Try “Show cancellation” and then “Find a surviving frequency”. The public point stays fixed; only the frequency probe changes. Watch the orange wave disappear or grow while the green arrow collapses or reaches the circle.')
  ]);
  reading('grid-reading','How the public point becomes a hidden line',[
    text(`Each of the 324 cells is one pair (a,b) with 0 ≤ a,b < 18. Moving right increases a; moving upward increases b. The colour records the public output aG + bQ, with Q = (${model.Q.join(', ')}). Green marks the identity O. The first green pairs are (0,0), (${first.join(',')}) and (${second.join(',')}).`),
    T(`0G+0Q=@mathcal O,@qquad ${D(first[0])}G+${first[1]}Q=@mathcal O`),
    text('There are 18 green cells, one per b. This is the zero coset H; wrapped edges make a modular line look broken into segments. Those exact 18 cells supply the phases in the first step. The simulator enumerates them classically. The hidden d explains their direction, but no d input is supplied to the model.'),
    text(`At the chosen frequency (${u},${v}), every green cell contributes exp(2πi(${u}a + ${v}b)/18). The Fourier sum tests whether this frequency is compatible with the entire line, rather than reading a secret directly from any one curve coordinate.`)
  ]);
  reading('spectrum-reading','What this frequency tells us',[
    text(`Horizontal position is u, vertical position is v. There are 18 bright cells; each has joint probability 1/18, so the complete grid sums to 1. The orange border marks your chosen (${u},${v}) cell, which is ${survives?'bright: its 18 contributions align':'dark: its 18 contributions cancel'}.`),
    T(`u=${D(u)}:@qquad v_{@mathrm{peak}}=${D(peak)},@qquad ${D(u)}d@equiv${D(peak)}@pmod{18}`),
    text(survives?'Your selected cell is a surviving relation. Keeping this pair in step 3 applies its congruence to the candidate list.':`Your selected dark cell cannot be an outcome of the exact Fourier measurement. The “Keep surviving pair” button instead selects v = ${peak} for u = ${u}; the sliders then move to that valid pair.`),
    ...(gcd===1?[
      T(`${D(u)}^{-1}@equiv${D(math.inverse(u,n))}@pmod{18},@qquad d@equiv${D(peak)}@cdot${D(math.inverse(u,n))}@equiv${D(residue)}@pmod{18}`),
      text(`For this u the inverse exists, so the surviving relation identifies d = ${residue}. This number is calculated from the computed Fourier peak, not used to generate it. Step 3 still lets you keep the sample and explicitly check ${residue}G against Q.`)
    ]:smaller===1?[
      text('Here u = 0 and the peak is v = 0. The equation 0d = 0 is true for every candidate. This is a genuine but uninformative sample; choose another u or simulate another measurement.')
    ]:[
      T(`@gcd(${D(u)},18)=${D(gcd)},@qquad d@equiv${D(residue)}@pmod{${D(smaller)}}`),
      text(`This relation leaves ${gcd} scalar residues modulo 18. Another sample can narrow them further. Non-invertible u does not mean the interference failed; it means the surviving equation contains only partial information.`)
    ]),
    text('Changing Q rebuilds the public-function grid, coset and spectrum together. Changing u or v only moves the frequency probe, and therefore changes the waves and arrows in the first step. This is the link between the two pictures.')
  ]);
}
function frequency(){u=Number($('u').value);v=Number($('v').value);$('u-value').textContent=u;$('v-value').textContent=v;const a=model.amplitude(u,v);$('wave-result').textContent=`|Σ| = ${Math.hypot(a.re,a.im).toFixed(2)} / 18 · P(v | u) = ${a.power.toFixed(3)}`;$('frequency-result').textContent=`(u,v) = (${u},${v}) · ${a.power>.5?'survives':'cancels'}`;explainSetting();}
function candidates(){remaining=M.candidates(samples);$('samples').replaceChildren();for(const s of samples){const tr=document.createElement('tr');const g=math.inverseTrace(s.u,n).gcd,mod=n/g;const residue=mod===1?0:math.mod((s.v/g)*math.inverse(s.u/g,mod),mod);for(const value of [s.u,s.v,g,mod===1?'No constraint':`d ≡ ${residue} (mod ${mod})`]){const td=document.createElement('td');td.textContent=value;tr.appendChild(td);}$('samples').appendChild(tr);}$('candidates').textContent=`${remaining.length} candidate${remaining.length===1?'':'s'}: ${remaining.join(', ')}`;$('verification').textContent='Collect relations, then check dG = Q.';}
function keep(a,b){if(!samples.some(s=>s.u===a&&s.v===b))samples.push({u:a,v:b});$('sample-status').textContent=`Kept (${a}, ${b}): ${a}d ≡ ${b} (mod 18).`;candidates();}
function animationButton(){$('animate').textContent=moving?'Pause waves':'Animate waves';$('animate').setAttribute('aria-pressed',String(moving));}
$('u').addEventListener('input',frequency);$('v').addEventListener('input',frequency);
$('peak').addEventListener('click',()=>{$('v').value=model.peak(u);frequency();});
$('cancel').addEventListener('click',()=>{$('v').value=(model.peak(u)+1)%n;frequency();});
$('animate').addEventListener('click',()=>{moving=!moving;animationButton();});
$('keep').addEventListener('click',()=>{v=model.peak(u);$('v').value=v;frequency();keep(u,v);});
$('measure').addEventListener('click',()=>{const values=new Uint32Array(1);const limit=Math.floor(2**32/n)*n;do{crypto.getRandomValues(values);}while(values[0]>=limit);u=values[0]%n;v=model.peak(u);$('u').value=u;$('v').value=v;frequency();keep(u,v);});
$('clear').addEventListener('click',()=>{samples=[];$('sample-status').textContent='Samples cleared.';candidates();});
$('verify').addEventListener('click',()=>{if(!samples.length){$('verification').textContent='Keep at least one Fourier relation first.';return;}const matches=remaining.filter(d=>M.key(M.points[d])===M.key(model.Q));$('verification').textContent=matches.length===1?`Verified private scalar d = ${matches[0]}. ${matches[0]}G = (${model.Q.join(', ')}). Checked ${remaining.length} remaining candidate(s) classically.`:'No matching candidate.';});
function usePublic(Q){try{const next=M.build(Q);model=next;samples=[];$('error').textContent='';$('sample-status').textContent='';candidates();frequency();}catch(e){$('error').textContent=e.message;}}
$('public-form').addEventListener('submit',e=>{e.preventDefault();usePublic([Number($('qx').value),Number($('qy').value)]);});
$('example').addEventListener('click',()=>{$('qx').value=10;$('qy').value=15;$('u').value=5;$('v').value=17;time=0;moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;usePublic([10,15]);animationButton();});
function canvas(id,height,draw,click){const host=$(id);let width=600;const s={resize:()=>{}};sketches.push(s);new p5(p=>{p.setup=()=>{const c=p.createCanvas(width,height);c.parent(id);c.elt.setAttribute('role','img');c.elt.setAttribute('aria-label',{'waves':'Eighteen phase-shifted waves and their normalised sum','phasors':'Complex amplitude arrows and their average','grid':'Public point function grid and zero coset','spectrum':'Joint Fourier probability grid','candidate-view':'Remaining private scalar candidates'}[id]);p.frameRate(30);s.resize=()=>{if(host.clientWidth>0){width=host.clientWidth;p.resizeCanvas(width,height);}};s.resize();};p.windowResized=()=>s.resize();p.draw=()=>{if(host.closest('[hidden]'))return;p.background(C.bg);p.textFont('monospace');p.textSize(12);draw(p,width,height);};if(click)p.mousePressed=()=>{if(!host.closest('[hidden]')&&p.mouseX>=0&&p.mouseX<width&&p.mouseY>=0&&p.mouseY<height)click(p,width,height);};});}
canvas('waves',430,(p,w,h)=>{if(moving)time+=.035;const phases=model.amplitude(u,v).phases,left=35,right=w-20,width=right-left;for(let band=0;band<2;band++){const cy=band===0?125:320;p.stroke(C.line);p.strokeWeight(1);p.line(left,cy,right,cy);p.noStroke();p.fill(C.muted);p.text(band===0?'Thin waves ×3 · orange ×1 (⅓ scale)':'Σ waves / 18 · normalised view',left,band===0?20:224);if(band===0){phases.forEach((phase,i)=>{p.noFill();p.stroke(100+i*5,150+(i%4)*20,220,110);p.strokeWeight(1);p.beginShape();for(let x=0;x<=width;x+=3)p.vertex(left+x,cy-18*Math.sin(x/width*4*Math.PI-time+phase));p.endShape();});
// Keep the orange sum at 6 px/unit; thin waves use 18 px/unit for visibility.
for(const [weight,alpha] of [[13,30],[8,65],[3.5,255]]){p.noFill();p.stroke(255,188,107,alpha);p.strokeWeight(weight);p.beginShape();for(let x=0;x<=width;x+=3){const sum=phases.reduce((s,phase)=>s+Math.sin(x/width*4*Math.PI-time+phase),0);p.vertex(left+x,cy-6*sum);}p.endShape();}
p.noStroke();p.fill(C.orange);p.textAlign(p.LEFT);p.text(`Sum amplitude: ${Math.hypot(model.amplitude(u,v).re,model.amplitude(u,v).im).toFixed(1)} × unit amplitude`,left,207);
}else{p.noFill();p.stroke(C.green);p.strokeWeight(3);p.beginShape();for(let x=0;x<=width;x+=3){const sum=phases.reduce((s,phase)=>s+Math.sin(x/width*4*Math.PI-time+phase),0)/n;p.vertex(left+x,cy-65*sum);}p.endShape();}}});
canvas('phasors',285,(p,w,h)=>{const a=model.amplitude(u,v),cx=w/2,cy=135,r=Math.min(w*.32,96);p.noFill();p.stroke(C.line);p.circle(cx,cy,2*r);p.line(cx-r-12,cy,cx+r+12,cy);p.line(cx,cy-r-12,cx,cy+r+12);a.phases.forEach((phase,i)=>{const x=cx+Math.cos(phase)*r,y=cy-Math.sin(phase)*r;p.stroke(120+i*6,170,235,130);p.strokeWeight(1);p.line(cx,cy,x,y);p.noStroke();p.fill(C.blue);p.circle(x,y,5);});p.stroke(C.green);p.strokeWeight(4);p.line(cx,cy,cx+a.re/n*r,cy-a.im/n*r);p.noStroke();p.fill(C.green);p.circle(cx+a.re/n*r,cy-a.im/n*r,9);p.fill(C.muted);p.textAlign(p.CENTER);p.text('Complex plane · Re / Im',cx,270);});
function matrix(p,w,h,spectrum){const size=Math.min(w-50,h-55),cell=size/n,x=(w-size)/2,y=15;p.noStroke();for(let b=0;b<n;b++)for(let a=0;a<n;a++){if(spectrum){const power=model.spectrum[a][b];p.fill(power>.5?C.green:'#222e3e');}else{const point=model.grid[b*n+a].P,index=M.points.findIndex(P=>M.key(P)===M.key(point));p.fill(point===null?C.green:`hsl(${index*360/n}, 40%, 30%)`);}p.rect(x+a*cell,y+(n-1-b)*cell,cell-1,cell-1);}if(spectrum){p.noFill();p.stroke(C.orange);p.strokeWeight(2);p.rect(x+u*cell,y+(n-1-v)*cell,cell-1,cell-1);}p.noStroke();p.fill(C.muted);p.textAlign(p.CENTER);p.text(spectrum?'u → 0…17':'a → 0…17',w/2,y+size+30);p.textAlign(p.LEFT);p.text(spectrum?'v ↑':'b ↑',2,y+size/2);for(let i=0;i<n;i++){p.textSize(Math.max(8,Math.min(11,cell*.5)));p.textAlign(p.CENTER);p.text(i,x+(i+.5)*cell,y+size+13);}return {x,y,cell};}
canvas('grid',455,(p,w,h)=>matrix(p,w,h,false));
canvas('spectrum',380,(p,w,h)=>matrix(p,w,h,true),(p,w,h)=>{const size=Math.min(w-50,h-55),cell=size/n,x=(w-size)/2,y=15;const a=Math.floor((p.mouseX-x)/cell),b=n-1-Math.floor((p.mouseY-y)/cell);if(a>=0&&a<n&&b>=0&&b<n){$('u').value=a;$('v').value=b;frequency();}});
canvas('candidate-view',145,(p,w)=>{const cols=9,cell=(w-10)/cols;for(let d=0;d<n;d++){const x=5+(d%cols)*cell,y=10+Math.floor(d/cols)*55;p.fill(remaining.includes(d)?'#164d3c':'#242d3a');p.stroke(remaining.includes(d)?C.green:C.line);p.rect(x,y,cell-5,43,5);p.noStroke();p.fill(remaining.includes(d)?C.green:C.muted);p.textAlign(p.CENTER,p.CENTER);p.text(d,x+(cell-5)/2,y+22);}});
frequency();candidates();animationButton();
})();
