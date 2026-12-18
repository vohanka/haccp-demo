# HACCP deník – demo

Klikací proof of concept aplikace pro evidenci HACCP v gastru (kontrola teplot, úkoly, závady, školení, záznamy pro kontrolu).

- Vše je v jednom souboru `index.html`, data se ukládají jen do localStorage prohlížeče.
- Přepínač **Zaměstnanec / Majitel / Účetní** nahoře zatím nahrazuje přihlášení (na mobilu tlačítko 👤 vpravo nahoře – role, člověk, den, notifikace, poznámka k demu).
- Připomínky k demu: **📝 Připomínky** vpravo dole (na mobilu v menu 👤) zapne připomínkový režim – viz níže.

## Připomínkový režim
- Při prvním zapnutí se zeptá na jméno. Pak **🎯 Připomínkovat**: prvek pod myší se zvýrazní, klik (na mobilu klepnutí) aplikaci neovládá, jen otevře okénko na připomínku k tomu prvku. „⬆ Větší prvek“ vybere nadřazený celek, klik jinam změní prvek a text zůstane. Ctrl+Enter uloží, Esc zavře.
- **👆 Procházet** (nebo Alt+klik) ovládá aplikaci normálně – třeba otevřít okno a připomínkovat jeho obsah.
- U prvků s připomínkou jsou očíslované **špendlíky** (barva podle stavu), klik otevře připomínku v seznamu.
- **📋 Seznam**: filtry podle stavu (**Nová · Řeší se · K ověření · Hotovo · Zamítnuto**), jen tahle obrazovka; stav mění kdokoli (ukládá se kdo a kdy), úprava, smazání, **👁 Ukázat** přepne na obrazovku a prvek zvýrazní.
- Bez serveru – připomínky jsou v prohlížeči. **⬇ Stáhnout JSON** (na mobilu sdílení) se pošle dál, **📂 Načíst JSON** soubor načte a sloučí (podle id, novější vyhrává). U každé připomínky je obrazovka (role, záložka, pobočka, den, okno), popis a CSS cesta prvku, jeho poloha a velikost okna.
- Staré lokální „Poznámky k demu“ se jednou převedly na připomínky (jen s obrazovkou, bez prvku). Režim zůstává zapnutý i po obnovení stránky.

## Změny podle zpětné vazby (Kuba, 29. 11.)
- Teploty: předvolená hodnota s tlačítky − / + (krok 0,5 °C), dá se přepsat ručně.
- Teplota mimo limit → okno s volbami řešení (zavolaný servis, přeskladání…) a vlastním textem; servis založí otevřenou závadu.
- Pracovní plochy jako zařízení; přejmenování kliknutím na název.
- Kontrola dat spotřeby odebrána.
- Úkoly: opakování týdně i měsíčně (např. 2. pondělí v měsíci), checklist s body k odškrtnutí.
- Školení: nahrání vlastního PDF (HACCP, BOZP), pozvánka odkazem pro nového zaměstnance.
- Zaměstnanci: karty s aktivitou a detail – co má hotové a co ne.

## Průvodce (krok za krokem)
- *(Od fáze C je Průvodce součástí záložky Dnes – viz níže.)*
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

