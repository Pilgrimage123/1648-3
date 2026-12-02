# Mise 5: Zvon a čočka (Klementinum, 28. září 1648) — Taktický návrh

## 1. Historické a taktické zasazení

- **Datum a čas**: 28. září 1648, Noc na sv. Václava (`weather: "clear"`, `fogOfWarEnabled: true`).
- **Místo**: Jezuitská kolej **Klementinum** na Starém Městě pražském — třípatrový komplex kolem otevřeného dvora (**Vertikální světlík**):
  - **P0 (`y = 0`)**: Severní průlom z Křižovnické ulice (`z: 5..8`), klenutý křížový ambit (`x: 7..16, z: 9..17`), otevřený dlážděný dvůr (`x: 9..14, z: 11..15`), a uzavřená **Jezuitská tiskárna** v jižním křídle (`x: 7..16, z: 18..22`) se dvěma tiskařskými lisy (`PRESS_A`, `PRESS_B`) a třemi dveřmi (`klem-print-west`, `klem-print-east`, `klem-print-south`).
  - **P1 (`y = 1`)**: Ochoz ambitu a knihovní galerie (`x: 7..16, z: 9..20`) obepínající otevřený vertikální světlík (`x: 9..14, z: 11..15`) s vnitřní balustrádou pro **Vyklonění přes balustrádu** (*Edge Peeking*) a přímou palbu do dvora.
  - **P2 (`y = 2`)**: Otevřená **Astronomická observatoř a zvonice** (`x: 9..15, z: 16..19`) přímo nad jižním křídlem s **parabolickým optickým zrcadlem** (`MIRROR_STAND = (12, 2, 16)`) mířícím na sever k Letné a **klementinským zvonem** (`BELL_PULL = (10, 2, 17)`).
- **Krize**: Švédská těžká moždířová baterie na Letné ostřeluje střechy Starého Města. Matematik **Magistr Tadeáš Krumlovský** (žák Jana Marka Marciho) vypočetl přesný azimut pro staroměstské dělostřelectvo u Františka. Aby staroměstská baterie jedinou salvou zničila švédské moždíře, musí být **parabolické zrcadlo na P2 udrženo rozsvícené a nezakryté dýmem po 2 po sobě jdoucí kola (`signalTurns: 0 → 2`)**. Švédský žhářský oddíl mezitím proráží severní branou, aby zapálil tiskařské lisy s mědirytinovými mapami opevnění (`pressHp: 12`) a oslepil paprsek dýmovými hrnci.

---

## 2. Družina obránců (3 noví hrdinové)

| Jednotka | ID & Archetyp | HP / Zbroj / Pohyb | Zbraně | Unikátní role v Misi 5 |
| --- | --- | --- | --- | --- |
| **Magistr Tadeáš Krumlovský** *(VIP)* | `player-tadeas` (`commander`) | `12 HP`, `1 Zbroj`, `5 polí` | Kolečková pistole matematika (`5–8 HP`, průraz 2, 360° hlídka) + Kružítkový kord (`4–6 HP`) | **Optika hvězdárny**: pasivní noční dohled `+3` pole dalekohledem; seřídí a rozsvítí parabolické zrcadlo za **1 krok (1 AP)** místo 2 kroků spojenců. Jeho pád je porážkou (`loss: "tadeas"`). |
| **Eliáš ben David** | `player-elias` (`sniper`) | `12 HP`, `1 Zbroj`, `5 polí` | Drážkovaná karabina (`6–9 HP`, opt. 9, max. 16, průraz 2, kolečkový zámek) + Optický nůž (`3–5 HP`) | **Hasící vak s pískem a vápnem** (`1 AP`, 3 nálože, dosah `6` polí): okamžitě vyčistí kouř (`smokeTurns = 0`) v zóně `3×3` a obnoví tak kouřem zablokovaný optický paprsek, případně ztlumí žár a otřesení v tiskárně. |
| **Barbora Hladíková** | `player-barbora` (`ranger`) | `13 HP`, `1 Zbroj`, `6 polí` | Kolečková karabina tiskařky (`4–6 HP`) + Železná páka lisu (`5–7 HP`, 30 % omráčení, **Odhození 1 pole**) | **Ochrana tiskárny (`1 AP`)**: závoruje přilehlé dveře tiskárny (`barricadedDoors` — Švéd ztratí celý tah vyrážením závory) a odnese mědirytinové desky z `PRESS_B` (`platesSaved = true`, pohltí 1 žhářský útok). |

---

## 3. Švédský žhářský a dýmový oddíl (5 nepřátel)

