# HACCP deník – pohled řadového zaměstnance (UX audit)

**Persona:** kuchař, pomocná síla, brigádník nebo cizinec s horší češtinou. Telefon leží na lince, ruce jsou mokré nebo mastné, je spěch a signál je slabý. Aplikaci otevírá hlavně na začátku a na konci směny.
**Zdroj:** jen čtení kódu (`C:\sources\Gastro\index.html`, `README.md`). Prohlížeč jsem nepoužil. Odkazy `index.html:řádek` odpovídají stavu z commitu `3ae4eca`. Co by se mělo potvrdit na skutečném telefonu, je označené **(ověřit)**.

## Shrnutí – 5 nejdůležitějších věcí

1. **Rozepsané teploty se při uložení jiného řádku tiše vrátí na předvolbu.** Hrozí zápis špatných hodnot do HACCP záznamu (návrh 1).
2. **Na iPhonu nejde napsat mínus u mrazáků ani lomítko u čísla účtu a rodného čísla.** Klávesnice ty znaky nemá, zápis i registrace se tím zaseknou (návrhy 2 a 3).
3. **Dnes a Průvodce jsou dvě obrazovky na stejnou práci** a Průvodce se tváří jako role. Z Průvodce se navíc nedá nahlásit závada ani se dostat do Mrazáku nebo Školení. Patří to sloučit do jedné obrazovky Dnes (návrh 4).
4. **Průvodce ráno nabízí i večerní měření** a nic nebrání zapsat „večerní“ teplotu v 8 hodin ráno (návrh 5).
5. **Na mobilu zabírá hlavička asi třetinu obrazovky, dotykové plochy jsou malé a písmo pod 16 px.** iPhone pak při každém klepnutí do pole přiblíží stránku (návrhy 6 a 9).

---

## Návrhy seřazené podle priority

### 1. Rozepsané teploty se ztratí při uložení jiného řádku
- **Problém:** Tlačítka −/+ mění jen hodnotu v okně prohlížeče (`A['temp-step']`, `index.html:1536–1540`). Každé „Uložit“ volá `render()`, který přepíše celý `#main` (`index.html:885`, volá se z `save-temp` na `index.html:1546–1547`). Typický postup: kuchař na kartě „Kontrola teplot“ nastaví 4 lednice a pak ukládá jednu po druhé. Po prvním uložení se ostatní řádky vrátí na předvolbu (`presetOf`, `index.html:943`). Druhé klepnutí na „Uložit“ pak zapíše 3,0 °C místo skutečné hodnoty a nikdo si toho nevšimne. Stejně se ztratí i rozepsaná poznámka u checklistu.
- **Návrh:** Držet rozepsané hodnoty v `ui.drafts[key]` (zapisovat při `input` a `temp-step`) a `rowHtml` z nich vykreslovat. Na kartu s teplotami přidat jedno tlačítko **„Uložit všechny (4)“**: hodnoty v limitu se uloží najednou, ty mimo limit se postupně zeptají na nápravné opatření.
- **Dopad:** vysoký (správnost HACCP záznamu, méně klepnutí). **Náročnost:** S

### 2. Na iPhonu chybí mínus u mrazáků
- **Problém:** Pole teploty má `inputmode="decimal"` (`index.html:946` a `1051`). Číselná klávesnice iOS v tomto režimu znaménko mínus nemá. Při klepnutí do pole se navíc celý text označí (`focusin → select()`, `index.html:1751`), takže když kuchař hodnotu přepíše, mínus zmizí. Z „21“ se stane +21 °C, vyskočí okno „Teplota je mimo limit“ a zaměstnanec neví proč.
- **Návrh:** U zařízení se záporným limitem (`dev.max < 0`) brát kladné číslo jako záporné (21 → −21) a v poli pevně zobrazit „−“. Případně přidat přepínač ± vedle pole. Okno mimo limit by mělo nabídnout „Myslel(a) jsi −21 °C?“.
- **Dopad:** vysoký. **Náročnost:** S

### 3. Registrace: lomítko v čísle účtu a rodném čísle nejde napsat
- **Problém:** `fPersonal` má u rodného čísla i čísla účtu `inputmode="numeric"` (`index.html:2529` a `2534`). Klávesnice iOS v tomto režimu ukáže jen číslice. Kontrola účtu přitom lomítko vyžaduje (`/\d{2,}\/\d{4}$/`, `index.html:2552`). Na iPhonu se tak krok 2 registrace nedá dokončit. Na Androidu záleží na klávesnici. **(ověřit)**
- **Návrh:** Číslo účtu rozdělit na dvě pole: číslo (číselná klávesnice) a kód banky (výběr ze seznamu bank, případně 4 číslice). U rodného čísla přijmout 10 číslic bez lomítka a lomítko doplnit automaticky. Z rodného čísla rovnou předvyplnit datum narození (viz návrh 19).
- **Dopad:** vysoký (blokuje nástup). **Náročnost:** S