## Přestavba navigace – fáze C (1. 12.)
- **Dnes a Průvodce v jednom**: Průvodce zmizel z přepínače rolí. Záložka **Dnes** má režim **Plán** (výchozí – velké „▶ Začít“, seznam úkolů, klepnutím na úkol začneš jím) a **Vše najednou** (dřívější seznam se všemi řádky). Řazení šipkami je schované pod „Upravit pořadí“. V každém kroku je tlačítko **🔧 Závada** s předvyplněným zařízením.
- **Části dne**: ranní úkoly do 10:00, během dne do 18:00, večerní od 14:00 do 22:00. Ráno Průvodce projde jen to, co je na řadě teď, a pak řekne „Večerní tě čekají od 14:00“ (jde je udělat i dřív). Zapsat večerní úkol před 14:00 se aplikace zeptá. Nesplněné po termínu jsou označené „po termínu“.
- **Hlavička**: na mobilu jeden řádek – místo přepínače rolí, výběru člověka a dne je tlačítko **👤 jméno** s menu ukázky (role, člověk, den, notifikace, poznámka k demu).
- **Spodní lišta na mobilu** s ikonami a odznaky (kolik čeká: úkoly teď, nepotvrzená školení, mrazák, schvalování, co hoří).
- **Majitel: 6 záložek místo 7** – Přehled · **HACCP** (Úkoly, Zařízení, Dokumenty a školení) · Mrazák · **Lidé** · **Kontrola** · **Nastavení** (firma a provozovna, šablony smluv, číselníky, účetní, upozornění a report, ukázková data).
- **Přehled „Co je potřeba vyřešit“** pro majitele i vedoucího: jeden seřazený seznam (otevřené závady, odchylky a přeměření, úkoly po termínu, včera nesplněné, schvalování, mrazák, doklady, školení), každý řádek s jedním tlačítkem. Když nic nehoří, velké „✅ Všechno v pořádku“. Pod tím průběh dne po částech, sbalený týden (klepnutím na den ho otevřeš) a tabulka úkolů s problémy nahoře.
- **Vedoucí** (kdo má vedoucí pozici ve Struktuře firmy) má navíc záložku **Přehled** (svůj tým) a z ní **Záznamy pro kontrolu** s PDF – kontrola často přijde, když majitel není na místě.

## Hodnota a prodej – fáze D (1. 12.)
- **Uvítání při prvním otevření**: „👀 Prohlédnout ukázkový podnik“ nebo „🏪 Nastavit moji provozovnu“ (taky v Nastavení → Ukázková data). Ukázku vrátí „Obnovit ukázková data“.
- **Průvodce nastavením v 5 krocích**: provozovna (název, typ, firma, IČO, adresa) → zařízení (počty, pojmenují se samy) → úkoly ze šablon předvybrané podle zařízení → vzorové dokumenty HACCP a BOZP → první zaměstnanec přes odkaz. V Přehledu pak karta **Nastavení provozovny 3/5**, dokud není hotovo. Dny před založením provozovny se nepočítají jako nesplněné.
- **Připravenost na kontrolu v %** (Přehled majitele, Kontrola, PDF, denní report): plnění záznamů za 30 dní (nesplněné s vysvětlením se počítají), otevřené závady, potvrzená školení, platné zdravotní průkazy, HACCP dokument, chladicí zařízení zařazená do kontroly teplot. U každé položky tlačítko k nápravě.
- **Balíček pro kontrolu**: rychlé volby období (7 dní, tento měsíc, minulý měsíc, 3 měsíce). PDF a tisk mají provozovatele, IČO, adresu provozovny a připravenost, navíc sekce **Zařízení a teplotní limity**, **Zdravotní průkazy** a řádek „Za správnost / Podpis“.
- **Mrazák v korunách** (kdo vidí ceny): zásoby, vyhozeno za 30 dní, co čeká na řešení – v Mrazáku i v Přehledu.
- **Posledních 30 dní v číslech** (Přehled majitele): záznamy, plnění, odchylky, vyřešené závady, nástupy přes odkaz, vyhozeno v Kč.
- **Denní report s verdiktem v předmětu** („✅ vše v pořádku“ / „⚠ 3 věci k vyřešení“), příjemci majitel a vedoucí, seznam toho, co je potřeba vyřešit. V Nastavení volba **klidový režim** (jen když je co řešit).
- **Nová lednice / mrazák / vitrína** se rovnou zařadí do kontroly teplot (zaškrtnuté ve formuláři; když úkol teplot neexistuje, založí se).
- **Prázdné stavy radí**: bez zařízení „+ Přidat zařízení“, bez dokumentů „+ Nahrát“ nebo „Použít vzorové“. Firma a provozovna se upravují formulářem v Nastavení.

