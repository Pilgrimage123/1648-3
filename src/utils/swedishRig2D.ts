/**
 * Historical 1648 Prague Defenders & Swedish Army 2D Cut-out Skeletal Rig & Animation State Machine
 * (/src/utils/swedishRig2D.ts).
 *
 * Pure TypeScript module (zero DOM / zero Three.js dependencies) powering:
 * 1. Authentic 1648 Prague Defenders (Bohemian/Imperial Militia, Jesuit Student Legion, & Grand Priory):
 *    - `colloredo_marshal`: Field Marshal & Grand Prior Rudolf Count Colloredo-Wallsee caught in his sleep
 *      in the Piano Nobile bedroom on 26 July 1648 — wearing a billowing white linen nightshirt
 *      (`noční košile`) with lace collar & gold hem embroidery, scarlet Order of Malta ribbon &
 *      8-pointed Maltese cross pendant, crimson velvet nightcap over silver hair curls, bare lower legs
 *      in velvet slippers (`trepky`) with gold buckles, asymmetrical Lützen 1632 war-wound limp gait,
 *      carved walking cane in his supporting hand, and silver wheellock pistol in his shooting hand.
 *    - `jan_matej_valet`: Personal valet Jan Matěj — buff-leather coat (`kolet`) with hastily strapped
 *      steel half-cuirass & gorget, crimson house cloak, cavalier hat with scarlet-gold plume,
 *      wheellock dragoon carbine, and valet's heavy cleaver/tesák at hip.
 *    - `vaclav_scribe`: Clementinum student & scribe Václav z Michalovic — dark indigo/black scholar coat
 *      with gold academic buttons, white falling linen collar, crimson-lined student cloak, feathered
 *      scholar slouch hat, captured lightened Swedish M1624 musket (NO furketa) & waist cartridge box.
 *    - `bartolomej_armorer`: Maltese master armorer Brother Bartoloměj — heavy blackened three-quarter
 *      plate cuirass & thigh tassets with white 8-pointed Maltese cross on breastplate, scarlet cloak,
 *      plumed cavalier hat, full 12 Apostles bandolier, and older heavy matchlock musket WITH wooden furketa.
 *    - `plachy_jesuit`: Legendary ~2m tall Jesuit Father Jiří Plachý (Ferus) — long black Jesuit cassock
 *      (`sutana`) & billowing black mantle, steel gorget over chest, 4-ridged black Jesuit biretta (`biret`)
 *      pulled low over brow, raised gilded crucifix in left hand, and wheellock pistol in right hand.
 *    - `havel_butcher`: Old Town butcher guild fighter Havel Řezáč — russet-brown artisan tunic,
 *      blood-stained linen butcher's apron, leather bracers, wide dark felt burgher hat, heavy steel
 *      butcher's cleaver (`řeznický sekáč`) in off-hand, and wheellock pistol.
 *    - `ondrej_thief`: Rooftop & rope scout Ondřej Štěrba — dark slate nocturnal cloak, coiled hemp
 *      climbing rope slung diagonally across chest, low dark cavalier cap, rope dagger & wheellock pistol.
 *    - `klementinum_student`: Clementinum Student Legionnaire (`Žák Klementina`) — black academic tunic
 *      with gold trim & white collar, student hat with golden university ribbon & red-white Bohemian
 *      cockade, rapier at hip, and wheellock pistol.
 * 2. Authentic 1648 Königsmark / Karl Gustav Swedish Brigade Liveries & Troop Classes:
 *    - Modernized M1624 Lightened Musket WITHOUT furketa (`yellow_brigade`, `blue_brigade`,
 *      `green_veteran`, `m3_carolean`) vs. Older Heavy Matchlock WITH wooden furketa
 *      (`belvedere_heavy_musketeer`), plus `odowalsky_officer`, `red_pikeman`, `artillery_constable`,
 *      `m2_harrier`, and `m2_occultist`.
 * 3. Hierarchical skeletal joint state machine with smooth angle lerping, asymmetric limping gait
 *    for Count Colloredo, analytical 2-bone 2D IK arms, and damped secondary motion physics.
 */

import type { ScenarioId, UnitArchetype } from "../core/types";

export type SwedishProfileId =
  // --- 1648 Prague Defenders (Pražané) ---
  | "colloredo_marshal"
  | "jan_matej_valet"
  | "vaclav_scribe"
  | "bartolomej_armorer"
  | "plachy_jesuit"
  | "havel_butcher"
  | "ondrej_thief"
  | "klementinum_student"
  | "sipek_miller"
  | "klara_apothecary"
  | "matyas_smith"
  | "tadeas_astronomer"
  | "elias_optician"
  | "barbora_printer"
  | "krystof_captain"
  | "ludvik_bellfounder"
  | "dorota_raftswoman"
  | "balbin_scholar"
  | "kaspar_bookbinder"
  | "veronika_marksman"
  // --- 1648 Swedish Army (Švédové) ---
  | "odowalsky_officer"
  | "yellow_brigade"
  | "blue_brigade"
  | "green_veteran"
  | "belvedere_heavy_musketeer"
  | "red_pikeman"
  | "artillery_constable"
  | "m3_carolean"
  | "m5_arsonist"
  | "m6_miner"
  | "m6_cuirassier"
  | "m7_holm_commissar"
  | "m7_book_looter"
  | "m2_harrier"
  | "m2_occultist"
  | "m4_firemaster";

export type SwedishHeadgearKind =
  | "slokhatt"
  | "zischagge"
  | "morion"
  | "karpus"
  | "constable_cap"
  | "hood"
  | "mitre"
  | "nightcap"
  | "jesuit_biretta"
  | "burgher_hat"
  | "student_hat"
  | "baroque_bonnet"
  | "linen_coif"
  | "headscarf"
  | "artisan_cap";

export type SwedishWeaponKind =
  | "light_musket"
  | "heavy_musket_furketa"
  | "pike_and_musket"
  | "officer_carbine"
  | "constable_luntstock"
  | "harrier_blade"
  | "occultist_censer"
  | "colloredo_cane_pistol"
  | "plachy_crucifix_pistol"
  | "havel_cleaver_pistol"
  | "ondrej_knife_pistol"
  | "student_pistol";

export type SwedishFootwearKind = "skor" | "riding_boots" | "night_slippers";
export type SwedishSidearmKind = "rapier" | "katzbalger" | "palash" | "dagger" | "cleaver" | "none";
export type SwedishBeardKind =
  | "mustache_goatee"
  | "full_nordic"
  | "stubble"
  | "eyepatch"
  | "silver_marshal"
  | "clean_youth"
  | "feminine";

export type GarmentCutKind =
  | "kabatec"
  | "nightshirt"
  | "jesuit_cassock"
  | "baroque_gown_burgher"
  | "baroque_gown_artisan"
  | "artisan_civilian"
  | "scholar_gown";

export interface SwedishSashStyle {
  primary: string;
  secondary: string;
  fringe: string;
}

export interface SwedishTroopProfile {
  id: SwedishProfileId;
  faction: "player" | "enemy";
  brigadeName: string;
  /** Garment cut: standard mid-thigh kabátec/kolet, long flowing white nightshirt, or ankle-length Jesuit cassock */
  garmentCut: GarmentCutKind;
  /** Vertical stature multiplier (1.0 standard, 1.07 towering Father Jiří Plachý) */
  heightScale: number;
  /** Asymmetric Lützen 1632 war-wound limp gait & cane support (Marshal Colloredo) */
  hasLimp: boolean;
  /** Matte wool vadmal, linen nightshirt, Jesuit cloth, or ochre buff leather (kolet) palette */
  coatBase: string;
  coatLight: string;
  coatShadow: string;
  cuffColor: string;
  liningColor: string;
  buttonColor: string;
  isBuffLeather: boolean;
  /** White linen falling collar & shirt cuffs peeking from coat sleeves */
  hasFallingCollar: boolean;
  hasLaceTrim: boolean;
  shirtColor: string;
  /** Knee-length Pluderhosen / Pumphosen, stockings (or bare legs in nightshirt), footwear */
  breechesColor: string;
  breechesShadow: string;
  stockingsColor: string;
  footwear: SwedishFootwearKind;
  bootColor: string;
  /** Heavy circular cloak (kapp / plášť) */
  hasCloak: boolean;
  cloakColor: string;
  cloakShadow: string;
  cloakLining: string;
  /** Chest armor / apron / special Prague defender insignia */
  hasCuirass: boolean;
  hasTassets: boolean;
  /** Steel gorget (`nákrčník`) worn over cassock or coat */
  hasGorget: boolean;
  /** 8-pointed white Order of Malta cross on chest (Colloredo & Brother Bartoloměj) */
  hasMalteseCross: boolean;
  /** Blood-stained cream linen butcher's apron (Havel Řezáč) */
  hasButcherApron: boolean;
  /** Coiled hemp climbing rope slung diagonally across chest (Ondřej Štěrba) */
  hasCoiledRope: boolean;
  /** Wax-sealed imperial parchment scroll at waist (Colloredo / Scribe) */
  hasParchmentScroll: boolean;
  /** Traditional 12 Apostles leather cross-belt with wooden/tin powder flasks */
  hasBandolier: boolean;
  apostleCount: number;
  apostleColor: string;
  /** Waist leather cartridge box (`patronkök` / `patrontaška`) with paper cartridges */
  hasCartridgeBox: boolean;
  /** True for M1624 troops reloading via paper cartridges instead of loose apostle flasks */
  usesPaperCartridges: boolean;
  hasLeatherApron: boolean;
  hasToolSatchel: boolean;
  sash: SwedishSashStyle | null;
  /** Headgear & face */
  headgear: SwedishHeadgearKind;
  hatColor: string;
  hatShadow: string;
  ribbonColor: string;
  plumePrimary: string | null;
  plumeSecondary: string | null;
  skinTone: string;
  hairColor: string;
  beard: SwedishBeardKind;
  /** Armaments */
  primaryWeapon: SwedishWeaponKind;
  sidearm: SwedishSidearmKind;
  hasBackBanner: boolean;
  /** 1648 campaign weathering */
  mudIntensity: number;
  scratchSeed: number;
}

