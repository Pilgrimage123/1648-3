# Mise 7 — Knihovna věků (Barokní knihovní sál Klementina, 31. října 1648) — Taktický návrh

> **Žánr / Styl**: 3D tahová taktická strategie v duchu XCOM 2, zasazená do monumentálního dvoupatrového barokního knihovního sálu pražského Klementina v předvečer Všech svatých roku 1648.
> **Související dokumenty**: `docs/design/klementinum-baroque-architectural-study.md`, `docs/adr/0028-baroque-library-of-klementinum.md`, `docs/adr/0007-baroque-art-direction-and-biome-states.md`, `docs/adr/0011-dynamic-smoke-blast-shockwave-and-lighting.md`, `docs/adr/0022-performance-lifecycle-and-lighting-architecture.md`, `docs/design/lessons-learned-missions-1-to-6.md`.

---

## 1. Historické zasazení a dramatická osa

- **Datum a čas**: **31. října 1648, podzimní nešpory** (`weather: "clear"`, `fogOfWarEnabled: false`).
- **Místo**: **Velký barokní knihovní sál Klementina** (Staré Město pražské) — rozlehlá tříúrovňová katedrála vědění (`x: 3..20, z: 4..24`, 28,8 × 33,6 m) s hladkými krémově štukovými stěnami, dvoupatrovými ořechovými knihovnami se **střídajícími se hladkými a točitými šalamounskými sloupy**, zlacenými latinskými kartušemi a ikonickými **bílými pergamenovými hřbety s červenými jezuitskými signaturami**, centrální lodí lemovanou starožitnými **Blaeuovými a Coronelliho glóby**, zlacenou **armilární sférou** a **astronomickými hodinami Jana Kleina**, obvodovou **horní učeneckou galerií (`P1`)** s kovanou zlacenou balustrádou a klenutými okny ve špaletách, a **klenbovou lávkou pod freskovou klenbou Jana Hiebela s kladkou velkého mosazného lustru (`P2`)**. Vně sálu dotváří siluetu jezuitské koleje **Astronomická věž** se sochou Atlanta a kupole s věžemi **kostela sv. Salvátora**.
- **Výchozí stav**: Zatímco na Novém Městě ještě doutnají trosky Koňské brány, zvláštní švédské **knižní komando** komisaře Johana Holma (vyslanci královny Kristýny, kteří v létě vyrabovali malostranské sbírky) proráží severní barokní portál Klementina, aby ukořistilo tři nenahraditelné české a astronomické rukopisy: **Kodex vyšehradský**, **Hvězdný atlas Tychona Braha** a **Českou zemskou kroniku**.
- **Taktická volba**: Trojice obránců vedená mladým jezuitským učencem a historikem **Bohuslavem Balbínem** musí dopravit všechny tři královské kodexy do železem pobitého **jižního archivního trezoru** (`[11..12, 0, 23]`) dřív, než švédští lupiči uniknou se dvěma svazky severním portálem (`z <= 4`) — anebo celé lupičské komando v sále rozprášit pomocí výškové převahy z galerie, shození velkého barokního lustru z klenbové lávky (`P2`) a odvětrávání černoprachého dýmu vysokými klerestoriovými okny.

---

## 2. Nová trojice obránců Prahy (bez recyklace hrdinů z Misí 1–6)