## Více poboček – fáze E (1. 12.)
- **Data patří pobočce**: zařízení, úkoly, skupiny (směny), zavřené dny, závady a záznamy mají pobočku; vaky v mrazáku patří pobočce podle zařízení. Co pobočku nemá (starší data), patří první pobočce – nic se nemigruje.
- **Majitel** má nad obsahem přepínač **🏪 Všechny pobočky / Bistro U Lípy / Kavárna Na Rohu**. U „všech“ je v Přehledu řádek za každou pobočku (úkoly, po termínu, odchylky, závady, připravenost) a „Co je potřeba vyřešit“ ze všech poboček s názvem pobočky – tlačítko rovnou přepne na danou pobočku. HACCP (úkoly a zařízení), Mrazák a Záznamy pro kontrolu se vedou pro každou pobočku zvlášť, u „všech“ se nejdřív vybírá pobočka. Dokumenty a školení a Lidé jsou společné pro firmu.
- **Zaměstnanec a vedoucí** vidí jen svou pobočku – podle pozice ve Struktuře firmy (Petr → Bistro, Marek a Eva → Kavárna). Vedoucí Kavárny má Přehled a Záznamy pro kontrolu jen za Kavárnu.
- Nové zařízení, úkol, skupina, závada nebo zavřený den se založí v aktuální pobočce. PDF, tisk, štítky a inventura mají název a adresu pobočky.
- **Nastavení → Pobočky**: přejmenování, adresa provozovny a **+ Přidat pobočku** (založí se i pozice Provozní).
- Ukázková data mají druhou pobočku **Kavárna Na Rohu**: vitrína, lednice, mrazák, kávovar, úkoly, dva lidé (provozní Marek, baristka Eva), historie 14 dní a otevřená závada. Starší uložená data dema se o ni doplní samy.

## Zpětná vazba z meetingů – fáze F (2. 12.)
**Lidé**
- Místo stromu pozic **seznam lidí**: pozice, úvazek (HPP, DPP…) a parta se mění rozbalovacím okýnkem přímo vedle jména. U pozice je i **＋ Nová pozice…** (předvolené pozice + vlastní).
- **Semafor** u jména: zelená = vše v pořádku, červená = co chybí (napsané slovy: údaje pro mzdy, podepsané papíry, nepotvrzené školení, telefon, doklady). Podrobnosti, kontakty, smlouva a tisk po klepnutí na jméno.
- Lidé jsou **bez výběru pobočky** (jsou společní pro firmu) – seznam i Aktivita jsou rozdělené nadpisy podle poboček.
- Podzáložky **Lidé · Aktivita · Struktura firmy** (Evidence je teď součástí seznamu Lidé). Žádné karty nahoře – čekající na schválení (Zkontrolovat), pozvaní (Kopírovat odkaz) i končící doklady jsou rovnou v tabulce.
- **Zdravotní průkazy** se ve výchozím stavu nehlídají (z registrace, upozornění, připravenosti i PDF zmizely). Zapnout jde v Nastavení → Zdravotní průkazy. *Zrušení povinnosti je třeba ověřit.*

