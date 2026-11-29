# HACCP deník – demo

Klikací proof of concept aplikace pro evidenci HACCP v gastru (kontrola teplot, úkoly, závady, školení, záznamy pro kontrolu).

- Vše je v jednom souboru `index.html`, data se ukládají jen do localStorage prohlížeče.
- Přepínač **Zaměstnanec / Majitel** nahoře zatím nahrazuje přihlášení.
- Připomínky k demu se píšou přes tlačítko „Poznámka k demu“ vpravo dole.

## Změny podle zpětné vazby (Kuba, 29. 11.)
- Teploty: předvolená hodnota s tlačítky − / + (krok 0,5 °C), dá se přepsat ručně.
- Teplota mimo limit → okno s volbami řešení (zavolaný servis, přeskladání…) a vlastním textem; servis založí otevřenou závadu.
- Pracovní plochy jako zařízení; přejmenování kliknutím na název.
- Kontrola dat spotřeby odebrána.
- Úkoly: opakování týdně i měsíčně (např. 2. pondělí v měsíci), checklist s body k odškrtnutí.
- Školení: nahrání vlastního PDF (HACCP, BOZP), pozvánka odkazem pro nového zaměstnance.
- Zaměstnanci: karty s aktivitou a detail – co má hotové a co ne.
