import { TEAMS } from './equipos.js';
import { LEVELS, createMatch } from './partido.js';

export const MATCHES = 4;

const CALENDAR = [[[1, 3]], [[0, 2], [0, 1], [2, 3]], [[0, 3]], [[1, 2]]];
const POINTS = { win: 3, draw: 1 };
const TOP_SCORE = 99;

const isScore = (score) => Array.isArray(score) && score.length === 2
  && score.every((goals) => Number.isInteger(goals) && goals >= 0 && goals <= TOP_SCORE);
const isFullGroup = (ids) => ids.length === TEAMS.length && TEAMS.every(({ id }) => ids.includes(id));
const fixtures = ({ mine }) => CALENDAR.slice(0, mine.length).flat();

export function createLeague(team, level, random = Math.random) {
  const rivals = TEAMS.map(({ id }) => id).filter((id) => id !== team);

  for (let i = rivals.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));

    [rivals[i], rivals[j]] = [rivals[j], rivals[i]];
  }

  return { team, level, rivals, mine: [], others: [] };
}

export function parseLeague(text) {
  try {
    const { team, level, rivals, mine, others } = JSON.parse(text);
    const valid = Object.keys(LEVELS).includes(level)
      && Array.isArray(rivals) && isFullGroup([team, ...rivals])
      && Array.isArray(mine) && mine.length <= MATCHES && mine.every(isScore)
      && Array.isArray(others) && others.length <= fixtures({ mine }).length && others.every(isScore);

    return valid ? { team, level, rivals, mine, others } : null;
  } catch {
    return null;
  }
}

export const nextRival = ({ rivals, mine }) => rivals[mine.length] ?? null;

export const pendingMatches = (league) => fixtures(league)
  .slice(league.others.length)
  .map((pair) => pair.map((i) => league.rivals[i]));

export const isOver = (league) => !nextRival(league) && !pendingMatches(league).length;

export function standings(league) {
  const rows = [league.team, ...league.rivals].map((id) => ({
    id, played: 0, won: 0, drawn: 0, lost: 0, scored: 0, received: 0, points: 0,
  }));
  const add = (id, scored, received) => {
    const row = rows.find((candidate) => candidate.id === id);

    row.played += 1;
    row.scored += scored;
    row.received += received;
    if (scored > received) row.won += 1;
    else if (scored < received) row.lost += 1;
    else row.drawn += 1;
    row.points = row.won * POINTS.win + row.drawn * POINTS.draw;
  };
  const addMatch = ([a, b], [goalsA, goalsB]) => {
    add(a, goalsA, goalsB);
    add(b, goalsB, goalsA);
  };

  league.mine.forEach((score, i) => addMatch([league.team, league.rivals[i]], score));
  fixtures(league).slice(0, league.others.length).forEach((pair, i) => {
    addMatch(pair.map((place) => league.rivals[place]), league.others[i]);
  });

  return rows.sort((a, b) => b.points - a.points
    || (b.scored - b.received) - (a.scored - a.received)
    || b.scored - a.scored);
}

export function simulate(pair) {
  const traits = pair.map((id) => TEAMS.find((team) => team.id === id).traits);
  const match = createMatch({ human: false, traits });

  while (match.phase !== 'end') match.update(1 / 30);

  return match.score;
}
