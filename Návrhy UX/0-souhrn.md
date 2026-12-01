# HACCP deník – úpravy UX podle rolí a monetizace (souhrn)

Revize z 1. 12. 2026. Aplikaci prošli tři oddělení „uživatelé“: řadový zaměstnanec, vedoucí pobočky a majitel. Navrhují jen úpravy a vylepšení toho, co už existuje, ne nové funkce. Podrobné rozbory s odkazy na řádky v `index.html` jsou v souborech:

- [1-zamestnanec.md](1-zamestnanec.md) – 26 návrhů a 22 drobností
- [2-vedouci-pobocky.md](2-vedouci-pobocky.md) – 23 návrhů a 20 drobností
- [3-majitel-a-monetizace.md](3-majitel-a-monetizace.md) – 27 návrhů, drobnosti, ceník a kanály prodeje

Nálezy označené ✔ jsem ověřil přímo v kódu.

---

## 1. Chyby, které je potřeba opravit hned (malé zásahy)

> **Stav:** opraveno 1. 12. 2026 (body 1–11 a z fáze A navíc 16px pole, kontrast, větší tlačítka na mobilu a ochrana rozepsaných formulářů). Výpis změn je v README.
>
> **Fáze B** hotová 1. 12. 2026: vědomé potvrzení teploty, přeměření za 30 minut, závady s autorem a časem uzavření (uzavírá i vedoucí), Vrátit v Mrazáku, vysvětlení nesplněných úkolů a dny „provozovna zavřená“, chyby přímo u polí.
>
> **Fáze C** hotová 1. 12. 2026: Dnes + Průvodce v jednom s částmi dne, hlavička v jednom řádku s menu ukázky, spodní lišta s odznaky, majitel 6 záložek (HACCP, Lidé, Kontrola, Nastavení), Přehled „Co je potřeba vyřešit“ pro majitele i vedoucího.
>
> **Fáze D** hotová 1. 12. 2026: uvítání ukázka / vlastní provozovna s průvodcem nastavením v 5 krocích, připravenost na kontrolu v %, balíček pro kontrolu (období, IČO a adresa, zařízení, zdravotní průkazy, podpis), mrazák v Kč, 30 dní v číslech, report s verdiktem a klidovým režimem, nová lednice rovnou do kontroly teplot.
>
> **Fáze E** hotová 1. 12. 2026: data patří pobočce, přepínač poboček u majitele se souhrnem všech poboček, zaměstnanci a vedoucí vidí svou pobočku, správa poboček v Nastavení, ukázková Kavárna Na Rohu.

