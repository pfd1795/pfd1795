import { TEAMS } from './equipos.js';
import { MATCHES, createLeague, isOver, nextRival, parseLeague, pendingMatches, simulate, standings } from './liga.js';

const KEY = 'neon-goal_liga_v1';
const TRAITS = { speed: 'velocidad', strength: 'fuerza', shot: 'tiro', control: 'control' };
const LEVEL_NAMES = { facil: 'Fácil', normal: 'Normal', dificil: 'Difícil' };

const $ = (id) => document.getElementById(id);
const teamOf = (id) => TEAMS.find((team) => team.id === id);

function describe({ name, traits }) {
  const sorted = Object.entries(traits).sort((a, b) => b[1] - a[1]);
  const [best, worst] = [sorted[0], sorted.at(-1)];

  return best[1] === worst[1]
    ? `${name}: equilibrados en todo`
    : `${name}: destacan en ${TRAITS[best[0]]} y flojean en ${TRAITS[worst[0]]}`;
}

function addOption(group, { name, value, text, color = null, checked = false }) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  const chip = document.createElement('span');

  Object.assign(input, { type: 'radio', name, value });
  input.defaultChecked = checked;
  chip.textContent = text;
  if (color) label.style.setProperty('--tono', color);
  label.append(input, chip);
  group.append(label);
}