### 4. Sloučit „Dnes“ a „Průvodce“ do jedné obrazovky; Průvodce vyřadit z přepínače rolí
- **Problém:**
  - Průvodce je v `#roleSwitch` jako čtvrtá „role“ (`index.html:479`), ale role to není. Prodejce i zaměstnanec to matou.
  - V režimu Průvodce se skrývají záložky (`body.walk .tabs{display:none}`, `index.html:274`, a `TABS.walk` má jen jednu položku, `index.html:853`). Ze plánu se tak nedostaneš do Mrazáku, Školení ani Profilu, dokud nepřepneš roli.
  - **„Nahlásit závadu“** v Průvodci chybí v plánu (`wzPlan`) i v jednotlivém kroku (`wzStep`). Je až na úplném konci (`wzDone`, `index.html:1090`).
  - Upozornění na Mrazák (`stockNudge`) se ukazuje jen v Dnes (`index.html:903`), v plánu Průvodce ne.
  - Obě obrazovky počítají „Hotovo X z Y“ jinak, protože Dnes zahrnuje i „zobrazit i úkoly kolegů“ (`index.html:894`).
- **Návrh:** Jedna záložka **Dnes** ve stylu `wzPlan`:
  - nahoře velké tlačítko **▶ Začít / Pokračovat**,
  - pod ním kompaktní seznam úkolů rozdělený podle části dne (viz návrh 5); klepnutím na úkol se otevře krok přes celou obrazovku (`wzStep`),
  - „Zobrazit vše najednou“ jako přepínač pohledu, který ukáže dnešní tabulkový seznam pro toho, kdo chce zapsat čtyři lednice na jedné obrazovce,
  - „⚠ Závada“ dostupná na plánu i v každém kroku (v kroku s předvyplněným zařízením).

  Řazení šipkami ▲▼ dát do „Upravit pořadí“: výchozí pořadí stačí a šipky u každého řádku zabírají místo a přidávají rozhodování. Notifikace (`openTarget('walk')`, `index.html:2940`) pak povedou na Dnes.
- **Dopad:** vysoký (jasná architektura, první dojem při prodeji). **Náročnost:** L

### 5. Ranní a večerní úkoly se míchají; „večerní“ měření jde zapsat ráno
- **Problém:** `occurrences` vytvoří ráno i večer najednou (`index.html:811`). `walkList` je jen seřadí podle `SLOT_RANK` (`index.html:974` a `984`). Po ranních teplotách proto Průvodce hned nabídne „Lednice – kuchyň · Večer“ a kuchař musí 6× dát „Přeskočit“ nebo Průvodce zavřít. Ukazatel „Hotovo 6 z 16“ v 9 hodin demotivuje. Nic také nebrání zapsat večerní měření v 8:00 (`makeRecord` uloží `time: nowTime()`, `index.html:803`). Kontrola z hygieny pak vidí „Večer 08:02“.
- **Návrh:** Plán rozdělit na sekce **Teď (ráno)** / **Během dne** / **Večer**. Podle aktuálního času (třeba 14:00 jako hranice, později podle směny) Průvodce projde jen aktuální sekci a pak ukáže „Ranní hotovo ✓ – večerní měření tě čekají od 14:00“. Při ručním otevření večerního slotu před hranicí se zeptat jednou větou: „Je teď opravdu večerní měření?“.
- **Dopad:** vysoký. **Náročnost:** M

