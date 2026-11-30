# Štítky s QR kódy na vakuované suroviny (mrazák)

Problém: každý vak potřebuje vlastní unikátní QR kód, který vydrží mráz a vlhko. Načte se mobilem v aplikaci a teprve pak se vyplní, co ve vaku je.

## Rozhodnuto
- Předtištěné štítky s unikátními QR kódy, každý vak má svůj.
- Aplikace přijme jakýkoli QR kód s unikátním obsahem a použije ho jako číslo vaku. Na dodavateli štítků proto nezáleží a vybrat ho jde kdykoli později.
- Pod každým QR kódem bude krátké čitelné číslo (např. `M-0001`). Když kód na vaku nejde načíst (ošoupaný, namrzlý), číslo se zadá ručně.

## Postup
1. **Pilot / demo:** aplikace vygeneruje PDF s unikátními QR kódy a čísly. Tisk laserovou tiskárnou na arch samolepicích štítků A4, ideálně polyesterových, které vydrží mráz (papírové v mrazáku zvlhnou). Nic se neobjednává ve velkém a ukáže se, jestli to lidi v kuchyni opravdu používají.
2. **Ostrý provoz:** objednat roli ve stejném formátu (QR + číslo, mrazuvzdorné lepidlo) z tiskárny etiket na zakázku.

## Na co si dát pozor
- Lepidlo i tisk musí vydržet mráz a vlhko. Před objednáním celé role vyzkoušet pár kusů v mrazáku.

## Co existuje na trhu (průzkum 30. 11. 2026)
Jeden hotový produkt, který by byl zároveň QR + číslovaný + mrazuvzdorný, se nenašel:
- Číslované QR štítky na roli: např. [AirTrack od Barcodes Inc.](https://www.barcodesinc.com/airtrack/labels.htm/page=2/) (QR s číslem pod kódem, min. objednávka 10 000 ks, mrazuvzdornost neuvádějí).
- Mrazuvzdorné štítky bez kódů: např. [FreezerTAG](https://www.thomassci.com/Laboratory-Supplies/Labels/_/Permanent-Deep-Freeze-Labels-for-Thermal-Transfer-Printers-0-9-Inch-x-0-75-Inch) (−20 až −80 °C).
- Kombinaci vyrobí tiskárna etiket na zakázku, např. [HERMA](https://www.herma.com/label/solutions/logistics-and-transport/continuous-barcode-labels-box-id-label/) (role s po sobě jdoucími kódy). Lepidlo do mrazu ověřit u nich.

## Zvážená alternativa
Vlastní tiskárna štítků u vakuovačky (tisk na požádání, i s textem). Zatím odloženo, protože je to další zařízení navíc a čitelný text na vaku se teď neřeší.
