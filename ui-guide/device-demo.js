(() => {
  const scene = document.querySelector('.device-demo-scene');
  const canvas = scene.querySelector('.device-demo-canvas');
  const frame = document.querySelector('#device-demo-frame');
  // Map the 720 px interface to the photographed screen's four corners.
  const source = [[0, 0], [720, 0], [720, 720], [0, 720]];
  const target = [[367, 280], [885, 272], [928, 794], [394, 812]];
  const rows = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = source[i], [u, v] = target[i];
    rows.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    rows.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }
  for (let column = 0; column < 8; column++) {
    let pivot = column;
    for (let row = column + 1; row < 8; row++) if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column])) pivot = row;
    [rows[column], rows[pivot]] = [rows[pivot], rows[column]];
    const divisor = rows[column][column];
    for (let j = column; j < 9; j++) rows[column][j] /= divisor;
    for (let row = 0; row < 8; row++) {
      if (row === column) continue;
      const factor = rows[row][column];
      for (let j = column; j < 9; j++) rows[row][j] -= factor * rows[column][j];
    }
  }
  const [a, b, c, d, e, f, g, h] = rows.map(row => row[8]);
  frame.style.transform = `matrix3d(${[a, d, 0, g, b, e, 0, h, 0, 0, 1, 0, c, f, 0, 1].join(',')})`;
  new ResizeObserver(() => { canvas.style.transform = `scale(${scene.clientWidth / 1000}) translate(-140px, -170px)`; }).observe(scene);
  document.querySelectorAll('[data-device-page]').forEach(button => {
    button.addEventListener('click', () => {
      const route = { indoor: '', outdoor: '#outdoor', settings: '#settings', orbit: '#screensaver', horizon: '&sky=day&weather=few-clouds#horizon', flip: '#flip' }[button.dataset.devicePage];
      frame.src = '../device.html?ui=20261202-metric-icons&embed=1&device=' + Date.now() + route;
      document.querySelectorAll('[data-device-page]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    });
  });
})();
