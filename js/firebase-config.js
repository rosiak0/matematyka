// Konfiguracja Firebase do zapisu postępów w chmurze.
// Wklej tu obiekt z konsoli Firebase: Ustawienia projektu → Twoje aplikacje → Konfiguracja.
// Te dane nie są tajne: dostęp do postępów chronią reguły Firestore (każdy widzi tylko swoje dane).
// Zostaw null, a strona będzie działać bez chmury (zapis tylko w tej przeglądarce).
window.FIREBASE_CONFIG = null;
/* Przykład:
window.FIREBASE_CONFIG = {
    apiKey: "…",
    authDomain: "twoj-projekt.firebaseapp.com",
    projectId: "twoj-projekt",
    storageBucket: "twoj-projekt.appspot.com",
    messagingSenderId: "…",
    appId: "…"
};
*/
