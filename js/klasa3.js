// Moduł dla 3. klasy: liczenie w pamięci do 100 i do 1000, dzielenie, okienka, kolejność działań,
// zadania tekstowe, zegar, liczby rzymskie.
(function () {
    const { ri, pick, shuffle } = Util;
    const M = '−';
    const BUCKET = 'klasa3';
    const tens = n => Math.floor(n / 10) * 10;

    // ---------- Klocki dziesiątkowe ----------
    function blocks(n, c) {
        const t = Math.floor(n / 10), o = n % 10;
        return `<div class="blocks-num"><div class="blocks c-${c}">${'<span class="ten"></span>'.repeat(t)}` +
            `${o ? `<span class="ones">${'<span class="one"></span>'.repeat(o)}</span>` : ''}</div>` +
            `<div class="blocks-label">${n}: ${Store.plural(t, 'dziesiątka', 'dziesiątki', 'dziesiątek')}, ${Store.plural(o, 'jedność', 'jedności', 'jedności')}</div></div>`;
    }
    const sign = s => `<span class="op-sign">${s}</span>`;

    function hintBox(strategy, level) {
        return `<div class="hint-title">${strategy.name}</div>${level === 1 ? strategy.h1 : strategy.h2}`;
    }

    // ---------- Dodawanie do 100 ----------
    function addStrategies(a, b) {
        const out = [];
        const tb = tens(b), ob = b % 10, sum = a + b;
        if (b % 10 === 9) {
            out.push({
                name: 'Zaokrąglij do pełnej dziesiątki',
                h1: `Zamiast ${b} dodaj ${b + 1}, bo to łatwiejsze. Potem odejmij 1.`,
                h2: `${a} + ${b + 1} = ${sum + 1}, potem ${sum + 1} ${M} 1 = <b>${sum}</b>`
            });
        }
        if (tb > 0 && ob > 0) {
            const mid = a + tb, need = 10 - mid % 10;
            const tail = (mid % 10 !== 0 && ob > need)
                ? `${mid} + ${need} = ${mid + need}, ${mid + need} + ${ob - need} = <b>${sum}</b>`
                : `${mid} + ${ob} = <b>${sum}</b>`;
            out.push({
                name: 'Najpierw dziesiątki, potem jedności',
                h1: `Rozbij ${b} na ${tb} i ${ob}. Najpierw ${a} + ${tb} = ${mid}, potem dodaj ${ob}.`,
                h2: `${a} + ${tb} = ${mid}, ${tail}`
            });
        }
        if (tb > 0 && ob === 0) {
            out.push({
                name: 'Dodaj pełne dziesiątki',
                h1: `${b} to ${Store.plural(tb / 10, 'dziesiątka', 'dziesiątki', 'dziesiątek')}. Skacz od ${a} co 10: ${a + 10}…`,
                h2: `${a} + ${b} = <b>${sum}</b>`
            });
        }
        if (tb === 0) {
            const need = 10 - a % 10;
            if (a % 10 !== 0 && b > need) {
                out.push({
                    name: 'Dopełnij do pełnej dziesiątki',
                    h1: `Od ${a} do ${a + need} brakuje ${need}. Rozbij ${b} na ${need} i ${b - need}.`,
                    h2: `${a} + ${need} = ${a + need}, potem ${a + need} + ${b - need} = <b>${sum}</b>`
                });
            } else {
                out.push({
                    name: 'Dodaj tylko jedności',
                    h1: `Dziesiątki się nie zmieniają. Dodaj jedności: ${a % 10} + ${b}.`,
                    h2: `${a % 10} + ${b} = ${a % 10 + b}, więc ${a} + ${b} = <b>${sum}</b>`
                });
            }
        }
        if (tb > 0 && ob > 0 && a >= 10) {
            const ta = tens(a), oa = a % 10;
            out.push({
                name: 'Dziesiątki i jedności osobno',
                h1: `Dodaj osobno dziesiątki (${ta} + ${tb}) i jedności (${oa} + ${ob}), a potem połącz.`,
                h2: `${ta} + ${tb} = ${ta + tb}, ${oa} + ${ob} = ${oa + ob}, razem <b>${sum}</b>`
            });
        }
        return out;
    }

    function addTask(a, b) {
        const st = addStrategies(a, b);
        return {
            key: `a:${a}:${b}`, before: `${a} + ${b} = `, answer: a + b,
            speak: `Ile to jest ${a} dodać ${b}?`,
            visual: () => `${blocks(a, 'a')}${sign('+')}${blocks(b, 'b')}`,
            hint: (l, v) => hintBox(st[v % st.length], l),
            variants: st.length
        };
    }
    function genAdd() {
        const r = Math.random();
        if (r < 0.35) { // dwucyfrowa + jednocyfrowa z przekroczeniem dziesiątki
            const o = ri(2, 9), a = ri(1, 8) * 10 + o;
            return addTask(a, ri(11 - o, 9));
        }
        if (r < 0.5) { const a = ri(12, 70); return addTask(a, pick([19, 29, 39].filter(x => a + x <= 100))); }
        const a = ri(12, 78);
        return addTask(a, ri(11, 100 - a));
    }

    // ---------- Odejmowanie do 100 ----------
    function subStrategies(a, b) {
        const out = [];
        const tb = tens(b), ob = b % 10, diff = a - b;
        if (b % 10 === 9) {
            out.push({
                name: 'Odejmij pełną dziesiątkę i oddaj 1',
                h1: `Zamiast ${b} odejmij ${b + 1}. To o 1 za dużo, więc potem dodaj 1.`,
                h2: `${a} ${M} ${b + 1} = ${diff - 1}, potem ${diff - 1} + 1 = <b>${diff}</b>`
            });
        }
        if (tb > 0 && ob > 0) {
            const mid = a - tb;
            const tail = ob > mid % 10 && mid % 10 !== 0
                ? `${mid} ${M} ${mid % 10} = ${tens(mid)}, ${tens(mid)} ${M} ${ob - mid % 10} = <b>${diff}</b>`
                : `${mid} ${M} ${ob} = <b>${diff}</b>`;
            out.push({
                name: 'Najpierw dziesiątki, potem jedności',
                h1: `Rozbij ${b} na ${tb} i ${ob}. Najpierw ${a} ${M} ${tb} = ${mid}, potem odejmij ${ob}.`,
                h2: `${a} ${M} ${tb} = ${mid}, ${tail}`
            });
        }
        if (tb > 0 && ob === 0) {
            out.push({
                name: 'Odejmij pełne dziesiątki',
                h1: `Skacz od ${a} w dół co 10, ${Store.plural(tb / 10, 'raz', 'razy', 'razy')}: ${a - 10}…`,
                h2: `${a} ${M} ${b} = <b>${diff}</b>`
            });
        }
        if (tb === 0) {
            const down = a % 10;
            if (down === 0) {
                out.push({
                    name: 'Pożycz jedną dziesiątkę',
                    h1: `${a} to ${a - 10} i jeszcze 10. Odejmij ${b} od tej dziesiątki: 10 ${M} ${b}.`,
                    h2: `10 ${M} ${b} = ${10 - b}, a ${a - 10} + ${10 - b} = <b>${a - b}</b>`
                });
            } else if (b > down) {
                out.push({
                    name: 'Zejdź do pełnej dziesiątki',
                    h1: `Najpierw odejmij ${down}, żeby dojść do ${tens(a)}. Potem odejmij jeszcze ${b - down}.`,
                    h2: `${a} ${M} ${down} = ${tens(a)}, potem ${tens(a)} ${M} ${b - down} = <b>${diff}</b>`
                });
            } else {
                out.push({
                    name: 'Odejmij tylko jedności',
                    h1: `Dziesiątki się nie zmieniają. Odejmij jedności: ${a % 10} ${M} ${b}.`,
                    h2: `${a % 10} ${M} ${b} = ${a % 10 - b}, więc <b>${diff}</b>`
                });
            }
        }
        if (diff <= 15 && b >= 10) {
            out.push({
                name: 'Licz w górę (dopełnianie)',
                h1: `Liczby ${b} i ${a} są blisko. Policz, ile brakuje od ${b} do ${a}: najpierw do ${tens(b) + 10}.`,
                h2: `Od ${b} do ${tens(b) + 10} jest ${tens(b) + 10 - b}, od ${tens(b) + 10} do ${a} jest ${a - tens(b) - 10}. Razem <b>${diff}</b>`
            });
        }
        return out;
    }

    function subTask(a, b) {
        const st = subStrategies(a, b);
        return {
            key: `s:${a}:${b}`, before: `${a} ${M} ${b} = `, answer: a - b,
            speak: `Ile to jest ${a} odjąć ${b}?`,
            visual: () => `${blocks(a, 'a')}<div class="vcaption">Zabierz ${b}.</div>`,
            hint: (l, v) => hintBox(st[v % st.length], l),
            variants: st.length
        };
    }
    function genSub() {
        const r = Math.random();
        if (r < 0.35) { // dwucyfrowa − jednocyfrowa z przekroczeniem dziesiątki
            const o = ri(0, 7), a = ri(2, 9) * 10 + o;
            return subTask(a, ri(o + 1, 9));
        }
        if (r < 0.5) { const b = pick([19, 29, 39]); return subTask(ri(b + 5, 99), b); }
        if (r < 0.65) { const b = ri(21, 80); return subTask(ri(b + 3, Math.min(99, b + 15)), b); }
        const a = ri(35, 99);
        return subTask(a, ri(11, a - 6));
    }

    // ---------- Pełne setki i dziesiątki (do 1000) ----------
    function bigTask(a, op, b) {
        const ans = op === '+' ? a + b : a - b;
        const z = (a % 100 === 0 && b % 100 === 0) ? 2 : 1;
        const d = 10 ** z;
        const opS = op === '+' ? '+' : M;
        return {
            key: `b:${a}:${op}:${b}`, before: `${a} ${opS} ${b} = `, answer: ans,
            speak: `Ile to jest ${a} ${op === '+' ? 'dodać' : 'odjąć'} ${b}?`,
            hint(l) {
                const zw = z === 2 ? 'dwa zera' : 'jedno zero';
                return `<div class="hint-title">Zakryj zera</div>` + (l === 1
                    ? `Zakryj ${zw} na końcu: ${a / d} ${opS} ${b / d} = ?, a potem dopisz ${zw} z powrotem.`
                    : `${a / d} ${opS} ${b / d} = ${ans / d}, więc <b>${ans}</b>`);
            }
        };
    }
    function genBig() {
        const r = Math.random();
        if (r < 0.3) { const x = ri(1, 8); return bigTask(x * 100, '+', ri(1, 10 - x) * 100); }
        if (r < 0.45) { const x = ri(3, 10); return bigTask(x * 100, '-', ri(1, x - 1) * 100); }
        if (r < 0.75) { const x = ri(11, 92); return bigTask(x * 10, '+', ri(2, Math.min(9, 100 - x)) * 10); }
        const x = ri(12, 99);
        return bigTask(x * 10, '-', ri(2, Math.min(9, x - 3)) * 10);
    }

    // ---------- Dzielenie ----------
    function dotGrid(rows, cols) {
        return `<div class="array">${Array.from({ length: rows }, () => `<div class="arow">${'<span class="adot dot-a"></span>'.repeat(cols)}</div>`).join('')}</div>`;
    }
    function divTask(b, q) {
        const a = b * q;
        const st = [];
        if (b === 2) st.push({ name: 'Dzielenie przez 2 to połowa', h1: `Weź połowę z ${a}. Rozbij na dziesiątki i jedności i weź połowę każdej części.`, h2: `Połowa z ${a} to <b>${q}</b>` });
        if (b === 10) st.push({ name: 'Dzielenie przez 10', h1: `Skreśl zero na końcu liczby ${a}.`, h2: `${a} : 10 = <b>${q}</b>` });
        if (b === 5) st.push({ name: 'Sztuczka z piątką', h1: `Pomnóż ${a} przez 2, a potem skreśl zero.`, h2: `${a} · 2 = ${a * 2}, skreślamy zero: <b>${q}</b>` });
        st.push({ name: 'Mnożenie od tyłu', h1: `Zapytaj: ${b} razy ile daje ${a}? ${b} · ? = ${a}`, h2: `${b} · ${q} = ${a}, więc ${a} : ${b} = <b>${q}</b>` });
        st.push({
            name: 'Licz skokami', h1: `Skacz co ${b}: ${b}, ${2 * b}, ${3 * b}… aż dojdziesz do ${a}. Ile było skoków?`,
            h2: `${Array.from({ length: q }, (_, i) => (i + 1) * b).join(', ')}: to ${Store.plural(q, 'skok', 'skoki', 'skoków')}, więc <b>${q}</b>`
        });
        return {
            key: `d:${a}:${b}`, before: `${a} : ${b} = `, answer: q,
            speak: `Ile to jest ${a} podzielić przez ${b}?`,
            visual: l => l === 2 ? dotGrid(b, q) + `<div class="vcaption">${a} kropek w ${Store.plural(b, 'rzędzie', 'rzędach', 'rzędach')}, po ${q} w każdym</div>` : '',
            hint: (l, v) => hintBox(st[v % st.length], l),
            variants: st.length
        };
    }
    const genDiv = () => divTask(ri(2, 10), ri(2, 10));

    // ---------- Okienka (równania) ----------
    function boxTask(kind) {
        let before, after, ans, h1, h2, speak;
        const x = ri(2, 10), y = ri(2, 10);
        switch (kind) {
            case 0: { const b = ri(5, 60), c = b + ri(5, 99 - b); ans = c - b; before = ''; after = ` + ${b} = ${c}`; h1 = `Jaka liczba po dodaniu ${b} daje ${c}? Odejmij: ${c} ${M} ${b}.`; h2 = `${c} ${M} ${b} = <b>${ans}</b>. Sprawdź: ${ans} + ${b} = ${c} ✓`; speak = `Jaka liczba dodać ${b} daje ${c}?`; break; }
            case 1: { const a = ri(5, 60), c = a + ri(5, 99 - a); ans = c - a; before = `${a} + `; after = ` = ${c}`; h1 = `Ile trzeba dodać do ${a}, żeby było ${c}? Odejmij: ${c} ${M} ${a}.`; h2 = `${c} ${M} ${a} = <b>${ans}</b>. Sprawdź: ${a} + ${ans} = ${c} ✓`; speak = `${a} dodać ile daje ${c}?`; break; }
            case 2: { const b = ri(5, 40), c = ri(5, 99 - b); ans = c + b; before = ''; after = ` ${M} ${b} = ${c}`; h1 = `Od jakiej liczby odjęto ${b} i zostało ${c}? Dodaj: ${c} + ${b}.`; h2 = `${c} + ${b} = <b>${ans}</b>. Sprawdź: ${ans} ${M} ${b} = ${c} ✓`; speak = `Jaka liczba odjąć ${b} daje ${c}?`; break; }
            case 3: { const a = ri(20, 99), c = ri(3, a - 3); ans = a - c; before = `${a} ${M} `; after = ` = ${c}`; h1 = `Ile trzeba zabrać z ${a}, żeby zostało ${c}? Policz: ${a} ${M} ${c}.`; h2 = `${a} ${M} ${c} = <b>${ans}</b>. Sprawdź: ${a} ${M} ${ans} = ${c} ✓`; speak = `${a} odjąć ile daje ${c}?`; break; }
            case 4: { ans = x; before = ''; after = ` · ${y} = ${x * y}`; h1 = `Jaka liczba razy ${y} daje ${x * y}? Podziel: ${x * y} : ${y}.`; h2 = `${x * y} : ${y} = <b>${x}</b>. Sprawdź: ${x} · ${y} = ${x * y} ✓`; speak = `Jaka liczba razy ${y} daje ${x * y}?`; break; }
            case 5: { ans = y; before = `${x} · `; after = ` = ${x * y}`; h1 = `${x} razy ile daje ${x * y}? Podziel: ${x * y} : ${x}.`; h2 = `${x * y} : ${x} = <b>${y}</b>. Sprawdź: ${x} · ${y} = ${x * y} ✓`; speak = `${x} razy ile daje ${x * y}?`; break; }
            case 6: { ans = x * y; before = ''; after = ` : ${y} = ${x}`; h1 = `Jaką liczbę podzielono przez ${y} i wyszło ${x}? Pomnóż: ${x} · ${y}.`; h2 = `${x} · ${y} = <b>${ans}</b>. Sprawdź: ${ans} : ${y} = ${x} ✓`; speak = `Jaka liczba podzielić przez ${y} daje ${x}?`; break; }
            default: { ans = y; before = `${x * y} : `; after = ` = ${x}`; h1 = `Przez ile podzielić ${x * y}, żeby wyszło ${x}? Podziel: ${x * y} : ${x}.`; h2 = `${x * y} : ${x} = <b>${y}</b>. Sprawdź: ${x * y} : ${y} = ${x} ✓`; speak = `${x * y} podzielić przez ile daje ${x}?`; }
        }
        return {
            key: `o:${kind}:${before}${after}`, before, after, answer: ans, speak,
            hint: l => `<div class="hint-title">Działanie odwrotne</div>${l === 1 ? h1 : h2}`
        };
    }
    const genBox = () => boxTask(ri(0, 7));

    // ---------- Kolejność działań ----------
    const OPS = { '*': '·', '/': ':', '+': '+', '-': M };
    const fmt = tokens => tokens.map(t => typeof t === 'string' ? (OPS[t] || t) : t).join(' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
    const calc = (l, op, r) => op === '*' ? l * r : op === '/' ? l / r : op === '+' ? l + r : l - r;

    function nextOp(tokens) {
        let open = -1, close = -1;
        for (let i = 0; i < tokens.length; i++) {
            if (tokens[i] === '(') open = i;
            else if (tokens[i] === ')') { close = i; break; }
        }
        const s = open !== -1 ? open + 1 : 0, e = close !== -1 ? close - 1 : tokens.length - 1;
        let low = null;
        for (let i = s + 1; i <= e - 1; i += 2) {
            const entry = { i, op: tokens[i], l: tokens[i - 1], r: tokens[i + 1], inParens: open !== -1, result: calc(tokens[i - 1], tokens[i], tokens[i + 1]), label: `${tokens[i - 1]} ${OPS[tokens[i]]} ${tokens[i + 1]}` };
            if (tokens[i] === '*' || tokens[i] === '/') return entry;
            if (!low) low = entry;
        }
        return low;
    }
    function apply(tokens, op) {
        const t = [...tokens];
        t.splice(op.i - 1, 3, op.result);
        for (let i = 0; i < t.length - 2; i++) {
            if (t[i] === '(' && typeof t[i + 1] === 'number' && t[i + 2] === ')') { t.splice(i, 3, t[i + 1]); break; }
        }
        return t;
    }
    function solveSteps(tokens) {
        const steps = [];
        let t = tokens;
        while (t.length > 1) {
            const op = nextOp(t);
            if (!op || !Number.isInteger(op.result) || op.result < 0) return null;
            steps.push({ tokens: t, op });
            t = apply(t, op);
        }
        return { steps, answer: t[0] };
    }
    function why(op) {
        if (op.inParens) return 'Najpierw liczymy to, co jest w nawiasie.';
        if (op.op === '*' || op.op === '/') return 'Mnożenie i dzielenie liczymy przed dodawaniem i odejmowaniem.';
        return 'Zostało tylko dodawanie i odejmowanie: liczymy po kolei od lewej.';
    }
    function highlight(tokens, op) {
        return tokens.map((t, i) => {
            const s = typeof t === 'string' ? (OPS[t] || t) : t;
            if (i === op.i - 1) return `<mark>${s}`;
            if (i === op.i + 1) return `${s}</mark>`;
            return s;
        }).join(' ').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')');
    }

    const TEMPLATES = [
        () => { const a = ri(3, 15), b = ri(2, 6), c = ri(2, 6), d = ri(1, 9); return [a, '+', b, '*', c, '-', d]; },
        () => { const b = ri(2, 6), c = ri(2, 6), a = ri(b * c, 40), d = ri(2, 10); return [a, '-', b, '*', c, '+', d]; },
        () => { const b = ri(2, 7), q = ri(2, 8), a = ri(2, 12), d = ri(1, 8); return [a, '+', b * q, '/', b, '+', d]; },
        () => { const a = ri(2, 6), b = ri(2, 6), c = ri(2, 5), d = ri(2, 5); return [a, '*', b, '+', c, '*', d]; },
        () => { const a = ri(2, 9), b = ri(2, 9), c = ri(2, 6), d = ri(1, 12); return ['(', a, '+', b, ')', '*', c, '-', d]; },
        () => { const a = ri(12, 24), b = ri(2, 8), c = ri(2, 6), d = ri(2, 10); return [d, '+', '(', a, '-', b, ')', '*', c]; },
        () => { const c = ri(2, 6), q = ri(3, 9), b = ri(2, 8), a = c * q - b, d = ri(2, 10); return ['(', a, '+', b, ')', '/', c, '+', d]; },
        () => { const a = ri(2, 7), b = ri(2, 7), c = ri(2, 6), d = ri(2, 6); return [a, '*', '(', b, '+', c, ')', '-', d]; },
        () => { const a = ri(20, 45), b = ri(2, 5), c = ri(2, 4), d = ri(2, 5), e = ri(2, 9); return [a, '-', '(', b, '+', c, '*', d, ')', '+', e]; }
    ];
    function randomExpr(filter = () => true) {
        for (let n = 0; n < 500; n++) {
            const tokens = pick(TEMPLATES)();
            const sol = solveSteps(tokens);
            if (sol && filter(tokens)) return { tokens, sol };
        }
        const tokens = [4, '+', 3, '*', 2];
        return { tokens, sol: solveSteps(tokens) };
    }

    // Wszystkie działania w wyrażeniu, każde opisane swoimi sąsiadami.
    // Gdy obok stoi nawias, pokazujemy cały nawias, np. „(19 − 5) · 3”.
    function opsOf(tokens) {
        const groupLeft = i => { // i wskazuje ')'
            let d = 0;
            for (let j = i; j >= 0; j--) { if (tokens[j] === ')') d++; if (tokens[j] === '(') d--; if (d === 0) return fmt(tokens.slice(j, i + 1)); }
            return '';
        };
        const groupRight = i => { // i wskazuje '('
            let d = 0;
            for (let j = i; j < tokens.length; j++) { if (tokens[j] === '(') d++; if (tokens[j] === ')') d--; if (d === 0) return fmt(tokens.slice(i, j + 1)); }
            return '';
        };
        const list = [];
        for (let i = 1; i < tokens.length - 1; i++) {
            if (!['+', '-', '*', '/'].includes(tokens[i])) continue;
            const l = tokens[i - 1] === ')' ? groupLeft(i - 1) : tokens[i - 1];
            const r = tokens[i + 1] === '(' ? groupRight(i + 1) : tokens[i + 1];
            list.push({ i, label: `${l} ${OPS[tokens[i]]} ${r}` });
        }
        return list;
    }
    const sayExpr = str => str.replace(/·/g, 'razy').replace(/:/g, 'podzielić przez').replace(/−/g, 'minus');

    function opTip(op) {
        const [l, r] = [op.l, op.r];
        if (op.op === '*') return `Mnożenie z tabliczki: ${l} · ${r}. Jeśli nie pamiętasz, policz ${r} · ${l} albo dodawaj po ${l}.`;
        if (op.op === '/') return `Dzielenie to mnożenie od tyłu: ${r} · ? = ${l}.`;
        if (op.op === '+') return `Dodaj: najpierw dziesiątki, potem jedności.`;
        return `Odejmij: najpierw dziesiątki, potem jedności.`;
    }

    // Wyrażenie liczone etapami: wybierz działanie → wpisz jego wynik → wyrażenie się skraca → …
    function orderTask() {
        const { tokens, sol } = randomExpr();
        const n = sol.steps.length;
        const after = j => (j + 1 < n ? fmt(sol.steps[j + 1].tokens) : String(sol.answer));
        // Zapis dotychczasowych kroków: pierwsze wyrażenie i kolejne skrócone wersje
        const trail = k => k === 0 ? '' :
            `<div class="trail">${fmt(tokens)}${Array.from({ length: k }, (_, j) =>
                `<br>= ${j === n - 1 ? `<b>${sol.answer}</b>` : after(j)}`).join('')}</div>`;
        const rules = `<div class="rules"><span>1. nawiasy ( )</span><span>2. · i :</span><span>3. + i ${M}</span></div>`;

        const steps = [];
        sol.steps.forEach(({ tokens: t, op }, j) => {
            const options = opsOf(t);
            if (options.length >= 2) {
                steps.push({
                    before: null,
                    prompt: `<div class="center">Krok ${j + 1}: które działanie liczymy teraz?</div><div class="center"><span class="expr">${fmt(t)}</span></div>`,
                    choices: shuffle(options.map(o => ({ label: o.label, value: o.i }))),
                    answer: op.i,
                    speak: 'Które działanie liczymy teraz?',
                    visual: l => trail(j) + (l < 2 ? rules : `<div class="expr">${highlight(t, op)}</div>`),
                    hint: l => `<div class="hint-title">Kolejność działań</div>${why(op)}` + (l === 2 ? ` Teraz: <b>${op.label}</b>.` : '')
                });
            }
            steps.push({
                before: `${op.label} = `,
                prompt: `<div class="center">Krok ${j + 1}: policz zaznaczone działanie${options.length < 2 ? ' (zostało już tylko jedno)' : ''}</div><div class="center"><span class="expr">${highlight(t, op)}</span></div>`,
                answer: op.result,
                speak: `Ile to jest ${sayExpr(op.label)}?`,
                visual: l => trail(l === 2 ? j + 1 : j),
                hint: l => `<div class="hint-title">Policz ${op.label}</div>` + (l === 1 ? opTip(op) : `${op.label} = <b>${op.result}</b>`)
            });
        });

        return { key: `k:${fmt(tokens)}`, steps, answer: sol.answer, speak: `Oblicz: ${sayExpr(fmt(tokens))}` };
    }

    function firstOpTask() {
        // Tylko wyrażenia, w których da się wybrać spośród co najmniej dwóch działań
        const { tokens, sol } = randomExpr(t => opsOf(t).length >= 2);
        const first = sol.steps[0].op;
        const choices = shuffle(opsOf(tokens).map(o => ({ label: o.label, value: o.i })));
        return {
            key: `w:${fmt(tokens)}`, before: null, answer: first.i, choices,
            prompt: `<div class="center">Które działanie liczymy <b>najpierw</b>?</div><div class="center"><span class="expr">${fmt(tokens)}</span></div>`,
            speak: 'Które działanie liczymy najpierw?',
            visual: l => l === 0 ? `<div class="rules"><span>1. nawiasy ( )</span><span>2. · i :</span><span>3. + i ${M}</span></div>` : `<div class="expr">${highlight(tokens, first)}</div>`,
            hint: l => `<div class="hint-title">Kolejność działań</div>${why(first)}` + (l === 2 ? ` Najpierw: <b>${first.label}</b>.` : '')
        };
    }

    // ---------- Zadania tekstowe ----------
    const NAMES = ['Ola', 'Kuba', 'Zosia', 'Antek', 'Maja', 'Staś', 'Hania', 'Franek', 'Lena', 'Tymek'];
    function twoNames() { const s = shuffle(NAMES); return [s[0], s[1]]; }
    const THINGS = [
        ['naklejkę', 'naklejki', 'naklejek'], ['kulkę', 'kulki', 'kulek'], ['karteczkę', 'karteczki', 'karteczek'],
        ['cukierka', 'cukierki', 'cukierków'], ['kasztana', 'kasztany', 'kasztanów']
    ];
    const kw = s => `<span class="kw">${s}</span>`;

    const WORD = [
        () => { // o ile więcej
            const [x, y] = twoNames(), th = pick(THINGS), b = ri(8, 40), a = b + ri(3, 40);
            return { t: `${x} ma ${Store.plural(a, ...th)}, a ${y} ma ${Store.plural(b, ...th)}. ${kw('O ile więcej')} ma ${x}?`, ans: a - b, unit: '',
                h1: '„O ile więcej?” to pytanie o różnicę, więc <b>odejmujemy</b>: większa liczba minus mniejsza.', h2: `${a} ${M} ${b} = <b>${a - b}</b>` };
        },
        () => { // o ile mniej
            const [x, y] = twoNames(), th = pick(THINGS), b = ri(8, 40), a = b + ri(3, 40);
            return { t: `${x} ma ${Store.plural(b, ...th)}, a ${y} ma ${Store.plural(a, ...th)}. ${kw('O ile mniej')} ma ${x}?`, ans: a - b, unit: '',
                h1: '„O ile mniej?” to też pytanie o różnicę, więc <b>odejmujemy</b>: większa minus mniejsza.', h2: `${a} ${M} ${b} = <b>${a - b}</b>` };
        },
        () => { // o k więcej → dodaj
            const [x, y] = twoNames(), th = pick(THINGS), a = ri(10, 50), k = ri(5, 40);
            return { t: `${x} ma ${Store.plural(a, ...th)}. ${y} ma ${kw(`o ${k} więcej`)}. Ile ma ${y}?`, ans: a + k, unit: '',
                h1: '„O tyle więcej” znaczy: tyle samo i jeszcze trochę, więc <b>dodajemy</b>.', h2: `${a} + ${k} = <b>${a + k}</b>` };
        },
        () => { // o k mniej → odejmij
            const [x, y] = twoNames(), th = pick(THINGS), a = ri(25, 90), k = ri(5, a - 5);
            return { t: `${x} ma ${Store.plural(a, ...th)}. ${y} ma ${kw(`o ${k} mniej`)}. Ile ma ${y}?`, ans: a - k, unit: '',
                h1: '„O tyle mniej” znaczy: zabierz tyle, więc <b>odejmujemy</b>.', h2: `${a} ${M} ${k} = <b>${a - k}</b>` };
        },
        () => { // ile razy więcej → dziel
            const [x, y] = twoNames(), th = pick(THINGS), b = ri(2, 10), k = ri(2, 9), a = b * k;
            return { t: `${x} ma ${Store.plural(a, ...th)}, a ${y} ma ${Store.plural(b, ...th)}. ${kw('Ile razy więcej')} ma ${x}?`, ans: k, unit: '',
                h1: '„Ile razy więcej?” to pytanie, ile razy mniejsza liczba mieści się w większej, więc <b>dzielimy</b>.', h2: `${a} : ${b} = <b>${k}</b>` };
        },
        () => { // k razy więcej → mnóż
            const [x, y] = twoNames(), th = pick(THINGS), a = ri(2, 10), k = ri(2, 9);
            return { t: `${x} ma ${Store.plural(a, ...th)}. ${y} ma ${kw(`${k} razy więcej`)}. Ile ma ${y}?`, ans: a * k, unit: '',
                h1: '„Tyle razy więcej” znaczy: weź tę liczbę tyle razy, więc <b>mnożymy</b>.', h2: `${a} · ${k} = <b>${a * k}</b>` };
        },
        () => { // zakupy z resztą
            const [x] = twoNames();
            const item = pick([
                { one: 'Jedna bułka', forms: ['bułkę', 'bułki', 'bułek'] },
                { one: 'Jeden zeszyt', forms: ['zeszyt', 'zeszyty', 'zeszytów'] },
                { one: 'Jeden lizak', forms: ['lizaka', 'lizaki', 'lizaków'] },
                { one: 'Jedno jabłko', forms: ['jabłko', 'jabłka', 'jabłek'] }
            ]);
            const p = ri(2, 6), n = ri(2, 5), note = p * n < 20 ? 20 : 50;
            return { t: `${item.one} kosztuje ${p} zł. ${x} kupuje ${Store.plural(n, ...item.forms)} i płaci banknotem ${note} zł. ${kw('Ile reszty')} dostanie?`, ans: note - p * n, unit: 'zł',
                h1: `Dwa kroki: najpierw policz, ile kosztują zakupy (${n} · ${p}), a potem odejmij to od ${note} zł.`, h2: `${n} · ${p} = ${n * p} zł, ${note} ${M} ${n * p} = <b>${note - n * p}</b> zł` };
        },
        () => { // podział na grupy
            const per = ri(2, 6), g = ri(3, 8), all = per * g;
            return { t: `W klasie jest ${all} dzieci. Pani dzieli je na ${kw(`zespoły po ${per}`)}. Ile będzie zespołów?`, ans: g, unit: '',
                h1: `Sprawdź, ile razy ${per} mieści się w ${all}, czyli <b>podziel</b>.`, h2: `${all} : ${per} = <b>${g}</b>` };
        },
        () => { // kieszonkowe
            const [x] = twoNames(), a = ri(3, 10), w = ri(2, 6);
            return { t: `${x} dostaje ${a} zł kieszonkowego ${kw('co tydzień')}. Ile złotych uzbiera przez ${w} tygodni?`, ans: a * w, unit: 'zł',
                h1: `Co tydzień tyle samo, ${w} razy: <b>mnożymy</b>.`, h2: `${a} · ${w} = <b>${a * w}</b> zł` };
        }
    ];
    function wordTask() {
        const idx = ri(0, WORD.length - 1);
        const w = WORD[idx]();
        return {
            key: `t:${idx}:${w.t}`, prompt: w.t, before: 'Odpowiedź: ', after: w.unit ? ` ${w.unit}` : '', answer: w.ans,
            speak: w.t.replace(/<[^>]+>/g, ''),
            hint: l => `<div class="hint-title">Słowa-klucze</div>${l === 1 ? w.h1 : w.h2}`
        };
    }

    // ---------- Zegar ----------
    const pad2 = n => String(n).padStart(2, '0');
    const timeLabel = (h, m) => `${h}:${pad2(m)}`;
    function clockSVG(h, m) {
        const nums = Array.from({ length: 12 }, (_, i) => {
            const n = i + 1, ang = n * 30 * Math.PI / 180;
            return `<text x="${100 + 72 * Math.sin(ang)}" y="${100 - 72 * Math.cos(ang) + 7}" text-anchor="middle" font-size="19" font-weight="800" fill="#27304A">${n}</text>`;
        }).join('');
        const ticks = Array.from({ length: 60 }, (_, i) => {
            const ang = i * 6 * Math.PI / 180, r1 = i % 5 ? 88 : 84;
            return `<line x1="${100 + r1 * Math.sin(ang)}" y1="${100 - r1 * Math.cos(ang)}" x2="${100 + 92 * Math.sin(ang)}" y2="${100 - 92 * Math.cos(ang)}" stroke="#C9BBA3" stroke-width="${i % 5 ? 1 : 2.5}"/>`;
        }).join('');
        const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
        return `<svg class="clock" viewBox="0 0 200 200" role="img" aria-label="zegar">
            <circle cx="100" cy="100" r="96" fill="#fff" stroke="#27304A" stroke-width="4"/>${ticks}${nums}
            <line x1="100" y1="100" x2="100" y2="48" stroke="#3B82F6" stroke-width="8" stroke-linecap="round" transform="rotate(${ha} 100 100)"/>
            <line x1="100" y1="100" x2="100" y2="22" stroke="#F97316" stroke-width="5" stroke-linecap="round" transform="rotate(${ma} 100 100)"/>
            <circle cx="100" cy="100" r="6" fill="#27304A"/></svg>`;
    }
    function clockTask() {
        const r = Math.random();
        const h = ri(1, 12);
        const m = r < 0.3 ? pick([0, 30]) : r < 0.6 ? pick([15, 45]) : ri(1, 11) * 5;
        const right = timeLabel(h, m);
        const wrong = new Set();
        const hp = x => ((x - 1 + 12) % 12) + 1;
        if (m !== 0) wrong.add(timeLabel(m / 5, (h % 12) * 5)); // pomylone wskazówki
        wrong.add(timeLabel(hp(h + 1), m));                    // godzina za dużo (częsty błąd)
        wrong.add(timeLabel(hp(h - 1), m));
        wrong.add(timeLabel(h, (m + 15) % 60));
        wrong.add(timeLabel(h, (m + 55) % 60));
        wrong.delete(right);
        const choices = shuffle([right, ...shuffle([...wrong]).slice(0, 3)]).map(l => ({ label: l, value: l }));
        const minuteNum = m === 0 ? 12 : m / 5;
        return {
            key: `c:${h}:${m}`, before: null, answer: right, choices,
            prompt: '<div style="text-align:center">Która godzina?</div>',
            speak: 'Która godzina jest na zegarze?',
            visual: () => clockSVG(h, m),
            hint: l => `<div class="hint-title">Jak czytać zegar</div>` + (l === 1
                ? 'Krótka <b style="color:#3B82F6">niebieska</b> wskazówka pokazuje godzinę, długa <b style="color:#F97316">pomarańczowa</b> pokazuje minuty. Każda liczba na tarczy to 5 minut.'
                : `Długa wskazówka jest na ${minuteNum}: ${minuteNum === 12 ? 'pełna godzina, 0 minut' : `${minuteNum} · 5 = ${m} minut`}. Krótka ${m === 0 ? 'jest dokładnie na' : 'minęła już'} ${h}. Godzina: <b>${right}</b>`)
        };
    }

    // ---------- Liczby rzymskie ----------
    function roman(n) {
        const map = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
        let s = '';
        for (const [v, r] of map) while (n >= v) { s += r; n -= v; }
        return s;
    }
    function romanParts(n) {
        const parts = [];
        const t = Math.floor(n / 10), o = n % 10;
        for (let i = 0; i < t; i++) parts.push(['X', 10]);
        if (o) parts.push([roman(o), o]);
        return parts;
    }
    const ROMAN_TIPS = 'I = 1, V = 5, X = 10. Znaki dodajemy (VI = 5 + 1). Gdy mniejszy znak stoi <b>przed</b> większym, odejmujemy go (IV = 5 − 1, IX = 10 − 1).';
    function romanTask() {
        const n = ri(1, 39);
        const r = roman(n);
        const parts = romanParts(n);
        const breakdown = `${r} = ${parts.map(p => p[0]).join(' + ')} = ${parts.map(p => p[1]).join(' + ')} = <b>${n}</b>`;
        if (Math.random() < 0.5) {
            return {
                key: `r:${n}`, before: `${r} = `, after: '', answer: n,
                prompt: '<div style="text-align:center">Jaka to liczba?</div>',
                speak: 'Jaka to liczba rzymska?',
                hint: l => `<div class="hint-title">Liczby rzymskie</div>${l === 1 ? ROMAN_TIPS : breakdown}`
            };
        }
        const wrong = new Set();
        [-1, 1, -5, 5, -10, 10].forEach(d => { if (n + d >= 1 && n + d <= 39) wrong.add(roman(n + d)); });
        if (r.includes('IV')) wrong.add(r.replace('IV', 'VI'));
        if (r.includes('IX')) wrong.add(r.replace('IX', 'XI'));
        if (r.includes('VI')) wrong.add(r.replace('VI', 'IV'));
        wrong.delete(r);
        const choices = shuffle([r, ...shuffle([...wrong]).slice(0, 3)]).map(x => ({ label: `<span class="roman">${x}</span>`, value: x }));
        return {
            key: `R:${n}`, before: null, answer: r, choices,
            prompt: `<div style="text-align:center">Jak zapisać po rzymsku liczbę <b style="font-size:1.4em">${n}</b>?</div>`,
            speak: `Jak zapisać po rzymsku liczbę ${n}?`,
            hint: l => `<div class="hint-title">Liczby rzymskie</div>${l === 1 ? ROMAN_TIPS : breakdown}`
        };
    }

    // ---------- Powtórki trudnych zadań ----------
    function withReview(gen, rebuild) {
        return function () {
            if (rebuild && Math.random() < 0.3) {
                const weak = Store.weakFacts(BUCKET).map(rebuild).filter(Boolean);
                if (weak.length) return pick(weak);
            }
            return gen();
        };
    }
    const rebuildBy = (prefix, fn) => key => {
        const p = key.split(':');
        return p[0] === prefix ? fn(p.slice(1)) : null;
    };

    // ---------- Sztuczki (panel 💡) ----------
    const TIPS = {
        add: `<h4>Dodawanie w pamięci</h4><ul>
            <li><b>Najpierw dziesiątki, potem jedności:</b> 47 + 25 → 47 + 20 = 67 → 67 + 5 = 72.</li>
            <li><b>Dopełnij do pełnej dziesiątki:</b> 67 + 5 → 67 + 3 = 70 → 70 + 2 = 72.</li>
            <li><b>Dziewiątki zaokrąglaj:</b> 34 + 29 → 34 + 30 − 1 = 63.</li></ul>`,
        sub: `<h4>Odejmowanie w pamięci</h4><ul>
            <li><b>Najpierw dziesiątki, potem jedności:</b> 72 − 25 → 72 − 20 = 52 → 52 − 5 = 47.</li>
            <li><b>Zejdź do pełnej dziesiątki:</b> 52 − 5 → 52 − 2 = 50 → 50 − 3 = 47.</li>
            <li><b>Dziewiątki:</b> 61 − 19 → 61 − 20 + 1 = 42.</li>
            <li><b>Liczby blisko siebie?</b> Licz w górę: 52 − 47 → od 47 do 50 to 3, od 50 do 52 to 2, razem 5.</li></ul>`,
        big: `<h4>Duże liczby</h4><p><b>Zakryj zera.</b> 300 + 400: to jak 3 + 4 = 7, więc 700. 450 + 30: to jak 45 + 3 = 48, więc 480.</p>`,
        div: `<h4>Dzielenie</h4><ul>
            <li><b>Dzielenie to mnożenie od tyłu:</b> 42 : 6 = ?, bo 6 · ? = 42.</li>
            <li><b>: 2</b> to połowa. <b>: 10</b> skreśla zero. <b>: 5</b> = pomnóż przez 2 i skreśl zero (35 · 2 = 70 → 7).</li></ul>`,
        box: `<h4>Okienka</h4><p>Odwróć działanie: <b>+</b> sprawdzasz odejmowaniem, <b>·</b> dzieleniem. □ + 8 = 15 → 15 − 8 = 7. Na końcu <b>wstaw wynik do okienka i sprawdź</b>.</p>`,
        order: `<h4>Kolejność działań</h4><ol><li>Nawiasy ( )</li><li>Mnożenie · i dzielenie : (od lewej)</li><li>Dodawanie + i odejmowanie − (od lewej)</li></ol><p>Rymowanka: <i>najpierw nawias, potem razy i dzielenie, na końcu plus i minus, i po zmartwieniu!</i></p>`,
        word: `<h4>Słowa-klucze</h4><ul>
            <li><b>„o ile więcej / mniej?”</b> → odejmujemy</li>
            <li><b>„o 5 więcej”</b> → dodajemy, <b>„o 5 mniej”</b> → odejmujemy</li>
            <li><b>„ile razy więcej?”</b> → dzielimy</li>
            <li><b>„3 razy więcej”</b> → mnożymy</li></ul><p>Przeczytaj zadanie dwa razy. Zastanów się: co wiem? o co pytają?</p>`,
        clock: `<h4>Zegar</h4><ul><li>Krótka wskazówka: godziny. Długa: minuty.</li><li>Każda liczba na tarczy to 5 minut: 3 → 15 minut, 6 → 30 minut (wpół do), 9 → 45 minut.</li><li>Gdy długa wskazówka jest po prawej stronie, krótka dopiero co minęła godzinę. Gdy po lewej, krótka zbliża się do następnej.</li></ul>`,
        roman: `<h4>Liczby rzymskie</h4><p>I = 1, V = 5, X = 10.</p><ul><li>Znaki dodajemy: XII = 10 + 1 + 1 = 12.</li><li>Mniejszy znak <b>przed</b> większym odejmujemy: IV = 4, IX = 9, XIV = 14.</li><li>Ten sam znak najwyżej 3 razy z rzędu: III, ale 4 to IV.</li></ul>`
    };

    const LIST = [
        { id: 'k3-dod100', sec: 'pamiec', title: 'Dodawanie do 100', emoji: '➕', desc: 'np. 47 + 25', tips: TIPS.add,
            gen: withReview(genAdd, rebuildBy('a', p => addTask(+p[0], +p[1]))) },
        { id: 'k3-od100', sec: 'pamiec', title: 'Odejmowanie do 100', emoji: '➖', desc: 'np. 72 − 25', tips: TIPS.sub,
            gen: withReview(genSub, rebuildBy('s', p => subTask(+p[0], +p[1]))) },
        { id: 'k3-dziel', sec: 'pamiec', title: 'Dzielenie', emoji: '➗', desc: 'Tabliczka od tyłu', tips: TIPS.div,
            gen: withReview(genDiv, rebuildBy('d', p => divTask(+p[1], +p[0] / +p[1]))) },
        { id: 'k3-setki', sec: 'pamiec', title: 'Pełne setki i dziesiątki', emoji: '💯', desc: 'np. 450 + 30, do 1000', tips: TIPS.big, gen: genBig },
        { id: 'k3-okienka', sec: 'pamiec', title: 'Okienka', emoji: '🔲', desc: 'np. □ + 27 = 45', tips: TIPS.box, gen: genBox },
        { id: 'k3-pierwsze', sec: 'pamiec', title: 'Co liczymy najpierw?', emoji: '👆', desc: 'Kolejność działań: wybierz', tips: TIPS.order, gen: firstOpTask },
        { id: 'k3-kolejnosc', sec: 'pamiec', title: 'Kolejność działań', emoji: '🧩', desc: 'Krok po kroku, np. (4 + 3) · 2 − 5', tips: TIPS.order, gen: orderTask, round: 5 },
        { id: 'k3-tekstowe', sec: 'zycie', title: 'Zadania tekstowe', emoji: '📖', desc: 'O ile więcej? Ile razy?', tips: TIPS.word, gen: wordTask },
        { id: 'k3-zegar', sec: 'zycie', title: 'Zegar', emoji: '🕒', desc: 'Która godzina?', tips: TIPS.clock, gen: clockTask },
        { id: 'k3-rzymskie', sec: 'zycie', title: 'Liczby rzymskie', emoji: '🏛️', desc: 'I, V, X', tips: TIPS.roman, gen: romanTask }
    ];
    LIST.forEach(a => Game.register({ ...a, bucket: BUCKET }));

    window.Klasa3 = {
        clockSVG,
        list: sec => LIST.filter(a => a.sec === sec).map(a => ({ ...a, href: `#/gra/${a.id}` })),
        // do testów
        _tasks: { addTask, subTask, divTask, bigTask, boxTask, orderTask, firstOpTask, wordTask, clockTask, romanTask, genAdd, genSub, genBig, roman }
    };
})();
