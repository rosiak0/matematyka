// Moduł: nauka tabliczki mnożenia (lekcje ze sztuczkami, ćwiczenia, mapa postępów).
(function () {
    const { ri, pick } = Util;
    const BUCKET = 'razy';
    const MINUS = '−';
    // Kolejność nauki: od najłatwiejszych
    const ORDER = [1, 10, 2, 5, 4, 9, 3, 6, 8, 7];
    // Która tabliczka daje najłatwiejszą podpowiedź, gdy w zadaniu są dwie liczby
    const EASE = [10, 1, 2, 5, 4, 9, 3, 8, 6, 7];

    // --- Sztuczki dla każdej tabliczki ---
    // split: jak pokolorować rzędy kropek; nine: rząd dziesiąty skreślony
    const TRICKS = {
        1: {
            name: 'Liczba się nie zmienia', split: [['a', 1]],
            explain: k => `Razy 1 znaczy „wziąć raz”. Wynik to ta sama liczba: ${k} · 1 = ${k}.`,
            h1: k => `Razy 1 to po prostu ta sama liczba.`,
            h2: k => `${k} · 1 = <b>${k}</b>`
        },
        2: {
            name: 'Podwajanie', split: [['a', 1], ['b', 1]],
            explain: k => `Razy 2 to podwojenie, czyli dodanie liczby do samej siebie: ${k} · 2 = ${k} + ${k} = ${2 * k}.`,
            extra: 'Wyniki razy 2 są zawsze parzyste: kończą się na 0, 2, 4, 6 albo 8.',
            h1: k => `Razy 2 to podwojenie: ${k} + ${k}.`,
            h2: k => `${k} + ${k} = <b>${2 * k}</b>`
        },
        3: {
            name: 'Podwój i dodaj raz', split: [['a', 2], ['b', 1]],
            explain: k => `Najpierw podwój, potem dodaj liczbę jeszcze raz: ${k} · 3 = ${k} · 2 + ${k} = ${2 * k} + ${k} = ${3 * k}.`,
            h1: k => `Podwój: ${k} · 2 = ${2 * k}. Potem dodaj jeszcze ${k}.`,
            h2: k => `${2 * k} + ${k} = <b>${3 * k}</b>`
        },
        4: {
            name: 'Podwój dwa razy', split: [['a', 2], ['b', 2]],
            explain: k => `Razy 4 to podwojenie podwojenia: ${k} → ${2 * k} → ${4 * k}.`,
            h1: k => `Podwój ${k}, a wynik podwój jeszcze raz: ${k} → ${2 * k} → ?`,
            h2: k => `${k} → ${2 * k} → <b>${4 * k}</b>`
        },
        5: {
            name: 'Połowa z razy 10', split: [['a', 5]],
            explain: k => `Piątka to połowa dziesiątki. Policz razy 10 i weź połowę: ${k} · 10 = ${10 * k}, połowa to ${5 * k}.`,
            extra: 'Wyniki razy 5 zawsze kończą się na 0 albo 5.',
            h1: k => `${k} · 10 = ${10 * k}. Weź połowę.`,
            h2: k => `Połowa z ${10 * k} to <b>${5 * k}</b>`
        },
        6: {
            name: 'Razy 5 i jeszcze raz', split: [['a', 5], ['b', 1]],
            explain: k => `Policz razy 5 i dodaj liczbę jeszcze raz: ${k} · 6 = ${k} · 5 + ${k} = ${5 * k} + ${k} = ${6 * k}.`,
            h1: k => `${k} · 5 = ${5 * k}. Dodaj jeszcze jedno ${k}.`,
            h2: k => `${5 * k} + ${k} = <b>${6 * k}</b>`
        },
        7: {
            name: 'Razy 5 plus razy 2', split: [['a', 5], ['b', 2]],
            explain: k => `Siódemka to 5 + 2. Policz osobno i dodaj: ${k} · 5 = ${5 * k}, ${k} · 2 = ${2 * k}, razem ${7 * k}.`,
            h1: k => `${k} · 5 = ${5 * k} oraz ${k} · 2 = ${2 * k}. Dodaj je do siebie.`,
            h2: k => `${5 * k} + ${2 * k} = <b>${7 * k}</b>`
        },
        8: {
            name: 'Podwój trzy razy', split: [['a', 4], ['b', 4]],
            explain: k => `Razy 8 to trzy podwojenia z rzędu: ${k} → ${2 * k} → ${4 * k} → ${8 * k}.`,
            h1: k => `Podwajaj trzy razy: ${k} → ${2 * k} → ${4 * k} → ?`,
            h2: k => `${k} → ${2 * k} → ${4 * k} → <b>${8 * k}</b>`
        },
        9: {
            name: 'Razy 10 minus raz', split: [['a', 9]], nine: true,
            explain: k => `Policz razy 10 i odejmij liczbę raz: ${k} · 9 = ${k} · 10 ${MINUS} ${k} = ${10 * k} ${MINUS} ${k} = ${9 * k}.`,
            extra: 'Sprawdzian: cyfry wyniku razy 9 zawsze dają razem 9, np. 63 → 6 + 3 = 9.<br><b>Sztuczka na palcach:</b> połóż 10 palców na stole. Żeby policzyć 9 · 4, zegnij 4. palec od lewej. Palce po lewej to dziesiątki (3), po prawej jedności (6): wynik 36.',
            h1: k => `${k} · 10 = ${10 * k}. Odejmij jedno ${k}.`,
            h2: k => `${10 * k} ${MINUS} ${k} = <b>${9 * k}</b>`
        },
        10: {
            name: 'Dopisz zero', split: [['a', 10]],
            explain: k => `Razy 10: dopisz zero na końcu liczby. ${k} · 10 = ${10 * k}.`,
            extra: 'Wyniki razy 10 zawsze kończą się zerem.',
            h1: k => `Do ${k} dopisz zero na końcu.`,
            h2: k => `${k} · 10 = <b>${10 * k}</b>`
        }
    };

    function normKey(a, b) { return `x:${Math.min(a, b)}:${Math.max(a, b)}`; }

    // Tablica kropek: n rzędów po k. level 0: jednolite; 1-2: pokolorowane wg sztuczki
    function dotArray(n, k, level) {
        const tr = TRICKS[n];
        let rows = [];
        if (level === 0) {
            rows = Array(n).fill('a');
        } else {
            tr.split.forEach(([c, cnt]) => { for (let i = 0; i < cnt; i++) rows.push(c); });
            if (tr.nine) rows.push('a x');
        }
        const html = rows.map(r => {
            const [c, x] = r.split(' ');
            return `<div class="arow ${x ? 'crossed-row' : ''}">${`<span class="adot dot-${c}"></span>`.repeat(k)}</div>`;
        }).join('');
        return `<div class="array">${html}</div>`;
    }

    function rowsCaption(n, k, level) {
        const base = `${Store.plural(n, 'rząd', 'rzędy', 'rzędów')} po ${k}`;
        if (level > 0 && TRICKS[n].nine) return `${base}: to 10 rzędów, z których jeden skreślamy`;
        return base;
    }

    function mulTask(a, b) {
        // Tabliczka, dla której podpowiedź jest najprostsza
        const n = EASE.find(e => e === a || e === b);
        const k = n === a ? b : a;
        const tr = TRICKS[n];
        return {
            key: normKey(a, b),
            before: `${a} · ${b} = `, after: '', answer: a * b,
            speak: `Ile to jest ${a} razy ${b}?`,
            visual(l) {
                return dotArray(n, k, l) + `<div class="vcaption">${rowsCaption(n, k, l)}</div>`;
            },
            hint(l) {
                const flip = (a !== n && a !== b) ? `<div class="hint-sub">${a} · ${b} to to samo co ${b} · ${a}.</div>` : '';
                return `<div class="hint-title">Sztuczka ×${n}: ${tr.name}</div>${l === 1 ? tr.h1(k) : tr.h2(k)}${flip}`;
            }
        };
    }

    function fromKey(key) {
        const [, x, y] = key.split(':').map(Number);
        return Math.random() < 0.5 ? mulTask(x, y) : mulTask(y, x);
    }

    function makeGen(pool) {
        // pool: lista par [a, b]
        const poolKeys = new Set(pool.map(([a, b]) => normKey(a, b)));
        return function () {
            const weak = Store.weakFacts(BUCKET).filter(k => poolKeys.has(k));
            if (weak.length && Math.random() < 0.4) return fromKey(pick(weak));
            const [a, b] = pick(pool);
            return Math.random() < 0.5 ? mulTask(a, b) : mulTask(b, a);
        };
    }

    const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

    for (let n = 1; n <= 10; n++) {
        Game.register({
            id: `razy-${n}`, title: `Razy ${n}`, emoji: '✖️', desc: TRICKS[n].name, bucket: BUCKET, timed: true,
            gen: makeGen(range(1, 10).map(k => [n, k]))
        });
    }
    const allPairs = [];
    range(1, 10).forEach(a => range(a, 10).forEach(b => allPairs.push([a, b])));
    Game.register({ id: 'razy-mix', title: 'Cała tabliczka', emoji: '🎲', desc: 'Wszystko wymieszane', bucket: BUCKET, timed: true, gen: makeGen(allPairs) });
    const hardPairs = allPairs.filter(([a, b]) => a >= 6 && b >= 6 && a <= 9 && b <= 9);
    Game.register({ id: 'razy-trudne', title: 'Najtrudniejsze', emoji: '🔥', desc: 'Od 6 · 6 do 9 · 9', bucket: BUCKET, timed: true, gen: makeGen(hardPairs) });

    // --- Ekrany: przegląd i lekcja ---
    function medalsHTML(id) {
        const m = Store.getRecord(id);
        return `<div class="medals">${[1, 2, 3].map(i => `<span class="${i <= m ? '' : 'off'}">⭐</span>`).join('')}</div>`;
    }

    function masteryBar(n) {
        return `<div class="mastery">${range(1, 10).map(k => `<span class="st-${Store.factStatus(BUCKET, normKey(n, k))}"></span>`).join('')}</div>`;
    }

    // Dla rodzica: średni czas odpowiedzi po najechaniu / przytrzymaniu na polu mapy
    function timeTitle(r, c) {
        const t = Store.avgTime(BUCKET, normKey(r, c));
        return t ? ` title="${r} · ${c}: średnio ${(t / 1000).toFixed(1).replace('.', ',')} s"` : '';
    }

    function renderHub(el) {
        const cards = ORDER.map((n, i) => `
            <a class="card tile" href="#/razy/${n}">
                <div class="step-no">Krok ${i + 1}</div>
                <div class="big-x">×${n}</div>
                <div class="desc">${TRICKS[n].name}</div>
                ${masteryBar(n)}
                ${medalsHTML(`razy-${n}`)}
            </a>`).join('');

        const map = `<table class="heat"><tr><th>·</th>${range(1, 10).map(c => `<th>${c}</th>`).join('')}</tr>` +
            range(1, 10).map(r => `<tr><th>${r}</th>${range(1, 10).map(c =>
                `<td class="st-${Store.factStatus(BUCKET, normKey(r, c))}"${timeTitle(r, c)}>${r * c}</td>`).join('')}</tr>`).join('') + '</table>';

        el.innerHTML = `
            <div class="topbar"><a class="back-btn" href="#/home">← Menu</a><div class="who">✖️ Tabliczka mnożenia</div></div>
            <div class="card intro">
                <p><b>Mnożenie to szybkie dodawanie:</b> 4 · 3 = 3 + 3 + 3 + 3.</p>
                <p><b>Kolejność nie ma znaczenia:</b> 4 · 3 = 3 · 4. Gdy znasz 3 · 4, znasz też 4 · 3, więc połowa tabliczki jest za darmo!</p>
                <p>Ucz się po kolei, od kroku 1. Każda tabliczka ma swoją sztuczkę.</p>
            </div>
            <h2>Lekcje</h2>
            <div class="grid">${cards}</div>
            <h2>Sprawdziany</h2>
            <div class="grid">
                <a class="card tile" href="#/gra/razy-mix"><div class="emoji">🎲</div><div class="title">Cała tabliczka</div><div class="desc">Wszystko wymieszane</div>${medalsHTML('razy-mix')}</a>
                <a class="card tile" href="#/gra/razy-trudne"><div class="emoji">🔥</div><div class="title">Najtrudniejsze</div><div class="desc">Od 6 · 6 do 9 · 9</div>${medalsHTML('razy-trudne')}</a>
            </div>
            <h2>Mapa postępów</h2>
            <div class="card map-card">
                ${map}
                <div class="legend">
                    <span><i class="st-new"></i>jeszcze nie było</span>
                    <span><i class="st-learning"></i>uczę się</span>
                    <span><i class="st-mastered"></i>umiem</span>
                    <span><i class="st-slow"></i>trudne (długo się zastanawia)</span>
                    <span><i class="st-weak"></i>do powtórki</span>
                </div>
            </div>`;
    }

    function renderLesson(el, n) {
        const tr = TRICKS[n];
        if (!tr) { location.hash = '#/razy'; return; }
        const ex = n === 7 ? 6 : 7;
        const idx = ORDER.indexOf(n);
        const known = range(1, 10).filter(k => k !== n && ORDER.indexOf(k) < idx);

        el.innerHTML = `
            <div class="topbar"><a class="back-btn" href="#/razy">← Tabliczka</a><div class="who">Krok ${idx + 1}: razy ${n}</div></div>
            <div class="lesson-head"><div class="big-x huge">×${n}</div><div class="lesson-name">${tr.name}</div></div>

            <div class="card">
                <h3>💡 Sztuczka</h3>
                <p class="lesson-text">${tr.explain(ex)}</p>
                ${n > 1 ? `<div class="visual">${dotArray(n, ex, 1)}<div class="vcaption">${rowsCaption(n, ex, 1)}${tr.split.length > 1 ? ': kolory pokazują, jak podzielić liczenie' : ''}</div></div>` : ''}
                ${tr.extra ? `<p class="lesson-extra">${tr.extra}</p>` : ''}
            </div>

            <div class="card">
                <h3>🐸 Liczenie skokami</h3>
                <p class="lesson-text">Stuknij kolejne kółka i powiedz na głos, co będzie dalej.</p>
                <div class="hops" id="hops">${range(1, 10).map(k =>
                    `<button class="hop ${k === 1 ? 'shown' : ''}" data-k="${k}"><small>${k}·${n}</small><b>${k === 1 ? n : '?'}</b></button>`).join('')}</div>
                <button class="link-btn" id="hopsAll">Pokaż wszystkie</button>
            </div>

            ${known.length ? `<div class="card">
                <h3>🎁 Te już znasz</h3>
                <p class="lesson-text">Z wcześniejszych lekcji, wystarczy zamienić kolejność:</p>
                <div class="known">${known.map(k => `<span>${n} · ${k} = ${k} · ${n} = <b>${n * k}</b></span>`).join('')}</div>
            </div>` : ''}

            <a class="big-btn" href="#/gra/razy-${n}">Ćwicz razy ${n} ▶</a>`;

        const hops = el.querySelector('#hops');
        let next = 2;
        function reveal(k) {
            const b = hops.querySelector(`[data-k="${k}"]`);
            b.classList.add('shown');
            b.querySelector('b').textContent = n * k;
        }
        hops.addEventListener('click', e => {
            const b = e.target.closest('.hop');
            if (!b) return;
            const k = Number(b.dataset.k);
            if (k === next) {
                reveal(k);
                next++;
                if (next > 10) Game.burst(['🐸', '⭐']);
            }
        });
        el.querySelector('#hopsAll').addEventListener('click', () => { for (; next <= 10; next++) reveal(next); });
    }

    window.Razy = { renderHub, renderLesson };
})();