### 6. Hlavička na mobilu zabírá asi třetinu obrazovky; přejít na spodní navigaci
- **Problém:** Sticky `.topbar` (`index.html:25`) obsahuje značku s odznakem DEMO a zvonkem, přepínač 4 rolí, „Jsem [výběr]“, navigaci po dnech přes celou šířku (`@media … .datenav{width:100%}`, `index.html:448`) a záložky. Odhadem je to kolem 200 px trvale nahoře, na iPhonu SE skoro třetina výšky. Přepínač rolí se na šířce 360–375 px nejspíš nevejde: čtyři tlačítka s `padding:6px 11px` mají kolem 355 px. **(ověřit)** Záložky „Profil a kontakty“ a „Můj tým“ se přitom na mobilu posouvají do strany (`overflow-x:auto`, `index.html:44`), takže poslední záložka může být schovaná za okrajem.
- **Návrh:** U zaměstnance dát hlavičku do jednoho řádku (název provozovny, zvonek, avatar „já“) a horní lištu nedělat sticky. Záložky přesunout do **spodní lišty** s ikonou a krátkým popiskem: *Dnes · Mrazák · Školení · Tým · Já*. Šipky po dnech (simulovaný den) a přepínač rolí jsou nástroje dema; patří do jednoho menu „Demo“, například pod tlačítko 💬, a ne trvale na obrazovku.
- **Dopad:** vysoký (víc místa pro práci, palcem se dosáhne na navigaci). **Náročnost:** M

### 7. „zrušit“ maže záznam bez stopy, i cizí; v Dnes chybí „Opravit“
- **Problém:** U hotového řádku je odkaz „zrušit“ (`index.html:937`). Je malý (`.link` 13 px a 4 px padding, tedy kolem 25 px) a stojí hned vedle výsledku. `A.undo` (`index.html:1570`) po `confirm()` záznam **úplně smaže**, bez ohledu na to, kdo ho zapsal (`r.by`). Průvodce přitom umí opravu s auditní stopou („Uložit opravu“ → `replaceRec`, `editedBy` a `editedTime`, `index.html:992–995`). Pro kontrolu je smazání bez stopy horší než oprava.
- **Návrh:** Odkaz „zrušit“ nahradit tlačítkem **„Opravit“**, které otevře stejný krok jako Průvodce v režimu opravy a uloží „Opraveno HH:MM (jméno)“. Úplné smazání nechat jen majiteli nebo autorovi do několika minut od zápisu. Mezi akcí a hotovým řádkem nechat aspoň 44 px dotykové plochy.
- **Dopad:** vysoký (spolehlivost záznamů, méně omylů mokrým prstem). **Náročnost:** M

### 8. Předvyplněná teplota svádí k uložení bez měření
- **Problém:** Pole se plní předvolbou zařízení (`presetOf`, `index.html:569`, `943` a `1050`) a tlačítko hned říká „Uložit“. Ve spěchu se dá celá karta odklikat bez pohledu na teploměr. V záznamu pak nejde odlišit naměřenou hodnotu od předvolby. Zpětná vazba (README, „předvolená hodnota s − / +“) předvolbu chtěla, takže ji nerušit.
- **Návrh:** Předvolit **poslední naměřenou hodnotu daného zařízení**, protože je realističtější a ušetří klepnutí na −/+. Dokud se hodnoty nikdo nedotkne, zobrazit ji šedě a tlačítko pojmenovat „Potvrdit 3,0 °C“. Po úpravě se změní na „Uložit 3,5 °C“. Hodnota je pak potvrzená vědomě, s číslem přímo v tlačítku.
- **Dopad:** vysoký (věrohodnost deníku). **Náročnost:** S

### 9. Dotykové plochy a velikost písma; iPhone přibližuje stránku při klepnutí do pole
- **Problém:**
  - Základní písmo je 15 px (`body`, `index.html:20`) a všechna pole ho dědí (`index.html:151`). iOS Safari při klepnutí do pole s písmem menším než 16 px stránku přiblíží: poznámka (`.note-in`), hledání v Mrazáku, všechna pole registrace a okno závady.
  - Výšky prvků: `.btn` asi 38 px (`index.html:53`), `.btn.sm` asi 30 px (`index.html:57`, používá se na „Otevřít Mrazák“, „🔕 Vím o tom“, „📞 Zavolat“), `.icon` 32 px (`index.html:40`), `.bell-btn` asi 28 px, zaškrtávátko v checklistu 20 px (`index.html:98`).
  - Popisky `.small`, `.meta` a `.hint` mají 12–13 px, na lince se při pohledu z délky paže čtou špatně.
- **Návrh:** Nastavit `font-size:16px` pro `input, select, textarea` (zrušíte přiblížení) a základ 16 px. Pro zaměstnanecké obrazovky minimální výška tlačítka 48 px a `.btn.sm` jen pro sekundární akce mimo linku. Stepper v Dnes zvětšit na výšku 48 px (dnes zhruba 40 px). `.stp` řádky checklistu dát na 44 px a víc s větším zaškrtávátkem (24 px jako `.steplist.big`). Všem interaktivním prvkům přidat `touch-action:manipulation`, dnes ho mají jen stepper a šipky (`index.html:89` a `247`).
- **Dopad:** vysoký. **Náročnost:** S

