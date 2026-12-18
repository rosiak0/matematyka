# Matematyka w domu

Ćwiczenia z matematyki dla dzieci w wieku 4, 7 i 9 lat: podpowiedzi krok po kroku, sztuczki, naklejki ze zwierzakami i łamigłówki.
Zwykły HTML, CSS i JavaScript, bez instalowania czegokolwiek: wystarczy otworzyć `index.html`.

## Zapis postępów w chmurze (Firebase)

Postępy zawsze zapisują się w przeglądarce. Po włączeniu Firebase rodzic loguje się kontem Google
(ekran „Kto dziś ćwiczy?” → „Dla rodzica”), a postępy wszystkich dzieci synchronizują się między urządzeniami.

Jednorazowa konfiguracja:

1. Wejdź na https://console.firebase.google.com i utwórz projekt (Google Analytics nie jest potrzebne).
2. **Authentication** → Zacznij → Metoda logowania → **Google** → włącz.
3. **Authentication** → Ustawienia → **Autoryzowane domeny** → dodaj `<twój-login>.github.io`.
4. **Firestore Database** → Utwórz bazę (lokalizacja np. `eur3`, tryb produkcyjny).
   W zakładce **Reguły** wklej zawartość pliku `firestore.rules`, wpisz w niej adres e-mail konta Google rodzica
   (zamiast `ADRES_RODZICA@gmail.com`) i opublikuj. Adresu nie wpisuj do pliku w repozytorium, bo jest publiczne.
5. Ustawienia projektu (⚙️) → Twoje aplikacje → ikona `</>` (aplikacja internetowa) → zarejestruj.
   Skopiuj obiekt `firebaseConfig` do pliku `js/firebase-config.js` (zamiast `null`).

Dane konfiguracyjne Firebase nie są tajne. Postępy chronią reguły z `firestore.rules`: do chmury ma dostęp tylko konto rodzica.
Inne osoby mogą korzystać ze strony, ale ich postępy zapisują się tylko w ich przeglądarce.

## Przeniesienie postępów

Na ekranie „Kto dziś ćwiczy?” → „Dla rodzica”: **Zapisz kopię** tworzy plik `.json`, a **Wczytaj kopię** wczytuje go na innym urządzeniu albo pod innym adresem strony.
