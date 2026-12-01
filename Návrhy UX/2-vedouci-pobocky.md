# HACCP deník – pohled vedoucího pobočky (provozní, šéfkuchař, vedoucí směny)

Prošel jsem `index.html` (všechny části, které se týkají vedoucího: `tabsFor`, `viewToday`, `viewTeam`, `canLead`/`isMgr`/`reportsOf`, `delegForm`, `can()`/`PERMS`, `viewStock`/`stockNudge`/`stockNotifs`, `viewDash`, `viewRecords`, `notifSamples`/`openTarget`, `hrNotifs`, závady) a `README.md` a `Návrhy funkcí/zamestnanci-smeny.md`.

## Jak to dnes vedoucí zažívá (stručně)

Vedoucí je v aplikaci obyčejný „Zaměstnanec“ s jednou záložkou navíc. Ráno otevře **Dnes** (`viewToday`, ř. 890) a vidí jen **svoje** úkoly. Jak je na tom zbytek směny, zjistí jen zaškrtnutím „zobrazit i úkoly kolegů“ (ř. 900). Teploty mimo limit, otevřené závady ze včerejška, nesplněné úkoly, chybějící školení a celý týdenní graf má jen **Majitel** v Přehledu (`TABS.owner`, ř. 853–854). **Můj tým** (`viewTeam`, ř. 2640) je čistě personální: schvalování, kontakty a doklady. Neřeší provoz (kdo je dnes na směně, kdo co nesplnil). Když přijde kontrola hygieny a majitel tam není, vedoucí **nevytiskne Záznamy pro kontrolu**. Na tohle všechno potřebuje majitele.

Za 30 vteřin se tak vedoucí dozví jen to, co má udělat on sám. Hlavní cíl celé sady návrhů je, aby se dozvěděl, **co hoří na celé pobočce**.

---

## Návrhy seřazené podle priority

### 1. Přehled i pro vedoucího, přestavěný na „Co hoří“
- **Problém:** `viewDash` (ř. 1108) má jen majitel. Přehled je navíc poskládaný pro PC: 4 čísla bez prokliku, pod nimi karty a nakonec dlouhá tabulka „Úkoly dne“ (ř. 1135) se všemi výskyty (jen teploty dávají 4 zařízení × 2 směny). Na mobilu to znamená dlouhé rolování, než člověk zjistí, jestli je něco špatně. Vedoucí přitom potřebuje přesně tohle, jen pro svou pobočku.
- **Řešení:** Pro `canLead(ui.me)` přidat do `tabsFor` (ř. 2758) jako **první** záložku „Přehled“, která použije `viewDash`. Horní část Přehledu přestavět na jeden **seřazený seznam „Co hoří“**. Každý řádek má jednu větu a jedno tlačítko:
  1. 🔴 Otevřené závady (`db.issues` bez `solution`) → **Doplnit řešení**
  2. 🔴 Odchylky teplot dnes (`stat(o)==='dev'`) → **Detail** (nápravné opatření, kdo zapsal)
  3. 🟠 Úkoly po termínu (viz návrh 7) → **Ukázat**, nebo **Udělám** (otevře řádek jako v Dnes)
  4. 🟠 Čeká na schválení (jen `reportsOf`) → **Zkontrolovat** (otevře `team-open`)
  5. 🟠 Mrazák (`stockAlerts()`) → **Otevřít Mrazák**
  6. 🟡 Doklady končí (`hrAlerts(reportsOf…)`) → **Detail**
  7. 🟡 Nepotvrzené školení → jméno člověka (proklik)

  Když je vše v pořádku, Přehled ukáže velké „✅ Na pobočce je vše v pořádku“ a pod tím průběh dne. Čtyři statistiky (ř. 1124–1129) mají sloužit jako filtry: klik na „odchylek teploty“ vyfiltruje tabulku níž. Týdenní graf a tabulku sbalit pod `<details>`.
