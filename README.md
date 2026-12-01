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

## Mrazák – zavakuované suroviny s QR štítky
- Nová záložka **Mrazák** (zaměstnanec i majitel): obsah lednic a mrazáků seskupený podle suroviny, ochucení a sous vide – počet vaků, kg / ks, nejstarší datum vakuování. Po rozkliknutí jednotlivé vaky.
- **📷 Načíst QR** – kamera v aplikaci (Android i iPhone, knihovna jsQR ve `vendor/`). Známý štítek otevře vak: Do mrazáku / Vyndat – rozmrazit / Spotřebováno / Vyhodit (s důvodem); pak se rovnou dá načíst další. Neznámý štítek založí novou várku. Číslo pod QR jde zadat ručně.
- **+ Nová várka** – surovina a ochucení z číselníku s našeptávačem, datum vakuování (i zpětně), sous vide (teplota a čas nepovinné), kam se ukládá, kg nebo ks, nepovinně dodavatel a šarže. Pak se jen načítají štítky jednotlivých vaků a u každého se potvrdí váha / počet.
- **Upozornění**: z lednice přesunout do mrazáku (po N dnech od vakuování, nastavuje se u suroviny), rozmrazené spotřebovat, v mrazáku déle než limit (výchozí 3 měsíce, mění majitel). Zobrazí se v Mrazáku, v Přehledu majitele a v Dnes u správců mrazáku; v testovacích notifikacích 🔔 přibyla „1. v měsíci“ a „Přesunout do mrazáku“.
- **Upozornění na mrazák přes limit**: první přijde hned v den, kdy vak limit překročí, pak každý 1. den v měsíci – dokud vak nevyndáte, nebo nedáte **🔕 Vím o tom** (v Mrazáku u skupiny vaků, v detailu vaku, nebo tlačítkem přímo v notifikaci na Androidu a počítači). Ztlumené vaky zůstanou v Mrazáku vidět a jde je zapnout znovu.
- **🏷 Štítky s QR (PDF)** – arch A4 3 × 8 (70 × 37 mm), unikátní čísla M-0001…, nikdy se neopakují (knihovna qrcode-generator ve `vendor/`).
- **📋 Inventura (PDF)** – volby před vytvořením: které lednice/mrazáky, s cenami a hodnotou v Kč, rozpis vaků s políčkem na odškrtnutí.
- **📚 Číselníky** – suroviny (lhůty, jednotka, cena) a ochucení.
- **Oprávnění** u zaměstnance (Upravit): zadávat a vyndávat vaky, upravovat číselníky, vidět ceny a dělat inventuru. Obsah mrazáku vidí všichni.
- V demu bez štítků pomůžou odkazy „Demo: další volný štítek / vak z mrazáku“ v okně skenování. Dřív uložená data dema se o Mrazák doplní automaticky.
- Návrh funkce: `Návrhy funkcí/mrazak-zasoby.md`, nápad se štítky: `Nápady řešení problémů/stitky-qr-mrazak.md`.

## Evidence zaměstnanců a struktura firmy
- **Přijmout nového** (Zaměstnanci): majitel nebo vedoucí vyplní jméno, úvazek (HPP, DPP, DPČ, brigáda), pozici a nástup a pošle osobní odkaz. Zaměstnanec si v mobilu projde 6 kroků: účet (e-mail, mobil), osobní údaje pro mzdy, zdravotní průkaz (fotka a platnost nepovinné), dotazník (exekuce, insolvence, důchod, student, jiné zaměstnání, prohlášení poplatníka), přečtení a potvrzení BOZP a HACCP, souhlas se zveřejněním jména a telefonu kolegům. Pak registrace **čeká na schválení** – do té doby nevidí úkoly ani směny.
- **Občanský průkaz se nefotí ani neopisuje** (zákony a uchovávání kopií dokladů).
- **Podepsané papíry**: potvrzení v aplikaci nenahrazuje podpis. U každého dokumentu (BOZP, HACCP, prohlášení poplatníka, smlouva) je políčko „Podepsaný papír dodán“ – zaměstnanec ho vidí, odškrtnout ho může jen účetní.
- **Evidence** (Zaměstnanci → Evidence): čekající na schválení, pozvaní, aktivní, ukončení (archiv – přístup zrušen, data zůstávají). Hlídá se platnost zdravotního průkazu (30 dní předem) a povolení k pobytu cizinců (60 dní předem) – v Přehledu majitele, u vedoucího a v testovacích notifikacích.
- **Struktura firmy** (Zaměstnanci → Struktura firmy): jedna pro celou firmu – majitelé, pobočky, vedoucí pozice a pozice. Lidi jde přetahovat myší (na mobilu klepnout), pozice přejmenovat, přesunout a přidávat. Vedoucí řídí jen lidi pod sebou (záložka **Můj tým**: schvalování, kontakty, doklady). **Zástup** za vedoucího na dovolenou s datem od–do, pak sám skončí.
- **Účetní** (nová role v přepínači nahoře): podklady pro mzdy – údaje, dotazník, dokumenty s odškrtáváním papírů, karta zaměstnance v PDF, **export do Excelu** (CSV). Záložka Hodiny a výplaty se naplní s rozpisem směn.
- **Smlouvy ze šablony** (PDF): šablony nahrává jen majitel (Evidence → Šablony smluv), údaje zaměstnance se doplní samy. V demu stručné vzory DPP a HPP.
- **Kontakty**: u každého tlačítko **📇 Uložit do kontaktů** (vCard). Zaměstnanec v záložce **Profil a kontakty** vidí kolegy, kteří dali souhlas, svoje dokumenty a může souhlas změnit.
- Demo je veřejné – zkoušej jen s vymyšlenými údaji. Návrh: `Návrhy funkcí/zamestnanci-smeny.md`.