1. **`enemy-arsonist-1`, `enemy-arsonist-2`** (`ranger`, `8 HP`, `0 Zbroj`, `harrier_pistol` + `harrier_blade`): Postupují oběma rameny ambitu ke dveřím tiskárny (`(9, 0, 18)` a `(14, 0, 18)`), vyrážejí závory (`1` celý tah) a u lisů `PRESS_A`/`PRESS_B` každou švédskou fázi pálí lisy (`−4 HP` z `pressHp`). Pokud zazní **Klementinský zvon** (`bellLureTurns > 0`), jsou na 1 tah zmateni a staženi zpět do otevřeného dvora.
2. **`enemy-smokepot`** (`sectoid`, `8 HP`, `1 Zbroj`, `swedish_musket` + `swedish_musket_butt`): Jakmile je zrcadlo rozsvícené (`mirrorLit === true`), vrhá dýmové hrnce do optického koridoru na dvoře (`x: 11..13, z: 10..15`), čímž vytváří **Kumulativní clonu kouře** (`>= 2` zakouřená pole → `beamBlockedBySmoke = true`), která zastaví odpočet `signalTurns`.
3. **`enemy-raider-1`, `enemy-raider-2`** (`trooper`, `9 HP`, `1 Zbroj`, `swedish_musket` + `swedish_musket_butt`): Stoupají po západním a východním schodišti ambitu na `P1` a dále na `P2`, aby zlikvidovali Tadeáše u zrcadla.

---

## 4. Jádrové mechaniky a synergie se stávajícím enginem

### 4.1 Optický paprsek vs. Moždířová odveta (Risk–Reward)
- **Zrcadlo rozsvíceno (`mirrorLit === true`)**:
  - Do `FogOfWar.ts` vstoupí dynamické světelné zdroje (`DynamicLightSource` s příznakem `openSkyOnly: true`), které **osvětlí otevřený dvůr a vnitřní ochoz `P1`**, aniž by světlo prostupovalo klenbou do uzavřené tiskárny (`isEnclosedRoofed === true`).
  - Na konci hráčova tahu odhalí švédská baterie na Letné zdroj světla a **telegrafuje 2 dopadové zóny moždířů (`3×3`)**: jednu na observatoř `P2` a druhou do dvora `P0` (`telegraphedMortars`).
  - Na konci švédského tahu moždíře dopadnou: způsobí `5 HP` poškození a roztrhnou zbroj (`−2`) v `3×3`, poničí terén (`damageTile(..., 2)`), vrhnou dým a pokud zasáhnou `MIRROR_STAND`, **rozladí zrcadlo** (`mirrorLit = false, mirrorAlignProgress = 0, signalTurns = 0`), aniž by jej trvale zničily.
  - Pokud zůstane zrcadlo na konci švédského tahu rozsvícené a `beamBlockedBySmoke === false`, přičte se `signalTurns += 1`. Při `signalTurns >= 2` vypálí staroměstské dělo od Františka a **zlikviduje letenskou baterii (`victoryReason: "letna_silenced"`)**.
- **Zrcadlo zacloněno (`mirrorLit === false`)**:
  - Letenská baterie ztratí cíl a v příštím kole **netelegrafuje žádné moždíře**, ale dvůr se ponoří zpět do barokního šerosvitu a odpočet `signalTurns` stojí.

### 4.2 Kumulativní clona kouře a Hasící vak s pískem
- Optický koridor tvoří pole `x: 11..13, z: 10..15` (`y = 0` a `y = 1`) a samotný podstavec zrcadla `(12, 2, 16)`.
- Jakmile jsou zakouřena alespoň `2` pole koridoru (nebo samotné zrcadlo), přepne se `beamBlockedBySmoke = true`.
- Eliášův **Hasící vak s pískem a vápnem** (`throwSandbag`, `1 AP`, dosah `6` polí, `3` nálože) vyčistí kouř v `3×3` okamžitě a navíc uhasí žhářský žár / odstraní `isShaken` a `choking` z obránců v zóně.
- Otevření protilehlých dveří tiskárny využívá stávající **Průvanové odvětrávání portálů** (`ADR-0011`).

### 4.3 Klementinský zvon, závory dveří a mědirytinové desky
- **Klementinský zvon (`BELL_PULL = (10, 2, 17)`, `1 AP`, obnovení 2 kola)**: Rozezní bronzový zvon na věži, okamžitě zbaví všechny obránce stavu `Otřesený` (`isShaken = false`) a na 1 švédský tah (`bellLureTurns = 1`) odláká žháře z tiskárny zpět na otevřený dvůr pod Eliášovu pušku.
- **Závorování dveří (`barricadeDoor`, `1 AP`)**: Barbora zaklíní zavřené dveře tiskárny dubovou závorou; Švéd stojící u zavřených závorovaných dveří spotřebuje celý svůj tah na jejich proražení.
- **Záchrana mědirytin (`savePlates`, `1 AP` u `PRESS_B`)**: Barbora vynese mědirytinové matrice opevnění do bezpečí (`platesSaved = true`), čímž pohltí jeden celý žhářský úder na lisy (`+4` ochrana).

---

## 5. Podmínky vítězství a porážky

- **Vítězství**:
  1. `letna_silenced`: Optický telegraf vydržel **2 nezakrytá kola** (`signalTurns >= 2`) → staroměstské dělo od Františka zničilo švédskou baterii na Letné.
  2. `klementinum_held`: Celý švédský přepadový a žhářský oddíl byl v Klementinu zneškodněn.
- **Porážka**:
  1. `press_burned`: Jezuitská tiskárna lehla popelem (`pressHp <= 0`).
  2. `tadeas`: Padl Magistr Tadeáš Krumlovský (VIP).
  3. `wiped`: Padli všichni obránci Klementina.
