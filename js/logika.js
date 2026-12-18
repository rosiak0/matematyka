// Łamigłówki („zadania na inteligencję”) dla wszystkich graczy:
// ciągi liczb, ciągi symboli, sudoku obrazkowe i matryce, wagi, piramidy liczb, cienie.
// Poziom: 0 = maluch, 1 = 1. klasa, 3 = 3. klasa.
(function () {
    const { ri, pick, shuffle } = Util;
    const hintT = (title, body) => `<div class="hint-title">${title}</div>${body}`;
    const M = '−';
    const sgn = d => d >= 0 ? `+${d}` : `${M}${-d}`;
    const pic = e => `<span class="mm-pic">${e}</span>`;

    // ---------- Ciągi liczb ----------
    function seqRule(level) {
        if (level === 1) {
            const d = pick([1, 2, 2, 3, 5, 10]);
            if (Math.random() < 0.7) { const s = d === 10 ? ri(0, 4) * 10 + ri(0, 1) * 5 : ri(0, 20); return { type: 'add', arr: Array.from({ length: 6 }, (_, i) => s + d * i), d }; }
            const s = ri(d * 5, d * 5 + 15); return { type: 'add', arr: Array.from({ length: 6 }, (_, i) => s - d * i), d: -d };
        }
        const t = pick(['add', 'add', 'mul', 'grow', 'alt', 'sq', 'fib']);
        if (t === 'add') {
            const d = ri(3, 15) * (Math.random() < 0.3 ? -1 : 1);
            const s = d > 0 ? ri(1, 60) : ri(-d * 5 + 1, -d * 5 + 60);
            return { type: 'add', arr: Array.from({ length: 6 }, (_, i) => s + d * i), d };
        }
        if (t === 'mul') {
            const r = Math.random() < 0.7 ? 2 : 3;
            const s = r === 2 ? ri(1, 6) : ri(1, 2);
            const n = r === 2 ? 6 : 5;
            return { type: 'mul', arr: Array.from({ length: n }, (_, i) => s * r ** i), r };
        }
        if (t === 'grow') {
            const s = ri(1, 20), d0 = ri(1, 3), arr = [s];
            for (let i = 0; i < 5; i++) arr.push(arr[i] + d0 + i);
            return { type: 'grow', arr, d0 };
        }
        if (t === 'alt') {
            const a = ri(3, 9), b = ri(1, a - 1), arr = [ri(1, 20)];
            for (let i = 0; i < 6; i++) arr.push(arr[i] + (i % 2 ? -b : a));
            return { type: 'alt', arr, a, b };
        }
        if (t === 'sq') { const n0 = ri(1, 4); return { type: 'sq', arr: Array.from({ length: 6 }, (_, i) => (n0 + i) ** 2) }; }
        const a = ri(1, 3), b = ri(a, 4), arr = [a, b];
        for (let i = 0; i < 5; i++) arr.push(arr[i] + arr[i + 1]);
        return { type: 'fib', arr };
    }
    const RULE_TEXT = {
        add: R => `Co krok <b>${sgn(R.d)}</b>.`,
        mul: R => `Każda liczba jest <b>${R.r} razy</b> większa od poprzedniej.`,
        grow: () => 'Różnice rosną o 1: <b>+1, +2, +3…</b> (albo od innej liczby).',
        alt: R => `Na zmianę <b>+${R.a}</b> i <b>${M}${R.b}</b>.`,
        sq: () => 'To kolejne kwadraty: 1·1, 2·2, 3·3… Różnice to 3, 5, 7, 9…',
        fib: () => 'Każda liczba to <b>suma dwóch poprzednich</b>.'
    };
    function seqTask(level) {
        return function () {
            const R = seqRule(level);
            const arr = R.arr;
            const k = R.type === 'add' && Math.random() < 0.3 ? ri(1, arr.length - 2) : arr.length - 1;
            const ans = arr[k];
            const before = arr.slice(0, k).join(', ') + ', ';
            const after = k < arr.length - 1 ? ', ' + arr.slice(k + 1).join(', ') : '';
            const chain = l => {
                let html = '';
                arr.forEach((v, i) => {
                    let lab = '';
                    if (i && R.type !== 'fib') {
                        const known = l === 2 || (i - 1 !== k && i !== k);
                        lab = known ? (R.type === 'mul' ? `×${R.r}` : sgn(v - arr[i - 1])) : '?';
                    }
                    html += `<span class="st"><i>${lab || '&nbsp;'}</i><b${i === k ? ' class="q"' : ''}>${i === k && l < 2 ? '?' : v}</b></span>`;
                });
                return `<div class="seq">${html}</div>`;
            };
            return {
                key: `Q:s:${arr.join(',')}:${k}`, before, after, answer: ans,
                prompt: '<div class="center">Jaka liczba pasuje w miejsce znaku zapytania?</div>',
                speak: 'Jaka liczba pasuje w miejsce znaku zapytania? ' + arr.map((v, i) => i === k ? 'pytajnik' : v).join(', '),
                visual: l => l === 0 ? '' : chain(l),
                hint: l => hintT('Szukaj reguły', l === 1
                    ? (R.type === 'fib' ? 'Różnice nic nie mówią? Spróbuj dodać dwie sąsiednie liczby.'
                        : R.type === 'mul' ? 'Liczby szybko rosną. Sprawdź, ile razy każda jest większa od poprzedniej.'
                            : 'Sprawdź, o ile zmienia się liczba w każdym kroku. Czy te zmiany też mają wzór?')
                    : `${RULE_TEXT[R.type](R)} Brakuje <b>${ans}</b>.`)
            };
        };
    }

    // ---------- Ciągi symboli ----------
    const ARROWS4 = ['⬆️', '➡️', '⬇️', '⬅️'];
    const ARROWS8 = ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'];
    const COLORS = [['🔴', '🟥'], ['🟡', '🟨'], ['🔵', '🟦'], ['🟢', '🟩']]; // [koło, kwadrat] w danym kolorze
    const CNAMES = ['czerwony', 'żółty', 'niebieski', 'zielony'];
    function symTask(level) {
        return function () {
            const kinds = level === 1 ? ['rot', 'rot', 'grow'] : ['rot', 'grow', 'cs', 'cs'];
            const kind = pick(kinds);
            const row = (items, ansHtml, l, unitLen) => {
                let html = '';
                items.forEach((h, i) => { html += `<span class="mm-item${l >= 1 && unitLen && i % unitLen === 0 ? ' mark' : ''}">${h}</span>`; });
                return `<div class="mm-row sym-row">${html}<span class="mm-q">${l === 2 ? ansHtml : '?'}</span></div>`;
            };
            if (kind === 'rot') {
                const ring = level === 1 ? ARROWS4 : ARROWS8;
                const step = level === 1 ? 1 : pick([1, 2, 3]);
                const dir = Math.random() < 0.75 ? 1 : -1;
                const s = ri(0, ring.length - 1);
                const at = i => ring[((s + dir * step * i) % ring.length + ring.length * 10) % ring.length];
                const n = 5, ans = at(n);
                const opts = shuffle([...new Set([ans, at(n + 1), at(n - 1), ring[(ring.indexOf(ans) + ring.length / 2) % ring.length]])]).slice(0, 3);
                if (!opts.includes(ans)) opts[0] = ans;
                const turn = ring.length === 4 || step === 2 ? 'ćwierć obrotu' : `${step} ${step === 1 ? 'kierunek' : 'kierunki'} z 8`;
                return {
                    key: `Q:r:${s}:${step}:${dir}:${level}`, before: null, answer: ans,
                    prompt: '<div class="center">Co będzie dalej?</div>', speak: 'Co będzie dalej?',
                    choices: shuffle(opts).map(e => ({ label: pic(e), value: e })),
                    visual: l => row(Array.from({ length: n }, (_, i) => at(i)), ans, l),
                    hint: l => hintT('Obroty', l === 1
                        ? `Strzałka za każdym razem obraca się tak samo, ${dir > 0 ? 'jak wskazówki zegara' : 'przeciwnie do wskazówek zegara'}. O ile?`
                        : `Co krok o ${turn} ${dir > 0 ? 'w prawo' : 'w lewo'}: dalej ${pic(ans)}`)
                };
            }
            if (kind === 'grow') {
                const e = pick(['●', '★', '▲', '■']);
                const d = level === 1 ? 1 : pick([2, 3]);
                const s = ri(1, 2);
                const cnt = i => s + d * i;
                const n = 4, ans = cnt(n);
                const g = c => `<span class="sym-group">${e.repeat(c)}</span>`;
                const opts = [...new Set([ans, ans - 1, ans + 1, ans - d].filter(v => v > cnt(n - 1)))].slice(0, 3);
                while (opts.length < 3) opts.push(Math.max(...opts) + 1);
                return {
                    key: `Q:g:${e}:${s}:${d}`, before: null, answer: ans,
                    prompt: '<div class="center">Co będzie dalej?</div>', speak: 'Co będzie dalej?',
                    choices: shuffle(opts).map(v => ({ label: g(v), value: v })),
                    visual: l => row(Array.from({ length: n }, (_, i) => g(cnt(i)) + (l >= 1 ? `<small>${cnt(i)}</small>` : '')), g(ans), l),
                    hint: l => hintT('Rośnie', l === 1 ? 'Policz znaczki w każdym kroku. O ile ich przybywa?' : `Co krok przybywa ${d}, więc teraz będzie <b>${ans}</b>.`)
                };
            }
            // kolor i kształt zmieniają się niezależnie: kolory co 3, kształty co 2
            const cols = shuffle([0, 1, 2, 3]).slice(0, 3);
            const at = i => COLORS[cols[i % 3]][i % 2];
            const n = ri(5, 7), ans = at(n);
            const wrongShape = COLORS[cols[n % 3]][1 - n % 2];
            const wrongColor = COLORS[cols[(n + 1) % 3]][n % 2];
            return {
                key: `Q:c:${cols.join('')}:${n}`, before: null, answer: ans,
                prompt: '<div class="center">Co będzie dalej?</div>', speak: 'Co będzie dalej?',
                choices: shuffle([ans, wrongShape, wrongColor]).map(e => ({ label: pic(e), value: e })),
                visual: l => row(Array.from({ length: n }, (_, i) => at(i)), ans, l),
                hint: l => hintT('Dwa wzory naraz', l === 1
                    ? 'Śledź osobno <b>kolory</b> i osobno <b>kształty</b>. Kształty: koło, kwadrat, koło… A kolory?'
                    : `Kształt: ${n % 2 ? 'kwadrat' : 'koło'}. Kolor: ${CNAMES[cols[n % 3]]} (kolory powtarzają się co 3). Odpowiedź: ${pic(ans)}`)
            };
        };
    }

    // ---------- Sudoku obrazkowe i matryce ----------
    function latin(n) {
        const rows = shuffle([...Array(n).keys()]), cols = shuffle([...Array(n).keys()]);
        return rows.map(r => cols.map(c => (r + c) % n));
    }
    const SUDOKU_SETS = [['🐶', '🐱', '🐰', '🐻'], ['🍎', '🍌', '🍇', '🍓'], ['🚗', '🚲', '🚂', '✈️'], ['⭐', '🌙', '☀️', '☁️']];
    function gridTask(level) {
        return function () {
            const two = level === 3;
            const n = level === 1 ? 4 : 3;
            const L = latin(n);
            const sym = shuffle(pick(SUDOKU_SETS)).slice(0, n);
            const C = two ? (() => { const p = shuffle([1, 2, 3]), q = shuffle([0, 1, 2]); return L.map((row, i) => row.map((_, j) => p[(q[i] + 2 * j) % 3])); })() : null;
            // przy dwóch cechach obie reguły muszą działać w każdym rzędzie i kolumnie, a pary (obrazek, liczba) nie mogą się powtarzać
            const cell = (i, j) => two ? sym[L[i][j]].repeat(C[i][j]) : sym[L[i][j]];
            if (two) {
                const pairs = new Set(); L.forEach((row, i) => row.forEach((v, j) => pairs.add(v + ':' + C[i][j])));
                const rowsOk = C.every(r => new Set(r).size === 3) && [0, 1, 2].every(j => new Set(C.map(r => r[j])).size === 3);
                if (pairs.size !== 9 || !rowsOk) return gridTask(level)();
            }
            const mi = ri(0, n - 1), mj = ri(0, n - 1);
            const ans = cell(mi, mj);
            let opts;
            if (two) {
                const s = sym[L[mi][mj]], c = C[mi][mj];
                const os = sym.find(x => x !== s), oc = [1, 2, 3].find(x => x !== c);
                opts = [ans, s.repeat(oc), os.repeat(c), os.repeat(oc)];
            } else opts = sym.slice();
            const grid = l => {
                let html = '';
                for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
                    const miss = i === mi && j === mj;
                    const line = l >= 1 && (i === mi || j === mj) && !miss;
                    html += `<span class="${miss ? 'q' : ''}${line ? ' line' : ''}">${miss ? (l === 2 ? ans : '?') : cell(i, j)}</span>`;
                }
                return `<div class="lgrid n${n}${two ? ' two' : ''}">${html}</div>`;
            };
            return {
                key: `Q:${two ? 'm' : 'u'}:${n}:${L.flat().join('')}:${mi}${mj}`, before: null, answer: ans,
                prompt: `<div class="center">${two ? 'Który obrazek pasuje w puste miejsce?' : 'Czego brakuje?'}</div>`,
                speak: two ? 'Który obrazek pasuje w puste miejsce?' : 'Czego brakuje? W każdym rzędzie i w każdej kolumnie każdy obrazek jest tylko raz.',
                choices: shuffle(opts).map(e => ({ label: `<span class="mm-pic${two ? ' sm' : ''}">${e}</span>`, value: e })),
                visual: grid,
                hint: l => hintT(two ? 'Dwie reguły' : 'Sudoku', l === 1
                    ? (two ? 'W każdym rzędzie i kolumnie każdy obrazek jest raz, a ilość (1, 2, 3) też jest raz. Zobacz zaznaczony rząd i kolumnę.'
                        : 'W każdym rzędzie i w każdej kolumnie każdy obrazek jest dokładnie raz. Czego brakuje w zaznaczonym rzędzie?')
                    : `Brakuje ${pic(ans)}`)
            };
        };
    }

    // ---------- Wagi ----------
    const FRUIT = ['🍎', '🍌', '🍒', '🍐', '🍊', '🍓', '🥕'];
    const pan = (items, q) => `<span class="pan">${items}${q ? '<b class="q">?</b>' : ''}</span>`;
    const balance = (left, right, q) => `<div class="balance">${pan(left)}<span class="beam"></span>${pan(right, q)}</div>`;
    function scaleTask(level) {
        return function () {
            const [X, Y, Z] = shuffle(FRUIT);
            if (level === 1) {
                const r = ri(2, 3), k = ri(2, 4), ans = r * k;
                                return {
                    key: `Q:w:${r}:${k}`, before: 'Odpowiedź: ', after: ` ${Y}`, answer: ans, speak: 'Spójrz na wagę. Ile owoców trzeba położyć, żeby waga była równo?',
                    prompt: `<div class="center">${balance(X, Y.repeat(r))}</div><div class="center">Ile ${Y} trzeba, żeby zrównoważyć ${k} ${X}?</div>`,
                    visual: l => l === 0 ? balance(X.repeat(k), '', true)
                        : `<div class="balance">${pan(Array.from({ length: k }, () => `<span class="sub">${X}<small>=${Y.repeat(r)}</small></span>`).join(''))}<span class="beam"></span>${pan(l === 2 ? Y.repeat(ans) : '', l < 2)}</div>`,
                    hint: l => hintT('Zamień', l === 1
                        ? `Zamień każde ${X} na ${r} ${Y}. Ile ${Y} wyjdzie razem?`
                        : `${k} razy po ${r}: ${Array(k).fill(r).join(' + ')} = <b>${ans}</b>`)
                };
            }
            const t = pick(['chain', 'sum', 'two']);
            if (t === 'chain') {
                const r1 = ri(2, 3), r2 = ri(2, 4), k = ri(1, 2), ans = k * r1 * r2;
                return {
                    key: `Q:W:c:${r1}:${r2}:${k}`, before: 'Odpowiedź: ', after: ` ${Z}`, answer: ans, speak: 'Ile waży? Spójrz na wagi.',
                    prompt: `<div class="center scales">${balance(X, Y.repeat(r1))}${balance(Y, Z.repeat(r2))}</div><div class="center">Ile ${Z} waży ${k === 1 ? '' : k + ' '}${X.repeat(k)}?</div>`,
                    visual: () => '',
                    hint: l => hintT('Zamieniaj krok po kroku', l === 1
                        ? `Najpierw zamień ${X} na ${Y}, potem każde ${Y} na ${Z}.`
                        : `${k} ${X} = ${k * r1} ${Y} = ${k * r1} · ${r2} ${Z} = <b>${ans}</b> ${Z}`)
                };
            }
            if (t === 'sum') {
                const x = ri(2, 9), y = ri(1, 9);
                return {
                    key: `Q:W:s:${x}:${y}`, before: `${Y} = `, after: '', answer: y, speak: 'Ile jest wart drugi owoc?',
                    prompt: `<div class="center eqs">${X} + ${X} = ${2 * x}<br>${X} + ${Y} = ${x + y}</div>`,
                    visual: () => '',
                    hint: l => hintT('Najpierw jedno', l === 1 ? `Z pierwszej linijki: ile to jedno ${X}?` : `${X} = ${2 * x} : 2 = ${x}, więc ${Y} = ${x + y} ${M} ${x} = <b>${y}</b>`)
                };
            }
            const x = ri(4, 12), y = ri(1, x - 1);
            return {
                key: `Q:W:t:${x}:${y}`, before: `${X} = `, after: '', answer: x, speak: 'Jaką liczbę oznacza pierwszy owoc?',
                prompt: `<div class="center eqs">${X} + ${Y} = ${x + y}<br>${X} ${M} ${Y} = ${x - y}</div>`,
                visual: () => '',
                hint: l => hintT('Sprytny trik', l === 1
                    ? `Dodaj obie linijki: ${Y} się skróci, a zostaną dwa ${X}.`
                    : `${X} + ${X} = ${x + y} + ${x - y} = ${2 * x}, więc ${X} = <b>${x}</b>`)
            };
        };
    }

    // ---------- Piramida liczb ----------
    function pyramidTask(level) {
        return function () {
            const n = level === 1 ? 3 : 4;
            const max = level === 1 ? 6 : 12;
            const rows = [Array.from({ length: n }, () => ri(1, max))];
            while (rows[rows.length - 1].length > 1) { const p = rows[rows.length - 1]; rows.push(p.slice(1).map((v, i) => p[i] + v)); }
            // wybór ukrytej cegły: częściej na dole (wymaga odejmowania)
            const r = Math.random() < (level === 1 ? 0.35 : 0.55) ? 0 : ri(1, n - 1);
            const c = ri(0, rows[r].length - 1);
            const ans = rows[r][c];
            let how, rel = [];
            if (r > 0) { rel = [[r - 1, c], [r - 1, c + 1]]; how = `${rows[r - 1][c]} + ${rows[r - 1][c + 1]} = <b>${ans}</b>`; }
            else {
                const p = c < rows[1].length ? c : c - 1, sib = p === c ? c + 1 : c - 1;
                rel = [[1, p], [0, sib]]; how = `${rows[1][p]} ${M} ${rows[0][sib]} = <b>${ans}</b>`;
            }
            const view = l => {
                let html = '';
                for (let i = rows.length - 1; i >= 0; i--) {
                    html += '<div>' + rows[i].map((v, j) => {
                        const miss = i === r && j === c;
                        const hl = l >= 1 && rel.some(([a, b]) => a === i && b === j);
                        return `<span class="${miss ? 'q' : ''}${hl ? ' hl' : ''}">${miss ? (l === 2 ? v : '?') : v}</span>`;
                    }).join('') + '</div>';
                }
                return `<div class="pyr">${html}</div>`;
            };
            return {
                key: `Q:p:${rows[0].join(',')}:${r}${c}`, before: 'Brakuje: ', after: '', answer: ans,
                prompt: '<div class="center">Każda cegła to <b>suma</b> dwóch cegieł pod nią.</div>',
                speak: 'Każda cegła to suma dwóch cegieł pod nią. Jaka liczba jest w miejscu znaku zapytania?',
                visual: view,
                hint: l => hintT('Piramida', l === 1
                    ? (r > 0 ? 'Dodaj dwie zaznaczone cegły pod znakiem zapytania.' : 'Cegła nad pytajnikiem to suma. Odejmij od niej drugą cegłę z dołu.')
                    : how)
            };
        };
    }

    // ---------- Detektyw sum: która liczba to suma (iloczyn) dwóch innych? ----------
    // Dokładnie jedna liczba w zbiorze da się złożyć z dwóch pozostałych.
    function hunt(level, op) {
        const n = level === 1 ? 5 : op === 'x' ? 6 : 7;
        const max = level === 1 ? 20 : 100;
        const f = op === 'x' ? (a, b) => a * b : (a, b) => a + b;
        const solutions = set => set.filter((x, i) => set.some((y, j) => j !== i && set.some((z, k) => k !== i && k > j && f(y, z) === x)));
        return function () {
            for (let tries = 0; tries < 500; tries++) {
                let a, b;
                if (op === 'x') { a = ri(2, 9); b = ri(2, Math.min(9, Math.floor(max / a))); }
                else if (level === 1) { a = ri(1, 12); b = ri(1, max - a); }
                else { a = ri(5, 60); b = ri(5, max - a); }
                const t = f(a, b);
                if (a === b || t > max) continue;
                const set = [a, b, t];
                while (set.length < n) {
                    const v = op === 'x' ? ri(2, level === 1 ? 20 : 60) : ri(level === 1 ? 1 : 5, max);
                    if (!set.includes(v)) set.push(v);
                }
                const sol = solutions(set);
                if (sol.length !== 1 || sol[0] !== t) continue;
                const shown = shuffle(set);
                const sign = op === 'x' ? '·' : '+';
                return {
                    key: `Q:k:${op}:${[...set].sort((x, y) => x - y).join(',')}`, before: null, answer: t,
                    prompt: `<div class="center">Która liczba jest <b>${op === 'x' ? 'iloczynem' : 'sumą'}</b> dwóch innych?</div>`,
                    speak: `Która liczba jest ${op === 'x' ? 'iloczynem' : 'sumą'} dwóch innych liczb? ` + shown.join(', '),
                    choices: shown.map(v => ({ label: String(v), value: v })),
                    visual: l => l < 2 ? '' : `<div class="expr">${a} ${sign} ${b} = <mark>${t}</mark></div>`,
                    hint: l => hintT('Jak szukać', l === 1
                        ? (op === 'x'
                            ? 'Iloczyn jest zwykle duży. Sprawdzaj duże liczby: czy dzieli się przez którąś z pozostałych, a wynik też jest na planszy?'
                            : 'Zacznij od <b>największych</b> liczb: suma jest większa od obu składników. Pomaga też parzystość: dwie nieparzyste dają parzystą.')
                        : `${a} ${sign} ${b} = <b>${t}</b>`)
                };
            }
            return hunt(level, op)();
        };
    }

    // ---------- Cienie (maluch) ----------
    const SHAPES = ['🐘', '🦒', '🐇', '🐌', '🦋', '🐢', '🚲', '✈️', '🎸', '☂️', '🦕', '🐓', '🐈', '🦔', '🐳', '🦀'];
    function shadowTask() {
        const opts = shuffle(SHAPES).slice(0, 3);
        const ans = pick(opts);
        return {
            key: `Q:h:${ans}`, before: null, answer: ans,
            prompt: '<div class="center">Czyj to cień?</div>', speak: 'Czyj to cień?',
            choices: opts.map(e => ({ label: pic(e), value: e })),
            visual: l => `<span class="shadow${l === 2 ? ' reveal' : ''}">${ans}</span>`,
            hint: l => hintT('Kształt', l === 1 ? 'Popatrz na kształt: czy ma długą szyję, uszy, skrzydła, koła?' : `To cień: ${pic(ans)}`)
        };
    }

    const TIPS = {
        hunt: '<h4>Detektyw sum</h4><ol><li>Suma jest większa od każdego składnika, więc zacznij od <b>największych</b> liczb.</li><li>Dla każdej dużej liczby szukaj pary: 17 → 17 − 9 = 8. Czy jest 8?</li><li><b>Parzystość:</b> nieparzysta suma = parzysta + nieparzysta.</li></ol>',
        huntx: '<h4>Detektyw iloczynów</h4><p>Iloczyn to wynik mnożenia. Weź dużą liczbę i sprawdź, czy dzieli się przez którąś mniejszą: 42 : 6 = 7. Jest 7? Mamy to!</p>',
        seq: '<h4>Ciągi liczb</h4><ol><li>Sprawdź, o ile zmienia się liczba: <b>+? albo −?</b></li><li>Jeśli zmiany są różne, popatrz na nie: może też tworzą wzór (+1, +2, +3…)?</li><li>Liczby szybko rosną? Spróbuj <b>razy 2</b>.</li><li>Nic nie pasuje? Dodaj dwie poprzednie.</li></ol>',
        sym: '<h4>Co dalej?</h4><p>Znajdź kawałek, który się powtarza, albo coś, co się stale zmienia (obrót, liczba, kolor). Gdy zmienia się kilka rzeczy naraz, śledź każdą osobno.</p>',
        grid: '<h4>Sudoku</h4><p>W każdym rzędzie i w każdej kolumnie każdy obrazek jest <b>dokładnie raz</b>. Popatrz na rząd z pustym miejscem: czego w nim brakuje? Sprawdź też kolumnę.</p>',
        matrix: '<h4>Matryce</h4><p>Tu działają dwie reguły naraz: rodzaj obrazka i ich liczba. Każdy rodzaj i każda liczba (1, 2, 3) są w rzędzie raz. Sprawdź osobno: jakiego obrazka brakuje? A ile ich ma być?</p>',
        scale1: '<h4>Wagi</h4><p>Jeśli 1 jabłko waży tyle, co 2 banany, to każde jabłko możesz <b>zamienić</b> na 2 banany. Tak samo działa wymiana: 1 zł = 2 monety po 50 gr.</p>',
        scale3: '<h4>Owocowe równania</h4><ul><li>Zamieniaj krok po kroku: 🍎 → 🍌 → 🍒.</li><li>Zacznij od linijki, w której jest tylko jeden rodzaj owocu.</li><li>Dodanie dwóch linijek może „skrócić” jeden owoc.</li></ul>',
        pyr: '<h4>Piramida</h4><p>Każda cegła = suma dwóch pod nią. Brakuje cegły na dole? Weź cegłę nad nią i <b>odejmij</b> sąsiadkę.</p>'
    };

    const LIST = [
        // maluch
        { id: 'm-cien', g: 'maluch', title: 'Czyj to cień?', emoji: '👤', desc: 'Dopasuj kształt', tips: '<h4>Dla rodzica</h4><p>Rozpoznawanie kształtu po konturze to trening wyobraźni. Pobawcie się też cieniami na ścianie z latarką!</p>', gen: shadowTask, round: 6 },
        { id: 'm-sudoku', g: 'maluch', title: 'Mini-sudoku', emoji: '🧩', desc: 'Czego brakuje?', tips: '<h4>Dla rodzica</h4><p>W każdym rzędzie jest każdy obrazek raz. Pokaż palcem rząd z pustym miejscem i zapytaj: „kogo tu jeszcze nie ma?”.</p>', gen: gridTask(0), round: 6 },
        // 1. klasa
        { id: 'l1-ciagi', g: 'klasa1', title: 'Ciągi liczb', emoji: '🔢', desc: 'Znajdź regułę', tips: TIPS.seq, gen: seqTask(1) },
        { id: 'l1-symbole', g: 'klasa1', title: 'Co dalej?', emoji: '🔄', desc: 'Obroty i rosnące wzory', tips: TIPS.sym, gen: symTask(1) },
        { id: 'l1-sudoku', g: 'klasa1', title: 'Sudoku obrazkowe', emoji: '🧩', desc: '4 × 4', tips: TIPS.grid, gen: gridTask(1) },
        { id: 'l1-wagi', g: 'klasa1', title: 'Wagi', emoji: '⚖️', desc: 'Ile bananów za jabłko?', tips: TIPS.scale1, gen: scaleTask(1) },
        { id: 'l1-detektyw', g: 'klasa1', title: 'Detektyw sum', emoji: '🔍', desc: 'Która liczba to suma dwóch innych?', tips: TIPS.hunt, gen: hunt(1, '+') },
        { id: 'l1-piramida', g: 'klasa1', title: 'Piramida liczb', emoji: '🔺', desc: 'Dodawaj i odejmuj', tips: TIPS.pyr, gen: pyramidTask(1) },
        // 3. klasa
        { id: 'l3-ciagi', g: 'klasa3', title: 'Ciągi liczb', emoji: '🔢', desc: '×2, kwadraty, sumy…', tips: TIPS.seq, gen: seqTask(3) },
        { id: 'l3-matryce', g: 'klasa3', title: 'Matryce', emoji: '🧩', desc: 'Dwie reguły naraz', tips: TIPS.matrix, gen: gridTask(3) },
        { id: 'l3-symbole', g: 'klasa3', title: 'Co dalej?', emoji: '🔄', desc: 'Obroty, kolory i kształty', tips: TIPS.sym, gen: symTask(3) },
        { id: 'l3-wagi', g: 'klasa3', title: 'Owocowe równania', emoji: '⚖️', desc: '🍎 + 🍌 = ?', tips: TIPS.scale3, gen: scaleTask(3) },
        { id: 'l3-piramida', g: 'klasa3', title: 'Piramida liczb', emoji: '🔺', desc: '4 piętra', tips: TIPS.pyr, gen: pyramidTask(3) },
        { id: 'l3-detektyw', g: 'klasa3', title: 'Detektyw sum', emoji: '🔍', desc: 'Suma ukryta wśród 7 liczb', tips: TIPS.hunt, gen: hunt(3, '+') },
        { id: 'l3-detektyw-x', g: 'klasa3', title: 'Detektyw iloczynów', emoji: '🕵️', desc: 'Kto jest wynikiem mnożenia?', tips: TIPS.huntx, gen: hunt(3, 'x') }
    ];
    LIST.forEach(a => Game.register({ bucket: 'logika', round: 8, ...a }));

    window.Logika = {
        list: g => LIST.filter(a => a.g === g).map(a => ({ ...a, href: `#/gra/${a.id}` })),
        _tasks: { hunt, seqTask, symTask, gridTask, scaleTask, pyramidTask, shadowTask }
    };
})();
