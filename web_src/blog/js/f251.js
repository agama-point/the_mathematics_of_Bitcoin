// F251 presentation; arithmetic is shared through AgamaMath in agama_functions.js.
(function () {
  'use strict';
  var math = window.AgamaMath;
  var app = document.querySelector('[data-f251]');
  if (!app || !math) return;
  var curve = { p: 251, a: 0, b: 7 };
  var points = math.points(curve);
  var G = [10, 76], sequence, lastAddition;
  function el(id) { return document.getElementById(id); }
  function format(point) { return point === null ? 'O' : '(' + point.join(', ') + ')'; }
  function key(point) { return point === null ? 'O' : point.join(','); }
  function parse(value) { return value === 'O' ? null : value.split(',').map(Number); }
  function option(point) {
    var node = document.createElement('option');
    node.value = key(point); node.textContent = format(point); return node;
  }
  function cell(row, value) {
    var node = document.createElement('td'); node.textContent = value; row.appendChild(node);
  }
  [el('f251-base'), el('f251-p'), el('f251-q')].forEach(function (select, index) {
    if (index) select.appendChild(option(null));
    points.forEach(function (point) { select.appendChild(option(point)); });
    select.value = key(G);
  });

  function updateInverse() {
    var a = Number(el('f251-inverse').value), result = math.inverseTrace(a, 251);
    el('f251-inverse-value').textContent = a;
    if (result.inverse === null) {
      el('f251-inverse-result').textContent = '0 has no multiplicative inverse: 0 × b is always 0, never 1.';
      el('f251-euclid').textContent = 'Division by zero is undefined in F251.';
    } else {
      var product = a * result.inverse;
      el('f251-inverse-result').textContent = a + '⁻¹ = ' + result.inverse + ' (mod 251):  ' + a + ' × ' + result.inverse + ' = ' + product + ' = ' + ((product - 1) / 251) + ' × 251 + 1';
      el('f251-euclid').textContent = result.steps.map(function (step) {
        return step.dividend + ' = ' + step.quotient + ' × ' + step.divisor + ' + ' + step.remainder;
      }).join('\n') + '\n\n1 = (' + result.coefficient + ') × ' + a + ' + (' + result.modulusCoefficient + ') × 251';
    }
    el('f251-inverse-table').textContent = '';
    for (var value = 1; value < 251; value++) {
      var inverse = math.inverse(value, 251), row = document.createElement('tr');
      if (value === a) row.className = 'is-current';
      cell(row, value); cell(row, inverse); cell(row, value + ' × ' + inverse + ' ≡ 1');
      el('f251-inverse-table').appendChild(row);
    }
  }

  function drawGrid(k) {
    var visited = sequence.slice(1, k + 1).map(key);
    var current = key(sequence[k]);
    var svg = '<svg viewBox="0 0 550 550" role="group" aria-label="All 251 finite points on the curve over F251. Choose a point as the base.">';
    for (var i = 0; i <= 250; i += 25) {
      var x = 45 + i * 1.856, y = 505 - i * 1.856;
      svg += '<path class="f17-grid-line" d="M' + x + ' 41V505M45 ' + y + 'H509"/>';
      svg += '<text class="f17-tick" x="' + x + '" y="526" text-anchor="middle">' + i + '</text>';
      svg += '<text class="f17-tick" x="32" y="' + (y + 4) + '" text-anchor="end">' + i + '</text>';
    }
    if (el('f251-lines').checked && k > 1) {
      // The identity has no grid coordinates, so the path ends at the last finite point.
      var path = sequence.slice(1, Math.min(k + 1, sequence.length - 1)).map(function (p) {
        return (45 + p[0] * 1.856) + ',' + (505 - p[1] * 1.856);
      });
      svg += '<g pointer-events="none" aria-hidden="true" fill="none" stroke="var(--accent)" stroke-linejoin="round">';
      svg += '<polyline points="' + path.join(' ') + '" stroke-opacity=".38" stroke-width="1.3"/>';
      if (sequence[k] !== null) {
        svg += '<polyline points="' + path.slice(-2).join(' ') + '" stroke-width="2.6"/>';
      }
      svg += '</g>';
    }
    points.forEach(function (point) {
      var id = key(point), classes = 'f17-point';
      if (visited.indexOf(id) !== -1) classes += ' is-visited';
      if (id === key(G)) classes += ' is-base';
      if (id === current) classes += ' is-selected';
      svg += '<g class="' + classes + '" data-point="' + id + '" role="button" tabindex="0" aria-label="Use ' + format(point) + ' as base point" aria-pressed="' + (id === key(G)) + '">';
      svg += '<title>' + format(point) + '</title>';
      svg += '<circle class="f17-target" cx="' + (45 + point[0] * 1.856) + '" cy="' + (505 - point[1] * 1.856) + '" r="5"/>';
      svg += '<circle class="f17-dot" cx="' + (45 + point[0] * 1.856) + '" cy="' + (505 - point[1] * 1.856) + '" r="2.7"/></g>';
    });
    svg += '<text class="f17-tick" x="540" y="527">x</text><text class="f17-tick" x="30" y="24">y</text></svg>';
    el('f251-grid').innerHTML = svg;
  }

  function updateWalk() {
    var k = Number(el('f251-step').value), order = sequence.length - 1;
    el('f251-step-value').textContent = k;
    el('f251-walk-result').textContent = k + 'G = ' + format(sequence[k]);
    el('f251-order').textContent = 'Base G = ' + format(G) + ' · order ' + order + ' · ' + order + ' distinct group elements in this cycle';
    el('f251-identity').textContent = sequence[k] === null ? 'Current point: O — the identity, outside the coordinate grid.' : 'O is the identity point. It has no (x, y) coordinate.';
    el('f251-bits').textContent = order === 252 ? 'Full cycle: 251 nonzero scalars, stored in eight bits; not 256 valid secrets.' : 'This base generates a subgroup of order ' + order + '. Other curve points remain visible outside that cycle.';
    el('f251-multiples').textContent = '';
    for (var i = 0; i <= order; i++) {
      var row = document.createElement('tr');
      if (i === k) row.className = 'is-current';
      cell(row, i); cell(row, format(sequence[i]));
      cell(row, i === 0 ? 'Identity' : i === order ? 'Identity again' : 'Non-identity');
      el('f251-multiples').appendChild(row);
    }
    el('f251-prev').disabled = k <= Number(el('f251-step').min);
    el('f251-next').disabled = k >= Number(el('f251-step').max);
    drawGrid(k);
  }

  function setBase(point) {
    G = point; sequence = math.multiples(G, curve);
    el('f251-base').value = key(G);
    el('f251-x').value = G[0]; el('f251-y').value = G[1];
    el('f251-point-error').textContent = '';
    el('f251-step').min = 0;
    el('f251-step').max = sequence.length - 1;
    el('f251-step').value = Math.max(0, Math.min(sequence.length - 1, Number(el('f251-step').value)));
    updateWalk();
  }

  function updateAddition() {
    var P = parse(el('f251-p').value), Q = parse(el('f251-q').value);
    var details = math.addDetails(P, Q, curve);
    lastAddition = details;
    el('f251-add-result').textContent = format(P) + ' + ' + format(Q) + ' = ' + format(details.result);
    el('f251-inspect-inverse').disabled = details.inverse === undefined;
    var lines = [];
    if (details.kind === 'identity') {
      lines.push('O + P = P. The identity leaves the other point unchanged.');
    } else if (details.kind === 'vertical') {
      lines.push('The points have the same x and opposite y (mod 251).', 'Their sum is O; no division by zero is performed.', 'This also covers doubling a point with y = 0.');
    } else {
      lines.push(details.kind === 'doubling' ? 'Doubling: λ = (3x₁² + 0) × (2y₁)⁻¹ mod 251' : 'Addition: λ = (y₂ − y₁) × (x₂ − x₁)⁻¹ mod 251');
      lines.push('Numerator mod 251 = ' + details.numerator, 'Denominator mod 251 = ' + details.denominator,
        details.denominator + '⁻¹ mod 251 = ' + details.inverse,
        'λ = ' + details.numerator + ' × ' + details.inverse + ' mod 251 = ' + details.slope,
        'x₃ = (' + details.slope + '² − ' + P[0] + ' − ' + Q[0] + ') mod 251 = ' + details.result[0],
        'y₃ = (' + details.slope + ' × (' + P[0] + ' − ' + details.result[0] + ') − ' + P[1] + ') mod 251 = ' + details.result[1],
        'Curve check: y₃² mod 251 = x₃³ + 7 mod 251 = ' + math.mod(details.result[1] ** 2, 251));
    }
    el('f251-add-log').textContent = lines.join('\n');
  }

  el('f251-inverse').addEventListener('input', updateInverse);
  el('f251-base').addEventListener('change', function () { setBase(parse(this.value)); });
  el('f251-coordinates').addEventListener('submit', function (event) {
    event.preventDefault();
    var x = el('f251-x').value, y = el('f251-y').value, point = [Number(x), Number(y)];
    if (x.trim() === '' || y.trim() === '' || !math.onCurve(point, curve)) {
      el('f251-point-error').textContent = 'Choose integer coordinates 0…250 satisfying y² = x³ + 7 (mod 251).'; return;
    }
    setBase(point);
  });
  el('f251-step').addEventListener('input', updateWalk);
  el('f251-lines').addEventListener('change', function () { drawGrid(Number(el('f251-step').value)); });
  el('f251-prev').addEventListener('click', function () { el('f251-step').stepDown(); updateWalk(); });
  el('f251-next').addEventListener('click', function () { el('f251-step').stepUp(); updateWalk(); });
  el('f251-reset').addEventListener('click', function () { el('f251-step').value = 5; setBase([10, 76]); });
  function choosePoint(event) {
    var node = event.target.closest('[data-point]');
    if (!node) return;
    if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault(); setBase(parse(node.dataset.point));
    // The grid is rebuilt after selecting a base; keep keyboard focus usable.
    if (event.type === 'keydown') el('f251-base').focus();
  }
  el('f251-grid').addEventListener('click', choosePoint);
  el('f251-grid').addEventListener('keydown', choosePoint);
  ['f251-p', 'f251-q'].forEach(function (id) { el(id).addEventListener('change', updateAddition); });
  el('f251-double').addEventListener('click', function () { el('f251-q').value = el('f251-p').value; updateAddition(); });
  el('f251-more').addEventListener('click', function () { el('f251-p').value = key(lastAddition.result); el('f251-q').value = key(G); updateAddition(); });
  el('f251-use-current').addEventListener('click', function () { el('f251-p').value = key(sequence[Number(el('f251-step').value)]); updateAddition(); });
  el('f251-inspect-inverse').addEventListener('click', function () {
    el('f251-inverse').value = lastAddition.denominator; updateInverse(); el('f251-inverse').focus();
  });
  updateInverse(); setBase(G); updateAddition();
  app.querySelectorAll('[data-f251-interactive]').forEach(function (node) { node.hidden = false; });
}());
