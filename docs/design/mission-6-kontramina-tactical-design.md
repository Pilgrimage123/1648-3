# Mise 6 — Kontramina (Koňská brána, 25. října 1648) — Taktický návrh

> **Žánr / Styl**: 3D tahová taktická strategie v duchu XCOM 2, zasazená do závěrečné noci generálního švédského útoku na Nové Město pražské.
> **Související dokumenty**: `docs/adr/0027-countermine-at-the-horse-gate.md`, `docs/adr/0007-baroque-art-direction-and-biome-states.md`, `docs/adr/0011-dynamic-smoke-blast-shockwave-and-lighting.md`, `docs/adr/0022-performance-lifecycle-and-lighting-architecture.md`.

---

## 1. Historické zasazení a dramatická osa

- **Datum a čas**: **25. října 1648, bouřková noc** (`weather: "rain"`, `fogOfWarEnabled: false`).
- **Místo**: **Průlom u Koňské brány** (Nové Město pražské) — třípatrový vertikální řez opevněním od kryté podkopné štoly a zatopeného příkopu (`P0`), přes vnitřní obranný val (*retrenchment*) a zbrojnici se zvonovinou (`P1`), až po bastionovou hlásku Koňské brány (`P2`).
- **Výchozí stav**: Švédští minéři generála Wittenberga prokopali pod rozstřílenou kurtinou podkopnou štolu a chystají se podminovat poslední vnitřní val Nového Města. Mezitím švédští kyrysníci útočí přes východní průlom na vnitřní val, aby zablokovali hlavní schodiště do štoly a odřízli pražské obránce v podzemí.
- **Taktická volba**: Obránci musí dopravit těžkou bronzovou **zvonovou petardu** ze zbrojnice (`P1`) do podzemní **výbuchové komory** (`P0`), odpálit ji, a během jediného únikového kola se dostat zpět nad zem (po schodech či lanové smyčce), než kontramina zasype celou východní část podkopu — anebo pobít celý švédský útočný oddíl na valu i ve štole dřív, než podkop strhne hradbu.

---

## 2. Nová trojice obránců Prahy (bez recyklace hrdinů z Misí 1–5)

| Jednotka | ID | Role / Třída | HP | Zbroj | Pohyb | Muška | Petardy | Palná zbraň | Zbraň nablízko | Zvláštní mechanika |
|---|---|---|---:|---:|---:|---:|---:|---|---|---|
| **Hejtman Kryštof z Bukova** | `player-krystof` | **VIP** · velitel novoměstské setniny (`commander`) | 16 | 3 | 5 | 74 | 1 | `krystof_cavalry_pistol` (těžká jezdecká kolečková pistole, 6–8 HP, průraz 2, stržení 1, 2 AP nabíjení, 360°) | `imperial_broadsword` (císařský palaš, 6–8 HP, průraz 2, stržení 1) | **Těžký kyrys (`Armor 3`)** imunní proti zadýmení ve štole; **nese zvonovou petardu bez postihu pohybu**; **„Sevřít řady!“** (`1 AP`, obnova 2 kola): ruší `Otřesený` spojencům do 4 polí a dává `+10 %` k zásahu. |
| **Ludvík Zvonař** | `player-ludvik` | staroměstský zvonař a minér (`ranger`) | 14 | 2 | 5 | 70 | 2 | `ludvik_wheellock_carbine` (krátká kolečková karabina, 5–7 HP, průraz 1, 2 AP nabíjení, 360°) | `bell_crowbar` (železné zvonařské páčidlo, 5–7 HP, průraz 1, stržení 2, **Odhození** o 1 pole) | **Podepření klenby** (`1 AP` v `P0`, 1× za tah): zpevní výdřevu a sníží `mineProgress −1`; **odjišťuje položenou petardu za 1 AP** (spojenci 2 kroky); páčidlem odhazuje minéry z komory a snadno proráží **tenkou přepážku**. |
| **Dorota z Podskalí** | `player-dorota` | vorařka a průzkumnice (`sniper`) | 11 | 0 | 6 | 78 | 1 | `dorota_jaeger_stutzen` (drážkovaná lovecká štucna, 6–9 HP, optimální dosah 10, max 17, průraz 2, 2 AP nabíjení, 360°) | `raftsman_knife` (vorařský nůž, 4–6 HP, průraz 1) | **Vorařská smyčka** (`1 AP` na šachtě `[9, *, 14]`): vertikální slanění i výstup mezi hláskou (`P2`), valem (`P1`) a štolou (`P0`), i když Švédové ucpou hlavní schodiště `[10, *, 15]`. |