const TROOP_PROFILES: Record<SwedishProfileId, SwedishTroopProfile> = {
  // =========================================================================
  // 1648 PRAGUE DEFENDERS (PRAŽANÉ — VELKOPŘEVORSTVÍ, MĚŠŤANÉ & KLEMENTINUM)
  // =========================================================================

  colloredo_marshal: {
    id: "colloredo_marshal",
    faction: "player",
    brigadeName: "Polní maršál Rudolf hrabě Colloredo (V noční košili · Velkopřevor)",
    garmentCut: "nightshirt",
    heightScale: 1.0,
    hasLimp: true,
    // Billowing pleated white-cream linen nightshirt with gold hem trim
    coatBase: "#f4f1ea",
    coatLight: "#ffffff",
    coatShadow: "#cbd5e1",
    cuffColor: "#f8fafc",
    liningColor: "#eab308",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: true,
    shirtColor: "#ffffff",
    // Under long nightshirt: bare lower calves & crimson velvet slippers (`trepky`) with gold buckles
    breechesColor: "#f4f1ea",
    breechesShadow: "#cbd5e1",
    stockingsColor: "#f1c7a6",
    footwear: "night_slippers",
    bootColor: "#991b1b",
    hasCloak: false,
    cloakColor: "#7f1d1d",
    cloakShadow: "#450a0a",
    cloakLining: "#facc15",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: true,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: true,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#6d4c2f",
    hasCartridgeBox: false,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: false,
    // Scarlet Grand Prior ribbon of the Sovereign Military Order of Malta
    sash: { primary: "#dc2626", secondary: "#991b1b", fringe: "#facc15" },
    headgear: "nightcap",
    hatColor: "#991b1b",
    hatShadow: "#450a0a",
    ribbonColor: "#facc15",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#f3c9a6",
    hairColor: "#f1f5f9",
    beard: "silver_marshal",
    primaryWeapon: "colloredo_cane_pistol",
    sidearm: "none",
    hasBackBanner: false,
    mudIntensity: 0.22,
    scratchSeed: 7,
  },

  jan_matej_valet: {
    id: "jan_matej_valet",
    faction: "player",
    brigadeName: "Jan Matěj (Osobní komorník maršála · Kolečková karabina)",
    garmentCut: "kabatec",
    heightScale: 1.0,
    hasLimp: false,
    // Ochre buff leather coat (`kolet`) with hastily strapped half-cuirass & crimson house cloak
    coatBase: "#c99b56",
    coatLight: "#e5c488",
    coatShadow: "#7c5827",
    cuffColor: "#b91c1c",
    liningColor: "#7f1d1d",
    buttonColor: "#facc15",
    isBuffLeather: true,
    hasFallingCollar: true,
    hasLaceTrim: true,
    shirtColor: "#f8f4e8",
    breechesColor: "#543822",
    breechesShadow: "#2e1d10",
    stockingsColor: "#991b1b",
    footwear: "riding_boots",
    bootColor: "#1f1510",
    hasCloak: true,
    cloakColor: "#991b1b",
    cloakShadow: "#450a0a",
    cloakLining: "#eab308",
    hasCuirass: true,
    hasTassets: false,
    hasGorget: true,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#6d4c2f",
    hasCartridgeBox: true,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: { primary: "#dc2626", secondary: "#facc15", fringe: "#fef08a" },
    headgear: "slokhatt",
    hatColor: "#261e1a",
    hatShadow: "#120d0b",
    ribbonColor: "#dc2626",
    plumePrimary: "#dc2626",
    plumeSecondary: "#facc15",
    skinTone: "#eec29c",
    hairColor: "#4a2e1b",
    beard: "mustache_goatee",
    primaryWeapon: "officer_carbine",
    sidearm: "cleaver",
    hasBackBanner: false,
    mudIntensity: 0.48,
    scratchSeed: 19,
  },

  vaclav_scribe: {
    id: "vaclav_scribe",
    faction: "player",
    brigadeName: "Václav z Michalovic (Klementinský student & písař · M1624 bez furkety)",
    garmentCut: "scholar_gown",
    heightScale: 1.0,
    hasLimp: false,
    // Deep indigo-slate academic coat with gold embroidery & crimson-lined scholar cloak
    coatBase: "#1e3252",
    coatLight: "#2e4b78",
    coatShadow: "#0d1729",
    cuffColor: "#b91c1c",
    liningColor: "#991b1b",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#f8fafc",
    breechesColor: "#17253d",
    breechesShadow: "#0b1220",
    stockingsColor: "#7f1d1d",
    footwear: "skor",
    bootColor: "#1c1512",
    hasCloak: true,
    cloakColor: "#17253d",
    cloakShadow: "#090f1a",
    cloakLining: "#b91c1c",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: true,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#6c4829",
    // Captured modern Swedish M1624 lightened musket WITHOUT furketa + waist cartridge box
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: { primary: "#dc2626", secondary: "#f8fafc", fringe: "#facc15" },
    headgear: "slokhatt",
    hatColor: "#1c222d",
    hatShadow: "#0b0e14",
    ribbonColor: "#facc15",
    plumePrimary: "#fef08a",
    plumeSecondary: "#dc2626",
    skinTone: "#f2c8a4",
    hairColor: "#5c3b23",
    beard: "clean_youth",
    primaryWeapon: "light_musket",
    sidearm: "rapier",
    hasBackBanner: false,
    mudIntensity: 0.46,
    scratchSeed: 23,
  },

  bartolomej_armorer: {
    id: "bartolomej_armorer",
    faction: "player",
    brigadeName: "Bratr Bartoloměj (Maltézský zbrojmistr · Těžká mušketa s furketou)",
    garmentCut: "kabatec",
    heightScale: 1.02,
    hasLimp: false,
    // Crimson Maltese military doublet under heavy three-quarter plate cuirass & tassets
    coatBase: "#8f1d1d",
    coatLight: "#b92b2b",
    coatShadow: "#4c0d0d",
    cuffColor: "#d97706",
    liningColor: "#78350f",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#f3eee2",
    breechesColor: "#4a2c18",
    breechesShadow: "#29170b",
    stockingsColor: "#78350f",
    footwear: "riding_boots",
    bootColor: "#1c130e",
    hasCloak: true,
    cloakColor: "#7f1d1d",
    cloakShadow: "#3b0707",
    cloakLining: "#d4a73f",
    hasCuirass: true,
    hasTassets: true,
    hasGorget: true,
    hasMalteseCross: true,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: true,
    apostleCount: 12,
    apostleColor: "#634124",
    hasCartridgeBox: false,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: null,
    headgear: "slokhatt",
    hatColor: "#241d19",
    hatShadow: "#100c0a",
    ribbonColor: "#facc15",
    plumePrimary: "#dc2626",
    plumeSecondary: "#f8fafc",
    skinTone: "#e6b790",
    hairColor: "#523a28",
    beard: "full_nordic",
    primaryWeapon: "heavy_musket_furketa",
    sidearm: "katzbalger",
    hasBackBanner: false,
    mudIntensity: 0.62,
    scratchSeed: 29,
  },

  plachy_jesuit: {
    id: "plachy_jesuit",
    faction: "player",
    brigadeName: "Páter Jiří Plachý S.J. (Velitel studentské legie Klementina)",
    garmentCut: "jesuit_cassock",
    // Historically renowned ~2-meter stature towering over Prague students
    heightScale: 1.07,
    hasLimp: false,
    // Deep matte-black Jesuit cassock (`sutana`) & billowing black scholar mantle
    coatBase: "#1c1c21",
    coatLight: "#2e2e36",
    coatShadow: "#0b0b0e",
    cuffColor: "#27272a",
    liningColor: "#18181b",
    buttonColor: "#09090b",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#f8fafc",
    breechesColor: "#141418",
    breechesShadow: "#09090b",
    stockingsColor: "#18181b",
    footwear: "skor",
    bootColor: "#12100e",
    hasCloak: true,
    cloakColor: "#18181c",
    cloakShadow: "#08080a",
    cloakLining: "#27272a",
    hasCuirass: false,
    hasTassets: false,
    // Steel military gorget (`nákrčník`) worn over his black Jesuit cassock
    hasGorget: true,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: null,
    headgear: "jesuit_biretta",
    hatColor: "#18181c",
    hatShadow: "#09090b",
    ribbonColor: "#27272a",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#ecc19c",
    hairColor: "#3b281a",
    beard: "mustache_goatee",
    primaryWeapon: "plachy_crucifix_pistol",
    sidearm: "rapier",
    hasBackBanner: false,
    mudIntensity: 0.56,
    scratchSeed: 37,
  },

  havel_butcher: {
    id: "havel_butcher",
    faction: "player",
    brigadeName: "Havel Řezáč (Staroměstský cech řezníků)",
    garmentCut: "artisan_civilian",
    heightScale: 1.01,
    hasLimp: false,
    // Sturdy russet-brown artisan tunic with rolled sleeves & blood-stained linen butcher's apron
    coatBase: "#753f2c",
    coatLight: "#96543d",
    coatShadow: "#422116",
    cuffColor: "#dfd6c3",
    liningColor: "#573022",
    buttonColor: "#b48a46",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#e7decb",
    breechesColor: "#4a372b",
    breechesShadow: "#261c15",
    stockingsColor: "#78716c",
    footwear: "riding_boots",
    bootColor: "#241913",
    hasCloak: false,
    cloakColor: "#3b2318",
    cloakShadow: "#1c100a",
    cloakLining: "#753f2c",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: true,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: null,
    headgear: "burgher_hat",
    hatColor: "#382417",
    hatShadow: "#1a1009",
    ribbonColor: "#b91c1c",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#eab993",
    hairColor: "#3d2314",
    beard: "stubble",
    primaryWeapon: "havel_cleaver_pistol",
    sidearm: "cleaver",
    hasBackBanner: false,
    mudIntensity: 0.76,
    scratchSeed: 47,
  },

  ondrej_thief: {
    id: "ondrej_thief",
    faction: "player",
    brigadeName: "Ondřej Štěrba (Lezec po střechách a lanech)",
    garmentCut: "kabatec",
    heightScale: 0.99,
    hasLimp: false,
    // Dark slate nocturnal jerkin & cloak with coiled hemp climbing rope across chest
    coatBase: "#283548",
    coatLight: "#3b4d66",
    coatShadow: "#131a24",
    cuffColor: "#475569",
    liningColor: "#1e293b",
    buttonColor: "#94a3b8",
    isBuffLeather: false,
    hasFallingCollar: false,
    hasLaceTrim: false,
    shirtColor: "#d6cfc2",
    breechesColor: "#1f2733",
    breechesShadow: "#0f131a",
    stockingsColor: "#334155",
    footwear: "skor",
    bootColor: "#171412",
    hasCloak: true,
    cloakColor: "#1e293b",
    cloakShadow: "#0b101a",
    cloakLining: "#334155",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: true,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: null,
    headgear: "burgher_hat",
    hatColor: "#1f2937",
    hatShadow: "#0c1118",
    ribbonColor: "#94a3b8",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#e8bc97",
    hairColor: "#2b211a",
    beard: "stubble",
    primaryWeapon: "ondrej_knife_pistol",
    sidearm: "dagger",
    hasBackBanner: false,
    mudIntensity: 0.64,
    scratchSeed: 53,
  },

  klementinum_student: {
    id: "klementinum_student",
    faction: "player",
    brigadeName: "Žák Klementina (Studentská legie Pražské univerzity)",
    garmentCut: "scholar_gown",
    heightScale: 0.98,
    hasLimp: false,
    // Dark scholar coat with gold university trim, white falling collar & Bohemian red-white ribbon
    coatBase: "#222938",
    coatLight: "#343f54",
    coatShadow: "#10141d",
    cuffColor: "#b91c1c",
    liningColor: "#7f1d1d",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#f8fafc",
    breechesColor: "#1a202c",
    breechesShadow: "#0c0f17",
    stockingsColor: "#7f1d1d",
    footwear: "skor",
    bootColor: "#1c1613",
    hasCloak: true,
    cloakColor: "#1a202c",
    cloakShadow: "#0a0d14",
    cloakLining: "#991b1b",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: { primary: "#dc2626", secondary: "#f8fafc", fringe: "#facc15" },
    headgear: "student_hat",
    hatColor: "#1c1917",
    hatShadow: "#09090b",
    ribbonColor: "#facc15",
    plumePrimary: "#dc2626",
    plumeSecondary: "#f8fafc",
    skinTone: "#f0c5a0",
    hairColor: "#5c3c24",
    beard: "clean_youth",
    primaryWeapon: "student_pistol",
    sidearm: "rapier",
    hasBackBanner: false,
    mudIntensity: 0.58,
    scratchSeed: 61,
  },

  // =========================================================================
  // 1648 SWEDISH ARMY (ŠVÉDOVÉ — KÖNIGSMARCK & KARL GUSTAV)
  // =========================================================================

  odowalsky_officer: {
    id: "odowalsky_officer",
    faction: "enemy",
    brigadeName: "Königsmarkův důstojník (Kolet & Šerpa)",
    garmentCut: "kabatec",
    heightScale: 1.0,
    hasLimp: false,
    coatBase: "#c79a58",
    coatLight: "#e3c58b",
    coatShadow: "#7a5628",
    cuffColor: "#1d4ed8",
    liningColor: "#1e3a8a",
    buttonColor: "#facc15",
    isBuffLeather: true,
    hasFallingCollar: true,
    hasLaceTrim: true,
    shirtColor: "#f8f4e8",
    breechesColor: "#5e4429",
    breechesShadow: "#332212",
    stockingsColor: "#1e3a8a",
    footwear: "riding_boots",
    bootColor: "#241811",
    hasCloak: true,
    cloakColor: "#1a3566",
    cloakShadow: "#0b1830",
    cloakLining: "#d4a73f",
    hasCuirass: true,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#6d4c2f",
    hasCartridgeBox: false,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: { primary: "#facc15", secondary: "#1d4ed8", fringe: "#fef08a" },
    headgear: "zischagge",
    hatColor: "#334155",
    hatShadow: "#0f172a",
    ribbonColor: "#facc15",
    plumePrimary: "#facc15",
    plumeSecondary: "#2563eb",
    skinTone: "#ecc19b",
    hairColor: "#543722",
    beard: "mustache_goatee",
    primaryWeapon: "officer_carbine",
    sidearm: "palash",
    hasBackBanner: false,
    mudIntensity: 0.52,
    scratchSeed: 17,
  },

  yellow_brigade: {
    id: "yellow_brigade",
    faction: "enemy",
    brigadeName: "Žlutá brigáda (Královská garda — M1624 bez furkety)",
    garmentCut: "kabatec",
    heightScale: 1.0,
    hasLimp: false,
    coatBase: "#d8a528",
    coatLight: "#f4ce5e",
    coatShadow: "#875d10",
    cuffColor: "#1d4ed8",
    liningColor: "#1e3a8a",
    buttonColor: "#e2e8f0",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#f4efe2",
    breechesColor: "#ba891f",
    breechesShadow: "#69480c",
    stockingsColor: "#b91c1c",
    footwear: "skor",
    bootColor: "#2a1d15",
    hasCloak: false,
    cloakColor: "#1e3a8a",
    cloakShadow: "#0f1e47",
    cloakLining: "#d8a528",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#6c4829",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: null,
    headgear: "slokhatt",
    hatColor: "#29221d",
    hatShadow: "#14100d",
    ribbonColor: "#2563eb",
    plumePrimary: "#facc15",
    plumeSecondary: "#2563eb",
    skinTone: "#ecc19c",
    hairColor: "#b47b34",
    beard: "full_nordic",
    primaryWeapon: "light_musket",
    sidearm: "rapier",
    hasBackBanner: false,
    mudIntensity: 0.65,
    scratchSeed: 31,
  },

  blue_brigade: {
    id: "blue_brigade",
    faction: "enemy",
    brigadeName: "Modrá brigáda (Mušketýr — M1624 bez furkety)",
    garmentCut: "kabatec",
    heightScale: 1.0,
    hasLimp: false,
    coatBase: "#204ca6",
    coatLight: "#3b71d6",
    coatShadow: "#102657",
    cuffColor: "#eab308",
    liningColor: "#ca8a04",
    buttonColor: "#cbd5e1",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#efe9db",
    breechesColor: "#1c3c82",
    breechesShadow: "#0e1f47",
    stockingsColor: "#eab308",
    footwear: "skor",
    bootColor: "#271c15",
    hasCloak: true,
    cloakColor: "#253042",
    cloakShadow: "#111722",
    cloakLining: "#ca8a04",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: true,
    apostleCount: 11,
    apostleColor: "#755132",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: null,
    headgear: "slokhatt",
    hatColor: "#27211d",
    hatShadow: "#110e0c",
    ribbonColor: "#facc15",
    plumePrimary: "#facc15",
    plumeSecondary: "#f8fafc",
    skinTone: "#ecc39f",
    hairColor: "#6b4728",
    beard: "mustache_goatee",
    primaryWeapon: "light_musket",
    sidearm: "rapier",
    hasBackBanner: false,
    mudIntensity: 0.72,
    scratchSeed: 43,
  },

  green_veteran: {
    id: "green_veteran",
    faction: "enemy",
    brigadeName: "Zelená brigáda (Polní vadmal — M1624 bez furkety)",
    garmentCut: "kabatec",
    heightScale: 1.0,
    hasLimp: false,
    coatBase: "#70665a",
    coatLight: "#928778",
    coatShadow: "#3d372f",
    cuffColor: "#2d6a42",
    liningColor: "#1f4d30",
    buttonColor: "#cbd5e1",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#ebe4d4",
    breechesColor: "#574c41",
    breechesShadow: "#302922",
    stockingsColor: "#e2dccf",
    footwear: "skor",
    bootColor: "#291e16",
    hasCloak: false,
    cloakColor: "#354a39",
    cloakShadow: "#19261c",
    cloakLining: "#7d7263",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5f4127",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: null,
    headgear: "karpus",
    hatColor: "#2e5e3d",
    hatShadow: "#183321",
    ribbonColor: "#facc15",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#e5b892",
    hairColor: "#4c3828",
    beard: "stubble",
    primaryWeapon: "light_musket",
    sidearm: "rapier",
    hasBackBanner: false,
    mudIntensity: 0.82,
    scratchSeed: 59,
  },

  belvedere_heavy_musketeer: {
    id: "belvedere_heavy_musketeer",
    faction: "enemy",
    brigadeName: "Zelená brigáda (Těžký mušketýr s furketou)",
    garmentCut: "kabatec",
    heightScale: 1.0,
    hasLimp: false,
    coatBase: "#685f53",
    coatLight: "#8a7f71",
    coatShadow: "#39332b",
    cuffColor: "#2d6a42",
    liningColor: "#1d4a2d",
    buttonColor: "#cbd5e1",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#e8e0cf",
    breechesColor: "#4f463c",
    breechesShadow: "#2c2620",
    stockingsColor: "#dfd8c8",
    footwear: "skor",
    bootColor: "#261c14",
    hasCloak: true,
    cloakColor: "#314736",
    cloakShadow: "#17241a",
    cloakLining: "#7d7263",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: true,
    apostleCount: 12,
    apostleColor: "#634327",
    hasCartridgeBox: false,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: null,
    headgear: "karpus",
    hatColor: "#2a5738",
    hatShadow: "#152e1d",
    ribbonColor: "#facc15",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#e2b58e",
    hairColor: "#483526",
    beard: "full_nordic",
    primaryWeapon: "heavy_musket_furketa",
    sidearm: "rapier",
    hasBackBanner: false,
    mudIntensity: 0.84,
    scratchSeed: 67,
  },

  red_pikeman: {
    id: "red_pikeman",
    faction: "enemy",
    brigadeName: "Červená brigáda (Útočný pikenýr-mušketýr)",
    garmentCut: "kabatec",
    heightScale: 1.0,
    hasLimp: false,
    coatBase: "#a12b2b",
    coatLight: "#c84444",
    coatShadow: "#591313",
    cuffColor: "#eab308",
    liningColor: "#78350f",
    buttonColor: "#eab308",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#f0eadc",
    breechesColor: "#632020",
    breechesShadow: "#360e0e",
    stockingsColor: "#d6a42b",
    footwear: "skor",
    bootColor: "#231914",
    hasCloak: false,
    cloakColor: "#3d1818",
    cloakShadow: "#1f0b0b",
    cloakLining: "#eab308",
    hasCuirass: true,
    hasTassets: true,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: true,
    apostleCount: 11,
    apostleColor: "#6b4728",
    hasCartridgeBox: false,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: null,
    headgear: "morion",
    hatColor: "#2a313b",
    hatShadow: "#0e1218",
    ribbonColor: "#facc15",
    plumePrimary: "#facc15",
    plumeSecondary: "#2563eb",
    skinTone: "#e9bc97",
    hairColor: "#8b5a2b",
    beard: "full_nordic",
    primaryWeapon: "pike_and_musket",
    sidearm: "katzbalger",
    hasBackBanner: false,
    mudIntensity: 0.78,
    scratchSeed: 73,
  },

  artillery_constable: {
    id: "artillery_constable",
    faction: "enemy",
    brigadeName: "Švédský dělostřelec (Konstábl)",
    garmentCut: "kabatec",
    heightScale: 1.0,
    hasLimp: false,
    coatBase: "#393e4a",
    coatLight: "#545b6b",
    coatShadow: "#1b1e24",
    cuffColor: "#734a29",
    liningColor: "#4a3322",
    buttonColor: "#b48a46",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#dfd7c5",
    breechesColor: "#2d2a27",
    breechesShadow: "#171513",
    stockingsColor: "#78716c",
    footwear: "skor",
    bootColor: "#1e1612",
    hasCloak: false,
    cloakColor: "#292524",
    cloakShadow: "#141110",
    cloakLining: "#57534e",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: false,
    usesPaperCartridges: false,
    hasLeatherApron: true,
    hasToolSatchel: true,
    sash: { primary: "#dc2626", secondary: "#991b1b", fringe: "#f59e0b" },
    headgear: "constable_cap",
    hatColor: "#272320",
    hatShadow: "#12100e",
    ribbonColor: "#dc2626",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#e1b28c",
    hairColor: "#443429",
    beard: "stubble",
    primaryWeapon: "constable_luntstock",
    sidearm: "dagger",
    hasBackBanner: false,
    mudIntensity: 0.86,
    scratchSeed: 89,
  },

  m3_carolean: {
    id: "m3_carolean",
    faction: "enemy",
    brigadeName: "Karolinský mušketýr (Prachová hlídka — M1624 bez furkety)",
    garmentCut: "kabatec",
    heightScale: 1.0,
    hasLimp: false,
    coatBase: "#1e4596",
    coatLight: "#396ac9",
    coatShadow: "#0e204a",
    cuffColor: "#dc2626",
    liningColor: "#991b1b",
    buttonColor: "#eab308",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#f1ebdd",
    breechesColor: "#1c3670",
    breechesShadow: "#0d1b3b",
    stockingsColor: "#e7e1d3",
    footwear: "skor",
    bootColor: "#221812",
    hasCloak: false,
    cloakColor: "#1d2a44",
    cloakShadow: "#0c1321",
    cloakLining: "#dc2626",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#6d4829",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: { primary: "#dc2626", secondary: "#991b1b", fringe: "#facc15" },
    headgear: "slokhatt",
    hatColor: "#26201c",
    hatShadow: "#120f0d",
    ribbonColor: "#dc2626",
    plumePrimary: "#facc15",
    plumeSecondary: "#dc2626",
    skinTone: "#eabfa0",
    hairColor: "#754f2b",
    beard: "mustache_goatee",
    primaryWeapon: "light_musket",
    sidearm: "rapier",
    hasBackBanner: false,
    mudIntensity: 0.74,
    scratchSeed: 101,
  },

  m2_harrier: {
    id: "m2_harrier",
    faction: "enemy",
    brigadeName: "Švédský harcovník",
    garmentCut: "kabatec",
    heightScale: 1.0,
    hasLimp: false,
    coatBase: "#343740",
    coatLight: "#4c505c",
    coatShadow: "#17191e",
    cuffColor: "#991b1b",
    liningColor: "#7f1d1d",
    buttonColor: "#94a3b8",
    isBuffLeather: false,
    hasFallingCollar: false,
    hasLaceTrim: false,
    shirtColor: "#d6cfc2",
    breechesColor: "#27272a",
    breechesShadow: "#121215",
    stockingsColor: "#52525b",
    footwear: "skor",
    bootColor: "#181412",
    hasCloak: true,
    cloakColor: "#242429",
    cloakShadow: "#0d0d10",
    cloakLining: "#991b1b",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: false,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: { primary: "#b91c1c", secondary: "#7f1d1d", fringe: "#facc15" },
    headgear: "hood",
    hatColor: "#33363f",
    hatShadow: "#13151a",
    ribbonColor: "#dc2626",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#d8baa0",
    hairColor: "#292524",
    beard: "stubble",
    primaryWeapon: "harrier_blade",
    sidearm: "dagger",
    hasBackBanner: false,
    mudIntensity: 0.68,
    scratchSeed: 113,
  },

  m2_occultist: {
    id: "m2_occultist",
    faction: "enemy",
    brigadeName: "Švédský polní inkvizitor",
    garmentCut: "kabatec",
    heightScale: 1.0,
    hasLimp: false,
    coatBase: "#1e326e",
    coatLight: "#314fa8",
    coatShadow: "#0c1533",
    cuffColor: "#eab308",
    liningColor: "#854d0e",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: false,
    hasLaceTrim: false,
    shirtColor: "#e7dec8",
    breechesColor: "#172554",
    breechesShadow: "#0a1026",
    stockingsColor: "#1e293b",
    footwear: "riding_boots",
    bootColor: "#13151c",
    hasCloak: true,
    cloakColor: "#172554",
    cloakShadow: "#080d21",
    cloakLining: "#d4a73f",
    hasCuirass: true,
    hasTassets: true,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: false,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: { primary: "#eab308", secondary: "#1e3a8a", fringe: "#fef08a" },
    headgear: "mitre",
    hatColor: "#1e3a8a",
    hatShadow: "#0a1536",
    ribbonColor: "#facc15",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#e0b38d",
    hairColor: "#2b211a",
    beard: "eyepatch",
    primaryWeapon: "occultist_censer",
    sidearm: "palash",
    hasBackBanner: true,
    mudIntensity: 0.55,
    scratchSeed: 127,
  },
  // Mission 4 Defenders & Firemaster (Staroměstské mlýny, 12. srpna 1648)
  sipek_miller: {
    id: "sipek_miller",
    faction: "player",
    brigadeName: "Mistr Prokop Šípek (Staroměstský cech mlynářů)",
    garmentCut: "artisan_civilian",
    heightScale: 1.02,
    hasLimp: false,
    coatBase: "#cfc6b4",
    coatLight: "#e6dfd0",
    coatShadow: "#8c816e",
    cuffColor: "#b91c1c",
    liningColor: "#786c5d",
    buttonColor: "#d4a73f",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#f3efe6",
    breechesColor: "#57483b",
    breechesShadow: "#332921",
    stockingsColor: "#78716c",
    footwear: "skor",
    bootColor: "#261c15",
    hasCloak: false,
    cloakColor: "#786c5d",
    cloakShadow: "#4a4238",
    cloakLining: "#b91c1c",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: true,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: false,
    hasLeatherApron: true,
    hasToolSatchel: true,
    sash: null,
    headgear: "artisan_cap",
    hatColor: "#3a2e25",
    hatShadow: "#1f1712",
    ribbonColor: "#d4a73f",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#e4b792",
    hairColor: "#5a4738",
    beard: "full_nordic",
    primaryWeapon: "havel_cleaver_pistol",
    sidearm: "cleaver",
    hasBackBanner: false,
    mudIntensity: 0.35,
    scratchSeed: 141,
  },

  klara_apothecary: {
    id: "klara_apothecary",
    faction: "player",
    brigadeName: "Klára z Lékárny u Zlatého orla (Apatykářka)",
    garmentCut: "baroque_gown_burgher",
    heightScale: 0.96,
    hasLimp: false,
    coatBase: "#214e4a",
    coatLight: "#36736d",
    coatShadow: "#112b29",
    cuffColor: "#d4a73f",
    liningColor: "#eadfcb",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: false,
    hasLaceTrim: true,
    shirtColor: "#f8f4ea",
    breechesColor: "#214e4a",
    breechesShadow: "#112b29",
    stockingsColor: "#e6dfd2",
    footwear: "skor",
    bootColor: "#291c15",
    hasCloak: false,
    cloakColor: "#1a3c39",
    cloakShadow: "#0c211f",
    cloakLining: "#d4a73f",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: true,
    sash: null,
    headgear: "linen_coif",
    hatColor: "#f5efe3",
    hatShadow: "#cfc3ad",
    ribbonColor: "#d4a73f",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#f0c8a8",
    hairColor: "#4a2e1e",
    beard: "feminine",
    primaryWeapon: "officer_carbine",
    sidearm: "dagger",
    hasBackBanner: false,
    mudIntensity: 0.2,
    scratchSeed: 149,
  },

  matyas_smith: {
    id: "matyas_smith",
    faction: "player",
    brigadeName: "Matyáš „Hrom“ Kovář (Podkovář vodárenské věže)",
    garmentCut: "kabatec",
    heightScale: 1.03,
    hasLimp: false,
    coatBase: "#5c3926",
    coatLight: "#7d4f36",
    coatShadow: "#331d12",
    cuffColor: "#b91c1c",
    liningColor: "#422a1e",
    buttonColor: "#d4a73f",
    isBuffLeather: true,
    hasFallingCollar: false,
    hasLaceTrim: false,
    shirtColor: "#dfd6c3",
    breechesColor: "#2e2926",
    breechesShadow: "#171412",
    stockingsColor: "#57534e",
    footwear: "riding_boots",
    bootColor: "#1c140f",
    hasCloak: false,
    cloakColor: "#422a1e",
    cloakShadow: "#21140d",
    cloakLining: "#7d4f36",
    hasCuirass: true,
    hasTassets: true,
    hasGorget: true,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: true,
    apostleCount: 8,
    apostleColor: "#6e472b",
    hasCartridgeBox: true,
    usesPaperCartridges: false,
    hasLeatherApron: true,
    hasToolSatchel: true,
    sash: { primary: "#b91c1c", secondary: "#e5e7eb", fringe: "#f59e0b" },
    headgear: "morion",
    hatColor: "#475569",
    hatShadow: "#1e293b",
    ribbonColor: "#f59e0b",
    plumePrimary: "#f59e0b",
    plumeSecondary: null,
    skinTone: "#dfb08a",
    hairColor: "#2e1f17",
    beard: "mustache_goatee",
    primaryWeapon: "heavy_musket_furketa",
    sidearm: "cleaver",
    hasBackBanner: false,
    mudIntensity: 0.5,
    scratchSeed: 157,
  },

  m4_firemaster: {
    id: "m4_firemaster",
    faction: "enemy",
    brigadeName: "Švédský lodivod-žhář (Velitel zápalného pramu)",
    garmentCut: "kabatec",
    heightScale: 1.01,
    hasLimp: false,
    coatBase: "#1e3a8a",
    coatLight: "#3b5fc2",
    coatShadow: "#0f1e4a",
    cuffColor: "#ea580c",
    liningColor: "#172554",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: false,
    hasLaceTrim: false,
    shirtColor: "#e2d9c8",
    breechesColor: "#312e2b",
    breechesShadow: "#171513",
    stockingsColor: "#334155",
    footwear: "riding_boots",
    bootColor: "#141210",
    hasCloak: true,
    cloakColor: "#172554",
    cloakShadow: "#0a1026",
    cloakLining: "#ea580c",
    hasCuirass: true,
    hasTassets: false,
    hasGorget: true,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: true,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: true,
    hasToolSatchel: false,
    sash: { primary: "#ea580c", secondary: "#facc15", fringe: "#fef08a" },
    headgear: "constable_cap",
    hatColor: "#1e293b",
    hatShadow: "#0b111c",
    ribbonColor: "#f97316",
    plumePrimary: "#f97316",
    plumeSecondary: "#facc15",
    skinTone: "#e0b38d",
    hairColor: "#3b281a",
    beard: "stubble",
    primaryWeapon: "constable_luntstock",
    sidearm: "katzbalger",
    hasBackBanner: true,
    mudIntensity: 0.45,
    scratchSeed: 163,
  },

  tadeas_astronomer: {
    id: "tadeas_astronomer",
    faction: "player",
    brigadeName: "Magistr Tadeáš Krumlovský (Astronom Klementina)",
    garmentCut: "jesuit_cassock",
    heightScale: 1.04,
    hasLimp: false,
    coatBase: "#1e2948",
    coatLight: "#31436e",
    coatShadow: "#0f172a",
    cuffColor: "#d4a73f",
    liningColor: "#172038",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: true,
    shirtColor: "#f1ebe0",
    breechesColor: "#1e2433",
    breechesShadow: "#0f131c",
    stockingsColor: "#272e40",
    footwear: "skor",
    bootColor: "#1a1715",
    hasCloak: true,
    cloakColor: "#1b2542",
    cloakShadow: "#0c1224",
    cloakLining: "#b48a34",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: true,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: false,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: true,
    sash: { primary: "#d4a73f", secondary: "#fef08a", fringe: "#facc15" },
    headgear: "jesuit_biretta",
    hatColor: "#182038",
    hatShadow: "#090d1a",
    ribbonColor: "#facc15",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#e4be9c",
    hairColor: "#a8a29e",
    beard: "silver_marshal",
    primaryWeapon: "student_pistol",
    sidearm: "rapier",
    hasBackBanner: false,
    mudIntensity: 0.12,
    scratchSeed: 173,
  },

  elias_optician: {
    id: "elias_optician",
    faction: "player",
    brigadeName: "Eliáš ben David (Brusič čoček a ostrostřelec)",
    garmentCut: "artisan_civilian",
    heightScale: 1.0,
    hasLimp: false,
    coatBase: "#3b344d",
    coatLight: "#554b6e",
    coatShadow: "#221d2e",
    cuffColor: "#c29240",
    liningColor: "#262033",
    buttonColor: "#d4a73f",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#ebe4d8",
    breechesColor: "#2c2824",
    breechesShadow: "#171412",
    stockingsColor: "#3f3834",
    footwear: "skor",
    bootColor: "#211812",
    hasCloak: false,
    cloakColor: "#2f2a3d",
    cloakShadow: "#171421",
    cloakLining: "#7c5f32",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: true,
    sash: null,
    headgear: "artisan_cap",
    hatColor: "#26202e",
    hatShadow: "#110e17",
    ribbonColor: "#d4a73f",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#deb28e",
    hairColor: "#2c2018",
    beard: "mustache_goatee",
    primaryWeapon: "officer_carbine",
    sidearm: "dagger",
    hasBackBanner: false,
    mudIntensity: 0.2,
    scratchSeed: 181,
  },

  barbora_printer: {
    id: "barbora_printer",
    faction: "player",
    brigadeName: "Barbora Hladíková (Tiskařka Klementina)",
    garmentCut: "baroque_gown_artisan",
    heightScale: 0.95,
    hasLimp: false,
    coatBase: "#8c2d2d",
    coatLight: "#b03d3d",
    coatShadow: "#591919",
    cuffColor: "#e6dcc8",
    liningColor: "#e6dcc8",
    buttonColor: "#d4a73f",
    isBuffLeather: false,
    hasFallingCollar: false,
    hasLaceTrim: false,
    shirtColor: "#f2ece0",
    breechesColor: "#632020",
    breechesShadow: "#3d1212",
    stockingsColor: "#d6cab8",
    footwear: "skor",
    bootColor: "#2b1c14",
    hasCloak: false,
    cloakColor: "#591919",
    cloakShadow: "#330d0d",
    cloakLining: "#8c2d2d",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: true,
    sash: null,
    headgear: "linen_coif",
    hatColor: "#efe7d6",
    hatShadow: "#c4b69b",
    ribbonColor: "#991b1b",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#ecc4a2",
    hairColor: "#4a2c18",
    beard: "feminine",
    primaryWeapon: "officer_carbine",
    sidearm: "cleaver",
    hasBackBanner: false,
    mudIntensity: 0.25,
    scratchSeed: 191,
  },

  m5_arsonist: {
    id: "m5_arsonist",
    faction: "enemy",
    brigadeName: "Švédský žhářský přepadový oddíl",
    garmentCut: "kabatec",
    heightScale: 0.99,
    hasLimp: false,
    coatBase: "#243b6b",
    coatLight: "#3b5998",
    coatShadow: "#13203d",
    cuffColor: "#dc2626",
    liningColor: "#172554",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: false,
    hasLaceTrim: false,
    shirtColor: "#dbd3c5",
    breechesColor: "#292524",
    breechesShadow: "#141211",
    stockingsColor: "#334155",
    footwear: "riding_boots",
    bootColor: "#141210",
    hasCloak: true,
    cloakColor: "#1e293b",
    cloakShadow: "#0f172a",
    cloakLining: "#ea580c",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: true,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: true,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: true,
    hasToolSatchel: false,
    sash: { primary: "#ea580c", secondary: "#facc15", fringe: "#fef08a" },
    headgear: "constable_cap",
    hatColor: "#1e293b",
    hatShadow: "#0b111c",
    ribbonColor: "#ef4444",
    plumePrimary: "#f97316",
    plumeSecondary: null,
    skinTone: "#dfb28c",
    hairColor: "#3b291a",
    beard: "stubble",
    primaryWeapon: "ondrej_knife_pistol",
    sidearm: "katzbalger",
    hasBackBanner: false,
    mudIntensity: 0.48,
    scratchSeed: 199,
  },

  krystof_captain: {
    id: "krystof_captain",
    faction: "player",
    brigadeName: "Hejtman Kryštof z Vřesovic (Obránce Koňské brány)",
    garmentCut: "kabatec",
    heightScale: 1.03,
    hasLimp: false,
    coatBase: "#8c1d24",
    coatLight: "#b42b34",
    coatShadow: "#4a0c10",
    cuffColor: "#d4a73f",
    liningColor: "#5c1116",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: true,
    shirtColor: "#f5efe2",
    breechesColor: "#3d2a20",
    breechesShadow: "#1f140f",
    stockingsColor: "#7f1d1d",
    footwear: "riding_boots",
    bootColor: "#1c140f",
    hasCloak: true,
    cloakColor: "#6e141b",
    cloakShadow: "#38080c",
    cloakLining: "#d4a73f",
    hasCuirass: true,
    hasTassets: false,
    hasGorget: true,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: false,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: { primary: "#dc2626", secondary: "#facc15", fringe: "#fef08a" },
    headgear: "slokhatt",
    hatColor: "#241d1a",
    hatShadow: "#0f0c0a",
    ribbonColor: "#facc15",
    plumePrimary: "#dc2626",
    plumeSecondary: "#fef08a",
    skinTone: "#e6ba94",
    hairColor: "#4a3322",
    beard: "mustache_goatee",
    primaryWeapon: "student_pistol",
    sidearm: "palash",
    hasBackBanner: false,
    mudIntensity: 0.62,
    scratchSeed: 211,
  },

  ludvik_bellfounder: {
    id: "ludvik_bellfounder",
    faction: "player",
    brigadeName: "Mistr Ludvík Zvonař (Zvonař a horník kontraminy)",
    garmentCut: "artisan_civilian",
    heightScale: 1.02,
    hasLimp: false,
    coatBase: "#5c4331",
    coatLight: "#7c5c45",
    coatShadow: "#332318",
    cuffColor: "#b48a34",
    liningColor: "#422f22",
    buttonColor: "#d4a73f",
    isBuffLeather: true,
    hasFallingCollar: false,
    hasLaceTrim: false,
    shirtColor: "#dfd6c3",
    breechesColor: "#332b24",
    breechesShadow: "#1a1512",
    stockingsColor: "#57534e",
    footwear: "riding_boots",
    bootColor: "#1b140f",
    hasCloak: false,
    cloakColor: "#422f22",
    cloakShadow: "#211710",
    cloakLining: "#b48a34",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: false,
    hasLeatherApron: true,
    hasToolSatchel: true,
    sash: null,
    headgear: "artisan_cap",
    hatColor: "#33261d",
    hatShadow: "#17110d",
    ribbonColor: "#d4a73f",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#e0b18c",
    hairColor: "#3d291c",
    beard: "full_nordic",
    primaryWeapon: "officer_carbine",
    sidearm: "cleaver",
    hasBackBanner: false,
    mudIntensity: 0.78,
    scratchSeed: 223,
  },

  dorota_raftswoman: {
    id: "dorota_raftswoman",
    faction: "player",
    brigadeName: "Dorota z Podskalí (Vorařská hlídka na baště)",
    garmentCut: "baroque_gown_artisan",
    heightScale: 0.96,
    hasLimp: false,
    coatBase: "#24474e",
    coatLight: "#36656e",
    coatShadow: "#12262b",
    cuffColor: "#e6dcc8",
    liningColor: "#dfd3be",
    buttonColor: "#cbd5e1",
    isBuffLeather: false,
    hasFallingCollar: false,
    hasLaceTrim: false,
    shirtColor: "#f0e9db",
    breechesColor: "#1e3a40",
    breechesShadow: "#0f2024",
    stockingsColor: "#cfc4b2",
    footwear: "skor",
    bootColor: "#261b15",
    hasCloak: false,
    cloakColor: "#1d353b",
    cloakShadow: "#0c181b",
    cloakLining: "#991b1b",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: true,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: null,
    headgear: "headscarf",
    hatColor: "#9f1f24",
    hatShadow: "#5c1013",
    ribbonColor: "#f5efe0",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#eec4a2",
    hairColor: "#4f321e",
    beard: "feminine",
    primaryWeapon: "light_musket",
    sidearm: "dagger",
    hasBackBanner: false,
    mudIntensity: 0.56,
    scratchSeed: 229,
  },

  m6_miner: {
    id: "m6_miner",
    faction: "enemy",
    brigadeName: "Švédský podkopový minér (Průlom pod Koňskou bránou)",
    garmentCut: "kabatec",
    heightScale: 0.99,
    hasLimp: false,
    coatBase: "#2b3b54",
    coatLight: "#405678",
    coatShadow: "#141d2b",
    cuffColor: "#eab308",
    liningColor: "#1e293b",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: false,
    hasLaceTrim: false,
    shirtColor: "#d6cfc2",
    breechesColor: "#292524",
    breechesShadow: "#141210",
    stockingsColor: "#334155",
    footwear: "riding_boots",
    bootColor: "#14110f",
    hasCloak: false,
    cloakColor: "#1e293b",
    cloakShadow: "#0f172a",
    cloakLining: "#eab308",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: true,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: true,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: false,
    hasLeatherApron: true,
    hasToolSatchel: true,
    sash: { primary: "#eab308", secondary: "#1d4ed8", fringe: "#fef08a" },
    headgear: "constable_cap",
    hatColor: "#1f2937",
    hatShadow: "#0d1117",
    ribbonColor: "#facc15",
    plumePrimary: "#f97316",
    plumeSecondary: null,
    skinTone: "#dfb38e",
    hairColor: "#4a3624",
    beard: "stubble",
    primaryWeapon: "constable_luntstock",
    sidearm: "cleaver",
    hasBackBanner: false,
    mudIntensity: 0.9,
    scratchSeed: 233,
  },

  m6_cuirassier: {
    id: "m6_cuirassier",
    faction: "enemy",
    brigadeName: "Švédský průlomový kyrysník (Útok na Koňskou bránu)",
    garmentCut: "kabatec",
    heightScale: 1.03,
    hasLimp: false,
    coatBase: "#1e3a8a",
    coatLight: "#2f57c2",
    coatShadow: "#0f1e4a",
    cuffColor: "#facc15",
    liningColor: "#172554",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#ede6d6",
    breechesColor: "#24304a",
    breechesShadow: "#111726",
    stockingsColor: "#eab308",
    footwear: "riding_boots",
    bootColor: "#161210",
    hasCloak: true,
    cloakColor: "#172554",
    cloakShadow: "#091029",
    cloakLining: "#eab308",
    hasCuirass: true,
    hasTassets: true,
    hasGorget: true,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: { primary: "#facc15", secondary: "#1d4ed8", fringe: "#fef08a" },
    headgear: "zischagge",
    hatColor: "#334155",
    hatShadow: "#0f172a",
    ribbonColor: "#facc15",
    plumePrimary: "#facc15",
    plumeSecondary: "#2563eb",
    skinTone: "#e6b892",
    hairColor: "#75522c",
    beard: "full_nordic",
    primaryWeapon: "officer_carbine",
    sidearm: "palash",
    hasBackBanner: false,
    mudIntensity: 0.78,
    scratchSeed: 239,
  },

  balbin_scholar: {
    id: "balbin_scholar",
    faction: "player",
    brigadeName: "Pater Bohuslav Balbín SJ (Historik a strážce Klementina)",
    garmentCut: "jesuit_cassock",
    heightScale: 1.04,
    hasLimp: false,
    coatBase: "#1e1b24",
    coatLight: "#312c3b",
    coatShadow: "#0d0b10",
    cuffColor: "#2d2936",
    liningColor: "#4a1c24",
    buttonColor: "#18181b",
    isBuffLeather: false,
    hasFallingCollar: false,
    hasLaceTrim: false,
    shirtColor: "#f8fafc",
    breechesColor: "#18181b",
    breechesShadow: "#09090b",
    stockingsColor: "#27272a",
    footwear: "skor",
    bootColor: "#141210",
    hasCloak: true,
    cloakColor: "#18151f",
    cloakShadow: "#09080c",
    cloakLining: "#7f1d1d",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: true,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: null,
    headgear: "jesuit_biretta",
    hatColor: "#1c1922",
    hatShadow: "#0a090d",
    ribbonColor: "#d4a73f",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#ecc39f",
    hairColor: "#3b281a",
    beard: "mustache_goatee",
    primaryWeapon: "plachy_crucifix_pistol",
    sidearm: "rapier",
    hasBackBanner: false,
    mudIntensity: 0.18,
    scratchSeed: 241,
  },

  kaspar_bookbinder: {
    id: "kaspar_bookbinder",
    faction: "player",
    brigadeName: "Mistr Kašpar Knihař (Knihvazač a kustod klementinského trezoru)",
    garmentCut: "artisan_civilian",
    heightScale: 1.03,
    hasLimp: false,
    coatBase: "#6b3424",
    coatLight: "#8c4632",
    coatShadow: "#3d1c12",
    cuffColor: "#d4a73f",
    liningColor: "#3b1d14",
    buttonColor: "#facc15",
    isBuffLeather: true,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#f2eadb",
    breechesColor: "#2c241d",
    breechesShadow: "#17120e",
    stockingsColor: "#57534e",
    footwear: "skor",
    bootColor: "#1c1510",
    hasCloak: false,
    cloakColor: "#4a2419",
    cloakShadow: "#24100b",
    cloakLining: "#d4a73f",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: false,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: false,
    hasLeatherApron: true,
    hasToolSatchel: true,
    sash: null,
    headgear: "artisan_cap",
    hatColor: "#2e221a",
    hatShadow: "#140f0b",
    ribbonColor: "#d4a73f",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#e2b48e",
    hairColor: "#4a3321",
    beard: "full_nordic",
    primaryWeapon: "officer_carbine",
    sidearm: "cleaver",
    hasBackBanner: false,
    mudIntensity: 0.22,
    scratchSeed: 251,
  },

  veronika_marksman: {
    id: "veronika_marksman",
    faction: "player",
    brigadeName: "Veronika z Týna (dcera mědirytce a střelkyně z ochozu)",
    garmentCut: "baroque_gown_burgher",
    heightScale: 0.96,
    hasLimp: false,
    coatBase: "#1e4d42",
    coatLight: "#2e6e5f",
    coatShadow: "#0e2922",
    cuffColor: "#d4a73f",
    liningColor: "#e8dcc2",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: false,
    hasLaceTrim: true,
    shirtColor: "#faf6ee",
    breechesColor: "#1e4d42",
    breechesShadow: "#0e2922",
    stockingsColor: "#efe6d5",
    footwear: "skor",
    bootColor: "#261a13",
    hasCloak: false,
    cloakColor: "#16362e",
    cloakShadow: "#091915",
    cloakLining: "#991b1b",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: false,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: true,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: null,
    headgear: "baroque_bonnet",
    hatColor: "#7c1d26",
    hatShadow: "#420d12",
    ribbonColor: "#d4a73f",
    plumePrimary: null,
    plumeSecondary: null,
    skinTone: "#f2ccad",
    hairColor: "#5c341d",
    beard: "feminine",
    primaryWeapon: "light_musket",
    sidearm: "dagger",
    hasBackBanner: false,
    mudIntensity: 0.16,
    scratchSeed: 257,
  },

  m7_holm_commissar: {
    id: "m7_holm_commissar",
    faction: "enemy",
    brigadeName: "Královský komisař Johan Holm (Komisař královny Kristýny pro kořistní rukopisy)",
    garmentCut: "kabatec",
    heightScale: 1.04,
    hasLimp: false,
    coatBase: "#4c1d4b",
    coatLight: "#6b2b69",
    coatShadow: "#280d27",
    cuffColor: "#facc15",
    liningColor: "#1e3a8a",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: true,
    shirtColor: "#f8fafc",
    breechesColor: "#1e293b",
    breechesShadow: "#0f172a",
    stockingsColor: "#eab308",
    footwear: "riding_boots",
    bootColor: "#171311",
    hasCloak: true,
    cloakColor: "#3b153a",
    cloakShadow: "#1b081a",
    cloakLining: "#eab308",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: true,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: false,
    hasParchmentScroll: true,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: false,
    sash: { primary: "#facc15", secondary: "#2563eb", fringe: "#fef08a" },
    headgear: "slokhatt",
    hatColor: "#1e1b24",
    hatShadow: "#0c0a0e",
    ribbonColor: "#facc15",
    plumePrimary: "#f8fafc",
    plumeSecondary: "#facc15",
    skinTone: "#e8be9b",
    hairColor: "#8a6236",
    beard: "mustache_goatee",
    primaryWeapon: "officer_carbine",
    sidearm: "rapier",
    hasBackBanner: false,
    mudIntensity: 0.35,
    scratchSeed: 263,
  },

  m7_book_looter: {
    id: "m7_book_looter",
    faction: "enemy",
    brigadeName: "Švédský sběrač rukopisů (Kořistník královské knihovny)",
    garmentCut: "kabatec",
    heightScale: 1.0,
    hasLimp: false,
    coatBase: "#1e3a5f",
    coatLight: "#2e5588",
    coatShadow: "#0f1e33",
    cuffColor: "#eab308",
    liningColor: "#172554",
    buttonColor: "#facc15",
    isBuffLeather: false,
    hasFallingCollar: true,
    hasLaceTrim: false,
    shirtColor: "#e5dec9",
    breechesColor: "#292524",
    breechesShadow: "#141210",
    stockingsColor: "#ca8a04",
    footwear: "riding_boots",
    bootColor: "#171412",
    hasCloak: false,
    cloakColor: "#1e293b",
    cloakShadow: "#0f172a",
    cloakLining: "#eab308",
    hasCuirass: false,
    hasTassets: false,
    hasGorget: true,
    hasMalteseCross: false,
    hasButcherApron: false,
    hasCoiledRope: true,
    hasParchmentScroll: true,
    hasBandolier: false,
    apostleCount: 0,
    apostleColor: "#5c3b20",
    hasCartridgeBox: true,
    usesPaperCartridges: true,
    hasLeatherApron: false,
    hasToolSatchel: true,
    sash: { primary: "#facc15", secondary: "#1d4ed8", fringe: "#fef08a" },
    headgear: "karpus",
    hatColor: "#1e293b",
    hatShadow: "#0f172a",
    ribbonColor: "#facc15",
    plumePrimary: "#facc15",
    plumeSecondary: null,
    skinTone: "#e2b591",
    hairColor: "#6b4c2b",
    beard: "stubble",
    primaryWeapon: "officer_carbine",
    sidearm: "palash",
    hasBackBanner: false,
    mudIntensity: 0.48,
    scratchSeed: 269,
  },
};

