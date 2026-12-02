# Barokní knihovní sál Klementina — Architectural & Historical Study for Mission 7 (*Knihovna věků*)

> **Scope**: Scholarly architectural, iconographic, and material-culture study of the real **Baroque Library Hall of the Prague Klementinum** (*Barokní knihovní sál Národní knihovny ČR v Klementinu*) and its surrounding Jesuit college complex, together with its concrete translation into Mission 7 (`Knihovna věků`).
> **Related Docs**: `docs/adr/0007-baroque-art-direction-and-biome-states.md`, `docs/adr/0014-catholic-frame-clementinum-faith-and-science.md`, `docs/adr/0022-performance-lifecycle-and-lighting-architecture.md`, `docs/adr/0028-baroque-library-of-klementinum.md`, `docs/design/mission-7-knihovna-veku-tactical-design.md`.

---

## 1. Historical & Architectural Genesis of the Klementinum

Founded in **1556** when Emperor Ferdinand I invited the Society of Jesus into the former Dominican monastery of St. Clement beside the Old Town end of Charles Bridge, the **Collegium Clementinum** grew over two centuries into the second-largest architectural complex in Prague (after Prague Castle), uniting Catholic theology, humanistic scholarship, printing, optics, and astronomy (**Víra a věda**, ADR-0014).