- **Náčrt ranního pohledu (mobil):**
  ```
  Bistro U Lípy · út 1. 12.        Ve směně: Petr, Lucie (Sk. A), Tomáš
  ┌ Co hoří (3) ───────────────────────────────────────────┐
  │ 🔴 Výrobník ledu – otevřená závada 2 dny   [Vyřešit]   │
  │ 🟠 Ranní teploty: 2 ze 4 nezapsané          [Ukázat]    │
  │ 🟠 Kateřina H. čeká na schválení            [Zkontrolovat]│
  └────────────────────────────────────────────────────────┘
  Ráno 6/8 ▓▓▓▓▓▓░░  Během dne 1/3 ▓▓░░  Večer 0/8 (od 20:00)
  ▸ Mrazák: 3 vaky přesunout   ▸ Týden   ▸ Všechny úkoly dne
  ```
- **Dopad:** vysoký · **Náročnost:** M

### 2. Klepnutí na notifikaci hodí vedoucího do role Majitel
- **Problém:** `openTarget` (ř. 2938) nastaví u `'dash'` a `'people'` natvrdo `ui.role='owner'` (ř. 2941, 2943). Upozornění „Nový zaměstnanec čeká na schválení“ a „Končí zdravotní průkaz“ (`hrNotifs`, ř. 2748–2750, „pro: majitel a vedoucí“) tak vedoucího přepnou do majitelského pohledu. V ostré verzi s přihlášením by tam skončil na prázdné nebo zakázané stránce.
- **Řešení:** Cílovou obrazovku vybírat podle role adresáta. Vedoucí (`canLead`) u `people` dostane `ui.role='staff'; ui.tab.staff='team'`, u `dash` Přehled z návrhu 1 a zaměstnanec u `dash` záložku Dnes. Do `data` notifikace přidat `forRole`.
- **Dopad:** vysoký · **Náročnost:** S

### 3. Závady: vidět všechny otevřené a vedoucí je může uzavřít
- **Problém:**
  - V Dnes jsou jen závady s datem dnes: `db.issues.filter(i=>i.date===d)` (ř. 918). Závadu nahlášenou včera vedoucí na směně nevidí, i když pořád trvá.
  - „Doplnit řešení“ je jen v Přehledu majitele (`issueHtml(i,true)`, ř. 1130) a jde přes `prompt()` (`issue-solve`, ř. 1582). Na mobilu je to nepoužitelné a neukládá se, **kdo a kdy** závadu uzavřel. Při kontrole to přitom zajímá jako první.
  - Karta závad je v Dnes až úplně dole.
- **Řešení:**
  - V Dnes (a v Přehledu vedoucího) ukazovat **všechny otevřené** závady nahoře a každou se stářím („otevřená 3 dny“).
  - Pro `canLead` povolit `ownerActions`.
  - `issue-solve` přepsat na dialog (textarea plus nepovinná volba „zařízení zase funguje“) a ukládat `solvedBy`, `solvedAt`. Obojí vypsat v `issueHtml` a ve Záznamech pro kontrolu (ř. 1401–1402).
- **Dopad:** vysoký · **Náročnost:** S–M

### 4. Záznamy pro kontrolu přístupné vedoucímu
- **Problém:** `viewRecords` (ř. 1382) je jen v `TABS.owner`. Kontrola hygieny často přijde, když majitel není na místě. Vedoucí pak nevytiskne a nepošle záznamy, i když PDF (`rec-pdf`) i tisk už existují.
- **Řešení:** `canLead` (nebo nové oprávnění `records`, viz návrh 12) přidá záložku „Záznamy“, jen ke čtení a s PDF a tiskem. Na mobilu ji schovat do „Víc“ (návrh 6). Přidat rychlé volby období „7 dní / 30 dní / tento měsíc“ vedle `rec-from`/`rec-to` (ř. 1388–1389). Kontrola obvykle chce měsíc a datumová pole na mobilu jsou pomalá.
- **Dopad:** vysoký · **Náročnost:** S

