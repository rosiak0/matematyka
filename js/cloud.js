// Zapis postępów w chmurze (Firebase: logowanie Google + Firestore).
// Główny zapis zostaje w localStorage (działa bez internetu); chmura go synchronizuje między urządzeniami.
// Jeden dokument na rodzinę: users/{uid} = { data: JSON całego stanu, updatedAt, device }.
(function () {
    const META = 'matematyka.sync';           // { uid, cloudAt }: kiedy ostatnio zgadzaliśmy się z chmurą
    const DEVICE = (() => {
        let d = localStorage.getItem('matematyka.device');
        if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem('matematyka.device', d); }
        return d;
    })();

    const listeners = [];
    let status = 'off';                        // off | unsupported | signed-out | syncing | synced | error | denied
    let user = null, docRef = null, unsub = null, pushTimer = null, applying = false;

    const readMeta = () => { try { return JSON.parse(localStorage.getItem(META)) || {}; } catch (e) { return {}; } };
    const writeMeta = m => localStorage.setItem(META, JSON.stringify(m));
    const setStatus = s => { status = s; listeners.forEach(fn => fn(status, user)); };

    const available = () => !!(window.FIREBASE_CONFIG && window.firebase && location.protocol.startsWith('http'));

    // Łączy dwa stany: gracze z obu stron; ten sam gracz → wersja z większą liczbą gwiazdek.
    function merge(a, b) {
        if (Store.isPristine(a)) return b;
        if (Store.isPristine(b)) return a;
        const byId = new Map();
        [...a.profiles, ...b.profiles].forEach(p => {
            const cur = byId.get(p.id);
            if (!cur || (p.stars || 0) > (cur.stars || 0) ||
                ((p.stars || 0) === (cur.stars || 0) && (p.lastDay || '') > (cur.lastDay || ''))) byId.set(p.id, p);
        });
        const order = [...a.profiles, ...b.profiles].map(p => p.id).filter((id, i, arr) => arr.indexOf(id) === i);
        return { ...b, ...a, profiles: order.map(id => byId.get(id)), updatedAt: Date.now() };
    }

    function apply(cloudState, cloudAt) {
        applying = true;
        Store.replaceState(cloudState, { notify: false });
        applying = false;
        writeMeta({ uid: user.uid, cloudAt });
    }

    // Zapis w transakcji: jeśli w międzyczasie zapisało inne urządzenie, najpierw łączymy oba stany.
    async function push() {
        if (!docRef) return;
        setStatus('syncing');
        try {
            await firebase.firestore().runTransaction(async t => {
                const cur = await t.get(docRef);
                const meta = readMeta();
                let st = Store.snapshot();
                if (cur.exists) {
                    const d = cur.data();
                    if (d.device !== DEVICE && (d.updatedAt || 0) > (meta.cloudAt || 0)) {
                        try {
                            const other = JSON.parse(d.data);
                            if (Store.validState(other)) { st = merge(st, other); apply(st, st.updatedAt); }
                        } catch (e) { /* uszkodzony dokument: nadpisujemy */ }
                    }
                }
                delete st.activeId;
                writeMeta({ uid: user.uid, cloudAt: st.updatedAt });
                t.set(docRef, { data: JSON.stringify(st), updatedAt: st.updatedAt || Date.now(), device: DEVICE });
            });
            setStatus('synced');
        } catch (e) { console.warn('Chmura: zapis nie udał się', e); setStatus(e && e.code === 'permission-denied' ? 'denied' : 'error'); }
    }
    const schedulePush = () => { clearTimeout(pushTimer); pushTimer = setTimeout(push, 1500); };

    // Dane z chmury (przy logowaniu i gdy inne urządzenie coś zapisze)
    function onCloud(snap) {
        if (snap.metadata.hasPendingWrites) return;          // to nasz własny zapis w drodze
        const meta = readMeta();
        const local = Store.snapshot();
        if (!snap.exists) { push(); return; }
        const d = snap.data();
        if (d.device === DEVICE && meta.uid === user.uid) {    // nasz własny zapis wrócił z chmury
            if ((local.updatedAt || 0) > (d.updatedAt || 0)) schedulePush(); else setStatus('synced');
            return;
        }
        let cloud;
        try { cloud = JSON.parse(d.data); } catch (e) { push(); return; }
        if (!Store.validState(cloud)) { push(); return; }
        const sameAccount = meta.uid === user.uid;
        const localDirty = !sameAccount || (local.updatedAt || 0) > (meta.cloudAt || 0);
        if (!localDirty || Store.isPristine(local)) { apply(cloud, d.updatedAt); setStatus('synced'); return; }
        // obie strony się zmieniły: łączymy i odsyłamy
        apply(merge(local, cloud), d.updatedAt);
        push();
    }

    function start(u) {
        user = u;
        if (unsub) { unsub(); unsub = null; }
        if (!u) { docRef = null; setStatus('signed-out'); return; }
        setStatus('syncing');
        docRef = firebase.firestore().collection('users').doc(u.uid);
        unsub = docRef.onSnapshot(onCloud, e => {
            console.warn('Chmura: odczyt nie udał się', e);
            // konto spoza rodziny: baza jest zamknięta, nie próbujemy dalej zapisywać
            if (e && e.code === 'permission-denied') { docRef = null; setStatus('denied'); } else setStatus('error');
        });
    }

    function init() {
        if (!window.FIREBASE_CONFIG) { setStatus('off'); return; }
        if (!available()) { setStatus('unsupported'); return; }
        firebase.initializeApp(window.FIREBASE_CONFIG);
        firebase.auth().onAuthStateChanged(start);
        Store.onChange(() => { if (!applying && docRef) schedulePush(); });
        window.addEventListener('online', () => { if (docRef) push(); });
    }

    window.Cloud = {
        status: () => status,
        user: () => user,
        onStatus(fn) { listeners.push(fn); fn(status, user); },
        async signIn() {
            if (!available()) return;
            const provider = new firebase.auth.GoogleAuthProvider();
            try { await firebase.auth().signInWithPopup(provider); }
            catch (e) {
                if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') firebase.auth().signInWithRedirect(provider);
                else if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') { console.warn(e); Store.toast('Nie udało się zalogować 😕'); }
            }
        },
        signOut() { if (available()) firebase.auth().signOut(); },
        _merge: merge
    };

    document.addEventListener('DOMContentLoaded', init);
})();