**Směny** (nová záložka pro majitele, vedoucí i zaměstnance)
- Party mají **šablonu**: 🔁 dlouhý–krátký týden, 📌 pevné dny (rozpis se vyplní sám), ✍️ **zápis do směn** (vypsané směny, lidé se zapisují a označí dny, kdy nemůžou – brigádníci, bary). Šablony jsou popsané v Směny → Nastavení, u party i čas směny.
- **Rozpis vidí všichni stejně** – po dnech (v buňce jména, volná místa) nebo po lidech (tabulka jako v Excelu se zkratkami a legendou). Měsíce šipkami.
- Partu si zaměstnanec vybere sám při registraci nebo v Profilu, majitel ji změní kdykoli (i v seznamu Lidé).
- **Rušení zápisu jen do 2 dnů od zapsání** (lhůta v Nastavení, nejpozději den před směnou). Potom jen přes vedoucího – ukáže se telefon na vedoucího, který má ten den službu.
- Zaměstnanec rozpis jen vidí (a sám se zapisuje / označí „nemůžu“). Vedoucí upravuje až po **✎ Upravit rozpis** a jen lidi ze svého týmu, majitel vždy.
- Vedoucí a majitel v rozpisu: klepnutím na jméno **odebrat ze směny** s důvodem (nemoc, OČR, pozdní zrušení…), **＋** přidat člověka, **🔥 volná směna s příplatkem** 0–100 % – kdo dřív klepne „Beru“, ten jde.
- **Historie** každého zápisu a změny, přehled pozdních zrušení za 30 dní.
- **Hodiny** za měsíc (majitel i účetní): směny, hodiny, víkendy, příplatky, nemoc / OČR / zrušení, odhad odměny pro DPP / DPČ / brigády. Sazba stejná, nebo jiná o víkendu (např. 140 / 170 Kč). Export do Excelu.
- **Vlastní šablony směn** (Směny → Nastavení): klepnutím na šablonu ji upravíš podle sebe a uložíš pod vlastním názvem. Party, které ji používají, se při její změně změní s ní.
- **Jiný čas v některé dny** (Upravit u party): třeba v neděli 10–19 místo 10–22. Klepnutím na den u party je vidět, kdo je ten den v práci.
- **Na volnou směnu se zapíše každý zaměstnanec** (nejen brigádník): po dnech „＋ Zapsat se“, po lidech ＋ ve vlastním řádku. Když už ten den směnu má, aplikace ho upozorní. Na obsazenou směnu se zapsat nejde.
- Ukázka: Skupiny A/B na dlouhý–krátký týden, brigádník Tomáš a Kavárna se zapisují, Lucie nemocná a záskok Olega za +10 %, otevřená 🔥 směna v sobotu.

**Mrazák**
- Žádná upozornění nahoře. Lednice a mrazáky **pod sebou, sbalené** – obsah po rozkliknutí. Hledání a filtry (přes limit, rozmrazuje se, z lednice do mrazáku) rozbalí, co odpovídá.
- Admin (majitel nebo kdo smí upravovat číselníky) si vybere, co **sleduje** (mrazáky i lednice / jen mrazáky / jen lednice) a **pořadí přetáhne** za ⠿. Majitel přidá lednici / mrazák rovnou tady.
- **Klepnutí na název** otevře celý obsah jedné lednice / mrazáku v okně – stejné okno pro majitele i zaměstnance (i z HACCP → Zařízení), liší se jen právy. V okně hledání, **Rozbalit vše / Sbalit vše**, **📄 Export do PDF (tabulka)** a z vaku se jde „‹ Zpět“. Šipka vpravo rozbalí obsah přímo v seznamu.
- **✎ Přejmenovat** smí vedoucí a majitel (třeba na číslo ze štítku „Mrazák 1“), zaměstnanec ne. Ukládá se, kdo a kdy přejmenoval.
- „🔕 Vím o tom“ je v rozbalené surovině. Přesun z lednice do mrazáku už není v odznaku ani v Přehledu.

**Úkoly a kontrola**
- Úkoly jsou **HACCP** (teploty, sanitace, výrobník ledu… – jdou do záznamů a PDF pro kontrolu) a **provozní** (velký úklid, kávovar, lékárnička – jen pro tým). Zaměstnanec je má v Dnes v jednom seznamu.
- Záznamy pro kontrolu ukazují výchozí **HACCP**; jde přepnout na teploty, odchylky, provozní nebo všechno. Připravenost počítá jen HACCP.
- Plán dne: pořadí úkolů se mění **přetažením** za ⠿ (myš i prst), šipky zůstaly pod „Šipky“.
- U všech názvů, které jde přejmenovat (zařízení, firma, pobočka), je vidět ✎.
- Horní přepínač rolí je označený **Ukázka** – v ostré verzi ho nahradí přihlášení.
- Otevřené: má u mrazáku „+“ znamenat víc mrazit? Zatím zůstává jako u lednice (+ = vyšší číslo).