### 5. Teplota mimo limit se dozví vedoucí na směně, ne jen majitel
- **Problém:** Notifikace `temp` má `who:'majitel'` a `open:'dash'` (ř. 2885–2886). Ten, kdo může hned zasáhnout (vedoucí na place), se o odchylce nedozví. Texty v aplikaci to potvrzují: „majitel uvidí otevřenou závadu“ (ř. 963, 1574) a toast „Uloženo – majitel uvidí otevřenou závadu“ (ř. 1559).
- **Řešení:** Odchylku a nově otevřenou závadu posílat **vedoucímu pobočky, který je dnes ve směně** (`onShift`, a když nikdo nemá směnu, tak všem `isMgr` na pobočce) a majiteli. Upravit texty na „vedoucí a majitel uvidí…“. Notifikace otevře Přehled vedoucího (návrh 1) nebo přímo detail odchylky.
- **Dopad:** vysoký · **Náročnost:** S

### 6. Navigace vedoucího: pořadí, odznaky s počty, mobilní lišta
- **Problém:** Vedoucí má záložky Dnes · Mrazák · Školení · Můj tým · Profil a kontakty (`tabsFor`, ř. 2760). Po rozšíření z návrhů 1, 4, 10 a 11 jich bude 7 a víc. Na mobilu je lišta jen vodorovně rolovací (`.tabs-in{overflow-x:auto}`, ř. 44), takže polovina záložek není vidět. Žádná záložka neukazuje, že se v ní něco děje: `nbadge` je jen v podzáložce Evidence u majitele (ř. 2413).
- **Řešení:**
  - Pořadí pro vedoucího: **Přehled · Moje úkoly · Tým · Mrazák · Víc** (Víc = Školení, Záznamy, Úkoly a zařízení, Profil).
  - Na šířce ≤ 640 px (`@media`, ř. 437) dát záložky jako spodní lištu s ikonami.
  - Na záložky dát odznaky: Tým = počet čekajících na schválení plus doklady, Mrazák = `move+thaw+old`, Přehled = počet položek v „Co hoří“.
- **Dopad:** vysoký · **Náročnost:** M

### 7. Úkoly „po termínu“ během dne (Ráno vs. Večer)
- **Problém:** `stat()` (ř. 833) zná pro dnešek jen „Čeká“. Rozdíl nastane až další den, kdy je úkol „Nesplněno“. Ranní teploty nezapsané ve 13:00 jsou proto stejně šedé jako večerní, které se dělat teprve budou. Přehled ukazuje „zbývá udělat 14“ (ř. 1126), což nic neříká: vedoucí neví, jestli je pozadu.
- **Řešení:** Ke směnám dát výchozí „do kdy“, třeba Ráno do 10:00, Během dne do 18:00, Večer do zavírací doby. Zatím stačí konstanta vedle `SLOT_RANK` (ř. 974), později pole v `taskForm`. Nový stav `late` = „Po termínu“ (oranžový) a počítat ho v Přehledu i v „Co hoří“. Do Přehledu dát průběh **po směnách** (Ráno 6/8, Večer 0/8 „od 20:00“) místo jednoho čísla.
- **Dopad:** vysoký · **Náročnost:** M

### 8. „Zrušit“ záznam smí kdokoli, i cizí a i odchylku
- **Problém:** V `rowHtml` (ř. 937) má každý hotový řádek odkaz „zrušit“. Akce `undo` (ř. 1570) záznam **natrvalo smaže** bez stopy. S „zobrazit i úkoly kolegů“ tak brigádník smaže kolegův zápis 8,4 °C i s nápravným opatřením. Pro kontrolu je to riziko, protože hint v Záznamech slibuje, že „nejde nic dopsat zpětně“ (ř. 1394). Vedoucí to pozná, až když něco chybí.
- **Řešení:** „Zrušit“ ponechat jen u vlastního záznamu, a to do X minut. Jinak (a u vedoucího vždy) nabízet **„Opravit“** přes existující `replaceRec` (ř. 992), který už ukládá `editedBy/editedTime` a v záznamech ukazuje „Opraveno HH:MM“. Odchylky teplot nemazat vůbec, jen opravovat.
- **Dopad:** vysoký · **Náročnost:** S

