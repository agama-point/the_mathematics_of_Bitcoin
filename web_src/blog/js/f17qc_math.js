/* Exact Z18 Fourier teaching model. Enumerated classically from G and Q. */
(function(root){
'use strict';
const m=root.AgamaMath,curve={p:17,a:0,b:7},G=[15,13],n=18;
const key=P=>P===null?'O':P.join(',');
const points=m.multiples(G,curve).slice(0,n);
function build(Q){
 if(Q===null||!m.onCurve(Q,curve)||!points.some(P=>key(P)===key(Q)))throw Error('Choose a non-identity point on y² = x³ + 7 mod 17.');
 const grid=[],coset=[],qMultiples=[null];
 for(let b=1;b<n;b++)qMultiples.push(m.add(qMultiples[b-1],Q,curve));
 for(let b=0;b<n;b++)for(let a=0;a<n;a++){
  const P=m.add(points[a],qMultiples[b],curve);
  grid.push({a,b,P});if(P===null)coset.push([a,b]);
 }
 function amplitude(u,v){let re=0,im=0;const phases=coset.map(([a,b])=>2*Math.PI*m.mod(u*a+v*b,n)/n);for(const phase of phases){re+=Math.cos(phase);im+=Math.sin(phase);}return {phases,re,im,power:Math.max(0,Math.min(1,(re*re+im*im)/(n*n)))};}
 const spectrum=Array.from({length:n},(_,u)=>Array.from({length:n},(_,v)=>amplitude(u,v).power));
 return {Q,grid,coset,amplitude,spectrum,peak:u=>spectrum[u].indexOf(Math.max(...spectrum[u]))};
}
function candidates(samples){return Array.from({length:n},(_,d)=>d).filter(d=>samples.every(({u,v})=>m.mod(u*d-v,n)===0));}
root.F17QC={n,G,curve,points,key,build,candidates};
})(typeof window==='undefined'?globalThis:window);
