import type { FormatContext, MessageFn } from "./types";

const nom = (ctx: FormatContext, id?: string) => ctx.unit(id, "nom");
const acc = (ctx: FormatContext, id?: string) => ctx.unit(id, "acc");

/**
 * HUD copy and guided-tutorial strings outside the core battle-log catalog.
 * A new locale implements these keys alongside `csMessages`.
 */
export const csUiMessages = {
  "ui.sacrifice.matej.perkName": () => "Ocelová věrnost",
  "ui.sacrifice.bart.perkName": () => "Maltézský pyrotechnik",
  "ui.sacrifice.vaclav.perkName": () => "Klementinský zápal",

  "ui.capture.done": () => "Zajetí dokonáno · 2/2 kola zadržení",
  "ui.capture.shackled": () => "Švédští dragouni spoutali maršála Colloreda!",
  "ui.epilogue.again": () => "Hrát znovu",
  "ui.epilogue.wipe.heading": () => "Odowalského zrada odražena:",
  "ui.epilogue.wipe.body": () =>
    "Švédský přepadový oddíl byl v zahradě Velkopřevorství do jednoho pobit! Cesta k rybářské pramici na Čertovce je zcela volná. Maršál Colloredo bezpečně přeplouvá rozvodněnou Vltavu, aby na pravém břehu zorganizoval legendární obranu Prahy.",
  "ui.epilogue.defeat.surrounded": () =>
    "Obklíčen bez ochranky a zajat (Kořist a výkupné):",
  "ui.epilogue.defeat.fallen": () => "Družina padla a maršál zůstal v moci Švédů:",
  "ui.epilogue.defeat.down": () =>
    "Podlehl smrtelným zraněním v boji:",
  "ui.epilogue.defeat.surroundedBody": () =>
    "Švédští vojáci pronikli přímo k nechráněnému maršálu Rudolfu Colloredovi bez ochrany jeho družiny. Maršál byl v noční košili odzbrojen a spoután pro královské výkupné (100 000 říšských tolarů).",
  "ui.epilogue.defeat.fallenBody": () =>
    "Všichni věrní obránci z maršálova doprovodu v zahradě Velkopřevorství padli. Zraněného polního maršála Rudolfa Colloreda už neměl kdo vyprostit ze švédského obklíčení a dragouni jej odvlekli v poutech.",
  "ui.epilogue.defeat.downBody": () =>
    "Těžce raněný polní maršál Rudolf Colloredo v Posledním vzepětí nedokázal dosáhnout rybářské pramice a podlehl svým zraněním (100 000 říšských tolarů výkupného zůstalo Švédům odepřeno, ale Praha přišla o velitele).",
  "ui.epilogue.defeat.coda": () =>
    "Stejně jako na Hradčanech a Malé Straně, kde padlo do zajetí přes 200 šlechticů včetně kardinála Harracha a purkrabího Martinice, ztratila Praha svého vrchního velitele — nikdo nezorganizoval posádku na Karlově mostě včas a celá Praha padla do rukou generála Königsmarcka!",

  "ui.splash.round": (p) => `Kolo ${p.count ?? 0} · Anno 1648`,
  "ui.splash.player": () => "Útěk maršála Colloreda",
  "ui.splash.enemy": () => "Přepad Odowalského",
  "ui.splash.player.r3": () => "Polnice z Mostecké ulice! Těžké švédské posily dorazí v kole 5!",
  "ui.splash.player.r4": () =>
    "POZOR: Švédská jízda obkličuje bránu — posily vtrhnou v příštím kole!",
  "ui.splash.player.r5": () => "POPLACH: Švédská jízda generála Königsmarcka vpadla do zahrady!",
  "ui.splash.player.escort": () =>
    "Eskortujte kulhajícího maršála k rybářské pramici na Čertovce!",
  "ui.splash.enemy.body": () => "Švédští dragouni prohledávají zahradu Velkopřevorství!",

  "ui.mission.aria": () => "Stav mise a kolo",
  "ui.mission.drag": () => "Tažením myší můžete stužku stavu mise odsunout",
  "ui.mission.round": (p) => `Kolo ${p.count ?? 0}`,
  "ui.mission.defenders": () => "Obránci",
  "ui.mission.swedes": () => "Švédové",
  "ui.mission.detainedTip": (p) =>
    `POZOR: Maršál Colloredo je zadržen Švédy (${p.progress ?? 0}/2 kola)!`,
  "ui.mission.boatTip": (p) =>
    `Vzdálenost maršála Colloreda k rybářské pramici na Čertovce: ${p.distance ?? 0} polí`,
  "ui.mission.detained": (p) => `Maršál ZADRŽEN (${p.progress ?? 0}/2)`,
  "ui.mission.boat": () => "Pramice",
  "ui.mission.escape": () => "ÚNIK!",
  "ui.mission.reinforcementHere": () =>
    "Švédská jízda generála Königsmarcka vtrhla severní branou do zahrady!",
  "ui.mission.reinforcementIn": (p) =>
    `Švédské jízdní posily dorazí za ${p.count ?? 0} kola`,
  "ui.mission.reinforcementGarden": () => "Posily v zahradě!",
  "ui.mission.reinforcement": () => "Posily",
  "ui.mission.enemyTipSeen": (p) =>
    `Zbývá ${p.count ?? 0} Švédů (${p.required ?? 0} v přímém dohledu)`,
  "ui.mission.enemyTip": (p) => `Zbývá ${p.count ?? 0} Švédů`,
  "ui.mission.enemies": () => "Švédů",
  "ui.mission.seen": (p) => `(${p.count ?? 0} vid.)`,
  "ui.mission.weatherCycle": (p) => `Přepnout počasí: ${p.names ?? ""}`,
  "ui.weather.rain.short": () => "Liják",
  "ui.weather.fog.short": () => "Mlha",
  "ui.weather.clear.short": () => "Jasno",
  "ui.mission.reset": () => "Vrátit stužku na výchozí místo",
  "ui.mission.expand": () => "Rozbalit stav mise",
  "ui.mission.collapse": () => "Sbalit stav mise",

  "ui.camera.action": () => "Akční kinematická kamera [C]",
  "ui.render.mode": () => "Přepnout 2D sprity / 3D modely [M]",
  "ui.fullscreen": () => "Celá obrazovka [F]",
  "ui.advisor.toggle": () => "Taktický rádce [H]",
  "ui.battle.restart": () => "Restartovat bitvu",
  "ui.floors.sectionAria": () => "Průřez pater bojiště",
  "ui.floors.section": () => "Průřez pater",
  "ui.floors.sight": (p) => `· Dohled ${p.distance ?? 0} polí`,
  "ui.floors.cycle": () => "[V] Přepnout",
  "ui.contact.mark": () => "[?] Kontakt",
  "ui.contact.fog": () => "Kontakt v šerosvitu",
  "ui.contact.approach": (p) =>
    `${p.names ?? ""} — Přibližte se s jednotkou nebo vystoupejte výše pro odhalení cíle`,

  "ui.chronicle.heading": (p) => `Diarium Belli (${p.count ?? 0})`,

  "ui.portrait.named": (p) => `Portrét postavy ${p.names ?? ""}`,
  "ui.portrait.archetype": (p) => `Portrét typu ${p.names ?? ""}`,
  "ui.portrait.vip": () => "VIP Hrdina (Vyžaduje ochranu)",

  "ui.cover.full": () => "Plný kryt (−40 % k šanci nepřítele na zásah)",
  "ui.cover.half": () => "Poloviční kryt (−20 % k šanci nepřítele na zásah)",
  "ui.cover.none": () => "Bez krytu (0 % obranný bonus)",

  "ui.tutorial.aria": () => "Rozkaz velení tutoriálu",
  "ui.tutorial.tip.collapse": () => "Sbalit taktickou nápovědu",
  "ui.tutorial.tip.expand": () => "Rozbalit detailní taktickou nápovědu",
  "ui.tutorial.tip.hide": () => "Skrýt radu",
  "ui.tutorial.tip.show": () => "Taktická rada",
  "ui.tutorial.skip": () => "Přeskočit skriptovaný výcvik a přejít přímo do volného boje [Shift+H]",
  "ui.tutorial.skipLabel": () => "Přeskočit výcvik",
  "ui.tutorial.minimize": () => "Minimalizovat rádce [H]",
  "ui.tutorial.enemyTurn": () => "Tah Švédů...",
  "ui.tutorial.lesson": () => "Taktické ponaučení:",

  "ui.advisor.aria": () => "Taktický rádce",
  "ui.advisor.drag": () => "Tažením lze rádce posunout",
  "ui.advisor.chip": (p) => `Rádce ${p.count ?? 1}/4:`,
  "ui.advisor.collapse": () => "Sbalit rádce",
  "ui.advisor.expand": () => "Rozbalit rady pro tento krok",
  "ui.advisor.collapseLabel": () => "Sbalit",
  "ui.advisor.detail": () => "Detail",
  "ui.advisor.reset": () => "Vrátit na výchozí místo",
  "ui.advisor.close": () => "Zavřít rádce [H]",
  "ui.advisor.next": () => "Další",
  "ui.advisor.done": () => "Hotovo",
  "ui.advisor.1.title": () => "Ovládání XCOM 2: LKM Výběr · PKM Pohyb",
  "ui.advisor.1.dialogue": () =>
    "Vaše Excelence! Po těch sedmi střelných ranách u Lützenu těžce kulháte a sotva stojíte na nohou! Zůstanu při vás a budeme se krýt za zídkami zahradou k Čertovce!",
  "ui.advisor.1.t1": () =>
    "Levé tlačítko (LKM): Kliknutím na vojáka jej aktivujete a ovládáte ikony schopností ve spodní liště.",
  "ui.advisor.1.t2": () =>
    "Pravé tlačítko (PKM — Move / Dash): Umístěte kurzor na políčko v modré (1 AP) nebo zlaté (2 AP) zóně a klikněte pravým tlačítkem — voják se okamžitě vydá na cestu.",
  "ui.advisor.1.t3": () =>
    "Postih „Těžké kulhání“: Zraněný maršál Colloredo ujde kvůli starým zraněním z Lützenu jen 3 pole za 1 AP.",
  "ui.advisor.1.t4": () =>
    "Ochrana maršála & Zajetí: Švédové po hraběti nikdy nestřílí (chtějí jej živého pro výkupné), ale zajmou jej za 1 AP těsně vedle něj nebo do 3 polí s nabitou zbraní! Na družinu nebudou střílet, pokud stojí do 3 polí od hraběte a střelec hraběte vidí.",
  "ui.advisor.1.t5": () =>
    "Cíl eskorty: Probojujte se s maršálem Colloredem skrz zahradu plnou švédských hlídek k rybářské pramici na Čertovce!",
  "ui.advisor.2.title": () => "Střelba, Hlavy cílů & Zteč zblízka (PKM)",
  "ui.advisor.2.dialogue": () =>
    "Pozor, pane! Švédští mušketýři mají odlehčené gustaviánské muškety M1624, zatímco naši obránci mohou nepřítele ztečovat i chladnou zbraní!",
  "ui.advisor.2.t1": () =>
    "Výběr cíle (LKM): V režimu střelby [2] levým kliknutím na ikonu hlavy nepřítele v pravém dolním rohu přepínáte mezi viditelnými cíli.",
  "ui.advisor.2.t2": () =>
    "Útok zblízka (XCOM 2 — PKM): Pravým kliknutím přímo na nepřítele v dosahu provedete okamžitý přesun spojený se seknutím — samotný útok už nestojí další AP navíc!",
  "ui.advisor.2.t3": () =>
    "Zrušení akce (PKM): Pravé tlačítko v menu střelby či petardy akci zruší a vrátí vás na bojiště.",
  "ui.advisor.3.title": () => "Fázové nabíjení, Petardy (LKM) & Sudy",
  "ui.advisor.3.dialogue": () =>
    "Moje těžká mušketa potřebuje na nabití 4 AP, švédská s papírovými patronami jen 2 AP — nabíjet však můžeme postupně po 1 AP mezi přesuny!",
  "ui.advisor.3.t1": () =>
    "Fázové nabíjení po 1 AP [R]: Investujte 1 AP do kroku nabíjení a za druhý AP ustupte pravým tlačítkem do krytu.",
  "ui.advisor.3.t2": () =>
    "Házení petard [4]: Po zvolení petardy v liště zamíříte a levým kliknutím (LKM) hod potvrdíte (pravým kliknutím zrušíte).",
  "ui.advisor.3.t3": () =>
    "Prachové sudy: Trefa nebo petarda odpálí sud na ploše 3×3. Maják označuje nejbližší sud u paláce.",
  "ui.advisor.4.title": () => "Schodiště, Patra paláce & Pramice",
  "ui.advisor.4.dialogue": () =>
    "Za zahradou teče Čertovka! Rybář čeká s pramicí u dřevěného mola. Využijte schodiště do 1. patra i na Maltézskou věž pro palebnou převahu!",
  "ui.advisor.4.t1": () =>
    "Schodiště [V / PgUp / PgDn]: Výšková převaha z 1. a 2. patra přidává +15 % k zásahu a rozšiřuje dohled.",
  "ui.advisor.4.t2": () =>
    "Cíl mise: Doveďte maršála Colloreda na únikové molo k pramici na Čertovce!",
  "ui.advisor.4.dock": (p) =>
    `Cíl mise: Doveďte maršála Colloreda na molo [${p.x ?? 0}, ${p.y ?? 0}, ${p.z ?? 0}] k pramici na Čertovce!`,

  "ui.door.closePortal": () => "Zavřít portál (0 AP)",
  "ui.door.openPortal": () => "Otevřít dvoukřídlý portál (0 AP)",
  "ui.door.close": () => "Zavřít dveře (0 AP)",
  "ui.door.open": () => "Otevřít dveře (0 AP)",
  "ui.stair.climb": (p) =>
    `Pravým/levým kliknutím vyběhnout/seběhnout po schodišti do patra P${p.floor ?? 0} (${p.count ?? 0} AP)`,
  "ui.stair.look": (p) => `Kliknutím přepnout pohled kamery do patra P${p.floor ?? 0}`,
  "ui.recon.los": () => "Počet nepřátel v přímé palebné linii z této dlaždice",
  "ui.recon.revealed": () => "Nově odhalení nepřátelé v šerosvitu",
  "ui.grenade.throw": () => "💥 LKM: Hodit petardu (3×3)",
  "ui.grenade.out": () => "Mimo dosah hodu (>8 polí)",
  "ui.grenade.back": () => "PKM: Zpět",
  "ui.boat.certovka": () => "Pramice na Čertovce",
  "ui.boat.m3": () => "Pramice výsadku",

  "ui.loss.captured": () => "ZAJAT! (2/2)",
  "ui.loss.detained": (p) => `ZADRŽEN (${p.progress ?? 1}/2)`,
  "ui.loss.volley": (p) =>
    p.chance === undefined ? "PALBA" : `PALBA · ${p.chance}%`,
  "ui.loss.throesBadge": (p) => `VZEPĚTÍ (${p.hp ?? 0} HP)`,
  "ui.loss.cuirass": (p) => `KYRYS (${p.count ?? 0})`,
  "ui.loss.shaken": () => "OTŘESEN",
  "ui.overwatch.active": () => "Střelecká hlídka aktivní",

  "ui.inspect.hidden": () =>
    "Jméno, zbraň a schopnosti zůstávají skryté, dokud postavu neuvidíte.",
  "ui.inspect.cover": () => "Kryt proti střelbě",
  "ui.inspect.occupant": (p) =>
    `Na poli stojí ${p.names ?? ""}. Klepněte na postavu pro její list.`,
  "ui.inspect.glance": (p) => `${p.names ?? ""} · hledí ${p.facing ?? ""}`,
  "ui.inspect.firearm": () => "Palná zbraň",
  "ui.inspect.melee": () => "Zbraň nablízko",
  "ui.inspect.abilities": () => "Schopnosti a stavy",

  "ui.ribbon.soldierAria": () => "Status vybraného vojáka",
  "ui.ribbon.medallionDrag": () =>
    "Tažením lze medailon posunout · Kliknutím nebo klávesou [Tab] přepnete vojáka",
  "ui.ribbon.squadTip": (p) => {
    const hp = `${p.hp ?? 0}/${p.required ?? 0}`;
    const vitals = p.agony ? `V POSLEDNÍM VZEPĚTÍ: ${hp}` : hp;
    const ended = p.open ? "" : " — Tah ukončen";
    return `${p.names ?? ""} (${vitals} HP, ${p.count ?? 0} AP)${ended}`;
  },
  "ui.ribbon.nextSoldier": () => "Další dostupný voják čety [Tab]",
  "ui.ribbon.pistolEmpty": () => "Vybitá",
  "ui.ribbon.reload": (p) => `Nabití ${p.progress ?? 0}/${p.required ?? 0}`,
  "ui.ribbon.health": (p) => `Zdraví: ${p.hp ?? 0}/${p.required ?? 0}`,
  "ui.ribbon.armor": (p) => `Zbroj: ${p.armor ?? 0}/${p.required ?? 0}`,
  "ui.ribbon.ap": (p) => `Akční body: ${p.count ?? 0}/${p.required ?? 0} AP`,
  "ui.ribbon.targetsAria": () => "Viditelné cíle v dohledu",
  "ui.ribbon.prevTarget": () => "Předchozí cíl [Shift+Tab]",
  "ui.ribbon.nextTarget": () => "Další cíl [Tab]",
  "ui.ribbon.targetTip": (p) =>
    `${p.names ?? ""} · ${p.chance ?? 0}% zásah (LKM: Zaměřit cíl)`,
  "ui.ribbon.barAria": () => "Taktická akční lišta",
  "ui.ribbon.noLos": () => "Žádný cíl v přímém dohledu",
  "ui.ribbon.backAim": () => "Zpět (PKM / Esc)",
  "ui.ribbon.hitBreak": () => "Rozpad zásahu",
  "ui.ribbon.breakdown": () => "Rozpad",
  "ui.ribbon.breakdownTip": () => "Zobrazit matematický rozpad bonusů a postihů",
  "ui.ribbon.cancelAim": () => "Zrušit míření [Pravé tlačítko myši / Esc]",
  "ui.ribbon.fire": () => "PAL!",
  "ui.ribbon.fireCost": (p) => `${p.count ?? 1} AP · [LKM / ⎵]`,
  "ui.ribbon.critArmor": () => "Krit & Kyrys",
  "ui.ribbon.noMelee": () => "Žádný nepřítel na sousední dlaždici",
  "ui.ribbon.backMelee": () => "Zpět (Esc)",
  "ui.ribbon.meleeHead": (p, ctx) => `Zblízka · ${ctx.melee(p.meleeId)}`,
  "ui.ribbon.strike": () => "ÚDER!",
  "ui.ribbon.strikeCost": () => "1 AP · [⎵]",
  "ui.ribbon.dockDrag": () => "Tažením lze lištu akcí odsunout",
  "ui.ribbon.resetLayout": () => "Obnovit rozložení lišty",
  "ui.ribbon.move.title": () => "Taktický přesun & Sprint",
  "ui.ribbon.move.cost": () => "1–2 AP",
  "ui.ribbon.move.summary": (p) =>
    `Pravým tlačítkem myši (PKM) na políčko okamžitě vyšlete vojáka na cestu. Modrá zóna (1 AP): Běžný přesun (${p.count ?? 4} polí). Zlatá zóna (2 AP): Sprint.`,
  "ui.ribbon.move.detail": () =>
    "XCOM 2 Zteč: Pravým klikem přímo na nepřítele v dosahu provedete okamžitý přesun spojený se seknutím (+0 AP navíc)!",
  "ui.ribbon.move.blocked": () => "Nyní nelze zadat rozkaz",
  "ui.ribbon.move.noAp": () => "Voják již nemá žádné volné akční body (tah ukončen)",
  "ui.ribbon.move.aria": () => "Pohyb [1]",
  "ui.ribbon.fireTitle": (p, ctx) => `Palba: ${ctx.weapon(p.weaponId) || "Střelná zbraň"}`,
  "ui.ribbon.fireEnds": (p) => `${p.count ?? 1} AP (ukončuje tah)`,
  "ui.ribbon.shoot.summary": (p) =>
    `Výstřel z pušky/muškety ukončuje tah vojáka. Zranění ${p.damage ?? 4}–${p.required ?? 6} HP · Průraz zbroje ${p.armor ?? 1} · Dostřel ${p.distance ?? 12} polí.`,
  "ui.ribbon.shoot.detail": () =>
    "LKM na ikonu hlavy nepřítele vpravo dole přepíná cíle · PKM míření zruší.",
  "ui.ribbon.shoot.blocked": () => "Nyní nelze střílet",
  "ui.ribbon.shoot.noAp": () => "Nedostatek AP pro střelbu",
  "ui.ribbon.shoot.pistolSpent": () =>
    "Kolečková bambitka maršála byla vystřelena (použijte pažbu [B])",
  "ui.ribbon.shoot.empty": (p) =>
    `Hlaveň je prázdná — nejprve nabijte [R] (${p.progress ?? 0}/${p.required ?? 0} AP)`,
  "ui.ribbon.shoot.noLos": () =>
    "Žádný nepřítel není v přímé viditelnosti z této dlaždice",
  "ui.ribbon.shoot.aria": () => "Střelba [2]",
  "ui.ribbon.reload.title": () => "Fázové nabíjení hlavně",
  "ui.ribbon.reload.cost": () => "1 AP / krok",
  "ui.ribbon.reload.pistol": () =>
    "Kolečkovou bambitku maršála Colloreda nelze uprostřed šarvátky znovu natáhnout.",
  "ui.ribbon.reload.progress": (p) =>
    `Postup nabíjení: ${p.progress ?? 0}/${p.required ?? 0} AP. Každý stisk investuje 1 AP a postup se přenáší do dalších kol.`,
  "ui.ribbon.reload.ready": (p) =>
    `Zbraň je plně nabitá (${p.required ?? 0}/${p.required ?? 0} AP) a připravená k výstřelu.`,
  "ui.ribbon.reload.blocked": () => "Nyní nelze nabíjet",
  "ui.ribbon.reload.pistolNo": () => "Jednorannou bambitku nelze v boji přebít",
  "ui.ribbon.reload.full": () => "Zbraň je již plně nabitá",
  "ui.ribbon.reload.noAp": () => "Nedostatek AP (vyžaduje 1 AP na krok)",
  "ui.ribbon.reload.aria": () => "Nabít zbraň [R]",
  "ui.ribbon.meleeTitle": (p, ctx) => `Boj zblízka: ${ctx.melee(p.meleeId) || "Pažba"}`,
  "ui.ribbon.melee.cost": () => "1 AP (0 AP při zteči)",
  "ui.ribbon.melee.summary": (p) =>
    `Zranění ${p.damage ?? 2}–${p.required ?? 4} HP. Pravým kliknutím (PKM) přímo na nepřítele v dosahu provedete okamžitý přesun spojený se seknutím bez další AP ceny!`,
  "ui.ribbon.melee.detail": () =>
    "Tip: Klikněte pravým tlačítkem přímo na nepřítele v dosahu pohybu pro okamžitou zteč!",
  "ui.ribbon.melee.blocked": () => "Nyní nelze útočit",
  "ui.ribbon.melee.noAp": () => "Nedostatek AP pro úder",
  "ui.ribbon.melee.none": () =>
    "Žádný nepřítel nestojí na sousední dlaždici (použijte PKM zteč z dálky)",
  "ui.ribbon.melee.aria": () => "Útok zblízka [B]",
  "ui.ribbon.overwatch.cone": () => "Připravená salva (90° kužel)",
  "ui.ribbon.overwatch.ring": () => "Střelecká hlídka (360°)",
  "ui.ribbon.overwatch.coneBody": (p) =>
    `Doutnáková mušketa zaměří 90° palebný sektor před střelcem (${p.facing ?? ""}) a automaticky vypálí na prvního Švéda v pohybu.`,
  "ui.ribbon.overwatch.ringBody": () =>
    "Kolečkový zámek umožňuje okamžitou reaktivní palbu v okruhu 360° na pohybujícího se nepřítele.",
  "ui.ribbon.overwatch.blocked": () => "Nyní nelze aktivovat střeleckou hlídku",
  "ui.ribbon.overwatch.active": () => "Střelecká hlídka je již aktivní",
  "ui.ribbon.overwatch.empty": () => "Nelze držet střeleckou hlídku s vybitou hlavní (nejprve nabijte [R])",
  "ui.ribbon.overwatch.need": (p) => `Vyžaduje ${p.required ?? 0} AP`,
  "ui.ribbon.overwatch.aria": () => "Střelecká hlídka [3]",
  "ui.ribbon.grenade.title": () => "Litinová petarda s černým prachem",
  "ui.ribbon.grenade.cost": () => "1 AP",
  "ui.ribbon.grenade.summary": () =>
    "Plošný výbuch 3×3 (dosah 8 polí): způsobí 4 HP poškození, strhne 2 body zbroje, zničí nízké kryty a odpálí prachové sudy.",
  "ui.ribbon.grenade.detail": (p) =>
    `LKM: Potvrdit hod do zóny · PKM: Zrušit míření (Zbývá: ${p.count ?? 0})`,
  "ui.ribbon.grenade.blocked": () => "Nyní nelze házet petardu",
  "ui.ribbon.grenade.none": () => "Voják již nemá žádné další petardy",
  "ui.ribbon.grenade.noAp": () => "Nedostatek AP pro hod petardy",
  "ui.ribbon.grenade.aria": () => "Petarda [4]",
  "ui.ribbon.ability.renew": (p) => `Obnovení za ${p.count ?? 0} kola`,
  "ui.ribbon.ability.ready": (p) => `Obnova: ${p.count ?? 0} kola`,
  "ui.ribbon.ability.blocked": () => "Nyní nelze použít schopnost",
  "ui.ribbon.ability.cooling": (p) => `Schopnost je v obnově (${p.count ?? 0} kola)`,
  "ui.ribbon.ability.need": (p) => `Vyžaduje ${p.required ?? 0} AP`,
  "ui.ribbon.ability.aria": (p) => `${p.names ?? ""} [5]`,
  "ui.ribbon.end.title": () => "Ukončit tah obránců",
  "ui.ribbon.end.cost": () => "Konec kola",
  "ui.ribbon.end.spent": () =>
    "Všichni obránci již vyčerpali své akční body. Předá iniciativu švédské hlídce.",
  "ui.ribbon.end.open": () =>
    "Předá tah švédské hlídce generála Königsmarcka i se zbývajícími AP.",
  "ui.ribbon.end.aria": () => "Ukončit tah [Mezerník]",
  "ui.ribbon.end.label": () => "Konec",

  "ui.title.aria": () => "Praha 1648: Víra v časech olova",
  "ui.title.place": () => "Praha",
  "ui.title.year": () => "1648",
  "ui.title.subtitle": () => "Víra v časech olova",
  "ui.title.anno": () => "Anno Salutis",
  "ui.title.company": () => "Železná vigilie",
  "ui.title.motto": () => "Fidelitas Ferrea",
  "ui.title.date": () => "Červenec 1648",
  "ui.briefing.title": () => "Vyberte kapitolu výpravy",
  "ui.briefing.start": () => "Zahájit",
  "ui.briefing.mission1.index": () => "Mise I",
  "ui.briefing.mission1.when": () => "Noc",
  "ui.briefing.mission1.place": () => "Velkopřevorský palác",
  "ui.briefing.mission1.title": () => "Útěk",
  "ui.briefing.mission1.body": () =>
    "Maršál Colloredo v noční košili, zahrada a pramice na Čertovce.",
  "ui.briefing.mission2.index": () => "Mise II",
  "ui.briefing.mission2.when": () => "Ráno",
  "ui.briefing.mission2.place": () => "Staroměstská mostecká věž",
  "ui.briefing.mission2.chip": () => "Železná mříž",
  "ui.briefing.mission2.title": () => "Mříž",
  "ui.briefing.mission2.body": () =>
    "Páter Plachý, řezník a zloděj lan. Harcovníci na prahu, jeden okultista u svorníku.",
  "ui.briefing.mission3.index": () => "Mise III",
  "ui.briefing.mission3.when": () => "Noc",
  "ui.briefing.mission3.place": () => "Prachový dvůr u mosteckých věží",
  "ui.briefing.mission3.chip": () => "Tři káry",
  "ui.briefing.mission3.title": () => "Doutnák",
  "ui.briefing.mission3.body": () =>
    "Páter a dva muži. Doutnák do skladu dřív, než třetí kára projede branou.",
  "ui.briefing.mission4.index": () => "Mise IV",
  "ui.briefing.mission4.when": () => "Úsvit",
  "ui.briefing.mission4.place": () => "Staroměstské mlýny",
  "ui.briefing.mission4.chip": () => "Zápalný prám",
  "ui.briefing.mission4.title": () => "Jez a mlýnice",
  "ui.briefing.mission4.body": () =>
    "Mlynář, apatykářka a kovář. Otevřete stavidla nebo potopte hořící prám dřív, než zapálí mlýny.",
  "ui.briefing.mission5.index": () => "Mise V",
  "ui.briefing.mission5.when": () => "Noc",
  "ui.briefing.mission5.place": () => "Klementinum · Hvězdárna a tiskárna",
  "ui.briefing.mission5.chip": () => "Optický telegraf",
  "ui.briefing.mission5.title": () => "Zvon a čočka",
  "ui.briefing.mission5.body": () =>
    "Matematik, brusič čoček a tiskařka. Udržte paprsek zrcadla po 2 kola a ubraňte tiskárnu před žháři.",
  "ui.briefing.mission6.index": () => "Mise VI",
  "ui.briefing.mission6.when": () => "Bouře",
  "ui.briefing.mission6.place": () => "Koňská brána · Průlom a štola",
  "ui.briefing.mission6.chip": () => "Kontramina",
  "ui.briefing.mission6.title": () => "Kontramina",
  "ui.briefing.mission6.body": () =>
    "Hejtman, zvonař a vorařka. Dopravte zvonovou petardu do podkopu, odpalte ji a unikněte ze štoly.",
  "ui.briefing.mission7.index": () => "Mise VII",
  "ui.briefing.mission7.when": () => "Podvečer",
  "ui.briefing.mission7.place": () => "Klementinum · Barokní knihovní sál",
  "ui.briefing.mission7.chip": () => "Královské kodexy",
  "ui.briefing.mission7.title": () => "Knihovna věků",
  "ui.briefing.mission7.body": () =>
    "Bohuslav Balbín, knihař a střelkyně. Ukryjte vzácné kodexy do archivního trezoru dřív, než je švédští lupiči odnesou.",
  "ui.splash.m2.player": () => "Spusťte mříž",
  "ui.splash.m2.enemy": () => "Harcovníci na prahu",
  "ui.splash.m2.player.body": () =>
    "Rumpál je v síni nad klenbou. Nápis pod střechou přidá obřadu kolo.",
  "ui.splash.m2.enemy.body": () =>
    "Démoničtí harcovníci stojí na prahu. Okultista jde několik kol za nimi.",
  "ui.floor.m2.2.title": () => "Ochoz pod střechou",
  "ui.floor.m2.2.sub": () => "Nápis a světci východního průčelí",
  "ui.floor.m2.1.title": () => "Síň s rumpálem",
  "ui.floor.m2.1.sub": () => "Odtud se spouští železná mříž",
  "ui.floor.m2.0.title": () => "Průjezd a práh",
  "ui.floor.m2.0.sub": () => "Most na západ, náměstí na východ",
  "ui.mission.rite": (p) => `Obřad ${p.progress ?? 0}/${p.required ?? 3}`,
  "ui.mission.windlass": (p) => `Rumpál ${p.progress ?? 0}/${p.required ?? 1}`,
  "ui.mission.windlassHp": (p) => `Rumpál ${p.hp ?? 0} HP`,
  "ui.epilogue.m2.title": () => "Mříž dosedla",
  "ui.epilogue.m2.body": () =>
    "Železo sedí v ústí průjezdu a stráž věže ještě drží. V Klementinu nabídne Plachý přísahu krve a železa těm, kdo přežili. Sám neskládá noviciát.",
  "ui.epilogue.m2.defeat": () => "Staroměstská věž padla",
  "ui.epilogue.m2.defeat.rite": () => "Obřad byl rychlejší než železo.",
  "ui.epilogue.m2.defeat.plachy": () => "Páter padl. Věž se bez něj neudrží.",
  "ui.epilogue.m2.defeat.wiped": () => "Obrana věže padla do posledního muže.",
  "ui.epilogue.m2.defeat.windlass": () => "Rumpál je zničený a mříž zůstala nahoře.",
  "ui.epilogue.other": () => "Jiná mise",
  "ui.sacrifice.clause": () =>
    "Jeden z vašich věrných společníků musí zůstat u palácové branky a odpálit sudy s prachem",
  "ui.sacrifice.vigilQuote": () =>
    "„Tvá oběť z tebe smyla strach. Od této chvíle jsi mečem Železné vigilie.“",
  "ui.ribbon.kneel": () => "Pokleknout, 1 AP",
  "ui.ribbon.kneel.aria": () => "Pokleknout u nápisu za 1 AP",
  "ui.ribbon.unpin": () => "Vyrazit západku, 1 AP",
  "ui.ribbon.unpin.aria": () => "Vyrazit západku rumpálu za 1 AP",
  "ui.ribbon.severRope": () => "Přeříznout lano, 1 AP",
  "ui.ribbon.severRope.aria": () => "Přeříznout kotevní lano mříže za 1 AP",
  "ui.ribbon.douse": () => "Uhasit oheň, 1 AP",
  "ui.ribbon.douse.aria": () => "Uhasit hořící rumpál za 1 AP",
  "ui.ribbon.disruptKeystone": () => "Narušit obřad, 1 AP",
  "ui.ribbon.disruptKeystone.aria": () => "Narušit obřad na svorníku z prahu brány za 1 AP",
  "ui.mission.windlassBurning": () => "Rumpál hoří! (−3 HP)",
  "ui.mission.ropeTaut": () => "Lano napnuto",
  "ui.oath.both": () => "Přijmout oba",
  "ui.oath.havel": () => "Jen Havla",
  "ui.oath.ondrej": () => "Jen Ondřeje",
  "ui.oath.neither": () => "Nepřijmout nikoho",
  "ui.oath.done": () => "Přísaha je zapsaná.",
  "ui.ribbon.m3.lay": () => "Položit doutnák, 1 AP",
  "ui.ribbon.m3.lay.aria": () => "Položit doutnák za 1 AP",
  "ui.ribbon.m3.lay.two": () => "Položit dva články, 1 AP",
  "ui.ribbon.m3.lay.two.aria": () => "Položit dva články doutnáku za 1 AP",
  "ui.ribbon.m3.lay.reject": () => "Sem se doutnák neklade",
  "ui.ribbon.m3.light": () => "Zapálit stopu, 1 AP",
  "ui.ribbon.m3.light.aria": () => "Zapálit doutnákovou stopu za 1 AP",
  "ui.ribbon.m3.relight": () => "Znovu zapálit, 1 AP",
  "ui.ribbon.m3.relight.aria": () => "Znovu zapálit doutnák za 1 AP",
  "ui.ribbon.m3.tackle": () => "Přeříznout postraňky, 1 AP",
  "ui.ribbon.m3.tackle.aria": () => "Přeříznout postraňky káry za 1 AP",
  "ui.ribbon.m3.disruptFalconet": () => "Zhatit zážeh děla, 1 AP",
  "ui.ribbon.m3.disruptFalconet.aria": () => "Srazit lunt falkonetu a zrušit zaměřený kartáčový kužel za 1 AP",
  "ui.ribbon.m3.rope": () => "Po laně na lodžii, 1 AP",
  "ui.ribbon.m3.rope.aria": () => "Vylézt po laně na lodžii za 1 AP",
  "ui.ribbon.m3.stair": () => "Vystoupat po schodech, 1 AP",
  "ui.ribbon.m3.stair.aria": () => "Vystoupat po schodech na lodžii za 1 AP",
  "ui.ribbon.m3.down": () => "Sestoupit, 1 AP",
  "ui.ribbon.m3.down.aria": () => "Sestoupit z lodžie za 1 AP",
  "ui.mission.m3.carts": (p) => `Káry ${p.count ?? 0}/3`,
  "ui.mission.m3.silent": () => "Ticho",
  "ui.mission.m3.spark": () => "Jiskra",
  "ui.mission.m3.stamped": () => "Zašlápnuto",
  "ui.mission.m3.burning": () => "Sklad hoří",
  "ui.splash.m3.player": () => "Tah výsadku",
  "ui.splash.m3.enemy": () => "Tah švédské hlídky",
  "ui.splash.m3.player.body": () =>
    "Doutnák do skladu dřív, než třetí kára projede branou.",
  "ui.splash.m3.enemy.body": () => "Káry jedou k bráně baterie.",
  "ui.epilogue.m3.title": () => "Doutnák dohořel",
  "ui.epilogue.m3.defeat": () => "Noc se nepodařila",
  "ui.epilogue.m3.mute": () =>
    "Prachový dvůr vzplanul a brána baterie nedostala ani jednu káru. Za úsvitu baterie mlčela. Věž držela.",
  "ui.epilogue.m3.scar": () =>
    "Prachový dvůr vzplanul. Baterie za úsvitu promluvila jednou a věž držela.",
  "ui.epilogue.m3.defeat.delivery": () =>
    "Třetí kára projela branou baterie dřív, než jiskra vešla do dveří skladu.",
  "ui.epilogue.m3.defeat.plachy": () =>
    "Jiří Plachý padl. Bez něj se zpráva o doutnáku nevrátí.",
  "ui.epilogue.m3.defeat.wiped": () => "Celý výsadek padl.",
  "ui.epilogue.m2.defeatMeta": (p) =>
    `Katastrofa v ${p.count}. kole · Anno Salutis 1648, 26. července`,
  "ui.epilogue.m3.defeatMeta": (p) =>
    `Nezdar v ${p.count}. kole · Anno Salutis 1648, noc z 27. na 28. července`,
  "ui.epilogue.m3.victoryMeta": (p) =>
    `Mise splněna v ${p.count}. kole · Anno Salutis 1648, noc z 27. na 28. července`,
  "ui.floor.m3.1.title": () => "Krytá lodžie",
  "ui.floor.m3.1.sub": () => "Ochoz nad dvorem, schody a lano",
  "ui.floor.m3.0.title": () => "Prachový dvůr a sklad",
  "ui.floor.m3.0.sub": () => "Čertovka, doutnáková stopa a brána baterie",

  "ui.splash.m4.player": () => "Obrana Staroměstských mlýnů",
  "ui.splash.m4.enemy": () => "Švédský zápalný prám",
  "ui.splash.m4.player.body": () =>
    "Otevřete obě stavidla a spláchněte brod, nebo sestřelte oba sudy na pramu.",
  "ui.splash.m4.enemy.body": () =>
    "Prám pluje po proudu k mlýnským kolům a říční ženisté táhnou háky přes brod.",
  "ui.floor.m4.2.title": () => "Koruna vodárenské věže",
  "ui.floor.m4.2.sub": () => "Otevřený ochoz s výhledem na prám (+15 % zásah)",
  "ui.floor.m4.1.title": () => "Sýpka a zdvihací strojovna",
  "ui.floor.m4.1.sub": () => "Věžové stavidlo a střílny k Vltavě",
  "ui.floor.m4.0.title": () => "Mlýnice, brod a náhon",
  "ui.floor.m4.0.sub": () => "Západní stavidlo, moučný prach a mlýnská vrata",
  "ui.mission.m4.barge": (p) => `Prám ${p.x ?? 4}/14`,
  "ui.mission.m4.bargeEta": (p) => {
    const n = Number(p.count ?? 0);
    if (n <= 1) return "náraz za 1 kolo!";
    if (n <= 4) return `za ${n} kola`;
    return `za ${n} kol`;
  },
  "ui.mission.m4.kegs": (p) => `Sudy ${p.count ?? 2}/2`,
  "ui.mission.m4.grapples": (p) => `Háky ${p.count ?? 0}/2`,
  "ui.mission.m4.sluices": (p) => `Stavidla ${p.count ?? 0}/2`,
  "ui.mission.m4.flooded": () => "Brod zaplaven",
  "ui.mission.m4.vented": () => "Odvětráno",
  "ui.mission.m4.unvented": () => "Moučný prach!",
  "ui.mission.m4.millFire": (p) => `Mlýn hoří (${p.count ?? 1}/2)!`,
  "ui.ribbon.m4.sluice": () => "Otevřít stavidlo, 1 AP",
  "ui.ribbon.m4.sluice.aria": () => "Otočit kolem stavidla za 1 AP",
  "ui.ribbon.m4.sluice.tip": () =>
    "Šípek otevře stavidlo za 1 krok, ostatní obránci za 2 kroky. Otevření obou stavidel zaplaví brod, zraní Švédy na brodu (−4 HP) a odnese zápalný prám!",
  "ui.ribbon.m4.breakGrapple": () => "Přeseknout hák, 1 AP",
  "ui.ribbon.m4.breakGrapple.aria": () => "Přeseknout kotevní hák u břehu za 1 AP",
  "ui.ribbon.m4.breakGrapple.tip": () =>
    "Přesekne švédský kotevní hák na břehu a zpomalí postup zápalného pramu z +3 polí zpět na +2 pole za kolo.",
  "ui.ribbon.m4.shootKeg": () => "Sestřelit sud na pramu",
  "ui.ribbon.m4.shootKeg.aria": () => "Vystřelit na prachový sud na zápalném pramu",
  "ui.ribbon.m4.shootKeg.tip": (p) =>
    Number(p.count ?? 0) > 0
      ? `Přímý zásah sudu prachu přes vysokou bortnici pramu (vyžaduje P1/P2 nebo vzdálenost ≤ 5,5). Exploze přetrhne 1 hák a zraní ${p.count} blízkých jednotek u brodu (−3 HP, otřesení)!`
      : "Přímý zásah sudu prachu přes vysokou bortnici pramu (vyžaduje P1/P2 nebo vzdálenost ≤ 5,5). Exploze přetrhne 1 hák a zraní vše do 2 polí od pramu (−3 HP).",
  "ui.ribbon.m4.compress": (p) => `Octová rouška (${p.count ?? 0}), 1 AP`,
  "ui.ribbon.m4.compress.aria": () => "Přiložit octovou roušku a obklad za 1 AP",
  "ui.ribbon.m4.compress.tip": () =>
    "Klářin apatykářský obklad: vyléčí sousednímu obránci +4 HP, rozptýlí dým na jeho poli a okamžitě zruší dušení i otřesení.",
  "ui.ribbon.m4.douseFire": () => "Uhasit mlýn, 1 AP",
  "ui.ribbon.m4.douseFire.aria": () => "Uhasit požár moučného prachu v mlýnici za 1 AP",
  "ui.ribbon.m4.douseFire.tip": () =>
    "Uhasí požár vzníceného moučného prachu v mlýnici dřív, než oheň ve 2. kole zničí mlýnská kola a sýpku.",
  "ui.epilogue.m4.title": () => "Staroměstské mlýny zachráněny",
  "ui.epilogue.m4.defeat": () => "Mlýnice lehla popelem",
  "ui.epilogue.m4.victoryFlood": () =>
    "Obě stavidla se zvedla včas. Přívalová vlna z náhonu spláchla švédské ženisty z brodu a strhla hořící prám bezpečně po proudu Vltavy. Mlýnská kola i vodárenská věž zůstaly neporušeny.",
  "ui.epilogue.m4.victoryBarge": () =>
    "Dva přesné výstřely z věže a sýpky roztrhaly prachové sudy přímo uprostřed proudu. Zápalný prám se potopil dřív, než dosáhl mlýnských kol, a Staré Město nepřišlo o mouku ani vodu.",
  "ui.epilogue.m4.defeat.burned": () =>
    "Plameny pohltily dřevěné mlýnice a vodárenské soukolí. Bez mouky a vody z náhonu ztratilo Staré Město životně důležitou tepnu obrany.",
  "ui.epilogue.m4.defeat.sipek": () =>
    "Mistr Prokop Šípek padl na břehu náhonu. Bez staroměstského stárka nedokázala posádka uhlídat stavidla ani mlýnici.",
  "ui.epilogue.m4.defeat.wiped": () =>
    "Všichni obránci Staroměstských mlýnů padli při úsvitu na břehu Vltavy.",
  "ui.epilogue.m4.victoryMeta": (p) =>
    `Mise splněna v ${p.count}. kole · Anno Salutis 1648, 12. srpna`,
  "ui.epilogue.m4.defeatMeta": (p) =>
    `Nezdar v ${p.count}. kole · Anno Salutis 1648, 12. srpna`,

  "ui.splash.m5.player": () => "Noc na sv. Václava · Klementinum",
  "ui.splash.m5.enemy": () => "Švédští žháři a moždíře z Letné",
  "ui.splash.m5.player.body": () =>
    "Rozsviťte parabolické zrcadlo na P2 po 2 nezakrytá kola a chraňte tiskárnu v přízemí.",
  "ui.splash.m5.enemy.body": () =>
    "Žháři míří k tiskárně, dýmař oslepuje paprsek a letenská baterie zaměřuje světlo zrcadla.",
  "ui.floor.m5.2.title": () => "Astronomická observatoř a zvonice",
  "ui.floor.m5.2.sub": () => "Parabolické zrcadlo k Letné a Klementinský zvon",
  "ui.floor.m5.1.title": () => "Knihovní galerie a ochoz",
  "ui.floor.m5.1.sub": () => "Balustráda nad vertikálním světlíkem dvora",
  "ui.floor.m5.0.title": () => "Dvůr, ambit a jezuitská tiskárna",
  "ui.floor.m5.0.sub": () => "Tiskařské lisy, mědirytiny a dveře k závorování",
  "ui.mission.m5.signal": (p) => `Signál ${p.progress ?? 0}/2`,
  "ui.mission.m5.mirrorLit": () => "Zrcadlo svítí",
  "ui.mission.m5.mirrorDark": () => "Zacloněno",
  "ui.mission.m5.beamBlocked": () => "Zatměno dýmem!",
  "ui.mission.m5.mortars": (p) => `Moždíře ${p.count ?? 0}×`,
  "ui.mission.m5.pressHp": (p) => `Tiskárna ${p.hp ?? 12}/12`,
  "ui.mission.m5.platesSaved": () => "Desky v bezpečí",
  "ui.mission.m5.bellLure": () => "Zvon láká žháře",
  "ui.ribbon.m5.mirrorLight": () => "Zrcadlo, 1 AP",
  "ui.ribbon.m5.mirrorShutter": () => "Zaclonit, 1 AP",
  "ui.ribbon.m5.mirror.aria": () => "Ovládat parabolické zrcadlo na hvězdárně za 1 AP",
  "ui.ribbon.m5.mirror.tip": () =>
    "Tadeáš rozsvítí zrcadlo za 1 krok (spojenci za 2). Rozsvícené zrcadlo osvětlí dvůr v šerosvitu a posune signál k Letné, ale přivolá 2 telegrafované moždíře. Zacloněním ostřelování zastavíte.",
  "ui.ribbon.m5.bell": () => "Zvon, 1 AP",
  "ui.ribbon.m5.bell.aria": () => "Rozeznít Klementinský zvon za 1 AP",
  "ui.ribbon.m5.bell.tip": () =>
    "Rozezní bronzový zvon Klementina: zruší Otřesení všem obráncům a na 1 švédský tah odláká žháře od tiskárny zpět na otevřený dvůr.",
  "ui.ribbon.m5.sandbag": (p) => `Vak (${p.count ?? 0}), 1 AP`,
  "ui.ribbon.m5.sandbag.aria": () => "Vrhnout hasící vak s pískem a vápnem za 1 AP",
  "ui.ribbon.m5.sandbag.tip": () =>
    "Eliášův vak s pískem a vápnem (dosah 6 polí): okamžitě vyčistí dým v oblasti 3×3, uvolní zablokovaný optický paprsek a zklidní otřesené či dusící se obránce.",
  "ui.ribbon.m5.barricade": () => "Závora, 1 AP",
  "ui.ribbon.m5.barricade.aria": () => "Zazávorovat přilehlé dveře tiskárny za 1 AP",
  "ui.ribbon.m5.barricade.tip": () =>
    "Barbora zavře a zaklíní dveře tiskárny dubovou závorou — švédský žhář spotřebuje celý tah jejím prorážením.",
  "ui.ribbon.m5.savePlates": () => "Mědirytiny, 1 AP",
  "ui.ribbon.m5.savePlates.aria": () => "Vynést mědirytinové mapy z lisu za 1 AP",
  "ui.ribbon.m5.savePlates.tip": () =>
    "Barbora vynese cenné mědirytinové mapy opevnění z lisu B — pohltí jeden celý žhářský úder na tiskárnu.",
  "ui.epilogue.m5.title": () => "Letenská baterie umlčena",
  "ui.epilogue.m5.defeat": () => "Klementinum ve tmě a plamenech",
  "ui.epilogue.m5.victoryLetna": () =>
    "Zlatý paprsek Tadeášova zrcadla vydržel dvě rozhodující kola. Staroměstské dělo od Františka zaměřilo přesný azimut a jedinou salvou zničilo švédské moždíře na Letné, zatímco jezuitská tiskárna přečkala noc.",
  "ui.epilogue.m5.victoryHeld": () =>
    "Švédský žhářský a dýmový oddíl byl na dvoře Klementina zcela rozprášen. Hvězdárna, knihovna i tiskárna s mědirytinovými mapami zůstaly nedotčeny.",
  "ui.epilogue.m5.defeat.press": () =>
    "Švédští žháři spálili tiskařské lisy v přízemí. S dřevěnými rámy a mědirytinami lehla popelem celá staroměstská mapová dílna.",
  "ui.epilogue.m5.defeat.tadeas": () =>
    "Magistr Tadeáš Krumlovský padl na ochozu observatoře. Bez jeho optických výpočtů nemohlo staroměstské dělostřelectvo umlčet Letnou.",
  "ui.epilogue.m5.defeat.wiped": () =>
    "Obránci Klementina padli během svatováclavské noci pod palbou švédského přepadu.",
  "ui.epilogue.m5.victoryMeta": (p) =>
    `Mise splněna v ${p.count}. kole · Anno Salutis 1648, 28. září`,
  "ui.epilogue.m5.defeatMeta": (p) =>
    `Nezdar v ${p.count}. kole · Anno Salutis 1648, 28. září`,

  "ui.splash.m6.player": () => "Kontramina u Koňské brány",
  "ui.splash.m6.enemy": () => "Generální útok Švédů",
  "ui.splash.m6.player.body": () =>
    "Dopravte bronzovou zvonovou petardu do podkopné komory (P0), odjistěte ji a unikněte z tunelu.",
  "ui.splash.m6.enemy.body": () =>
    "Minéři prohlubují podkop pod valem a kyrysníci se tlačí k hlavnímu schodišti.",
  "ui.floor.m6.2.title": () => "Bastionová hláska Koňské brány",
  "ui.floor.m6.2.sub": () => "Kamenná hláska a horní kotva vorařské smyčky (+15 % zásah)",
  "ui.floor.m6.1.title": () => "Vnitřní val a zbrojnice",
  "ui.floor.m6.1.sub": () => "Zvonová petarda, východní průlom a hlava schodiště",
  "ui.floor.m6.0.title": () => "Podkopná štola a hradební příkop",
  "ui.floor.m6.0.sub": () => "Výbuchová komora, tenká přepážka a krytá výdřeva",
  "ui.mission.m6.mine": (p) => `Podkop ${p.progress ?? 0}/${p.required ?? 4}`,
  "ui.mission.m6.petardGround": () => "Petarda volná",
  "ui.mission.m6.petardCarried": (p) => `Nese: ${p.names ?? ""}`,
  "ui.mission.m6.petardPlanted": (p) => `Roznětka ${p.progress ?? 0}/2`,
  "ui.mission.m6.petardArmed": () => "EVAKUACE! 1 kolo",
  "ui.mission.m6.detonated": () => "Štola zavalena",
  "ui.mission.m6.vented": () => "Přepážka průchozí",
  "ui.mission.m6.sealed": () => "Štola zakouřená",
  "ui.ribbon.m6.pickup": () => "Vzít petardu, 1 AP",
  "ui.ribbon.m6.pickup.aria": () => "Zvednout bronzovou zvonovou petardu za 1 AP",
  "ui.ribbon.m6.pickup.tip": () =>
    "Zvedne těžkou bronzovou zvonovou petardu. Hejtman Kryštof ji nese bez postihu; ostatní obránci mají −2 pohyb.",
  "ui.ribbon.m6.pass": () => "Předat petardu, 1 AP",
  "ui.ribbon.m6.pass.aria": () => "Předat zvonovou petardu sousednímu spojenci za 1 AP",
  "ui.ribbon.m6.pass.tip": () =>
    "Předá těžkou zvonovou petardu sousednímu živému spojenci na stejném patře.",
  "ui.ribbon.m6.plant": () => "Položit petardu, 1 AP",
  "ui.ribbon.m6.plant.aria": () => "Položit zvonovou petardu do výbuchové komory za 1 AP",
  "ui.ribbon.m6.plant.tip": () =>
    "Usadí bronzovou zvonovou petardu do východní výbuchové komory podkopu (P0).",
  "ui.ribbon.m6.arm": () => "Odjistit petardu, 1 AP",
  "ui.ribbon.m6.arm.aria": () => "Odjistit položenou zvonovou petardu za 1 AP",
  "ui.ribbon.m6.arm.tip": () =>
    "Ludvík Zvonař odjistí roznětku za 1 AP (ostatní za 2 kroky). Spustí 1kolový odpočet — opusťte východní část štoly (x ≥ 11)!",
  "ui.ribbon.m6.brace": () => "Podepřít klenbu, 1 AP",
  "ui.ribbon.m6.brace.aria": () => "Podepřít výdřevu podkopné štoly za 1 AP",
  "ui.ribbon.m6.brace.tip": () =>
    "Ludvík Zvonař zpevní klenbu štoly v P0 a sníží postup švédského podkopu o −1 (1× za tah).",
  "ui.ribbon.m6.rally": () => "Sevřít řady!, 1 AP",
  "ui.ribbon.m6.rally.aria": () => "Velitelský rozkaz Sevřít řady! za 1 AP",
  "ui.ribbon.m6.rally.tip": () =>
    "Hejtman Kryštof zruší Otřesení všem obráncům do 4 polí a přidá jim +10 % k zásahu na tento tah (obnova 2 kola).",
  "ui.ribbon.m6.ropeDown": () => "Slanit níž, 1 AP",
  "ui.ribbon.m6.ropeUp": () => "Vytáhnout výš, 1 AP",
  "ui.ribbon.m6.rope.aria": () => "Použít vorařskou smyčku v šachtě za 1 AP",
  "ui.ribbon.m6.rope.tip": () =>
    "Dorotina vorařská smyčka na šachtě [9, *, 14]: okamžitý přesun mezi hláskou (P2), valem (P1) a štolou (P0), i když je schodiště zablokované.",
  "ui.ribbon.m6.breach": () => "Prolomit přepážku, 1 AP",
  "ui.ribbon.m6.breach.aria": () => "Prolomit tenkou přepážku podkopné štoly za 1 AP",
  "ui.ribbon.m6.breach.tip": () =>
    "Vyrazí chatrnou dřevěnou přepážku do příkopu: okamžitě vyvětrá všechen dým ve štole a otevře severní obchvat za švédské minéry!",
  "ui.epilogue.m6.title": () => "Koňská brána odolala",
  "ui.epilogue.m6.defeat": () => "Průlom u Koňské brány padl",
  "ui.epilogue.m6.victorySealed": () =>
    "Ohlušující výbuch bronzové zvonové petardy zavalil celou švédskou štolu i s minéry, zatímco obránci bezpečně unikli ze šachty. O týden později dorazila do Prahy zpráva o Vestfálském míru — Nové i Staré Město zůstalo nedobyto!",
  "ui.epilogue.m6.victoryHeld": () =>
    "Švédský útočný oddíl generála Wittenberga byl u Koňské brány rozprášen dřív, než podkop narušil hradbu. Zvony Starého a Nového Města oznámily odražení posledního generálního útoku obléhání!",
  "ui.epilogue.m6.defeat.collapsed": () =>
    "Švédský podkop roztrhl vnitřní val u Koňské brány dřív, než kontramina vybuchla. Průlomem vtrhla přesila královských pěšáků do ulic Nového Města.",
  "ui.epilogue.m6.defeat.krystof": () =>
    "Hejtman Kryštof z Bukova padl v průlomu u Koňské brány. Bez velitele se novoměstská posádka nedokázala semknout k odražení útoku.",
  "ui.epilogue.m6.defeat.wiped": () =>
    "Všichni obránci Koňské brány padli během bouřkové noci generálního útoku 25. října 1648.",
  "ui.epilogue.m6.victoryMeta": (p) =>
    `Mise splněna v ${p.count}. kole · Anno Salutis 1648, 25. října`,
  "ui.epilogue.m6.defeatMeta": (p) =>
    `Nezdar v ${p.count}. kole · Anno Salutis 1648, 25. října`,

  "ui.splash.m7.player": () => "Knihovna věků · Klementinum",
  "ui.splash.m7.enemy": () => "Knižní komando královny Kristýny",
  "ui.splash.m7.player.body": () =>
    "Přeneste vzácné kodexy za železnou mříž jižního trezoru (P0) a braňte sál z ochozů i klenbové lávky.",
  "ui.splash.m7.enemy.body": () =>
    "Lupiči se ženou k pultům s kodexy a snaží se rukopisy vynést severním portálem do tmy.",
  "ui.floor.m7.2.title": () => "Klenbová lávka u velkého lustru",
  "ui.floor.m7.2.sub": () => "Kladka mosazného lustru a výhled nad celou lodí (+15 % zásah)",
  "ui.floor.m7.1.title": () => "Horní učenecká galerie (P1)",
  "ui.floor.m7.1.sub": () => "Ořechová balustráda kolem světlíku a vysoká klerestoriová okna",
  "ui.floor.m7.0.title": () => "Velký barokní knihovní sál (P0)",
  "ui.floor.m7.0.sub": () => "Tři pulty kodexů, Blaeuovy glóby, armilární sféra a archivní trezor",
  "ui.mission.m7.codices": (p) => `Trezor ${p.progress ?? 0}/${p.required ?? 2}`,
  "ui.mission.m7.codexAlert": (p) => `Lupič nese kodex (${p.count ?? 1}×)!`,
  "ui.mission.m7.looterAlert": () => "Lupič nese kodex!",
  "ui.mission.m7.codexCarry": (p) => `Nese: ${p.names ?? ""}`,
  "ui.mission.m7.carried": (p) => `Nese: ${p.names ?? ""}`,
  "ui.mission.m7.stolen": (p) => `Ulupeno ${p.count ?? 0}/2`,
  "ui.mission.m7.chandelierReady": () => "Lustr zavěšen",
  "ui.mission.m7.chandelierFallen": () => "Lustr zřícen",
  "ui.mission.m7.chandelierDropped": () => "Lustr zřícen",
  "ui.mission.m7.windowsVented": () => "Klerestorium otevřeno",
  "ui.mission.m7.windowsClosed": () => "Klerestorium zavřeno",
  "ui.ribbon.m7.pickup": () => "Vzít kodex, 1 AP",
  "ui.ribbon.m7.pickup.aria": () => "Zvednout vzácný kodex z pultu či podlahy za 1 AP",
  "ui.ribbon.m7.pickup.tip": () =>
    "Zvedne královský kodex (Kodex vyšehradský, Braheův atlas nebo Českou kroniku). Balbín jej nese bez postihu; ostatní obránci mají −1 pohyb.",
  "ui.ribbon.m7.pass": () => "Předat kodex, 1 AP",
  "ui.ribbon.m7.pass.aria": () => "Předat nesený kodex sousednímu obránci za 1 AP",
  "ui.ribbon.m7.pass.tip": () =>
    "Předá vzácný rukopis sousednímu živému spojenci na stejném patře pro rychlý štafetový přesun do trezoru.",
  "ui.ribbon.m7.secure": () => "Uzamknout v trezoru, 1 AP",
  "ui.ribbon.m7.secure.aria": () => "Uložit nesený kodex do jižního archivního trezoru za 1 AP",
  "ui.ribbon.m7.secure.tip": () =>
    "Uzamkne rukopis bezpečně za železnou mříží archivního trezoru [11–12, P0, 23]. Uložení 2 ze 3 kodexů rozhodne bitvu!",
  "ui.ribbon.m7.chandelier": () => "Uvolnit lustr!, 1 AP",
  "ui.ribbon.m7.chandelier.aria": () => "Uvolnit kladku velkého barokního lustru z lávky P2 za 1 AP",
  "ui.ribbon.m7.chandelier.tip": () =>
    "Jednorázový úder z klenbové lávky [11, P2, 13]: obří mosazný lustr se zřítí doprostřed sálu (3×3 kolem [11, P0, 13], 10 HP, −2 zbroj, otřesení a vyražení nesených kodexů)!",
  "ui.ribbon.m7.window": () => "Otevřít okno, 1 AP",
  "ui.ribbon.m7.window.aria": () => "Otevřít vysoké klerestoriové okno na P1 za 1 AP",
  "ui.ribbon.m7.window.tip": () =>
    "Rozrazí vysoké barokní okno galerie (P1): podvečerní průvan okamžitě vyčistí všechen střelný dým v hlavní lodi a zruší dušení!",
  "ui.ribbon.m7.bolt": () => "Zazávorovat dveře, 1 AP",
  "ui.ribbon.m7.bolt.aria": () => "Zavřít a zazávorovat přilehlý portál knihovny za 1 AP",
  "ui.ribbon.m7.bolt.tip": () =>
    "Mistr Kašpar zaklíní portál či dveře železnou závorou — švédský voják ztratí celý tah jejím vyražením.",
  "ui.ribbon.m7.inspire": () => "Pro jazyk a paměť!, 1 AP",
  "ui.ribbon.m7.inspire.aria": () => "Balbínovo povzbuzení Pro jazyk a paměť! za 1 AP",
  "ui.ribbon.m7.inspire.tip": () =>
    "Bohuslav Balbín zruší Otřesení všem obráncům do 6 polí (včetně pater galerie) a přidá jim +10 % k zásahu na tento tah (obnova 2 kola).",
  "ui.epilogue.m7.title": () => "Knihovna věků zachráněna",
  "ui.epilogue.m7.defeat": () => "Poklad Klementina ulupen",
  "ui.epilogue.m7.victorySealed": () =>
    "Železná mříž archivního trezoru zapadla za nejvzácnějšími rukopisy českého království. Zatímco venku zazněly zvony ohlašující Vestfálský mír, Bohuslav Balbín pohlédl pod zlatem tepanou klenbu: paměť země přežila bouři roku 1648.",
  "ui.epilogue.m7.victoryRouted": () =>
    "Komisař Johan Holm i jeho knižní komando byli pod freskovou klenbou Klementina rozprášeni. Kodex vyšehradský, Braheův hvězdný atlas i zemská kronika zůstaly v Praze — a druhý den nad městem zavlál mír.",
  "ui.epilogue.m7.defeat.stolen": () =>
    "Dva královské rukopisy zmizely severním portálem v švédských vozech. Ztráta staleté paměti zanechala v barokních regálech Klementina bolestně prázdná místa.",
  "ui.epilogue.m7.defeat.balbin": () =>
    "Bohuslav Balbín padl mezi regály a glóby Klementina. Bez budoucího kronikáře české země nedokázali obránci udržet archivní trezor.",
  "ui.epilogue.m7.defeat.wiped": () =>
    "Všichni obránci Barokního knihovního sálu Klementina padli v předvečer Všech svatých roku 1648.",
  "ui.epilogue.m7.victoryMeta": (p) =>
    `Mise splněna v ${p.count}. kole · Anno Salutis 1648, 31. října`,
  "ui.epilogue.m7.defeatMeta": (p) =>
    `Nezdar v ${p.count}. kole · Anno Salutis 1648, 31. října`,

  "tutorial.step_1_matej_move.speaker": () => "Jan Matěj",
  "tutorial.step_1_matej_move.role": () => "Osobní komorník velkopřevora",
  "tutorial.step_1_matej_move.title": () => "KROK 1/8 · ZÁKLADNÍ POHYB A KRYT",
  "tutorial.step_1_matej_move.order": () =>
    "Pohněte Janem Matějem za mramorovou balustrádu [Pravé tlačítko myši na označené pole]",
  "tutorial.step_1_matej_move.tip": () =>
    "Modrá zóna (1 AP) vám zachová akci pro střelbu či kryt. Balustráda (−20 % šance na zásah) zachraňuje životy!",
  "tutorial.step_1_matej_move.beacon": () => "Kryt za balustrádou [PKM Pohyb]",
  "tutorial.step_2_colloredo_escort.speaker": () => "Jan Matěj",
  "tutorial.step_2_colloredo_escort.role": () => "Osobní komorník velkopřevora",
  "tutorial.step_2_colloredo_escort.title": () => "KROK 2/8 · TĚŽKÉ KULHÁNÍ & PRAVIDLO ZAJETÍ",
  "tutorial.step_2_colloredo_escort.order": () =>
    "Přesuňte maršála Colloreda do chráněné pozice za Janem Matějem [Pravé tlačítko myši]",
  "tutorial.step_2_colloredo_escort.tip": () =>
    "Maršál ujde kvůli 7 ranám z Lützenu jen 3 pole/AP. Švédové po něm nestřílí (chtějí výkupné 100 000 tolarů), ale zajmou jej při kontaktu na 1 AP!",
  "tutorial.step_2_colloredo_escort.beacon": () => "Chráněná pozice maršála [PKM Pohyb]",
  "tutorial.step_3_vaclav_aim.speaker": () => "Václav z Michalovic",
  "tutorial.step_3_vaclav_aim.role": () => "Klementinský student & písař",
  "tutorial.step_3_vaclav_aim.title": () => "KROK 3/8 · KŘÍDLENÍ A MÍŘENÍ",
  "tutorial.step_3_vaclav_aim.order": () =>
    "Přepněte na střelbu [Klávesa 2 nebo klik na terč] a zaměřte švédského zvěda na terase",
  "tutorial.step_3_vaclav_aim.tip": () =>
    "Václav z arkády Piano Nobile obchází nepřátelský kryt — žlutý štít značí Křídlení a +40 % k šanci na kritický zásah!",
  "tutorial.step_3_vaclav_aim.beacon": () => "Nekrytý švédský střelec (Křídlení +40 % krit)",
  "tutorial.step_4_vaclav_shoot.speaker": () => "Václav z Michalovic",
  "tutorial.step_4_vaclav_shoot.role": () => "Klementinský student & písař",
  "tutorial.step_4_vaclav_shoot.title": () => "KROK 4/8 · MÍŘENÍ, ROZPAD ŠANCE A VÝSTŘEL",
  "tutorial.step_4_vaclav_shoot.order": () =>
    "Vystřelte na zaměřeného nepřítele [Klávesa Mezerník / Enter]",
  "tutorial.step_4_vaclav_shoot.tip": () =>
    "Křídla rozpadu šance v liště ukazují transparentní výpočet: základní přesnost ± vzdálenost − kryt. Výstřel spustí filmovou kameru přes rameno.",
  "tutorial.step_4_vaclav_shoot.beacon": () => "Cíl střelby [Potvrdit výstřel Mezerníkem]",
  "tutorial.step_5_enemy_turn_react.speaker": () => "Arnošt Odowalsky",
  "tutorial.step_5_enemy_turn_react.role": () => "Velitel švédských mušketýrů",
  "tutorial.step_5_enemy_turn_react.title": () => "KROK 5/8 · ŠVÉDSKÁ ODVETA & ZÁCHRANA KRYTEM",
  "tutorial.step_5_enemy_turn_react.order": () =>
    "Sledujte odvetnou palbu Švédů z krytu za balustrádou",
  "tutorial.step_5_enemy_turn_react.tip": () =>
    "Švédský výstřel zasáhl balustrádu a odrazil se! Kamenný kryt zachránil Václavovi život. Na otevřeném poli by byl mrtvý.",
  "tutorial.step_6_vaclav_reload.speaker": () => "Bratr Bartoloměj",
  "tutorial.step_6_vaclav_reload.role": () => "Maltézský zbrojmistr",
  "tutorial.step_6_vaclav_reload.title": () => "KROK 6/8 · FÁZOVÉ NABÍJENÍ PO 1 AP",
  "tutorial.step_6_vaclav_reload.order": () =>
    "Zbraň je prázdná! Investujte 1 AP do nasypání prachu a nabití [Klávesa R]",
  "tutorial.step_6_vaclav_reload.tip": () =>
    "Palné zbraně 17. století se nabíjejí po krocích (M1624 na 2 AP, těžká mušketa na 4 AP). Můžete nabít 1 AP a za zbývající 1 AP ustoupit do bezpečí!",
  "tutorial.step_7_keg_explosion.speaker": () => "Bratr Bartoloměj",
  "tutorial.step_7_keg_explosion.role": () => "Maltézský zbrojmistr",
  "tutorial.step_7_keg_explosion.title": () => "KROK 7/8 · PRACHOVÝ SUD & ZNIČENÍ KRYTU",
  "tutorial.step_7_keg_explosion.order": () =>
    "Zvolte petardu [4] nebo střelu a zaměřte prachový sud vedle barikády",
  "tutorial.step_7_keg_explosion.tip": () =>
    "Nepřátelé za těžkým krytem mají vysokou obranu. Výbuch sudu na ploše 3×3 zničí zídky, zapálí terén a vytvoří hustý černoprachý dým!",
  "tutorial.step_7_keg_explosion.beacon": () => "Prachový sud (Odpálit výbuchem 3×3!)",
  "tutorial.step_8_melee_finish.speaker": () => "Jan Matěj",
  "tutorial.step_8_melee_finish.role": () => "Osobní komorník velkopřevora",
  "tutorial.step_8_melee_finish.title": () => "KROK 8/8 · ZTEČ ZBLÍZKA",
  "tutorial.step_8_melee_finish.order": () =>
    "Klikněte pravým tlačítkem (PKM) přímo na zraněného nepřítele pro zteč chladnou zbraní",
  "tutorial.step_8_melee_finish.tip": () =>
    "Zteč kordem či tesákem nevyžaduje žádný drahocenný střelný prach a útok je zdarma součástí pohybu k nepříteli!",
  "tutorial.step_8_melee_finish.beacon": (p, ctx) =>
    `Zteč chladnou zbraní na ${acc(ctx, p.unitId)} [PKM]`,
  "tutorial.step_9_free_combat.speaker": () => "Bratr Bartoloměj",
  "tutorial.step_9_free_combat.role": () => "Maltézský zbrojmistr",
  "tutorial.step_9_free_combat.title": () => "VOLNÁ TAKTIKA · ÚNIK K ČERTOVCE",
  "tutorial.step_9_free_combat.order": () =>
    "ÚKOL MISE: Doveďte maršála Colloreda k rybářské pramici na Čertovce! [Přepínání pater V]",
  "tutorial.step_9_free_combat.tip": () =>
    "Základní výcvik je u konce, Vaše Excelence! Využijte schodiště a patra [V / PageDown], kryjte ústup maršála a probijte se k lodi.",
  "tutorial.step_9_free_combat.beacon": () => "Rybářská pramice (Cíl mise)",
  "tutorial.reject.step_1_matej_move.unit": () =>
    "Jan Matěj: „Vaše Excelence, teď musím zajistit cestu já! Pohněte se mnou za balustrádu.“",
  "tutorial.reject.step_1_matej_move.tile": () =>
    "Jan Matěj: „Tam ne, Vaše Excelence! Na volném prostranství bych byl snadným terčem. Kryjme se za balustrádou!“",
  "tutorial.reject.step_1_matej_move.action": () =>
    "Jan Matěj: „Nejprve se musíme přesunout do krytu!“",
  "tutorial.reject.step_2_colloredo_escort.unit": () =>
    "Jan Matěj: „Pomohu vám, milostivý pane! Nyní musíme vyvést maršála.“",
  "tutorial.reject.step_2_colloredo_escort.tile": () =>
    "Jan Matěj: „Držte se těsně v mém závěsu za zdí, pane! Švédové nesmí maršála obklíčit.“",
  "tutorial.reject.step_2_colloredo_escort.action": () =>
    "Jan Matěj: „Musíme maršála dostat do bezpečí!“",
  "tutorial.reject.step_3_vaclav_aim.unit": () =>
    "Václav z Michalovic: „Mám výbornou pozici na arkádě, nechte mě zamířit!“",
  "tutorial.reject.step_3_vaclav_aim.action": () =>
    "Václav z Michalovic: „Stiskněte [2] pro míření a [Mezerník] pro výstřel!“",
  "tutorial.reject.step_6_vaclav_reload.action": () =>
    "Bratr Bartoloměj: „Prázdná hlaveň nestřílí! Stiskněte [R] a nabijte prach.“",
  "tutorial.reject.step_7_keg_explosion.action": () =>
    "Bratr Bartoloměj: „Ten Švéd je v plném krytu! Odpalte petardou [4] prachový sud!“",
  "tutorial.reject.default": () => "Rádce: „Soustřeďte se na rozkaz velení.“",
  "tutorial.keg": () => "Prachový sud (Odpálit!)",
  "tutorial.dock": () => "Rybářská pramice (Cíl)",

  "ui.document.title": () => "Praha 1648",
  "ui.document.description": () =>
    "Praha 1648: Víra v časech olova. Tahová taktická hra z obléhání Prahy roku 1648.",
  "ui.locale.switch": (p) => `Jazyk: ${p.names ?? ""}`,
  "ui.weather.rain": () => "Noční liják: -10 % k zásahu, doutnáky v dešti selhávají",
  "ui.weather.fog": () => "Ranní vltavská mlha: -10 % k zásahu",
  "ui.weather.clear": () => "Jasná noc: optimální podmínky pro střelbu",
  "ui.epilogue.boatTitle": () => "Útěk na Vltavě dokonán & Zrod Železné vigilie",
  "ui.epilogue.wipeTitle": () => "Přepadový oddíl zničen!",
  "ui.epilogue.defeatTitle": () => "Vrchní velitel padl do zajetí",
  "ui.epilogue.victoryMeta": (p) =>
    `Mise splněna v ${p.count}. kole · Anno Salutis 1648, 26. července`,
  "ui.epilogue.defeatMeta": (p) => {
    const detail =
      p.capture === "zero_hp"
        ? "Maršál Colloredo podlehl zraněním"
        : p.capture === "all_companions_fallen"
          ? "Celá eskorta padla v boji"
          : "Maršál Colloredo zadržen po 2 kola";
    return `Katastrofa v ${p.count}. kole · ${detail}`;
  },
  "ui.epilogue.boat.1.title": () => "1. Smrt v loďce a záchrana maršála:",
  "ui.epilogue.boat.1.body": () =>
    "Když pramice odrazila do temného proudu Vltavy, švédští mušketýři spustili ze břehu prudkou palbu. Dva věrní společníci v loďce vlastním tělem zakryli maršála Colloreda v noční košili. Na staroměstském břehu u křižovnického kláštera předali zraněného velitele strážím a v kalužích krve a nočního deště vydechli naposledy. Stráž na Staroměstské mostecké věži spustila železnou mříž doslova před nosem švédských dragounů!",
  "ui.epilogue.boat.2.title": () => "2. Zázrak u palácové branky (Paradoxní oběť):",
  "ui.epilogue.boat.2.body": (p, ctx) =>
    `Mezitím u palácové branky ${nom(ctx, p.heroId) || "obětovaný hrdina"} odpálil sudy s prachem. Ohlušující detonace smetla švédský předvoj a tlaková vlna jej odmrštila do rozvodněné Čertovky. Zraněný, popálený, ale živý se v temnotě proplížil podél Kampy a přeplaval řeku na Staré Město!`,
  "ui.epilogue.boat.3.title": () => "3. Přijetí do ŽELEZNÉ VIGILIE Klementinských jezuitů:",
  "ui.epilogue.boat.3.body": () =>
    "Polomrtvého hrdinu na schodech Klementina zvedl sám Pater Jiří Plachý. Když spatřil jeho odvahu, vtiskl mu do rukou posvěcenou zbraň a zahalil jej černým pláštěm: „Tvá oběť z tebe smyla strach. Od této chvíle jsi mečem Železné vigilie.“",
  "ui.epilogue.perk.member": (p, ctx) =>
    `Nový člen Železné vigilie: ${nom(ctx, p.heroId)}`,
  "ui.epilogue.perk.name": (p) => `Trvalý perk: ${p.names ?? ""}`,
  "ui.sacrifice.title": () => "Dilema oběti: Kdo zadrží Švédy u palácové branky?",
  "ui.sacrifice.when": () => "Anno Salutis 1648, 26. července, 02:45 · Rameno Čertovky u Velkopřevorství",
  "ui.sacrifice.body": () =>
    "Švédští dragouni generála Königsmarcka vpadli do zahrady a střílejí ze všech stran! Rozvodněná Vltava a malá rybářská pramice neunesou všechny. Jeden z vašich věrných společníků musí zůstat u palácové branky a odpálit sudy s prachem, aby maršál Colloredo mohl bezpečně odrazit do proudu řeky. Koho pověříte tímto osudovým úkolem?",
  "ui.sacrifice.matej.role": () => "Osobní komorník",
  "ui.sacrifice.matej.line": () => "„Můj život už patří minulosti, milostivý pane. Odražte s maršálem!“",
  "ui.sacrifice.matej.perk": () => "+20 % odolnost proti šoku, +1 AP při záchraně raněného",
  "ui.sacrifice.bart.role": () => "Maltézský zbrojmistr",
  "ui.sacrifice.bart.line": () => "„Zasypu branku olovem a odpálím zbrojnici i se Švédy!“",
  "ui.sacrifice.bart.perk": () => "+2 dosah petard, výbuchy prachu o +1 silnější",
  "ui.sacrifice.vaclav.role": () => "Klementinský klerik & písař",
  "ui.sacrifice.vaclav.line": () => "„Bůh mě ochraňuj, zdržím je s křížem a karabinou!“",
  "ui.sacrifice.vaclav.perk": () => "+10 % k zásahu z výšky, spolehlivost v dešti",
  "ui.sacrifice.perkLabel": (p) => `Perk: ${p.names ?? ""}`,
  "ui.floor.2.title": () => "Maltézská věž",
  "ui.floor.2.sub": () => "Střešní ochoz (+15 % zásah, +5.5 dohled)",
  "ui.floor.1.title": () => "Piano Nobile & Belveder",
  "ui.floor.1.sub": () => "1. patro paláce a terasa (+2.2 dohled)",
  "ui.floor.0.title": () => "Přízemí & Zahrada",
  "ui.floor.0.sub": () => "Nádvoří, Sala Terrena, Čertovka",
  "ui.tools.aria": () => "Taktické nástroje a kamera",
  "ui.camera.left": () => "Otočit kameru o 90° vlevo [Q]",
  "ui.camera.right": () => "Otočit kameru o 90° vpravo [E]",
  "ui.floors.aria": () => "Výběr podlaží",
  "ui.floors.switch": (p) => `Přepnout patro P${p.floor ?? 0} [V / PgUp / PgDn]`,
  "ui.floors.stack": () => "Zobrazit architektonický průřez pater a pozice jednotek",
  "ui.floors.word": () => "Patra",
  "ui.fog.title": () => "Barokní šerosvit / Mlha války [G]",
  "ui.chronicle.aria": () => "Kronika boje",
  "ui.chronicle.drag": () => "Tažením lze kroniku posunout · Kliknutím rozbalíte historii boje",
  "ui.chronicle.reset": () => "Vrátit kroniku na výchozí místo",
  "ui.chronicle.expand": () => "Rozbalit historii boje",
  "ui.chronicle.collapse": () => "Sbalit historii boje",
  "ui.chronicle.empty": (p) => `Diarium (${p.count ?? 0})`,
  "ui.door.double": (p, ctx) =>
    `${ctx.door(p.doorId)}: Kliknutím ${p.open ? "zavřete" : "otevřete"} dvoukřídlý portál (Volná akce 0 AP)`,
  "ui.door.single": (p, ctx) =>
    `${ctx.door(p.doorId)}: Kliknutím ${p.open ? "zavřete" : "otevřete"} dveře (Volná akce 0 AP)`,
  "ui.melee.now": (p, ctx) =>
    `Pravým kliknutím okamžitý útok zblízka (${ctx.melee(p.meleeId)}, 1 AP)`,
  "ui.melee.charge": (p, ctx) =>
    `Zteč zblízka: Pravým kliknutím okamžitý přesun (${p.count ?? 0} AP) spojený se seknutím (${ctx.melee(p.meleeId)}, +0 AP navíc)!`,
  "ui.smoke.title": () => "Kouř z černého prachu (−10 % střelec / −15 % cíl / −20 % z výšky)",
} satisfies Record<string, MessageFn>;

export type UiMessageId = keyof typeof csUiMessages;