/**
 * Resolves a historically authentic 1648 2D skeletal profile for ANY unit in the game:
 * - Prague Defenders (Marshal Colloredo in his white nightshirt, valet Jan Matěj, student-scribe
 *   Václav z Michalovic, Maltese armorer Brother Bartoloměj, towering Jesuit Father Jiří Plachý,
 *   Old Town butcher Havel Řezáč, rooftop rope-scout Ondřej Štěrba, and Clementinum Student Legionnaires)
 * - Swedish Attackers (Königsmark's officer Odowalsky, Yellow/Blue/Green/Red Brigades,
 *   Belvedere heavy furketa marksman, Artillery Constable, Carolean powder guards, Harriers, & Inquisitor)
 */
export function resolveSwedishProfile(
  archetype: UnitArchetype,
  unitId?: string,
  scenario?: ScenarioId,
  faction?: "player" | "enemy",
): SwedishTroopProfile | null {
  // 1. Named 1648 Prague Defenders (Player Heroes & Militia)
  if (unitId === "player-colloredo") return TROOP_PROFILES.colloredo_marshal;
  if (unitId === "player-jan-matej") return TROOP_PROFILES.jan_matej_valet;
  if (unitId === "player-vaclav-michalovic") return TROOP_PROFILES.vaclav_scribe;
  if (unitId === "player-bartolomej") return TROOP_PROFILES.bartolomej_armorer;
  if (unitId === "player-plachy") return TROOP_PROFILES.plachy_jesuit;
  if (unitId === "player-havel") return TROOP_PROFILES.havel_butcher;
  if (unitId === "player-ondrej") return TROOP_PROFILES.ondrej_thief;
  if (
    unitId?.startsWith("player-zak") ||
    unitId?.startsWith("player-lib-student-")
  ) {
    return TROOP_PROFILES.klementinum_student;
  }
  if (unitId === "player-sipek") return TROOP_PROFILES.sipek_miller;
  if (unitId === "player-klara") return TROOP_PROFILES.klara_apothecary;
  if (unitId === "player-matyas") return TROOP_PROFILES.matyas_smith;
  if (unitId === "player-tadeas") return TROOP_PROFILES.tadeas_astronomer;
  if (unitId === "player-elias") return TROOP_PROFILES.elias_optician;
  if (unitId === "player-barbora") return TROOP_PROFILES.barbora_printer;
  if (unitId === "player-krystof") return TROOP_PROFILES.krystof_captain;
  if (unitId === "player-ludvik") return TROOP_PROFILES.ludvik_bellfounder;
  if (unitId === "player-dorota") return TROOP_PROFILES.dorota_raftswoman;
  if (unitId === "player-balbin") return TROOP_PROFILES.balbin_scholar;
  if (unitId === "player-kaspar") return TROOP_PROFILES.kaspar_bookbinder;
  if (unitId === "player-veronika") return TROOP_PROFILES.veronika_marksman;

  if (faction === "player" || unitId?.startsWith("player-")) {
    if (archetype === "commander") {
      return scenario === "mission1"
        ? TROOP_PROFILES.colloredo_marshal
        : scenario === "mission4"
          ? TROOP_PROFILES.sipek_miller
          : scenario === "mission5"
            ? TROOP_PROFILES.tadeas_astronomer
            : scenario === "mission6"
              ? TROOP_PROFILES.krystof_captain
              : scenario === "mission7"
                ? TROOP_PROFILES.balbin_scholar
                : TROOP_PROFILES.plachy_jesuit;
    }
    if (archetype === "sniper") {
      return scenario === "mission4"
        ? TROOP_PROFILES.klara_apothecary
        : scenario === "mission5"
          ? TROOP_PROFILES.elias_optician
          : scenario === "mission6"
            ? TROOP_PROFILES.dorota_raftswoman
            : scenario === "mission7"
              ? TROOP_PROFILES.veronika_marksman
              : TROOP_PROFILES.vaclav_scribe;
    }
    if (archetype === "trooper") {
      return scenario === "mission4"
        ? TROOP_PROFILES.matyas_smith
        : TROOP_PROFILES.klementinum_student;
    }
    if (scenario === "mission5" && archetype === "ranger") {
      return TROOP_PROFILES.barbora_printer;
    }
    if (scenario === "mission6" && archetype === "ranger") {
      return TROOP_PROFILES.ludvik_bellfounder;
    }
    if (scenario === "mission7" && archetype === "ranger") {
      return TROOP_PROFILES.kaspar_bookbinder;
    }
    return TROOP_PROFILES.jan_matej_valet;
  }

  // 2. Named 1648 Swedish Army Units
  if (unitId === "enemy-odowalsky") return TROOP_PROFILES.odowalsky_officer;
  if (unitId === "enemy-holm") return TROOP_PROFILES.m7_holm_commissar;
  if (unitId?.startsWith("enemy-looter-")) return TROOP_PROFILES.m7_book_looter;
  if (unitId?.startsWith("enemy-lib-cuirassier-")) return TROOP_PROFILES.m6_cuirassier;
  if (unitId?.startsWith("enemy-lib-gallery-")) return TROOP_PROFILES.belvedere_heavy_musketeer;
  if (unitId === "enemy-lib-grenadier-1") return TROOP_PROFILES.m4_firemaster;
  if (unitId === "enemy-musketeer") return TROOP_PROFILES.yellow_brigade;
  if (unitId === "enemy-garden-musketeer") return TROOP_PROFILES.blue_brigade;
  if (unitId === "enemy-sniper-roof") return TROOP_PROFILES.belvedere_heavy_musketeer;
  if (unitId === "enemy-reinforcement-vanguard") return TROOP_PROFILES.red_pikeman;
  if (unitId === "enemy-reinforcement-reserve") return TROOP_PROFILES.yellow_brigade;
  if (unitId === "enemy-gunner") return TROOP_PROFILES.artillery_constable;
  if (unitId?.startsWith("enemy-bearer-")) return TROOP_PROFILES.green_veteran;
  if (unitId?.startsWith("enemy-harrier")) return TROOP_PROFILES.m2_harrier;
  if (unitId === "enemy-occultist") return TROOP_PROFILES.m2_occultist;
  if (unitId === "enemy-firemaster") return TROOP_PROFILES.m4_firemaster;
  if (unitId?.startsWith("enemy-sapper-")) return TROOP_PROFILES.green_veteran;
  if (unitId?.startsWith("enemy-bank-")) return TROOP_PROFILES.blue_brigade;
  if (unitId?.startsWith("enemy-arsonist-")) return TROOP_PROFILES.m5_arsonist;
  if (unitId === "enemy-smokepot") return TROOP_PROFILES.m4_firemaster;
  if (unitId?.startsWith("enemy-raider-")) return TROOP_PROFILES.m3_carolean;
  if (unitId?.startsWith("enemy-miner-")) return TROOP_PROFILES.m6_miner;
  if (unitId?.startsWith("enemy-cuirassier-") || unitId?.startsWith("enemy-breach-")) {
    return TROOP_PROFILES.m6_cuirassier;
  }

  if (scenario === "mission3" && unitId?.startsWith("enemy-")) {
    if (unitId === "enemy-sentry-2" || unitId === "enemy-relief-2") {
      return TROOP_PROFILES.yellow_brigade;
    }
    return TROOP_PROFILES.m3_carolean;
  }

  // 3. Generic archetype fallbacks (when called without faction/unitId, e.g. portrait gallery)
  if (archetype === "commander") return TROOP_PROFILES.colloredo_marshal;
  if (archetype === "sniper") return TROOP_PROFILES.vaclav_scribe;
  if (archetype === "ranger") return TROOP_PROFILES.jan_matej_valet;
  if (archetype === "trooper") return TROOP_PROFILES.blue_brigade;
  if (archetype === "sectoid") return TROOP_PROFILES.m2_occultist;

  return TROOP_PROFILES.blue_brigade;
}

