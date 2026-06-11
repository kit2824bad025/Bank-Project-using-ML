// ---- Feature Importance Chart ----
const featureCtx = document.getElementById('featureChart').getContext('2d');
const features = ['duration','month','age','day','contact','job','housing','campaign','education','marital','loan','default','pdays','poutcome'];
const importances = [41.27,12.22,11.32,10.08,5.99,4.86,3.70,3.66,2.87,2.34,1.37,0.30,0.00,0.00];
const barColors = importances.map(v => v > 20 ? '#10b981' : v > 10 ? '#3b82f6' : v > 5 ? '#8b5cf6' : '#475569');

new Chart(featureCtx, {
  type: 'bar',
  data: {
    labels: features,
    datasets: [{
      label: 'Importance (%)',
      data: importances,
      backgroundColor: barColors,
      borderRadius: 6,
      borderSkipped: false,
    }]
  },
  options: {
    indexAxis: 'y',
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: ctx => ` ${ctx.parsed.x.toFixed(2)}%`
        }
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255,255,255,0.05)' },
        ticks: { color: '#64748b', font: { size: 11 }, callback: v => v + '%' },
        border: { color: 'transparent' }
      },
      y: {
        grid: { display: false },
        ticks: { color: '#94a3b8', font: { size: 12 } },
        border: { color: 'transparent' }
      }
    }
  }
});

// ---- Gauge Chart ----
let gaugeChart = null;

function drawGauge(pct) {
  const ctx = document.getElementById('gaugeChart').getContext('2d');
  if (gaugeChart) gaugeChart.destroy();

  const angle = Math.PI * (pct / 100);
  const greenVal = pct;
  const grayVal = 100 - pct;

  gaugeChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [greenVal, grayVal, 100],
        backgroundColor: [
          pct >= 50 ? '#10b981' : '#ef4444',
          '#1e2535',
          'transparent'
        ],
        borderWidth: 0,
        circumference: 180,
        rotation: 270,
      }]
    },
    options: {
      responsive: false,
      cutout: '72%',
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false },
      }
    },
    plugins: [{
      id: 'gauge-text',
      afterDraw(chart) {
        const { ctx, width, height } = chart;
        ctx.save();
        ctx.font = 'bold 22px Segoe UI';
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(pct.toFixed(1) + '%', width / 2, height - 8);
        ctx.font = '11px Segoe UI';
        ctx.fillStyle = '#64748b';
        ctx.fillText('confidence', width / 2, height + 4);
        ctx.restore();
      }
    }]
  });
}

// ---- Prediction Form ----
document.getElementById('predictForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const btn = document.getElementById('predictBtn');
  btn.classList.add('loading');
  btn.innerHTML = '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg> Running...';

  const form = new FormData(this);
  const data = {};
  const ids = ['age','job','marital','education','default','housing','loan','contact','day','month','duration','campaign','pdays','poutcome'];
  ids.forEach(id => { data[id] = document.getElementById(id).value; });

  try {
    const res = await fetch('/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();

    if (result.success) {
      showResult(result);
    } else {
      alert('Prediction error: ' + result.error);
    }
  } catch (err) {
    alert('Network error. Make sure Flask is running.');
  } finally {
    btn.classList.remove('loading');
    btn.innerHTML = '<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg> Run Prediction';
  }
});

function showResult(result) {
  document.getElementById('resultPlaceholder').style.display = 'none';
  const content = document.getElementById('resultContent');
  content.style.display = 'block';

  const badge = document.getElementById('resultBadge');
  badge.textContent = result.prediction === 1 ? '✓ Positive' : '✗ Negative';
  badge.className = 'result-badge ' + (result.prediction === 1 ? 'yes' : 'no');

  document.getElementById('resultLabel').textContent = result.label;
  document.getElementById('resultConf').textContent = `Confidence: ${result.confidence}%`;

  // Animate bars
  setTimeout(() => {
    const yBar = document.getElementById('probYesBar');
    const nBar = document.getElementById('probNoBar');
    yBar.style.width = result.prob_yes + '%';
    nBar.style.width = result.prob_no + '%';
  }, 50);

  document.getElementById('probYes').textContent = result.prob_yes + '%';
  document.getElementById('probNo').textContent = result.prob_no + '%';

  drawGauge(result.confidence);

  // Scroll to result on mobile
  if (window.innerWidth < 900) {
    document.getElementById('resultCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}