### 9. Můj tým: přidat provoz, ne jen evidenci
- **Problém:** `viewTeam` (ř. 2640) ukazuje u aktivních lidí jen `contactRow` (jméno a telefon, ř. 2649). Chybí, kdo je **dnes ve směně**, kolik má splněno, jestli má potvrzená školení a chybějící papíry. Čekající a pozvaní přitom mají bohatší `hrRow` (ř. 2647–2648), což je nekonzistentní. Detail člověka (`team-open`, ř. 2817) je jen karta Evidence. Majitelův `viewPerson` (ř. 1298) s aktivitou za 7 dní vedoucí nemá.
- **Řešení:**
  - Rozdělit Můj tým na podzáložky jako u majitele (`pplHead`): **Dnes** (karty `pcard` z `viewPeople` ř. 2424–2435 filtrované na `reportsOf`, nahoře „Ve směně“ a „Volno“ podle `onShift`) a **Evidence** (současný obsah).
  - Řádek aktivního člena přes `hrRow` plus `grpTag` a `trTags`.
  - Detail = `viewPerson` v režimu `mgr` (bez Smazat, bez údajů pro mzdy, které `hrPersonCard` v režimu `mgr` už skrývá).
- **Dopad:** vysoký · **Náročnost:** M

### 10. Schválení nového rovnou dokončí zařazení (skupina, oprávnění, kontrola)
- **Problém:** `hr-approve` (ř. 2787) jen přepne stav na aktivní. Nový člověk má `groupId:null` (ř. 2771), takže podle hintu v `groupsCard` „vidí všechny společné úkoly každý den“ (ř. 1277). Zařadit ho do skupiny vedoucí nemůže (`empForm` a `groupsCard` jsou jen u majitele). Dialog navíc neupozorní, že člověk nemá zdravotní průkaz (`health.has===false`, ř. 2345), což je v gastru před nástupem nutnost.
- **Řešení:** Tlačítko „✓ Schválit“ otevře krátký dialog: kontrolní body (✓ školení potvrzena, ⚠ zdravotní průkaz chybí, nebo platí do …), **Skupina (směny)** (stejný select jako v `empForm`, ř. 2857) a oprávnění k mrazáku (jen ta, která má sám vedoucí). Pak „Schválit a zařadit“.
- **Dopad:** vysoký · **Náročnost:** S–M

### 11. Skupiny a směny: vedoucí je vidí a smí upravit pro svůj tým
- **Problém:** `groupsCard` a `grpForm` (ř. 1268, 1279) jsou jen v Zaměstnancích u majitele. Vedoucí neví, kdo má tento týden dlouhý nebo krátký týden, a když někoho přeřadí na záskok, musí volat majiteli. Text zástupu přitom slibuje „…a později rozpis směn“ (ř. 2498) a návrh `zamestnanci-smeny.md` ř. 20 říká „Majitel a manažer vidí celý rozpis“.
- **Řešení:** Kartu `groupsCard` ukázat v Můj tým → Dnes (jen ke čtení s `rosterStrip`). S oprávněním „Směny“ (návrh 12) půjde upravit skupiny, ve kterých jsou jeho lidé. Ve výpisu členů skupiny ukazovat i pozici (`posName`). Dnes jsou dvě paralelní struktury, skupiny podle směn a pozice podle struktury firmy, a vedoucí z nich nepozná, že Jana (sál) je ve Skupině B s kuchaři.
- **Dopad:** střední · **Náročnost:** M