export function createCover({ onPlay, onPreview, onSelect }) {
  const form = $('portada');
  const start = $('jugar');
  const other = $('otra-liga');
  const chosen = (name) => form.querySelector(`input[name="${name}"]:checked`).value;
  let league = null;
  let renewing = false;
  let blocked = false;
  let damaged = false;
  let worker = null;

  function load() {
    try {
      const text = localStorage.getItem(KEY);

      league = parseLeague(text);
      damaged = text !== null && !league;
    } catch {
      blocked = true;
    }
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(league));
      blocked = false;
    } catch {
      blocked = true;
    }
  }

  const view = () => {
    if (chosen('modo') === 'rapido') return 'rapido';

    return league && !renewing ? 'liga' : 'nueva';
  };

  function showTable() {
    const rows = standings(league);
    const place = rows.findIndex(({ id }) => id === league.team) + 1;
    const waiting = pendingMatches(league).length > 0;

    $('liga-datos').textContent = `${teamOf(league.team).name} · ${LEVEL_NAMES[league.level]}`;
    $('liga-tabla').replaceChildren(...rows.map(({ id, played, won, drawn, lost, scored, received, points }, i) => {
      const row = document.createElement('tr');
      const { name, color } = teamOf(id);
      const difference = scored - received;

      row.style.setProperty('--tono', color);
      row.classList.toggle('liga-propio', id === league.team);
      [i + 1, id === league.team ? `${name} (tú)` : name, played, won, drawn, lost, difference > 0 ? `+${difference}` : difference, points]
        .forEach((value, column) => {
          const cell = document.createElement(column === 1 ? 'th' : 'td');

          if (column === 1) cell.scope = 'row';
          cell.textContent = value;
          row.append(cell);
        });

      return row;
    }));

    if (waiting) $('liga-estado').textContent = 'Se están jugando los demás partidos…';
    else if (!isOver(league)) $('liga-estado').textContent = `Partido ${league.mine.length + 1} de ${MATCHES}`;
    else $('liga-estado').textContent = place === 1 ? '¡Campeón de la liga!' : `Terminaste en el puesto ${place}`;
  }

  function note(now) {
    if (now === 'rapido') return '';
    if (blocked) return 'El navegador no deja guardar: la liga se pierde al cerrar o recargar la página.';
    if (now === 'liga') return '';
    if (damaged) return 'La liga guardada está dañada y no se pudo abrir.';

    return league && !isOver(league) ? 'Al empezar otra se borra la liga en curso.' : '';
  }

  function render() {
    const now = view();
    const mine = chosen('equipo');
    const rival = league && nextRival(league);

    form.dataset.vista = now;
    form.querySelectorAll('[data-en]').forEach((part) => { part.hidden = !part.dataset.en.split(' ').includes(now); });
    form.querySelectorAll('input[name="rival"]').forEach((input) => { input.disabled = input.value === mine; });
    if (chosen('rival') === mine) form.querySelector('input[name="rival"][value="azar"]').checked = true;
    $('rasgos').textContent = describe(teamOf(mine));
    $('liga-nota').textContent = note(now);
    $('liga-nota').hidden = !note(now);
    if (now === 'liga') showTable();

    if (now === 'rapido') start.textContent = 'Jugar';
    else if (now === 'nueva') start.textContent = league && !isOver(league) ? 'Borrar y empezar otra' : 'Empezar liga';
    else start.textContent = rival ? `Jugar contra ${teamOf(rival).name}` : 'Empezar otra liga';

    other.hidden = now === 'rapido' || !league || (now === 'liga' && !rival);
    other.textContent = now === 'liga' ? 'Otra liga' : 'Volver a mi liga';
  }

  function addScore(score) {
    league.others.push(score);
    save();
    render();
  }

  function stopWorker() {
    worker?.terminate();
    worker = null;
  }

  function playOthers() {
    const matches = league ? pendingMatches(league) : [];

    if (worker || !matches.length) return;

    const playHere = () => {
      stopWorker();
      pendingMatches(league).forEach((pair) => addScore(simulate(pair)));
    };

    try {
      worker = new Worker(new URL('./jornada.js', import.meta.url), { type: 'module' });
    } catch {
      playHere();
      return;
    }

    let left = matches.length;

    worker.addEventListener('message', ({ data }) => {
      left -= 1;
      addScore(data);
      if (left) return;

      stopWorker();
      playOthers();
    });
    worker.addEventListener('error', playHere);
    worker.postMessage(matches);
  }

  function startLeague() {
    stopWorker();
    league = createLeague(chosen('equipo'), chosen('dificultad'));
    renewing = false;
    damaged = false;
    save();
    render();
    form.scrollTop = 0;
    onSelect();
  }

  function renew(on) {
    renewing = on;
    render();
    form.scrollTop = 0;
    onSelect();
  }

  TEAMS.forEach(({ id, name, color }, i) => {
    addOption($('equipos'), { name: 'equipo', value: id, text: name, color, checked: !i });
    addOption($('rivales'), { name: 'rival', value: id, text: name, color });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const now = view();

    if (now === 'rapido') {
      onPlay({ mine: teamOf(chosen('equipo')), rival: teamOf(chosen('rival')) ?? null, level: chosen('dificultad'), league: false });
    } else if (now === 'nueva') {
      startLeague();
    } else if (nextRival(league)) {
      onPlay({ mine: teamOf(league.team), rival: teamOf(nextRival(league)), level: league.level, league: true });
    } else {
      renew(true);
    }
  });
  form.addEventListener('change', ({ target }) => {
    if (target.name === 'modo') renewing = false;
    render();
    onSelect();
    if (['equipo', 'rival'].includes(target.name)) onPreview(teamOf(chosen('equipo')), teamOf(chosen('rival')) ?? null);
  });
  form.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.target.type !== 'radio') return;

    event.preventDefault();
    if (!event.repeat) accept(event.target);
  });
  other.addEventListener('click', () => {
    renew(view() === 'liga');
    start.focus({ preventScroll: true });
  });

  function accept(option) {
    if (view() === 'rapido' && option.name !== 'modo') form.requestSubmit();
    else start.focus();
  }

  load();
  if (league && !isOver(league)) form.querySelector('input[name="modo"][value="liga"]').checked = true;
  render();
  playOthers();

  return {
    accept,
    finish(score) {
      league.mine.push(score.map((goals) => Math.min(goals, 99)));
      save();
      render();
      playOthers();
    },
  };
}
