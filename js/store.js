// Wspólny zapis profili, gwiazdek, naklejek i postępów (localStorage).
// Używany przez index.html i terminal.html.
(function () {
    const KEY = 'matematyka.v1';

    const AVATARS = ['🐻', '🦊', '🦉', '🐰', '🐱', '🐶', '🐼', '🦁', '🐸', '🐵', '🦄', '🐯', '🐨', '🐧', '🦖', '🐙'];
    // Zwierzaki z naklejek: emoji, imię, kolor karty, ciekawostka (tylko sprawdzone fakty)
    const ANIMALS = [
        { e: '🐶', name: 'Pies Burek', c: '#FDE68A', fact: 'Dorosły pies ma 42 zęby.' },
        { e: '🐱', name: 'Kot Mruczek', c: '#FBCFE8', fact: 'Kot ma zwykle 18 palców: po 5 na przednich łapach i po 4 na tylnych.' },
        { e: '🦊', name: 'Lis Sprytek', c: '#FED7AA' },
        { e: '🐼', name: 'Panda Bambusia', c: '#E5E7EB' },
        { e: '🐨', name: 'Koala Śpioszek', c: '#DDD6FE' },
        { e: '🦁', name: 'Lew Leon', c: '#FDE68A' },
        { e: '🐯', name: 'Tygrys Pasiak', c: '#FED7AA' },
        { e: '🐸', name: 'Żaba Skoczka', c: '#BBF7D0' },
        { e: '🐵', name: 'Małpka Psotka', c: '#FDE68A' },
        { e: '🦄', name: 'Jednorożec Iskierka', c: '#FBCFE8' },
        { e: '🐙', name: 'Ośmiornica Ośmiołapka', c: '#FECACA', fact: 'Ośmiornica ma 8 ramion i aż 3 serca.' },
        { e: '🦋', name: 'Motyl Kolorek', c: '#BFDBFE' },
        { e: '🐢', name: 'Żółw Powolniak', c: '#BBF7D0' },
        { e: '🦖', name: 'Dinozaur Rexio', c: '#BBF7D0' },
        { e: '🐳', name: 'Wieloryb Plusk', c: '#BFDBFE' },
        { e: '🦉', name: 'Sowa Mądrala', c: '#DDD6FE' },
        { e: '🐧', name: 'Pingwin Frak', c: '#BFDBFE' },
        { e: '🦒', name: 'Żyrafa Wysoka', c: '#FDE68A', fact: 'Żyrafa ma w szyi tylko 7 kręgów, tyle samo co człowiek.' },
        { e: '🐞', name: 'Biedronka Kropka', c: '#FECACA', fact: 'Liczba kropek nie mówi, ile biedronka ma lat. Zależy od gatunku.' },
        { e: '🐝', name: 'Pszczółka Bzyk', c: '#FDE68A', fact: 'Plaster miodu składa się z sześciokątów: figur o 6 bokach.' },
        { e: '🦔', name: 'Jeż Kolczak', c: '#E7DCC7' },
        { e: '🐲', name: 'Smok Liczysmok', c: '#BBF7D0' }
    ];
    const STICKERS = ANIMALS.map(a => a.e);
    const STICKER_EVERY = 15;
    const GROUPS = {
        maluch: { label: 'Maluch (4 lata)' },
        klasa1: { label: '1. klasa (7 lat)' },
        klasa3: { label: '3. klasa (9 lat)' }
    };

    function dayString(d) {
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    function today() { return dayString(new Date()); }
    function yesterday() { const d = new Date(); d.setDate(d.getDate() - 1); return dayString(d); }

    function makeProfile(name, avatar, group) {
        return {
            id: 'p' + Math.random().toString(36).slice(2, 10),
            name, avatar, group,
            stars: 0,
            dayStreak: 0,
            lastDay: null,
            records: {},   // id aktywności -> najlepszy wynik w medalach (0..3)
            facts: {}      // koszyk -> klucz zadania -> { ok, bad }
        };
    }

    function defaults() {
        return {
            version: 1,
            activeId: null,
            profiles: [
                makeProfile('Maluch', '🐻', 'maluch'),
                makeProfile('Pierwszak', '🦊', 'klasa1'),
                makeProfile('Trzecioklasista', '🦉', 'klasa3')
            ]
        };
    }

    let state;
    function load() {
        try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
        if (!state || !Array.isArray(state.profiles)) state = defaults();
    }
    const MAX_MS = 60000;   // dłużej (min. minuta, w długich zadaniach 2,5 × próg): dziecko pewnie odeszło, nie liczymy czasu
    const isWeak = f => f.bad * 2 > f.ok;
    // Trudne: 2 z 3 ostatnich odpowiedzi były wolne (albo z pomyłką), a co najmniej jedna wolna
    const isSlow = f => {
        const last = f.last || [];
        return last.includes('slow') && last.filter(r => r !== 'ok').length >= 2;
    };
    const listeners = [];
    function write() {
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* tryb prywatny itp. */ }
    }
    function save() {
        state.updatedAt = Date.now();
        write();
        listeners.forEach(fn => { try { fn(state); } catch (e) { console.warn(e); } });
    }
    load();

    // Czy to świeży stan bez żadnych postępów (np. pierwsze otwarcie na nowym urządzeniu)
    function isPristine(st) {
        return !st || !Array.isArray(st.profiles) || st.profiles.every(p =>
            !p.stars && !(p.stickers || []).length && !Object.keys(p.records || {}).length && !Object.keys(p.facts || {}).length);
    }
    function validState(st) {
        return st && Array.isArray(st.profiles) && st.profiles.every(p => p && p.id && typeof p.name === 'string');
    }

    function find(id) { return state.profiles.find(p => p.id === id) || null; }

    function markPracticeDay(p) {
        const t = today();
        if (p.lastDay === t) return;
        p.dayStreak = p.lastDay === yesterday() ? (p.dayStreak || 0) + 1 : 1;
        p.lastDay = t;
    }

    // Dopisuje naklejki należne za gwiazdki (każda pamięta grę i wylosowaną sztuczkę)
    function ensureStickers(p, actId) {
        p.stickers = p.stickers || [];
        const due = Math.min(ANIMALS.length, Math.floor(p.stars / STICKER_EVERY));
        const added = [];
        while (p.stickers.length < due) {
            const seen = p.stickers.map(s => s.hack);
            const hack = window.Hacks ? Hacks.pick(actId, seen) : null;
            const rec = { n: p.stickers.length, act: actId, hack, day: today() };
            p.stickers.push(rec);
            added.push(rec);
        }
        return added;
    }

    function plural(n, one, few, many) {
        const a = Math.abs(n), l2 = a % 100, l1 = a % 10;
        if (a === 1) return `${n} ${one}`;
        if (l2 >= 12 && l2 <= 14) return `${n} ${many}`;
        if (l1 >= 2 && l1 <= 4) return `${n} ${few}`;
        return `${n} ${many}`;
    }

    const Store = {
        AVATARS, STICKERS, ANIMALS, GROUPS, STICKER_EVERY, plural,

        reload: load,
        getProfiles() { return state.profiles; },
        getActive() { return find(state.activeId); },
        setActive(id) { state.activeId = id; save(); },

        addProfile() {
            const p = makeProfile('Nowy gracz', AVATARS[state.profiles.length % AVATARS.length], 'klasa1');
            state.profiles.push(p);
            save();
            return p;
        },
        updateProfile(id, patch) {
            const p = find(id);
            if (!p) return;
            Object.assign(p, patch);
            save();
        },
        deleteProfile(id) {
            state.profiles = state.profiles.filter(p => p.id !== id);
            if (state.activeId === id) state.activeId = null;
            save();
        },

        // Dodaje gwiazdki aktywnemu graczowi. ctx.actId: w której grze (do wyboru sztuczki na karcie).
        // Zwraca nową naklejkę { n, act, hack, day, animal }, jeśli została odblokowana.
        addStars(n, ctx = {}) {
            const p = Store.getActive();
            if (!p) return { stars: 0, newSticker: null };
            p.stars += n;
            markPracticeDay(p);
            const added = ensureStickers(p, ctx.actId || null);
            save();
            const rec = added.length ? added[added.length - 1] : null;
            return { stars: p.stars, newSticker: rec ? { ...rec, animal: ANIMALS[rec.n] } : null };
        },

        currentDayStreak(p) {
            if (!p || !p.lastDay) return 0;
            return (p.lastDay === today() || p.lastDay === yesterday()) ? (p.dayStreak || 0) : 0;
        },

        stickerInfo(p) {
            if (ensureStickers(p, null).length) save();
            const count = p.stickers.length;
            return {
                records: p.stickers,
                all: ANIMALS,
                nextIn: count >= ANIMALS.length ? 0 : STICKER_EVERY - (p.stars % STICKER_EVERY)
            };
        },

        // ms: czas odpowiedzi (tylko w grach z ukrytym stoperem). Zapamiętujemy 3 ostatnie wyniki:
        // 'ok' (szybko), 'slow' (dobrze, ale wyraźnie wolniej niż zwykle), 'bad' (z pomyłką).
        recordFact(bucket, key, firstTry, ms = null, actId = null, base = 9000, seed = null) {
            const p = Store.getActive();
            if (!p) return;
            p.facts = p.facts || {};
            const b = p.facts[bucket] = p.facts[bucket] || {};
            const f = b[key] = b[key] || { ok: 0, bad: 0 };
            if (actId) f.act = actId;   // z której gry jest zadanie (do powtórek w „Losowych”)
            if (seed !== null && seed !== undefined) f.seed = seed;   // ziarno: pozwala odtworzyć to samo zadanie
            if (firstTry) f.ok++; else f.bad++;
            let res = firstTry ? 'ok' : 'bad';
            if (firstTry && ms !== null && ms > 0 && ms < Math.max(MAX_MS, 2.5 * base)) {
                if (ms > Store.slowLimit(bucket, actId, base)) res = 'slow';
                f.t = [...(f.t || []), Math.round(ms)].slice(-3);
            }
            f.last = [...(f.last || []), res].slice(-3);
            save();
        },
        getFacts(bucket) {
            const p = Store.getActive();
            return (p && p.facts && p.facts[bucket]) || {};
        },
        // Próg „wolno”: 2 × typowy (mediana) czas dziecka w tym dziale, ale nie mniej niż 6 s.
        // Dzięki temu dziecko, które wolniej pisze na tablecie, nie ma wszystkiego oznaczonego jako trudne.
        // Próg liczony osobno dla każdej gry (czytanie historyjki trwa dłużej niż 3 + 4).
        // Na start: base (ustawione dla gry), potem 2 × mediana czasów dziecka w tej grze.
        slowLimit(bucket, actId = null, base = 9000) {
            const times = Object.values(Store.getFacts(bucket))
                .filter(f => !actId || f.act === actId || (!f.act && bucket === 'razy'))
                .flatMap(f => f.t || []).sort((a, b) => a - b);
            if (times.length < 8) return base;
            return Math.max(6000, 2 * times[Math.floor(times.length / 2)]);
        },
        // Trudne zadania (z pomyłkami albo wolne) z podanych gier: [{ bucket, key, act, slow }]
        hardFacts(actIds) {
            const p = Store.getActive();
            if (!p || !p.facts) return [];
            const ids = new Set(actIds), out = [];
            Object.entries(p.facts).forEach(([bucket, facts]) => Object.entries(facts).forEach(([key, f]) => {
                const act = f.act || (bucket === 'razy' ? 'razy-mix' : null);
                if (act && ids.has(act) && (isWeak(f) || isSlow(f))) out.push({ bucket, key, act, seed: f.seed, slow: isSlow(f) });
            }));
            return out;
        },
        avgTime(bucket, key) {
            const t = (Store.getFacts(bucket)[key] || {}).t || [];
            return t.length ? t.reduce((a, b) => a + b, 0) / t.length : null;
        },
        // Zadania do częstszego powtarzania: z pomyłkami albo trudne (wolne)
        weakFacts(bucket) {
            const facts = Store.getFacts(bucket);
            return Object.keys(facts).filter(k => isWeak(facts[k]) || isSlow(facts[k]));
        },
        // Stan jednego zadania: 'new' | 'weak' | 'slow' | 'learning' | 'mastered'
        factStatus(bucket, key) {
            const f = Store.getFacts(bucket)[key];
            if (!f) return 'new';
            if (isWeak(f)) return 'weak';
            if (isSlow(f)) return 'slow';
            if (f.ok >= 2) return 'mastered';
            return 'learning';
        },

        getRecord(id) {
            const p = Store.getActive();
            return (p && p.records && p.records[id]) || 0;
        },
        setRecord(id, medals) {
            const p = Store.getActive();
            if (!p) return false;
            p.records = p.records || {};
            const better = medals > (p.records[id] || 0);
            if (better) { p.records[id] = medals; save(); }
            return better;
        },

        // --- Zapis w chmurze i kopie ---
        onChange(fn) { listeners.push(fn); },
        snapshot() { return JSON.parse(JSON.stringify(state)); },
        isPristine,
        validState,
        // Podmienia cały stan (wczytana kopia albo dane z chmury). Wybrany gracz zostaje lokalny dla urządzenia.
        replaceState(next, { notify = true } = {}) {
            if (!validState(next)) return false;
            const activeId = state.activeId;
            state = JSON.parse(JSON.stringify(next));
            state.activeId = state.profiles.some(p => p.id === activeId) ? activeId : null;
            if (!state.updatedAt) state.updatedAt = Date.now();
            if (notify) save(); else write();
            document.dispatchEvent(new CustomEvent('store-replaced'));
            return true;
        },
        exportJSON() {
            const copy = Store.snapshot();
            delete copy.activeId;
            return JSON.stringify({ app: 'matematyka', exported: new Date().toISOString(), state: copy }, null, 1);
        },
        importJSON(text) {
            let obj;
            try { obj = JSON.parse(text); } catch (e) { return false; }
            const st = obj && obj.app === 'matematyka' ? obj.state : obj;
            return Store.replaceState(st);
        },

        toast(html) {
            const el = document.createElement('div');
            el.innerHTML = html;
            el.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:10000;' +
                'background:#27304A;color:#fff;padding:14px 22px;border-radius:18px;font:800 20px Nunito,system-ui,sans-serif;' +
                'box-shadow:0 10px 30px rgba(0,0,0,.25);text-align:center;max-width:90vw;transition:opacity .4s';
            document.body.appendChild(el);
            setTimeout(() => { el.style.opacity = '0'; }, 2600);
            setTimeout(() => el.remove(), 3100);
        }
    };

    window.Store = Store;
})();