### 12. Oprávnění: přidat vedoucí práva a delegovat mrazák
- **Problém:**
  - `PERMS` (ř. 1767) obsahuje jen tři mrazákové volby. `can()` (ř. 1793) mimo majitele zná jen `e.perms` a vedoucí pozici (`canLead`) neřeší vůbec.
  - Oprávnění mění jen majitel (`emp-edit` ve `viewPerson`, ř. 1312), takže vedoucí nedá novému kuchaři právo skenovat vaky.
  - Text u mrazáku „oprávnění dává majitel“ (ř. 1837, 1910).
- **Řešení:**
  - Rozšířit `PERMS` o skupinu „Vedení pobočky“: *Úkoly a zařízení*, *Směny a skupiny*, *Záznamy pro kontrolu*, *Uzavírat závady*. U vedoucí pozice budou ve výchozím stavu zapnuté, majitel je může vypnout.
  - Vedoucí smí svým lidem (`reportsOf`) zapnout nebo vypnout oprávnění, která má sám.
  - Upravit texty na „oprávnění dává majitel nebo tvůj vedoucí“.
- **Dopad:** střední až vysoký · **Náročnost:** M

### 13. Úkoly a zařízení: vedoucí může dočasně vypnout nebo přeřadit
- **Problém:** `viewTasks` a `viewDevices` (ř. 1171, 1220) jsou jen u majitele. Typické situace: rozbije se fritéza, a „Čištění fritézy“ pak týden svítí jako nesplněné. Nebo je Tomáš nemocný a „Úklid provozovny“ má přidělený napevno (`t7.assignee:'e3'`, ř. 605). Vedoucí to nevyřeší a v reportu pak straší nesplněné úkoly.
- **Řešení:** S oprávněním „Úkoly a zařízení“ ukázat vedoucímu existující obrazovky Úkoly a Zařízení. Minimum je přepínač „aktivní“ (`task-active`, ř. 1734) a změna „Kdo to dělá“. Mazání úkolů nechat majiteli. Seznam „Konkrétní člověk“ v `taskForm` (ř. 1206) omezit na aktivní lidi (dnes nabízí i pozvané a ukončené).
- **Dopad:** střední · **Náročnost:** M

### 14. Upozornění pro vedoucího: jen na jeho tým a podle směny
- **Problém:**
  - `hrNotifs` (ř. 2746) bere `pend` a `hrAlerts(actives())` z **celé firmy** a vybírá jen první položku (`pend[0]`, `al[0]`). Vedoucí sálu tak dostane „končí zdravotní průkaz“ kuchaře z jiné větve.
  - Mrazák jde „majiteli a správcům mrazáku“ (ř. 2230–2237). Správce = kdokoli s `perms.stock` (ř. 1794), takže upozornění dostane i ten, kdo je na dovolené (Petr má zástup, ř. 777) nebo dnes nemá směnu.
  - Hint u `empForm` to spojuje napevno: „Kdo může zadávat vaky, dostává i upozornění“ (ř. 2859).
- **Řešení:** Adresáty počítat přes `reportsOf(eid)`. Personální upozornění shrnout („2 čekají na schválení, 1 průkaz končí“). Mrazákové upozornění posílat správcům, kteří **jsou ve směně** a nemají aktivní zástup (`db.hr.deleg` s `from`). Když nikdo takový není, dostane ho vedoucí pobočky. Oddělit oprávnění „smí zadávat vaky“ od „dostává upozornění na mrazák“, jinak upozornění dostane každý brigádník se skenerem.
- **Dopad:** střední · **Náročnost:** M

