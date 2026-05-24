/* Petrol Prices Dashboard */
(function () {
  'use strict';

  let trendChart = null;
  let activeTab = 'delhi';
  const panelLoaded = {
    delhi: false,
    news: false,
    analysis: false,
  };

  async function fetchJSON(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanNewsDescription(summary, title) {
    const text = String(summary || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\bhttps?:\/\/\S+/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (text.length > 0) return text;
    return String(title || '').trim();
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

  function formatFxDate(asOf) {
    const date = new Date(asOf);
    if (Number.isNaN(date.getTime())) return 'Source time unavailable';
    const day = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    const time = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
    return `Updated ${day} · ${time} IST`;
  }

  async function loadFxRates() {
    const usdEl = document.getElementById('fx-usd');
    const eurEl = document.getElementById('fx-eur');
    const metaEl = document.getElementById('fx-updated');
    if (!usdEl || !eurEl || !metaEl) return;

    try {
      const fx = await fetchJSON('/api/v1/fx/latest');
      usdEl.textContent = `₹${Number(fx.inrPerUsd).toFixed(2)}`;
      eurEl.textContent = `₹${Number(fx.inrPerEur).toFixed(2)}`;
      metaEl.textContent = formatFxDate(fx.asOf);
    } catch (err) {
      console.error('Failed to load FX rates:', err);
      usdEl.textContent = '₹—';
      eurEl.textContent = '₹—';
      metaEl.textContent = 'Rates unavailable';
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
      <article class="city-card">
        <header class="city-card-head">
          <h3 class="city-name">${c.city}</h3>
          <p class="city-state">${c.state}</p>
        </header>
        <div class="city-prices">
          <div class="city-fuel petrol">
            <span class="city-fuel-label">Petrol</span>
            ${c.petrol != null
              ? `<span class="city-fuel-value">₹${Number(c.petrol).toFixed(2)}</span>`
              : '<span class="city-fuel-value muted">—</span>'}
          </div>
          <div class="city-fuel diesel">
            <span class="city-fuel-label">Diesel</span>
            ${c.diesel != null
              ? `<span class="city-fuel-value">₹${Number(c.diesel).toFixed(2)}</span>`
              : '<span class="city-fuel-value muted">—</span>'}
          </div>
        </div>
      </article>
    `).join('');
  }

  async function loadTrendChart() {
    const statusEl = document.getElementById('trend-status');
    const canvas = document.getElementById('trend-chart');
    if (!canvas) return;

    if (statusEl) statusEl.textContent = '';

    let trend = [];
    try {
      trend = await fetchJSON('/api/v1/prices/trend');
    } catch (err) {
      if (trendChart) {
        trendChart.destroy();
        trendChart = null;
      }
      if (statusEl) statusEl.textContent = 'Could not load trend data right now.';
      throw err;
    }

    if (!trend.length) {
      if (trendChart) {
        trendChart.destroy();
        trendChart = null;
      }
      if (statusEl) statusEl.textContent = 'No trend data available yet. Run a scrape and refresh.';
      return;
    }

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

  async function loadDelhiPanel(force) {
    if (panelLoaded.delhi && !force) return;
    const fxPromise = loadFxRates();
    try {
      const latest = await fetchJSON('/api/v1/prices/latest');
      setLastUpdated(latest);
      await loadHero(latest);
      renderCityGrid(latest);
      await fxPromise;
      panelLoaded.delhi = true;
    } catch (err) {
      console.error('Failed to load prices:', err);
      const grid = document.getElementById('city-grid');
      if (grid) {
        grid.innerHTML = '<div class="loading-msg">Failed to load Delhi dashboard data.</div>';
      }
    } finally {
      try {
        await loadTrendChart();
      } catch (trendErr) {
        console.error('Failed to load trend chart:', trendErr);
      }
    }
  }

  function renderNews(news) {
    const summaryEl = document.getElementById('news-reason-summary');
    const listEl = document.getElementById('news-list');
    if (!summaryEl || !listEl) return;

    if (!news.length) {
      summaryEl.innerHTML = '<div class="loading-msg">No news found yet. Trigger POST /api/v1/news/ingest.</div>';
      listEl.innerHTML = '';
      return;
    }

    const reasonCounts = {};
    const directionCounts = { increase: 0, decrease: 0, neutral: 0 };

    for (const article of news) {
      directionCounts[article.impact_direction] += 1;
      for (const tag of article.reason_tags || []) {
        reasonCounts[tag] = (reasonCounts[tag] || 0) + 1;
      }
    }

    const topReasons = Object.entries(reasonCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    summaryEl.innerHTML = `
      <article class="pill-card">
        <div class="pill-card-label">Price Up Drivers</div>
        <div class="pill-card-value">${directionCounts.increase}</div>
      </article>
      <article class="pill-card">
        <div class="pill-card-label">Price Down Drivers</div>
        <div class="pill-card-value">${directionCounts.decrease}</div>
      </article>
      <article class="pill-card">
        <div class="pill-card-label">Top Reason</div>
        <div class="pill-card-value">${topReasons[0] ? escapeHtml(topReasons[0][0]) : '—'}</div>
      </article>
    `;

    listEl.innerHTML = news
      .map((article) => {
        const description = cleanNewsDescription(article.summary, article.title);

        return `
          <a class="news-item news-item-link" href="${escapeHtml(article.url)}" rel="noopener noreferrer">
            <p class="news-summary">${escapeHtml(description)}</p>
          </a>
        `;
      })
      .join('');
  }

  async function loadNewsPanel(force) {
    if (panelLoaded.news && !force) return;
    try {
      const news = await fetchJSON('/api/v1/news/latest?limit=30');
      renderNews(news);
      panelLoaded.news = true;
    } catch (err) {
      console.error('Failed to load news:', err);
      const summaryEl = document.getElementById('news-reason-summary');
      const listEl = document.getElementById('news-list');
      if (summaryEl) summaryEl.innerHTML = '<div class="loading-msg">Failed to load news summary.</div>';
      if (listEl) listEl.innerHTML = '<div class="loading-msg">Failed to load news list.</div>';
    }
  }

  function formatSigned(value, suffix) {
    if (value == null) return '—';
    const sign = value > 0 ? '+' : '';
    return `${sign}${Number(value).toFixed(2)}${suffix}`;
  }

  function renderAnalysis(summary) {
    const analysisGrid = document.getElementById('analysis-grid');
    const ethanolEl = document.getElementById('analysis-ethanol');
    if (!analysisGrid || !ethanolEl) return;

    const reasonEntries = Object.entries(summary.driverBreakdown.reasons || {})
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2);
    const topReasonText = reasonEntries.map((entry) => `${entry[0]} (${entry[1]})`).join(', ') || '—';

    const economyCards = (summary.economyHighlights || [])
      .map((metric) => {
        return `
          <article class="analysis-card">
            <h3 class="analysis-card-title">${escapeHtml(metric.metric_name)}</h3>
            <div class="analysis-card-value">${escapeHtml(Number(metric.metric_value).toFixed(2))}${escapeHtml(metric.metric_unit)}</div>
            <p class="analysis-card-sub">Period ${escapeHtml(metric.period)} · ${escapeHtml(metric.source)}</p>
          </article>
        `;
      })
      .join('');

    analysisGrid.innerHTML = `
      <article class="analysis-card">
        <h3 class="analysis-card-title">${escapeHtml(summary.city)} petrol change (${summary.days}d)</h3>
        <div class="analysis-card-value">${formatSigned(summary.cityPriceChange.petrol, ' ₹/L')}</div>
        <p class="analysis-card-sub">Diesel: ${formatSigned(summary.cityPriceChange.diesel, ' ₹/L')}</p>
      </article>
      <article class="analysis-card">
        <h3 class="analysis-card-title">National slope per day</h3>
        <div class="analysis-card-value">${formatSigned(summary.nationalTrendSlope.petrolPerDay, ' ₹/L')}</div>
        <p class="analysis-card-sub">Diesel: ${formatSigned(summary.nationalTrendSlope.dieselPerDay, ' ₹/L')}</p>
      </article>
      <article class="analysis-card">
        <h3 class="analysis-card-title">News pressure split</h3>
        <div class="analysis-card-value">${summary.driverBreakdown.increase}:${summary.driverBreakdown.decrease}</div>
        <p class="analysis-card-sub">Top reasons: ${escapeHtml(topReasonText)}</p>
      </article>
      ${economyCards}
    `;

    const ethanolRows = (summary.ethanolHighlights || [])
      .map((row) => {
        return `
          <tr>
            <td>${escapeHtml(row.state)}</td>
            <td>${escapeHtml(row.period)}</td>
            <td>${escapeHtml(Number(row.blend_percent).toFixed(2))}%</td>
            <td>${escapeHtml(Number(row.volume_ml).toFixed(1))}</td>
          </tr>
        `;
      })
      .join('');

    ethanolEl.innerHTML = `
      <h3 class="ethanol-title">Ethanol blending snapshot (national + states)</h3>
      <table class="ethanol-table">
        <thead>
          <tr>
            <th>State</th>
            <th>Period</th>
            <th>Blend %</th>
            <th>Volume (ML)</th>
          </tr>
        </thead>
        <tbody>
          ${ethanolRows || '<tr><td colspan="4">No ethanol data available.</td></tr>'}
        </tbody>
      </table>
    `;
  }

  async function loadAnalysisPanel(force) {
    if (panelLoaded.analysis && !force) return;
    try {
      const summary = await fetchJSON('/api/v1/analysis/summary?city=Delhi&days=30');
      renderAnalysis(summary);
      panelLoaded.analysis = true;
    } catch (err) {
      console.error('Failed to load analysis:', err);
      const analysisGrid = document.getElementById('analysis-grid');
      const ethanolEl = document.getElementById('analysis-ethanol');
      if (analysisGrid) analysisGrid.innerHTML = '<div class="loading-msg">Failed to load analysis.</div>';
      if (ethanolEl) ethanolEl.innerHTML = '<div class="loading-msg">Failed to load ethanol insights.</div>';
    }
  }

  async function loadTab(tab, force) {
    if (tab === 'delhi') return loadDelhiPanel(force);
    if (tab === 'news') return loadNewsPanel(force);
    if (tab === 'analysis') return loadAnalysisPanel(force);
  }

  function setActiveTab(tab) {
    activeTab = tab;
    document.querySelectorAll('[data-tab-btn]').forEach((el) => {
      el.classList.toggle('is-active', el.getAttribute('data-tab-btn') === tab);
    });
    document.querySelectorAll('[data-tab-panel]').forEach((panel) => {
      const isActive = panel.getAttribute('data-tab-panel') === tab;
      panel.classList.toggle('is-active', isActive);
      panel.hidden = !isActive;
    });
    loadTab(tab, false).catch((err) => console.error(`Failed to load ${tab} panel:`, err));
  }

  async function refreshActivePanel() {
    const btn = document.getElementById('refresh-btn');
    if (btn) btn.classList.add('spinning');

    try {
      await loadTab(activeTab, true);
    } finally {
      if (btn) btn.classList.remove('spinning');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-tab-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab-btn');
        if (!tab) return;
        setActiveTab(tab);
      });
    });
    setActiveTab('delhi');
    document.getElementById('refresh-btn')?.addEventListener('click', refreshActivePanel);
  });
})();