---

## 3. Třípatrová mapa (`24 × 28 × 3`, `RoofKind = "horse-gate"`)

- **P0 — Podkopná štola a hradební příkop (`y = 0`)**:
  - **Krytá podkopná štola** (`x: 7..17, z: 13..15`): dřevem pažený klenutý tunel s `isHorseGateRoofed === true` (`x: 6.6..18.4, z: 11.6..16.4`). Uvnitř neprší, ale dým z výstřelů a petard stagnuje podle ADR-0011 a způsobuje **Zadýmení** neobrněným jednotkám.
  - **Hlavní šachta se schodištěm**: `[10, 0, 15] <-> [10, 1, 15]` (`straight_stairs`).
  - **Lanová šachta (Vorařská smyčka)**: `[9, 0, 14] <-> [9, 1, 14] <-> [9, 2, 14]` — obránci na ní mohou slanit dolů i vytáhnout se nahoru.
  - **Výbuchová komora (`BREACH_CHAMBER`)**: `[16, 0, 14]` — východní čelo švédského podkopu, kde pracují švédští minéři a kam je třeba položit bronzovou zvonovou petardu.
  - **Tenká přepážka (`WEAK_BULKHEAD`)**: `[13, 0, 12]` — chatrná dřevěná výdřeva oddělující krytou štolu od otevřeného deštivého příkopu (`x: 9..17, z: 8..11`, otevřená obloha). Prolomením přepážky (`breachBulkhead`, petardou nebo výbuchem prachového sudu u `[14, 0, 11]`) se štola okamžitě provětrá (**Průvanové odvětrávání portálů** vyčistí všechen dým ve štole) a otevře se severní obchvatná cesta za záda minérů.
- **P1 — Vnitřní val (*Retrenchment*) a zbrojnice (`y = 1`, `x: 6..18, z: 9..19`)**:
  - Deštěm bičovaný hliněno-kamenný val s východním průlomem (`x = 18, z: 10..17`).
  - **Zbrojnice se zvonovinou (`BELL_ARMORY`)**: `[8, 1, 17]`, kde leží bronzová zvonová petarda (`petardPos`). Hejtman Kryštof stojí vedle ní na `[9, 1, 17]`, Ludvík na `[11, 1, 15]` u schodiště do štoly.
  - **Točité schodiště do hlásky**: `[8, 1, 13] <-> [8, 2, 13]` (`spiral_stairs`).
  - Nízké gabiony a předprsně podél průlomu a hlavy hlavního schodiště.
- **P2 — Bastionová hláska Koňské brány (`y = 2`, `x: 7..10, z: 11..14`)**:
  - Vyvýšená kamenná hláska s půlkrytovými parapety na všech stranách (`evalRoofParapetCover` pro `"horse-gate"`). Dorota začíná na `[9, 2, 12]` s výškovou převahou (`+15 %` zásah) nad vnitřním valem i příkopem.

---

## 4. Švédský útočný oddíl a rezervní vlna

1. **Podzemní minéři (2× `sectoid`, `P0`)**:
   - `enemy-miner-1` `[16, 0, 13]` a `enemy-miner-2` `[16, 0, 15]` (`HP 8`, `Armor 0`, pistole + čepel).
   - Každý živý a neotřesený minér v oblasti čela podkopu (`y = 0, x: 15..17, z: 13..15`) na konci švédského tahu posune kopání podkopu (`mineProgress += 1`, maximálně `+1` za kolo, aby podkop zůstal čitelným hodinovým strojem; pokud jsou oba vytlačeni nebo pobiti, postup se zastaví!).