### 15. Konec směny a denní report i vedoucímu
- **Problém:** „⏰ Za hodinu končí směna“ dostane jen zaměstnanec a jen o svých úkolech (ř. 2883). „📊 Včera splněno…“ (ř. 2889) a denní report („Komu: majitel provozovny“, ř. 1146 a 1154) jdou jen majiteli. Vedoucí se o nesplněných úkolech týmu dozví až ráno od majitele.
- **Řešení:** Vedoucímu ve směně poslat hodinu před koncem „Tým má nesplněno 3: Úklid WC (večer), …“ s otevřením Přehledu. Denní report posílat i vedoucím pobočky. V náhledu reportu ukázat seznam příjemců a tlačítko „Denní report“ dát i do Přehledu vedoucího.
- **Dopad:** střední · **Náročnost:** S

### 16. Školení: vedoucí vidí, kdo z jeho lidí nepotvrdil
- **Problém:** Školení vidí vedoucí jen pro sebe (`viewTrainingStaff`, ř. 1096). V Přehledu majitele je „Chybí potvrzení školení“ (ř. 1113 a 1133) jako plochý seznam *osoba × dokument* bez prokliku. Při 10 lidech a 3 dokumentech to je 30 řádků.
- **Řešení:** V Můj tým (a v „Co hoří“) seskupit podle člověka: „Tomáš – chybí 2 (HACCP, BOZP)“ s proklikem na detail. Ve Školení u vedoucího ukázat řádek „Tvůj tým: potvrdilo 4 z 6“ s rozbalením.
- **Dopad:** střední · **Náročnost:** S

### 17. Proškolení ve Záznamech pro kontrolu počítá i pozvané a ukončené
- **Problém:** Tabulka „Proškolení zaměstnanců“ ve `viewRecords` bere `db.employees` (ř. 1404), tedy i pozvaného Adama Beneše (nástup za 10 dní), čekající Kateřinu a ukončené. Do PDF pro hygienu tak jdou řádky „nepotvrzeno“ za lidi, kteří ještě (nebo už) nepracují. Totéž platí pro „Potvrdilo n z db.employees.length“ ve Školení (ř. 1342–1345). Přehled přitom správně bere `actives()` (ř. 1113).
- **Řešení:** Brát lidi, kteří byli aktivní ve zvoleném období (`hr.start ≤ to` a ne `archived` před `from`). U ukončených ukázat poslední den.
- **Dopad:** střední (u kontroly vysoký) · **Náročnost:** S

### 18. Zástup: zastoupit může i nevedoucí a nepřítomný to vidí
- **Problém:**
  - `delegForm` nabízí jako zástup jen jiné vedoucí: `others=actives().filter(x=>…isMgr(x.id))` (ř. 2496). V gastru ale šéfkuchaře na dovolené typicky zastoupí zkušený kuchař, ne provozní z jiné pobočky.
  - Seznam ukazuje jen `posName` bez pobočky (ř. 2500), takže dvě „Provozní“ (Bistro, Kavárna) jsou k nerozeznání.
  - Ten, kdo zástup předal (Petr), nikde nevidí „Máš zástup: Jana do 7. 12.“ a dál dostává schvalování i upozornění (`canLead` zůstává true přes `isMgr`).
- **Řešení:**
  - Nabízet aktivní lidi z **téže pobočky** (`branchOf`), vedoucí nahoře, a v seznamu ukazovat `posFull`.
  - Nepřítomnému ukázat v Můj tým lištu „Zastupuje tě Jana do …  [Zrušit]“ a během zástupu mu nechodí personální upozornění.
  - Majiteli zobrazit aktivní zástupy v Přehledu (dnes jsou vidět jen ve stromu, ř. 2463).
- **Dopad:** střední · **Náročnost:** S–M