### 10. Chyby jen v toastu na 2,4 s, který může zakrýt klávesnice
- **Problém:** Všechna ověření hlásí jen `toast()` (`index.html:849`, CSS `bottom:80px`, `index.html:225`). Příklady: „Nejsou odškrtnuté všechny body – do poznámky napiš proč“ (`index.html:1566`, zároveň se otevře klávesnice, která spodní toast schová), chyby registrace „Zadej platný e-mail“ a „Vyber zdravotní pojišťovnu“ (`index.html:2546–2557`) a „Vyber surovinu“ v Mrazáku. Pole s chybou se nijak nezvýrazní (kromě `focus` u několika z nich). Pro člověka, který česky čte pomalu, je 2,4 s málo.
- **Návrh:** Chybu ukázat **přímo pod polem** (červený rámeček a text) a odrolovat k němu. Toast nechat jen pro potvrzení úspěchu. U chyb v registraci zvýraznit všechna chybná pole najednou, ne jen první. Toasty s chybou držet aspoň 5 s, nahoře, mimo klávesnici.
- **Dopad:** vysoký. **Náročnost:** M

### 11. Mrazák: „Spotřebováno“ a „Vyndat“ nejdou vrátit
- **Problém:** V detailu vaku (`bagHtml`, `index.html:1899–1909`) jsou pod sebou s mezerou 8 px primární „Vyndat – rozmrazit v lednici“ a hned pod ním „✓ Spotřebováno (rovnou z mrazáku)“. `stkDo` (`index.html:1917–1934`) provede změnu bez potvrzení a možnost vrátit ji nemá nikdo, ani majitel (ten má jen „Smazat vak“). Po naskenování se skener otevře znovu, takže chybu člověk nemusí ani postřehnout.
- **Návrh:** Po každém pohybu ukázat 6 s lištu **„✓ M-0012 spotřebováno · Vrátit“**. Vrácení obnoví předchozí stav a do historie zapíše „vráceno“. Nejčastější akci podle stavu dát nahoru jako velkou (z lednice „Do mrazáku“, z mrazáku „Vyndat“, rozmrazené „Spotřebováno“). Ostatní akce dát níž a oddělit je čarou. Stejnou lištu „Vrátit“ použít i pro uložení teploty nebo checklistu.
- **Dopad:** vysoký. **Náročnost:** M

### 12. Nahlášení závady: z Průvodce jen na konci, jen volný text, a formulář se zavře klepnutím vedle
- **Problém:** `issue-new` (`index.html:1571–1575`) obsahuje výběr ze všech zařízení, povinný textový popis a nepovinné „Jak jste to vyřešili“. Cizinec s mokrýma rukama popis psát nebude. Ze kroku Průvodce, kde je zařízení jasné, nahlásit nejde (návrh 4).
- **Návrh:** Rychlé volby podle typu zařízení, stejně jako `corrOpts`: *Nechladí / Teče voda / Nejde zapnout / Divný zvuk / Rozbité těsnění*. Text je pak nepovinný. Když se okno otevře z kroku nebo řádku, zařízení předvyplnit. Tlačítko „Nahlásit“ udělat velké.
- **Dopad:** střední až vysoký. **Náročnost:** S

### 13. Okna s rozepsaným formulářem se zavřou klepnutím vedle nebo Escapem
- **Problém:** `close-overlay` (`index.html:1535`) zavře každé okno po klepnutí mimo dialog. Výjimku má jen rozdělaná várka (`closeModal`, `index.html:1509`). Okno „Teplota je mimo limit“ se tak dá zavřít omylem: záznam se neuloží, řádek zůstane neuložený a zaměstnanec si myslí, že je hotovo. Stejně zmizí rozepsaná závada nebo nápravné opatření.
- **Návrh:** Okna s formulářem (nápravné opatření, závada, nová várka) zavírat jen tlačítkem ✕ nebo „Zrušit“. Když už je něco vyplněné, zeptat se „Zahodit?“. Okna, která jen něco ukazují (detail vaku, notifikace), mohou dál zavírat klepnutím vedle.
- **Dopad:** střední. **Náročnost:** S