- **1578–1640s (Early Baroque Core Standing in 1648)**: **Church of St. Salvator (*Kostel sv. Salvátora*)**, shaped by Carlo Lurago with its triumphal facade, copper-green dome, and twin west spires, already dominated the approach to Charles Bridge when Swedish forces occupied Malá Strana in July 1648. The Jesuit printing press (*tiskárna*), college quadrangles, and scholarly libraries operated directly inside the Old Town perimeter under Father Jiří Plachý and young historian **Bohuslav Balbín**.
- **1722–1727 (The High Baroque Library Hall)**: Erected directly above the *Zrcadlová kaple* (Mirror Chapel) by **František Maxmilián Kaňka** and **Kilián Ignác Dientzenhofer**, the *Barokní knihovní sál* became the crowning spatial expression of Bohemian Baroque learning — a **41 m × 12 m** two-story vaulted hall preserving over **20,000–27,000 volumes** (chiefly foreign theological, astronomical, mathematical, and historical editions alongside the famed *Bibliotheca Nationalis* shelves).
- **1722 (The Astronomical Tower — *Astronomická věž*)**: Rising **68 meters** above the college courtyard, crowned by an octagonal viewing lantern and a gilded lead statue of **Atlas bearing the celestial sphere** (sculpted by Matyáš Bernard Braun's circle), it anchored Prague's meridian observations and continuous meteorological records.

### 1.1 Historical Discipline for 31 October 1648
Mission 7 is set on **All Hallows' Eve, 31 October 1648**, as Queen Christina's Swedish book commissioners attempt to strip the Old Town college just as they looted the Rudolfine collections on Hradčany. To honor both **historical truth** and the **unmistakable visual soul of Prague's Baroque Klementinum**:
1. The game embraces the real hall's canonical Baroque architectural vocabulary (cream-ivory stucco, two-story walnut bookcases with alternating smooth and Solomonic columns, white-vellum crimson-labeled bindings, perimeter wrought-iron & gilt gallery, lunetted Jan Hiebel vault frescoes, Blaeu globes, and Jesuit astronomical clocks).
2. **Anachronisms are deliberately excluded**: The real hall's south-wall portrait of Emperor Joseph II (installed in the 1780s after the Jesuit suppression) is replaced in 1648 by an authentic Jesuit & Bohemian triumphal focal composition — a grand arched gilded Baroque altar/portrait frame beneath a sculpted crimson velvet baldachin crowned by the gilded **`IHS` sunburst** and the Vulgate wisdom motto ***SAPIENTIA AEDIFICAVIT SIBI DOMUM*** (*Proverbs 9:1*, "Wisdom hath builded her house").

---

## 2. Tectonic Proportions & Surface Materiality

Walking into the real *Barokní knihovní sál*, a visitor is struck not by grey fortress stone, but by **luminous warm cream-ivory stucco plaster (*hladká krémová štuková omítka*)**, deeply patinated **dark stained walnut and mahogany timber**, gleaming **24-karat fire-gilded accents**, and a calm geometric wooden floor that reflects soft daylight from high arched windows.

| Architectural Element | Real Klementinum Hall | Mission 7 Translation |
|---|---|---|
| **Plan & Proportions** | ~41 m long × 12 m wide (~3.4:1 basilican hall), two-story elevation beneath barrel vault | `x: 4..19, z: 6..21` (`25.6 m × 25.6 m` tactical nave with `P0 = 4.6 m`, `P1 = 3.2 m`, vault springings reaching `9.6 m`) |
| **Interior Wall Plaster** | Smooth warm cream-ivory Baroque stucco (`#dfd4c2`) with profiled cornices & stucco pilasters — **never** bare grey ashlar | `InstancedBattlefield.tsx` switches `high0`, `high1`, and trims in Mission 7 to `baroqueStuccoAlbedo` with subtle plaster relief and warm ivory-cream tinting |
| **Colonnade Pillars** | Fluted cream scagliola marble shafts supporting the perimeter gallery beam, crowned with gilded Corinthian capitals | `pillar0` & `pillar1` rendered in warm ivory-cream fluted marble with high-luster chased gold capitals |
| **Flooring** | Geometric dark oak & walnut parquetry guiding the eye down the central instrument aisle | Calm, low-contrast Versailles oak-and-walnut marquetry (`libraryParquetAlbedo` + golden central aisle inlay on `x: 11..12`), keeping Blue (`1 AP`) and Gold (`2 AP`) overlays 100% legible (ADR-0007 Pillar 1) |

---

## 3. Bookcases, Alternating Columns & The Iconic White-Vellum Spines

Three unmistakable details distinguish the Klementinum's shelving from generic fantasy libraries:

### 3.1 Alternating Smooth Fluted & Twisted Solomonic Columns (*Sloupy hladké a kroucené*)
The real two-story bookcases are divided into bays by tall architectural colonnettes that **strictly alternate** between:
- **Twisted helical Solomonic columns (*šalamounské točité sloupy*)** — symbolizing the Temple of Solomon (the archetype of divine wisdom, echoing Bernini's Baldacchino and Central European Jesuit architecture), built in Mission 7 via true parametric 3D helical mesh deformation (`createSolomonicColumnGeometry` in `src/components/canvas/klementinumGeometry.ts`) rather than floating torus rings.
- **Smooth fluted columns (*hladké kanelované sloupy*)** — classical vertical shafts providing calm architectural cadence between spiral bays (`createFlutedColumnGeometry`).
- Both column types rest on molded Attic plinths and terminate in sculpted multi-tier **gilded Corinthian capitals** supporting broken-scroll Baroque pediments.

### 3.2 White Pigskin & Parchment Bindings with Crimson Catalog Bands
The single most recognizable visual signature of the real Klementinum hall is the luminous sea of **white and aged-ivory pigskin & parchment bindings (*bílé pergamenové a vepřovicové vazby*)** covering the majority of upper and mid-level shelves, each spine marked horizontally with **crimson-red painted Jesuit catalog labels and spine bands (*červené signatury*)**, anchored below by heavier dark-brown calfskin and gold-tooled monastic folios.
- In Mission 7, a procedural **book-spine albedo texture** (`createBookSpineTexture`) renders raised binding cords, subtle parchment grain, and authentic **crimson-red Jesuit catalog bands** with gold-leaf micro-tooling across **~65% ivory/cream/parchment spines** (`#efe6d2`, `#e5d8be`, `#dacaa9`, `#f2ead8`), **~20% dark walnut/calfskin folios** (concentrated on the lowest folio tiers), and **~15% cardinal burgundy & tarnished-gilt codices**.

### 3.3 Readable Gilded Latin Faculty Cartouches
Above every bookcase bay sits a Baroque scrolled cartouche bearing the Latin discipline of the shelves beneath it. Mission 7 generates crisp gilded-on-dark-walnut canvas plaques (`createCartoucheTexture`) inscribed with authentic Klementinum subjects:
- `THEOLOGIA`, `ASTRONOMIA`, `HISTORIA BOHEMIAE`, `MATHEMATICA`, `PATRISTICA`, `PHILOSOPHIA`, `SCRIPTURA SACRA`, `COSMOGRAPHIA`, `ARCHIVUM REGNI`
- Grand North Portal frieze: `COLLEGIUM CLEMENTINUM · MDCXLVIII`
- South Apse triumphal inscription: `SAPIENTIA AEDIFICAVIT SIBI DOMUM`

---

## 4. The Cantilevered Gallery (*Obvodový ochoz*) & Forged Gilt Balustrade

Running continuously around all four walls at `y = 1` (`4.6 m`), Klementinum's scholars' gallery projects subtly over the lower shelving on a **profiled cream-stucco and gilded coved cornice** supported by carved Baroque **S-scroll console corbels**.
- Its railing combines **lathe-turned walnut balusters** (`createBaroqueBalusterGeometry`) at structural piers with ornate **forged blackened wrought-iron and gold-leaf Baroque S-scrollwork panels (*kované zlacené mřížoví*)** and **crimson-and-gold Jesuit oval medallions** spaced rhythmically along the fascia — replacing chunky blocky geometry with authentic delicate 18th-century Czech ironwork.

---

## 5. Ceiling Vault, Window Lunettes & Jan Hiebel's Fresco Program

Between **1722 and 1727**, painter **Jan Hiebel** transformed the Klementinum ceiling into the **first fully frescoed library vault in Bohemia**.
- **Vault Geometry**: A high semicircular **barrel vault** pierced above every clerestory window by **curved semicircular lunettes (*klenební výseče*)** and articulated by heavy **gilded stucco transverse ribs (*klenební pasy*)**.
- **Illusionistic *Quadratura* & Iconography**: Painted architectural balustrades dissolve the masonry ceiling into luminous ochre, cerulean, and rose-gold Baroque heavens depicting:
  - The central **Temple of Wisdom (*Chrám moudrosti*)** illusionistic cupola,
  - **Apollo on Mount Parnassus** and the **Transfiguration on Mount Tabor**,
  - Allegories of *Scientia*, *Theologia*, *Astronomia*, and *Sapientia*,
  - Oval **gilded stucco portrait medallions** along the vault springing honoring Jesuit scholars and saints (*S. Ignatius*, *S. Franciscus Xaverius*, *B. Petrus Canisius*, *Edmundus Campion*).
- **Arched Baroque Clerestory Windows & Splayed Reveals (*Špalety*)**: Each of the tall clerestory bays features a genuine **semicircular arched Baroque window** recessed inside a deep, luminous cream-stucco splayed reveal (`createArchedWindowOpeningGeometry`), fitted with divided-light muntins, radial fanlight spokes, and gilded rocaille keystones. From the West clerestory (`z = 9, 14, 19`), warm slanted twilight **volumetric God-rays** pierce the hall — visibly brightening and stirring suspended golden dust when defenders open the venting casements (`openLibraryWindow`).

---

## 6. The Central Aisle of Astronomical & Geographic Instruments

Down the exact longitudinal axis of the real Klementinum hall marches a museum procession of scientific instruments proclaiming the Jesuit synthesis of faith and empirical cosmos:
1. **Dutch Willem Janszoon Blaeu & Venetian Vincenzo Coronelli Globes**: Monumental terrestrial and celestial spheres (`GLOBE_COORDS`) resting in four-legged turned-walnut cradles with lower compass-rose stretchers, engraved **octagonal zodiacal horizon rings** (bearing calendar months and signs of the zodiac), calibrated **brass meridian rings** tilted to Prague's `50°05' N` latitude, and high-resolution antique cartographic maps (constellation lines, ecliptic, compass roses, warm vellum oceans, and sepia continents). Additional non-blocking flanking globes adorn the South Apse corners without obstructing any walkable tile.
2. **Central Gilded Brass Armillary Orrery (`ARMILLARY_COORD`)**: A grand Tycho Brahe-tradition multi-ring armillary sphere with ecliptic band, zodiac markings, meridian, equatorial/tropic rings, central gilded sun/earth core, and turned marble-and-walnut pedestal.
3. **Jan Klein's Jesuit Astronomical Clocks**: Flanking the South Apse entrance (`x = 9.3` & `14.7`, `z = 21.3`), tall ebony-and-walnut floor clocks framed by gilded spiral colonnettes, twin painted **Tychonic & Copernican planetary dials**, curved Baroque hoods, brass pendulums, and gilded celestial-sphere finials.

---

## 7. Surrounding Klementinum Complex (`PragueSurroundings.tsx`)

Looking beyond the library's perimeter walls toward the Vltava and Old Town skyline, Mission 7 situates the hall inside the real Jesuit college precinct:
- **Astronomical Tower (*Astronomická věž Klementina*)**: Rising directly south-east of the hall outside `MISSION7_BOARD_BOUNDS`, built with cream Baroque stucco stories, stone stringcourses, corner pilasters, tall arched windows, an octagonal gallery lantern, a copper-green Baroque onion spire, and a silhouetted gilded **Atlas carrying the celestial globe** at its summit.
- **Church of St. Salvator (*Kostel sv. Salvátora*)**: Positioned west-southwest toward Charles Bridge and the Vltava, featuring its monumental Baroque facade, copper-green dome with lantern cupola, and characteristic twin spires framing the western horizon toward Prague Castle.

---

## 8. Tactical-Visual Compliance Checklist (ADR-0007 & ADR-0022)

1. **Pillar 1 (Grid & Floor Calmness)**: All architectural opulence lives on the perimeter bookcases, columns, gallery balustrades, arched clerestory windows, vault springings, and dedicated obstacle tiles (`low_cover`, `high_wall`, `pillar`). Walkable parquet tiles remain low-contrast and completely free of center clutter.
2. **Pillar 2 (60-30-10 Balance)**: Calm warm oak parquet + cream stucco + ivory parchment occupy the 60% serene visual field; dark walnut bookcases and wrought iron form the 30% structural mass; saturated crimson catalog bands/drapes, royal gold capitals/cartouches, and warm candlelight form the 10% baroque focal accents.
3. **ADR-0022 Zero-`<pointLight>` Budget**: `KlementinumLibraryDressing.tsx` uses **zero `<pointLight>` JSX elements**; all physical point illumination remains strictly anchored in `KLEMENTINUM_LIBRARY_FIXTURES` (`src/core/diegeticLights.ts`).
4. **Clean Cutaway Discipline**: Every camera-facing wall, bookcase, window, and vault springing obeys `cutawayWalls` (`KLEMENTINUM_LIBRARY_GEOMETRY`) so rotating the camera never occludes units, cover shields, or royal codices.