| Jednotka | ID | Role / Třída | HP | Zbroj | Pohyb | Muška | Petardy | Palná zbraň | Zbraň nablízko | Zvláštní mechanika |
|---|---|---|---:|---:|---:|---:|---:|---|---|---|
| **Bohuslav Balbín** | `player-balbin` | **VIP** · jezuitský kronikář a student (`commander`) | 15 | 1 | 5 | 74 | 1 | `balbin_wheellock_pistol` (kolejní kolečková pistole, 6–8 HP, průraz 2, stržení 1, 2 AP nabíjení, 360°) | `iron_candlestick_staff` (těžký kovaný svícen, 5–7 HP, průraz 1, stržení 1, **Odhození** o 1 pole) | **Nese královský kodex bez postihu pohybu**; **„Pro slávu jazyka a věd!“** (`inspireScholars`, `1 AP`, obnova 2 kola): ruší `Otřesený` i `Zadýmení` všem spojencům do 6 polí a udělí `+10 %` k zásahu. |
| **Mistr Kašpar Knihař** | `player-kaspar` | staroměstský knihař a střelec cechu (`trooper`) | 15 | 2 | 5 | 72 | 2 | `kaspar_library_carbine` (krátká kolečková karabina, 6–8 HP, optimální 7, max 13, průraz 1, stržení 2, 2 AP nabíjení, 360°) | `binder_press_mallet` (okovaná knihařská palice, 6–8 HP, průraz 1, stržení 2, **Odhození** o 1 pole) | **Těžký přední kyrys (`Armor 2`)** imunní proti zadýmení v sále; **Závorování portálu** (`boltLibraryDoor`, `1 AP`): zavře a zajistí přilehlé barokní dveře železnou závorou proti švédským lupičům; při vítězství v Misi 6 dostává `+1` petardu navíc. |
| **Veronika z Týna** | `player-veronika` | dcera orlojníka a mědirytkyně (`sniper`) | 11 | 0 | 6 | 79 | 1 | `veronika_gallery_rifle` (dlouhá česká terčovnice s kolečkovým zámkem, 7–10 HP, optimální 11, max 19, průraz 2, 2 AP nabíjení, 360°) | `engraver_stiletto` (ocelové rydlo, 4–6 HP, průraz 2) | Začíná na západní **horní galerii (`P1`)** s výškovou převahou nad celou lodí, hned u schodiště na **klenbovou lávku (`P2`)** ke kladce velkého lustru a u vysokého klerestoriového okna. |

---

## 3. Třípatrová mapa (`24 × 28 × 3`, `RoofKind = "klementinum-library"`)

Jediný zdroj prostorové geometrie exportuje `KLEMENTINUM_LIBRARY_GEOMETRY` v `src/core/mission7.ts` (poučení z `lessons-learned-missions-1-to-6.md`); architektonické podklady shrnuje `docs/design/klementinum-baroque-architectural-study.md`.

- **P0 — Velký barokní knihovní sál (`výška 4,6 m`), severní portál a jižní archivní trezor (`y = 0`)**:
  - **Severní přístup a nádvoří před portálem** (`x: 8..15, z: 2..4`, `cobble`): otevřená obloha; švédský únikový práh (`z <= 4`).
  - **Monumentální knihovní loď** (`x: 4..19, z: 6..21`, světlá výška **`4,6 m`**): hladké **krémové štukové zdi**, **vzorovaná dřevěná versailleská parketová podlaha** (dubové a ořechové intarzované kazety s osmicípou růžicí a teplým zlatavým středovým pásem na `x: 11..12`), lemovaná ze všech čtyř stran dvoupatrovými ořechovými knihovnami se **7 policemi v přízemí**, **střídáním hladkých kanelovaných a skutečných 3D točitých šalamounských sloupů**, čitelnými zlacenými latinskými kartušemi (`THEOLOGIA`, `ASTRONOMIA`, `HISTORIA BOHEMIAE`, `MATHEMATICA`, `PATRISTICA`, `SCRIPTURA SACRA`) a pojízdnými dubovými žebříky — celkem přes **3 000 svazků**, z nichž ~65 % tvoří typické **bílé a slonovinové pergamenové vazby s červenými signaturami** doplněné tmavými teletinovými folianty ve spodních policích.
  - **Sloupová arkáda**: 8 vysokých kanelovaných krémově mramorových pilířů (`pillar`) v osách `x = 7` a `x = 16` na `z = 8, 12, 16, 20` se zlacenými korintskými hlavicemi a dvouramennými mosaznými nástěnnými svícny (`y = 2,35 m`).
  - **Kosmografická osa — Blaeuovy glóby, armilární sféra a hodiny Jana Kleina**: podstavce 4 muzejních glóbů `[10, 0, 9]`, `[13, 0, 9]`, `[10, 0, 18]`, `[13, 0, 18]` (soustružené nohy, kompasová růžice, osmihranný zodiakální obzor a mosazný poledník), centrální otáčející se zlacená armilární sféra `[11, 0, 14]`, vyřezávané čtecí stoly zavalené folianty a dvojice vysokých jezuitských **astronomických podlahových hodin Jana Kleina** (s dvojitými tychonskými a koperníkovskými ciferníky) po stranách jižní apsidy.
  - **Jižní vítězný oblouk a tajný archivní trezor (`x: 9..14, z: 22..24`)**: dobová barokní kompozice roku 1648 — klenutý zlacený rám, purpurový sametový baldachýn, zlacená jezuitská svatozář `IHS` a latinský nápis *SAPIENTIA AEDIFICAVIT SIBI DOMUM* nad kovanou mříží u `[11, 0, 22]` a `[12, 0, 22]`; cílová pole uložení kodexů jsou `[11, 0, 23]` a `[12, 0, 23]`.
  - **Čtyři symetrická schodiště (`P0 <-> P1`, stoupání `4,6 m`)**: severozápadní a severovýchodní točité schodiště `[5, *, 7]` a `[18, *, 7]` + jihozápadní a jihovýchodní přímé galerie `[6, *, 20]` a `[17, *, 20]`.
  - **Dveře**: severní dvoukřídlý barokní portál `[11, 0, 5]` / `[12, 0, 5]` s rozeklaným zlaceným štítem (`COLLEGIUM CLEMENTINUM · MDCXLVIII`), boční křížové portály `[3, 0, 12]` a `[20, 0, 12]`, a archivní brána `[11, 0, 22]` / `[12, 0, 22]`.
