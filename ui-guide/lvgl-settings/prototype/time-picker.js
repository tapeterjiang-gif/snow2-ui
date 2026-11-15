window.snowTimePicker = {
  render(label, name, value) {
    const parts = /^\d{2}:\d{2}$/.test(value) ? value.split(':').map(Number) : [0, 0];
    const columns = [24, 60].map((count, column) => {
      const unit = column === 0 ? '小时' : '分钟';
      const options = Array.from({ length: count }, (_, index) => `<div class="time-wheel-value" data-value="${index}" aria-hidden="true">${String(index).padStart(2, '0')}</div>`).join('');
      return `<div class="time-wheel-column"><div class="time-wheel" role="spinbutton" tabindex="0" aria-label="${unit}" aria-valuemin="0" aria-valuemax="${count - 1}" aria-valuenow="${parts[column]}" data-count="${count}">${options}</div><span class="time-wheel-unit" aria-hidden="true">${column === 0 ? '时' : '分'}</span></div>`;
    }).join('');
    return `<div class="time-picker-field"><span class="time-picker-label">${label}</span><input type="hidden" name="${name}" value="${parts.map(part => String(part).padStart(2, '0')).join(':')}"><div class="time-picker">${columns}</div></div>`;
  },
  mount(root) {
    root.querySelectorAll('.time-picker-field').forEach(field => {
      const wheels = [...field.querySelectorAll('.time-wheel')];
      const input = field.querySelector('input');
      function update(wheel) {
        const rowHeight = wheel.firstElementChild.getBoundingClientRect().height;
        if (!rowHeight) return;
        const index = Math.max(0, Math.min(Number(wheel.dataset.count) - 1, Math.round(wheel.scrollTop / rowHeight)));
        wheel.setAttribute('aria-valuenow', String(index));
        [...wheel.children].forEach((row, value) => row.classList.toggle('selected', value === index));
        input.value = wheels.map(item => String(item.getAttribute('aria-valuenow')).padStart(2, '0')).join(':');
      }
      wheels.forEach(wheel => {
        const height = wheel.firstElementChild.getBoundingClientRect().height;
        wheel.scrollTop = Number(wheel.getAttribute('aria-valuenow')) * height;
        update(wheel);
        wheel.addEventListener('scroll', () => update(wheel), { passive: true });
        wheel.addEventListener('click', event => {
          const row = event.target.closest('[data-value]');
          if (row) wheel.scrollTo({ top: Number(row.dataset.value) * wheel.firstElementChild.offsetHeight, behavior: 'smooth' });
        });
        wheel.addEventListener('keydown', event => {
          const delta = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 }[event.key];
          if (delta === undefined && !['Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          const maximum = Number(wheel.dataset.count) - 1;
          const value = event.key === 'Home' ? 0 : event.key === 'End' ? maximum : Number(wheel.getAttribute('aria-valuenow')) + delta;
          wheel.scrollTop = Math.max(0, Math.min(maximum, value)) * wheel.firstElementChild.getBoundingClientRect().height;
          update(wheel);
        });
      });
    });
  }
};

snowTimePicker.renderDate = function(label, name, value) {
  const current = new Date();
  const fallback = [current.getFullYear(), current.getMonth() + 1, current.getDate()];
  const values = /^\d{4}-\d{2}-\d{2}$/.test(value) ? value.split('-').map(Number) : fallback;
  const ranges = [[1900, 2100, '年'], [1, 12, '月'], [1, 31, '日']];
  const columns = ranges.map(([minimum, maximum, unit], column) => {
    const rows = Array.from({ length: maximum - minimum + 1 }, (_, offset) => `<div class="time-wheel-value" data-value="${minimum + offset}" aria-hidden="true">${minimum + offset}</div>`).join('');
    return `<div class="time-wheel-column"><div class="time-wheel" role="spinbutton" tabindex="0" aria-label="${unit}" aria-valuemin="${minimum}" aria-valuemax="${maximum}" aria-valuenow="${values[column]}" data-min="${minimum}">${rows}</div><span class="time-wheel-unit" aria-hidden="true">${unit}</span></div>`;
  }).join('');
  return `<div class="date-picker-field"><span class="time-picker-label">${label}</span><input type="hidden" name="${name}" value="${values.map((v, i) => i ? String(v).padStart(2, '0') : v).join('-')}"><div class="time-picker date-picker">${columns}</div></div>`;
};

snowTimePicker.mountDates = function(root) {
  root.querySelectorAll('.date-picker-field').forEach(field => {
    const wheels = [...field.querySelectorAll('.time-wheel')];
    const input = field.querySelector('input');
    const selected = () => wheels.map(wheel => Number(wheel.getAttribute('aria-valuenow')));
    function synchronize() {
      const [year, month, day] = selected();
      const days = new Date(year, month, 0).getDate();
      const dayWheel = wheels[2];
      dayWheel.setAttribute('aria-valuemax', days);
      [...dayWheel.children].forEach(row => row.hidden = Number(row.dataset.value) > days);
      if (day > days) {
        dayWheel.setAttribute('aria-valuenow', days);
        dayWheel.scrollTop = (days - 1) * dayWheel.firstElementChild.getBoundingClientRect().height;
      }
      wheels.forEach(wheel => [...wheel.children].forEach(row => row.classList.toggle('selected', row.dataset.value === wheel.getAttribute('aria-valuenow'))));
      input.value = selected().map((v, index) => index ? String(v).padStart(2, '0') : v).join('-');
    }
    wheels.forEach(wheel => {
      const rowHeight = () => wheel.firstElementChild.getBoundingClientRect().height;
      const minimum = Number(wheel.dataset.min);
      wheel.scrollTop = (Number(wheel.getAttribute('aria-valuenow')) - minimum) * rowHeight();
      wheel.addEventListener('scroll', () => {
        const value = Math.round(wheel.scrollTop / rowHeight()) + minimum;
        wheel.setAttribute('aria-valuenow', Math.max(minimum, Math.min(Number(wheel.getAttribute('aria-valuemax')), value)));
        synchronize();
      }, { passive: true });
      wheel.addEventListener('click', event => {
        const row = event.target.closest('[data-value]');
        if (row) wheel.scrollTo({ top: (Number(row.dataset.value) - minimum) * rowHeight(), behavior: 'smooth' });
      });
      wheel.addEventListener('keydown', event => {
        const delta = { ArrowUp: -1, ArrowDown: 1, PageUp: -5, PageDown: 5 }[event.key];
        if (delta === undefined && !['Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const maximum = Number(wheel.getAttribute('aria-valuemax'));
        const desired = event.key === 'Home' ? minimum : event.key === 'End' ? maximum : Number(wheel.getAttribute('aria-valuenow')) + delta;
        const value = Math.max(minimum, Math.min(maximum, desired));
        wheel.setAttribute('aria-valuenow', value);
        wheel.scrollTop = (value - minimum) * rowHeight();
        synchronize();
      });
    });
    synchronize();
  });
};