| # | Co | Kde | Proč to vadí |
|---|---|---|---|
| ✔ 1 | **„+ Ze šablon“ v Úkolech otevře šablonu smlouvy.** `function tplForm` je v souboru dvakrát (ř. 1212 a 2730) a platí ta druhá. | Majitel → Úkoly | Je to první krok, který prázdný stav nového zákazníka doporučuje. |
| ✔ 2 | **Rozepsané teploty se ztratí.** Po uložení jednoho řádku `render()` vrátí ostatní řádky na předvolbu. Další „Uložit“ pak zapíše předvolbu, ne naměřenou hodnotu. | Dnes, karta teplot | Do HACCP záznamu se mohou dostat špatná čísla. |
| ✔ 3 | **„zrušit“ smaže záznam úplně a bez stopy**, i cizí a i odchylku teploty (`undo`, ř. 1570). | Dnes | Při kontrole je smazání bez stopy horší než chyba. Průvodce už umí „Opravit“ s auditní stopou. |
| 4 | **Na iPhonu chybí mínus u mrazáků** (`inputmode="decimal"` + `select()` při kliknutí do pole). Napsané „21“ se uloží jako +21 °C. | Teploty | Falešné odchylky a zmatek. |
| 5 | **Na iPhonu nejde napsat lomítko v čísle účtu a rodném čísle** (`inputmode="numeric"`), přitom kontrola lomítko vyžaduje. | Registrace, krok 2 | Nový zaměstnanec registraci nedokončí. |
| ✔ 6 | **Klepnutí na notifikaci přepne vedoucího do role Majitel** (`openTarget`, ř. 2941 a 2943). | Notifikace | S ostrým přihlášením povede na zakázanou stránku. |
| ✔ 7 | **Závada nahlášená z Průvodce se uloží jako „Majitel“** (`by: ui.role==='staff'?…:'owner'`). | Průvodce | Ve Záznamech pro kontrolu je chybný autor. |
| ✔ 8 | **Proškolení ve Záznamech a PDF počítá i pozvané a ukončené** (`db.employees`, ř. 1404). | Záznamy pro kontrolu | Inspektor uvidí „NEPOTVRZENO“ u lidí, kteří ještě nenastoupili. |
| 9 | **„Smazat“ zaměstnance** vedle „Upravit“ odstraní i mzdovou evidenci. | Detail zaměstnance | Odporuje zákonné době uchování; nechat jen „Ukončit spolupráci“. |
| 10 | Neúspěšné `save()` (plný localStorage – PDF a fotky v base64) se hlásí jako „Uloženo ✓“. | Všude | Tiché ztráty dat. |
| 11 | Mrtvý kód: `emp-invite`, `ob-start` a `ob-finish` jsou definované dvakrát. | — | Stejný typ chyby jako bod 1. |

---

## 2. Co chce každá role (hlavní myšlenka)

### Zaměstnanec – „rychle odklikat a nesplést se“
- **Sloučit Dnes a Průvodce do jedné obrazovky.** Nahoře „▶ Začít / Pokračovat“, pod tím úkoly po částech dne. Klepnutím na úkol se otevře krok přes celou obrazovku, „Zobrazit vše“ zůstane jako přepínač. Průvodce zmizí z přepínače rolí (role to není).
- **Rozdělit podle části dne** (Teď / Během dne / Večer). Ráno se nenabízí večerní měření a „Hotovo 6 z 16“ v 9:00 už nebude demotivovat.
- **Spodní navigace na mobilu** (Dnes · Mrazák · Školení · Tým · Já) a hlavička v jednom řádku. Demo nástroje (role, simulovaný den, poznámka) přesunout do jednoho menu.
- **Ergonomie pro mokré ruce:** písmo v polích 16 px (iPhone pak nepřibližuje stránku), tlačítka 48 px, kontrastnější okraje, `touch-action:manipulation`.
- **Vědomé potvrzení teploty:** předvolit poslední naměřenou hodnotu a tlačítko pojmenovat „Potvrdit 3,0 °C“, po úpravě „Uložit 3,5 °C“. Přidat „Uložit všechny (4)“.
- **Opravit místo zrušit, „Vrátit“ po akci v Mrazáku**, formulářová okna nezavírat klepnutím vedle.
- **Chyby u polí, ne v toastu na 2,4 s**, který navíc zakryje klávesnice.
- **Nahlášení závady rychlými volbami** (Nechladí / Teče / Nejde zapnout…) s předvyplněným zařízením, dostupné z každého kroku.
- **Registrace:** tykat všude, vysvětlit „prohlášení poplatníka“ apod. jednou větou, datum narození vyčíst z rodného čísla, koncept ukládat průběžně.