### 14. Nápravné opatření „Přeměřeno po 30 minutách – v pořádku“ se zapíše dopředu
- **Problém:** `corrOpts` (`index.html:511–512`) nabízí „Přeměřeno po 30 minutách – v pořádku“ už v momentě prvního měření. Zaměstnanec tak potvrzuje něco, co ještě neudělal, a nová hodnota se nikam nezapíše. Ukázková data ji musí psát do textu: „Za 30 min 4,1 °C.“ (`index.html:666`).
- **Návrh:** Volbu přejmenovat na **„Přeměřím za 30 minut“**. Řádek pak zůstane v Dnes ve stavu „čeká na přeměření“ s časem a druhým stepperem. Po zápisu se k záznamu doplní „Přeměřeno HH:MM: 4,1 °C“. Text „Co jste udělali?“ sjednotit s tykáním (viz drobnosti).
- **Dopad:** střední (věrohodnost pro kontrolu). **Náročnost:** M

### 15. Dnes je dlouhá stránka; všechno je rozbalené
- **Problém:** `viewToday` (`index.html:907–917`) vykreslí každou kartu se všemi řádky. Každý checklist má všechny body, pole „Poznámka“ a tlačítko. Úklid WC = 2 místnosti × 2 časy × 5 bodů = 20 zaškrtávátek a 4 pole poznámky. Hotové karty zůstávají mezi nehotovými v plné výšce.
- **Návrh:** Hotové karty sbalit do jednoho řádku „✓ Kontrola teplot 8/8“ a přesunout je dolů. Nehotové řádky checklistu ukazovat sbalené (název, počet bodů, tlačítko) a body rozbalit klepnutím. Pole „Poznámka“ ukázat až po klepnutí na „+ poznámka“, nebo automaticky, když chybí bod. Po sloučení s Průvodcem (návrh 4) tohle odpadne samo.
- **Dopad:** střední. **Náročnost:** M

### 16. Neúplný checklist se v Dnes ukládá tlačítkem „Hotovo“
- **Problém:** V Dnes má tlačítko text „Hotovo (2/5)“ i při neúplném checklistu (`index.html:954` a `1726`). Průvodce správně píše „Uložit neúplné (2/5)“ (`wzCheckLbl`, `index.html:1077–1080`). Stejný úkon má tedy dva různé popisky a ten v Dnes je zavádějící.
- **Návrh:** Všude používat `wzCheckLbl`, tedy „Hotovo ✓“ jen při splnění všech bodů a jinak „Uložit neúplné (2/5)“ v oranžové barvě.
- **Dopad:** střední. **Náročnost:** S

### 17. Na záložkách není vidět, že něco čeká
- **Problém:** Záložky se vykreslují jen jako text (`renderTabs`, `index.html:868–871`). Že čeká nepotvrzené školení, uvidí zaměstnanec až po otevření záložky Školení (`viewTrainingStaff`, `index.html:1102`). Správce mrazáku vidí upozornění jen v Dnes. Majitel přitom odznak `.nbadge` už používá (`index.html:377` a `2413`).
- **Návrh:** Na záložky přidat odznaky: Školení = počet nepotvrzených dokumentů, Mrazák = počet vaků přes lhůtu (jen pro `can('stock')`), Dnes = zbývající úkoly aktuální části dne. Nepotvrzené školení ukázat také jako kartu v Dnes.
- **Dopad:** střední. **Náročnost:** S

### 18. Školení: malé okno s posuvníkem, 14 px a tři kroky na potvrzení
- **Problém:** Text se čte ve vnořeném posuvném okně `.doc-scroll` s `max-height:45vh` a písmem 14 px (`index.html:210`), uvnitř dialogu, který se posouvá taky. Potvrzení má tři kroky: dočíst až dolů, zaškrtnout políčko a klepnout na „Potvrdit“ (`index.html:1592–1597`, `1737`). Zaškrtávátko je navíc zbytečné, jen povoluje tlačítko. PDF se otevírá přes `a.target=_blank` s blob URL (`index.html:1604`). V aplikaci přidané na plochu iPhonu nemusí jít otevřít nebo se z něj nedá vrátit. **(ověřit)**
- **Návrh:** Dokument otevírat přes celou obrazovku (jako `wz-full`) s písmem 17 px a jedním posuvníkem. Na konci textu dát jedno velké tlačítko **„Přečetl(a) jsem a budu se tím řídit“**, aktivní po dočtení. Zaškrtávátko vypustit. U PDF ve standalone režimu použít stejné doručení jako u záznamů (`deliverPdf` a sdílení).
- **Dopad:** střední. **Náročnost:** S

