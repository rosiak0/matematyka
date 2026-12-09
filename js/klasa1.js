// Moduł dla 1. klasy: liczenie do 20 na ramkach dziesiątkowych.
(function () {
    const { ri, pick } = Util;
    const MINUS = '−';

    // Ramka dziesiątkowa: 10 kratek (2 rzędy po 5). Komórka: 'a' | 'b' | 'e' + opcjonalnie ' x' (skreślona), ' p' (mruga)
    function frame(cells) {
        return '<div class="frame">' + cells.map(c => {
            const [k, ...mods] = c.split(' ');
            const cls = mods.map(m => (m === 'x' ? 'crossed' : 'pulse')).join(' ');
            return `<div class="cell ${cls}">${k !== 'e' ? `<span class="dot dot-${k}"></span>` : ''}</div>`;
        }).join('') + '</div>';
    }
    function fill(spec) {
        const out = [];
        spec.forEach(([k, n]) => { for (let i = 0; i < n; i++) out.push(k); });
        while (out.length < 10) out.push('e');
        return out;
    }
    const caption = text => `<div class="vcaption">${text}</div>`;
    const sign = s => `<span class="op-sign">${s}</span>`;

    // --- Przyjaciele dziesiątki: n + ? = 10 ---
    function friends(n) {
        const ans = 10 - n;
        return {
            key: `f:${n}`,
            before: `${n} + `, after: ' = 10', answer: ans,
            speak: `Ile brakuje od ${n} do dziesięciu?`,
            visual(l) {
                const cells = l === 0 ? fill([['a', n]]) : l === 1 ? fill([['a', n], ['e p', ans]]) : fill([['a', n], ['b', ans]]);
                return frame(cells) + caption(l === 0 ? 'Ile pustych kratek zostało?' : '');
            },
            hint(l) {
                return l === 1
                    ? 'Policz puste kratki: tyle brakuje do 10.'
                    : `${n} + ${ans} = 10. Wpisz <b>${ans}</b>.`;
            }
        };
    }

    // --- Dodawanie do 10 ---
    function addTo10(a, b) {
        const sum = a + b, big = Math.max(a, b), small = Math.min(a, b);
        return {
            key: `a:${a}:${b}`,
            before: `${a} + ${b} = `, after: '', answer: sum,
            speak: `Ile to jest ${a} dodać ${b}?`,
            visual(l) {
                return frame(fill([['a', a], [l === 1 ? 'b p' : 'b', b]])) +
                    caption(`${Store.plural(a, 'niebieska', 'niebieskie', 'niebieskich')} i ${Store.plural(b, 'pomarańczowa', 'pomarańczowe', 'pomarańczowych')}`);
            },
            hint(l) {
                if (l === 2) return `${a} + ${b} = <b>${sum}</b>`;
                if (sum === 10) return 'To przyjaciele dziesiątki! Ramka jest pełna, ile to kropek?';
                if (a === b) return `To podwojenie: dwa razy po ${a}. Pomyśl o palcach obu rąk.`;
                return `Zacznij od większej liczby: <b>${big}</b>, i policz dalej ${Store.plural(small, 'krok', 'kroki', 'kroków')} w górę.`;
            }
        };
    }

    // --- Dodawanie przez 10: np. 8 + 5 ---
    function addThrough10(a, b) {
        const k = 10 - a, r = b - k, ans = a + b;
        return {
            key: `p:${a}:${b}`,
            before: `${a} + ${b} = `, after: '', answer: ans,
            speak: `Ile to jest ${a} dodać ${b}?`,
            visual(l) {
                if (l === 0) return frame(fill([['a', a]])) + sign('+') + frame(fill([['b', b]]));
                return frame(fill([['a', a], [l === 1 ? 'b p' : 'b', k]])) + sign('+') + frame(fill([['b', r]])) +
                    caption(`Przesuń ${k} do pierwszej ramki: będzie pełna dziesiątka i jeszcze ${r}.`);
            },
            hint(l) {
                return l === 1
                    ? `Dopełnij do 10: ${a} + <b>${k}</b> = 10. Z liczby ${b} zostaje jeszcze <b>${r}</b>. Ile to jest 10 + ${r}?`
                    : `${a} + ${k} = 10, potem 10 + ${r} = <b>${ans}</b>`;
            }
        };
    }

    // --- Odejmowanie przez 10: np. 13 − 5 ---
    function subThrough10(a, b) {
        const u = a - 10, r = b - u, ans = a - b;
        return {
            key: `m:${a}:${b}`,
            before: `${a} ${MINUS} ${b} = `, after: '', answer: ans,
            speak: `Ile to jest ${a} odjąć ${b}?`,
            visual(l) {
                const first = l < 2 ? fill([['a', 10]]) : fill([['a', 10 - r], ['a x', r]]);
                const second = l === 0 ? fill([['a', u]]) : fill([[l === 1 ? 'a x p' : 'a x', u]]);
                return frame(first) + frame(second) +
                    caption(l === 0 ? `Mamy ${a}. Zabierz ${b}.` : `Najpierw zabierz ${u}, potem jeszcze ${r}.`);
            },
            hint(l) {
                return l === 1
                    ? `Zejdź do 10: ${a} ${MINUS} <b>${u}</b> = 10. Do zabrania zostaje jeszcze <b>${r}</b>. Ile to jest 10 ${MINUS} ${r}?`
                    : `${a} ${MINUS} ${u} = 10, potem 10 ${MINUS} ${r} = <b>${ans}</b>`;
            }
        };
    }

    // --- Losowanie (z powtórką zadań, które sprawiały trudność) ---
    const FROM_KEY = {
        f: (x) => friends(x[0]),
        a: (x) => addTo10(x[0], x[1]),
        p: (x) => addThrough10(x[0], x[1]),
        m: (x) => subThrough10(x[0], x[1])
    };
    function fromKey(key) {
        const [t, ...rest] = key.split(':');
        return FROM_KEY[t] ? FROM_KEY[t](rest.map(Number)) : null;
    }

    const RANDOM = {
        f: () => friends(ri(1, 9)),
        a: () => { const a = ri(1, 9); return addTo10(a, ri(1, 10 - a)); },
        p: () => { const a = ri(6, 9); return addThrough10(a, ri(11 - a, 9)); },
        m: () => { const a = ri(11, 18); return subThrough10(a, ri(a - 9, 9)); }
    };

    function makeGen(types) {
        return function () {
            const weak = Store.weakFacts('klasa1').filter(k => types.includes(k[0]));
            if (weak.length && Math.random() < 0.35) {
                const t = fromKey(pick(weak));
                if (t) return t;
            }
            return RANDOM[pick(types)]();
        };
    }

    const LIST = [
        { id: 'k1-przyjaciele', sec: 'do20', title: 'Przyjaciele dziesiątki', emoji: '🤝', desc: 'Ile brakuje do 10?', types: ['f'] },
        { id: 'k1-dod10', sec: 'do20', title: 'Dodawanie do 10', emoji: '➕', desc: 'np. 4 + 3', types: ['a'] },
        { id: 'k1-dodprzez10', sec: 'do20', title: 'Dodawanie przez 10', emoji: '🚀', desc: 'np. 8 + 5', types: ['p'] },
        { id: 'k1-odprzez10', sec: 'do20', title: 'Odejmowanie przez 10', emoji: '🎯', desc: 'np. 13 − 5', types: ['m'] },
        { id: 'k1-mix', sec: 'do20', title: 'Mieszanka', emoji: '🎲', desc: 'Wszystko po trochu', types: ['f', 'a', 'p', 'm'] }
    ];

    LIST.forEach(a => Game.register({ ...a, bucket: 'klasa1', gen: makeGen(a.types) }));

    window.Klasa1 = {
        // sec: 'do20' | 'liczby' | 'codzien'; bez argumentu wszystkie
        list: sec => LIST.filter(a => !sec || a.sec === sec).map(a => ({ ...a, href: `#/gra/${a.id}` })),
        // Dokładanie kolejnych gier z innych plików (np. klasa1-plus.js)
        add(items) { items.forEach(a => { LIST.push(a); Game.register({ bucket: 'klasa1', ...a }); }); },
        frame, fill
    };
})();
