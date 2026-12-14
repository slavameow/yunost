// Прогресс: что открыто. Хранится в localStorage; если хранилище недоступно
// (приватный режим, встроенный браузер), живёт в памяти до закрытия вкладки.
export function emptyProgress() {
  return { punched: false, answered: false, opened: [], muted: false };
}

function normalize(p) {
  if (!p || typeof p !== 'object') return emptyProgress();
  return {
    punched: !!p.punched,
    answered: !!p.answered,
    opened: Array.isArray(p.opened) ? [...new Set(p.opened.filter(d => typeof d === 'string'))] : [],
    muted: !!p.muted,
  };
}

export function createStore(storage, siteId) {
  const key = 'yunost:' + siteId;
  let mem = null;
  return {
    load() {
      try {
        const s = storage && storage.getItem(key);
        if (s) mem = normalize(JSON.parse(s));
      } catch { /* хранилище недоступно или испорчено */ }
      return mem ? normalize(mem) : emptyProgress();
    },
    save(p) {
      mem = normalize(p);
      try {
        if (storage) storage.setItem(key, JSON.stringify(mem));
      } catch { /* остаёмся в памяти */ }
    },
  };
}

export function markOpened(p, date) {
  return p.opened.includes(date) ? p : { ...p, opened: [...p.opened, date] };
}

export function stationCounts(p, station) {
  const opened = station.days.filter(d => p.opened.includes(d.date)).length;
  return { opened, total: station.days.length };
}

export function stationUnlocked(p, story, i) {
  for (let k = 0; k < i; k++) if (stationCounts(p, story.stations[k]).opened === 0) return false;
  return true;
}

export function finaleUnlocked(p, story) {
  return stationUnlocked(p, story, story.stations.length);
}

export function currentStation(p, story) {
  const n = story.stations.length;
  for (let i = 0; i < n; i++) if (stationCounts(p, story.stations[i]).opened === 0) return i;
  return n - 1;
}

export function mapStates(p, story) {
  const cur = currentStation(p, story);
  return story.stations.map((_, i) => (!stationUnlocked(p, story, i) ? 'locked' : i === cur ? 'current' : 'visited'));
}