- **P1 — Obvodová horní učenecká galerie (`y = 1`, výška podlahy `4,6 m`, světlá výška `3,2 m`, `x: 4..19, z: 6..21`)**:
  - Obíhá celý sál po všech čtyřech stranách kolem monumentálního otevřeného dvoupatrového světlíku (`x: 8..15, z: 8..19` nemá podlahu → přímý výhled i střelba dolů na celou knihovní loď!).
  - Nese profilovanou krémově štukovou a zlacenou fabionovou římsu s vyřezávanými S-konzolami, purpurově-zlatými jezuitskými medailony a zábradlím kombinujícím soustružené ořechové kuželky s kovanými zlacenými barokními rozvilinami; poskytuje směrový půlkryt (`evalRoofParapetCover` pro `"klementinum-library"`) a **výškovou převahu (+15 %)**.
  - **Tři vysoká půlkruhově klenutá klerestoriová okna na každé straně** (`z = 9, 14, 19`) v hlubokých krémových špaletách s paprsčitými vějířovými nadsvětlíky, zlacenými klenáky, šikmými soumrakovými světelnými kužely ze západních oken a dvoupodlažními knihovními skříňkami pod každým parapetem; střední okna `[4, 1, 14]` a `[19, 1, 14]` lze otevřít (`openLibraryWindow`, `1 AP`) a průvanem okamžitě vyčistit stagnující černoprachý dým v celém sále (`smokeTurns = 0`).
  - **Dvě točitá schodiště na klenbovou lávku (`P1 <-> P2`)**: `[6, 1..2, 13]` a `[17, 1..2, 13]`.
- **P2 — Klenbová lávka, valená klenba s lunetami (`7,8..9,8 m`) a kladka velkého lustru (`y = 2`, `x: 6..17, z: 12..14`)**:
  - Dřevěný klenbový most napříč hlavní lodí, rámovaný po obvodu zakřivenými náběhy valené klenby s půlkruhovými klenebními výsečemi (*lunetami*) nad okny, zlacenými pasy, oválnými medailony jezuitských učenců a freskovou iluzivní architekturou ve stylu Jana Hiebela (*Chrám moudrosti*).
  - **Kladka velkého mosazného lustru (`CHANDELIER_WINCH = [11, 2, 13]`)**: jednorázové přeseknutí řetězu (`dropChandelier`, `1 AP`) zřítí monumentální dvanáctiramenný lustr do středu hlavní lodi (`[11, 0, 13]`, plocha `3×3`), rozdá `10` drtivého poškození, strhne `2` zbroje, odhodí přeživší o 1 pole a uvrhne je do `Otřesený`, aniž by poškodilo královské kodexy.

---

## 4. Švédské knižní komando a posily

1. **Komisař Johan Holm (`enemy-holm`, `commander`, `P0` `[11, 0, 6]`)**: `HP 13`, `Armor 2`, důstojnická pistole + kord, 1 petarda. Řídí nájezd a kryje ústup lupičů.
2. **2× Švédský lupič kodexů (`enemy-looter-1` `[8, 0, 8]`, `enemy-looter-2` `[15, 0, 8]`, `sectoid`, `P0`)**: `HP 9`, `Armor 0`, rychlost `6`. Běží přímo k nechráněným kodexům, seberou je a prchají na sever k portálu (`z <= 4`). Zabití nebo **Odhození** lupiče kodex okamžitě upustí na zem.
3. **2× Švédský kyrysník (`enemy-cuirassier-1` `[12, 0, 7]`, `enemy-cuirassier-2` `[14, 0, 9]`, `trooper`, `P0`)**: `HP 11`, `Armor 2`, švédská mušketa M1624 + 1 petarda.
4. **2× Švédský mušketýr galerie (`enemy-musketeer-1` `[6, 1, 7]`, `enemy-musketeer-2` `[17, 1, 7]`, `trooper`, `P1`)**: `HP 9`, `Armor 1`, postupují po obou horních galeriích (východní směřuje k Braheovu atlasu na `[17, 1, 15]`).
5. **Vlna posil ve 3. kole (`waveSpawned: true`)**: **Švédský lupič zálohy** (`enemy-looter-3` `[11, 0, 5]`) a **Švédský granátník** (`enemy-grenadier-1` `[12, 0, 5]`, `HP 10`, `Armor 1`, 2 petardy).