/**
 * Determines whether a unit physically carries & deploys a wooden furketa rest fork.
 * Modernized M1624 muskets (`light_musket`, `supportsRestFork: false`) and pistols/carbines do NOT
 * use a furketa; older heavy matchlocks (`heavy_musket_furketa` — e.g. Brother Bartoloměj and
 * the Belvedere parapet marksman) or weapons with `supportsRestFork === true` do.
 */
export function resolveUsesFurketa(
  profile: SwedishTroopProfile,
  supportsRestFork?: boolean,
): boolean {
  if (profile.primaryWeapon === "heavy_musket_furketa") return true;
  if (profile.primaryWeapon === "light_musket" && supportsRestFork === true) return true;
  return false;
}

export function getAllSwedishProfiles(): SwedishTroopProfile[] {
  return Object.values(TROOP_PROFILES);
}

// ---------------------------------------------------------------------------
// 2-Bone Analytical Inverse Kinematics (for two-handed musket/pike/cane holding)
// ---------------------------------------------------------------------------

export interface Vec2 {
  x: number;
  y: number;
}

export interface TwoBoneIKResult {
  shoulder: Vec2;
  elbow: Vec2;
  hand: Vec2;
  upperAngle: number;
  lowerAngle: number;
}

/**
 * Solves 2D two-bone inverse kinematics (shoulder -> elbow -> hand) with
 * safe clamping so the elbow never produces NaN even if the target exceeds reach.
 * `bendDir`: +1 bends elbow downward/forward, -1 bends opposite.
 */
