// Pac-Man, played by a neural network: four recorded games in one maze that it never trained on, after 0, 1, 3 and 15 rounds of training.
// The network copies an expert (30,611 moves in 450 mazes; 67 of the mazes were kept apart to test it). same: moves equal to those of the expert, in percent; won: games won in the 67 test mazes (30 with one ghost, 37 with two).
const MAZE = ['####################', '# #                #', '# .###    .      # #', '#    #.        .   #', '#                 .#', '#                . #', '#        .       . #', '#           .    . #', '#      .           #', '####################'];      // the bottom row comes first
// ten signs a move: the places of Pac-Man and of the two ghosts (base 36), then how sure the network is of up, down, right and left (0 to 9)
const ROUNDS = [
  {n: 0, same: 34, won: 0, end: -1020, moves: '251q2b3033262a1r33031m2b1s4500122c2c4005112d2d0054122e2e4005111u1u0054121a1a4005110q0q0054120r0r4005110s0s0054120t0t4005110u0u0054120v0v4005110w0w0054120x0x4005110y0y0054120z0z4005111010005412111140051111110000'},
  {n: 1, same: 73, won: 3, end: -492, moves: '251q2b80012p2a2c7011392u2w42123t3e3g2601393f3h33122p2v2x4211392w2y24112p2c2e4221392d2f24112p2e2g32312q2f2h42042p2g2i320339303241033t3k3m43024d444616023t45471701393l3n16022p31331701252h2j3006241x1z43022o1y202402241z2152112o2j2l2600242k2m18001k20222700101g1i60301k1h1j900024212362002o2l2n4500242m2o09001k22240900101i1k50131k1i1k0000'},
  {n: 3, same: 84, won: 16, end: -200, moves: '251q2b80012p2a2c5221392u2w62003t3e3g62004d3y4008003t3z411800393f3h09002p2v2x13502q2b2d1801262c2e1008252d1u1008242e1v1008231u1w71002n1v2g8001372f3090003r2z3k80004b3j4410084a43452007494446100748454735103o3l3n5400483m3o50134s464801174r4q4s0603474r4r07013n47470503333n3n08002j333309001z2j2j09001f1z1z12151e1f1f80011y1e1e70022i1y1y9000322i2i80003m323230063l3m3m710145464671014p4q4q01084o4p4p00094n4o4o060343444408003j3k3k08002z303009002f2g2g09001v1w1w00081u1v1v35001a1b1b72001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b10360q0r0r50041a0q0q80001u1a1a80102e1u1u40142y2e2e60123i2y2y6012423i3i50224m424201444n4m4m0720434n4n06113j434307112z3j3j07112f2z2z08111v2f2f08011b1v1v04140r1b1b0000'},
  {n: 15, same: 89, won: 22, end: 540, moves: '251q2b90002p2a2c9000392u2w90003t3e3g90004d3y4008013t3z410900393f3h09002p2v2x0810252b2d0009242c2e0009232d1u90002n2e1v00902o2f2f00902p2g2g00902q2h2h60023a313180003u3l3l80014e454500094d464600094c474790004w4r4r09004c4s4s90004w4t4t09004c494990004w4a4a06034c4b4b81004w4v4v09004c4w4w00094b4c4c00094a4b4b0009494a4a000948494909003o3p3p00093n3o3o00093m3n3n00093l3m3m900045464690004p4q4q00094o4p4p00094n4o4o090043444409003j3k3k09002z303009002f2g2g09001v1w1w00091u1v1v18001a1b1b09000q0r0r90001a0q0q00901b1a1a00901c1b1b00901d1c1c00901e1d1d81001y1x1x36001e1y1y08010u1e1e00450t0u0u90001d0t0t40051c1d1d10081b1c1c00091a1b1b18000q0r0r50041a0q0q90001u1a1a80102e1u1u00092d2e2e00092c2d2d09001s2c2c00091r1s1s00091q1r1r0900161r1r0000'}
];
const S = 5, W = 20, H = 10, OF = 67, FAST = 90;      // dots to a cell; after this many moves the film runs four times faster
const PAC = ['.###.', '#####', '#####', '#####', '.###.'], GHOST = ['.###.', '#.#.#', '#####', '#####', '#.#.#'];
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids); return e; };
const open = (x, y) => y >= 0 && y < H && x >= 0 && x < W && MAZE[y][x] !== '#';

