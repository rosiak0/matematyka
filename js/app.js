// Ekrany: wybór gracza, menu gracza, gra, tabliczka mnożenia. Nawigacja przez #adres (działa przycisk Wstecz).
(function () {
    const $ = id => document.getElementById(id);
    const { esc } = Util;

    // Motywy wyglądu (css/themes.css). Każdy gracz ma swój.
    const THEMES = [
        { id: 'slonce', name: 'Słoneczny', e: '☀️', bg: '#FFF6E5' },
        { id: 'kosmos', name: 'Kosmos', e: '🚀', bg: '#141A3A', fg: '#EEF2FF' },
        { id: 'ocean', name: 'Ocean', e: '🌊', bg: '#B9E6FB' },
        { id: 'las', name: 'Las', e: '🌲', bg: '#D4E8C2' },
        { id: 'cukierek', name: 'Cukierkowy', e: '🍭', bg: '#FBCFE8' },
        { id: 'komiks', name: 'Komiks', e: '💥', bg: '#FFE94D' }
    ];
    function applyTheme(id) {
        const t = THEMES.find(x => x.id === id) ? id : 'slonce';
        if (t === 'slonce') delete document.documentElement.dataset.theme;
        else document.documentElement.dataset.theme = t;
    }

    const RAZY = { title: 'Tabliczka mnożenia', emoji: '✖️', desc: 'Lekcje ze sztuczkami i ćwiczenia', href: '#/razy' };

    function sectionsFor(group) {
        if (group === 'klasa1') return [
            { title: 'Liczenie do 20', items: Klasa1.list('do20') },
            { title: 'Liczby', items: Klasa1.list('liczby') },
            { title: 'Na co dzień', items: Klasa1.list('codzien') },
            { title: 'Łamigłówki 🧩', items: Logika.list('klasa1') }
        ];
        if (group === 'klasa3') return [
            { title: 'Nauka', items: [RAZY] },
            { title: 'Liczenie w pamięci', items: Klasa3.list('pamiec') },
            { title: 'Matematyka na co dzień', items: Klasa3.list('zycie') },
            { title: 'Łamigłówki 🧩', items: Logika.list('klasa3') },
            { title: 'Rozgrzewka: liczenie do 20', items: Klasa1.list('do20') }
        ];
        if (group === 'maluch') return [
            { title: 'Liczenie', items: Maluch.list('liczenie') },
            { title: 'Bystre oko', items: Maluch.list('oko') },
            { title: 'Łamigłówki 🧩', items: [...Maluch.list('logika'), ...Logika.list('maluch')] }
        ];
        return null;
    }

    function showScreen(name) {
        ['profiles', 'home', 'game', 'razy'].forEach(s => $('screen-' + s).classList.toggle('hidden', s !== name));
        window.scrollTo(0, 0);
    }
    function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }

    // --- Wybór gracza ---
    function renderProfiles() {
        const cards = Store.getProfiles().map(p => `
            <div class="card profile-card">
                <button class="profile-main" data-pick="${p.id}">
                    <span class="avatar">${p.avatar}</span>
                    <span class="name">${esc(p.name)}</span>
                    <span class="meta">${Store.GROUPS[p.group]?.label || ''}</span>
                    <span class="pill">⭐ ${p.stars}</span>
                </button>
                <button class="edit-btn" data-edit="${p.id}" title="Zmień">✏️</button>
            </div>`).join('');
        $('profileList').innerHTML = cards + `<button class="card add-card" id="addProfileBtn">＋ Dodaj gracza</button>`;
    }

    $('profileList').addEventListener('click', e => {
        const pick = e.target.closest('[data-pick]');
        const edit = e.target.closest('[data-edit]');
        if (edit) { openEditor(edit.dataset.edit); return; }
        if (pick) { Store.setActive(pick.dataset.pick); go('#/home'); return; }
        if (e.target.closest('#addProfileBtn')) { const p = Store.addProfile(); renderProfiles(); openEditor(p.id); }
    });

    // --- Edycja gracza ---
    let editId = null, editAvatar = null, editTheme = null;
    function openEditor(id) {
        const p = Store.getProfiles().find(x => x.id === id);
        if (!p) return;
        editId = id;
        editAvatar = p.avatar;
        $('editName').value = p.name;
        $('editAvatars').innerHTML = Store.AVATARS.map(a => `<button type="button" class="av ${a === p.avatar ? 'sel' : ''}" data-av="${a}">${a}</button>`).join('');
        $('editGroups').innerHTML = Object.entries(Store.GROUPS).map(([k, g]) =>
            `<label class="grp"><input type="radio" name="grp" value="${k}" ${k === p.group ? 'checked' : ''}> ${g.label}</label>`).join('');
        editTheme = p.theme || 'slonce';
        renderThemeOpts();
        $('profileDialog').showModal();
    }
    function renderThemeOpts() {
        $('editThemes').innerHTML = THEMES.map(t => `<button type="button" class="theme-opt ${t.id === editTheme ? 'sel' : ''}" data-theme-id="${t.id}"
            style="background:${t.bg};${t.fg ? 'color:' + t.fg : ''}"><span class="sw">${t.e}</span>${t.name}</button>`).join('');
    }
    $('editThemes').addEventListener('click', e => {
        const b = e.target.closest('[data-theme-id]');
        if (!b) return;
        editTheme = b.dataset.themeId;
        renderThemeOpts();
        applyTheme(editTheme); // podgląd na żywo
    });
    $('profileDialog').addEventListener('close', () => { const p = Store.getActive(); applyTheme(location.hash.startsWith('#/') && location.hash !== '#/' && p ? p.theme : null); });
    $('editAvatars').addEventListener('click', e => {
        const b = e.target.closest('[data-av]');
        if (!b) return;
        editAvatar = b.dataset.av;
        $('editAvatars').querySelectorAll('.av').forEach(x => x.classList.toggle('sel', x === b));
    });
    $('editSave').addEventListener('click', () => {
        const name = $('editName').value.trim() || 'Gracz';
        const group = (document.querySelector('input[name="grp"]:checked') || {}).value || 'klasa1';
        Store.updateProfile(editId, { name: name.slice(0, 24), avatar: editAvatar, group, theme: editTheme });
        $('profileDialog').close();
        route();
    });
    $('editCancel').addEventListener('click', () => $('profileDialog').close());
    $('editDelete').addEventListener('click', () => {
        const p = Store.getProfiles().find(x => x.id === editId);
        if (p && confirm(`Usunąć gracza „${p.name}” razem z gwiazdkami i postępami?`)) {
            Store.deleteProfile(editId);
            $('profileDialog').close();
            renderProfiles();
        }
    });

    // --- Menu gracza ---
    function tileHTML(item) {
        const m = item.id ? Store.getRecord(item.id) : null;
        const medals = m === null ? '' : `<div class="medals">${[1, 2, 3].map(i => `<span class="${i <= m ? '' : 'off'}">⭐</span>`).join('')}</div>`;
        return `<a class="card tile" href="${item.href}">
            <div class="emoji">${item.emoji}</div>
            <div class="title">${item.title}</div>
            <div class="desc">${item.desc}</div>${medals}</a>`;
    }

    function renderHome() {
        const p = Store.getActive();
        const days = Store.currentDayStreak(p);
        $('homeTop').innerHTML = `
            <a class="back-btn" href="#/">← Zmień gracza</a>
            <div class="who"><span class="avatar">${p.avatar}</span>${esc(p.name)}</div>
            <button class="theme-btn" id="themeBtn" title="Wygląd">🎨</button>
            <span class="pill">⭐ ${p.stars}</span>
            ${days > 0 ? `<span class="pill fire">🔥 ${Store.plural(days, 'dzień', 'dni', 'dni')} z rzędu</span>` : ''}`;

        const sections = sectionsFor(p.group);
        $('homeSections').innerHTML = sections
            ? sections.map(s => `<h2>${s.title}</h2><div class="grid">${s.items.map(tileHTML).join('')}</div>`).join('')
            : `<div class="card soon"><div class="emoji">🎈</div><h2>Gry dla Ciebie są już w drodze!</h2>
               <p>Niedługo będzie tu liczenie zwierzątek, kolorowe kropki i zgadywanie, gdzie jest więcej.</p></div>`;

        const st = Store.stickerInfo(p);
        $('album').innerHTML = st.all.map((a, i) => i < st.records.length
            ? `<button class="sticker" data-sticker="${i}" title="${a.name}">${a.e}</button>`
            : `<div class="sticker locked">?</div>`).join('');
        $('albumInfo').textContent = (st.records.length ? 'Kliknij naklejkę: każdy zwierzak zdradza sztuczkę matematyczną. ' : '') +
            (st.nextIn > 0
                ? `Jeszcze ${Store.plural(st.nextIn, 'gwiazdka', 'gwiazdki', 'gwiazdek')} do następnej naklejki.`
                : 'Masz wszystkie naklejki! 🏆');
    }

    $('album').addEventListener('click', e => {
        const b = e.target.closest('[data-sticker]');
        const p = Store.getActive();
        if (b && p) Hacks.openCard(p.stickers[Number(b.dataset.sticker)]);
    });

    // --- Router ---
    function route() {
        const h = location.hash || '#/';
        const p = Store.getActive();
        document.querySelectorAll('dialog[open]').forEach(d => d.close()); // karta/okno nie zostaje nad nowym ekranem
        if (!h.startsWith('#/gra/')) Game.stop();
        applyTheme(h === '#/' || !p ? null : p.theme);

        if (h === '#/' || !p) { renderProfiles(); showScreen('profiles'); if (h !== '#/' && h !== '') location.hash = '#/'; return; }
        if (h === '#/home') { renderHome(); showScreen('home'); return; }
        if (h.startsWith('#/gra/')) {
            const id = h.slice(6);
            showScreen('game');
            const back = id.startsWith('razy-') ? (id === 'razy-mix' || id === 'razy-trudne' ? '#/razy' : `#/razy/${id.slice(5)}`) : '#/home';
            Game.start(id, { onExit: () => go(back) });
            return;
        }
        if (h === '#/razy') { Razy.renderHub($('screen-razy')); showScreen('razy'); return; }
        if (h.startsWith('#/razy/')) { Razy.renderLesson($('screen-razy'), Number(h.slice(7))); showScreen('razy'); return; }
        go('#/home');
    }

    $('homeTop').addEventListener('click', e => {
        if (e.target.closest('#themeBtn')) openEditor(Store.getActive().id);
    });

    // --- Chmura i kopia postępów (panel rodzica na ekranie wyboru gracza) ---
    const CLOUD_TEXT = {
        off: '☁️ Zapis w chmurze jest wyłączony (postępy są tylko w tej przeglądarce).',
        unsupported: location.protocol === 'file:'
            ? '☁️ Chmura działa tylko na stronie w internecie, nie z pliku na dysku.'
            : '☁️ Nie udało się wczytać chmury. Sprawdź internet.',
        'signed-out': '☁️ Zaloguj się, żeby postępy zapisywały się w chmurze i na każdym urządzeniu.',
        syncing: '☁️ Zapisuję w chmurze…',
        synced: '✅ Postępy zapisane w chmurze',
        error: '⚠️ Problem z chmurą. Postępy są bezpieczne w tej przeglądarce, spróbuję ponownie.'
    };
    Cloud.onStatus((st, u) => {
        $('cloudStatus').textContent = CLOUD_TEXT[st] + (u && st !== 'signed-out' ? ` · ${u.email || ''}` : '');
        const btn = $('cloudBtn');
        btn.classList.toggle('hidden', !['signed-out', 'synced', 'syncing', 'error'].includes(st));
        btn.textContent = u ? 'Wyloguj' : 'Zaloguj przez Google';
    });
    $('cloudBtn').addEventListener('click', () => Cloud.user() ? Cloud.signOut() : Cloud.signIn());
    $('exportBtn').addEventListener('click', () => {
        const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `matematyka-postepy-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $('importBtn').addEventListener('click', () => $('importFile').click());
    $('importFile').addEventListener('change', async e => {
        const f = e.target.files[0];
        e.target.value = '';
        if (!f) return;
        if (!confirm('Wczytać kopię? Obecne postępy na tym urządzeniu zostaną nią zastąpione.')) return;
        Store.toast(Store.importJSON(await f.text()) ? 'Wczytano kopię postępów ✅' : 'To nie jest plik z kopią postępów 😕');
    });
    // Dane podmienione (kopia albo chmura): odśwież ekran, ale nie przerywaj trwającej gry
    document.addEventListener('store-replaced', () => { if (!(location.hash || '').startsWith('#/gra/')) route(); });

    window.addEventListener('hashchange', route);
    document.addEventListener('DOMContentLoaded', route);
})();