export function solveTwoBoneIK(
  shoulder: Vec2,
  target: Vec2,
  upperLen: number,
  lowerLen: number,
  bendDir: 1 | -1 = 1,
): TwoBoneIKResult {
  const dx = target.x - shoulder.x;
  const dy = target.y - shoulder.y;
  const rawDist = Math.hypot(dx, dy);
  const minDist = Math.abs(upperLen - lowerLen) + 0.001;
  const maxDist = upperLen + lowerLen - 0.001;
  const dist = Math.max(minDist, Math.min(maxDist, rawDist));

  const baseAngle = rawDist > 1e-4 ? Math.atan2(dy, dx) : 0;
  const cosShoulder =
    (upperLen * upperLen + dist * dist - lowerLen * lowerLen) /
    (2 * upperLen * dist);
  const clampedCos = Math.max(-1, Math.min(1, cosShoulder));
  const offsetAngle = Math.acos(clampedCos) * bendDir;
  const upperAngle = baseAngle + offsetAngle;

  const elbow: Vec2 = {
    x: shoulder.x + Math.cos(upperAngle) * upperLen,
    y: shoulder.y + Math.sin(upperAngle) * upperLen,
  };
  const hand: Vec2 = {
    x: shoulder.x + Math.cos(baseAngle) * dist,
    y: shoulder.y + Math.sin(baseAngle) * dist,
  };
  const lowerAngle = Math.atan2(hand.y - elbow.y, hand.x - elbow.x);

  return { shoulder, elbow, hand, upperAngle, lowerAngle };
}

