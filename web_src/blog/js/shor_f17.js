// Exact-group teaching calculation. Cosets are enumerated classically, not on a quantum processor.
(function () {
  'use strict';
  var math = window.AgamaMath, app = document.querySelector('[data-shor-toy]');
  if (!app || !math) return;
  var curve, G, n, multiples, lookup, Q, coset, active, saved = [], candidates;
  function el(id) { return document.getElementById('sh-' + id); }
  function key(P) { return P === null ? 'O' : P.join(','); }
  function format(P) { return P === null ? 'O' : '(' + P.join(', ') + ')'; }
  function row(body, values) {
    var tr = document.createElement('tr');
    values.forEach(function (value) { var td = document.createElement('td'); td.textContent = value; tr.appendChild(td); });
    body.appendChild(tr);
  }
  function allScalars() { return Array.from({ length: n }, function (_, i) { return i; }); }
  function constraint(u, v) {
    var g = math.inverseTrace(u, n).gcd, modulus = n / g;
    if (v % g !== 0) return null;
    var residue = modulus === 1 ? 0 : math.mod(v / g * math.inverse(u / g, modulus), modulus);
    return { u: u, v: v, gcd: g, modulus: modulus, residue: residue };
  }
  function describe(sample) {
    return sample.modulus === 1 ? 'No constraint' : 'd ≡ ' + sample.residue + ' (mod ' + sample.modulus + ')';
  }
  function drawSpectrum(probabilities, peak) {
    var barWidth = 640 / n;
    var svg = '<svg viewBox="0 0 700 220" role="img" aria-label="Conditional Fourier probabilities for the chosen u. Only v = ' + peak + ' survives, with probability 1.">';
    svg += '<path d="M35 15V180H675" fill="none" stroke="currentColor"/>';
    probabilities.forEach(function (probability, v) {
      var height = probability * 155;
      svg += '<rect x="' + (35 + v * barWidth) + '" y="' + (180 - height) + '" width="' + Math.max(.8, barWidth * .85) + '" height="' + height + '" fill="var(--accent)"><title>v = ' + v + ': ' + probability.toFixed(8) + '</title></rect>';
    });
    svg += '<text x="8" y="30" fill="currentColor" font-size="13">1</text><text x="35" y="202" fill="currentColor" font-size="13">v = 0</text>';
    svg += '<text x="675" y="202" text-anchor="end" fill="currentColor" font-size="13">' + (n - 1) + '</text>';
    svg += '<text x="350" y="15" text-anchor="middle" fill="currentColor" font-size="13">P(v | chosen u) · peak at v = ' + peak + '</text></svg>';
    el('spectrum').innerHTML = svg;
  }
  function updateFrequency() {
    var u = Number(el('u').value), probabilities = [], peak = 0;
    // Sum exp(2πi(ua+vb)/n) over the actual zero coset. No private scalar is supplied.
    for (var v = 0; v < n; v++) {
      var real = 0, imaginary = 0;
      for (var t = 0; t < n; t++) {
        var phase = 2 * Math.PI * math.mod(u * coset[t][0] + v * coset[t][1], n) / n;
        real += Math.cos(phase); imaginary += Math.sin(phase);
      }
      var probability = (real * real + imaginary * imaginary) / (n * n);
      probabilities.push(probability < 1e-20 ? 0 : probability);
      if (probabilities[v] > probabilities[peak]) peak = v;
    }
    active = constraint(u, peak);
    el('u-value').textContent = u;
    el('pair').textContent = '(u, v) = (' + u + ', ' + peak + ');  ' + u + 'd ≡ ' + peak + ' (mod ' + n + ')';
    el('reduction').textContent = 'gcd(' + u + ', ' + n + ') = ' + active.gcd + '. ' + describe(active) + (active.modulus === 1 ? '. This sample does not narrow the secret.' : '. ' + active.gcd + ' residue(s) remain modulo ' + n + ' from this sample alone.');
    drawSpectrum(probabilities, peak);
  }
  function updateSaved() {
    el('samples').textContent = '';
    candidates = allScalars();
    saved.forEach(function (sample) {
      row(el('samples'), [sample.u, sample.v, sample.gcd, describe(sample)]);
      candidates = candidates.filter(function (d) { return math.mod(d - sample.residue, sample.modulus) === 0; });
    });
    el('candidates').textContent = saved.length === 0 ? 'No samples kept. All ' + n + ' scalar residues remain before applying the public-key check.' : candidates.length + ' candidate(s): ' + candidates.slice(0, 14).join(', ') + (candidates.length > 14 ? ', …' : '') + ' (mod ' + n + ')';
    el('verification').textContent = '';
  }
  function clearSamples() { saved = []; updateSaved(); }
  function usePublic(point) {
    Q = point; coset = [];
    var current = null;
    el('coset').textContent = '';
    for (var b = 0; b < n; b++) {
      var negative = current === null ? null : [current[0], math.mod(-current[1], curve.p)];
      var a = lookup.get(key(negative));
      if (a === undefined) throw new Error('Public point is outside the chosen subgroup.');
      coset.push([a, b]);
      row(el('coset'), [a, b, format(math.add(multiples[a], current, curve))]);
      current = math.add(current, Q, curve);
    }
    el('parameters').textContent = 'Public inputs: p = ' + curve.p + ', G = ' + format(G) + ', n = ' + n + ', Q = ' + format(Q) + '. Coordinates use p; Fourier frequencies and candidate scalars use n.';
    el('error').textContent = '';
    clearSamples(); updateFrequency();
  }
  function setCurve() {
    var p = Number(el('curve').value);
    curve = { p: p, a: 0, b: 7 }; G = p === 17 ? [15, 13] : [10, 76];
    multiples = math.multiples(G, curve); n = multiples.length - 1;
    lookup = new Map();
    multiples.slice(0, n).forEach(function (point, k) { lookup.set(key(point), k); });
    var point = p === 17 ? [10, 15] : [14, 50];
    ['x', 'y'].forEach(function (id, index) { el(id).max = p - 1; el(id).value = point[index]; });
    el('u').max = n - 1; el('u').value = 5;
    usePublic(point);
  }
  el('curve').addEventListener('change', setCurve);
  el('public-form').addEventListener('submit', function (event) {
    event.preventDefault();
    var x = el('x').value, y = el('y').value, point = [Number(x), Number(y)];
    if (x.trim() === '' || y.trim() === '' || !math.onCurve(point, curve)) {
      el('error').textContent = 'Enter integer coordinates 0…' + (curve.p - 1) + ' on y² = x³ + 7 (mod ' + curve.p + ').'; return;
    }
    usePublic(point);
  });
  el('u').addEventListener('input', updateFrequency);
  el('save').addEventListener('click', function () {
    if (!saved.some(function (sample) { return sample.u === active.u && sample.v === active.v; })) saved.push(active);
    updateSaved();
  });
  el('clear').addEventListener('click', clearSamples);
  el('verify').addEventListener('click', function () {
    var matches = candidates.filter(function (d) { return key(multiples[d]) === key(Q); });
    el('verification').textContent = matches.length === 1 ? 'Verified: d = ' + matches[0] + '; ' + matches[0] + 'G = ' + format(Q) + '. Checked ' + candidates.length + ' candidate(s) classically.' : 'No candidate matches Q. Check the samples and parameters.';
  });
  setCurve(); app.hidden = false;
}());