### Vedoucí pobočky – „za 30 vteřin vědět, co hoří“
- **Dostat Přehled** (dnes ho má jen majitel) a přestavět ho na seznam **„Co hoří“**: jedna věta a jedno tlačítko na řádek (otevřené závady, odchylky, úkoly po termínu, schvalování, mrazák, doklady, školení). Když nic nehoří, velké „✅ Vše v pořádku“.
- **Stav „Po termínu“:** směny dostanou „do kdy“ (Ráno do 10:00…), aby šlo poznat, že je tým pozadu.
- **Záznamy pro kontrolu i pro vedoucího.** Kontrola často přijde, když majitel na místě není. Přidat rychlé volby období.
- **Závady:** v Dnes ukazovat všechny otevřené, ne jen dnešní. Vedoucí je může uzavřít přes formulář místo `prompt()`, ukládá se kdo a kdy.
- **Můj tým rozšířit o provoz:** kdo je dnes ve směně, plnění, školení. Detail jako u majitele, bez mzdových údajů.
- **Schválení nového rovnou zařadí** do skupiny a nastaví oprávnění, s kontrolou zdravotního průkazu.
- **Vedoucí oprávnění** (úkoly a zařízení, směny, záznamy, uzavírání závad) a vedoucí může delegovat mrazákové oprávnění svým lidem.
- **Upozornění jen na vlastní tým a podle směny:** odchylku teploty dostane vedoucí, který je zrovna ve směně, ne jen majitel. Zástup může dělat i nevedoucí z téže pobočky.

### Majitel – „mít klid a vidět, za co platím“
- **Přehled s jedním verdiktem** („✅ Dnes v pořádku“ / „⚠ 3 věci k vyřešení“) a inbox akcí. Tabulku dne sbalit.
- **„Připravenost na kontrolu: 86 %“** spočítaná z existujících dat, s proklikem k nápravě.
- **Balíček pro kontrolu:** předvolby období, titulní blok s IČO a adresou, zařízení a limity, zdravotní průkazy, mrazák a šarže.
- **Navigace ze 7 záložek na 5 + Nastavení:** Přehled · HACCP (úkoly, zařízení, dokumenty, závady) · Mrazák · Lidé (tým, evidence, směny, školení, struktura) · Kontrola · ⚙ Nastavení (firma, účetní, šablony, číselníky, souhrn, předplatné).
- **První spuštění:** volba „Prohlédnout ukázku“ / „Nastavit moji provozovnu“ a průvodce v 5 krocích složený z existujících částí. Nová lednice se sama zařadí do kontroly teplot.
- **Mrazák v korunách:** hodnota zásob, vyhozeno tento měsíc, přes limit v Kč. Data i ceny už v aplikaci jsou.
- **Denní souhrn s verdiktem v předmětu a klidovým režimem** (chodí jen při problému). Měsíční karta „co pro vás aplikace udělala“.
- **Úkoly a zařízení s výsledky:** plnění za 30 dní, poslední teplota, trend k hranici limitu.
- **Jeden formulář „Upravit“ zaměstnance** místo dvou překrývajících se. Pozvat a nastavit účetní, papíry může odškrtávat i majitel, když účetní nemá.

---

## 3. Společná témata (shodla se na nich víc rolí)

1. **Více poboček.** Struktura firmy pobočky zná, ale zařízení, úkoly, záznamy a mrazák jsou jeden společný seznam. Vedoucí Kavárny vidí lednice Bistra. Je to podmínka pro dražší tarify (náročnost L).
2. **Přehled „Co hoří“ jako jedna komponenta** pro majitele (všechny pobočky) i vedoucího (svou pobočku).
3. **Mobil na prvním místě:** spodní lišta, odznaky s počty na záložkách, žádné `prompt()`/`confirm()`, větší dotykové plochy.
4. **Auditní stopa místo mazání:** Opravit, Vrátit, kdo a kdy uzavřel závadu, vysvětlení u nesplněných dnů („provozovna zavřená“).
5. **Výběry lidí jen z aktivních** (úkoly, školení, záznamy, zástup).
6. **Demo prvky oddělit od produktu** (přepínač rolí, simulovaný den, poznámka k demu, texty „V ostré verzi…“).

---

## 4. Doporučené pořadí