2. **Útoční kyrysníci na valu (2× `trooper`, `P1`)**:
   - `enemy-cuirassier-1` `[16, 1, 13]` a `enemy-cuirassier-2` `[16, 1, 16]` (`HP 10`, `Armor 2` — imunní proti zadýmení, švédská mušketa + pažba, 1 petarda).
   - Aktivně postupují k hlavě schodiště `[10, 1, 15]`, aby sevřeli a zablokovali ústup obránců ze štoly.
3. **Průlomoví mušketýři (2× `trooper`, `P1`)**:
   - `enemy-breach-1` `[18, 1, 11]` a `enemy-breach-2` `[18, 1, 17]` (`HP 8`, `Armor 1`, švédská mušketa).
   - Kryjí východní průlom a ostřelují obránce na valu a v hlásce.
4. **Vlna posil ve 3. kole (`waveSpawned: true`)**:
   - `enemy-cuirassier-3` `[18, 1, 14]` (těžký kyrysník) a `enemy-breach-3` `[17, 1, 15]` (mušketýr průlomu) vstoupí východním průlomem na začátku 3. švédského tahu.

---

## 5. Mechanika Zvonové petardy, Evakuace a Paměť kroniky

- **Paměť kroniky z Mise 3 (`CampaignState.mission3SilentBattery`)**:
  - Pokud hráč dokončil Misi 3 (*Doutnák*) bez jediné dodané prachové káry (`deliveries === 0`), švédští minéři mají méně prachu a limit podkopu stoupá na **`mineLimit = 5`** (jinak standardně **`mineLimit = 4`**).
- **Přenos a předávání zvonové petardy**:
  - Každý obránce vedle volné petardy ji může zvednout (`1 AP`, `pickUpMission6Petard`) a předat sousednímu spojenci na stejném patře (`1 AP`, `passMission6Petard`).
  - **Zátěž**: Mimo Hejtmana Kryštofa snižuje těžká zvonovina nositeli pohyb o **`−2` pole/AP** (`movePerAp`).
  - **Pád nositele**: Padne-li nositel petardy (nejde-li o VIP Kryštofa), petarda automaticky spadne na jeho pole (`petardCarrierId = null, petardPos = unit.pos`) a lze ji znovu zvednout.
- **Položení, odjištění a 1kolová evakuace**:
  - V komoře `BREACH_CHAMBER` (`[16, 0, 14]` nebo sousední pole v `P0`) nositel petardu položí (`plantOrArmMission6Petard`, `1 AP`).
  - Položenou petardu odjistí sousední obránce: **Ludvík Zvonař za 1 AP** (`+2/2`), ostatní za **2 kroky** (`+1/2` za `1 AP`).
  - Jakmile je petarda odjištěna (`petardArmed = true`, `detonationCountdown = 1`), na konci příštího švédského tahu dojde k **výbuchu kontraminy**:
    - Zřítí se celá východní polovina podkopu (`y === 0 && x >= 11`): zničí švédské minéry, spálí terén a udělí zřícení (`−18 HP`) každé jednotce, která včas neutekla na schodiště (`x <= 10`) nebo na val (`y >= 1`).
    - Bezpečná zóna evakuace: **`y >= 1 || x <= 10`** (včetně hlavního schodiště `[10, 0, 15]` i lanové šachty `[9, 0, 14]`).
- **Podmínky vítězství**:
  1. **`countermine_sealed`** (*Kontramina zavalila podkop*): `counterMineDetonated === true`, Hejtman Kryštof přežil a všichni živí obránci unikli mimo zavalený úsek (`y >= 1 || x <= 10`).
  2. **`breach_held`** (*Průlom udržen*): Všichni švédští útočníci na mapě jsou vyřazeni dřív, než podkop dosáhne `mineLimit`.
- **Podmínky porážky**:
  1. **`wall_collapsed`**: `mineProgress >= mineLimit` před odpálením kontraminy (vnitřní val se zřítil).
  2. **`krystof`**: Hejtman Kryštof z Bukova padl.
  3. **`wiped`**: Všichni obránci Prahy padli.
