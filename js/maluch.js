// Gry dla malucha (4 lata): bez czytania, odpowiedź to dotknięcie obrazka albo dużej cyfry.
// Liczenie do 10, porównywanie zbiorów, kostka, wzory, „co nie pasuje”, pociąg liczb, jeden więcej/mniej.
(function () {
    const { ri, pick, shuffle } = Util;
    const hintT = (title, body) => `<div class="hint-title">${title}</div>${body}`;

    const THINGS = ['🍎', '🍓', '⭐', '🎈', '🚗', '⚽', '🌸', '🍪', '🐥', '🐞', '🐟', '🐸', '🐰', '🦋', '🐌', '🐝'];
    const num = v => `<span class="mm-num">${v}</span>`;

    // Liczby do wyboru: poprawna i dwie sąsiednie, rosnąco
    function numChoices(ans, min = 1, max = 10) {
        const set = new Set([ans]);
        const near = shuffle([ans - 1, ans + 1, ans - 2, ans + 2]).filter(v => v >= min && v <= max);
        for (const v of near) { if (set.size < 3) set.add(v); }
        return [...set].sort((a, b) => a - b).map(v => ({ label: num(v), value: v }));
    }

    // Rząd obrazków po 5 w linii; numbered = małe cyferki pod spodem (liczenie z palcem)
    function group(e, n, opts = {}) {
        let html = '';
        for (let i = 0; i < n; i++) {
            const cls = ['mm-item'];
            if (opts.mark && opts.mark(i)) cls.push(opts.markCls || 'mm-glow');
            html += `<span class="${cls.join(' ')}"${opts.size ? ` style="font-size:${opts.size}px"` : ''}>${e}${opts.numbered ? `<small>${i + 1}</small>` : ''}</span>`;
            if (i % 5 === 4 && i < n - 1) html += '<span class="mm-break"></span>';
        }
        return `<div class="mm-group${opts.cls ? ' ' + opts.cls : ''}">${html}</div>`;
    }

    // ---------- Ile jest? ----------
    function countTask() {
        const n = Math.random() < 0.6 ? ri(1, 5) : ri(6, 10);
        const e = pick(THINGS);
        return {
            key: `L:c:${n}`, before: null, answer: n,
            prompt: '<div class="center">Ile ich jest? Policz!</div>', speak: 'Policz! Ile ich jest?',
            choices: numChoices(n),
            visual: l => group(e, n, { numbered: l >= 1, mark: i => l === 2 && i === n - 1 }),
            hint: l => hintT('Dotknij i policz', l === 1
                ? 'Dotykaj palcem każdego obrazka po kolei i mów: jeden, dwa, trzy…'
                : `Ostatnia liczba mówi, ile ich jest: <b>${n}</b>`)
        };
    }

    // ---------- Gdzie więcej? ----------
    // Czasem mniej jest dużych rzeczy, a więcej małych: liczy się liczba, nie wielkość.
    const PAIRS = [['🐘', '🐭'], ['🍉', '🍒'], ['🚌', '🚲'], ['🐻', '🐝'], ['🦒', '🐤'], ['🎃', '🫐']];
    function moreTask() {
        let a, b;
        do { a = ri(1, 7); b = ri(1, 7); } while (a === b || Math.abs(a - b) > 4);
        const [big, small] = pick(PAIRS);
        const trap = Math.random() < 0.5;                  // większe obrazki tam, gdzie jest ich mniej
        const eA = trap ? (a < b ? big : small) : (a < b ? small : big);
        const eB = eA === big ? small : big;
        const sz = e => e === big ? 58 : 34;
        const ans = a > b ? 'A' : 'B';
        const pairs = (l) => {
            const m = Math.min(a, b);
            const row = (e, n) => Array.from({ length: n }, (_, i) =>
                `<span class="mm-item${i >= m ? ' mm-glow' : ''}" style="font-size:${sz(e)}px">${e}</span>`).join('');
            return l === 0 ? '' : `<div class="mm-pairs"><div>${row(eA, a)}</div><div>${row(eB, b)}</div></div>`;
        };
        return {
            key: `L:w:${a}:${b}`, before: null, answer: ans,
            prompt: '<div class="center">Gdzie jest <b>więcej</b>?</div>', speak: 'Gdzie jest więcej?',
            choices: [
                { label: group(eA, a, { size: sz(eA), cls: 'in-choice' }), value: 'A' },
                { label: group(eB, b, { size: sz(eB), cls: 'in-choice' }), value: 'B' }
            ],
            visual: pairs,
            hint: l => hintT('Połącz w pary', l === 1
                ? 'Ustaw je w parach, jeden pod drugim. Gdzie zostały obrazki bez pary? Tam jest więcej!'
                : `Tu jest więcej: <b>${Math.max(a, b)}</b>, a tam ${Math.min(a, b)}. Wielkość obrazków nie ma znaczenia!`)
        };
    }

    // ---------- Kostka ----------
    const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
    const die = (n, cls = '') => `<span class="die ${cls}">${Array.from({ length: 9 }, (_, i) => `<i${PIPS[n].includes(i) ? ' class="on"' : ''}></i>`).join('')}</span>`;
    function diceTask() {
        const n = ri(1, 6);
        if (Math.random() < 0.5) { // pokazana kostka → wybierz cyfrę
            return {
                key: `L:d:${n}`, before: null, answer: n,
                prompt: '<div class="center">Ile kropek jest na kostce?</div>', speak: 'Ile kropek jest na kostce?',
                choices: numChoices(n, 1, 6),
                visual: l => die(n, 'big' + (l >= 1 ? ' counted' : '')),
                hint: l => hintT('Kostka', l === 1 ? 'Policz kropki palcem. Z czasem zapamiętasz wzór i od razu będziesz wiedzieć!' : `Na kostce jest <b>${n}</b>.`)
            };
        }
        const opts = numChoices(n, 1, 6).map(c => c.value);
        return { // pokazana cyfra → wybierz kostkę
            key: `L:D:${n}`, before: null, answer: n,
            prompt: `<div class="center">Która kostka pokazuje</div><div class="center mm-bignum">${n}</div>`, speak: `Która kostka pokazuje ${n}?`,
            choices: opts.map(v => ({ label: die(v), value: v })),
            visual: l => l === 0 ? '' : group('●', n, { numbered: true, cls: 'dots' }),
            hint: l => hintT('Kostka', l === 1 ? `Policz kropki na każdej kostce. Szukamy ${n}.` : `Ta kostka ma <b>${n}</b> ${n === 1 ? 'kropkę' : n < 5 ? 'kropki' : 'kropek'}: ${die(n, 'mini')}`)
        };
    }

    // ---------- Co dalej? (wzory) ----------
    const UNITS = ['AB', 'AB', 'AAB', 'ABB', 'ABC', 'AABB'];
    const SETS = [['🔴', '🟡', '🔵', '🟢'], ['🍎', '🍌', '🍇', '🍐'], ['🐶', '🐱', '🐭', '🐰'], ['⭐', '🌙', '☀️', '☁️'], ['🟦', '🔺', '⚪', '🟩']];
    function patternTask() {
        const unit = pick(UNITS);
        const set = shuffle(pick(SETS));
        const map = { A: set[0], B: set[1], C: set[2] };
        const reps = unit.length === 2 ? 3 : 2;
        const r = ri(0, unit.length - 1);
        const L = unit.length * reps + r;
        const seq = Array.from({ length: L }, (_, i) => map[unit[i % unit.length]]);
        const ans = map[unit[r]];
        const opts = shuffle([...new Set([...unit].map(c => map[c]).concat(set[3]))]).slice(0, 3);
        if (!opts.includes(ans)) opts[0] = ans;
        const row = l => {
            let html = '';
            seq.forEach((e, i) => {
                if (l >= 1 && i % unit.length === 0) html += `${i ? '</span>' : ''}<span class="mm-unit">`;
                html += `<span class="mm-item">${e}</span>`;
            });
            if (l >= 1) html += '</span>';
            return `<div class="mm-row">${html}<span class="mm-q">${l === 2 ? ans : '?'}</span></div>`;
        };
        return {
            key: `L:p:${unit}:${set.slice(0, 3).join('')}:${r}`, before: null, answer: ans,
            prompt: '<div class="center">Co będzie dalej?</div>', speak: 'Co będzie dalej?',
            choices: shuffle(opts).map(e => ({ label: `<span class="mm-pic">${e}</span>`, value: e })),
            visual: row,
            hint: l => hintT('Wzór się powtarza', l === 1
                ? 'Zobacz kolorowe pudełka: w każdym jest to samo. Powiedz wzór na głos, np. „czerwony, żółty, czerwony, żółty…”'
                : `Dalej będzie <span class="mm-pic">${ans}</span>`)
        };
    }

    // ---------- Co nie pasuje? ----------
    const CATS = [
        { e: ['🍎', '🍌', '🍐', '🍇', '🍓', '🍒', '🍉'], name: 'owoce', not: 'owocem' },
        { e: ['🐶', '🐱', '🐰', '🐻', '🐸', '🐷', '🐮'], name: 'zwierzęta', not: 'zwierzęciem' },
        { e: ['🚗', '🚌', '🚲', '🚂', '✈️', '🚀', '🚜'], name: 'pojazdy', not: 'pojazdem' },
        { e: ['👕', '👖', '🧦', '🧢', '👗', '🧤'], name: 'ubrania', not: 'ubraniem' }
    ];
    function oddTask() {
        if (Math.random() < 0.35) { // wersja liczbowa: trzy grupy po tyle samo, jedna inna
            const n = ri(2, 5), m = Math.random() < 0.5 ? n - 1 : n + 1;
            const es = shuffle(THINGS).slice(0, 4);
            const odd = ri(0, 3);
            return {
                key: `L:n:${n}:${m}`, before: null, answer: odd,
                prompt: '<div class="center">Co nie pasuje?</div>', speak: 'Co nie pasuje? Policz obrazki w każdym okienku.',
                choices: es.map((e, i) => ({ label: group(e, i === odd ? m : n, { size: 38, cls: 'in-choice' }), value: i })),
                visual: () => '',
                hint: l => hintT('Policz', l === 1
                    ? 'Policz obrazki w każdym okienku. W trzech jest tyle samo.'
                    : `W trzech okienkach jest po <b>${n}</b>, a w jednym ${m}.`)
            };
        }
        const [c, o] = shuffle(CATS);
        const items = shuffle(c.e).slice(0, 3);
        const oddE = pick(o.e);
        const all = shuffle([...items, oddE]);
        return {
            key: `L:o:${c.name}:${oddE}`, before: null, answer: oddE,
            prompt: '<div class="center">Co nie pasuje?</div>', speak: 'Co tu nie pasuje?',
            choices: all.map(e => ({ label: `<span class="mm-pic">${e}</span>`, value: e })),
            visual: () => '',
            hint: l => hintT('Co tu jest?', l === 1
                ? `Trzy z nich to <b>${c.name}</b>. Co nie jest ${c.not}?`
                : `Nie pasuje <span class="mm-pic">${oddE}</span>, bo reszta to ${c.name}.`)
        };
    }

    // ---------- Pociąg liczb ----------
    function trainTask() {
        const start = Math.random() < 0.7 ? 1 : ri(2, 5);
        const end = Math.min(10, start + ri(4, 6));
        const miss = ri(start + 1, end);
        const wagons = l => {
            let html = '<span class="loco">🚂</span>';
            for (let v = start; v <= end; v++) {
                const isMiss = v === miss;
                html += `<span class="wagon${isMiss ? ' miss' : ''}${isMiss && l >= 1 ? ' mm-glow' : ''}">${isMiss ? (l === 2 ? v : '?') : v}</span>`;
            }
            return `<div class="train">${html}</div>`;
        };
        return {
            key: `L:t:${start}:${miss}`, before: null, answer: miss,
            prompt: '<div class="center">Jakiej liczby brakuje w pociągu?</div>', speak: 'Jakiej liczby brakuje w pociągu?',
            choices: numChoices(miss),
            visual: wagons,
            hint: l => hintT('Licz po kolei', l === 1
                ? `Licz wagoniki na głos: ${start}, ${start + 1}, ${start + 2}… Co mówisz w miejscu znaku zapytania?`
                : `Po ${miss - 1} jest <b>${miss}</b>.`)
        };
    }

    // ---------- Jeden więcej, jeden mniej ----------
    const ONE = [['🐥', 'kurczaczek', 'kurczaczków'], ['🐶', 'piesek', 'piesków'], ['🐱', 'kotek', 'kotków'], ['🐻', 'miś', 'misiów'], ['🐰', 'zajączek', 'zajączków']];
    function oneMoreTask() {
        const [e, name, gen] = pick(ONE);
        if (Math.random() < 0.6) {
            const n = ri(1, 6), ans = n + 1;
            const text = `Przyszedł jeszcze jeden ${name}. Ile ich jest teraz?`;
            return {
                key: `L:+:${n}`, before: null, answer: ans, prompt: `<div class="center">${text}</div>`, speak: text,
                choices: numChoices(ans),
                visual: l => `<div class="mm-story">${group(e, n, { numbered: l >= 1 })}<span class="op-sign">+</span>${l >= 1 ? `<span class="mm-item mm-glow">${e}<small>${ans}</small></span>` : `<span class="mm-item mm-arrive">${e}</span>`}</div>`,
                hint: l => hintT('Jeden więcej', l === 1
                    ? `Było ${n}. Policz dalej o jeden: ${n}… i jeszcze jeden!`
                    : `Jeden więcej niż ${n} to <b>${ans}</b>.`)
            };
        }
        const n = ri(2, 7), ans = n - 1;
        const text = `Jeden ${name} poszedł spać. Ile ${gen} nie śpi?`;
        return {
            key: `L:-:${n}`, before: null, answer: ans, prompt: `<div class="center">${text}</div>`, speak: text,
            choices: numChoices(ans, 0),
            visual: l => group(e, n, { mark: i => i === n - 1, markCls: 'mm-sleep' })
                + (l >= 1 ? `<div class="vcaption">Policz tylko te, które nie śpią.</div>` : ''),
            hint: l => hintT('Jeden mniej', l === 1
                ? 'Zasłoń palcem tego, który śpi, i policz resztę.'
                : `Jeden mniej niż ${n} to <b>${ans}</b>.`)
        };
    }

    const TIPS = {
        count: '<h4>Dla rodzica</h4><ul><li>Niech dziecko <b>dotyka</b> każdego obrazka, mówiąc liczbę.</li><li>Na koniec zapytaj „ile ich jest?”. Ostatnia wypowiedziana liczba to odpowiedź.</li><li>Obrazki stoją po 5 w rzędzie, jak palce jednej ręki.</li></ul>',
        more: '<h4>Dla rodzica</h4><p>Celowo czasem jest mniej <b>dużych</b> obrazków niż małych. Dzieci często wybierają grupę, która zajmuje więcej miejsca. Pomaga łączenie w pary: „ten z tym, ten z tym… kto został bez pary?”.</p>',
        dice: '<h4>Dla rodzica</h4><p>Kostka uczy rozpoznawania liczby <b>bez liczenia</b>. Pograjcie też w prawdziwe gry planszowe z kostką: to najlepszy trening!</p>',
        pattern: '<h4>Dla rodzica</h4><p>Wzory to podstawa matematyki. Mówcie wzór na głos albo klaszczcie go: „klaś, tup, klaś, tup…”. Szukajcie wzorów w domu: paski, płotek, koraliki.</p>',
        odd: '<h4>Dla rodzica</h4><p>Grupowanie to pierwszy krok do liczenia. Zapytaj „dlaczego?”: dziecko uczy się wyjaśniać, co widzi.</p>',
        train: '<h4>Dla rodzica</h4><p>Liczcie wagoniki na głos. Liczcie też schody, kroki czy guziki: kolejność liczb do 10 warto mieć „w nogach”.</p>',
        one: '<h4>Dla rodzica</h4><p>„Jeden więcej” to następna liczba, a „jeden mniej” to poprzednia. To pierwsze dodawanie i odejmowanie. Bawcie się klockami: dokładaj i zabieraj po jednym.</p>'
    };

    const LIST = [
        { id: 'm-ile', sec: 'liczenie', title: 'Ile jest?', emoji: '🔢', desc: 'Policz obrazki', tips: TIPS.count, gen: countTask },
        { id: 'm-pociag', sec: 'liczenie', title: 'Pociąg liczb', emoji: '🚂', desc: 'Jakiej liczby brakuje?', tips: TIPS.train, gen: trainTask },
        { id: 'm-kostka', sec: 'liczenie', title: 'Kostka', emoji: '🎲', desc: 'Kropki i cyfry', tips: TIPS.dice, gen: diceTask },
        { id: 'm-jeden', sec: 'liczenie', title: 'Jeszcze jeden', emoji: '🐥', desc: 'Jeden więcej, jeden mniej', tips: TIPS.one, gen: oneMoreTask },
        { id: 'm-wiecej', sec: 'oko', title: 'Gdzie więcej?', emoji: '🐘', desc: 'Porównaj grupy', tips: TIPS.more, gen: moreTask },
        { id: 'm-wzory', sec: 'logika', title: 'Co dalej?', emoji: '🐞', desc: 'Dokończ wzór', tips: TIPS.pattern, gen: patternTask },
        { id: 'm-niepasuje', sec: 'oko', title: 'Co nie pasuje?', emoji: '🙃', desc: 'Znajdź inny obrazek', tips: TIPS.odd, gen: oddTask }
    ];
    LIST.forEach(a => Game.register({ bucket: 'maluch', round: 6, ...a }));

    window.Maluch = {
        list: sec => LIST.filter(a => a.sec === sec).map(a => ({ ...a, href: `#/gra/${a.id}` })),
        _tasks: { countTask, moreTask, diceTask, patternTask, oddTask, trainTask, oneMoreTask }
    };
})();