### 19. Registrace: Zpět zahodí rozepsaný krok a rozepsané údaje se nikde neukládají
- **Problém:** `ob-back` (`index.html:2784`) jen sníží `step` a formulář nepřečte, takže vyplněná pole aktuálního kroku zmizí. Data se ukládají jen při „Pokračovat“ (`ob-next`, `index.html:2779–2783`). Krok „Osobní údaje“ má 8 polí včetně čísla účtu, pro které si člověk často odskočí do bankovní aplikace. Když mezitím iOS stránku znovu načte, je vyplněný krok pryč.
- **Návrh:** Při každé změně pole ukládat koncept do `r` bez kontroly, tedy zavolat `read*(…, strict=false)`, a stejně tak při „Zpět“. Přísná kontrola zůstane jen u „Pokračovat“.
- **Dopad:** střední. **Náročnost:** S

### 20. Registrace: tykání a vykání se míchá, otázky jsou úřednické, datum narození se vybírá ručně
- **Problém:**
  - Celá registrace tyká („Vytvoř si účet“, „Máš zdravotní průkaz…“), ale dotazník `HR_Q` vyká: „Máte exekuci…“, „Jste v insolvenci…“, „Pobíráte důchod?“, „Chcete u nás podepsat prohlášení poplatníka…“ (`index.html:2301–2306`).
  - „Soustavná příprava na povolání“ a „prohlášení poplatníka“ jsou pro brigádníka nebo cizince nesrozumitelné.
  - Datum narození se vybírá v `type=date` (`index.html:2529`). Na Androidu se v kalendáři složitě přechází o 30 let zpět.
- **Návrh:** Dotazník převést na tykání a ke každé otázce dát jednovětné vysvětlení. Například: „Prohlášení poplatníka = sleva na dani, podepisuje se jen u jednoho zaměstnavatele. Nevíš? Dej Ne, účetní se zeptá.“ U českého občanství datum narození **odvodit z rodného čísla** a pole jen ukázat k potvrzení. Jinak použít tři krátká pole DD / MM / RRRR.
- **Dopad:** střední. **Náročnost:** S

### 21. Zablokovaná zaškrtávátka „Podepsaný papír dodán“ matou
- **Problém:** `paperHtml(e,false)` (`index.html:2365–2371`) ukazuje novému zaměstnanci v kroku 5 registrace (`index.html:2604`) i v Profilu (`index.html:2627`) zablokovaná zaškrtávátka. Vypadají jako úkol, který nejde splnit, a člověk zkouší klepat. Kód kliknutí potichu vrací zpět (`hr-paper`, `index.html:2845`).
- **Návrh:** Pro zaměstnance místo zaškrtávátka ukázat stav textem: *„📝 Odevzdej podepsané při nástupu“* (oranžově) nebo *„✓ Papír odevzdán 3. 12.“* (zeleně). Zaškrtávátko nechat jen účetní.
- **Dopad:** nízký až střední. **Náročnost:** S

### 22. Mrazák: surovina se musí napsat přesně jako v číselníku
- **Problém:** „Nová várka“ má u suroviny pole `<datalist>` (`index.html:1944–1945`). Zaměstnanec bez oprávnění upravovat číselníky dostane po překlepu toast „„krkovic“ není v číselníku“ (`index.html:1966`). Na iOS je našeptávání u `datalist` slabé. **(ověřit)** Ruční zadání čísla štítku má `inputmode="text"` (`index.html:2013`), i když `normCode` stačí číslice („61“).
- **Návrh:** Surovinu vybírat **dlaždicemi**: nahoře nejčastější suroviny za poslední měsíc, pod nimi hledání, které ukazuje jen existující položky. Volné psaní nechat jen tomu, kdo smí upravovat číselníky. Číslo štítku zadávat přes `inputmode="numeric"`. Poslední zvolenou lednici nebo mrazák v „Kam“ si pamatovat i u akcí „Do mrazáku“ a „Vyndat“ (dnes se pamatuje jen u várky, `ui.batchPrev`).
- **Dopad:** střední. **Náročnost:** S