// ---------------------------------------------------------------------------
// Animation State Machine & Secondary Motion Physics
// ---------------------------------------------------------------------------

export type SwedishActionState =
  | "idle"
  | "march"
  | "overwatch"
  | "fire"
  | "misfire"
  | "melee"
  | "reload"
  | "hit"
  | "collapse";

export interface SwedishAnimInput {
  isMoving: boolean;
  isOverwatch: boolean;
  isReloading: boolean;
  inCover: boolean;
  isDead: boolean;
  /** True only for older heavy matchlocks braced on a wooden furketa; false for M1624/carbines/pistols */
  hasFurketa?: boolean;
  /** True for Field Marshal Colloredo (7 Lützen war wounds -> asymmetric limping stride & cane plant) */
  hasLimp?: boolean;
  /** Seconds since last fire/melee lunge trigger, or null if inactive */
  fireElapsedSec: number | null;
  fireKind: "recoil" | "melee";
  fireMisfired: boolean;
  /** Seconds since hit impact, or null */
  hitElapsedSec: number | null;
  /** Seconds since collapse started, or null */
  collapseElapsedSec: number | null;
  /** Weather wind strength multiplier (1.0 clear, 1.45 rain) */
  windStrength: number;
}

export interface FireSequenceSample {
  /** Active phase label for telemetry & tests */
  phase:
    | "none"
    | "plant_furketa"
    | "shoulder_aim"
    | "pan_flash"
    | "muzzle_blast"
    | "recoil_smoke";
  /** 0..1 furketa planted upright into ground (strictly 0 for modern M1624 / pistols without furketa) */
  furketaPlant: number;
  /** 0..1 stock / pistol raised into firing line */
  aimWeight: number;
  /** Head leaning down toward sights (radians) */
  headLean: number;
  /** Matchcord or wheellock cock lowered onto priming pan (0..1) */
  matchDip: number;
  /** 0..1 bright flash at the priming pan */
  panFlash: number;
  /** 0..1 main barrel muzzle blast (starts strictly +0.10s after pan ignition) */
  muzzleFlash: number;
  /** 0..1 torso & weapon kickback recoil impulse */
  recoilKick: number;
  /** Upward muzzle flip angle (radians) — pronounced on unsupported offhand M1624 & pistols */
  muzzleClimb: number;
  /** 0..1 expanding billowing white-grey black-powder smoke cloud */
  smokeProgress: number;
  /** 0..1 smoke cloud opacity */
  smokeAlpha: number;
}

