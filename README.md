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

## Průvodce (krok za krokem)
- Třetí volba nahoře „Průvodce“ (nebo tlačítko „Projít krok za krokem“ v Dnes) – hlavně pro mobil.
- Nejdřív plán na dnes: úkoly se dají šipkami seřadit, pořadí se pamatuje. Klepnutím na úkol se začne rovnou jím.
- Pak jeden úkol přes celou obrazovku (teplota s velkými − / +, checklist s velkými body) → „Hotovo, další →“.
- „Přeskočit – udělám později“ pošle úkol na konec; na závěr shrnutí, co je hotové a co zbývá.
- Úkoly běží přes celou obrazovku (bez horní lišty, na Androidu i v režimu celé obrazovky prohlížeče); ✕ vlevo nahoře vrací na plán.
- „‹ Předchozí“ vrací i na už splněné kroky – je vidět, co a kdy se zapsalo, dá se to opravit („Uložit opravu“, v záznamech pak „Opraveno HH:MM“) nebo pokračovat „Dál →“.

## Skupiny a směny (dlouhý – krátký týden)
- Majitel → Zaměstnanci → „Skupiny a směny“: skupiny (party), jejich členové a rozpis na 14 dní.
- Rozpis skupiny: dlouhý – krátký týden (dny dlouhého týdne + který má skupina tento týden), pevné dny, nebo bez rozpisu (brigádníci).
- Úkol „kdokoli ze směny“ vidí jen ti, kdo mají ten den směnu. Úkol pro skupinu vidí jen její členové a objeví se jen ve dny, kdy skupina pracuje.
- Kdo dnes nemá směnu, vidí upozornění a datum další směny.
- Demo data se kvůli tomu jednou obnovila (poznámky k demu zůstaly).

## Testovací notifikace
- Zvonek 🔔 nahoře vedle názvu: ukázková oznámení (začátek směny, chybějící úkoly, teplota mimo limit, nový dokument, denní souhrn) poskládaná z dat dema.
- Bez serveru – aplikace je pošle sama sobě přes service worker; volitelně se zpožděním 10 s, aby šlo zamknout telefon.
- Klepnutí na notifikaci otevře příslušnou obrazovku (Průvodce, Přehled, Školení).
- iPhone: jen v aplikaci přidané na plochu (iOS 16.4+).

## PDF záznamů pro kontrolu
- „📄 PDF – uložit / sdílet“ v Záznamech pro kontrolu vytvoří PDF přímo v aplikaci (jsPDF + písmo DejaVu Sans kvůli diakritice, ve složce `vendor/`, licence tamtéž).
- Na mobilu otevře nabídku sdílení (Tisk, Uložit do Souborů, Mail, WhatsApp…), na počítači PDF stáhne.
- „🖨 Tisk“ použije tisk prohlížeče; v aplikaci na ploše iPhonu, kde tisk nefunguje, místo toho otevře PDF.
