# HACCP deník z pohledu majitele: úpravy a monetizace

*Perspektiva: majitel 1–3 provozoven, který v provozu často nestojí. Chce mít klid, projít kontrolou KHS/SZPI a hlídat náklady i lidi. Aplikaci platí, takže rozhoduje první dojem, nastavení a to, jestli vidí hodnotu.*
*Zdroj: `C:\sources\Gastro\index.html` (čteno ze souboru, bez prohlížeče), `README.md`, `Návrhy funkcí\`. Nic se neměnilo.*

---

## Shrnutí pro rychlé čtení

**Co majitel uvidí jako první:** ukázkovou provozovnu „Bistro U Lípy“ se 7 záložkami, přepínačem rolí, „simulovaným dnem“ a zvonkem „Vyzkoušet notifikace“. Funkce jsou bohaté, ale chybí tři věci, které rozhodují o koupi:

1. **Jasná odpověď „je všechno v pořádku?“** Přehled je dnes vyskládaný z karet a dlouhé tabulky. Chybí jeden verdikt a seznam „co mám vyřešit“.
2. **Cesta k vlastní provozovně.** Nedá se začít načisto. „Obnovit demo data“ vrací zase ukázku a průvodce nastavením neexistuje. Navíc je rozbité tlačítko „+ Ze šablon“ v Úkolech, které měl nový zákazník použít jako první (viz návrh 1).
3. **Hodnota vyjádřená v tom, co majitele zajímá:** připravenost na kontrolu, peníze v mrazáku a vyhozené potraviny v Kč, kolik práce aplikace ušetřila.

Navigace se dá zjednodušit ze 7 záložek na 5 a Nastavení. Více poboček je dnes vidět jen ve Struktuře firmy, ale HACCP, mrazák a záznamy jsou jen pro jednu provozovnu.

**Monetizace (zkráceně):**
- HACCP **490 Kč** za provozovnu měsíčně.
- Mrazák **+200 Kč** za provozovnu (tarif Provoz 690 Kč).
- Lidé/HR **290 Kč** za firmu do 10 aktivních zaměstnanců, pak **+25 Kč** za každého dalšího.
- Balíček Komplet **990 Kč** za provozovnu.
- Účetní má přístup vždy zdarma a slouží jako prodejní kanál.
- 30denní zkušební verze bez karty a malý trvalý tarif zdarma.
- Doplňkové příjmy: QR štítky do mrazu, zavedení na klíč, partneři (technologové HACCP, účetní, prodejci pokladen).

---

# Úkol 1: Úpravy a vylepšení existujících funkcí

Legenda: **Dopad** V/S/N (vysoký/střední/nízký) · **Náročnost** S/M/L (malá/střední/velká).

## A. Kritické a první dojem

### 1. „+ Ze šablon“ v Úkolech otevře šablonu SMLOUVY (chyba)
- **Problém:** V kódu jsou dvě funkce `function tplForm` na nejvyšší úrovni, `index.html:1212` (šablony úkolů) a `index.html:2730` (šablony smluv). Platí ta druhá. Tlačítko „+ Ze šablon“ (`index.html:1173`) přes akci `tpl-open` (`index.html:1645`) proto otevře formulář „Nová šablona“ s textem smlouvy. Akce `tpl-add` (`index.html:1646`) se nikdy nespustí. Prázdný stav Úkolů přitom radí „Začni třeba přes **Ze šablon**“ (`index.html:1174`). Nový zákazník tedy na prvním kroku narazí na chybu.
- **Řešení:** Přejmenovat jednu z funkcí, například `taskTplForm()` a `contractTplForm()`, a upravit volání v `tpl-open`, `tpl-edit` a `tpl-save`. Do budoucna kontrolovat duplicitní názvy funkcí: v souboru jsou přepsané i `A['emp-invite']` (`1613` a `2769`), `ob-start` (`1621` a `2776`) a `ob-finish` (`1623` a `2785`).
- **Dopad:** V · **Náročnost:** S

### 2. Chybí první spuštění: průvodce nastavením a „začít s vlastní provozovnou“
- **Problém:** Data se vždy načtou z `seed()` (`index.html:824`) a „Obnovit demo data“ (`index.html:1709`) vrací zase ukázku. Nový zákazník si nemůže založit vlastní provozovnu načisto. Jméno provozovny se mění jen kliknutím na nadpis v Přehledu (`biz-rename`, `index.html:1122` a `1626`), což nikdo nenajde. Zařízení, úkoly, dokumenty i pozvánky jsou rozházené v pěti záložkách.
- **Řešení:** Na začátku dát volbu „Prohlédnout ukázkový podnik“ / „Nastavit moji provozovnu“. Průvodce v 5 krocích skládá jen existující části:
  1. Provozovna: název, adresa, IČO, typ podniku (bistro, restaurace, kavárna, bar, jídelna).
  2. Zařízení: počítadla podle `DEVICE_TYPES` („Lednice ×3, Mrazák ×2, Vitrína ×1, Výrobník ledu, Myčka, WC ×2, Pracovní plochy ×2“). Zařízení se pojmenují sama („Lednice 1“…) a přejmenují se později.
  3. Úkoly: `TEMPLATES` předzaškrtnuté podle zvolených zařízení. Logika přiřazení k zařízením už je v `tpl-add`.
  4. Dokumenty: nahrát vlastní HACCP plán (PDF), nebo převzít vzorové texty `tr1` a `tr2` k úpravě.
  5. Lidé: „Přijmout nového“ (`inviteForm`), odkaz poslat hned.

  Po dokončení zůstane v Přehledu karta „Nastavení provozovny 3/5“, dokud není vše hotové.
- **Dopad:** V (aktivace a konverze ze zkušební verze) · **Náročnost:** M

### 3. Přehled jako „inbox“ s jedním verdiktem místo skládačky karet
- **Problém:** `viewDash` (`index.html:1108–1140`) pod sebe skládá 4 čísla, kartu závad, `hrNudge`, `stockNudge`, „Chybí potvrzení školení“ (jeden řádek za každou kombinaci člověk × dokument, `1113`), 7 sloupců a celou tabulku „Úkoly dne“ se všemi výskyty. V demu je to přes 20 řádků (`1135`). Majitel, který otevře aplikaci na 20 sekund, nedostane odpověď „je to OK?“.
- **Řešení:**
  - Nahoře jeden řádek se stavem: „✅ Dnes v pořádku – splněno 14/18, zbývá večerní kontrola“, nebo „⚠ 3 věci k vyřešení“.
  - Pod ním sjednocený seznam „Vyžaduje pozornost“ seřazený podle závažnosti. Zdrojem jsou otevřené závady, odchylky teplot, nesplněné úkoly ze včerejška, registrace ke schválení, doklady s končící platností, mrazák a chybějící školení. Každá položka má jedno akční tlačítko: Vyřešit, Schválit, Otevřít mrazák, Připomenout.
  - Tabulku „Úkoly dne“ sbalit a ukázat jen problémové řádky, s odkazem „Zobrazit všech 18“.
  - Chybějící školení seskupit po lidech: „Tomáš – 2 dokumenty“.
- **Dopad:** V · **Náročnost:** M

### 4. „Připraveno na kontrolu“: skóre z dat, která už aplikace má
- **Problém:** Hlavní obava majitele je kontrola KHS/SZPI. Aplikace ale nikde neříká, jak na tom provozovna je. Všechna potřebná data už existují: záznamy, závady, `acks`, `hrAlerts`, `trainings[].file` a zařízení s limity.
- **Řešení:** Karta v Přehledu „Připravenost na kontrolu: 86 %“ s rozpadem:
  - plnění záznamů za 30 dní,
  - otevřené závady,
  - aktivní zaměstnanci s potvrzeným školením,
  - platné zdravotní průkazy (`hrAlerts`),
  - nahraný HACCP plán (dokument s PDF),
  - každé zařízení s teplotou je v nějakém úkolu (viz návrh 9).

  U každé položky je proklik k nápravě. Skóre se dá dát i do denního souhrnu a do PDF (návrh 5).
- **Dopad:** V (majitel díky tomu vidí hodnotu a prodává se tím) · **Náročnost:** M

### 5. Záznamy pro kontrolu: udělat z nich „balíček pro kontrolu“
- **Problém:**
  - Výchozí období je jen 7 dní (`recordsData`, `index.html:1367`). Kontrola obvykle chce delší období a ručně se data nastavují pracně.
  - PDF (`buildPdf`, `1421–1461`) nemá identifikaci provozovatele (IČO, adresa provozovny), seznam zařízení s limity, mrazák (šarže, dodavatel, vyhozené suroviny pro dohledatelnost) ani stav zdravotních průkazů.
  - Tabulka proškolení bere `db.employees` (`1404`, `1456`), tedy i pozvané, čekající a ukončené. Do PDF pro inspektora tak jdou řádky „NEPOTVRZENO“ u lidí, kteří ještě ani nenastoupili (v demu Adam Beneš).
- **Řešení:**
  - Předvolby období: tento měsíc, minulý měsíc, 3 měsíce, 12 měsíců, vlastní.
  - Titulní blok PDF: provozovatel, IČO, adresa provozovny, období a skóre připravenosti.
  - Nové sekce (zaškrtávací): zařízení a limity, zdravotní průkazy (jen jméno a „platný do“), dokumenty HACCP a BOZP s datem, pohyby mrazáku a vyhozené suroviny se šarží.
  - Proškolení jen u lidí aktivních v daném období.
  - Řádek „Za správnost: … podpis“.
  - Tlačítko „📄 PDF pro kontrolu“ dát i do Přehledu.
- **Dopad:** V · **Náročnost:** M

### 6. Navigace: ze 7 záložek na 5 a Nastavení
- **Problém:** `TABS.owner` (`index.html:854`) má 7 rovnocenných záložek, na mobilu se vodorovně posouvají (`.tabs-in{overflow-x:auto}`, `44`). Logicky související věci jsou oddělené:
  - Úkoly a Zařízení jsou dvě poloviny téhož HACCP plánu.
  - „Skupiny a směny“ jsou schované v Zaměstnanci → Aktivita (`groupsCard`, `2424`).
  - „Šablony smluv“ jsou tlačítko v Evidenci (`2446`).
  - Číselníky a ceny jsou v Mrazáku.
  - Nastavení firmy chybí úplně (název provozovny přes nadpis, název firmy přes nadpis ve Struktuře `2469`, účetní nejde nastavit vůbec).
- **Řešení:**

  | Nová záložka | Obsah (podzáložky) |
  |---|---|
  | **Přehled** | inbox, stav dne, týden, připravenost, mrazák v Kč, pobočky |
  | **HACCP** | Úkoly · Zařízení · Dokumenty (HACCP plán, BOZP, provozní řád) · Závady |
  | **Mrazák** | beze změny; číselníky přesunout do Nastavení, ceny nechat |
  | **Lidé** | Tým (aktivita) · Nástupy a evidence · Směny (skupiny) · Školení (kdo co potvrdil) · Struktura |
  | **Kontrola** | Záznamy a PDF pro kontrolu |
  | ⚙ **Nastavení** | Firma a provozovny · Účetní · Šablony smluv · Číselníky mrazáku · Upozornění a denní souhrn · Předplatné |

  Dokumenty patří k HACCP plánu, stav potvrzení k lidem. Školení tak dnes zbytečně stojí samostatně.
- **Dopad:** V · **Náročnost:** M (jde hlavně o přeskládání existujících funkcí)

### 7. Více poboček: jedna firma, ale HACCP jen pro jednu provozovnu
- **Problém:**
  - Struktura firmy má dvě pobočky („Bistro U Lípy“ a „Kavárna Na Rohu“, `hrSeed`, `index.html:764` a `772`). Zařízení, úkoly, záznamy, mrazák i Přehled ale znají jen `db.business.name` (`861`, `1122`).
  - Přejmenování provozovny v Přehledu nepřejmenuje pobočku `b1` ve struktuře, takže vzniknou dva různé názvy.
  - Majitel kavárny „Na Rohu“ neuvidí ani její lednice.

  Pro zákazníky s více pobočkami, kteří platí nejvíc, je to první věc, která je odradí.
- **Řešení:**
  - V horní liště místo „Provozovna **X**“ přepínač „Všechny pobočky / Bistro U Lípy / Kavárna Na Rohu“.
  - `devices`, `tasks`, `records`, `issues` a `stock.bags` dostanou `branchId` navázané na uzel `branch` ve struktuře.
  - Přehled ve volbě „Všechny pobočky“ ukáže tabulku s jedním řádkem na pobočku: plnění, odchylky, závady, mrazák v Kč, lidé k řešení.
  - `business.name` zrušit a brát název z uzlu pobočky.
  - Záznamy pro kontrolu vždy za jednu pobočku (kontrola chodí na provozovnu).
- **Dopad:** V (vyšší tržba na zákazníka, vyšší tarify) · **Náročnost:** L

### 8. Denní souhrn: nastavitelný, kompletní a s „klidovým režimem“
- **Problém:** „📧 Denní report“ (`index.html:1123`, `reportHtml`, `1141–1156`) je jen náhled, s textem „Komu: majitel provozovny“ a poznámkou „V ostré verzi…“. Nejde nastavit, komu a v kolik přijde. Obsahuje jen úkoly, odchylky, neúplné úkoly a závady. Chybí mrazák (`stockAlerts`), lidé (`hrAlerts`, registrace ke schválení) i školení. Majitel chce mít klid, takže e-mail „všechno OK“ každý den je spíš šum.
- **Řešení:**
  - Nastavení souhrnu: příjemci (majitel, provozní, spolumajitel), čas (např. 22:30), frekvence (denně / jen když je problém / týdně v pondělí).
  - Doplnit sekce Mrazák, Lidé a Školení a skóre připravenosti.
  - Předmět e-mailu má říct verdikt: „✅ Bistro U Lípy – vše v pořádku“, nebo „⚠ 2 věci k vyřešení“.
  - Volba „Klidový režim“: e-mail chodí jen při problému, jinak jednou týdně.
- **Dopad:** V (denní návyk = udržení zákazníka) · **Náročnost:** M (bez odesílání ze serveru S)

### 9. Nová lednice se sama nezařadí do kontroly teplot
- **Problém:** `dev-save` (`index.html:1656–1665`) zařízení jen uloží. Majitel přidá lednici v domnění, že ji zaměstnanci budou měřit, ale ta v žádném úkolu není. Karta zařízení to přizná jen šedým textem „Zatím není v žádném úkolu“ (`1229`). Při kontrole by lednice bez záznamu byla vážný nedostatek.
- **Řešení:** Ve formuláři zařízení s teplotou dát zaškrtávací políčko (výchozí zapnuté) „Zařadit do kontroly teplot (2× denně)“, které zařízení přidá do existujícího úkolu `kind:'temp'`, případně úkol založí. Do karty zařízení přidat tlačítko „Přidat do úkolu…“ a varování v Přehledu a ve skóre připravenosti.
- **Dopad:** V · **Náročnost:** S

## B. HACCP provoz (Úkoly, Zařízení, Závady, Školení)

### 10. Řešení závady: formulář místo `prompt()`, s datem a autorem
- **Problém:** `issue-solve` (`index.html:1582`) používá `prompt('Jak byla závada vyřešena?')` a uloží jen text. Neukládá kdy ani kdo. V Záznamech pro kontrolu (`1401–1402`) má závada jen datum nahlášení, takže u nápravného opatření chybí datum vyřešení.
- **Řešení:** Malý formulář s poli Co se udělalo, Kdo (předvyplněno), Datum a čas (výchozí teď) a nepovinně Servis (firma, číslo zakázky) a Náklady v Kč. V záznamech a PDF přidat sloupec „Vyřešeno (kdy, kdo)“ a v Přehledu u otevřené závady „otevřená 3 dny“.
- **Dopad:** S–V (nápravná opatření jsou jádro HACCP) · **Náročnost:** S

### 11. Nesplněné úkoly bez vysvětlení: dát majiteli možnost to uzavřít
- **Problém:** Neodškrtnutý výskyt se v záznamech a PDF ukáže jako „NESPLNĚNO“ (`recordsData`, `1370–1373`, a `buildPdf`, `1441`) a nejde k němu nic doplnit. Den, kdy byla provozovna zavřená (sanitární den, dovolená, svátek), vypadá při kontrole jako výpadek.
- **Řešení:**
  - U nesplněného výskytu přidat akci majitele „Doplnit vysvětlení“, uloženou jako poznámku s časem a autorem.
  - Hromadně „Provozovna zavřená“ pro den nebo rozsah. Takový den se do plnění nepočítá a v PDF je popsaný jako „zavřeno – dovolená“.
- **Dopad:** S–V · **Náročnost:** M

### 12. Úkoly: ukázat, jak se plní
- **Problém:** Seznam úkolů (`viewTasks`, `index.html:1171–1185`) ukazuje jen nastavení úkolu, ne jak se plní. Majitel nepozná, který úkol tým soustavně vynechává.
- **Řešení:** U úkolu přidat štítek „Splněno 30 dní: 96 %“ (zeleně, oranžově, červeně), u horších i „naposledy nesplněno 28. 11.“. Seřadit nebo seskupit podle frekvence (Denně · Týdně · Měsíčně) a neaktivní úkoly dát dolů.
- **Dopad:** S · **Náročnost:** S

### 13. Zařízení: karta s poslední hodnotou a historií
- **Problém:** `viewDevices` (`index.html:1220–1232`) ukazuje typ, limit a úkoly, ale ne naměřené hodnoty. Majitel se nedozví, že „Lednice – bar“ se drží na hraně limitu (třeba 4,8 °C), dokud nepřijde odchylka.
- **Řešení:**
  - U zařízení s teplotou: poslední hodnota a čas, minimum a maximum za 7 dní, počet odchylek za 30 dní a malý graf.
  - Proklik na historii zařízení (filtr záznamů podle zařízení).
  - Upozornění „Teploty se drží u horní hranice“, když je průměr nad 80 % rozpětí limitu.
- **Dopad:** S · **Náročnost:** M

### 14. Školení: počítat jen aktivní lidi, umět připomenout a vyžádat nové potvrzení
- **Problém:**
  - `viewTrainingOwner` počítá „Potvrdilo n z `db.employees.length`“ a vypisuje štítky u všech (`index.html:1342–1345`), tedy i u pozvaných, čekajících a ukončených. Přehled přitom správně bere `actives()` (`1113`), takže čísla nesedí.
  - U chybějícího potvrzení není akce „Připomenout“.
  - Po změně dokumentu jen hint „V ostré verzi by šlo vyžádat nové potvrzení“ (`1361`).
- **Řešení:**
  - Počítat aktivní a čekající zvlášť. Ukončené nezobrazovat.
  - Tlačítko „Připomenout (2)“ pošle notifikaci nebo zkopíruje odkaz (stávající `copyText`/`share`).
  - Při uložení změněného dokumentu se zeptat: „Vyžádat nové potvrzení od všech?“ (smaže `acks` k dokumentu).
  - Kartu „Nový zaměstnanec? Pozvat odkazem“ v Školení (`1338`) odstranit. Duplikuje „Přijmout nového“ a text („zaškrtne, že je proškolený“) už neodpovídá šestikrokovému nástupu.
- **Dopad:** S · **Náročnost:** S

### 15. Seznamy lidí jinde v aplikaci obsahují pozvané a ukončené
- **Problém:**
  - „Kdo to dělá“ ve formuláři úkolu bere `db.employees` (`index.html:1206`), takže úkol jde přidělit pozvanému, který ještě nenastoupil, nebo ukončenému.
  - Školení a Záznamy pro kontrolu mají stejný problém (návrhy 5 a 14).
- **Řešení:** Jedna pomocná funkce „lidé pro výběr“ (`actives()` a případně čekající s poznámkou) použitá ve všech výběrech. Ukončené zobrazovat jen v historii.
- **Dopad:** S · **Náročnost:** S

## C. Lidé (evidence, nástupy, struktura, účetní)

### 16. „Smazat“ zaměstnance vedle „Upravit“ maže i mzdové údaje
- **Problém:** V detailu zaměstnance je červené „Smazat“ hned vedle „Upravit“ (`index.html:1305`). `emp-del` (`1690–1691`) odstraní celý záznam včetně evidence a dokumentů. To jde proti vlastnímu principu aplikace „data zůstávají po zákonnou dobu“ (`2796`) a proti zákonným lhůtám pro uchování.
- **Řešení:** U aktivních a ukončených nabízet jen „Ukončit spolupráci“ (archiv). Úplné smazání povolit jen u pozvaných, kteří nic nevyplnili, a u záznamu zadaného omylem bez historie, s jasným varováním.
- **Dopad:** V (právní riziko) · **Náročnost:** S

### 17. Detail zaměstnance: dvě různá „Upravit“
- **Problém:**
  - „Upravit“ v hlavičce (`emp-edit`, `index.html:1305`, formulář `empForm`) mění jméno, úvazek, pozici, skupinu a oprávnění.
  - „Upravit údaje“ v kartě Evidence (`hr-edit`, `2380`, formulář `hrForm`) mění úvazek, pozici, kontakt a osobní údaje.
  - Oprávnění mají ještě třetí „Změnit“ (`1313`), které vede na `emp-edit`.

  Úvazek a pozice jsou ve dvou formulářích a majitel neví, který použít.
- **Řešení:** Jeden formulář „Upravit“ s oddíly Pozice a úvazek · Směny a oprávnění · Kontakt · Údaje pro mzdy · Zdravotní průkaz · Dotazník. Nebo jasné rozdělení „Práce v provozu“ vs. „Osobní a mzdové údaje“ bez duplicit.
- **Dopad:** S · **Náročnost:** S

### 18. Schválení nástupu: rovnou nastavit skupinu (směny) a oprávnění
- **Problém:** `inv-create` zakládá člověka s `groupId:null` (`index.html:2771`) a `hr-approve` (`2787`) jen změní stav. Schválený člověk je „Bez skupiny (vidí všechny společné úkoly každý den)“ (`1277`), dokud si majitel nevzpomene zajít do Skupin.
- **Řešení:** Schvalovací dialog: „✓ Schválit“ a v něm Skupina (směny), oprávnění k mrazáku a pozice (předvyplněná). Po schválení krátké shrnutí, co dál: „Vytisknout smlouvu ze šablony · Kartu pro účetní“.
- **Dopad:** S · **Náročnost:** S

### 19. Účetní: jak ji pozvat, a co když žádnou v aplikaci nemám
- **Problém:**
  - Účetní je jen napevno v datech (`x.acct={name:…}`, `index.html:776`). Majitel ji nemůže nastavit, pozvat ani odebrat.
  - Políčko „Podepsaný papír dodán“ smí odškrtnout výhradně účetní (`C['hr-paper']`, `2845`). Majiteli se zaškrtnutí potichu vrátí. Papíry ale v praxi fyzicky přebírá majitel nebo provozní. Bez účetní v aplikaci zůstanou navždy „chybí 3 podepsané papíry“.
- **Řešení:**
  - V Nastavení → Účetní: název kanceláře, e-mail, „Pozvat“ (stejný mechanismus odkazem) a přehled toho, co vidí (výčet už je v `zamestnanci-smeny.md`).
  - Respektovat rozhodnutí „odškrtává účetní“, ale přidat volbu „Papíry přebírá: účetní / majitel a vedoucí“. Bez nastavené účetní může odškrtávat majitel.
  - Když majitel klikne na zamčené políčko, ukázat zprávu „Odškrtává účetní“ místo tichého vrácení.
- **Dopad:** S (a účetní jsou prodejní kanál, viz část 2) · **Náročnost:** M

### 20. Smlouvy ze šablony: chybí údaje o zaměstnavateli a mzdě
- **Problém:** `TPL_KEYS` (`index.html:2726`) mají `firma`, ale ne IČO, sídlo ani zastoupení. Mzda, odměna a zkušební doba se nevyplní. V šabloně zůstávají tečky („Odměna: ........ Kč“, `735`), takže se smlouva stejně musí dopisovat ručně. Patička „Vzor z dema – před použitím nechte šablonu zkontrolovat“ (`2723`) je napevno.
- **Řešení:**
  - Profil firmy v Nastavení: IČO, sídlo, kdo jedná.
  - Nové proměnné `{{ico}}`, `{{sidlo}}`, `{{jedna}}`.
  - Při „Vytvořit PDF“ se doptat na pole, která v datech nejsou: mzda nebo odměna, zkušební doba, týdenní úvazek. Šablona si je deklaruje sama, např. `{{?mzda}}`.
  - Patičku nastavitelnou. Ve vzorech nechat odkaz „nechte zkontrolovat“ (možná spolupráce s právníkem, viz část 2).
- **Dopad:** S · **Náročnost:** M

### 21. Skupiny a směny do vlastní podzáložky. Vysvětlit rozdíl Struktura × Skupiny
- **Problém:** Karta „Skupiny a směny“ (`groupsCard`, `index.html:1268`) je nad mřížkou lidí v „Aktivitě“ (`2424`) a odsouvá to, co majitel hledá. Firma má dvě nezávislé organizace lidí, Strukturu (kdo komu velí) a Skupiny (kdo kdy pracuje), a nikde se nevysvětluje, proč.
- **Řešení:**
  - Podzáložky Tým · Nástupy a evidence · **Směny** · Struktura.
  - U Směn i Struktury jedna věta „k čemu to je“.
  - Ve Struktuře u člověka ukazovat i jeho skupinu, ve Směnách pozici.
- **Dopad:** S · **Náročnost:** S

## D. Mrazák a náklady

### 22. Mrazák: peníze, ne jen vaky. Hodnota zásob a vyhozeno v Kč
- **Problém:** Ceny surovin existují (`seedStock`, `index.html:681–689`, a `bagValue`, `2126`), ale hodnota se ukáže jen v PDF inventury (`buildInventory`, `2162`). Vyhozené vaky (`state:'trash'`, důvod) se nikde nesčítají. Právě „kolik jsme vyhodili“ je pro majitele nejsilnější argument. V demu leží vyhozená telecí kýta 2,4 kg × 450 Kč, tedy asi 1 080 Kč.
- **Řešení:**
  - Kdo má oprávnění `prices`, uvidí v hlavičce Mrazáku a v Přehledu řádek: „Zásoby 38 400 Kč · Vyhozeno tento měsíc 1 080 Kč (1 vak, důvod: spálené mrazem) · Přes limit 6 vaků za 2 520 Kč“.
  - Upozornění „přes limit“ doplnit o hodnotu v Kč, aby bylo jasné, proč je naplánovat do menu.
  - V Přehledu vyhozené za měsíc porovnat s minulým měsícem.
- **Dopad:** V (viditelná úspora = důvod platit za modul) · **Náročnost:** S–M

### 23. Výchozí limit mrazáku: „mění majitel“, ale není kde
- **Problém:** Hint v Číselníku říká „Limit mrazáku je výchozí 3 měsíce – mění ho majitel“ (`index.html:2193`). Jde ale měnit jen u jednotlivé suroviny (`itemForm`, `2205`). Nová surovina má vždy 3 měsíce (`2219`).
- **Řešení:** V Nastavení → Mrazák nastavit výchozí lhůty (lednice → mrazák, limit mrazáku, rozmrazené) a nabídnout „Použít u všech surovin“. Číselníky přesunout z Mrazáku do Nastavení a v Mrazáku nechat jen odkaz.
- **Dopad:** N · **Náročnost:** S

## E. Lišta, upozornění a detaily, které ovlivní dojem

### 24. Horní lišta majitele: odstranit demo prvky, ze zvonku udělat Upozornění
- **Problém:**
  - Majitel vidí přepínač rolí (`index.html:477–482`) a „simulovaný den“ s ‹ › (`863–865`).
  - Zvonek „Vyzkoušet notifikace“ (`476`, `notifForm`, `2904`) posílá ukázky.
  - Plovoucí tlačítko „Poznámka k demu“ a patička „Demo verze…“ (`886`).

  V placené verzi to působí nedodělaně.
- **Řešení:**
  - Ve verzi pro zákazníka: zvonek bude centrum upozornění, které vypisuje skutečné stavy (`notifSamples`, `stockNotifs`, `hrNotifs` už data skládají) s počtem nevyřízených a nastavením „co mi chodí“.
  - Přepínač data přesunout do Přehledu a Záznamů jako „Zobrazit jiný den“.
  - „Poznámka k demu“ změnit na „Napište nám“ (podpora a zpětná vazba).
  - Role řešit přihlášením.
- **Dopad:** S · **Náročnost:** S–M

### 25. Týden v Přehledu: klikací sloupce a „kdo je dnes ve směně“
- **Problém:** Sloupce posledních 7 dní (`index.html:1115–1121`) mají jen `title`. Na mobilu se nedá zjistit, co se který den nesplnilo, a na den nejde přejít. Přehled neukazuje, kdo dnes pracuje, ačkoli `groupWorks` to ví.
- **Řešení:** Klepnutí na sloupec nastaví `ui.date` a ukáže problémy toho dne. Pod stav dne přidat řádek „Dnes ve směně: Skupina A (Petr, Lucie) · Brigádníci“.
- **Dopad:** N–S · **Náročnost:** S

### 26. Měsíční „co pro vás aplikace udělala“
- **Problém:** Majitel nevidí kumulovanou hodnotu. Po měsíci platby neví, co dostal.
- **Řešení:** První den v měsíci karta v Přehledu (a e-mail): „Listopad: 1 236 záznamů, 97 % splněno, 3 odchylky vyřešeny do 30 minut, 0 propadlých zdravotních průkazů, 2 nástupy bez papírování, PDF pro kontrolu připravené za 10 s, vyhozeno 1 080 Kč (−40 % proti říjnu)“. Vše se spočítá ze stávajících dat.
- **Dopad:** S (udržení zákazníka a prodloužení) · **Náročnost:** S

### 27. Prázdné stavy, které radí
- **Problém:** „Zatím žádná zařízení.“ (`index.html:1223`) a „Zatím žádné dokumenty.“ (`1340`) jsou slepé uličky.
- **Řešení:** Každý prázdný stav nabídne další krok, například „Přidat lednice a mrazáky (doporučeno 3 kroky)“ nebo „Nahrát HACCP plán / Použít vzorový text“. Pro vlastní provozovnu je to nezbytné.
- **Dopad:** N–S · **Náročnost:** S

---

## Drobnosti (nízká náročnost, většinou S)

- **Mrtvý kód po přepsání:**
  - `A['emp-invite']` (`1613`, starý text „zadá jméno, přečte si HACCP a BOZP“) přepsaný v `2769`.
  - `A['ob-start']` (`1621`) přepsaný v `2776`, `A['ob-finish']` (`1623`) přepsaný v `2785`.
  - Smazat, aby se neopakovala chyba z návrhu 1.
- **`prompt()` a `confirm()`:** přejmenování provozovny (`1626`), zařízení (`1610`), firmy (`2830`), „Vrátit k doplnění“ (`2788`). Na mobilu působí jako systémové chyby, nahradit malými formuláři. Nadpis provozovny jako jediný způsob přejmenování potřebuje alespoň ikonu ✎.
- **Inventura „Stav k [datum]“** (`2118`, `2136`) píše zobrazený den, ale počítá aktuální stav vaků. Při procházení starších dnů tedy PDF tvrdí něco jiného, než obsahuje. Psát „Stav ke dni vytvoření“.
- **Hint v Záznamech** „V ostré verzi se u každého záznamu ukládá skutečný čas zápisu…“ (`1394`) přepsat na pozitivní sdělení: „Každý záznam má čas zápisu a autora. Opravy jsou vidět.“ To je argument pro kontrolu.
- **„Komu: majitel provozovny“** v náhledu reportu (`1146`) nahradit skutečným jménem a e-mailem z Nastavení.
- **„goto-day“** (`1609`) po skoku na den ukáže toast „Přepni nahoře na Zaměstnanec…“. To je jen pro demo, v ostré verzi odstranit.
- **Toast pro zamčené políčko „papír dodán“** (`2845`): zaškrtnutí se dnes potichu vrátí. Ukázat proč.
- **„Přijmout nového“ bez pozic ve Struktuře:** `posOpts` vrátí prázdný výběr a formulář skončí hláškou „Vyber pozici“. Nabídnout „Nejdřív přidej pozici“ s odkazem, nebo dovolit „nezařazen(a)“.
- **Seznam „Chybí potvrzení školení“** v Přehledu (`1133`) seskupit podle člověka. Při 10 lidech a 3 dokumentech je to až 30 řádků.
- **Patička PDF smlouvy** „Vzor z dema…“ (`2723`) udělat nastavitelnou nebo ji u vlastních šablon vypnout.
- **Štítky mrazáku** mají v PDF text „Mrazák · HACCP deník“ a název provozovny oříznutý na 30 znaků (`2103`). U více poboček je potřeba pobočka, ne `business.name`.
- **Popisy nástupu:** sjednotit „Přijmout nového“ (Zaměstnanci) a „Pozvat odkazem“ (Školení) na jeden název a jeden text.
- **Sloupec „Komu“** v tabulce „Úkoly dne“ ukazuje u společných úkolů malé „kdokoli“. V Přehledu je užitečnější „kdo to udělal“ a u nesplněných „kdo měl směnu“.
- **Čísla v Přehledu:** u minulého dne se popisek mění na „nesplněno“ (`1126`), ale barva zůstává neutrální. Nesplněné u minulých dnů obarvit červeně.

---

# Úkol 2: Monetizace pro český trh

## 1. Výchozí situace a kupující

- **Kupující:** majitel nebo jednatel s 1–3 provozovnami (bistro, restaurace, kavárna, bar), 5–30 lidí včetně brigádníků, často s externí účetní. Rozhoduje sám, rychle a podle ceny za měsíc. Platí rád fakturou nebo převodem, ceny chce vidět bez DPH.
- **Co platí dnes (orientačně, z paměti; před finálním ceníkem ověřit aktuální ceníky):**
  - **Pokladna (cloud POS):** Dotykačka, Storyous a podobné řádově **~600–2 000 Kč měsíčně** za provozovnu nebo pokladnu. To je strop: HACCP nástroj nesmí stát víc než pokladna.
  - **Zahraniční HACCP a food-safety aplikace:** FoodDocs, Trail, Jolt, SafetyCulture a podobné řádově **~25–100 € měsíčně za provozovnu** (SafetyCulture za uživatele). V ČR je ochota platit nižší, ale tyto ceny ukazují, že **cena za provozovnu** je v oboru standard.
  - **Docházka, směny a HR:** české i zahraniční nástroje (Alveno, Factorial, Shiftbase, Planday, Deputy…) řádově **~40–200 Kč za zaměstnance měsíčně** podle rozsahu (docházka, plánování směn, HR evidence).
  - **Papír a konzultant:** papírový deník stojí stovky korun ročně, ale čas provozního 2–4 h měsíčně. Zpracování HACCP plánu technologem jednorázově řádově **~3 000–15 000 Kč**. Kurz hygienického minima stovky korun na osobu.
  - **Riziko:** pokuty od KHS/SZPI za chybějící záznamy bývají řádově desítky tisíc Kč. Horší je pozastavení provozu a dopad na pověst. V prodeji říkat opatrně a bez strašení.
- **Hodnota podle modulů:**
  - **HACCP:** klid a kontrola (záznamy, PDF za 10 s, odchylky s nápravným opatřením, denní souhrn).
  - **Mrazák:** peníze (méně vyhozených surovin, inventura bez převažování). Jeden zachráněný vak masa (500–1 500 Kč) zaplatí modul na měsíc.
  - **Lidé/HR:** čas a riziko (nástup bez pěti e-mailů, hlídání zdravotních průkazů a pobytových povolení, podklady pro účetní).

## 2. Doporučený cenový model

**Princip:**
- **HACCP a Mrazák za provozovnu.** Hodnota roste s počtem provozoven, ne s počtem lidí. Majitel nesmí mít důvod šetřit přístupy brigádníkům, protože bez přístupu nejsou záznamy.
- **Lidé/HR podle aktivních zaměstnanců.** Náklady (úložiště, podpora, citlivá data) i srovnání s konkurencí jdou podle počtu lidí.
- **Účetní nikdy neplatí.**

### Tarify (ceny bez DPH, měsíčně; při roční platbě 2 měsíce zdarma)

| Tarif | Cena | Pro koho | Co obsahuje (podle existujících funkcí) |
|---|---|---|---|
| **Start** (zdarma natrvalo) | 0 Kč | stánek, food truck, malá kavárna | 1 provozovna, do **3** zaměstnanců, do **5** zařízení; úkoly a teploty, Průvodce, závady, **Záznamy pro kontrolu + PDF** (vždy), 1 dokument ke školení. Bez denního souhrnu, bez skupin a směn, bez mrazáku a HR. |
| **HACCP** | **490 Kč** / provozovna | typické bistro | Neomezeně zařízení a lidí; skupiny a směny pro úkoly, denní souhrn s klidovým režimem, upozornění, školení s PDF a potvrzením, připravenost na kontrolu, rozšířené PDF pro kontrolu. |
| **Provoz** (HACCP + Mrazák) | **690 Kč** / provozovna | kuchyně s vakuováním a sous vide | + Mrazák: várky, QR štítky, skenování, upozornění, ztlumení, inventura v PDF s cenami, číselníky, oprávnění, hodnota zásob a vyhozeno v Kč. |
| **Komplet** (HACCP + Mrazák + Lidé) | **990 Kč** / provozovna, v ceně **15 aktivních** zaměstnanců na provozovnu, každý další **+25 Kč** | podnik s vlastními lidmi a účetní | + Lidé: nástup přes odkaz, schvalování, evidence, zdravotní průkazy a pobyt, struktura firmy, vedoucí a zástup, smlouvy ze šablony, karta zaměstnance, export pro účetní, kontakty. Přístup pro účetní zdarma. |
| **Firma** (5+ provozoven) | individuálně | řetězce, franšízy | Souhrn poboček, společné šablony a dokumenty, fakturace na centrálu, zavedení v ceně. |

- **Další provozovna:** −25 % (Komplet: druhá provozovna 743 Kč).
- **Samostatný modul Lidé** (bez HACCP, pro zájemce jen o HR): 290 Kč za firmu do 10 aktivních, pak +25 Kč za zaměstnance. Jde o vstupní bránu, ne o hlavní cestu.
- **Aktivní zaměstnanec** = měl ten měsíc stav „aktivní“ nebo „čeká na schválení“. Pozvaní a ukončení se nepočítají. Sezónní brigádníci tak zbytečně neprodražují.

**Proč tyto částky:**
- **490 Kč (HACCP):** zhruba třetina až polovina ceny pokladny, pod úrovní zahraničních nástrojů (~20 € vs. 25–100 €). Je to méně než jedna hodina technologa a méně než 2 hodiny provozního měsíčně. Pod hranicí „to musím s někým probírat“.
- **+200 Kč (Mrazák):** jeden vyhozený vak telecího (2,4 kg × 450 Kč = 1 080 Kč, přímo z dema) je víc než pětinásobek ceny modulu. Snadno se to obhájí.
- **25 Kč za zaměstnance (HR):** pod českými docházkovými a HR nástroji (40–200 Kč), protože aplikace zatím nemá docházku ani plánování hodin. Až přibudou směny a hodiny (`viewAcctHours` je připravené), může cena za zaměstnance stoupnout na 39–49 Kč.
- **Příklady:**
  - Bistro s 1 provozovnou a 9 lidmi v Kompletu: **990 Kč** měsíčně, ročně 9 900 Kč.
  - Dvě provozovny s 26 lidmi: 990 + 743 = **1 733 Kč** měsíčně (lidé se vejdou do 2 × 15).

### Zkušební verze vs. freemium
- **Doporučení: obojí, každé s jinou rolí.**
  - **30 dní plného Kompletu zdarma, bez karty.** Majitel potřebuje 2–3 týdny, aby viděl denní souhrny, první odchylku s nápravným opatřením a první PDF.
  - Po skončení zkušební verze automaticky přejít na **Start**, ne zamknout účet. Data zůstanou, záznamy se dají číst a **exportovat do PDF vždy** (jsou to zákonné záznamy zákazníka; zamknout je by bylo eticky i obchodně špatně). Zamkne se jen zápis nad limity Startu a moduly navíc.
  - **Start zdarma** přináší doporučení (stánky, malé kavárny) a nabízí místo, kam přejít místo zrušení. Jeho limity (3 lidé, 5 zařízení) přirozeně přerostou podniky, které rostou.
- **Měřit aktivaci:** do 14 dní ≥ 1 úkol s teplotou, ≥ 2 pozvaní lidé, ≥ 5 dní se záznamy, 1 vygenerované PDF. Kdo aktivaci splní, převádí se na placený tarif výrazně častěji. Na tyto kroky cílit průvodce i e-maily.

### Platby a podmínky
- Ceny bez DPH, faktura s QR platbou, roční platba převodem a měsíční kartou.
- Žádný závazek u měsíční platby. Roční platbu po 30 dnech vracet poměrně (snižuje obavu z nákupu).
- **Předpoklad pro modul Lidé:** smlouva o zpracování osobních údajů (GDPR), hosting v EU a role a oprávnění (rodná čísla, exekuce). Bez toho se HR modul legálně prodávat nedá. Zároveň je to prodejní argument proti Excelu a WhatsAppu.

## 3. Doplňkové příjmy

| Zdroj | Návrh | Orientační cena a marže | Poznámka |
|---|---|---|---|
| **QR štítky do mrazu** | Předtištěné archy nebo role s unikátními čísly navazujícími na řadu účtu (M-xxxx, aplikace už hlídá `labels.next`). PP/PE fólie, lepidlo do −40 °C, odolné kondenzaci. | Balení 500 ks za 590–790 Kč (asi 1,2–1,6 Kč za ks); náklad asi 0,3–0,6 Kč za ks | Kancelářské štítky v mrazáku odpadávají a to je skutečná bolest. Objednat jedním klepnutím z „🏷 Štítky s QR“ a jako výchozí balíček ke tarifu Provoz. |
| **Tiskárna štítků** | Doporučená sada (Brother QL / Zebra) a tisk přímo z aplikace (nastavení rozměru). | Přeprodej s marží 10–20 % nebo affiliate | Až když bude tisk na roli podporovaný. Do té doby jen A4 archy. |
| **Zavedení na klíč** | „Nastavíme za vás“: hovor na 60 minut, zařízení, úkoly, nahrání HACCP plánu, pozvánky a proškolení provozního. | Na dálku 1 990 Kč, na místě 4 900 Kč + doprava; v ročním Kompletu na dálku zdarma | Výrazně zvyšuje aktivaci. Na místě dělají i partneři (technologové, prodejci pokladen). |
| **HACCP plán od partnera** | Technolog zpracuje nebo zaktualizuje HACCP plán a rovnou ho nahraje do aplikace (dokumenty a úkoly). | Zákazník platí 4 000–10 000 Kč, provize 15–20 % | Partner se stává prodejcem aplikace (výměna doporučení). |
| **Audit nanečisto** | Partner projde provozovnu podle seznamu KHS a použije PDF z aplikace. | 3 000–6 000 Kč, provize | Navazuje na „Připravenost na kontrolu“. |
| **Školení** | Hygienické minimum a BOZP online od partnera, potvrzení se propíše do Školení. | 300–600 Kč za osobu, provize | Zapadá do nástupu přes odkaz (krok Dokumenty). |
| **Právně ověřené šablony smluv** | Balíček šablon DPP, DPČ, HPP a mzdového výměru od advokátní kanceláře, s aktualizacemi. | 990 Kč jednorázově, nebo součást Kompletu ročně | Nahrazuje patičku „Vzor z dema – nechte zkontrolovat“. |
| **Partneři dodavatelé** | Vakuovačky, sáčky, teploměry, dezinfekce: affiliate odkazy v kontextu (Mrazák, nákup štítků). | 3–8 % affiliate | Nízká priorita. Nesmí to působit jako reklama. |

## 4. Kanály prodeje (podle priority)

1. **Účetní kanceláře se zaměřením na gastro.** Mají desítky klientů z gastra a nesnášejí nástupy přes e-maily a fotky papírů. Role Účetní v aplikaci je pro ně hotový nástroj.
   - **Partnerský program:** účetní má přístup zdarma, jeden přehled všech svých klientů a provizi 15–20 % z tarifů doporučených klientů po dobu 12 měsíců (nebo slevu pro své klienty).
   - Úprava v aplikaci: „Pozvat účetní“ (návrh 19) a u účetní „Doporučit klientovi“.
2. **Prodejci a instalatéři pokladen.** Chodí do provozoven a zavádějí systémy. Provize nebo prodej pod jejich značkou. Později propojení (zaměstnanci, otevírací doba) jako argument.
3. **Technologové HACCP a technici BOZP.** Zpracovávají HACCP plány a školení a doporučí, kde záznamy vést. PDF pro kontrolu s jejich logem pro partnery, provize, společné semináře.
4. **Oborová asociace (AHR ČR) a regionální sdružení.** Sleva pro členy, přednáška „Co chce vidět KHS“, článek ve zpravodaji.
5. **Obsah a vyhledávání.** Stažitelné vzory „Záznam teplot lednice – PDF“, „Kontrolní seznam před kontrolou KHS“, „Hlídání zdravotních průkazů“. V každém vzoru odkaz „nebo to vést v aplikaci zdarma (Start)“. Facebookové skupiny gastro podnikatelů, krátká videa „PDF pro kontrolu za 10 sekund“.
6. **Doporučení.** „Doporuč provozovnu, oba máte měsíc zdarma.“ Nenápadný odkaz v patičce nástupu zaměstnance a v PDF pro kontrolu („Vytvořeno v HACCP deníku“, u placených tarifů vypnutelné). Inspektoři i zaměstnanci se mezi provozovnami pohybují.
7. **Přímý prodej s ukázkou.** Klikací demo je silné. Obchodník nebo zakladatel ukáže na tabletu Průvodce, Mrazák a PDF přímo v provozovně a založí zkušební verzi na místě (průvodce z návrhu 2).
8. **Velkoobchody a gastro veletrhy.** Semináře velkoobchodů a stánek na gastro veletrzích. Nižší priorita, drahé na čas.

## 5. Co v aplikaci upravit kvůli konverzi (bez velkých nových funkcí)

1. **Opravit „+ Ze šablon“** (návrh 1). Bez toho první zákazník ztroskotá.
2. **Rozcestí na začátku:** „Prohlédnout ukázkový podnik“ / „Nastavit moji provozovnu (30 dní zdarma)“ a průvodce nastavením se 5 kroky (návrh 2). Ukázku jasně označit a umět ji jedním klepnutím vyměnit za vlastní data.
3. **Karta „Nastavení provozovny 3/5“** v Přehledu, dokud nejsou splněné kroky aktivace (zařízení, úkoly, dokument, 2 lidé, první PDF).
4. **Připravenost na kontrolu a měsíční „co jsme pro vás udělali“** (návrhy 4 a 26). Hodnota vidět každý den, ne až při kontrole.
5. **Mrazák v Kč** (návrh 22). Nejpřesvědčivější argument pro vyšší tarif.
6. **Denní souhrn s verdiktem a klidovým režimem** (návrh 8). Návyk, který udrží zákazníka, a zároveň připomínka, že aplikace pracuje.
7. **Placené funkce ukázat, ne schovat.** Ve Startu ukázat Mrazák a Lidé s ukázkovými daty a štítkem „Ukázka – v tarifu Provoz“ a jedním tlačítkem „Zkusit 30 dní“. Nezamykat uprostřed práce. Limit hlásit předem („Přidáváte 4. zaměstnance, Start má 3“).
8. **Nastavení → Předplatné:** tarif, počet aktivních zaměstnanců, faktury a nenápadný banner „Zkušební verze: zbývá 12 dní“ jen pro majitele.
9. **Odstranit demo prvky z placené verze** (návrh 24). „Poznámka k demu“ změnit na „Napište nám“ s odpovědí do 1 pracovního dne. U malých firem prodává podpora.
10. **Pozvat účetní** (návrh 19). Každá pozvaná účetní je potenciální partner s dalšími klienty.
11. **Přechod na nižší tarif bez ztráty dat:** záznamy jdou vždy číst a exportovat. Napsat to i do ceníku („Vaše záznamy pro kontrolu jsou vždy vaše“). Odstraňuje to největší obavu z nákupu.

## 6. Rizika a co ověřit
- **Ceny konkurence** (POS, HACCP aplikace, HR nástroje) jsou uvedené orientačně z paměti. Před zveřejněním ceníku ověřit aktuální ceníky 3–5 nejbližších alternativ a udělat 10–15 rozhovorů s majiteli: „za kolik je to levné / drahé / příliš drahé“.
- **Modul HR** se citlivými údaji (rodné číslo, exekuce, insolvence, pobyt) potřebuje smlouvu o zpracování údajů, šifrování, oprávnění a hosting v EU dřív, než se začne prodávat.
- **Více poboček** (návrh 7) je podmínka pro tarif Firma a slevu na další provozovnu. Do té doby prodávat jen podniky s jednou provozovnou.
- **Odesílání e-mailů a notifikací ze serveru** je podmínka hodnoty tarifu HACCP (denní souhrn). Demo je dnes posílá bez serveru.