### 23. Nepovedené uložení se hlásí jako „Uloženo ✓“
- **Problém:** `save()` vrací `false`, když se data nepodaří zapsat (`index.html:828`), ale volající to nekontrolují. `save-temp`, `save-check` i `stkDo` vždy ukážou „Uloženo ✓“. Do stejného klíče v `localStorage` se přitom ukládají PDF ze školení v base64 (až 3 MB, `index.html:1730`) a fotky zdravotních průkazů (`index.html:2556`), takže limit kolem 5 MB je blízko. Kuchař pak „ukládá“ teploty, které se ve skutečnosti nezapíšou.
- **Návrh:** Když `save()` selže, ukázat výrazné červené hlášení *„Neuloženo – zkus to znovu / řekni vedoucímu“* a záznam nechat v rozepsaném stavu (viz návrh 1). V ostré verzi se serverem rozlišovat stavy „uloženo v telefonu“ a „odesláno“ (malá ikonka u záznamu), aby bylo při slabém signálu jasné, co ještě neodešlo.
- **Dopad:** střední (v demu), vysoký pro ostrou verzi. **Náročnost:** S

### 24. Slabý kontrast okrajů tlačítek a polí
- **Problém:** Sekundární `.btn` má okraj `var(--line)` #e3e6e1 na bílé (`index.html:53`), kontrast zhruba 1,3 : 1. Pole mají okraj #d3d8d1 (`index.html:151`), zhruba 1,5 : 1. Ve světlé kuchyni a na umaštěném displeji splývají s pozadím a „Zrušit“, „Přeskočit“ nebo „Nahlásit závadu“ vypadají jako obyčejný text. `.pill.muted` (#69716c na #eef0ec) je na hraně čitelnosti.
- **Návrh:** Sekundární tlačítka udělat s okrajem aspoň #9aa39c (kontrast 3 : 1) nebo s plným světle šedým pozadím. Pole s okrajem #8f988f. Aktivní záložku zvýraznit i výplní, ne jen 2px podtržením (`index.html:46`).
- **Dopad:** střední. **Náročnost:** S

### 25. Čekající registrace zablokuje i Školení a Profil
- **Problém:** `render()` nahradí u čekajícího zaměstnance obsah **všech** záložek stránkou `viewPendingMe` (`index.html:885`). `ob-finish` ho přitom posílá na záložku Profil (`index.html:2785`), která se ani neukáže. Nový zaměstnanec si během čekání nemůže prohlédnout potvrzená školení ani kontakty na kolegy.
- **Návrh:** U čekající registrace blokovat jen Dnes a Mrazák. Školení (jen ke čtení) a Profil nechat přístupné a nahoře ukázat žlutý pruh „Registrace čeká na schválení“.
- **Dopad:** nízký. **Náročnost:** S

### 26. Mrazák ukazuje všem nápovědu určenou majiteli
- **Problém:** Zaměstnanec bez oprávnění čte „Po kolika dnech, nastavuješ u suroviny v číselníku“ (`index.html:1843`) a dlouhý odstavec o tom, komu a kdy chodí upozornění, „… majiteli a správcům mrazáku (…)“ (`index.html:1850`). Ani jedno nemůže ovlivnit.
- **Návrh:** Tyto nápovědy ukazovat jen pro `can('catalog')` nebo `can('stock')`. Ostatním stačí jedna věta: „Řekni správci mrazáku (jména)“.
- **Dopad:** nízký. **Náročnost:** S

---

## Drobnosti (texty, mikrocopy, nekonzistence)

