(() => {
  'use strict';
  const tau = 2*Math.PI, r = .39;
  const sequence = window.AgamaMath.multiples([10,76], {p:251,a:0,b:7});
  function surface(u,v) {
    const radius = 1+r*Math.cos(tau*v);
    return [radius*Math.cos(tau*u), radius*Math.sin(tau*u), r*Math.sin(tau*v)];
  }
  const points = sequence.slice(1,-1).map(([x,y]) => surface(x/251,y/251));
  // Shorter interval on each periodic axis, including across either seam.
  const wrap = delta => (delta+376)%251-125;
  function jump([x,y],[xx,yy]) {
    const dx = wrap(xx-x), dy = wrap(yy-y);
    const steps = Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))*.8);
    const at = t => surface((x+t*dx)/251,(y+t*dy)/251);
    return Array.from({length:steps}, (_,j) => ({
      mid: at((j+.5)/steps), end: at((j+1)/steps)
    }));
  }
  const jumps = []; // Sample each arc only when it first appears.

  // Cast a ray from the surface toward the camera. Substitution in
  // (|P|^2 + 1 - r^2)^2 - 4(x^2+y^2) = 0 gives a quartic with root t=0.
  // Divide by t and test the cubic at zero and its positive local minimum.
  function hidden([x,y,z],a,b,c,d) {
    const lateral = d*(b*x+a*y);
    const h = lateral+c*z;
    const k = x*x+y*y+z*z+1-r*r;
    const constant = 4*k*h-8*lateral;
    if (constant < -1e-10) return true;
    const quadratic = 4*h, linear = 4*h*h+2*k-4*d*d;
    const disc = quadratic*quadratic-3*linear;
    if (disc <= 0) return false;
    const t = (Math.sqrt(disc)-quadratic)/3;
    return t > 0 && ((t+quadratic)*t+linear)*t+constant < -1e-10;
  }
  const lines = [];
  for (let i=0; i<48; i++) lines.push(Array.from({length:33}, (_,j) => surface(i/48,j/32)));
  for (let i=0; i<16; i++) lines.push(Array.from({length:97}, (_,j) => surface(j/96,i/16)));
  function createView(canvas, spin) {
    const ctx = canvas.getContext('2d');
    let scene = { count: 1, lines: true };
    let angle = -.5, tilt = .88, drag = null;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let rotating = !motion.matches;
    let visible = false, frame = 0, last = 0, width, height, scale;
    function draw() {
      const a = Math.cos(angle), b = Math.sin(angle), c = Math.cos(tilt), d = Math.sin(tilt);
      function project([x,y,z]) {
        const t = b*x+a*y;
        return [(a*x-b*y)*scale,(c*t-d*z)*scale,(d*t+c*z)/1.39];
      }
      ctx.clearRect(-width/2,-height/2,width,height);
      const paths = Array.from({length:12}, () => new Path2D());
      for (const line of lines) {
        let prev = project(line[0]);
        for (let j=1; j<line.length; j++) {
          const next = project(line[j]);
          const path = paths[Math.floor(6+2.99*(prev[2]+next[2]))];
          path.moveTo(prev[0],prev[1]);
          path.lineTo(next[0],next[1]);
          prev = next;
        }
      }
      ctx.lineWidth = .85;
      paths.forEach((path,i) => {
        ctx.strokeStyle = 'rgba(125,190,218,'+(.09+.037*i)+')';
        ctx.stroke(path);
      });
      if (scene.tracks) {
        for (const track of scene.tracks) {
          const paths = [new Path2D(), new Path2D()];
          for (const arc of track.arcs) {
            let prev = project(arc.start), active;
            for (const {mid,end} of arc.steps) {
              const path = paths[hidden(mid,a,b,c,d) ? 0 : 1];
              if (path !== active) path.moveTo(prev[0],prev[1]);
              prev = project(end);
              path.lineTo(prev[0],prev[1]);
              active = path;
            }
          }
          ctx.save();
          ctx.strokeStyle = track.color;
          ctx.lineWidth = 1.8;
          ctx.globalAlpha = .65;
          ctx.setLineDash([3,4]);
          ctx.stroke(paths[0]);
          ctx.globalAlpha = 1;
          ctx.setLineDash([]);
          ctx.stroke(paths[1]);
          ctx.restore();
        }
        for (const {point,color,size} of scene.markers) {
          if (!point) continue;
          const [x,y] = project(surface(point[0]/251, point[1]/251));
          ctx.beginPath();
          ctx.arc(x,y,size,0,tau);
          ctx.strokeStyle = color;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        return;
      }
      const dots = points.slice(0,scene.count).map(project);
      const latest = dots[dots.length-1];
      if (scene.lines && dots.length > 1) {
        // Draw hidden sections first; emphasize the newest jump.
        const strokes = Array.from({length:4}, () => new Path2D());
        for (let i=0; i<dots.length-1; i++) {
          const layer = i === dots.length-2 ? 2 : 0;
          let prev = dots[i], active = null;
          const arc = jumps[i] ??= jump(sequence[i+1],sequence[i+2]);
          for (const {mid,end} of arc) {
            const path = strokes[layer+(hidden(mid,a,b,c,d) ? 0 : 1)];
            if (path !== active) path.moveTo(prev[0],prev[1]);
            const next = project(end);
            path.lineTo(next[0],next[1]);
            active = path;
            prev = next;
          }
        }
        const opacity = Math.min(.82,6/Math.sqrt(dots.length));
        const colors = ['#d6e5f4','#ff912b','#e3efff','#ffbe55'];
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        strokes.forEach((path,i) => {
          ctx.globalAlpha = i<2 ? opacity : 1;
          ctx.strokeStyle = colors[i];
          ctx.lineWidth = i<2 ? 1.15 : 2.5;
          ctx.setLineDash(i%2 ? [] : [3,4]);
          ctx.stroke(path);
        });
        ctx.restore();
      }
      const radius = Math.max(2.4,scale*.019);
      function circle(x,y,size) {
        ctx.beginPath();
        ctx.arc(x,y,size,0,tau);
      }
      for (const [x,y,z] of dots.sort((p,q) => p[2]-q[2])) {
        ctx.fillStyle = 'rgba(255,169,66,'+(.73+.27*z)+')';
        circle(x,y,radius*(1+.25*z));
        ctx.fill();
      }
      ctx.strokeStyle = ctx.fillStyle = '#fff';
      ctx.lineWidth = 1.6;
      circle(latest[0],latest[1],radius+5);
      ctx.stroke();
      circle(latest[0],latest[1],radius+1);
      ctx.fill();
    }
    function tick(now) {
      frame = 0;
      if (rotating && !drag && last) angle += .00016*Math.min(80,now-last);
      last = now;
      draw();
      if (rotating && !drag) repaint();
    }
    function repaint() {
      if (width && height && visible && !frame) frame = requestAnimationFrame(tick);
    }
    new ResizeObserver(() => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(2,devicePixelRatio || 1);
      canvas.width = Math.round(width*ratio);
      canvas.height = Math.round(height*ratio);
      scale = Math.min(width,height)/3.08;
      ctx.setTransform(ratio,0,0,ratio,canvas.width/2,canvas.height/2);
      repaint();
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) repaint();
    }).observe(canvas);
    function labelSpin() {
      spin.textContent = rotating ? 'Pause rotation' : 'Start rotation';
    }
    labelSpin();
    motion.addEventListener?.('change', e => {
      if (e.matches) { rotating = false; labelSpin(); repaint(); }
    });
    spin.onclick = () => { rotating = !rotating; labelSpin(); repaint(); };
    canvas.onpointerdown = e => {
      if (drag) return;
      canvas.setPointerCapture(e.pointerId);
      drag = e;
    };
    canvas.onpointermove = e => {
      if (drag && drag.pointerId===e.pointerId) {
        angle += (e.clientX-drag.clientX)*.01;
        if (e.pointerType !== 'touch' || canvas.classList.contains('free-drag')) {
          tilt += (e.clientY-drag.clientY)*.01;
        }
        drag = e;
        repaint();
      }
    };
    canvas.onlostpointercapture = () => { drag = null; repaint(); };
    return next => {
      // Cache sampled arcs until the verification inputs or replay step change.
      if (next.tracks) {
        next.tracks = next.tracks.map(({color,path}) => {
          const arcs = [];
          for (let i=1;i<path.length;i++) {
            const prev = path[i-1];
            if (prev && path[i]) arcs.push({
              start: surface(prev[0]/251, prev[1]/251),
              steps: jump(prev,path[i])
            });
          }
          return {color,arcs};
        });
      }
      scene = next;
      repaint();
    };
  }
  window.OBTTorus = createView;
  const byId = id => document.getElementById(id);
  const canvas = byId('torus');
  if (!canvas) return;
  const slider = byId('point-count'), spin = byId('spin'), build = byId('build');
  const showLines = byId('show-lines');
  const view = createView(canvas,spin);
  const flat = byId('flat'), mode = byId('mode');
  function drawGrid(n) {
    const ctx = flat.getContext('2d');
    ctx.setTransform(flat.width/560,0,0,flat.height/560,0,0);
    ctx.clearRect(0,0,560,560);
    const xy = ([x,y]) => [46+1.92*x,518-1.92*y];
    ctx.font = '17px monospace';
    ctx.fillStyle = '#bfcede';
    ctx.strokeStyle = '#35495c';
    ctx.lineWidth = 1;
    for (let i=0;i<=250;i+=50) {
      const [x,y] = xy([i,i]);
      ctx.beginPath();
      ctx.moveTo(x,38); ctx.lineTo(x,518);
      ctx.moveTo(46,y); ctx.lineTo(526,y);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillText(i,x,543);
      ctx.textAlign = 'right';
      ctx.fillText(i,38,y+6);
    }
    ctx.fillText('y',51,23);
    ctx.fillText('x',550,523);
    function dot(i,r,color) {
      ctx.beginPath();
      ctx.arc(...xy(sequence[i]),r,0,tau);
      ctx.fillStyle = color;
      ctx.fill();
    }
    for (let i=n+1;i<=251;i++) dot(i,2.5,'#596b7c');
    if (showLines.checked && n>1) {
      ctx.beginPath();
      ctx.moveTo(...xy(sequence[1]));
      for (let i=2;i<n;i++) ctx.lineTo(...xy(sequence[i]));
      ctx.strokeStyle = 'rgba(255,169,66,.42)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(...xy(sequence[n-1]));
      ctx.lineTo(...xy(sequence[n]));
      ctx.strokeStyle = '#ffbd69';
      ctx.lineWidth = 2.8;
      ctx.stroke();
    }
    for (let i=1;i<n;i++) dot(i,3.8,'#ffa942');
    dot(n,9,'#0b1118');
    dot(n,7,'#fff');
    dot(n,4,'#0b1118');
  }
  mode.onclick = () => {
    const grid = flat.hidden;
    flat.hidden = byId('grid-help').hidden = !grid;
    canvas.hidden = spin.hidden = byId('drag-control').hidden = byId('torus-help').hidden = grid;
    mode.textContent = grid ? 'Show 3D' : 'Show 2D';
    update();
  };
  const prev = byId('prev-key'), next = byId('next-key');
  const status = byId('copy-status'), fallback = byId('share-link');
  const hex = n => n.toString(16).padStart(2,'0').toUpperCase();
  let timer = null;
  function update() {
    const n = +slider.value;
    byId('total').textContent = n;
    const point = '(' + sequence[n].join(', ') + ')';
    byId('current-point').textContent = 'Public key Q = '+n+'G = '+point;
    byId('hex-k').textContent = hex(n);
    byId('hex-q').textContent = sequence[n].map(hex).join(' ');
    slider.setAttribute('aria-valuetext','k = '+n+', Q = '+point);
    prev.disabled = n === 1;
    next.disabled = n === 251;
    fallback.hidden = true;
    status.textContent = '';
    byId('end-cycle').hidden = n !== 251;
    build.textContent = timer ? 'Stop adding' : n===251 ? 'Replay points' : 'Add points';
    if (flat.hidden) view({count:n,lines:showLines.checked});
    else drawGrid(n);
  }
  function stop() {
    clearInterval(timer);
    timer = null;
  }
  showLines.onchange = update;
  slider.oninput = () => { stop(); update(); };
  function selectKey(n) {
    stop();
    slider.value = n;
    update();
  }
  prev.onclick = () => selectKey(+slider.value-1);
  next.onclick = () => selectKey(+slider.value+1);
  const free = byId('free-drag');
  free.onchange = () => canvas.classList.toggle('free-drag',free.checked);
  free.onchange();
  function openPoint() {
    const match = /^#k=([1-9]\d{0,2})$/.exec(location.hash);
    if (!match || +match[1] > 251) return false;
    selectKey(+match[1]);
    byId('playground').scrollIntoView();
    slider.focus({preventScroll:true});
    return true;
  }
  window.addEventListener('hashchange',openPoint);
  document.querySelectorAll('a[href^="#k="]').forEach(link => {
    link.addEventListener('click', () => { if (location.hash === link.hash) openPoint(); });
  });
  byId('copy-key').onclick = async () => {
    stop();
    update();
    const key = slider.value;
    const url = new URL(location.href);
    url.hash = 'k='+key;
    try {
      await navigator.clipboard.writeText(url.href);
      status.textContent = 'Copied link for k = '+key;
    } catch {
      status.textContent = 'Copy this link for k = '+key;
      fallback.value = url.href;
      fallback.hidden = false;
      fallback.select();
    }
  };
  build.onclick = () => {
    if (timer) stop();
    else {
      if (+slider.value===251) selectKey(1);
      timer = setInterval(() => {
        slider.stepUp();
        if (+slider.value===251) stop();
        update();
      },100);
    }
    update();
  };
  if (!openPoint()) update();
})();
