// Dodatkowe gry dla 1. klasy: porównywanie, sąsiedzi liczb, okienka do 20, pełne dziesiątki,
// zadania z obrazkami, pieniądze, zegar, figury.
(function () {
    const { ri, pick, shuffle } = Util;
    const { frame } = Klasa1;
    const P = Store.plural;
    const M = '−';
    const LT = '&lt;', GT = '&gt;';

    // Ramki dziesiątkowe na liczby do 20: jedna albo dwie ramki
    function frames(spec) {
        const cells = [];
        spec.forEach(([k, n]) => { for (let i = 0; i < n; i++) cells.push(k); });
        const total = cells.length > 10 ? 20 : 10;
        while (cells.length < total) cells.push('e');
        return frame(cells.slice(0, 10)) + (total > 10 ? frame(cells.slice(10)) : '');
    }
    const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
    const hintT = (title, body) => `<div class="hint-title">${title}</div>${body}`;

    // ---------- Porównywanie ----------
    function miniDots(n, cls) {
        let html = '';
        for (let i = 0; i < n; i++) html += `<span class="${cls}${i % 5 === 4 ? ' gap' : ''}"></span>`;
        return `<div class="mini-dots">${html || '<em>0</em>'}</div>`;
    }
    function compareTask() {
        let left, lv;
        if (Math.random() < 0.3) { const a = ri(1, 10), b = ri(1, 20 - a); left = `${a} + ${b}`; lv = a + b; }
        else { lv = ri(0, 20); left = String(lv); }
        const rv = Math.random() < 0.2 ? lv : ri(0, 20);
        const ans = lv < rv ? '<' : lv > rv ? '>' : '=';
        const sym = { '<': LT, '>': GT, '=': '=' };
        const isExpr = left.includes('+');
        return {
            key: `C:${left}:${rv}`, before: null, answer: ans,
            prompt: `<div class="center">Jaki znak wstawić?</div><div class="center cmp">${left} <span class="cmp-box">?</span> ${rv}</div>`,
            choices: ['<', '=', '>'].map(s => ({ label: sym[s], value: s })),
            speak: `Jaki znak wstawić między ${left.replace('+', 'dodać')} a ${rv}? Mniejsze, równe czy większe?`,
            visual: l => l === 0 ? '' : `<div class="cmp-vis"><div><b>${lv}</b>${miniDots(lv, 'md md-a')}</div><div><b>${rv}</b>${miniDots(rv, 'md md-b')}</div></div>`,
            hint: l => hintT('Głodny krokodyl 🐊', l === 1
                ? `Krokodyl otwiera paszczę w stronę <b>większej</b> liczby. ${isExpr ? `Najpierw policz: ${left} = ?` : 'Porównaj kropki.'}`
                : `${isExpr ? `${left} = ${lv}. ` : ''}${ans === '=' ? `Tyle samo, więc <b>=</b>` : `${ans === '<' ? `${lv} jest mniejsze od ${rv}` : `${lv} jest większe od ${rv}`}, więc <b>${sym[ans]}</b>`}`)
        };
    }

    // ---------- Sąsiedzi liczb ----------
    function numline(values, ans, level) {
        return `<div class="numline">${values.map(v => v === ans
            ? `<span class="hl">${level === 2 ? ans : '?'}</span>`
            : `<span>${v}</span>`).join('')}</div>`;
    }
    function neighborTask() {
        const kind = ri(0, 3);
        if (kind < 3) {
            const n = kind === 0 ? ri(0, 19) : kind === 1 ? ri(1, 20) : ri(1, 19);
            const ans = kind === 0 ? n + 1 : kind === 1 ? n - 1 : n;
            const q = kind === 0 ? `Jaka liczba jest tuż <b>po</b> ${n}?` : kind === 1 ? `Jaka liczba jest tuż <b>przed</b> ${n}?` : `Jaka liczba jest <b>między</b> ${n - 1} a ${n + 1}?`;
            const lo = Math.max(0, ans - 3), line = Array.from({ length: 7 }, (_, i) => lo + i);
            return {
                key: `N:${kind}:${n}`, prompt: `<div class="center">${q}</div>`,
                before: kind === 0 ? `${n} → ` : kind === 1 ? '' : `${n - 1} → `,
                after: kind === 0 ? '' : kind === 1 ? ` → ${n}` : ` → ${n + 1}`,
                answer: ans, speak: q.replace(/<[^>]+>/g, ''),
                visual: l => l === 0 ? '' : numline(line, ans, l),
                hint: l => hintT('Oś liczbowa', l === 1
                    ? (kind === 0 ? 'Liczba tuż po jest o 1 większa: dodaj 1.' : kind === 1 ? 'Liczba tuż przed jest o 1 mniejsza: odejmij 1.' : `Szukasz liczby, która jest tuż po ${n - 1}.`)
                    : `To liczba <b>${ans}</b>`)
            };
        }
        const step = pick([2, 5, 10]);
        const start = step === 2 ? ri(0, 6) * 2 : step === 5 ? ri(0, 4) * 5 : ri(0, 5) * 10;
        const series = Array.from({ length: 5 }, (_, i) => start + i * step);
        const miss = ri(1, 4);
        const ans = series[miss];
        return {
            key: `N:s:${step}:${start}:${miss}`, prompt: '<div class="center">Jakiej liczby brakuje?</div>',
            before: series.slice(0, miss).join(', ') + ', ', after: miss < 4 ? ', ' + series.slice(miss + 1).join(', ') : '',
            answer: ans, speak: `Jakiej liczby brakuje? Liczby rosną co ${step}.`,
            visual: l => l === 0 ? '' : numline(series, ans, l) + `<div class="vcaption">Każdy skok to +${step}</div>`,
            hint: l => hintT(`Liczenie co ${step}`, l === 1 ? `Liczby rosną co ${step}. Do liczby przed okienkiem dodaj ${step}.` : `${series[miss - 1]} + ${step} = <b>${ans}</b>`)
        };
    }

    // ---------- Okienka do 20 ----------
    function box20Task() {
        const kind = ri(0, 3);
        let a, b, c, ans, before, after, vis, h1, h2, speak;
        if (kind === 0) {        // a + □ = c
            a = ri(1, 12); c = ri(a + 1, 20); ans = c - a;
            before = `${a} + `; after = ` = ${c}`; speak = `${a} dodać ile daje ${c}?`;
            vis = l => l === 0 ? frames([['a', a]]) : frames([['a', a], [l === 1 ? 'e p' : 'b', ans]]);
            h1 = `Ile kropek trzeba dorysować do ${a}, żeby było ${c}? Licz od ${a} w górę do ${c}.`; h2 = `${a} + <b>${ans}</b> = ${c}`;
        } else if (kind === 1) { // □ + b = c
            b = ri(1, 12); c = ri(b + 1, 20); ans = c - b;
            before = ''; after = ` + ${b} = ${c}`; speak = `Ile dodać ${b} daje ${c}?`;
            vis = l => l === 0 ? frames([['b', b]]) : frames([['b', b], [l === 1 ? 'e p' : 'a', ans]]);
            h1 = `Kolejność nie ma znaczenia: ile trzeba dodać do ${b}, żeby było ${c}?`; h2 = `<b>${ans}</b> + ${b} = ${c}`;
        } else if (kind === 2) { // a − □ = c
            a = ri(3, 20); c = ri(1, a - 1); ans = a - c;
            before = `${a} ${M} `; after = ` = ${c}`; speak = `${a} odjąć ile daje ${c}?`;
            vis = l => l === 0 ? frames([['a', a]]) : frames([['a', c], [l === 1 ? 'a x p' : 'a x', ans]]);
            h1 = `Masz ${a} kropek, a ma zostać ${c}. Ile trzeba skreślić?`; h2 = `${a} ${M} <b>${ans}</b> = ${c}`;
        } else {                 // □ − b = c
            b = ri(1, 9); c = ri(1, 20 - b); ans = b + c;
            before = ''; after = ` ${M} ${b} = ${c}`; speak = `Ile odjąć ${b} daje ${c}?`;
            vis = l => l === 0 ? '' : frames([['a', c], [l === 1 ? 'b x p' : 'b x', b]]);
            h1 = `Zostało ${c}, a zabrano ${b}. Ile było na początku? Dodaj: ${c} + ${b}.`; h2 = `${c} + ${b} = <b>${ans}</b>`;
        }
        return { key: `B:${before}${after}`, before, after, answer: ans, speak, visual: vis, hint: l => hintT('Okienko', l === 1 ? h1 : h2) };
    }

    // ---------- Pełne dziesiątki ----------
    function tens(n, cls, crossed = 0) {
        const k = n / 10;
        return `<div class="blocks ${cls}">${Array.from({ length: k }, (_, i) => `<span class="ten${i >= k - crossed ? ' x' : ''}"></span>`).join('')}</div>`;
    }
    function tensTask() {
        if (Math.random() < 0.55) {
            const a = ri(1, 8) * 10, b = ri(1, (100 - a) / 10) * 10;
            return {
                key: `T:${a}+${b}`, before: `${a} + ${b} = `, answer: a + b, speak: `Ile to jest ${a} dodać ${b}?`,
                visual: () => `${tens(a, 'c-a')}<span class="op-sign">+</span>${tens(b, 'c-b')}`,
                hint: l => hintT('Licz dziesiątkami', l === 1
                    ? `${a} to ${P(a / 10, 'dziesiątka', 'dziesiątki', 'dziesiątek')}, ${b} to ${P(b / 10, 'dziesiątka', 'dziesiątki', 'dziesiątek')}. Policz jak jedności: ${a / 10} + ${b / 10}.`
                    : `${a / 10} + ${b / 10} = ${(a + b) / 10}, więc <b>${a + b}</b>`)
            };
        }
        const a = ri(2, 10) * 10, b = ri(1, a / 10 - 1) * 10;
        return {
            key: `T:${a}-${b}`, before: `${a} ${M} ${b} = `, answer: a - b, speak: `Ile to jest ${a} odjąć ${b}?`,
            visual: l => tens(a, 'c-a', l === 0 ? 0 : b / 10),
            hint: l => hintT('Licz dziesiątkami', l === 1
                ? `Zabierz ${P(b / 10, 'dziesiątkę', 'dziesiątki', 'dziesiątek')}: ${a / 10} ${M} ${b / 10}.`
                : `${a / 10} ${M} ${b / 10} = ${(a - b) / 10}, więc <b>${a - b}</b>`)
        };
    }

    // ---------- Zadania z obrazkami ----------
    const KIDS = [{ n: 'Ola', f: 1 }, { n: 'Kuba', f: 0 }, { n: 'Zosia', f: 1 }, { n: 'Antek', f: 0 }, { n: 'Maja', f: 1 }, { n: 'Staś', f: 0 }, { n: 'Hania', f: 1 }, { n: 'Franek', f: 0 }];
    const ITEMS = [
        { e: '🍎', acc: ['jabłko', 'jabłka', 'jabłek'], gen: 'jabłek', food: true },
        { e: '🎈', acc: ['balon', 'balony', 'balonów'], gen: 'balonów' },
        { e: '🍬', acc: ['cukierka', 'cukierki', 'cukierków'], gen: 'cukierków', food: true },
        { e: '🚗', acc: ['samochodzik', 'samochodziki', 'samochodzików'], gen: 'samochodzików' },
        { e: '🖍️', acc: ['kredkę', 'kredki', 'kredek'], gen: 'kredek' },
        { e: '🐚', acc: ['muszelkę', 'muszelki', 'muszelek'], gen: 'muszelek' }
    ];
    const ADD_VERBS = [['dostał', 'dostała'], ['kupił', 'kupiła'], ['znalazł', 'znalazła']];
    function emojiGroup(e, n, crossedFrom = Infinity, pulse = false) {
        return `<div class="emoji-group">${Array.from({ length: n }, (_, i) =>
            `<span class="${i >= crossedFrom ? `em-x${pulse ? ' pulse' : ''}` : ''}">${e}</span>`).join('')}</div>`;
    }
    function storyTask() {
        const kid = pick(KIDS), it = pick(ITEMS), kind = ri(0, 2);
        const g = v => v[kid.f];
        let text, a, b, ans, op, kw, vis;
        if (kind === 0) {        // dostał/kupił/znalazł → dodaj
            a = ri(1, 10); b = ri(1, Math.min(9, 20 - a)); ans = a + b; op = '+';
            const verb = g(pick(ADD_VERBS));
            kw = `„${verb}”: przybyło`;
            text = `${kid.n} ma ${P(a, ...it.acc)}. ${cap(verb)} jeszcze ${b}. Ile ${it.gen} ma teraz?`;
            vis = () => emojiGroup(it.e, a) + '<span class="op-sign">+</span>' + emojiGroup(it.e, b);
        } else if (kind === 1) { // zjadł/oddał/zgubił → odejmij
            a = ri(3, 15); b = ri(1, Math.min(9, a - 1)); ans = a - b; op = M;
            const verbs = it.food ? [['zjadł', 'zjadła']] : [['oddał', 'oddała'], ['zgubił', 'zgubiła']];
            const verb = g(pick(verbs));
            kw = `„${verb}”: ubyło`;
            text = `${kid.n} ${kid.f ? 'miała' : 'miał'} ${P(a, ...it.acc)}. ${cap(verb)} ${b}. Ile ${it.gen} ${kid.f ? 'jej' : 'mu'} zostało?`;
            vis = l => emojiGroup(it.e, a, l === 0 ? Infinity : a - b, l === 1);
        } else {                 // razem → dodaj
            const other = pick(KIDS.filter(k => k.n !== kid.n));
            a = ri(1, 10); b = ri(1, Math.min(10, 20 - a)); ans = a + b; op = '+';
            kw = '„razem”: łączymy';
            text = `${kid.n} ma ${P(a, ...it.acc)}, a ${other.n} ma ${P(b, ...it.acc)}. Ile ${it.gen} mają razem?`;
            vis = () => emojiGroup(it.e, a) + '<span class="op-sign">+</span>' + emojiGroup(it.e, b);
        }
        return {
            key: `W:${text}`, prompt: text, before: 'Odpowiedź: ', after: '', answer: ans, speak: text,
            visual: vis,
            hint: l => hintT('Przybyło czy ubyło?', l === 1
                ? `${kw}, więc ${op === '+' ? '<b>dodajemy</b>' : '<b>odejmujemy</b>'}: ${a} ${op} ${b}.`
                : `${a} ${op} ${b} = <b>${ans}</b>`)
        };
    }

    // ---------- Pieniądze ----------
    const money = v => v >= 10 ? `<span class="note n${v}">${v} zł</span>` : `<span class="coin c${v}">${v}<small>zł</small></span>`;
    const SHOP = [['🍭', 'lizak'], ['🧃', 'sok'], ['🥐', 'rogal'], ['📒', 'zeszyt'], ['⚽', 'piłka'], ['📕', 'książka'], ['✏️', 'ołówek'], ['🧸', 'miś']];
    function moneyTask() {
        const kind = ri(0, 2);
        if (kind === 0) { // policz skarbonkę
            let items, sum;
            do {
                items = Array.from({ length: ri(2, 5) }, () => pick([1, 1, 2, 2, 5, 5, 10]));
                sum = items.reduce((x, y) => x + y, 0);
            } while (sum > 20);
            const sorted = [...items].sort((x, y) => y - x);
            return {
                key: `Z:s:${sorted.join(',')}`, prompt: '<div class="center">Ile złotych jest w skarbonce?</div>',
                before: 'Razem: ', after: ' zł', answer: sum, speak: 'Ile złotych jest w skarbonce?',
                visual: l => `<div class="purse">${(l === 0 ? items : sorted).map(money).join('')}</div>`,
                hint: l => hintT('Od największej', l === 1
                    ? 'Ułóż pieniądze od największego do najmniejszego i dodawaj po kolei.'
                    : `${sorted.join(' + ')} = <b>${sum}</b> zł`)
            };
        }
        const [x, y] = shuffle(SHOP);
        if (kind === 1) { // ile za dwie rzeczy
            const p1 = ri(1, 9), p2 = ri(1, Math.min(9, 20 - p1));
            const text = `${cap(x[1])} kosztuje ${p1} zł, a ${y[1]} ${p2} zł. Ile trzeba zapłacić razem?`;
            return {
                key: `Z:k:${x[1]}:${p1}:${p2}`, prompt: text, before: 'Razem: ', after: ' zł', answer: p1 + p2, speak: text,
                visual: () => `<div class="shop"><span>${x[0]}<b>${p1} zł</b></span><span>${y[0]}<b>${p2} zł</b></span></div>`,
                hint: l => hintT('Zakupy', l === 1 ? `Za dwie rzeczy płacisz razem, więc dodaj ceny: ${p1} + ${p2}.` : `${p1} + ${p2} = <b>${p1 + p2}</b> zł`)
            };
        }
        const have = pick([10, 10, 20]), p = ri(1, have === 10 ? 9 : 15);
        const text = `Masz ${have} zł. ${cap(x[1])} kosztuje ${p} zł. Ile pieniędzy zostanie ci po zakupie?`;
        return {
            key: `Z:r:${have}:${p}`, prompt: text, before: 'Zostanie: ', after: ' zł', answer: have - p, speak: text,
            visual: () => `<div class="shop">${money(have)}<span class="op-sign">${M}</span><span>${x[0]}<b>${p} zł</b></span></div>`,
            hint: l => hintT('Reszta', l === 1 ? `Od pieniędzy, które masz, odejmij cenę: ${have} ${M} ${p}.` : `${have} ${M} ${p} = <b>${have - p}</b> zł`)
        };
    }

    // ---------- Zegar: pełne godziny i wpół do ----------
    const hp = x => ((x - 1 + 12) % 12) + 1;
    const NEXT_HOUR = ['', 'pierwszej', 'drugiej', 'trzeciej', 'czwartej', 'piątej', 'szóstej', 'siódmej', 'ósmej', 'dziewiątej', 'dziesiątej', 'jedenastej', 'dwunastej'];
    function clockTask() {
        const h = ri(1, 12), half = Math.random() < 0.35, m = half ? 30 : 0;
        const lab = (hh, mm) => `${hh}:${String(mm).padStart(2, '0')}`;
        const right = lab(h, m);
        const wrong = new Set(half
            ? [lab(hp(h + 1), 30), lab(h, 0), lab(6, (h % 12) * 5 || 0)]
            : [lab(hp(h + 1), 0), lab(hp(h - 1), 0), lab(12, (h % 12) * 5)]);
        wrong.delete(right);
        [lab(hp(h + 2), m), lab(hp(h - 2), m)].forEach(w => { if (wrong.size < 3 && w !== right) wrong.add(w); });
        const choices = shuffle([right, ...[...wrong].slice(0, 3)]).map(v => ({ label: v, value: v }));
        return {
            key: `H:${h}:${m}`, before: null, answer: right, choices,
            prompt: '<div class="center">Która godzina?</div>', speak: 'Która godzina jest na zegarze?',
            visual: () => Klasa3.clockSVG(h, m),
            hint: l => hintT('Zegar', l === 1
                ? 'Krótka <b style="color:#3B82F6">niebieska</b> wskazówka pokazuje godzinę. Długa <b style="color:#F97316">pomarańczowa</b>: gdy stoi na 12, jest pełna godzina, a gdy na 6, jest „wpół do”.'
                : half
                    ? `Długa na 6: pół godziny. Krótka minęła ${h}. Jest <b>${right}</b>, czyli wpół do ${NEXT_HOUR[hp(h + 1)]}.`
                    : `Długa na 12: pełna godzina. Krótka na ${h}. Jest <b>${right}</b>.`)
        };
    }

    // ---------- Figury ----------
    const COLORS = ['#3B82F6', '#F97316', '#16A34A', '#7C3AED', '#E11D48', '#FBBF24'];
    const SHAPES = {
        'koło': { corners: 0, svg: c => `<circle cx="100" cy="100" r="70" fill="${c}"/>` },
        'kwadrat': { corners: 4, svg: c => { const s = ri(100, 140), o = (200 - s) / 2; return `<rect x="${o}" y="${o}" width="${s}" height="${s}" rx="4" fill="${c}"/>`; } },
        'prostokąt': { corners: 4, svg: c => { const w = 176, h = ri(70, 95); return Math.random() < 0.5 ? `<rect x="12" y="${(200 - h) / 2}" width="${w}" height="${h}" rx="4" fill="${c}"/>` : `<rect x="${(200 - h) / 2}" y="12" width="${h}" height="${w}" rx="4" fill="${c}"/>`; } },
        'trójkąt': { corners: 3, svg: c => `<polygon points="${pick(['100,22 180,165 20,165', '35,30 35,170 175,170', '100,15 160,180 40,180', '20,40 180,60 70,175'])}" fill="${c}" stroke-linejoin="round"/>` }
    };
    function shapeTask() {
        const name = pick(Object.keys(SHAPES)), sh = SHAPES[name], color = pick(COLORS);
        const svg = `<svg class="shape" viewBox="0 0 200 200" aria-label="figura">${sh.svg(color)}</svg>`;
        const facts = 'Trójkąt ma 3 rogi. Kwadrat i prostokąt mają po 4, ale kwadrat ma wszystkie boki równe, a prostokąt dwa dłuższe i dwa krótsze. Koło nie ma rogów.';
        if (Math.random() < 0.6) {
            return {
                key: `S:n:${name}`, before: null, answer: name,
                choices: ['koło', 'kwadrat', 'prostokąt', 'trójkąt'].map(v => ({ label: v, value: v })),
                prompt: '<div class="center">Jaka to figura?</div>', speak: 'Jaka to figura? Koło, kwadrat, prostokąt czy trójkąt?',
                visual: () => svg,
                hint: l => hintT('Figury', l === 1 ? `Policz rogi palcem. ${facts}` : `To <b>${name}</b>.`)
            };
        }
        return {
            key: `S:r:${name}`, prompt: '<div class="center">Ile rogów ma ta figura?</div>', before: 'Rogów: ', after: '', answer: sh.corners,
            speak: 'Ile rogów ma ta figura?', visual: () => svg,
            hint: l => hintT('Figury', l === 1 ? 'Dotknij palcem każdego rogu i policz.' : `To ${name}: ma <b>${sh.corners}</b> ${sh.corners === 0 ? 'rogów' : 'rogi'}.`)
        };
    }

    const TIPS = {
        cmp: '<h4>Głodny krokodyl 🐊</h4><p>Znaki &lt; i &gt; to paszcza krokodyla. Zawsze otwiera ją w stronę <b>większej</b> liczby, bo chce zjeść więcej.</p><p>8 &gt; 3 · 2 &lt; 9 · 5 = 5</p>',
        nb: '<h4>Sąsiedzi liczb</h4><p>Tuż <b>po</b> liczbie: +1. Tuż <b>przed</b>: −1. W ciągu sprawdź, o ile rosną liczby: co 2, co 5 albo co 10.</p>',
        box: '<h4>Okienka</h4><p>Pomyśl, ile <b>brakuje</b>. 7 + □ = 12: licz od 7 do 12, to 5 kroków. Na końcu wstaw liczbę do okienka i sprawdź.</p>',
        tens: '<h4>Pełne dziesiątki</h4><p>Dziesiątki liczysz jak jedności: 30 + 20 to jak 3 + 2 = 5, więc 50.</p>',
        story: '<h4>Przybyło czy ubyło?</h4><ul><li><b>dostał, kupił, znalazł, razem</b> → dodajemy</li><li><b>zjadł, oddał, zgubił</b> → odejmujemy</li></ul><p>Kliknij 🔊, a zadanie zostanie przeczytane.</p>',
        money: '<h4>Pieniądze</h4><p>Monety: 1 zł, 2 zł, 5 zł. Banknoty: 10 zł, 20 zł. Licz od największego. Reszta = to, co dajesz, minus cena.</p>',
        clock: '<h4>Zegar</h4><ul><li>Krótka wskazówka: godzina.</li><li>Długa na 12: pełna godzina (3:00).</li><li>Długa na 6: „wpół do” następnej godziny (3:30 = wpół do czwartej).</li></ul>',
        shapes: '<h4>Figury</h4><ul><li>koło: 0 rogów</li><li>trójkąt: 3 rogi</li><li>kwadrat: 4 rogi, wszystkie boki równe</li><li>prostokąt: 4 rogi, dwa boki dłuższe</li></ul>'
    };

    Klasa1.add([
        { id: 'k1-okienka', sec: 'do20', title: 'Okienka do 20', emoji: '🔲', desc: 'np. 7 + □ = 12', tips: TIPS.box, gen: box20Task },
        { id: 'k1-porownaj', sec: 'liczby', title: 'Porównywanie', emoji: '🐊', desc: 'Większe, mniejsze, równe?', tips: TIPS.cmp, gen: compareTask },
        { id: 'k1-sasiedzi', sec: 'liczby', title: 'Sąsiedzi liczb', emoji: '🏘️', desc: 'Co jest przed, a co po?', tips: TIPS.nb, gen: neighborTask },
        { id: 'k1-dziesiatki', sec: 'liczby', title: 'Pełne dziesiątki', emoji: '🔟', desc: 'np. 30 + 20, do 100', tips: TIPS.tens, gen: tensTask },
        { id: 'k1-obrazki', sec: 'codzien', title: 'Zadania z obrazkami', emoji: '📖', desc: 'Krótkie historyjki', tips: TIPS.story, gen: storyTask },
        { id: 'k1-pieniadze', sec: 'codzien', title: 'Pieniądze', emoji: '🪙', desc: 'Monety, zakupy, reszta', tips: TIPS.money, gen: moneyTask },
        { id: 'k1-zegar', sec: 'codzien', title: 'Zegar', emoji: '⏰', desc: 'Pełne godziny i „wpół do”', tips: TIPS.clock, gen: clockTask },
        { id: 'k1-figury', sec: 'codzien', title: 'Figury', emoji: '🔺', desc: 'Koło, kwadrat, trójkąt…', tips: TIPS.shapes, gen: shapeTask }
    ]);

    window.Klasa1Plus = { _tasks: { compareTask, neighborTask, box20Task, tensTask, storyTask, moneyTask, clockTask, shapeTask } };
})();
