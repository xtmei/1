const map = L.map('map').setView([48.75, 44.54], 12);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap contributors' }).addTo(map);

const sideFilter = document.getElementById('sideFilter');
const timeline = document.getElementById('timeline');
const dateLabel = document.getElementById('dateLabel');
const unitCard = document.getElementById('unitCard');
const layer = L.layerGroup().addTo(map);
let dataset;

function interpolate(frames, day) {
  const sorted = [...frames].sort((a, b) => a.day - b.day);
  if (day <= sorted[0].day) return sorted[0];
  if (day >= sorted.at(-1).day) return sorted.at(-1);
  for (let i = 0; i < sorted.length - 1; i += 1) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (day >= a.day && day <= b.day) {
      const t = (day - a.day) / (b.day - a.day);
      return { lat: a.lat + (b.lat - a.lat) * t, lng: a.lng + (b.lng - a.lng) * t };
    }
  }
  return sorted[0];
}

function render() {
  const day = Number(timeline.value);
  dateLabel.textContent = `当前日期：1942-11-${String(day).padStart(2, '0')}`;
  layer.clearLayers();

  dataset.landmarks.forEach((l) => {
    L.circleMarker([l.lat, l.lng], { radius: 4, color: '#f2ca5a' }).bindTooltip(l.name).addTo(layer);
  });

  dataset.units
    .filter((u) => sideFilter.value === 'all' || u.side === sideFilter.value)
    .forEach((u) => {
      const p = interpolate(u.keyframes, day);
      const css = u.side === 'Soviet' ? 'marker-soviet' : 'marker-german';
      L.marker([p.lat, p.lng], {
        icon: L.divIcon({ className: '', html: `<span class="${css}">▲</span>` })
      })
        .bindTooltip(u.name)
        .on('click', () => {
          unitCard.innerHTML = `<strong>${u.name}</strong><br>编号: ${u.id}<br>指挥官: ${u.commander}<br>兵力: ${u.strength}`;
        })
        .addTo(layer);
    });
}

async function init() {
  const res = await fetch('data/order_of_battle.json');
  dataset = await res.json();
  sideFilter.addEventListener('change', render);
  timeline.addEventListener('input', render);
  render();
}

init();
