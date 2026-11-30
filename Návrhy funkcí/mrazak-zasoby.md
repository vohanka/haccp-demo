# Mrazák – evidence zavakuovaných surovin

Stav: dohodnuto 30. 11. 2026, první verze je v demu (záložka Mrazák).

## Problém
Do mrazáku se zapomíná, co v něm je. Musí se v něm pořád přehrabovat, číst data a poznávat, co je co. Inventura znamená všechno vyndat a převážit.

## Rozsah
- Evidují se **zavakuované vaky**, hlavně maso (typicky sous vide). Zelenina a volné suroviny bez QR zatím ne.
- Každý vak má **vlastní QR kód** z předtištěných štítků → viz [štítky](../Nápady%20řešení%20problémů/stitky-qr-mrazak.md).
- Načítá se **kamerou mobilu přímo v aplikaci**. Pod QR je krátké číslo, které jde zadat ručně, když kód nejde načíst.

## Typický postup v kuchyni
Závoz masa (např. 30 kg krkovice) → porcování → do pytle např. 10 porcí → ochucení → vakuování → sous vide → štítek → načíst → lednice → po pár dnech mrazák.

Vak se do aplikace dostane jedním ze dvou způsobů (každá hospoda si vybere svůj):
1. **Hned po vakuování / sous vide** → vak je „v lednici“, aplikace pak připomene přesun do mrazáku.
2. **Až při přesunu do mrazáku** → vak je rovnou „v mrazáku“, datum vakuování se zadá zpětně. Připomínka přesunu odpadá.

## Zadávání – várka
1. Jednou se vyplní **várka**:
   - surovina (číselník s našeptávačem, nová položka jde přidat rovnou),
   - ochucení (číselník s výběrem a filtrem),
   - datum vakuování (předvyplněno dnes, jde změnit zpětně),
   - sous vide ano/ne; po „ano“ nepovinně teplota a čas,
   - kam se vak ukládá: konkrétní lednice / mrazák (zařízení z aplikace),
   - nepovinně dodavatel a šarže.
2. Pak se **vaky načítají jeden po druhém**. U každého porce nebo váha – vyplní, co chce ten, kdo vak zadává (jednotka kg nebo ks, předvybrané kg).

## Životní cyklus vaku
- **V lednici** → po N dnech připomínka „přesunout do mrazáku“. N se nastavuje **u suroviny v číselníku**.
- **V mrazáku** → po M měsících upozornění (viz níže).
- **Vyndání** (načíst QR) → volba:
  - rozmrazuje se (přesune se do lednice a hlídá se, jak dlouho se rozmrazuje),
  - spotřebováno,
  - vyhozeno + důvod.
- Kód spotřebovaného vaku se znovu nepoužívá. S novým vakem přijde nový štítek.

## Přehled
- Obsah každé lednice a mrazáku seskupený podle surovin, např. *Krkovice BBQ sous vide – 10 vaků, 100 porcí, vakuováno 25. 11.*
- Po rozkliknutí jednotlivé vaky s číslem, datem a gramáží nebo porcemi. Nejstarší nahoře.
- Lednic a mrazáků může být hodně. Jsou to zařízení dané provozovny (stejná jako u kontroly teplot).

## Inventura
- PDF seznam obsahu (navazuje na stávající PDF záznamů).
- **Volby před generováním**: které mrazáky a lednice, s cenami a hodnotou v Kč ano/ne. Cena je nepovinná a zadává se u suroviny v číselníku.

## Upozornění
- Vaky v mrazáku déle než M měsíců → první notifikace v den, kdy vak limit překročí, pak každý 1. den v měsíci.
- Tlačítko **Vím o tom** upozornění na dané vaky ztlumí (v aplikaci i přímo v notifikaci). Ztlumené vaky zůstanou v přehledu vidět a jde je zapnout znovu.
- M se nastavuje u suroviny, výchozí 3 měsíce, mění ho majitel. Notifikaci dostane majitel a zaměstnanci s právem spravovat mrazák.

## Práva
Majitel přiděluje práva jednotlivým zaměstnancům:
- zadávat a vyndávat vaky,
- upravovat číselníky (surovin, ochucení),
- vidět ceny a generovat inventuru.

## Na co si dát pozor
- **Vyndání se musí načíst.** Když ho lidi dělat nebudou, přehled neodpovídá skutečnosti a celé to ztratí smysl. Proto vyndání na jedno klepnutí, bez zbytečného potvrzování.
- **Štítky** musí vydržet mráz a vlhko. Předem vyzkoušet pár kusů v mrazáku.
- **Demo běží jen na jednom telefonu** (data v prohlížeči). Sdílení mezi telefony (kuchař zadá vak, majitel ho vidí) potřebuje server – to je až ostrá verze.
- **Více provozoven:** demo má jednu provozovnu. Zařízení i obsah mrazáků se budou vést per provozovna.
- **Skenování na iPhonu:** v prohlížeči je potřeba přibalit knihovnu pro čtení QR (jako u PDF) a stránka musí běžet přes HTTPS.