/**
 * Evaluates the authentic 17th-century black-powder firing drill in two distinct modes:
 *
 * A) Offhand Firearm (`hasFurketa === false` — M1624 lightened musket, wheellock carbine, or pistol):
 *    0.00–0.22s: Snappy offhand raise & sight alignment (`furketaPlant === 0`)
 *    0.22–0.32s: Serpentine / wheellock pyrite sparks -> priming pan flash
 *    0.32–0.52s (+0.10s delay): Main muzzle blast + brisk offhand muzzle climb & recoil
 *    0.32–1.56s: Billowing white black-powder smoke cloud & recovery
 *
 * B) Heavy Matchlock with Furketa (`hasFurketa === true` — Bratr Bartoloměj & Belvedere veteran):
 *    0.00–0.18s: Plant wooden furketa into soil (`furketaPlant: 0 -> 1`)
 *    0.18–0.34s: Cradle barrel in brass U-fork, shoulder stock & lean cheek to sights
 *    0.34–0.44s: Matchcord dips -> priming pan flash
 *    0.44–0.64s (+0.10s delay): Main barrel blast + heavy braced rearward torso kick
 *    0.44–1.72s: Dense white black-powder smoke cloud & furketa recovery
 */
export function evaluateFireSequence(
  elapsedSec: number | null,
  isMisfire: boolean,
  hasFurketa = false,
): FireSequenceSample {
  if (elapsedSec === null || elapsedSec < 0 || elapsedSec > 1.78) {
    return {
      phase: "none",
      furketaPlant: 0,
      aimWeight: 0,
      headLean: 0,
      matchDip: 0,
      panFlash: 0,
      muzzleFlash: 0,
      recoilKick: 0,
      muzzleClimb: 0,
      smokeProgress: 0,
      smokeAlpha: 0,
    };
  }

  const smooth = (edge0: number, edge1: number, x: number) => {
    const u = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-5, edge1 - edge0)));
    return u * u * (3 - 2 * u);
  };

  const aimStart = hasFurketa ? 0.14 : 0.0;
  const panStart = hasFurketa ? 0.34 : 0.22;
  const blastStart = panStart + 0.1; // Exact +0.10s pan-to-muzzle ignition delay!
  const blastEnd = blastStart + 0.2;

  const furketaPlant = hasFurketa
    ? smooth(0.0, 0.18, elapsedSec) * (1 - smooth(1.28, 1.72, elapsedSec))
    : 0;

  const aimIn = smooth(aimStart, panStart, elapsedSec);
  const aimOut = 1 - smooth(hasFurketa ? 1.18 : 1.06, hasFurketa ? 1.65 : 1.52, elapsedSec);
  const aimWeight = aimIn * aimOut;
  const headLean = aimWeight * (hasFurketa ? 0.24 : 0.27);

  const matchDip =
    smooth(panStart - 0.06, panStart + 0.02, elapsedSec) *
    (1 - smooth(blastStart + 0.02, blastStart + 0.18, elapsedSec));

  let panFlash = 0;
  if (elapsedSec >= panStart && elapsedSec <= panStart + 0.14) {
    const u = (elapsedSec - panStart) / 0.14;
    panFlash = Math.sin(u * Math.PI);
  }

  let muzzleFlash = 0;
  if (!isMisfire && elapsedSec >= blastStart && elapsedSec <= blastEnd) {
    const u = (elapsedSec - blastStart) / (blastEnd - blastStart);
    muzzleFlash = Math.pow(Math.sin(u * Math.PI), 0.7);
  }

  let recoilKick = 0;
  let muzzleClimb = 0;
  if (!isMisfire && elapsedSec >= blastStart && elapsedSec <= blastStart + 0.72) {
    const dtKick = elapsedSec - blastStart;
    const attack = smooth(0, 0.055, dtKick);
    const decay = Math.exp(-dtKick * (hasFurketa ? 4.4 : 4.9));
    recoilKick = attack * decay;
    muzzleClimb = recoilKick * (hasFurketa ? 0.14 : 0.34);
  } else if (isMisfire && elapsedSec >= panStart + 0.04 && elapsedSec <= panStart + 0.5) {
    const dtFlinch = elapsedSec - (panStart + 0.04);
    recoilKick = smooth(0, 0.08, dtFlinch) * Math.exp(-dtFlinch * 6.5) * 0.32;
    muzzleClimb = recoilKick * 0.12;
  }

  let smokeProgress = 0;
  let smokeAlpha = 0;
  const smokeStart = isMisfire ? panStart + 0.02 : blastStart;
  const smokeDur = isMisfire ? 0.72 : 1.24;
  if (elapsedSec >= smokeStart && elapsedSec <= smokeStart + smokeDur) {
    smokeProgress = (elapsedSec - smokeStart) / smokeDur;
    const fadeIn = smooth(0, 0.12, smokeProgress);
    const fadeOut = 1 - smooth(0.32, 1.0, smokeProgress);
    smokeAlpha = fadeIn * fadeOut * (isMisfire ? 0.52 : 0.94);
  }

  let phase: FireSequenceSample["phase"] = "recoil_smoke";
  if (hasFurketa && elapsedSec < 0.18) phase = "plant_furketa";
  else if (elapsedSec < panStart) phase = "shoulder_aim";
  else if (elapsedSec < blastStart) phase = "pan_flash";
  else if (!isMisfire && elapsedSec < blastEnd) phase = "muzzle_blast";

  return {
    phase,
    furketaPlant,
    aimWeight,
    headLean,
    matchDip,
    panFlash,
    muzzleFlash,
    recoilKick,
    muzzleClimb,
    smokeProgress,
    smokeAlpha,
  };
}

export interface SwedishRigPose {
  state: SwedishActionState;
  time: number;
  stridePhase: number;
  /** Whether the unit is currently using a furketa rest fork */
  hasFurketa: boolean;
  /** 0..1 reload cycle phase (drives paper-cartridge bite -> ramrod drive) */
  reloadCycle: number;
  /** Root center-of-gravity offsets in canvas pixels */
  rootX: number;
  rootY: number;
  /** Torso lean (radians; negative = leaning back in recoil, positive = leaning forward) */
  torsoAngle: number;
  /** Subtle breathing chest expansion (px) */
  chestLift: number;
  /** Head pitch & idle look-around yaw offset */
  headAngle: number;
  headLookX: number;
  /** Leg joint angles (radians; 0 = vertical down) */
  backHip: number;
  backKnee: number;
  frontHip: number;
  frontKnee: number;
  /** Weapon hold target coordinates in torso-local space & barrel angle */
  weaponX: number;
  weaponY: number;
  weaponAngle: number;
  /** Furketa fork rest planting factor (0..1) and tilt */
  furketaPlant: number;
  furketaAngle: number;
  /** Firing drill VFX intensities */
  fireSample: FireSequenceSample;
  /** Hit-flash alpha (0..1) */
  hitFlash: number;
  /** Collapse angle (0 = upright, 1 = fallen) */
  collapseWeight: number;
  /** Secondary motion physics channels */
  apostleSwing: number;
  apostleVel: number;
  coatHemSwing: number;
  coatHemVel: number;
  cloakSwing: number;
  cloakVel: number;
  plumeSwing: number;
  plumeVel: number;
  /** Shifting specular offset (-1..1) across metallic surfaces */
  specularShift: number;
}

export interface SwedishRigState {
  seed: number;
  pose: SwedishRigPose;
  prevState: SwedishActionState;
  prevRootX: number;
  prevTorsoAngle: number;
}

