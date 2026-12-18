// Wspólny silnik rundy: 10 zadań, klawiatura numeryczna albo odpowiedzi do wyboru,
// podpowiedzi po błędach (z „innym sposobem”), gwiazdki, medale. Bez efektów dźwiękowych.
//
// Aktywność (Game.register):
//   { id, title, emoji, desc, bucket, tips?: html, gen(prevKey) -> task }
// Zadanie:
//   key             – identyfikator do statystyk (i do pomijania powtórek)
//   prompt?         – html nad działaniem (np. treść zadania tekstowego)
//   before, after   – tekst przed i po okienku odpowiedzi; before === null ukrywa działanie
//   answer          – poprawna odpowiedź (liczba albo wartość jednej z choices)
//   choices?        – [{ label, value }] zamiast klawiatury
//   speak           – tekst do przeczytania na głos (przycisk 🔊)
//   visual(level, variant) -> html
//   hint(level, variant)   -> html; level 1 = po pierwszym błędzie, 2 = po drugim (rozwiązanie)
//   variants?       – ile jest sposobów podpowiedzi (przycisk „Inny sposób”)
// Zadanie wieloetapowe: { key, steps: [krok, krok, …] } – każdy krok ma pola jak zwykłe zadanie.
//   Dziecko przechodzi kroki po kolei; gwiazdka za całe zadanie bez pomyłki.
// Aktywność może ustawić round (liczba zadań w rundzie, domyślnie 10).
(function () {
    const ROUND = 10;
    const activities = {};
    let S = null;
    let timer = null;

    const PRAISE = ['Super!', 'Brawo!', 'Świetnie!', 'Ekstra!', 'Pięknie!', 'Tak jest!', 'Mistrz!'];
    const $ = id => document.getElementById(id);
    // Bieżący krok zadania (zwykłe zadanie ma jeden krok – samo siebie)
    const cur = () => S.task.steps ? S.task.steps[S.step] : S.task;

    // --- Czytanie na głos (tylko na żądanie, przyciskiem 🔊) ---
    function speak(text) {
        if (!('speechSynthesis' in window)) return;
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'pl-PL';
        const v = speechSynthesis.getVoices().find(v => v.lang && v.lang.toLowerCase().startsWith('pl'));
        if (v) u.voice = v;
        u.rate = 0.9;
        speechSynthesis.speak(u);
    }

    function burst(emoji = ['⭐', '✨', '🎉']) {
        for (let i = 0; i < 14; i++) {
            const el = document.createElement('div');
            el.className = 'burst';
            el.textContent = emoji[i % emoji.length];
            el.style.left = (10 + Math.random() * 80) + 'vw';
            el.style.animationDuration = (1.2 + Math.random() * 0.8) + 's';
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 2200);
        }
    }

    // --- Przebieg rundy ---
    function start(id, opts) {
        stop();
        const act = activities[id];
        if (!act) { opts.onExit(); return; }
        S = { act, opts, round: act.round || ROUND, i: 0, stars: 0, firstTry: 0, results: [], newStickers: [], task: null, step: 0, mistakes: 0, attempts: 0, variant: 0, input: '', locked: false, prevKey: null };
        $('gTitle').textContent = `${act.emoji} ${act.title}`;
        $('gEnd').classList.add('hidden');
        $('gTipsBtn').classList.toggle('hidden', !act.tips);
        $('gTips').classList.add('hidden');
        $('gTips').innerHTML = act.tips || '';
        document.addEventListener('keydown', onKey);
        nextTask();
    }

    // Czas, gdy karta jest ukryta (inna aplikacja, zgaszony ekran), nie liczy się do stopera
    let hiddenAt = null;
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) hiddenAt = performance.now();
        else if (hiddenAt !== null) { if (S) S.hiddenMs = (S.hiddenMs || 0) + performance.now() - hiddenAt; hiddenAt = null; }
    });

    function stop() {
        clearTimeout(timer);
        document.removeEventListener('keydown', onKey);
        if ('speechSynthesis' in window) speechSynthesis.cancel();
        document.querySelectorAll('.burst').forEach(el => el.remove());
        S = null;
    }

    // Każde zadanie losujemy z „ziarna” (seed). To samo ziarno daje dokładnie to samo zadanie,
    // więc trudne zadanie można później odtworzyć. Generatory losują tylko przez Math.random.
    const realRandom = Math.random;
    function seeded(seed) {
        let a = seed >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function genWith(act, seed, prevKey) {
        const outer = Math.random;
        Math.random = seeded(seed);
        try { const t = act.gen(prevKey); t.seed = seed; return t; }
        finally { Math.random = outer; }
    }
    const freshGen = (act, prevKey) => act.mixOf ? act.gen(prevKey) : genWith(act, Math.floor(realRandom() * 4294967296), prevKey);
    // Odtwarza zadanie o danym kluczu: najpierw z zapisanego ziarna, a gdy się nie da, losując z generatora
    function regen(act, key, seed) {
        if (seed !== undefined && seed !== null) { const t = genWith(act, seed); if (t.key === key) return t; }
        for (let n = 0; n < 400; n++) { const t = freshGen(act); if (t.key === key) return t; }
        return null;
    }
    // Czasem wraca zadanie, które sprawiło trudność w tej grze (pomyłka albo długie zastanawianie się)
    function maybeHard(act) {
        if (act.mixOf || Math.random() > 0.25) return null;
        const hard = Store.hardFacts([act.id]).filter(h => h.key !== S.prevKey);
        if (!hard.length) return null;
        const h = Util.pick(hard);
        return regen(act, h.key, h.seed);
    }

    function nextTask() {
        let task = maybeHard(S.act) || freshGen(S.act, S.prevKey);
        for (let n = 0; n < 10 && task.key === S.prevKey; n++) task = freshGen(S.act, S.prevKey);
        S.task = task;
        S.prevKey = task.key;
        S.step = 0;
        S.mistakes = 0;
        S.attempts = 0;
        S.variant = 0;
        S.input = '';
        S.locked = false;
        S.t0 = performance.now();   // ukryty stoper: ile trwało znalezienie odpowiedzi
        S.hiddenMs = 0;
        renderTask();
    }

    function renderProgress() {
        $('gProgress').innerHTML = Array.from({ length: S.round }, (_, i) => {
            const r = S.results[i];
            const cls = r === true ? 'ok' : r === false ? 'meh' : (i === S.i ? 'now' : '');
            return `<span class="${cls}"></span>`;
        }).join('');
        $('gRoundStars').textContent = `⭐ ${S.stars}`;
    }

    function renderTask() {
        const t = cur();
        if (S.act.mixOf) {   // „Losowe”: pokaż, z której gry jest zadanie, i jej sztuczki
            const f = S.task.from;
            $('gTitle').textContent = `${S.act.emoji} ${f.emoji} ${f.title}`;
            $('gTipsBtn').classList.toggle('hidden', !f.tips);
            $('gTips').innerHTML = f.tips || '';
        }
        $('gPrompt').innerHTML = t.prompt || '';
        $('gPrompt').classList.toggle('hidden', !t.prompt);

        const hasEq = t.before !== null && t.before !== undefined;
        $('gEqRow').classList.toggle('hidden', !hasEq);
        if (hasEq) {
            $('gBefore').textContent = t.before;
            $('gAfter').textContent = t.after || '';
            const len = (t.before + (t.after || '')).length;
            $('gEqRow').classList.toggle('long', len > 10);
            $('gEqRow').classList.toggle('xlong', len > 20);
        }
        $('gSlot').classList.toggle('hidden', !!t.choices);
        $('gSpeakAlt').classList.toggle('hidden', hasEq);
        renderSlot();
        $('gSlot').className = t.choices ? 'slot hidden' : 'slot';

        $('gPad').classList.toggle('hidden', !!t.choices);
        $('gChoices').classList.toggle('hidden', !t.choices);
        $('gChoices').innerHTML = t.choices
            ? t.choices.map((c, i) => {
                const long = String(c.label).replace(/<[^>]+>/g, '').length > 10;
                return `<button class="choice${long ? ' small' : ''}" data-i="${i}">${c.label}</button>`;
            }).join('')
            : '';

        $('gVisual').innerHTML = t.visual ? t.visual(0, 0) : '';
        $('gHint').classList.add('hidden');
        $('gFeedback').textContent = '';
        $('gFeedback').className = 'feedback';
        renderProgress();
    }

    function renderSlot() {
        $('gSlot').textContent = S.input === '' ? '?' : S.input;
    }

    function renderHint() {
        const t = cur();
        const level = Math.min(S.attempts, 2);
        if (t.visual) $('gVisual').innerHTML = t.visual(level, S.variant);
        const more = (t.variants || 1) > 1 ? `<button class="variant-btn" id="gVariant">↻ Inny sposób</button>` : '';
        $('gHint').innerHTML = t.hint(level, S.variant) + more;
        $('gHint').classList.remove('hidden');
    }

    function press(key) {
        if (!S || S.locked || cur().choices) return;
        if (key === 'del') {
            S.input = S.input.slice(0, -1);
        } else if (key === 'ok') {
            if (S.input !== '') check(parseInt(S.input, 10));
            return;
        } else if (/^\d$/.test(key)) {
            const maxLen = String(cur().answer).length + 1;
            if (S.input.length < maxLen) S.input = (S.input === '0' ? '' : S.input) + key;
        }
        renderSlot();
    }

    function choose(i) {
        if (!S || S.locked) return;
        const c = cur().choices[i];
        const btn = $('gChoices').querySelector(`[data-i="${i}"]`);
        if (btn.disabled) return;
        if (c.value === cur().answer) btn.classList.add('right');
        else { btn.classList.add('wrong'); btn.disabled = true; }
        check(c.value);
    }

    function onKey(e) {
        if (!S) return;
        if (S.task && cur().choices) {
            const n = parseInt(e.key, 10);
            if (n >= 1 && n <= cur().choices.length) choose(n - 1);
            return;
        }
        if (/^\d$/.test(e.key)) press(e.key);
        else if (e.key === 'Backspace') press('del');
        else if (e.key === 'Enter') press('ok');
    }

    function check(val) {
        const slot = $('gSlot');
        const fb = $('gFeedback');

        const step = cur();
        if (val === step.answer) {
            S.locked = true;
            if (!step.choices) slot.className = 'slot ok';

            // Zadanie wieloetapowe: przejdź do następnego kroku
            if (S.task.steps && S.step < S.task.steps.length - 1) {
                fb.className = 'feedback good';
                fb.textContent = 'Dobrze! Dalej 👉';
                if (step.visual) $('gVisual').innerHTML = step.visual(2, S.variant);
                $('gHint').classList.add('hidden');
                timer = setTimeout(() => {
                    S.step++;
                    S.attempts = 0;
                    S.variant = 0;
                    S.input = '';
                    S.locked = false;
                    renderTask();
                }, 800);
                return;
            }

            const firstTry = S.mistakes === 0;
            S.results[S.i] = firstTry;
            const ms = performance.now() - S.t0 - (S.hiddenMs || 0);
            const src = S.task.from || S.act;        // w „Losowych” zadanie należy do swojej gry
            Store.recordFact(src.bucket, S.task.key, firstTry, src.timed === false ? null : ms, src.id, src.slowBase || 9000, S.task.seed);
            fb.className = 'feedback good';
            if (firstTry) {
                S.stars++;
                S.firstTry++;
                const r = Store.addStars(1, { actId: (S.task.from || S.act).id });
                fb.textContent = `${PRAISE[Math.floor(Math.random() * PRAISE.length)]} +1 ⭐`;
                if (r.newSticker) {
                    S.newStickers.push(r.newSticker);
                    Store.toast(`Nowa naklejka: <span style="font-size:32px">${r.newSticker.animal.e}</span> Na końcu rundy zobaczysz jej kartę!`);
                    burst([r.newSticker.animal.e, '✨']);
                }
            } else {
                fb.textContent = 'Dobrze! Teraz już wiesz 👍';
            }
            if (step.visual) $('gVisual').innerHTML = step.visual(2, S.variant); // rozwiązany obrazek
            renderProgress();
            timer = setTimeout(() => {
                S.i++;
                if (S.i >= S.round) finish(); else nextTask();
            }, firstTry ? 1000 : 1700);
        } else {
            S.attempts++;
            S.mistakes++;
            if (!step.choices) {
                slot.className = 'slot';
                void slot.offsetWidth; // restart animacji
                slot.className = 'slot shake';
                S.input = '';
                renderSlot();
            }
            renderHint();
            fb.className = 'feedback try';
            fb.textContent = S.attempts === 1 ? 'Prawie! Zobacz podpowiedź 👇' : 'Spójrz na rozwiązanie 👇';
        }
    }

    function finish() {
        S.locked = true;
        const score = S.firstTry;
        const ratio = score / S.round;
        const medals = ratio >= 1 ? 3 : ratio >= 0.8 ? 2 : ratio >= 0.6 ? 1 : 0;
        const isRecord = Store.setRecord(S.act.id, medals);
        if (medals > 0) burst();

        const head = medals === 3 ? '🏆 Perfekcyjnie!' : medals === 2 ? '🎉 Bardzo dobrze!' : medals === 1 ? '👏 Dobra robota!' : '💪 Ćwiczymy dalej!';
        $('gEndTitle').textContent = head;
        $('gEndScore').textContent = `Bez pomyłki: ${score} z ${S.round}`;
        $('gEndStars').textContent = S.stars > 0 ? `Zdobyte: ${Store.plural(S.stars, 'gwiazdka', 'gwiazdki', 'gwiazdek')} ⭐` : 'Następnym razem będą gwiazdki!';
        $('gEndMedals').innerHTML = [1, 2, 3].map(n => `<span class="${n <= medals ? '' : 'off'}">⭐</span>`).join('');
        $('gEndRecord').textContent = isRecord ? 'Nowy rekord w tej grze!' : '';
        $('gEndStickers').innerHTML = S.newStickers.map((st, i) =>
            `<button class="end-sticker" data-st="${i}"><span>${st.animal.e}</span>Nowa naklejka: ${st.animal.name}<small>Kliknij, ma dla Ciebie sztuczkę!</small></button>`).join('');
        $('gEnd').classList.remove('hidden');
    }

    function again() { if (S) start(S.act.id, S.opts); }
    function exit() { const o = S && S.opts; stop(); if (o) o.onExit(); }

    document.addEventListener('DOMContentLoaded', () => {
        $('gPad').addEventListener('click', e => {
            const b = e.target.closest('button[data-key]');
            if (b) press(b.dataset.key);
        });
        $('gChoices').addEventListener('click', e => {
            const b = e.target.closest('button[data-i]');
            if (b) choose(Number(b.dataset.i));
        });
        $('gHint').addEventListener('click', e => {
            if (!e.target.closest('#gVariant') || !S) return;
            S.variant = (S.variant + 1) % (cur().variants || 1);
            renderHint();
        });
        const say = () => S && speak(cur().speak || S.task.speak);
        $('gSpeak').addEventListener('click', say);
        $('gSpeakAlt').addEventListener('click', say);
        $('gTipsBtn').addEventListener('click', () => $('gTips').classList.toggle('hidden'));
        $('gEndStickers').addEventListener('click', e => {
            const b = e.target.closest('[data-st]');
            if (b && S && window.Hacks) Hacks.openCard(S.newStickers[Number(b.dataset.st)]);
        });
        $('gAgain').addEventListener('click', again);
        $('gExit').addEventListener('click', exit);
        $('gBack').addEventListener('click', exit);
    });

    window.Game = {
        register(act) { activities[act.id] = act; },
        all: () => Object.values(activities),
        // Gra „Losowe”: zadania z wielu gier; połowa (gdy są) to zadania, które sprawiały trudność
        registerMix(act, idsFn) {
            const tag = (t, a) => Object.assign(t, { from: a });
            activities[act.id] = Object.assign(act, {
                mixOf: idsFn,
                gen(prevKey) {
                    const ids = idsFn().filter(id => activities[id] && !activities[id].mixOf);
                    const hard = Store.hardFacts(ids).filter(h => h.key !== prevKey);
                    if (hard.length && Math.random() < 0.5) {
                        const h = Util.pick(hard), a = activities[h.act];
                        const t = regen(a, h.key, h.seed);
                        if (t) return tag(t, a);
                    }
                    const a = activities[Util.pick(ids)];
                    return tag(freshGen(a), a);
                }
            });
        },
        get(id) { return activities[id]; },
        start, stop, speak, burst,
        _answer: () => S && S.task && cur().answer, // dla testów automatycznych
        _genWith: genWith
    };

    // Wspólne narzędzia dla modułów
    window.Util = {
        ri(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; },
        pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
        shuffle(arr) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
        esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
    };
})();