### 19. Více poboček: HACCP data patří pobočce
- **Problém:** Struktura firmy má dvě pobočky (Bistro U Lípy, Kavárna Na Rohu, ř. 764 a 772), ale zařízení, úkoly, záznamy, závady i mrazák jsou jeden společný seznam pro `db.business` (ř. 580). Provozní Kavárny by viděl lednice a úkoly Bistra. Hlavička majitele ukazuje „Provozovna Bistro U Lípy“ (ř. 861) a `goto-day`/Přehled nadpis `db.business.name` (ř. 1122). Pro prodej firmám s více provozovnami je to zásadní.
- **Řešení:**
  - Zařízením, úkolům, skupinám, závadám a vakům přidat `branchId` (uzel `kind:'branch'`).
  - Vedoucí vidí jen svou pobočku (`branchOf(me.posId)`). Majitel dostane v hlavičce přepínač pobočky a volbu „Všechny pobočky“.
  - Přehled majitele pro „Všechny“ = jeden řádek na pobočku (splněno, odchylky, závady, Co hoří) s proklikem.
  - Záznamy pro kontrolu vždy za jednu pobočku (kontrola chodí na provozovnu).
- **Dopad:** vysoký (prodej) · **Náročnost:** L

### 20. Mrazák u vedoucího
- **Problém:**
  - Upozornění „❄ Mrazák – potřebuje tvoji pozornost“ v Dnes se ukáže jen s `can('stock')` (ř. 903). Vedoucí bez tohoto oprávnění neví, že se rozmrazuje maso, které se má dnes spotřebovat.
  - „🔕 Vím o tom“ (`muteBtn`, ř. 1810) smí kdokoli s `perms.stock`, tedy i brigádník. Tím ztlumí upozornění majiteli i vedoucímu.
  - Limit „V mrazáku nejdéle“ mění jen majitel (ř. 2205 a 2217), i když je to typicky rozhodnutí šéfkuchaře.
- **Řešení:** Upozornění na mrazák ukazovat všem vedoucím pobočky. „Vím o tom“ omezit na vedoucí a správce s oprávněním „Upravovat číselníky“ a v potvrzení napsat, komu přestanou chodit upozornění. Limit mrazáku povolit i vedoucímu s oprávněním `catalog`.
- **Dopad:** střední · **Náročnost:** S

### 21. Tabulka „Úkoly dne“ se na mobilu nedá číst
- **Problém:** Tabulka v Přehledu (ř. 1135–1138) má 6 sloupců a řádek za každý výskyt. Na telefonu se roluje do stran a hotové a problémové řádky jsou promíchané podle pořadí úkolů.
- **Řešení:** Na úzkém displeji vykreslit seznam seskupený podle úkolu (jako `viewToday`), s počtem „6/8“ a rozbalením. Řadit problémy (odchylka, po termínu, neúplné) nahoru a hotové sbalit. Řádek s odchylkou rovnou ukáže nápravné opatření.
- **Dopad:** střední · **Náročnost:** M

### 22. Moje úkoly u vedoucího: přepínač „celá směna“
- **Problém:** Zaškrtávátko „zobrazit i úkoly kolegů“ (ř. 900) mají všichni zaměstnanci. U vedoucího je to jediný pohled na celou směnu, jenže míchá jeho úkoly s cizími a mění horní progress („Hotovo x z všech“).
- **Řešení:** U `canLead` nahradit zaškrtávátko segmentem **Moje | Celá směna**. Ve „Celá směna“ ukázat u každého úkolu, komu patří (`assigneeLabel`), a nesplněné po termínu nahoře. Pro ostatní zaměstnance zaškrtávátko nechat, nebo ho schovat (zbytečně láká mazat cizí záznamy, viz návrh 8).
- **Dopad:** střední · **Náročnost:** S

### 23. Průvodce zapisuje závady jako „Majitel“
- **Problém:** Závada nahlášená v Průvodci (`issue-new` na ř. 1090) a závada vzniklá ze „zavolaný servis“ v Průvodci se uloží s `by: ui.role==='staff'?ui.me:'owner'` (ř. 1558 a 1579). V roli `walk` je to tedy „Majitel“. Ve Záznamech pro kontrolu pak stojí „nahlásil(a) Majitel“, což je chybný údaj.
- **Řešení:** Použít `whoAmI()` (ř. 1792) a doplnit do něj i roli `walk` (ta vrací `ui.me`, tedy funguje správně).
- **Dopad:** střední (správnost záznamů) · **Náročnost:** S

