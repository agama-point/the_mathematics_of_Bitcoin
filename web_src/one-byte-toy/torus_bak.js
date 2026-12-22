(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const canvas = byId('torus'), ctx = canvas.getContext('2d');
  const slider = byId('point-count'), spin = byId('spin'), build = byId('build');
  const showLines = byId('show-lines');
  const tau = 2 * Math.PI;
  const sequence = window.AgamaMath.multiples([10, 76], {p: 251, a: 0, b: 7});
  // Both parameters are fractions of one full turn. Orthographic camera.
  function surface(u, v) {
    const radius = 1 + .39 * Math.cos(tau * v);
    return [radius * Math.cos(tau * u), radius * Math.sin(tau * u), .39 * Math.sin(tau * v)];
  }
  const points = sequence.slice(1, -1).map(([x,y]) => surface(x/251, y/251));
  const lines = [];
  for (let i = 0; i < 48; i++) {
    lines.push(Array.from({length: 33}, (_, j) => surface(i/48, j/32)));
  }
  for (let i = 0; i < 16; i++) {
    lines.push(Array.from({length: 97}, (_, j) => surface(j/96, i/16)));
  }
  let angle = -.5, tilt = .88, drag = null, timer = null;
  let rotating = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, frame = 0, last = 0, width, height, scale;
  function draw() {
    const a = Math.cos(angle), b = Math.sin(angle), c = Math.cos(tilt), d = Math.sin(tilt);
    function project([x,y,z]) {
      const t = b*x + a*y;
      return [(a*x - b*y)*scale, (c*t - d*z)*scale, (d*t + c*z)/1.39];
    }
    ctx.clearRect(-width/2, -height/2, width, height);
    // Translucent grid keeps points on the far side visible.
    const paths = Array.from({length: 12}, () => new Path2D());
    for (const line of lines) {
      let prev = project(line[0]);
      for (let j = 1; j < line.length; j++) {
        const next = project(line[j]);
        const path = paths[Math.min(11, Math.floor(6 + 2.99*(prev[2]+next[2])))];
        path.moveTo(prev[0],prev[1]);
        path.lineTo(next[0],next[1]);
        prev = next;
      }
    }
    ctx.lineWidth = .85;
    paths.forEach((path, i) => {
      ctx.strokeStyle = 'rgba(125,190,218,' + (.09 + .037*i) + ')';
      ctx.stroke(path);
    });
    const dots = points.slice(0, +slider.value).map(project);
    const latest = dots[dots.length-1];
    // Connect in scalar order before sorting the markers by depth.
    if (showLines.checked && dots.length > 1) {
      const previous = dots[dots.length-2];
      if (dots.length > 2) {
        ctx.beginPath();
        ctx.moveTo(dots[0][0], dots[0][1]);
        for (let i = 1; i < dots.length-1; i++) ctx.lineTo(dots[i][0], dots[i][1]);
        ctx.strokeStyle = 'rgba(255,169,66,' + Math.min(.54, 3/Math.sqrt(dots.length)) + ')';
        ctx.lineWidth = 1;
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(previous[0], previous[1]);
      ctx.lineTo(latest[0], latest[1]);
      ctx.strokeStyle = '#ffe1a8';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    const radius = Math.max(2.4, scale*.019);
    function circle(x,y,r) {
      ctx.beginPath();
      ctx.arc(x,y,r,0,tau);
    }
    for (const [x,y,z] of dots.sort((p,q) => p[2]-q[2])) {
      ctx.fillStyle = 'rgba(255,169,66,' + (.73+.27*z) + ')';
      circle(x,y,radius*(1+.25*z));
      ctx.fill();
    }
    ctx.strokeStyle = ctx.fillStyle = '#fff';
    ctx.lineWidth = 1.6;
    circle(latest[0], latest[1], radius+5);
    ctx.stroke();
    circle(latest[0], latest[1], radius+1);
    ctx.fill();
  }
  function tick(now) {
    frame = 0;
    if (rotating && !drag && last) angle += .00016*Math.min(80, now-last);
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
    const ratio = Math.min(2, devicePixelRatio || 1);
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
  function update() {
    const n = +slider.value;
    byId('total').textContent = n;
    byId('current-point').textContent = n + 'G = (' + sequence[n].join(', ') + ')';
    spin.textContent = rotating ? 'Pause rotation' : 'Start rotation';
    build.textContent = timer ? 'Stop adding' : n === 251 ? 'Replay points' : 'Add points';
    repaint();
  }
  function stop() {
    clearInterval(timer);
    timer = null;
  }
  showLines.onchange = repaint;
  slider.oninput = () => { stop(); update(); };
  spin.onclick = () => { rotating = !rotating; update(); };
  build.onclick = () => {
    if (timer) stop();
    else {
      if (+slider.value === 251) slider.value = 1;
      timer = setInterval(() => {
        slider.stepUp();
        if (+slider.value === 251) stop();
        update();
      }, 100);
    }
    update();
  };
  canvas.onpointerdown = e => {
    if (drag) return;
    canvas.setPointerCapture(e.pointerId);
    drag = e;
  };
  canvas.onpointermove = e => {
    if (drag && drag.pointerId === e.pointerId) {
      angle += (e.clientX-drag.clientX)*.01;
      tilt += (e.clientY-drag.clientY)*.01;
      drag = e;
      repaint();
    }
  };
  canvas.onlostpointercapture = () => { drag = null; repaint(); };
  update();
})();