| Fáze | Obsah | Náročnost |
|---|---|---|
| **A – Opravy (týden)** | Chyby 1–11 z kapitoly 1, 16px pole, kontrast, chyby u polí, nezavírat formuláře klepnutím vedle | S |
| **B – Spolehlivost záznamů** | Opravit místo zrušit, Vrátit v Mrazáku, vědomé potvrzení teploty, závady s autorem a datem uzavření, vysvětlení nesplněných dnů | S–M |
| **C – Přestavba navigace** | Dnes + Průvodce v jednom, části dne, spodní lišta, 5 záložek majitele + Nastavení, Přehled „Co hoří“ pro majitele i vedoucího | M–L |
| **D – Hodnota a prodej** | První spuštění s průvodcem, připravenost na kontrolu, balíček pro kontrolu, mrazák v Kč, souhrn s verdiktem, měsíční karta | M |
| **E – Více poboček** | `branchId` u dat, přepínač poboček, souhrn poboček | L |

---

## 5. Monetizace (zkráceně – podrobně v [3-majitel-a-monetizace.md](3-majitel-a-monetizace.md))

**Model:** HACCP a Mrazák za provozovnu (počet lidí nebrzdí přidávání brigádníků), modul Lidé podle aktivních zaměstnanců, účetní nikdy neplatí.

| Tarif | Cena / měsíc (bez DPH) | Obsah |
|---|---|---|
| **Start** | 0 Kč natrvalo | 1 provozovna, 3 lidé, 5 zařízení, úkoly, teploty, závady, **PDF pro kontrolu vždy** |
| **HACCP** | 490 Kč / provozovna | bez limitů, směny, denní souhrn, školení, připravenost na kontrolu |
| **Provoz** | 690 Kč / provozovna | + Mrazák (QR, inventura, hodnota v Kč) |
| **Komplet** | 990 Kč / provozovna, 15 lidí v ceně, pak +25 Kč/os. | + Lidé (nástup odkazem, evidence, průkazy, smlouvy, účetní zdarma) |
| **Firma** | individuálně | 5+ poboček, centrální fakturace |

- Roční platba = 2 měsíce zdarma. Každá další provozovna −25 %.
- **30 dní Kompletu zdarma bez karty**, pak automaticky Start. Zákazník nic neztratí: záznamy jdou vždy číst a exportovat („vaše záznamy pro kontrolu jsou vždy vaše“).
- **Doplňkové příjmy:** QR štítky do mrazu (500 ks za 590–790 Kč, štítky navazují na číselnou řadu účtu), zavedení na klíč (1 990 Kč na dálku, 4 900 Kč na místě), provize od partnerů (HACCP plán od technologa, audit nanečisto, hygienické minimum online, právně ověřené šablony smluv).
- **Kanály podle priority:**
  1. Účetní kanceláře s klienty z gastra: přístup zdarma, přehled klientů, 15–20 % provize.
  2. Prodejci pokladen.
  3. Technologové HACCP.
  4. AHR ČR.
  5. Obsah (vzory k stažení, „PDF pro kontrolu za 10 s“).
  6. Doporučení.
  7. Ukázka na tabletu přímo v provozovně.
- **Úpravy v aplikaci kvůli konverzi:**
  - opravit „Ze šablon“,
  - rozcestí ukázka / vlastní provozovna,
  - karta „Nastavení 3/5“,
  - placené moduly ukazovat s ukázkovými daty, nezamykat je,
  - limity hlásit předem,
  - Nastavení → Předplatné,
  - „Poznámka k demu“ změnit na „Napište nám“,
  - pozvat účetní.

**Než se začne prodávat:**
- Ceny konkurence jsou orientační z paměti. Ověřit 3–5 ceníků a udělat 10–15 rozhovorů s majiteli.
- Modul Lidé potřebuje smlouvu o zpracování osobních údajů (GDPR), hosting v EU a šifrování (rodná čísla, exekuce).
- Denní souhrn potřebuje odesílání e-mailů ze serveru.