---

## 5. Pravidla Tří královských kodexů, Kroniky a Výhry/Prohry

- **Tři kodexy (`codices`)**:
  1. `codex-vysehrad` (*Kodex vyšehradský*) na `[8, 0, 11]` (`P0`)
  2. `codex-brahe` (*Atlas Tychona Braha*) na `[17, 1, 15]` (`P1`)
  3. `codex-chronicle` (*Česká zemská kronika*) na `[12, 0, 15]` (`P0`)
- **Přenos a uložení**:
  - Obránce může kodex zvednout (`pickUpCodex`, `1 AP`), předat sousednímu spojenci (`passCodex`, `1 AP`) a v jižním archivním trezoru (`[11, 0, 23]` / `[12, 0, 23]` nebo sousední pole v `P0`) bezpečně uzamknout (`secureCodex`, `1 AP`).
  - Nosič mimo **Bohuslava Balbína** má mírný postih rychlosti `−1` pole/AP (`CODEX_ENCUMBRANCE = 1`).
  - Padne-li nosič (obránce či Švéd), kodex bezpečně spadne na jeho pole a lze jej znovu zvednout.
- **Paměť kroniky z Mise 6 (`CampaignState.mission6CountermineHeld`)**:
  - Pokud hráč předtím udržel průlom u Koňské brány v Misi 6, klementinští obránci stihli připravit obranu sálu: **Kašpar Knihař** začíná se **3 petardami** (místo 2) a oba boční křížové portály jsou od 1. kola předem zazávorované.
- **Vítězství**:
  1. **`codices_sealed`**: Všechny **3 královské kodexy** jsou uzamčeny v jižním archivním trezoru a Bohuslav Balbín přežil.
  2. **`plunderers_routed`**: Všichni švédští nájezdníci v sále jsou vyřazeni, Bohuslav Balbín přežil a Švédové neunikli se 2 ani více kodexy.
- **Porážka**:
  1. **`codices_stolen`**: Švédští lupiči odnesli severním portálem (`z <= 4`) alespoň **2 královské kodexy**.
  2. **`balbin`**: Bohuslav Balbín (VIP) padl.
  3. **`wiped`**: Všichni obránci Prahy padli.

---

## 6. Navrhovaná další vylepšení (Further Enhancements)

1. **Rozstřílené knihovny a poletující pergameny (Dynamická devastace interiéru)**: Při minuté střelbě či výbuchu petardy u regálů rozvířit poletující listy pergamenu a po obvodu polí rozsypané kožené folianty, aby se nedotčený barokní sál během boje postupně měnil v bojiště podle ADR-0007.
2. **Interaktivní pojízdné žebříky (`P0 ↔ P1`)**: Umožnit obratným obráncům (Veronice či studentům Klementina) využít vysoké dubové žebříky pro rychlý výstup na galerii, nebo je shodit a zpomalit švédský obchvat.
3. **Historické poznámky při inspekci přístrojů a kodexů**: Pravý klik na Blaeuovy glóby, armilární sféru, astronomické hodiny Jana Kleina či trojici královských kodexů může v panelu *Diarium Belli* zobrazit krátkou dobovou glosu Bohuslava Balbína k původu předmětu.
4. **Chrámový dozvuk a prostorový zvuk sálu**: Přidat jemnou akustickou reverberaci k výstřelům uvnitř vysoké knihovní lodi, kovový dunivý pád lustru, klapnutí těžké železné závory a tiché tikání astronomických hodin u jižní apsidy.
5. **Ještě bohatší barokní detaily civilních a ženských portrétů**: Doplnit propracovanější brokátové vzory šatů, apatykářskou brašnu pro Kláru, tiskařské šmouhy a nástroje pro Barboru a drobné charakteristické klidové animace (Balbín svírající kroniku, Veronika seřizující mířidla terčovnice).