export function createSwedishRigState(seed = 0, hasFurketa = false): SwedishRigState {
  return {
    seed,
    prevState: "idle",
    prevRootX: 0,
    prevTorsoAngle: 0,
    pose: {
      state: "idle",
      time: seed * 1.37,
      stridePhase: seed * 2.1,
      hasFurketa,
      reloadCycle: 0,
      rootX: 0,
      rootY: 0,
      torsoAngle: 0,
      chestLift: 0,
      headAngle: 0,
      headLookX: 0,
      backHip: -0.07,
      backKnee: 0.08,
      frontHip: 0.08,
      frontKnee: 0.06,
      weaponX: 12,
      weaponY: -15,
      weaponAngle: -0.16,
      furketaPlant: 0,
      furketaAngle: 0.14,
      fireSample: evaluateFireSequence(null, false, hasFurketa),
      hitFlash: 0,
      collapseWeight: 0,
      apostleSwing: 0,
      apostleVel: 0,
      coatHemSwing: 0,
      coatHemVel: 0,
      cloakSwing: 0,
      cloakVel: 0,
      plumeSwing: 0,
      plumeVel: 0,
      specularShift: 0,
    },
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function resolveActionState(input: SwedishAnimInput): SwedishActionState {
  if (input.isDead) return "collapse";
  if (input.fireElapsedSec !== null && input.fireElapsedSec >= 0 && input.fireElapsedSec <= 1.78) {
    if (input.fireKind === "melee") return "melee";
    return input.fireMisfired ? "misfire" : "fire";
  }
  if (input.hitElapsedSec !== null && input.hitElapsedSec >= 0 && input.hitElapsedSec < 0.72) {
    return "hit";
  }
  if (input.isMoving) return "march";
  if (input.isReloading) return "reload";
  if (input.isOverwatch) return "overwatch";
  return "idle";
}

/**
 * Advances the skeletal state machine and damped secondary-motion springs by `rawDt` seconds.
 * All computations mutate `rig.pose` in-place (zero allocations inside rAF loop).
 */
export function stepSwedishRig(
  rig: SwedishRigState,
  input: SwedishAnimInput,
  rawDt: number,
): SwedishRigPose {
  const dt = Math.max(0.001, Math.min(0.05, rawDt));
  const p = rig.pose;
  p.time += dt;
  const t = p.time;

  const hasFurketa = Boolean(input.hasFurketa);
  const hasLimp = Boolean(input.hasLimp);
  p.hasFurketa = hasFurketa;

  const state = resolveActionState(input);
  p.state = state;

  // Target joint pose for the active state
  let targetRootX = 0;
  let targetRootY = input.inCover ? 7 : hasLimp ? 2.5 : 0;
  let targetTorso = input.inCover ? 0.08 : hasLimp ? 0.095 : 0.025;
  let targetChest = Math.sin(t * 2.35 + rig.seed) * 2.2;
  let targetHeadAngle = Math.sin(t * 1.15 + rig.seed) * 0.04;
  const lookWave = Math.sin(t * 0.65 + rig.seed * 1.9);
  let targetHeadLookX = Math.abs(lookWave) > 0.7 ? Math.sign(lookWave) * 2.8 : 0;
  let targetBackHip = hasLimp ? -0.14 : -0.08;
  let targetBackKnee = hasLimp ? 0.22 : 0.09;
  let targetFrontHip = 0.09;
  let targetFrontKnee = 0.07;
  let targetWeaponX = hasFurketa ? 14 : 11;
  let targetWeaponY = hasFurketa ? -14 : -17;
  let targetWeaponAngle = hasFurketa ? -0.14 : -0.22;
  let targetFurketaPlant = 0;
  let targetFurketaAngle = 0.16;
  let targetCollapse = 0;

  let fireSample = evaluateFireSequence(null, false, hasFurketa);
  let externalImpulse = 0;

  if (state === "march") {
    p.stridePhase += dt * (hasLimp ? 6.2 : 7.8);
    const s = p.stridePhase;
    const strideSin = Math.sin(s);
    const strideCos = Math.cos(s);

    if (hasLimp) {
      // Field Marshal Colloredo's asymmetric Lützen 1632 war-wound limp:
      // Sound front leg steps forward while injured back leg drags stiffly; body dips onto his walking cane!
      const caneDip = Math.max(0, strideSin);
      targetRootY = caneDip * 9.5 - Math.abs(strideCos) * 3.0 + 2.5;
      targetTorso = 0.16 + caneDip * 0.11;
      targetChest = Math.sin(s) * 2.0;
      targetHeadAngle = -0.03 + caneDip * 0.07;
      targetHeadLookX = 1.8;
      targetFrontHip = strideSin * 0.44 + 0.08;
      targetFrontKnee = Math.max(0.06, -strideCos * 0.52 + 0.16);
      // Injured back leg has restricted hip swing & stiffer knee bend
      targetBackHip = -strideSin * 0.14 - 0.11;
      targetBackKnee = 0.22 + Math.max(0, strideCos) * 0.12;
      targetWeaponX = 11 - strideSin * 2.5;
      targetWeaponY = -17 + caneDip * 3.2;
      targetWeaponAngle = -0.18 + strideSin * 0.06;
    } else {
      // Standard biomechanical march stride
      targetRootY = -Math.abs(strideCos) * 7.5 + 3.2;
      targetTorso = 0.13 + Math.sin(s * 2) * 0.035;
      targetChest = Math.sin(s * 2) * 1.6;
      targetHeadAngle = -0.04 + Math.cos(s * 2) * 0.025;
      targetHeadLookX = 1.6;
      targetFrontHip = strideSin * 0.48;
      targetFrontKnee = Math.max(0.05, -strideCos * 0.56 + 0.14);
      targetBackHip = -strideSin * 0.48;
      targetBackKnee = Math.max(0.05, strideCos * 0.56 + 0.14);
      targetWeaponX = (hasFurketa ? 11 : 9) - strideSin * 3.8;
      targetWeaponY = (hasFurketa ? -16 : -20) + Math.abs(strideCos) * 2.4;
      targetWeaponAngle = (hasFurketa ? -0.24 : -0.34) + strideSin * 0.075;
    }
    targetFurketaPlant = 0;
    targetFurketaAngle = 0.26 - strideSin * 0.12;
  } else if (state === "fire" || state === "misfire") {
    fireSample = evaluateFireSequence(input.fireElapsedSec, state === "misfire", hasFurketa);
    const recoil = fireSample.recoilKick;
    const aim = fireSample.aimWeight;
    const climb = fireSample.muzzleClimb;

    targetRootX = -recoil * (hasFurketa ? 11.5 : 9.2);
    targetRootY = (input.inCover ? 8 : 3) + aim * (hasFurketa ? 3.5 : 2.5) - recoil * 2.0;
    targetTorso = aim * (hasFurketa ? 0.16 : 0.19) - recoil * (hasFurketa ? 0.44 : 0.36);
    targetHeadAngle = fireSample.headLean - recoil * 0.22;
    targetHeadLookX = 3.0 * aim;
    targetBackHip = (hasFurketa ? -0.24 : -0.27) - recoil * 0.08;
    targetBackKnee = 0.18;
    targetFrontHip = hasFurketa ? 0.28 : 0.31;
    targetFrontKnee = hasFurketa ? 0.24 : 0.27;
    targetWeaponX = (hasFurketa ? 18 : 15) + aim * 7 - recoil * (hasFurketa ? 11 : 9.5);
    targetWeaponY = (hasFurketa ? -21 : -27) - aim * 6 - recoil * (hasFurketa ? 2.5 : 5.5);
    targetWeaponAngle = lerp(hasFurketa ? -0.14 : -0.22, -0.02, aim) - climb;
    targetFurketaPlant = hasFurketa ? fireSample.furketaPlant : 0;
    targetFurketaAngle = lerp(0.16, 0.02, targetFurketaPlant) - recoil * 0.04;
    if (recoil > 0.42) {
      externalImpulse = recoil * 18;
    }
  } else if (state === "melee") {
    const me = input.fireElapsedSec ?? 0;
    const slash = Math.sin(Math.min(1, me / 0.58) * Math.PI);
    targetRootX = slash * 15;
    targetRootY = 2 - slash * 4;
    targetTorso = 0.28 * slash;
    targetHeadAngle = 0.1 * slash;
    targetHeadLookX = 3.0;
    targetBackHip = -0.32 * slash - 0.08;
    targetFrontHip = 0.36 * slash + 0.08;
    targetFrontKnee = 0.22;
    targetWeaponX = 14 + slash * 18;
    targetWeaponY = -18 + slash * 8;
    targetWeaponAngle = -0.65 + slash * 1.15;
  } else if (state === "reload") {
    const cycleRate = hasFurketa ? 3.8 : 4.8;
    p.reloadCycle = ((t * cycleRate * 0.25 + rig.seed * 0.1) % 1 + 1) % 1;
    const cycle = Math.sin(t * cycleRate + rig.seed);
    targetRootY = input.inCover ? 8 : 2;
    targetTorso = 0.1 + cycle * 0.045;
    targetHeadAngle = (hasFurketa ? 0.16 : 0.21) + cycle * 0.05;
    targetHeadLookX = 1.8;
    targetWeaponX = hasFurketa ? 16 : 18;
    targetWeaponY = -6 + cycle * 3.5;
    targetWeaponAngle = (hasFurketa ? -0.92 : -1.08) + cycle * 0.08;
    targetFurketaPlant = hasFurketa ? 0.55 : 0;
    targetFurketaAngle = 0.08;
  } else if (state === "overwatch") {
    targetRootY = input.inCover ? 8 : 3;
    targetTorso = (hasFurketa ? 0.12 : 0.15) + Math.sin(t * 2.1 + rig.seed) * 0.015;
    targetHeadAngle = hasFurketa ? 0.14 : 0.18;
    targetHeadLookX = 2.6;
    targetBackHip = -0.2;
    targetBackKnee = 0.15;
    targetFrontHip = 0.24;
    targetFrontKnee = 0.2;
    targetWeaponX = hasFurketa ? 21 : 17;
    targetWeaponY = hasFurketa ? -22 : -29;
    targetWeaponAngle = -0.03;
    targetFurketaPlant = hasFurketa ? 0.94 : 0;
    targetFurketaAngle = 0.03;
  } else if (state === "hit") {
    const he = input.hitElapsedSec ?? 0;
    const stun = Math.exp(-he * 4.2);
    targetRootX = -stun * 11;
    targetRootY = stun * 4;
    targetTorso = -0.36 * stun;
    targetHeadAngle = -0.28 * stun;
    targetWeaponX = 6;
    targetWeaponY = -10;
    targetWeaponAngle = 0.22 * stun;
    externalImpulse = stun * 14;
  } else if (state === "collapse") {
    const ce = input.collapseElapsedSec ?? 0.5;
    const u = Math.min(1, ce / 0.55);
    targetCollapse = u * u * (3 - 2 * u);
    targetRootY = 26 * targetCollapse;
    targetTorso = -1.25 * targetCollapse;
    targetHeadAngle = -0.4 * targetCollapse;
    targetBackHip = 0.35 * targetCollapse;
    targetFrontHip = -0.2 * targetCollapse;
    targetWeaponAngle = 0.55 * targetCollapse;
  }

  const blendRate =
    state === "fire" || state === "misfire" || state === "hit" || state === "melee"
      ? 23
      : state === "march"
        ? 16
        : 9.5;
  const alpha = 1 - Math.exp(-blendRate * dt);

  p.rootX = lerp(p.rootX, targetRootX, alpha);
  p.rootY = lerp(p.rootY, targetRootY, alpha);
  p.torsoAngle = lerp(p.torsoAngle, targetTorso, alpha);
  p.chestLift = lerp(p.chestLift, targetChest, alpha);
  p.headAngle = lerp(p.headAngle, targetHeadAngle, alpha);
  p.headLookX = lerp(p.headLookX, targetHeadLookX, alpha);
  p.backHip = lerp(p.backHip, targetBackHip, alpha);
  p.backKnee = lerp(p.backKnee, targetBackKnee, alpha);
  p.frontHip = lerp(p.frontHip, targetFrontHip, alpha);
  p.frontKnee = lerp(p.frontKnee, targetFrontKnee, alpha);
  p.weaponX = lerp(p.weaponX, targetWeaponX, alpha);
  p.weaponY = lerp(p.weaponY, targetWeaponY, alpha);
  p.weaponAngle = lerp(p.weaponAngle, targetWeaponAngle, alpha);
  p.furketaPlant = hasFurketa ? lerp(p.furketaPlant, targetFurketaPlant, alpha) : 0;
  p.furketaAngle = lerp(p.furketaAngle, targetFurketaAngle, alpha);
  p.collapseWeight = lerp(p.collapseWeight, targetCollapse, alpha);
  p.fireSample = fireSample;

  p.hitFlash =
    input.hitElapsedSec !== null && input.hitElapsedSec >= 0 && input.hitElapsedSec < 0.75
      ? Math.pow(1 - input.hitElapsedSec / 0.75, 1.6)
      : 0;

  // --- Secondary Motion Physics (Damped Harmonic Oscillators) ---
  if (rig.prevState === "march" && state !== "march") {
    externalImpulse += 12;
  }
  const torsoAngularVel = (p.torsoAngle - rig.prevTorsoAngle) / dt;
  const rootHorizVel = (p.rootX - rig.prevRootX) / dt;
  const wind = Math.max(0.4, input.windStrength);
  const ambientWind =
    (Math.sin(t * 2.6 + rig.seed) * 0.65 + Math.sin(t * 5.1 + rig.seed * 2.3) * 0.35) *
    wind;

  const apostleDrive =
    (state === "march" ? Math.sin(p.stridePhase - 0.65) * 9.5 : 0) -
    torsoAngularVel * 2.2 -
    rootHorizVel * 0.12 +
    ambientWind * 0.9;
  p.apostleVel += (apostleDrive - p.apostleSwing * 28 - p.apostleVel * 5.2) * dt;
  p.apostleSwing = Math.max(-0.52, Math.min(0.52, p.apostleSwing + p.apostleVel * dt));

  const hemDrive =
    (state === "march" ? Math.sin(p.stridePhase - 0.9) * 7.5 : 0) +
    externalImpulse * 0.9 -
    torsoAngularVel * 3.1 +
    ambientWind * 1.4;
  p.coatHemVel += (hemDrive - p.coatHemSwing * 22 - p.coatHemVel * 4.4) * dt;
  p.coatHemSwing = Math.max(-0.55, Math.min(0.65, p.coatHemSwing + p.coatHemVel * dt));

  const cloakDrive =
    (state === "march" ? -6.5 + Math.sin(p.stridePhase - 1.1) * 4.5 : 0) +
    externalImpulse * 1.15 +
    ambientWind * 3.8;
  p.cloakVel += (cloakDrive - p.cloakSwing * 14 - p.cloakVel * 3.2) * dt;
  p.cloakSwing = Math.max(-0.75, Math.min(0.85, p.cloakSwing + p.cloakVel * dt));

  const plumeDrive =
    ambientWind * 6.5 -
    torsoAngularVel * 2.6 +
    (state === "march" ? Math.sin(p.stridePhase - 0.45) * 5.2 : 0);
  p.plumeVel += (plumeDrive - p.plumeSwing * 26 - p.plumeVel * 4.0) * dt;
  p.plumeSwing = Math.max(-0.48, Math.min(0.48, p.plumeSwing + p.plumeVel * dt));

  p.specularShift = Math.max(
    -1,
    Math.min(1, p.torsoAngle * 2.4 + Math.sin(t * 1.8 + rig.seed) * 0.18),
  );

  rig.prevState = state;
  rig.prevRootX = p.rootX;
  rig.prevTorsoAngle = p.torsoAngle;

  return p;
}
