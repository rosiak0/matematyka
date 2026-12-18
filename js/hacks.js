// Baza sztuczek matematycznych (karty naklejek) + okno karty zwierzaka.
// Każda sztuczka: { id, t: temat, title, text, ex: przykład, n?: tabliczka, której dotyczy }
(function () {
    const H = [
        // --- Przyjaciele dziesiątki (1. klasa) ---
        { id: 'd1', t: 'dziesiatka', title: 'Pary, które dają 10', text: 'Zapamiętaj pięć par jak wierszyk. Przydają się prawie w każdym liczeniu.', ex: '1 + 9 · 2 + 8 · 3 + 7 · 4 + 6 · 5 + 5' },
        { id: 'd2', t: 'dziesiatka', title: 'Palce wiedzą', text: 'Pokaż tyle palców, ile masz liczbę. Palce schowane to jej przyjaciel do 10.', ex: '7 palców w górze → 3 schowane → 7 + 3 = 10' },
        { id: 'd3', t: 'dziesiatka', title: 'Ramka w głowie', text: 'Wyobraź sobie ramkę: dwa rzędy po 5 kratek. 8 to pełny rząd i jeszcze 3. Puste zostają 2.', ex: '8 + 2 = 10' },
        { id: 'd4', t: 'dziesiatka', title: 'Przyjaciele setki', text: 'Przyjaciele dziesiątki działają też z zerami na końcu!', ex: '30 + 70 = 100, bo 3 + 7 = 10' },

        // --- Dodawanie do 20 ---
        { id: 'a1', t: 'dodawanie20', title: 'Zacznij od większej', text: 'Zamień liczby miejscami i zacznij od większej. Wtedy doliczasz tylko kilka kroków.', ex: '2 + 9 → 9 + 2 → 10, 11' },
        { id: 'a2', t: 'dodawanie20', title: 'Skok przez dziesiątkę', text: 'Najpierw dopełnij do 10, a potem dodaj resztę.', ex: '8 + 5 = 8 + 2 + 3 = 10 + 3 = 13' },
        { id: 'a3', t: 'dodawanie20', title: 'Podwojenia', text: 'Naucz się podwojeń na pamięć: 6 + 6 = 12, 7 + 7 = 14, 8 + 8 = 16. Prawie podwojenie to podwojenie plus 1.', ex: '7 + 8 = 7 + 7 + 1 = 15' },
        { id: 'a4', t: 'dodawanie20', title: 'Dodawanie 9', text: 'Dodaj 10, a potem zabierz 1. Dodawanie 10 jest bardzo łatwe!', ex: '6 + 9 = 6 + 10 − 1 = 15' },
        { id: 'a5', t: 'dodawanie20', title: 'Kolejność nie ma znaczenia', text: 'Przy dodawaniu możesz zamieniać liczby miejscami, a wynik się nie zmienia.', ex: '3 + 8 = 8 + 3 = 11' },

        // --- Odejmowanie do 20 ---
        { id: 's1', t: 'odejmowanie20', title: 'Zejdź do 10', text: 'Najpierw zabierz tyle, żeby zostało równo 10. Potem zabierz resztę.', ex: '13 − 5 = 13 − 3 − 2 = 10 − 2 = 8' },
        { id: 's2', t: 'odejmowanie20', title: 'Odejmowanie 9', text: 'Zabierz 10 i oddaj 1, bo zabrałeś o jeden za dużo.', ex: '15 − 9 = 15 − 10 + 1 = 6' },
        { id: 's3', t: 'odejmowanie20', title: 'Licz w górę', text: 'Gdy liczby są blisko siebie, policz, ile kroków dzieli mniejszą od większej.', ex: '12 − 9: 10, 11, 12 → 3 kroki → 3' },
        { id: 's4', t: 'odejmowanie20', title: 'Sprawdź dodawaniem', text: 'Odejmowanie i dodawanie to rodzeństwo. Dodaj wynik do tego, co odjąłeś, a powinna wyjść pierwsza liczba.', ex: '14 − 6 = 8, bo 8 + 6 = 14' },

        // --- Tabliczka mnożenia ---
        { id: 'm1', t: 'mnozenie', n: 9, title: 'Dziewiątki na palcach', text: 'Połóż 10 palców na stole. Żeby policzyć 9 · 4, zegnij 4. palec od lewej. Palce po lewej to dziesiątki, po prawej jedności.', ex: '9 · 4 → 3 palce | zgięty | 6 palców → 36' },
        { id: 'm2', t: 'mnozenie', n: 9, title: 'Tajemnica dziewiątek', text: 'W wynikach razy 9 dziesiątki rosną o 1, a jedności maleją o 1. Cyfry zawsze dają razem 9.', ex: '09, 18, 27, 36, 45, 54, 63, 72, 81' },
        { id: 'm3', t: 'mnozenie', title: 'Razy 11', text: 'Liczbę jednocyfrową razy 11 zapisz dwa razy obok siebie.', ex: '11 · 7 = 77, 11 · 4 = 44' },
        { id: 'm4', t: 'mnozenie', n: 5, title: 'Piątka to pół dziesiątki', text: 'Pomnóż przez 10 i weź połowę. Wyniki razy 5 kończą się zawsze na 0 albo 5.', ex: '8 · 5 = 80 : 2 = 40' },
        { id: 'm5', t: 'mnozenie', n: 4, title: 'Razy 4 = dwa podwojenia', text: 'Podwój liczbę, a potem podwój wynik jeszcze raz.', ex: '7 · 4 → 14 → 28' },
        { id: 'm6', t: 'mnozenie', title: 'Zamień kolejność', text: 'Przy mnożeniu też można zamieniać liczby. Jeśli nie pamiętasz 8 · 3, pomyśl o 3 · 8.', ex: '3 · 8 = 8 · 3 = 24' },
        { id: 'm7', t: 'mnozenie', n: 8, title: '5, 6, 7, 8', text: 'Przeczytaj cyfry po kolei: 5, 6, 7, 8. To znaczy 56 = 7 · 8. Najtrudniejsze działanie zapamiętane!', ex: '56 = 7 · 8' },
        { id: 'm8', t: 'mnozenie', n: 6, title: 'Szóstki i liczby parzyste', text: 'Gdy mnożysz 6 przez liczbę parzystą, wynik kończy się tą liczbą, a dziesiątki to jej połowa.', ex: '6 · 4 = 24, 6 · 6 = 36, 6 · 8 = 48' },
        { id: 'm9', t: 'mnozenie', title: 'Zero i jedynka', text: 'Cokolwiek razy 0 to 0. Cokolwiek razy 1 to ta sama liczba.', ex: '345 · 0 = 0, 345 · 1 = 345' },
        { id: 'm10', t: 'mnozenie', n: 10, title: 'Dopisz zera', text: 'Razy 10 dopisujesz jedno zero, razy 100 dwa zera.', ex: '7 · 10 = 70, 7 · 100 = 700' },
        { id: 'm11', t: 'mnozenie', n: 7, title: 'Siódemka z kawałków', text: 'Siódemka to 5 + 2. Policz razy 5 i razy 2, potem dodaj.', ex: '7 · 6 = 5 · 6 + 2 · 6 = 30 + 12 = 42' },
        { id: 'm12', t: 'mnozenie', n: 3, title: 'Trójka = podwój i dodaj', text: 'Razy 3 to podwojenie i jeszcze raz ta liczba.', ex: '3 · 8 = 16 + 8 = 24' },
        { id: 'm13', t: 'mnozenie', n: 2, title: 'Dwójka = podwojenie', text: 'Razy 2 to dodanie liczby do siebie. Wynik jest zawsze parzysty.', ex: '2 · 9 = 9 + 9 = 18' },

        // --- Dodawanie do 100 ---
        { id: 'p1', t: 'dodawanie100', title: 'Najpierw dziesiątki', text: 'Dodaj najpierw dziesiątki drugiej liczby, a potem jedności.', ex: '47 + 25 = 47 + 20 + 5 = 67 + 5 = 72' },
        { id: 'p2', t: 'dodawanie100', title: 'Zaokrąglij i popraw', text: 'Dodaj okrągłą liczbę, a potem popraw o to, co dodałeś za dużo.', ex: '47 + 38 = 47 + 40 − 2 = 85' },
        { id: 'p3', t: 'dodawanie100', title: 'Przelej jak wodę', text: 'Przenieś trochę z jednej liczby do drugiej, żeby powstała pełna dziesiątka. Suma się nie zmienia.', ex: '48 + 27 = 50 + 25 = 75' },
        { id: 'p4', t: 'dodawanie100', title: 'Pary do 100', text: 'Jedności dają razem 10, a dziesiątki 90.', ex: '35 + 65 = 100, 28 + 72 = 100' },
        { id: 'p5', t: 'dodawanie100', title: 'Osobno i razem', text: 'Dodaj osobno dziesiątki i osobno jedności, a na końcu połącz.', ex: '34 + 52: 30 + 50 = 80, 4 + 2 = 6 → 86' },

        // --- Odejmowanie do 100 ---
        { id: 'o1', t: 'odejmowanie100', title: 'Przesuń obie liczby', text: 'Dodaj tę samą liczbę do obu liczb, żeby odejmować okrągłą. Różnica się nie zmienia!', ex: '72 − 38 = 74 − 40 = 34' },
        { id: 'o2', t: 'odejmowanie100', title: 'Odejmij okrągłą i oddaj', text: 'Odejmij pełną dziesiątkę, a potem oddaj to, co zabrałeś za dużo.', ex: '63 − 29 = 63 − 30 + 1 = 34' },
        { id: 'o3', t: 'odejmowanie100', title: 'Licz w górę', text: 'Gdy liczby są blisko, policz od mniejszej do większej.', ex: '82 − 78: 78 → 80 (2), 80 → 82 (2) → 4' },
        { id: 'o4', t: 'odejmowanie100', title: 'Sztuczka „od 100”', text: 'Od 100 odejmujesz tak: dziesiątki dopełnij do 9, jedności do 10 (gdy liczba nie kończy się zerem).', ex: '100 − 37 → 3 do 9 to 6, 7 do 10 to 3 → 63' },
        { id: 'o5', t: 'odejmowanie100', title: 'Sprawdź dodawaniem', text: 'Dodaj wynik i liczbę odejmowaną. Musi wyjść liczba, od której zaczynałeś.', ex: '91 − 46 = 45, bo 45 + 46 = 91' },

        // --- Dzielenie ---
        { id: 'v1', t: 'dzielenie', title: 'Mnożenie od tyłu', text: 'Zamiast dzielić, zapytaj: ile razy ta liczba mieści się w tamtej?', ex: '42 : 6 = ?, bo 6 · 7 = 42 → 7' },
        { id: 'v2', t: 'dzielenie', title: 'Czy dzieli się przez 2?', text: 'Liczba dzieli się przez 2, gdy kończy się na 0, 2, 4, 6 albo 8.', ex: '358 ✔, 357 ✘' },
        { id: 'v3', t: 'dzielenie', title: 'Czy dzieli się przez 5?', text: 'Liczba dzieli się przez 5, gdy kończy się na 0 albo 5.', ex: '85 ✔, 82 ✘' },
        { id: 'v4', t: 'dzielenie', title: 'Czy dzieli się przez 3?', text: 'Dodaj cyfry liczby. Jeśli suma dzieli się przez 3, to cała liczba też!', ex: '57 → 5 + 7 = 12 ✔ (57 = 3 · 19)' },
        { id: 'v5', t: 'dzielenie', title: 'Czy dzieli się przez 9?', text: 'Dodaj cyfry. Jeśli suma dzieli się przez 9, cała liczba też.', ex: '81 → 8 + 1 = 9 ✔, 243 → 2 + 4 + 3 = 9 ✔' },
        { id: 'v6', t: 'dzielenie', title: 'Przez 4 = połowa połowy', text: 'Podziel przez 2, a potem jeszcze raz przez 2.', ex: '48 : 4 → 24 → 12' },
        { id: 'v7', t: 'dzielenie', title: 'Przez 5 bez dzielenia', text: 'Pomnóż przez 2 i skreśl zero na końcu.', ex: '35 : 5 → 70 → 7' },

        // --- Duże liczby ---
        { id: 'b1', t: 'duze', title: 'Zakryj zera', text: 'Zakryj zera palcem, policz małe liczby, a potem dopisz zera z powrotem.', ex: '300 + 400 → 3 + 4 = 7 → 700' },
        { id: 'b2', t: 'duze', title: 'Setki jak jabłka', text: 'Setki dodajesz jak zwykłe rzeczy: 3 setki i 4 setki to 7 setek.', ex: '320 + 400 = 720' },
        { id: 'b3', t: 'duze', title: 'Przyjaciele tysiąca', text: 'Przyjaciele dziesiątki z dwoma zerami dają 1000.', ex: '300 + 700 = 1000, 250 + 750 = 1000' },
        { id: 'b4', t: 'duze', title: 'Złotówki i grosze', text: '1 zł to 100 groszy. Pieniądze to świetny trening setek!', ex: '350 gr = 3 zł 50 gr' },

        // --- Okienka ---
        { id: 'w1', t: 'okienka', title: 'Odwracaj działania', text: 'Dodawanie odwracasz odejmowaniem, a mnożenie dzieleniem.', ex: '□ + 8 = 15 → 15 − 8 = 7' },
        { id: 'w2', t: 'okienka', title: 'Równanie to waga', text: 'Obie strony znaku „=” muszą ważyć tyle samo, jak szalki wagi w równowadze.', ex: '□ · 4 = 28 → 7 · 4 waży tyle co 28' },
        { id: 'w3', t: 'okienka', title: 'Zawsze sprawdź', text: 'Wpisz wynik do okienka i policz jeszcze raz całe działanie.', ex: '□ − 9 = 6 → 15 − 9 = 6 ✔' },

        // --- Kolejność działań ---
        { id: 'k1', t: 'kolejnosc', title: 'Nawias jest VIP-em', text: 'To, co w nawiasie, zawsze liczysz pierwsze, bez kolejki.', ex: '(2 + 3) · 4 = 5 · 4 = 20' },
        { id: 'k2', t: 'kolejnosc', title: 'Podkreśl mnożenia', text: 'Zanim zaczniesz, podkreśl ołówkiem każde · i :. To one idą przed + i −.', ex: '2 + 3 · 4 = 2 + 12 = 14' },
        { id: 'k3', t: 'kolejnosc', title: 'Od lewej do prawej', text: 'Gdy zostały same + i −, licz po kolei od lewej, jak czytasz.', ex: '10 − 3 + 2 = 7 + 2 = 9 (a nie 5!)' },
        { id: 'k4', t: 'kolejnosc', title: 'Przepisuj krok po kroku', text: 'Po każdym działaniu przepisz całe wyrażenie od nowa, krótsze o jeden krok.', ex: '4 + 6 : 2 = 4 + 3 = 7' },

        // --- Zadania tekstowe ---
        { id: 't1', t: 'tekstowe', title: 'Słowa-klucze', text: '„O ile więcej?” → odejmujesz. „Ile razy więcej?” → dzielisz. „3 razy więcej” → mnożysz.', ex: '12 i 4: o 8 więcej, 3 razy więcej' },
        { id: 't2', t: 'tekstowe', title: 'Narysuj to', text: 'Narysuj kreski, kółka albo paski. Rysunek często sam podpowiada działanie.', ex: '●●●● i ●●●●●●●● → 2 razy więcej' },
        { id: 't3', t: 'tekstowe', title: 'Czy to ma sens?', text: 'Na końcu zapytaj: czy wynik pasuje do historii? Kot nie waży 300 kg!', ex: 'Reszta nie może być większa niż banknot' },
        { id: 't4', t: 'tekstowe', title: 'Co wiem? O co pytają?', text: 'Wypisz liczby z zadania i podkreśl pytanie. Dopiero potem wybierz działanie.', ex: 'Wiem: 5 zł, 3 bułki. Pytają: ile razem?' },

        // --- Zegar ---
        { id: 'z1', t: 'zegar', title: 'Kwadrans i pół', text: 'Kwadrans to 15 minut, pół godziny to 30 minut, cała godzina to 60 minut.', ex: '3 kwadranse = 45 minut' },
        { id: 'z2', t: 'zegar', title: 'Wpół do…', text: '„Wpół do piątej” znaczy pół godziny przed piątą.', ex: 'wpół do piątej = 4:30' },
        { id: 'z3', t: 'zegar', title: 'Za kwadrans…', text: '„Za kwadrans piąta” znaczy 15 minut przed piątą.', ex: 'za kwadrans piąta = 4:45' },
        { id: 'z4', t: 'zegar', title: 'Godziny po południu', text: 'Po południu od godziny odejmij 12, żeby wiedzieć, co pokazuje zegar ze wskazówkami.', ex: '15:00 → 15 − 12 = 3 → trzecia' },

        // --- Liczby rzymskie ---
        { id: 'r1', t: 'rzymskie', title: 'Większe znaki', text: 'Rzymianie mieli też L = 50, C = 100, D = 500 i M = 1000.', ex: 'XL = 40, LX = 60, C = 100' },
        { id: 'r2', t: 'rzymskie', title: 'Mniejszy z przodu odejmuje', text: 'Gdy mniejszy znak stoi przed większym, odejmujesz go. Gdy za nim, dodajesz.', ex: 'IV = 4, VI = 6, IX = 9, XI = 11' },
        { id: 'r3', t: 'rzymskie', title: 'Gdzie je spotkasz', text: 'Na starych zegarach, w numerach rozdziałów i przy wiekach.', ex: 'Żyjemy w XXI wieku = 21' },
        { id: 'r4', t: 'rzymskie', title: 'Rzymianie nie znali zera', text: 'W liczbach rzymskich nie ma zera. Wymyślono je dużo później w Indiach.', ex: 'X to 10, ale 0 nie da się zapisać' },

        // --- 1. klasa: porównywanie ---
        { id: 'c1', t: 'porownywanie', title: 'Głodny krokodyl', text: 'Znaki < i > to paszcza krokodyla. Krokodyl chce zjeść jak najwięcej, więc otwiera paszczę w stronę większej liczby.', ex: '8 > 3 · 2 < 9' },
        { id: 'c2', t: 'porownywanie', title: 'Najpierw dziesiątki', text: 'Gdy porównujesz liczby dwucyfrowe, patrz najpierw na dziesiątki. Więcej dziesiątek to większa liczba.', ex: '19 < 21, bo 1 dziesiątka < 2 dziesiątki' },
        { id: 'c3', t: 'porownywanie', title: 'Znak równości', text: 'Znak = mówi: po obu stronach jest dokładnie tyle samo.', ex: '3 + 4 = 7' },

        // --- 1. klasa: liczby ---
        { id: 'l1', t: 'liczby', title: 'Sąsiedzi liczby', text: 'Liczba tuż po jest o 1 większa, a liczba tuż przed jest o 1 mniejsza.', ex: 'Sąsiedzi 15 to 14 i 16' },
        { id: 'l2', t: 'liczby', title: 'Dziesiątki jak jedności', text: '10, 20, 30… liczysz jak 1, 2, 3 i dopisujesz zero.', ex: '30 + 20 → 3 + 2 = 5 → 50' },
        { id: 'l3', t: 'liczby', title: 'Co mówi liczba 14?', text: '14 to 1 dziesiątka i 4 jedności. Pierwsza cyfra mówi o dziesiątkach, druga o jednościach.', ex: '17 = 10 + 7' },
        { id: 'l4', t: 'liczby', title: 'Parzyste i nieparzyste', text: 'Liczbę parzystą da się podzielić na pary bez reszty. Kończy się na 0, 2, 4, 6 albo 8.', ex: '6 = 3 pary ✔ · 7 = 3 pary i 1 ✘' },
        { id: 'l5', t: 'liczby', title: 'Liczenie dwójkami', text: 'Licz co 2: 2, 4, 6, 8, 10… To szybki sposób na liczenie butów i skarpetek!', ex: '5 par butów = 10 butów' },

        // --- 1. klasa: pieniądze ---
        { id: 'pn1', t: 'pieniadze', title: 'Od największej', text: 'Licząc pieniądze, zacznij od największego banknotu albo monety. Potem dodawaj mniejsze.', ex: '10 + 5 + 2 + 1 = 18 zł' },
        { id: 'pn2', t: 'pieniadze', title: 'Dwie piątki', text: 'Dwie monety po 5 zł to tyle samo co banknot 10 zł.', ex: '5 zł + 5 zł = 10 zł' },
        { id: 'pn3', t: 'pieniadze', title: 'Złotówki i grosze', text: '1 złoty to 100 groszy. Grosze to małe monety.', ex: '1 zł = 100 gr' },
        { id: 'pn4', t: 'pieniadze', title: 'Reszta', text: 'Reszta to pieniądze, które wracają do ciebie: od tego, co dajesz, odejmij cenę.', ex: 'Dajesz 10 zł, lizak kosztuje 3 zł → 7 zł reszty' },

        // --- 1. klasa: zegar ---
        { id: 'zg1', t: 'zegar1', title: 'Krótka i długa', text: 'Krótka wskazówka chodzi wolno i pokazuje godziny. Długa biega szybciej i pokazuje minuty.', ex: 'krótka na 3, długa na 12 → 3:00' },
        { id: 'zg2', t: 'zegar1', title: 'Pełna godzina', text: 'Gdy długa wskazówka stoi na 12, jest pełna godzina.', ex: 'długa na 12, krótka na 7 → 7:00' },
        { id: 'zg3', t: 'zegar1', title: 'Wpół do', text: 'Gdy długa wskazówka jest na 6, minęło pół godziny. Mówimy „wpół do” następnej godziny.', ex: '4:30 = wpół do piątej' },
        { id: 'zg4', t: 'zegar1', title: 'Dwa razy na dobę', text: 'Doba ma 24 godziny. Krótka wskazówka obiega tarczę dwa razy: raz w dzień, raz w nocy.', ex: '7:00 rano i 7:00 wieczorem wyglądają tak samo' },

        // --- 1. klasa: figury ---
        { id: 'fg1', t: 'figury', title: 'Trój-kąt', text: 'Nazwa podpowiada: trójkąt ma 3 kąty, czyli 3 rogi, i 3 boki.', ex: 'trój-kąt = 3 kąty' },
        { id: 'fg2', t: 'figury', title: 'Kwadrat to też prostokąt', text: 'Kwadrat ma 4 równe boki. To taki specjalny prostokąt.', ex: '■ kwadrat · ▬ prostokąt' },
        { id: 'fg3', t: 'figury', title: 'Koło nie ma rogów', text: 'Koło jest okrągłe: nie ma ani boków, ani rogów. Dlatego tak dobrze się toczy!', ex: 'koła roweru, talerz, moneta' },
        { id: 'fg4', t: 'figury', title: 'Figury wokół nas', text: 'Rozejrzyj się: drzwi to prostokąt, moneta to koło, a kawałek pizzy przypomina trójkąt.', ex: 'okno – prostokąt, zegar – koło' },

        // --- 1. klasa: zadania z obrazkami ---
        { id: 'te1', t: 'tekstowe1', title: 'Przybyło', text: 'Dostał, kupił, znalazł, przyleciały: czegoś przybyło, więc dodajemy.', ex: 'Miał 3, dostał 2 → 3 + 2 = 5' },
        { id: 'te2', t: 'tekstowe1', title: 'Ubyło', text: 'Zjadł, oddał, zgubił, odleciały: czegoś ubyło, więc odejmujemy.', ex: 'Miała 8, zjadła 3 → 8 − 3 = 5' },
        { id: 'te3', t: 'tekstowe1', title: 'Razem', text: 'Słowo „razem” podpowiada dodawanie.', ex: 'Ola ma 4, Kuba ma 3 → razem 4 + 3 = 7' },
        { id: 'te4', t: 'tekstowe1', title: 'Narysuj kółka', text: 'Narysuj tyle kółek, ile jest w zadaniu. Potem dorysuj albo skreśl.', ex: '●●●●● skreśl 2 → ●●●' },

        // --- Maluch (karty czyta rodzic) ---
        { id: 'ml1', t: 'maluch', title: 'Dotknij i policz', text: 'Licząc, dotykaj palcem każdej rzeczy tylko raz. Wtedy żadnej nie pominiesz.', ex: '🍎 jeden · 🍎 dwa · 🍎 trzy' },
        { id: 'ml2', t: 'maluch', title: 'Ostatnia liczba', text: 'Kiedy skończysz liczyć, ostatnia liczba mówi, ile wszystkiego jest.', ex: '1, 2, 3, 4 → są 4' },
        { id: 'ml3', t: 'maluch', title: 'Rączka to pięć', text: 'Jedna rączka ma 5 palców, a dwie rączki 10. Palce to liczydło, które zawsze masz przy sobie!', ex: '✋ = 5 · ✋✋ = 10' },
        { id: 'ml4', t: 'maluch', title: 'Połącz w pary', text: 'Żeby sprawdzić, czego jest więcej, łącz w pary. Gdzie ktoś zostanie bez pary, tam jest więcej.', ex: '🐶🐶🐶 i 🦴🦴 → jeden piesek bez kości' },
        { id: 'ml5', t: 'maluch', title: 'Duże to nie znaczy więcej', text: 'Trzy słonie zajmują dużo miejsca, ale pięć myszek to więcej!', ex: '🐘🐘🐘 < 🐭🐭🐭🐭🐭' },
        { id: 'ml6', t: 'maluch', title: 'Kostka bez liczenia', text: 'Na kostce kropki zawsze układają się tak samo. Zapamiętaj wzór, a poznasz liczbę jednym spojrzeniem.', ex: '⚄ to zawsze 5' },
        { id: 'ml7', t: 'maluch', title: 'Wzory są wszędzie', text: 'Paski na swetrze, płotek, koraliki: wszędzie coś się powtarza. Poszukaj wzoru w swoim pokoju!', ex: '🔴🔵🔴🔵🔴…' },
        { id: 'ml8', t: 'maluch', title: 'Jeden więcej', text: 'Jeden więcej to po prostu następna liczba przy liczeniu.', ex: 'jeden więcej niż 4 → 5' },
        { id: 'ml9', t: 'maluch', title: 'Liczymy schody', text: 'Wchodząc po schodach, licz każdy stopień. Schodząc możesz liczyć do tyłu!', ex: '1, 2, 3… i z powrotem 3, 2, 1' },
        { id: 'ml10', t: 'maluch', title: 'Zero to nic', text: 'Kiedy nic nie zostało, mówimy: zero.', ex: 'zjadłem wszystkie ciastka → 0 🍪' },

        // --- Łamigłówki ---
        { id: 'lg1', t: 'logika', title: 'Najpierw różnice', text: 'W ciągu liczb zapisz pod spodem, o ile zmienia się każda liczba. Reguła często od razu wyskakuje.', ex: '3, 7, 11, 15 → +4 +4 +4' },
        { id: 'lg2', t: 'logika', title: 'Różnice różnic', text: 'Gdy różnice są różne, sprawdź, czy one same tworzą wzór.', ex: '1, 2, 4, 7, 11 → +1 +2 +3 +4' },
        { id: 'lg3', t: 'logika', title: 'Szybko rośnie? Mnożenie!', text: 'Jeśli liczby w ciągu bardzo szybko rosną, sprawdź, czy każda nie jest 2 albo 3 razy większa.', ex: '3, 6, 12, 24 → ×2' },
        { id: 'lg4', t: 'logika', title: 'Jedna rzecz naraz', text: 'Gdy w wzorze zmienia się kolor i kształt, śledź najpierw tylko kolor, a potem tylko kształt.', ex: '🔴🟨🔵🟥 → kolory co 3, kształty co 2' },
        { id: 'lg5', t: 'logika', title: 'Sudoku: rząd i kolumna', text: 'Zawsze sprawdź dwa kierunki: rząd i kolumnę. Często jeden wystarczy, a drugi potwierdza odpowiedź.', ex: '🐶🐱? → brakuje 🐰' },
        { id: 'lg6', t: 'logika', title: 'Waga to równanie', text: 'Waga w równowadze to znak „=”. Możesz po obu stronach coś zamienić na to samo.', ex: '🍎 = 🍌🍌 → 🍎🍎 = 🍌🍌🍌🍌' },
        { id: 'lg7', t: 'logika', title: 'Dodaj linijki', text: 'Mając 🍎 + 🍌 i 🍎 − 🍌, dodaj je: banany się skrócą, zostaną dwa jabłka.', ex: '(🍎+🍌) + (🍎−🍌) = 🍎 + 🍎' },
        { id: 'lg8', t: 'logika', title: 'Piramida od góry', text: 'Brakuje cegły na dole? Odejmij: góra minus sąsiadka.', ex: '15 nad 6 i ? → 15 − 6 = 9' },
        { id: 'lg9', t: 'logika', title: 'Sprawdź na końcu', text: 'Kiedy znajdziesz regułę, sprawdź ją na całym ciągu, nie tylko na dwóch liczbach.', ex: '2, 4, 8: +2? Nie, 4 → 8 to +4. To ×2!' },

        { id: 'lg10', t: 'logika', title: 'Parzyste i nieparzyste', text: 'Parzysta + parzysta = parzysta. Nieparzysta + nieparzysta = parzysta. Tylko parzysta + nieparzysta daje nieparzystą.', ex: '7 + 5 = 12 · 7 + 4 = 11' },
        { id: 'lg11', t: 'logika', title: 'Suma jest największa', text: 'Szukając sumy dwóch liczb, zacznij od największych, bo suma jest większa od każdego składnika.', ex: '3, 9, 12, 5 → 12 = 3 + 9' },

        // --- Ogólne ---
        { id: 'g1', t: 'ogolne', title: 'Najpierw zgadnij', text: 'Zanim policzysz dokładnie, oszacuj wynik w przybliżeniu. Łatwo wtedy wyłapać błąd.', ex: '48 + 31 to około 50 + 30 = 80' },
        { id: 'g2', t: 'ogolne', title: 'Parzyste i nieparzyste', text: 'Parzysta + parzysta = parzysta. Nieparzysta + nieparzysta = też parzysta!', ex: '3 + 5 = 8, 7 + 9 = 16' },
        { id: 'g3', t: 'ogolne', title: 'Policz dwoma sposobami', text: 'Gdy wynik wyjdzie tak samo dwoma różnymi sposobami, prawie na pewno jest dobry.', ex: '6 · 7: 6 · 5 + 6 · 2 = 42 i 7 · 7 − 7 = 42' },
        { id: 'g4', t: 'ogolne', title: 'Razy 25 to ćwiartka setki', text: 'Cztery ćwiartki to całość: 4 · 25 = 100. Przydaje się przy złotówkach.', ex: '25 · 8 = 2 · 100 = 200' }
    ];

    const BY_ID = Object.fromEntries(H.map(h => [h.id, h]));

    // Gra → tematy sztuczek
    function topicFor(actId) {
        if (!actId) return { topics: ['ogolne'] };
        const m = /^razy-(\d+)$/.exec(actId);
        if (m) return { topics: ['mnozenie'], n: Number(m[1]) };
        if (actId.startsWith('razy')) return { topics: ['mnozenie'] };
        const map = {
            'k1-przyjaciele': ['dziesiatka'], 'k1-dod10': ['dodawanie20', 'dziesiatka'], 'k1-dodprzez10': ['dodawanie20'],
            'k1-odprzez10': ['odejmowanie20'], 'k1-mix': ['dziesiatka', 'dodawanie20', 'odejmowanie20'],
            'k3-dod100': ['dodawanie100'], 'k3-od100': ['odejmowanie100'], 'k3-dziel': ['dzielenie'], 'k3-setki': ['duze'],
            'k3-okienka': ['okienka'], 'k3-pierwsze': ['kolejnosc'], 'k3-kolejnosc': ['kolejnosc'], 'k3-tekstowe': ['tekstowe'],
            'k3-zegar': ['zegar'], 'k3-rzymskie': ['rzymskie'],
            'k1-okienka': ['okienka', 'dodawanie20'], 'k1-porownaj': ['porownywanie'], 'k1-sasiedzi': ['liczby'],
            'k1-dziesiatki': ['liczby', 'dziesiatka'], 'k1-obrazki': ['tekstowe1'], 'k1-pieniadze': ['pieniadze'],
            'k1-zegar': ['zegar1'], 'k1-figury': ['figury'],
            'm-ile': ['maluch'], 'm-pociag': ['maluch'], 'm-kostka': ['maluch'], 'm-jeden': ['maluch'],
            'm-wiecej': ['maluch'], 'm-wzory': ['maluch'], 'm-niepasuje': ['maluch'], 'm-cien': ['maluch'], 'm-sudoku': ['maluch']
        };
        if (/^l[13]-/.test(actId)) return { topics: ['logika'] };
        return { topics: map[actId] || ['ogolne'] };
    }

    // Wybiera sztuczkę, której dziecko jeszcze nie dostało: najpierw z tematu gry, potem ogólną
    function pick(actId, seenIds) {
        const seen = new Set(seenIds);
        const { topics, n } = topicFor(actId);
        const rnd = arr => arr[Math.floor(Math.random() * arr.length)];
        const fresh = H.filter(h => topics.includes(h.t) && !seen.has(h.id));
        const exact = n ? fresh.filter(h => h.n === n) : [];
        if (exact.length) return rnd(exact).id;
        if (fresh.length) return rnd(fresh).id;
        const general = H.filter(h => h.t === 'ogolne' && !seen.has(h.id));
        if (general.length) return rnd(general).id;
        const anyFresh = H.filter(h => !seen.has(h.id));
        return rnd(anyFresh.length ? anyFresh : H).id;
    }

    // --- Karta zwierzaka ---
    function openCard(record) {
        const dlg = document.getElementById('cardDialog');
        if (!dlg || !record) return;
        const animal = Store.ANIMALS[record.n] || Store.ANIMALS[0];
        const hack = BY_ID[record.hack] || H[0];
        const act = record.act && window.Game && Game.get(record.act);
        const where = act ? `${act.emoji} ${act.title}` : 'zbieranie gwiazdek';
        const day = record.day ? new Date(record.day + 'T12:00:00').toLocaleDateString('pl-PL', { day: 'numeric', month: 'long' }) : '';
        dlg.innerHTML = `
            <div class="pet-card" style="--pet:${animal.c}">
                <div class="pet-head">
                    <div class="pet-emoji">${animal.e}</div>
                    <div class="pet-name">${animal.name}</div>
                    <div class="pet-where">Zdobyta w grze: ${where}${day ? ` · ${day}` : ''}</div>
                </div>
                ${animal.fact ? `<p class="pet-fact">🔎 ${animal.fact}</p>` : ''}
                <div class="pet-hack">
                    <div class="pet-hack-label">🧠 ${animal.name.split(' ')[0]} zdradza sztuczkę</div>
                    <div class="pet-hack-title">${hack.title}</div>
                    <p>${hack.text}</p>
                    <div class="pet-ex">${hack.ex}</div>
                </div>
                <button class="big-btn" id="cardClose">Super, dzięki! 👍</button>
            </div>`;
        dlg.querySelector('#cardClose').addEventListener('click', () => dlg.close());
        dlg.showModal();
    }

    window.Hacks = { all: H, get: id => BY_ID[id], pick, topicFor, openCard };
})();