- **Tykání a vykání:** „Co jste udělali?“ a hned pod tím „Napiš, co … jsi udělal(a)“ (`corrForm`, `index.html:960–962`). „Jak jste to vyřešili“ v závadě (`index.html:1574`). Dotazník vyká (návrh 20). Všude používat tykání.
- **„Splnit dnes“** jako název řádku u úkolu bez zařízení (`rowHtml`, `index.html:930`) nic neříká. Lepší je název úkolu nebo „Celá provozovna“.
- **Nadpis „Dnešní úkoly“** zůstává i u simulovaného jiného dne (`index.html:897`). Má se psát „Úkoly – út 3. 12.“.
- **„zobrazit i úkoly kolegů“** se ukládá natrvalo (`saveUi`, `index.html:829`) a mění „Hotovo X z Y“. Tlačítko „Projít krok za krokem“ se pak ukazuje, i když mám svoje úkoly hotové (`index.html:898` oproti `walkList`). Přepínač po odchodu ze záložky vrátit a do počítadla brát jen moje úkoly.
- **Odkaz „Jak na to“** u instrukcí je jen 13px odkaz (`index.html:915`). Instrukce jsou krátké, stačí je ukázat rovnou, jako to dělá Průvodce (`index.html:1070`).
- **Průvodce „Úkol 3 z 16“** počítá i přeskočené a večerní úkoly. S návrhem 5 počítat jen aktuální část dne.
- **Uvítací odstavec Průvodce** „Seřaď si úkoly šipkami… Klepnutím na úkol začneš rovnou jím.“ (`index.html:1021`) je pro cizince dlouhý. Stačí „Klepni na úkol, nebo ▶ Začít.“
- **„Přeskočit“** ukáže toast „Přesunuto na konec“, ale stav přeskočení se ztratí po znovunačtení stránky (`ui.wSkip` je jen v paměti, `index.html:976`). Ukládat ho jako pořadí v `wOrd`.
- **Tab „Mrazák“ a nadpis „Mrazák a lednice“** se pletou se zařízeními „Mrazák – sklad“ a „Mrazák – kuchyň“ v kontrole teplot. Zvážit název záložky „Vaky“ nebo „Zásoby“, případně ikonu ❄ a podnadpis.
- **Hledání v Mrazáku a v číselníku** používá `type="search"` (`index.html:1854` a `2191`), ale CSS styluje jen `text/number/date/email/tel` (`index.html:151`). Pole má výchozí vzhled prohlížeče: malé a bez odsazení.
- **Duplicitní starý kód** `ob-start`/`ob-finish`/`inv-try` (`index.html:1620–1623`) přepisují novější verze na `index.html:2775–2785`. Starý kód je mrtvý, ale mate. Smazat, ať se nikdo neopraví ve špatné verzi.
- **`viewOnboard` nastavuje `ui.me` během vykreslení** (`index.html:2580`). Po „zpět do dema“ pak může být vybraný pozvaný člověk. `hrTeam` ho sice odfiltruje, ale nastavovat stav až v akci je čistší.
- **Registrace vyžaduje e-mail** (`readAccount`, `index.html:2546`). Část brigádníků e-mail běžně nepoužívá. Zvážit „mobil povinný, e-mail nepovinný“.
- **Shrnutí v kroku „Souhlas a odeslání“** (`index.html:2609`) ukazuje údaje bez odkazu na opravu. U každé skupiny přidat „Upravit“, který skočí na daný krok.
- **„Krok 2 ze 6 · Osobní údaje“** a tečky `ob-dots` mají názvy jen v `title` (`index.html:2590`), na dotyku se nezobrazí. Stačí text, tečky jsou navíc.
- **Tlačítko 📇 u kontaktu** je jen ikona s `title` (`contactRow`, `index.html:2637`), který na dotyku není vidět. Doplnit text „Uložit“.
- **Nápověda „V demu: přepni nahoře na Majitel“** (`viewPendingMe`, `index.html:2617`) je pro prodejní demo v pořádku, ale v ostré verzi musí zmizet. Označit ji třídou `demo-only`.
- **Plovoucí tlačítko „💬 Poznámka k demu“** v pravém dolním rohu na mobilu zakrývá pravý okraj řádků (tlačítka „Uložit“ v Dnes). Pro prodejní demo ho zmenšit na ikonu a schovat s ostatními nástroji dema (návrh 6).
- **Teplotní limit** se v Dnes ukazuje jako „limit 0 až 5 °C“ a v Průvodci jako „Povolený rozsah 0 až 5 °C“. Sjednotit, nejlépe na „OK: 0 až 5 °C“, což cizinec pochopí rychleji.
- **Ikony mají několik významů:** ⚠ znamená odchylku, neúplný záznam i „Nahlásit závadu“ a ✓ znamená hotovo i potvrzeno. Pro závadu použít jinou ikonu (🔧), aby se tlačítko nepletlo se stavem.
- **Čísla v hlášeních:** „Uloženo s nápravným opatřením“ a „Uloženo – majitel uvidí otevřenou závadu“ (`index.html:1559`) jsou v pořádku, ale „Opraveno ✓“ by mělo říct co, například „Lednice – bar: opraveno na 4,0 °C“.

---

## Doporučené pořadí realizace

1. **Rychlé opravy (S, hned):** 1, 2, 3, 9 (16 px a dotykové plochy), 13, 16, 23, 24 a pole `type=search`.
2. **Spolehlivost záznamů (M):** 7 (Opravit místo zrušit), 8 (vědomé potvrzení teploty), 10 (chyby u polí), 11 (Vrátit v Mrazáku), 14.
3. **Přestavba navigace (L):** 4, 5, 6 a 15 dohromady. Jedna obrazovka Dnes s částmi dne, spodní lišta a nástroje dema v jednom menu. Tohle nejvíc zlepší první dojem při prodeji.
4. **Registrace a ostatní (S):** 17–22, 25, 26 a drobnosti.
