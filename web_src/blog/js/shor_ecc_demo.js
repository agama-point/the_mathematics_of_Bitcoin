(function () {
  "use strict";

  var demo = document.querySelector("[data-ecc-demo]");
  if (!demo) return;

  var secret = demo.querySelector("[name=secret]");
  var frequency = demo.querySelector("[name=frequency]");
  var points = [null, [5, 1], [6, 3], [10, 6], [3, 1], [9, 16],
    [16, 13], [0, 6], [13, 7], [7, 6], [7, 11], [13, 10],
    [0, 11], [16, 4], [9, 1], [3, 16], [10, 11], [6, 14], [5, 16]];

  function update() {
    var d = Number(secret.value);
    var u = Number(frequency.value);
    var v = d * u % 19;
    var inverse = 1;
    while (u * inverse % 19 !== 1) inverse++;

    demo.querySelector("[data-secret-value]").textContent = d;
    demo.querySelector("[data-frequency-value]").textContent = u;
    demo.querySelector("[data-public-point]").textContent = "Q = " + d + "G = (" + points[d].join(", ") + ")";
    demo.querySelector("[data-fourier-pair]").textContent = "(u, v) = (" + u + ", " + v + ")";
    demo.querySelector("[data-recovered]").textContent = "d = " + v + " × " + inverse + " mod 19 = " + (v * inverse % 19);

    // The zero coset contains (a,b) with a + d*b = 0 modulo 19.
    var body = demo.querySelector("tbody");
    body.textContent = "";
    for (var b = 0; b < 6; b++) {
      var a = (19 - d * b % 19) % 19;
      var row = document.createElement("tr");
      [a, b, (a + d * b) % 19, "O"].forEach(function (value) {
        var cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });
      body.appendChild(row);
    }
  }

  secret.addEventListener("input", update);
  frequency.addEventListener("input", update);
  update();
  demo.hidden = false;
}());