## Opravy podle UX revize rolí (1. 12.)
- Rozbor z pohledu zaměstnance, vedoucího pobočky a majitele a návrh monetizace jsou ve složce `Návrhy UX/` (začni `0-souhrn.md`).
- „+ Ze šablon“ v Úkolech zase otevírá šablony úkolů (dřív omylem šablonu smlouvy). Smazán starý duplicitní kód pozvánky a nástupu.
- Dnes: rozepsané teploty a poznámky se po uložení jiného řádku neztratí.
- Hotový záznam má **Opravit** (oprava se uloží s tím, kdo a kdy opravil). Smazat jde jen vlastní záznam do 10 minut od zápisu, nebo jako majitel.
- U mrazáků se kladné číslo bere jako záporné (číselná klávesnice na iPhonu nemá mínus): 20 → −20 °C.
- Neúplný checklist má i v Dnes tlačítko „Uložit neúplné (2/5)“, ne „Hotovo“.
- Registrace: rodné číslo a číslo účtu jdou napsat bez lomítka, aplikace ho doplní sama.
- Notifikace u vedoucího: personální upozornění otevřou **Můj tým** a provozní **Dnes**, vedoucí se už nepřepne na Majitele.
- Závada nahlášená z Průvodce má správného autora (dřív „Majitel“).
- Proškolení v Záznamech a v PDF pro kontrolu zahrnuje jen lidi, kteří v daném období pracovali. Školení u majitele počítá jen aktivní. Úkol jde přidělit jen aktivnímu člověku.
- Zaměstnance s údaji nebo záznamy nejde smazat, jen **Ukončit spolupráci** (údaje se musí uchovat). Smazat jde jen člověka zadaného omylem.
- Okno s rozepsaným formulářem se po klepnutí vedle nebo Escape nejdřív zeptá, jestli zavřít bez uložení.
- Když se data nepodaří uložit (plná paměť prohlížeče), objeví se nahoře červené „Neuloženo!“ místo tichého „Uloženo ✓“.
- Pole mají písmo 16 px (iPhone při klepnutí nepřibližuje stránku), tlačítka a pole mají kontrastnější okraje, na mobilu jsou tlačítka vysoká aspoň 44 px. Delší hlášení zůstanou déle vidět.

## Spolehlivost záznamů – fáze B (1. 12.)
- **Vědomé potvrzení teploty**: předvolí se poslední teplota zařízení v limitu (šedě). Tlačítko říká „Potvrdit 3,0 °C“, po úpravě „Uložit 3,5 °C“ – v Dnes i v Průvodci.
- **Přeměření za 30 minut**: nápravné opatření „Přeměřím za 30 minut“ nechá u odchylky tlačítko **⏱ Přeměřit** (a kartu nahoře v Dnes i v plánu Průvodce). Výsledek se připíše k záznamu („Přeměřeno 15:37: 4,1 °C – v limitu“). Když je teplota pořád mimo limit, rovnou se otevře nahlášení závady s vyplněným zařízením.
- **Závady**: v Dnes jsou nahoře všechny otevřené závady (i starší, se stářím „už 3 dny“). Vedoucí je může uzavřít, místo `prompt()` je formulář s datem a časem; ukládá se kdo a kdy uzavřel – vidět v záznamech i v PDF.
- **Mrazák – Vrátit**: po každém pohybu vaku (do mrazáku, vyndat, spotřebováno, vyhozeno) je 8 s lišta „↩ Vrátit“.
- **Nesplněné úkoly**: v Záznamech pro kontrolu jde k nesplněnému úkolu doplnit **vysvětlení** (se jménem a datem, i v PDF). **📅 Provozovna zavřená** (dovolená, sanitární den, svátek…) – ty dny se nepočítají jako nesplněné, v Dnes je to vidět a v PDF je seznam zavřených dnů.
- **Chyby přímo u pole**: registrace, nápravné opatření, závada, checklist, teplota – červený rámeček a text pod polem, odroluje se k němu a zmizí po opravě.
- Oprava: první spuštění bez uložených dat padalo (nasazeno hned zvlášť).