---

## Drobnosti

- **Čekající registrace** (`viewPendingMe`, ř. 2617): text „tvůj vedoucí (${posName(e)})“ vypíše **vlastní pozici** zaměstnance („tvůj vedoucí (Hosteska)“). Má tam být nejbližší nadřízená `mgr` pozice a jméno, např. „Jana Dvořáková – Vedoucí směny“.
- **Demo text v čekající registraci** (ř. 2618) radí schválit jen přes Majitele. Doplnit „nebo jako vedoucí Jana → Můj tým“.
- **Texty o závadách** „majitel uvidí otevřenou závadu“ (ř. 963, 1559, 1574) změnit na „vedoucí a majitel“.
- **Texty o oprávnění k mrazáku** „oprávnění dává majitel“ / „komu to majitel povolil“ (ř. 1837, 1910) doplnit o vedoucího.
- **`issue-solve`** (ř. 1582) používá `prompt()`. Viz návrh 3; i bez něj aspoň nepřijmout prázdné řešení tiše.
- **Stáří závady** v `issueHtml` (ř. 966): přidat „otevřená X dní“. Teď je tam jen datum a čas.
- **Graf 7 dní v Přehledu** (ř. 1118): sloupec jen s `title`. Klik by měl nastavit `ui.date` na ten den, jako to umí `goto-day` u úkolů (ř. 1609).
- **Toast `goto-day`** „Přepni nahoře na Zaměstnanec a uvidíš checklist“ (ř. 1609) nedává smysl v Přehledu vedoucího.
- **Náhled denního reportu**: „Komu: majitel provozovny“ (ř. 1146) má ukázat skutečné příjemce.
- **`delegForm`** (ř. 2501): nekontroluje překryv s existujícím zástupem. Výchozí „Od“ by u vedoucího mělo být zítra, ne dnes.
- **`taskForm`** (ř. 1206): v seznamu „Konkrétní člověk“ jsou i pozvaní, čekající a ukončení. Nabízet jen `actives()`.
- **`viewTrainingOwner`** (ř. 1342–1345): štítky a „Potvrdilo n z …“ počítají všechny záznamy v `db.employees` (viz návrh 17).
- **`hrNotifs`** (ř. 2748–2750) ukazuje jen první čekající nebo první doklad. Do těla dát počet („a další 2“).
- **Můj tým** (ř. 2649): aktivní členové jsou `contactRow`, čekající `hrRow`. Sjednotit, aby i u aktivních byly vidět ⚠ doklady a 📄 chybějící papíry.
- **Hint v Můj tým** „Údaje pro mzdy vidí jen majitel a účetní“ (ř. 2650) přesunout do detailu člověka. V seznamu jen zabírá místo na mobilu.
- **Hlavička majitele** „Provozovna Bistro U Lípy“ (ř. 861) při dvou pobočkách ve struktuře mate (viz návrh 19).
- **Záznamy pro kontrolu**: chybí filtr podle zařízení. Kontrola se často ptá „ukažte mi lednici na baru za měsíc“. Stačí další `<select>` vedle `rec-filter` (ř. 1390).
- **„Smazat vak (zadaný omylem)“** (ř. 1913) má jen majitel. Vedoucímu s `catalog` povolit aspoň v den zadání, jinak se chyby ze skenování hromadí.
- **Přehled bez tlačítka „Otevřít“ u položek**: `hrNudge` má tlačítko „Otevřít evidenci“ s akcí `ppl-go` (ř. 2742 a 2767), která přepíná na majitelskou záložku. Při použití u vedoucího ji nasměrovat na `team`.
- **Graf v Přehledu**: dnešní sloupec je zelený, i když nic není hotové (`dd>=REAL_TODAY&&i===0`, ř. 1119). Vedoucí by čekal barvu podle „po termínu“ (návrh 7).
