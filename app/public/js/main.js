/* Petrol Prices Dashboard */
(function () {
  'use strict';

  let trendChart = null;

  async function fetchJSON(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  function diffBadge(current, previous, el) {
    if (!el || previous == null || current == null) return;
    const d = (current - previous).toFixed(2);
    if (Math.abs(d) < 0.01) {
      el.textContent = '— no change';
      el.className = 'fuel-diff flat';
    } else if (d > 0) {
      el.textContent = `▲ ₹${d} vs yesterday`;
      el.className = 'fuel-diff up';
    } else {
      el.textContent = `▼ ₹${Math.abs(d)} vs yesterday`;
      el.className = 'fuel-diff down';
    }
  }

  async function loadHero(latest) {
    const delhi = latest.find(c => c.city === 'Delhi');
    if (!delhi) return;

    const heroPetrol = document.getElementById('hero-petrol');
    const heroDiesel = document.getElementById('hero-diesel');
    if (heroPetrol) heroPetrol.textContent = delhi.petrol != null ? delhi.petrol.toFixed(2) : '—';
    if (heroDiesel) heroDiesel.textContent = delhi.diesel != null ? delhi.diesel.toFixed(2) : '—';

    // Load yesterday's Delhi prices for diff
    try {
      const history = await fetchJSON('/api/v1/prices/history?city=Delhi&days=2');
      const dates = [...new Set(history.map(r => r.price_date))].sort();
      if (dates.length >= 2) {
        const yesterday = dates[dates.length - 2];
        const yRows = history.filter(r => r.price_date === yesterday);
        const yPetrol = yRows.find(r => r.fuel_type === 'petrol');
        const yDiesel = yRows.find(r => r.fuel_type === 'diesel');
        diffBadge(delhi.petrol, yPetrol?.price_inr, document.getElementById('hero-petrol-diff'));
        diffBadge(delhi.diesel, yDiesel?.price_inr, document.getElementById('hero-diesel-diff'));
      }
    } catch (_) {}
  }

  function renderCityGrid(latest) {
    const grid = document.getElementById('city-grid');
    if (!grid) return;

    if (!latest.length) {
      grid.innerHTML = '<div class="loading-msg">No price data yet. Trigger a scrape via POST /api/v1/prices/scrape</div>';
      return;
    }

    grid.innerHTML = latest.map(c => `
      <div class="city-card">
        <div class="city-name">${c.city}</div>
        <div class="city-state">${c.state}</div>
        <div class="city-prices">
          <div class="city-price-item petrol">
            <div class="label">Petrol</div>
            ${c.petrol != null
              ? `<div class="value">₹${Number(c.petrol).toFixed(2)}</div>`
              : '<div class="no-data">—</div>'}
          </div>
          <div class="city-price-item diesel">
            <div class="label">Diesel</div>
            ${c.diesel != null
              ? `<div class="value">₹${Number(c.diesel).toFixed(2)}</div>`
              : '<div class="no-data">—</div>'}
          </div>
        </div>
      </div>
    `).join('');
  }

  async function loadTrendChart() {
    const trend = await fetchJSON('/api/v1/prices/trend');
    const canvas = document.getElementById('trend-chart');
    if (!canvas || !trend.length) return;

    const labels = trend.map(t => t.date);
    const petrolData = trend.map(t => t.avg_petrol);
    const dieselData = trend.map(t => t.avg_diesel);

    if (trendChart) trendChart.destroy();

    trendChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Petrol (avg ₹/L)',
            data: petrolData,
            borderColor: '#f59e0b',
            backgroundColor: 'rgba(245,158,11,0.1)',
            tension: 0.3,
            fill: true,
            pointRadius: 3,
          },
          {
            label: 'Diesel (avg ₹/L)',
            data: dieselData,
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59,130,246,0.1)',
            tension: 0.3,
            fill: true,
            pointRadius: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: '#8b90a8', font: { size: 12 } } },
          tooltip: { backgroundColor: '#1a1d27', borderColor: '#2e3347', borderWidth: 1 },
        },
        scales: {
          x: {
            ticks: { color: '#8b90a8', maxTicksLimit: 8, font: { size: 11 } },
            grid: { color: '#2e3347' },
          },
          y: {
            ticks: { color: '#8b90a8', font: { size: 11 }, callback: v => '₹' + v },
            grid: { color: '#2e3347' },
          },
        },
      },
    });
  }

  function setLastUpdated(latest) {
    const el = document.getElementById('last-updated');
    if (!el || !latest.length) return;
    const date = latest[0].date;
    el.textContent = 'Updated ' + date;
  }

  async function loadAll() {
    const btn = document.getElementById('refresh-btn');
    if (btn) btn.classList.add('spinning');

    try {
      const latest = await fetchJSON('/api/v1/prices/latest');
      setLastUpdated(latest);
      await loadHero(latest);
      renderCityGrid(latest);
      await loadTrendChart();
    } catch (err) {
      console.error('Failed to load prices:', err);
    } finally {
      if (btn) btn.classList.remove('spinning');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadAll();
    document.getElementById('refresh-btn')?.addEventListener('click', loadAll);
  });
})();