export function pac(api) {
  const games = ROUNDS.map(r => { const way = []; for (let i = 0; i < r.moves.length; i += 10) { const at = k => { const v = parseInt(r.moves.slice(i + k, i + k + 2), 36); return [v % W, Math.floor(v / W)]; }; way.push({ who: [at(0), at(2), at(4)], sure: [...r.moves.slice(i + 6, i + 10)].map(Number) }); }
    const eaten = new Map(); way.forEach(({ who: [[x, y]] }, i) => { if (MAZE[y][x] === '.' && !eaten.has(y * W + x)) eaten.set(y * W + x, i); }); return { ...r, way, eaten, last: way.length - 1 }; });
  let k = 3, t = api.calm ? games[3].last : 0, going = !api.calm;
  const say = (en, fr) => api.fr ? fr : en, num = v => String(v).replace('-', '\u2212'), button = (text, act) => { const b = el('button', '', text); b.type = 'button'; b.onclick = () => { act(); api.wake(); }; return b; };
  const start = i => { k = i; t = 0; going = true; api.act('tick'); };
  const picks = games.map((g, i) => button(String(g.n), () => start(i))), play = button('', () => { if (t >= games[k].last) t = 0, going = true; else going = !going; api.act('tick'); });
  picks.forEach((b, i) => b.setAttribute('aria-label', say(`${games[i].n} ${games[i].n === 1 ? 'round' : 'rounds'} of training`, `${games[i].n} ${games[i].n < 2 ? 'tour' : 'tours'} d’entraînement`)));
  const row = el('div', 'pac-rounds', el('span', '', say('Rounds of training', 'Tours d’entraînement')), ...picks, play), score = el('b'), heads = el('div', 'pac-heads', el('span', '', 'Score ', score), el('span', '', ''));
  const bars = [say('up', 'haut'), say('down', 'bas'), say('right', 'droite'), say('left', 'gauche')].map(n => { const i = el('i'), e = el('div', '', el('span', '', n), i); return { e, i }; });
  const same = el('b'), won = el('b'), side = el('div', 'pac-side', el('p', '', say('How sure it is of each move', 'Sa confiance dans chaque direction')), el('div', 'pac-bars', ...bars.map(b => b.e)), el('dl', '', el('dt', '', say('Same move as the expert', 'Même coup que l’expert')), el('dd', '', same), el('dt', '', say('Games won in new mazes', 'Parties gagnées dans de nouveaux labyrinthes')), el('dd', '', won)));
  row.setAttribute('role', 'group'); row.setAttribute('aria-label', say('Rounds of training', 'Tours d’entraînement')); side.children[1].setAttribute('aria-hidden', 'true');
  const points = (g, i) => { let s = -i; for (const at of g.eaten.values()) if (at <= i) s += 10; return i >= g.last && g.last < 300 ? g.end : s; };      // a move costs one point, a dot gives ten; the end gives or takes 500
  return {
    grid: [W * S, H * S], more: [row, side], heads, live: false,
    busy: () => going,
    step(dt) { const g = games[k]; t = Math.min(g.last, t + dt * (t > FAST ? 32 : 8)); if (t >= g.last) going = false; },
    value(x, y) {
      const g = games[k], i = Math.floor(t), f = t - i, a = g.way[i].who, b = g.way[Math.min(g.last, i + 1)].who, Y = H * S - 1 - y;
      for (let n = 0; n < 3; n++) {
        const [ax, ay] = a[n], [bx, by] = b[n], u = x - Math.round((ax + (bx - ax) * f) * S), v = S - 1 - (Y - Math.round((ay + (by - ay) * f) * S)); if (u < 0 || v < 0 || u >= S || v >= S) continue;
        if (n) { if (GHOST[v][u] === '#') return .5; continue; }
        if (PAC[v][u] !== '#') continue;
        const dx = bx - ax, dy = by - ay, along = dx ? (u - 2) * dx : (2 - v) * dy, across = Math.abs(dx ? v - 2 : u - 2); if (i % 2 && (dx || dy) && along > 0 && across < along) continue;      // the mouth
        return 1;
      }
      const cx = Math.floor(x / S), cy = Math.floor(Y / S), u = x % S, v = Y % S;
      if (MAZE[cy][cx] === '#') return u === 0 && open(cx - 1, cy) || u === S - 1 && open(cx + 1, cy) || v === 0 && open(cx, cy - 1) || v === S - 1 && open(cx, cy + 1) ? .3 : 0;
      return MAZE[cy][cx] === '.' && u === 2 && v === 2 && !(g.eaten.get(cy * W + cx) <= i) ? .8 : 0;
    },
    tap() { play.click(); },
    text() {
      const g = games[k], i = Math.floor(t), done = t >= g.last, sum = g.way[Math.min(i, g.last - 1)].sure; picks.forEach((b, j) => b.setAttribute('aria-pressed', j === k)); play.textContent = done ? say('Play again', 'Rejouer') : going ? 'Pause' : say('Play', 'Lecture');
      score.textContent = num(points(g, i)); heads.lastChild.textContent = say('Move ', 'Coup ') + i + (going && t > FAST ? ' (×4)' : ''); bars.forEach((b, j) => b.i.style.setProperty('--v', sum[j] / 9)); same.textContent = say(`${g.same}%`, `${g.same}\u00a0%`); won.textContent = say(`${g.won} of ${OF}`, `${g.won} sur ${OF}`);
      if (!done) return '\u00a0'; const s = num(g.end);
      return g.last >= 300 ? say(`It goes round in circles. Stopped after 300 moves, score ${s}.`, `Il tourne en rond. Arrêté après 300 coups, score ${s}.`) : g.end > 0 ? say(`Maze cleared in ${g.last} moves, score ${s}.`, `Labyrinthe vidé en ${g.last} coups, score ${s}.`) : say(`Caught after ${g.last} moves, score ${s}.`, `Attrapé après ${g.last} coups, score ${s}.`);
    }
  };
}
