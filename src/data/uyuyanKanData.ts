import type {
  CharacterProfile,
  MasterArtDirection,
  NarrativeScenario,
  StyleReferenceFrame,
} from '../types/continuity';

export const STYLE_REFERENCE_FRAMES: StyleReferenceFrame[] = [
  {
    id: 'ref-obsidian-awakening',
    title: 'Obsidian Awakening',
    subtitle: 'Act I Master Lighting Anchor · Crimson Monolith & Cobalt Blood',
    chapterRef: 'Chapters 1–3',
    imageUrl: '/src/assets/images/master_style_obsidian_1796503705227.jpg',
    lightingProfile: 'Overcast twilight ambience cut by magma-orange underlight and crimson cuneiform key light',
    cameraSpec: '35mm anamorphic wide, deep focus, low-angle heroic scale, fine 35mm film grain',
    colorKeys: ['#0A0C10', '#1E3A8A', '#B91C1C', '#F97316'],
    lockedByDefault: true,
  },
  {
    id: 'ref-kur-gods',
    title: 'Kur Underworld Pantheon',
    subtitle: 'Subterranean Biomechanical & Solar-Gold Armor Material Benchmark',
    chapterRef: 'Chapters 8–44',
    imageUrl: '/src/assets/images/master_style_kur_gods_1796503709668.jpg',
    lightingProfile: 'Chiaroscuro volcanic cavern haze, molten amber rim light balanced against mirror-gold specular highlights',
    cameraSpec: '40mm anamorphic medium-wide, symmetric two-shot, volumetric sulfur mist',
    colorKeys: ['#0F0D0C', '#D97706', '#FACC15', '#38BDF8'],
    lockedByDefault: true,
  },
  {
    id: 'ref-gobeklitepe-ascension',
    title: 'Göbeklitepe Ascension',
    subtitle: 'Act II Energy Armor & Dimensional Rift VFX Benchmark',
    chapterRef: 'Chapters 73–81',
    imageUrl: '/src/assets/images/master_style_ascension_1796503710893.jpg',
    lightingProfile: 'Crimson storm-cloud canopy piercing ancient warm limestone, pure white and sky-blue emissive armor glow',
    cameraSpec: '35mm anamorphic dynamic wide, high-contrast volumetric dust and lightning arcs',
    colorKeys: ['#1C1917', '#F8FAFC', '#38BDF8', '#991B1B'],
    lockedByDefault: false,
  },
  {
    id: 'ref-sirius-sanctuary',
    title: 'Sirius & The T-Pillars',
    subtitle: 'Intimate Firelight vs. Nocturnal Starlight Continuity Frame',
    chapterRef: 'Chapters 63–67',
    imageUrl: '/src/assets/images/master_style_sirius_1796503712074.jpg',
    lightingProfile: 'Warm hand-held torchlight on carved limestone balanced with crisp indigo starlight and amber eye glow',
    cameraSpec: '50mm anamorphic eye-level two-shot, shallow depth of field, intimate mythic scale',
    colorKeys: ['#0C1220', '#78350F', '#F59E0B', '#F8FAFC'],
    lockedByDefault: false,
  },
];

export const ART_DIRECTION_PRESETS: Record<string, MasterArtDirection> = {
  'mythic-neo-noir': {
    presetId: 'mythic-neo-noir',
    artStyle:
      'Sumerian mythic neo-noir live-action cinema still, IMAX 70mm realism, sculptural obsidian brutalism blended with ancient Mesopotamian carvings and tactile biomechanics',
    lightingDirective:
      'Uniform high-contrast chiaroscuro rim lighting with volumetric haze, controlled practical glows (cobalt blood, molten amber, solar gold, sky crystal) never washing out shadow detail',
    cameraGrammar:
      '35mm–50mm anamorphic cinema lenses, subtle horizontal flare strictly on high-intensity energy cores, rich natural 35mm film grain, grounded human camera heights emphasizing 3m Anunnaki scale',
    colorGrading:
      'Deep obsidian-slate neutral shadows (#09090B), restrained desaturated midtones, disciplined emissive accents tied strictly to each bloodline or deity',
    continuityMandate:
      'Maintain strict facial identity, height scale ratios (humans ~1.75m vs. Anunnaki ~2.7m–3.0m), left/right cybernetic asymmetry, and signature attire details across every frame and sequence.',
    negativeStyleLocks:
      'No glossy plastic 3D cartoon look, no oversaturated neon cyberpunk pink/purple washes, no anime cel-shading, no changing armor colors between shots, no generic sci-fi helmets obscuring faces.',
  },
  'editorial-monograph': {
    presetId: 'editorial-monograph',
    artStyle:
      'Painterly concept-art film monograph with visible oil-and-graphite textural brushwork over photorealistic lighting and archaeological Mesopotamian architecture',
    lightingDirective:
      'Directional museum-grade dramatic chiaroscuro, deep ink-black shadows, luminous metallic leaf highlights for Marduk gold and pale cyan energy reflections',
    cameraGrammar:
      'Wide architectural tableaux and tight 50mm character portraits, strong silhouette readability, layered atmospheric depth',
    colorGrading:
      'Warm basalt, aged limestone, cold iron-slate, punctuated exclusively by Enki cobalt, Kur magma amber, and Göbeklitepe dawn gold',
    continuityMandate:
      'Preserve exact costume iconography, cuneiform inscriptions, character age progression between Act I and Act II, and Sirius chest tuft across every plate.',
    negativeStyleLocks:
      'No digital airbrush gloss, no lens-flare clutter, no modern tacticool helmets, no inconsistent hair colors or swapped limb prosthetics.',
  },
  'documentary-grit': {
    presetId: 'documentary-grit',
    artStyle:
      'Grounded handheld sci-fi thriller cinematography in the vein of prestige prestige-drama cinema, raw natural skin textures, dust, ash, and physical weather',
    lightingDirective:
      'Naturalistic available light (desk lamps, overcast park dusk, underground campfires, harsh orbital sunlight) disrupted by terrifyingly real alien light sources',
    cameraGrammar:
      'Handheld 35mm documentary framing, shallow depth of field, foreground framing elements, realistic atmospheric smoke and ash particles',
    colorGrading:
      'Muted naturalistic earth and ash tones with piercing high-dynamic-range plasma and energy highlights',
    continuityMandate:
      'Keep clothing wear, injuries (such as Adamu nosebleeds under gravity strain and Inanna acid-singed hair in Ch. 41), and physical scale strictly continuous.',
    negativeStyleLocks:
      'No overly pristine CGI smoothness, no symmetrical video-game pose stiffness, no clean faces during battle sequences.',
  },
};

export const INITIAL_CHARACTERS: CharacterProfile[] = [
  {
    id: 'ozan-adamu',
    name: 'Ozan / Adamu',
    epithet: 'The Awakened Hybrid · Seed of Enki',
    faction: 'bloodline',
    actSpan: 'I. Kitap',
    chapterSpan: 'Bölüm 1–8',
    roleSummary: 'Mortal father awakened into a gravity-bending cosmic commander',
    profileSummary:
      'An ordinary, devoted Turkish father in his mid-30s haunted by cuneiform dreams and carrying the rare 0 Rh Negative genetic mutation—Enki’s dormant wolf-blood legacy. Baptized in Inanna’s crimson plasma column to shield his wife Tuğçe and children Tan and Beste, his mortal blood ignites into electric cobalt blue. Armed with gravity manipulation, Marduk’s black Imhullu armor, and Mušḫuššu’s Fang, he crushes Anzu in Kur, halts a UN barrage without harming a single soldier, and sacrifices his life tearing open Enlil’s Ekur Shield.',
    portraitUrl: '/src/assets/images/char_adamu_consistent_1796540794320.jpg',
    monogramSigil: 'wolf',
    accentHex: '#2563EB',
    forms: [
      {
        id: 'adamu-imhullu',
        label: 'Awakened Adamu (Imhullu Armor)',
        chapterSpan: 'Bölüm 3–8',
        debutChapter: 3,
        imageUrl: '/src/assets/images/char_adamu_consistent_1796540794320.jpg',
        appearance:
          'Mid-30s athletic Turkish man with weathered, resolute features, dark tousled hair, subtle electric cobalt-blue veins glowing beneath neck and jawline under exertion, thin trickle of blood from nose when pushing gravity limits.',
        attire:
          'Marduk’s borrowed matte pitch-black dark-matter nano-fiber Imhullu battle suit contoured seamlessly to his frame, veined with pulsing electric cobalt-blue plasma channels across chest, forearms, and shoulders.',
        weaponsAndArtifacts:
          'Mušḫuššu’s Fang — a dark meteoric-iron hilt with no physical blade that ignites a shimmering, razor-sharp cobalt graviton energy blade vibrating with a predator hum; subtle golden energy tether band at wrist.',
        lightingCue:
          'Cool electric cobalt subsurface illumination from armor veins contrasting with harsh volcanic orange or crimson orbital backlight.',
      },
      {
        id: 'ozan-mortal',
        label: 'Mortal Ozan (Pre-Awakening)',
        chapterSpan: 'Bölüm 1',
        debutChapter: 1,
        imageUrl: '/src/assets/images/char_ozan_mortal_1796506668554.jpg',
        appearance:
          'Mid-30s Turkish man with dark shadowed circles beneath tired brown eyes, rumpled dark hair, stubble, obsessive focus while sketching angular cuneiform symbols.',
        attire:
          'Everyday muted charcoal button-down shirt with rolled sleeves, dark trousers, worn sneakers; cigarette between fingers on the park bench before the plasma strike.',
        weaponsAndArtifacts:
          'Graphite pencil and ink-heavy sheets covered in obsessive layered Sumerian cuneiform sketches.',
        lightingCue:
          'Intimate warm amber desk-lamp glow in a dark study, transitioning to unnatural cold shadow beneath Inanna’s obsidian vessel.',
      },
      {
        id: 'adamu-crater',
        label: 'Baptism & Crater Rebirth',
        chapterSpan: 'Bölüm 2',
        debutChapter: 2,
        imageUrl: '/src/assets/images/master_style_obsidian_1796503705227.jpg',
        appearance:
          'Unburned athletic physique rising levitating above molten black volcanic glass; zero burns; electric cobalt-blue veins radiating brightly beneath skin; starless obsidian-black eyes with slowly rotating luminous silver rings.',
        attire:
          'Clothes vaporized to drifting ash; surrounded by swirling heat-haze distortion, gravity-suspended ash motes, and rising black smoke.',
        weaponsAndArtifacts:
          'Pure raw "Me" gravity distortion field visibly bending falling ash and molten droplets around his silhouette.',
        lightingCue:
          'Incandescent volcanic orange under-lighting from the molten asphalt crater clashing with bright cobalt skin luminescence.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        '1.80m human scale (distinctly shorter than 2.7m–3m Anunnaki gods); strong Anatolian jawline, expressive heavy brows, grounded paternal gravity rather than superhero polish.',
      eyesAndExpression:
        'Human warm hazel-brown in Ch. 1–2 and at his final dying breath (Ch. 30); pitch-black starless void with slowly rotating fine silver iris rings throughout his awakened state (Ch. 3–29).',
      hairAndSilhouette:
        'Short-to-medium dark wavy hair, slightly wind-tossed; sleek grounded fighter stance without capes.',
      materialPalette:
        'Matte light-absorbing obsidian nano-fiber, brushed dark meteoric iron, luminescent cobalt plasma threads, realistic dust and ash on skin.',
      negativeGuardrails: [
        'Never render Adamu’s Imhullu armor in gold—his version is matte black with cobalt-blue veins (gold belongs strictly to Marduk).',
        'Never give Mušḫuššu’s Fang a solid steel blade; it must emit an energy graviton blade from a bare meteoric hilt.',
        'Never make Ozan the same height as Inanna, Marduk, or Dumuzi when sharing a frame.',
      ],
      colorPalette: [
        { name: 'Imhullu Matte', hex: '#0D0F14' },
        { name: 'Enki Cobalt', hex: '#2563EB' },
        { name: 'Silver Ring Iris', hex: '#CBD5E1' },
        { name: 'Crater Ember', hex: '#EA580C' },
      ],
    },
    customTraitOverrides: '',
  },
  {
    id: 'inanna',
    name: 'İnanna',
    epithet: 'Queen of Love, War & the Heavens',
    faction: 'anunnaki',
    actSpan: 'I – III. Kitap',
    chapterSpan: 'Bölüm 1–20',
    roleSummary: '2.5–3m Anunnaki war goddess, strategist & sworn protector of Ozan’s heirs',
    profileSummary:
      'Commanding a living obsidian starship threaded with crimson and gold cuneiform, Inanna triggers Ozan’s awakening to forge a commander capable of defying Enlil’s armada. Imperious, lethal, and dazzlingly graceful in battle, her icy detachment cracks first before her exiled love Dumuzi and then permanently at Ozan’s dying plea. Over 18 years in Derinkuyu, she becomes a fierce co-guardian alongside Tuğçe, training Tan and Beste to reclaim the sky.',
    portraitUrl: '/src/assets/images/char_inanna_1796503707456.jpg',
    portraitCrop: 'object-[50%_18%]',
    monogramSigil: 'star',
    accentHex: '#94A3B8',
    forms: [
      {
        id: 'inanna-regal',
        label: 'Obsidian Throne & War Goddess',
        chapterSpan: 'Bölüm 1–20',
        debutChapter: 1,
        imageUrl: '/src/assets/images/char_inanna_1796503707456.jpg',
        appearance:
          'Towering 2.5m–3.0m regal feminine figure with flawless sculptural proportions, bottomless pitch-black eyes, and long liquid-silver hair drifting weightlessly as if suspended in zero gravity.',
        attire:
          'Sleek, form-fitting light-absorbing black battle armor engineered from dark matter, completely matte except for narrow pale-blue plasma seams glowing strictly at articulated shoulder, elbow, and wrist joints.',
        weaponsAndArtifacts:
          'Fingertip anti-matter needles, translucent sapphire energy shields, holographic golden Sumerian seals, and her living obsidian monolith vessel.',
        lightingCue:
          'Cold high-contrast silver rim light catching floating hair strands against obsidian ziggurat stone and faint golden holographic glyphs.',
      },
      {
        id: 'inanna-derinkuyu-battle',
        label: 'Wounded Siege Survivor (Kur Hounds)',
        chapterSpan: 'Bölüm 10–11',
        debutChapter: 10,
        appearance:
          'Same towering silhouette, silver hair singed at the tips by Kur Hound acid, streak of dark blood across cheek, shoulder plate torn open showing raw battle fury rather than calm poise.',
        attire:
          'Battle-scarred matte black armor with scorched acid marks and flickering dim plasma joints.',
        weaponsAndArtifacts:
          'Uncontrolled ferocious anti-matter arcs crackling around fingertips.',
        lightingCue:
          'Harsh subterranean torchlight and emerald bounce from Ningishzida’s staff.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        '2.5m to 3.0m tall—towers visibly over Tuğçe and UN generals; aristocratic Mesopotamian cheekbones, sharp poised chin, commanding stillness.',
      eyesAndExpression:
        'Entirely pitch-black bottomless eyes with glassy specular reflections; shifts from predatory aristocratic irony to rare unguarded grief with Dumuzi or maternal pride toward Beste.',
      hairAndSilhouette:
        'Waist-length liquid-silver hair constantly billowing in subtle zero-gravity motion even indoors.',
      materialPalette:
        'Vantablack light-eating composite armor plates, fine pale-cyan plasma joint seams, translucent holographic gold geometry.',
      negativeGuardrails: [
        'Never render Inanna at normal human height beside mortals.',
        'Never drape her in flowing fabric gowns or medieval fantasy crowns; her armor is sleek light-absorbing obsidian.',
        'Keep armor glow strictly restricted to articulated joints—never cover her chest in full neon veins.',
      ],
      colorPalette: [
        { name: 'Void Obsidian', hex: '#07080B' },
        { name: 'Zero-G Silver', hex: '#E2E8F0' },
        { name: 'Joint Plasma', hex: '#38BDF8' },
        { name: 'Seal Gold', hex: '#D4A24C' },
      ],
    },
    customTraitOverrides: '',
  },
  {
    id: 'tugce',
    name: 'Tuğçe',
    epithet: 'Food Engineer · Heart of Derinkuyu',
    faction: 'humanity',
    actSpan: 'I – III. Kitap',
    chapterSpan: 'Bölüm 1, 9–20',
    roleSummary: 'Ozan’s wife, resilient mother of Tan & Beste, healer & moral compass',
    profileSummary:
      'A compassionate Turkish food engineer whose quiet strength anchors the entire saga. Sensing Ozan’s fall through an invisible severing in her chest, she shepherds infant Beste and three-year-old Tan into Derinkuyu’s subterranean dark. Facing three-meter gods without kneeling, she declares her husband’s mortal name—"Ozan"—with unbreakable pride, partners with Ningishzida in subterranean apothecary science, raises her children with mercy, and calms the cosmic lion Sirius with a single remembered name.',
    portraitUrl: '/src/assets/images/char_tugce_portrait_1796508355113.jpg',
    portraitCrop: 'object-[50%_18%]',
    monogramSigil: 'hearth',
    accentHex: '#D97706',
    forms: [
      {
        id: 'tugce-derinkuyu',
        label: 'Matriarch & Healer of Derinkuyu',
        chapterSpan: 'Bölüm 13–20',
        debutChapter: 13,
        imageUrl: '/src/assets/images/char_tugce_portrait_1796508355113.jpg',
        appearance:
          'Resilient Turkish woman in her late 40s to early 50s; warm dark eyes carrying quiet grief and steely maternal dignity, subtle laugh lines and silver threads in tied-back dark hair.',
        attire:
          'Layered earth-tone woven wool cloak, practical linen tunic, worn leather belt and herbalist pouch smelling of bioluminescent Derinkuyu roots.',
        weaponsAndArtifacts:
          'Wooden mortar, emerald luminescent mushroom elixirs brewed with Ningishzida, handheld oil torch.',
        lightingCue:
          'Warm amber hearth-fire and torchlight contrasting against cold volcanic cave shadows and starlight.',
      },
      {
        id: 'tugce-act1',
        label: 'Young Mother (Book I)',
        chapterSpan: 'Bölüm 1, 9–12',
        debutChapter: 1,
        imageUrl: '/src/assets/images/char_tugce_young_1796547008737.jpg',
        appearance:
          'Early-30s Turkish woman with casually gathered chestnut-brown hair and loose strands at her temples, tender worried expression in warm domestic doorway cradling sleeping infant Beste.',
        attire:
          'Soft pale-blue knit wool cardigan over a cream home shirt in Chapter 1; dusty winter coat and woolen blanket wrapped around baby Beste during the flight underground.',
        weaponsAndArtifacts:
          'Protective embrace holding infant Beste and gripping toddler Tan’s hand.',
        lightingCue:
          'Soft warm brass desk-lamp glow from Ozan’s study in Ch. 1; dim cold subterranean tunnel shafts in Ch. 9–12.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        '1.66m natural human frame; authentic non-glamorized Anatolian features, expressive eyes radiating calm authority even beside towering deities.',
      eyesAndExpression:
        'Deep warm dark brown eyes; refuses subservience—chin lifted, steady gaze when addressing Inanna, Marduk, and Sirius.',
      hairAndSilhouette:
        'Practical low bun or braided dark hair in Act II; grounded earth-toned silhouette offering human warmth against metallic cosmic armor.',
      materialPalette:
        'Coarse handwoven wool, worn brown leather, natural linen, terracotta pottery, warm firelight.',
      negativeGuardrails: [
        'Never dress Tuğçe in sci-fi armor or give her glowing cosmic eyes—she is pure, unyielding humanity.',
        'Always age her faithfully by 18 years between Act I (early 30s) and Act II (late 40s/early 50s).',
      ],
      colorPalette: [
        { name: 'Wool Umber', hex: '#78350F' },
        { name: 'Hearth Amber', hex: '#F59E0B' },
        { name: 'Limestone Linen', hex: '#D6D3D1' },
        { name: 'Deep Earth', hex: '#1C1917' },
      ],
    },
    customTraitOverrides: '',
  },
  {
    id: 'dumuzi',
    name: 'Dumuzi (Tammuz)',
    epithet: 'Shepherd God · Eternal Exile of Kur',
    faction: 'anunnaki',
    actSpan: 'I – III. Kitap',
    chapterSpan: 'Bölüm 4–20',
    roleSummary: 'Magma-cybernetic underworld berserker, Inanna’s tragic love & gentle protector of Beste',
    profileSummary:
      'Bound by ancient Sumerian cosmic law to endure millennia of exile in the fiery underworld Kur whenever Inanna ascends, Dumuzi rebuilt his scarred body with magma-powered Anunnaki cybernetics. Initially skeptical of Adamu, he honors the fallen hybrid with three resonant scythe strikes on volcanic glass and warms Derinkuyu’s freezing tunnels with his molten mechanical arm. Though terrifying in battle, he lets young Beste nap atop his glowing cybernetic arm and tinker with its gears.',
    portraitUrl: '/src/assets/images/char_dumuzi_portrait_1796508356099.jpg',
    portraitCrop: 'object-[50%_18%]',
    monogramSigil: 'scythe',
    accentHex: '#EA580C',
    forms: [
      {
        id: 'dumuzi-kur',
        label: 'Magma Cybernetic War Form',
        chapterSpan: 'Bölüm 4–20',
        debutChapter: 4,
        imageUrl: '/src/assets/images/char_dumuzi_portrait_1796508356099.jpg',
        appearance:
          'Towering 2.7m–3.0m broad-shouldered warrior god; dark shoulder-length hair, heavy battle scars across organic right torso and weathered face; LEFT arm and LEFT half of chest completely replaced by ancient dark-bronze Anunnaki cybernetics glowing with internal magma vents; mechanical LEFT cybernetic eye with rotating lava-orange iris aperture.',
        attire:
          'Rugged charred basalt-dark war wrap and heavy metal greaves built for subterranean heat; bare scarred right shoulder exposing organic-to-cybernetic fusion.',
        weaponsAndArtifacts:
          'Colossal double-bladed Anunnaki energy scythe whose heated edges drip glowing molten lava sparks.',
        lightingCue:
          'Deep volcanic under-lighting radiating molten orange-red from left chest/arm joints and scythe edges.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        'Massive 2.8m frame, broader and heavier than Marduk or Inanna; stoic, deeply scarred countenance softened by quiet tragic devotion.',
      eyesAndExpression:
        'Right eye natural dark intense gaze; LEFT eye glowing mechanical cybernetic optic with concentric lava-orange focusing ring.',
      hairAndSilhouette:
        'Coarse dark hair and beard; unmistakable asymmetric torso silhouette (organic right, molten biomechanical left).',
      materialPalette:
        'Forged volcanic bronze-black cybernetics, glowing magma conduits, scarred flesh, soot-dark heavy leather wraps.',
      negativeGuardrails: [
        'CRITICAL: Cybernetic arm and half-chest MUST ALWAYS be on his LEFT side (never mirror onto right side).',
        'Never depict his scythe as a plain iron farm tool; it is a massive double-bladed molten-energy weapon dripping lava.',
      ],
      colorPalette: [
        { name: 'Basalt Char', hex: '#141110' },
        { name: 'Magma Core', hex: '#EA580C' },
        { name: 'Forge Ember', hex: '#FBBF24' },
        { name: 'Ancient Bronze', hex: '#7C2D12' },
      ],
    },
    customTraitOverrides: '',
  },
  {
    id: 'marduk',
    name: 'Marduk',
    epithet: 'Rebel Storm God · Son of Enki',
    faction: 'anunnaki',
    actSpan: 'II – III. Kitap',
    chapterSpan: 'Bölüm 3, 11–20',
    roleSummary: 'Golden-armored storm deity, Tan’s combat mentor & keeper of Enki’s wolf-blood prophecy',
    profileSummary:
      'Enki’s proud, tempestuous son who once bore the name Ra over desert sands. Slipping into Earth through the dimensional tear Ozan opened in Enlil’s shield, Marduk obliterates the Kur Hound horde at Derinkuyu’s gates with intelligent golden lightning. He purifies Derinkuyu’s poisoned air with his Imhullu winds, reveals Enki’s secret fusion of divine blood with the untamable wolf, and mentors Tan in channeling storm discipline through gravity.',
    portraitUrl: '/src/assets/images/char_marduk_portrait_1796508357888.jpg',
    portraitCrop: 'object-[50%_18%]',
    monogramSigil: 'storm',
    accentHex: '#EAB308',
    forms: [
      {
        id: 'marduk-storm',
        label: 'Golden Imhullu Storm Form',
        chapterSpan: 'Bölüm 11–20',
        debutChapter: 11,
        imageUrl: '/src/assets/images/char_marduk_portrait_1796508357888.jpg',
        appearance:
          'Towering 3.0m regal warrior deity radiating intense atmospheric heat and ozone static; noble aristocratic features, eyes blazing like pure miniature golden suns.',
        attire:
          'True original mirror-bright golden Imhullu storm armor sculpted with Sumerian lamellar precision, across which liquid-light cuneiform runes constantly flow and pulse.',
        weaponsAndArtifacts:
          'Colossal star-core war mace crackling simultaneously with intertwined electric-blue and solar-gold lightning arcs; commands vacuum-purifying Imhullu storm winds.',
        lightingCue:
          'Radiant self-illuminated golden key light casting warm reflections across damp cave rock, punctuated by sharp electric-blue arc flashes.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        '3.0m tall regal stature; proud chin, theatrical swagger balanced with sincere respect for brave mortals like Tuğçe and Ozan.',
      eyesAndExpression:
        'Luminous solar-gold eyes without pupils during combat; dims armor glow respectfully around sleeping children.',
      hairAndSilhouette:
        'Optional open-faced sculpted Sumerian golden war helm or bare proud dark-bearded head; broad golden pauldrons.',
      materialPalette:
        'Polished celestial gold alloy, flowing luminous cuneiform runes, crackling blue-gold lightning plasma.',
      negativeGuardrails: [
        'Never give Marduk black armor—his true Imhullu armor is radiant mirror-bright gold.',
        'Never replace his star-core war mace with a sword.',
      ],
      colorPalette: [
        { name: 'Solar Imhullu', hex: '#EAB308' },
        { name: 'Rune Flare', hex: '#FEF08A' },
        { name: 'Arc Blue', hex: '#38BDF8' },
        { name: 'Shadow Iron', hex: '#1E1B18' },
      ],
    },
    customTraitOverrides: '',
  },
  {
    id: 'tan',
    name: 'Tan',
    epithet: 'Heir of the Wolf · Master of Space-Time',
    faction: 'bloodline',
    actSpan: 'I – III. Kitap',
    chapterSpan: 'Bölüm 1, 9–20',
    roleSummary: 'Ozan’s son who awakens Göbeklitepe’s white runic armor & space-time sword',
    profileSummary:
      'Quiet and eerily composed even as a three-year-old fleeing the apocalypse, Tan grows to age 21 under Marduk’s storm discipline and Tuğçe’s steady compassion inside Derinkuyu. Inheriting his father’s Mušḫuššu’s Fang, he fuses gravity control with miniature wind vortices before unlocking his true form at Göbeklitepe’s wolf pillar: pure white runic energy armor and a starlight blade that slices pitch-black space-time rifts to swallow Enlil’s orbital beam and cleave dreadnoughts in half—yet chooses mercy over conquest before Anu and Antu.',
    portraitUrl: '/src/assets/images/char_tan_portrait_1796508359531.jpg',
    portraitCrop: 'object-[50%_18%]',
    monogramSigil: 'rift',
    accentHex: '#F8FAFC',
    forms: [
      {
        id: 'tan-ascended',
        label: 'Ascended Space-Time Knight (Age 21)',
        chapterSpan: 'Bölüm 18–20',
        debutChapter: 18,
        imageUrl: '/src/assets/images/char_tan_portrait_1796508359531.jpg',
        appearance:
          'Lean, focused 21-year-old Turkish young man bearing a clear family resemblance to Ozan; short dark hair, intense resolute dark eyes flashing starless black under cosmic focus.',
        attire:
          'Pure radiant white energy armor seamlessly sheathing his body, inlaid with glowing pale-silver ancient Sumerian runes that banish surrounding shadow.',
        weaponsAndArtifacts:
          'Legendary Starlight Space-Time Sword drawn from darkness—a radiant blade surrounded by drifting starlight motes that tears jagged pitch-black dimensional rifts and portals through mid-air.',
        lightingCue:
          'Crisp pure-white armor luminescence contrasting violently with crimson orbital storm clouds and pitch-black void rifts.',
      },
      {
        id: 'tan-derinkuyu',
        label: 'Underground Warrior Training (Age 21)',
        chapterSpan: 'Bölüm 13–17',
        debutChapter: 13,
        appearance:
          '21-year-old athletic young man raised underground, pale from 18 years without sunlight, focused calm demeanor.',
        attire:
          'Practical dark charcoal woven tunic, leather vambraces, sturdy desert-cavern boots.',
        weaponsAndArtifacts:
          'Father’s Mušḫuššu’s Fang crackling with blue-gold micro-lightning at the hilt and a microscopic wind vortex spinning at the blade tip.',
        lightingCue:
          'Warm cave torchlight and subtle blue-gold spark illumination along the blade.',
      },
      {
        id: 'tan-child',
        label: 'Toddler (Age 3)',
        chapterSpan: 'Bölüm 1, 9–12',
        debutChapter: 1,
        imageUrl: '/src/assets/images/char_tan_portrait_1796508359531.jpg',
        appearance:
          'Three-year-old dark-haired Turkish boy with unusually serene, observant eyes gripping his mother’s coat hem amid panicking crowds.',
        attire:
          'Small knitted sweater and dusty trousers.',
        weaponsAndArtifacts: 'Toy car in Chapter 1; holding Tuğçe’s hand in Derinkuyu.',
        lightingCue: 'Soft domestic carpet light or dim shelter firelight.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        '1.82m agile young adult build in Act II; unmistakably Ozan’s son in brow and jawline, calmer and more poised than fiery Beste.',
      eyesAndExpression:
        'Steady dark eyes with quiet gravity; shift briefly to starless cosmic black when bending space-time.',
      hairAndSilhouette:
        'Neat dark cropped hair; sleek luminous white armored silhouette flanked by pitch-black spatial tears.',
      materialPalette:
        'Solidified pure-white energy plates, engraved glowing Sumerian runes, starlight metal, pitch-black event-horizon rift particles.',
      negativeGuardrails: [
        'Never confuse Tan’s white Göbeklitepe armor with Adamu’s black Imhullu armor.',
        'Keep dimensional rifts crisp pitch-black edges bordered by starlight sparks—never cartoon purple portals.',
      ],
      colorPalette: [
        { name: 'Pure Runic White', hex: '#F8FAFC' },
        { name: 'Rift Void', hex: '#020617' },
        { name: 'Starlight Edge', hex: '#BAE6FD' },
        { name: 'Anatolian Stone', hex: '#78716C' },
      ],
    },
    customTraitOverrides: '',
  },
  {
    id: 'beste',
    name: 'Beste',
    epithet: 'Crystal Shield · Daughter of the Storm',
    faction: 'bloodline',
    actSpan: 'I – III. Kitap',
    chapterSpan: 'Bölüm 1, 9–20',
    roleSummary: 'Ozan’s fearless 18-year-old daughter wielding translucent crystal armor & crushing plasma spheres',
    profileSummary:
      'Carried into Derinkuyu as a two-and-a-half-month-old infant, Beste grows up spirited, witty, and fiercely fearless—playing with Ningishzida’s emerald light-serpents and napping on Dumuzi’s cybernetic arm. Combining Inanna’s deadly anti-matter elegance with fiery offensive instinct, she unlocks the clue of their wolf heritage at Göbeklitepe, receiving twin runic power-multiplying bracers and weightless sky-blue diamond-crystal armor. With a serene smile, she shields the gods under an impenetrable crystal dome while crushing Enlil’s dreadnoughts in her clenched palm.',
    portraitUrl: '/src/assets/images/char_beste_portrait_1796508361634.jpg',
    portraitCrop: 'object-[50%_18%]',
    monogramSigil: 'crystal',
    accentHex: '#38BDF8',
    forms: [
      {
        id: 'beste-ascended',
        label: 'Ascended Sky-Crystal Form (Age 18)',
        chapterSpan: 'Bölüm 18–20',
        debutChapter: 18,
        imageUrl: '/src/assets/images/char_beste_portrait_1796508361634.jpg',
        appearance:
          'Spirited 18-year-old Turkish young woman with flowing dark hair, bright electric-blue fierce eyes, radiant confident expression even facing orbital fleets.',
        attire:
          'Translucent sky-blue diamond-crystal armor—unbreakable yet light as water droplets—faceted with subtle celestial starlight refractions; twin ancient runic wrist bracers tightly clasping both wrists.',
        weaponsAndArtifacts:
          'Twin runic amplifier bracers projecting colossal translucent sky-blue protective domes and remote crushing plasma spheres around enemy starships.',
        lightingCue:
          'Prismatic sky-blue caustic reflections and clean cyan-white rim lighting cutting through dust and red clouds.',
      },
      {
        id: 'beste-derinkuyu',
        label: 'Underground Prodigy (Age 18)',
        chapterSpan: 'Bölüm 13–17',
        debutChapter: 13,
        appearance:
          'Energetic 18-year-old young woman with fierce blue eyes and dark hair tied half-back, quick playful smile.',
        attire:
          'Fitted slate-and-indigo underground training tunic, leather wraps, boots built for cavern skirmishes.',
        weaponsAndArtifacts:
          'Crackling cobalt-blue plasma aura sheathing her body and incandescent plasma spears launched from both palms.',
        lightingCue:
          'Bright cobalt-blue practical light cast from her palms onto surrounding limestone walls.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        '1.68m agile dancer-fighter stance; bright expressive eyes, energetic posture contrasting with Tan’s stillness.',
      eyesAndExpression:
        'Vivid fierce blue eyes; switches seamlessly from affectionate warmth with Dumuzi and Tuğçe to effortless lethal poise in battle.',
      hairAndSilhouette:
        'Dark flowing shoulder-length hair moving dynamically in energy updrafts; crystalline translucent silhouette with unmistakable twin wrist bracers.',
      materialPalette:
        'Faceted transparent sky-blue diamond crystal, engraved ancient silver-blue wrist bracers, caustic water-like plasma refractions.',
      negativeGuardrails: [
        'Always include BOTH twin runic wrist bracers in her Ascended form—they are her 10x power amplifiers.',
        'Keep her armor translucent sky-blue crystal (never opaque dark blue steel).',
      ],
      colorPalette: [
        { name: 'Sky Diamond', hex: '#38BDF8' },
        { name: 'Bracer Rune', hex: '#E0F2FE' },
        { name: 'Plasma Core', hex: '#0284C7' },
        { name: 'Obsidian Base', hex: '#0F172A' },
      ],
    },
    customTraitOverrides: '',
  },
  {
    id: 'sirius',
    name: 'Sirius',
    epithet: 'The Star-Named Cat · Cosmic Lion of Göbeklitepe',
    faction: 'humanity',
    actSpan: 'III. Kitap',
    chapterSpan: 'Bölüm 16–20',
    roleSummary: 'Ozan & Tuğçe’s rescued black cat transformed by Enki into Göbeklitepe’s colossal lion guardian',
    profileSummary:
      'Rescued as a soaked palm-sized black kitten on a stormy night and instinctively named "Sirius" by Ozan from his dormant Anunnaki star-memory. Enki bound Sirius’s loyal soul into Göbeklitepe’s central T-pillar as an earth-shaking colossal night-black lion guarding the ultimate weapons. Though terrifying enough to freeze three gods outside the barrier and vaporize Igigi cyborgs with a seismic roar, a single whisper from Tuğçe reduces the cosmic beast to an earthquake-scale purr—until peace returns and he shrinks back into a housecat rubbing against her ankles.',
    portraitUrl: '/src/assets/images/char_sirius_portrait_1796508360364.jpg',
    portraitCrop: 'object-[50%_20%]',
    monogramSigil: 'lion',
    accentHex: '#F59E0B',
    forms: [
      {
        id: 'sirius-lion',
        label: 'Colossal Cosmic Lion Guardian',
        chapterSpan: 'Bölüm 16–20',
        debutChapter: 16,
        imageUrl: '/src/assets/images/char_sirius_portrait_1796508360364.jpg',
        appearance:
          'Elephant-scale, massively muscled pitch-black lion with thick night-dark mane emerging from carved limestone; burning hellfire amber-orange eyes; ONE unmistakable pure white tuft of fur dead-center on its black chest.',
        attire:
          'Natural star-black fur swirling with fine golden limestone dust; faint cosmic ember glow between fangs when roaring.',
        weaponsAndArtifacts:
          'Seismic reality-shattering roar creating protective shockwaves that pulverize armored Igigi legions.',
        lightingCue:
          'Torchlight skimming jet-black fur texture so anatomy stays legible, anchored by vivid orange eye glow and stark white chest tuft.',
      },
      {
        id: 'sirius-cat',
        label: 'Domestic Black Cat (Epilogue)',
        chapterSpan: 'Bölüm 20',
        debutChapter: 20,
        appearance:
          'Sleek, affectionate ordinary black domestic housecat with bright amber-orange eyes and the EXACT same single small white fur tuft dead-center on its chest.',
        attire: 'None — wrapped in a soft towel during Ozan’s flashback or basking in golden Göbeklitepe sunrise in Chapter 85.',
        weaponsAndArtifacts: 'Loud engine-like comforting purr.',
        lightingCue: 'Warm sunlit dawn or cozy indoor lamplight.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        'In Guardian form: towering ~3.5m at the shoulder, head alone massive beside Tuğçe; in Housecat form: sleek small domestic cat.',
      eyesAndExpression:
        'Intense luminous amber-orange feline eyes that shift from apocalyptic ferocity to slow-blinking domestic affection.',
      hairAndSilhouette:
        'Jet-black fur with dense lion mane (Guardian) or sleek coat (Cat), ALWAYS featuring the single centered white chest tuft.',
      materialPalette:
        'Velvety night-black fur, glowing amber-orange irises, ancient ochre limestone dust.',
      negativeGuardrails: [
        'CRITICAL CONTINUITY ANCHOR: NEVER omit the single pure white tuft of fur dead-center on Sirius’s black chest in either Lion or Cat form.',
        'Never add armor, collars, or extra white paws/stripes to Sirius.',
      ],
      colorPalette: [
        { name: 'Starless Fur', hex: '#09090B' },
        { name: 'Hellfire Amber', hex: '#F59E0B' },
        { name: 'Chest Tuft White', hex: '#FFFFFF' },
        { name: 'Limestone Ochre', hex: '#A8A29E' },
      ],
    },
    customTraitOverrides: '',
  },
  {
    id: 'ningishzida',
    name: 'Ningishzida',
    epithet: 'Lord of the Tree of Life · Architect of Derinkuyu',
    faction: 'anunnaki',
    actSpan: 'II – III. Kitap',
    chapterSpan: 'Bölüm 10–15',
    roleSummary: 'Enki’s serene subterranean geneticist, double-serpent sage & mentor to Tuğçe',
    profileSummary:
      'Entrusted by Enki to remain buried in Earth’s deepest roots rather than flee to the stars, Ningishzida engineered Derinkuyu as a genetic blind spot invisible to Enlil’s orbital sensors. Tall, slender, and radiating gentle spring warmth even inside Kur’s darkness, he guides Inanna and Dumuzi past the Kur Hounds, dissolves Derinkuyu’s cracked stone gate, and visits over 18 years as a warm scholar-peer to Tuğçe and playful uncle whose glowing emerald serpents curl around young Beste’s fingers.',
    portraitUrl: '/src/assets/images/char_ningishzida_sage_1796506661646.jpg',
    portraitCrop: 'object-[50%_18%]',
    monogramSigil: 'serpent',
    accentHex: '#10B981',
    forms: [
      {
        id: 'ningishzida-sage',
        label: 'Subterranean Architect & Geneticist',
        chapterSpan: 'Bölüm 10–15',
        debutChapter: 10,
        imageUrl: '/src/assets/images/char_ningishzida_sage_1796506661646.jpg',
        appearance:
          'Tall (~2.6m), slender, ageless serene Anunnaki scholar with gentle wise features and calm posture; two living serpents of pure warm emerald energy coiling upward from both shoulders.',
        attire:
          'Long, flowing deep emerald-green ceremonial scholar robes that cause rough cavern rock to smooth and widen respectfully as he passes.',
        weaponsAndArtifacts:
          'Tall ancient staff entwined by a glowing double-helix twin-serpent caduceus emblem; capable of expanding into 10-meter luminous emerald energy pythons that neutralize Kur Hound acid.',
        lightingCue:
          'Soft bioluminescent spring-emerald ambient light feeling warm like morning sunlight rather than cold neon.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        'Slender 2.6m elongated noble silhouette; gentle weathered wisdom, quiet empathetic smile.',
      eyesAndExpression:
        'Calm luminous sage-green reflective gaze carrying centuries of solitary patience.',
      hairAndSilhouette:
        'Flowing robes and twin shoulder-rising emerald light serpents forming an unmistakable symmetrical frame.',
      materialPalette:
        'Matte woven deep-emerald fabric, translucent organic emerald bioluminescence, smooth living basalt.',
      negativeGuardrails: [
        'Never dress Ningishzida in heavy metal battle armor; he is a robed scientist-sage.',
        'Always include the twin emerald energy serpents rising from his shoulders or spiraling his staff.',
      ],
      colorPalette: [
        { name: 'Tree Emerald', hex: '#10B981' },
        { name: 'Deep Moss Robe', hex: '#064E3B' },
        { name: 'Spring Glow', hex: '#6EE7B7' },
        { name: 'Cavern Basalt', hex: '#18181B' },
      ],
    },
    customTraitOverrides: '',
  },
  {
    id: 'enlil-ninurta',
    name: 'Enlil & Ninurta',
    epithet: 'Sky Tyrant & Commander of the Nibiru Fleet',
    faction: 'adversaries',
    actSpan: 'I – III. Kitap',
    chapterSpan: 'Bölüm 3, 7–20',
    roleSummary: 'Ruthless Anunnaki overlord who scorches Earth’s surface & his war-commander son',
    profileSummary:
      'Viewing humanity as an ecological parasite that betrayed the planet, Enlil leads an orbital dreadnought armada from beyond the Kuiper Belt protected by Nibiru’s kinetic-absorbing Ekur Shield. After breaking Adamu’s assault and turning Earth’s cities to ash for 18 years, his millennia of arrogance shatter in minutes when Tan swallows his supreme plasma cannon inside a spatial rift and Beste crushes his flagship cockpit like tin—leaving desperate son Ninurta to summon the primordial gods Anu and Antu.',
    portraitUrl: '/src/assets/images/char_enlil_ninurta_1796506664534.jpg',
    portraitCrop: 'object-[50%_22%]',
    monogramSigil: 'throne',
    accentHex: '#DC2626',
    forms: [
      {
        id: 'enlil-flagship',
        label: 'Enlil Enthroned & Ninurta at Command',
        chapterSpan: 'Bölüm 3–20',
        debutChapter: 3,
        imageUrl: '/src/assets/images/char_enlil_ninurta_1796506664534.jpg',
        appearance:
          'Enlil: Towering ~3m austere silver-bearded sovereign with blinding cold pale gaze and ruthless imperial stillness. Ninurta: ~2.8m armored war commander standing beside the throne in dark bronze-crimson battle plate.',
        attire:
          'Enlil wears severe obsidian-and-burnished-gold sovereign regalia with high architectural collar; seated upon a monolithic golden throne facing panoramic bridge glass over burning Earth.',
        weaponsAndArtifacts:
          'Kilometer-scale crimson-and-obsidian Nibiru dreadnought wrapped in the golden cuneiform Ekur Shield and planet-scouring crimson orbital cannon.',
        lightingCue:
          'Sterile cold pale-blue bridge illumination slashed by angry blood-red orbital atmospheric reflections.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        'Monumental austere imperial geometry; severe angular cheekbones, cold contempt giving way to hollow terror in Ch. 19.',
      eyesAndExpression:
        'Piercing pale icy luminescence; absolute authoritarian disdain.',
      hairAndSilhouette:
        'High architectural sovereign shoulders and monolithic throne framing.',
      materialPalette:
        'Dark obsidian hull alloys, cold brushed gold trim, harsh crimson plasma optics, holographic red tactical grids.',
      negativeGuardrails: [
        'Keep Enlil visually distinct from Marduk—Enlil’s palette is cold obsidian, icy blue, and blood-crimson rather than warm storm-gold.',
      ],
      colorPalette: [
        { name: 'Orbital Crimson', hex: '#DC2626' },
        { name: 'Cold Sovereign Gold', hex: '#B45309' },
        { name: 'Bridge Ice', hex: '#93C5FD' },
        { name: 'Dreadnought Black', hex: '#09090B' },
      ],
    },
    customTraitOverrides: '',
  },
  {
    id: 'general-alper',
    name: 'General Alper',
    epithet: 'UN Global Defense Commander',
    faction: 'humanity',
    actSpan: 'I. Kitap',
    chapterSpan: 'Bölüm 6–7',
    roleSummary: 'Battle-hardened human commander who trusts Adamu and leads the coastal "Beehive" decoy assault',
    profileSummary:
      'Emerging from a smoking command tank after watching Adamu freeze thousands of bullets mid-air and drop them harmlessly like loose change onto the beach, silver-haired General Alper recognizes humanity’s only chance. Accepting Adamu’s brutal "Global Bait" strategy to blind Enlil’s orbital fleet with EMP missiles and Mach-2 jet sorties, he rallies humanity’s trembling soldiers after Enlil’s psychic indictment and leads the defiant coastal charge.',
    portraitUrl: '/src/assets/images/char_general_alper_1796506666316.jpg',
    portraitCrop: 'object-[50%_18%]',
    monogramSigil: 'shield',
    accentHex: '#64748B',
    forms: [
      {
        id: 'alper-coastal',
        label: 'Coastal Command Frontline',
        chapterSpan: 'Bölüm 6–7',
        debutChapter: 6,
        imageUrl: '/src/assets/images/char_general_alper_1796506666316.jpg',
        appearance:
          'Late-50s battle-scarred Turkish military general with cropped salt-and-pepper hair, deeply lined resolute face, standing atop an open main battle tank hatch amid gunsmoke.',
        attire:
          'Weathered olive-slate UN Global Defense tactical uniform, insignia patches, handheld field radio mic.',
        weaponsAndArtifacts:
          'Field radio, holographic coastal command map table, flanked by hundreds of UN tanks, mobile missile launchers, and fighter jets.',
        lightingCue:
          'Harsh salt-mist coastal daylight turning blood-red as Enlil’s orbital armada enters the upper atmosphere.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        '1.78m grounded human veteran posture; weathered skin, steely tactical clarity.',
      eyesAndExpression:
        'Sharp grey-brown eyes transitioning from stunned shock to unshakeable defiance.',
      hairAndSilhouette:
        'Short grey-flecked military cut; framed against heavy tank armor and coastal haze.',
      materialPalette:
        'Matte olive military cloth, gunmetal steel, cordite smoke, wet coastal sand.',
      negativeGuardrails: [
        'Keep UN military gear realistic contemporary hardware—no futuristic sci-fi exosuits for human soldiers.',
      ],
      colorPalette: [
        { name: 'Tactical Olive', hex: '#3F4A3C' },
        { name: 'Gunmetal Steel', hex: '#475569' },
        { name: 'Salt Smoke', hex: '#CBD5E1' },
        { name: 'Red Sky Haze', hex: '#991B1B' },
      ],
    },
    customTraitOverrides: '',
  },
  {
    id: 'anzu-igigi',
    name: 'Anzu & Igigi / Kur Köpekleri',
    epithet: 'Enlil’s Biomechanical Beasts & Clone Legions',
    faction: 'adversaries',
    actSpan: 'I – III. Kitap',
    chapterSpan: 'Bölüm 4–5, 10–19',
    roleSummary: 'Ancient hundred-ton cyber-dragon Anzu, winged black-scaled Igigi clones & eyeless acid Kur Hounds',
    profileSummary:
      'Enlil’s instruments of subterranean and surface terror: Anzu, the pristine hundreds-of-tons biomechanical bird-dragon guarding Kur’s genetic clone reactor with toxic emerald radiation beams; swarms of winged, black-scaled biomechanical Igigi soldiers bred in subterranean pods; and tens of thousands of eyeless, pale-skinned, acid-drooling Kur Hounds hunting human fear through Derinkuyu’s dark chasms.',
    portraitUrl: '/src/assets/images/char_anzu_kur_1796506666553.jpg',
    portraitCrop: 'object-[50%_28%]',
    monogramSigil: 'cosmos',
    accentHex: '#22C55E',
    forms: [
      {
        id: 'anzu-beast',
        label: 'Anzu — Biomechanical Bird-Dragon',
        chapterSpan: 'Bölüm 5',
        debutChapter: 5,
        imageUrl: '/src/assets/images/char_anzu_kur_1796506666553.jpg',
        appearance:
          'Colossal hundreds-of-tons half-machine, half-raptor dragon hybrid emerging through a split lava waterfall; impossibly pristine gleaming smooth alloy armor plates unmarred by millennia, firing toxic dark-emerald radiation rays from eyes and anti-matter blasts from beak.',
        attire: 'Seamless advanced Anunnaki metallic carapace with sweeping razor-winged span.',
        weaponsAndArtifacts: 'Emerald eye radiation beams, anti-matter breath capable of melting Adamu’s Imhullu circuits.',
        lightingCue: 'Toxic dark-emerald eye beams clashing with magma-red lava falls.',
      },
      {
        id: 'igigi-kur-hounds',
        label: 'Igigi Clone Swarm & Kur Hounds',
        chapterSpan: 'Bölüm 4, 10–19',
        debutChapter: 10,
        appearance:
          'Igigi: Winged humanoid cyborgs sheathed in gleaming demonic black scales wielding energy spears. Kur Hounds: Eyeless, pale diseased-flesh muscular subterranean predators dripping sizzling volcanic-rock-melting acid saliva.',
        attire: 'Biomechanical obsidian plating (Igigi) or bare pale sinew (Kur Hounds).',
        weaponsAndArtifacts: 'Plasma spears, orbital drop pods, corrosive acid jaws.',
        lightingCue: 'Subterranean ash gloom lit by harsh muzzle flashes and acid steam.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        'Anzu dwarfs the 3m gods like a cathedral; Igigi stand ~2.2m winged; Kur Hounds move in terrifying low-slung tidal packs.',
      eyesAndExpression:
        'Anzu: lethal glowing toxic-green optical slits; Kur Hounds: completely eyeless pale snouts.',
      hairAndSilhouette:
        'Razor biomechanical wing silhouettes for Anzu and Igigi; hunched muscular swarming outlines for Kur Hounds.',
      materialPalette:
        'Pristine brushed titanium-obsidian alloy, iridescent black scales, pale wet sinew, corrosive sulfur steam.',
      negativeGuardrails: [
        'Keep Anzu’s armor gleaming and brand-new despite its ancient age.',
        'Kur Hounds must NEVER have eyes.',
      ],
      colorPalette: [
        { name: 'Toxic Radiation', hex: '#22C55E' },
        { name: 'Igigi Scale', hex: '#111827' },
        { name: 'Kur Pale Flesh', hex: '#D6D3D1' },
        { name: 'Magma Wash', hex: '#C2410C' },
      ],
    },
    customTraitOverrides: '',
  },
  {
    id: 'an-anu',
    name: 'Anu & Antu',
    epithet: 'Primordial Lords of Beginning & End',
    faction: 'anunnaki',
    actSpan: 'III. Kitap',
    chapterSpan: 'Bölüm 19–20',
    roleSummary: '12-meter primordial cosmic beings whose human silhouettes hold entire swirling galaxies',
    profileSummary:
      'Summoned across the darkest reaches of space by Ninurta’s desperate emergency call, Anu and Antu split Göbeklitepe’s poisoned red sky cleanly into naked star-filled cosmos. Manifesting as twelve-meter human silhouettes whose interiors contain living swirling galaxies and newborn star clusters rather than flesh, they strip Enlil of his power, honor Tan’s choice of mercy over conquest, and vacuum the toxic clouds from Earth to restore a clear blue dawn.',
    portraitUrl: '/src/assets/images/char_an_anu_cosmos_1796506669156.jpg',
    portraitCrop: 'object-[50%_20%]',
    monogramSigil: 'cosmos',
    accentHex: '#6366F1',
    forms: [
      {
        id: 'an-anu-primordial',
        label: 'Galactic Silhouette Manifestation',
        chapterSpan: 'Bölüm 19–20',
        debutChapter: 19,
        imageUrl: '/src/assets/images/char_an_anu_cosmos_1796506669156.jpg',
        appearance:
          'Twin 10–12 meter majestic human silhouettes hovering above Göbeklitepe’s limestone pillars; instead of flesh or armor, their bodies are living windows into deep space filled with slowly rotating spiral galaxies, nebulae, and golden star clusters.',
        attire: 'Pure cosmic boundary contour glowing faintly against the parted starfield sky.',
        weaponsAndArtifacts: 'Absolute golden judgment beam banishing Enlil and Ninurta into the lightless void.',
        lightingCue:
          'Ethereal deep-indigo starlight and golden nebula luminance silencing all atmospheric chaos.',
      },
    ],
    styleGuide: {
      proportionsAndFace:
        'Monumental 12-meter scale—four times taller than Marduk, Dumuzi, and Inanna who kneel beneath them.',
      eyesAndExpression:
        'Subtle star-cluster luminosity suggesting ancient impartial cosmic wisdom rather than literal human faces.',
      hairAndSilhouette:
        'Clean, awe-inspiring minimalist human silhouettes overflowing with deep-space galaxies.',
      materialPalette:
        'Deep space void, crisp pinprick starlight, subtle golden dust lanes, parted crimson-to-indigo sky.',
      negativeGuardrails: [
        'Do not draw An and Anu as ordinary bearded men in robes—their silhouettes must literally contain swirling galaxies and stars.',
      ],
      colorPalette: [
        { name: 'Deep Cosmos', hex: '#020617' },
        { name: 'Nebula Indigo', hex: '#4F46E5' },
        { name: 'Judgment Gold', hex: '#FDE047' },
        { name: 'Starfield White', hex: '#F8FAFC' },
      ],
    },
    customTraitOverrides: '',
  },
];

export const NARRATIVE_SCENARIOS: NarrativeScenario[] = [
  {
    id: 'sc-ch1-study',
    chapterLabel: 'Chapter 1',
    act: 'Act I',
    title: 'Memory of Blood in the Study',
    location: 'Ozan’s dim home study at night',
    atmosphere: 'Intimate amber desk-lamp chiaroscuro, warm doorway relief, creeping obsessive dread',
    summary:
      'Ozan obsessively sketches angular Sumerian cuneiform under a single desk lamp while Tuğçe watches tenderly from the doorway holding sleeping infant Beste.',
    characterIds: ['ozan-adamu', 'tugce'],
    characterFormMap: {
      'ozan-adamu': 'ozan-mortal',
      tugce: 'tugce-act1',
    },
    recommendedFrameIds: ['ref-obsidian-awakening', 'ref-sirius-sanctuary'],
    scenePrompt:
      'Ozan sits hunched over a wooden desk illuminated by a single small desk lamp, graphite pencil gripping hard as he draws overlapping angular Sumerian cuneiform symbols on white paper; in the softly lit doorway behind him, Tuğçe leans gently against the frame cradling sleeping two-month-old baby Beste in a cream blanket, worry and love in her eyes.',
    cameraMovement: 'Slow intimate push-in from the doorway past Tuğçe toward Ozan’s trembling hand and cuneiform sketches.',
  },
  {
    id: 'sc-ch2-baptism',
    chapterLabel: 'Chapters 2–3',
    act: 'Act I',
    title: 'Baptism by Crimson Plasma & Rising from the Crater',
    location: 'Urban park transformed into molten volcanic glass crater',
    atmosphere: 'Unnatural eclipsed dusk, crimson monolith glow, molten orange crater steam, cobalt blood radiance',
    summary:
      'Standing inside a steaming crater of liquefied asphalt beneath Inanna’s pulsing obsidian starship, Ozan awakens as Adamu—unburned, cobalt veins pulsing beneath skin, starless eyes spinning with silver rings as he levitates skyward.',
    characterIds: ['ozan-adamu'],
    characterFormMap: {
      'ozan-adamu': 'adamu-crater',
    },
    recommendedFrameIds: ['ref-obsidian-awakening'],
    scenePrompt:
      'At the center of a steaming molten volcanic-glass crater in a devastated dusk city park, awakened Adamu levitates smoothly off liquefied glowing asphalt, electric cobalt-blue veins glowing visibly beneath his unburned skin and starless black eyes with fine rotating silver rings gazing defiantly up at a colossal living obsidian starship threaded with pulsing crimson cuneiform cracks overhead.',
    cameraMovement: 'Low-angle vertical crane rise ascending with Adamu out of the glowing black smoke toward the looming monolith.',
  },
  {
    id: 'sc-ch8-kur-gates',
    chapterLabel: 'Chapters 7–8',
    act: 'Act I',
    title: 'Obsidian Deck Above the Mariana Abyss',
    location: 'Inanna’s biomechanical landing bay opening above Kur’s magma shaft',
    atmosphere: 'Ozone mist mixed with rising crimson sulfur glow from the abyss below',
    summary:
      'Clad in Marduk’s black Imhullu armor and bearing Mušḫuššu’s Fang, Adamu stands with Inanna as the exiled Shepherd God Dumuzi steps from the shadows with his molten cybernetic left arm and lava-dripping scythe.',
    characterIds: ['ozan-adamu', 'inanna', 'dumuzi'],
    characterFormMap: {
      'ozan-adamu': 'adamu-imhullu',
      inanna: 'inanna-regal',
      dumuzi: 'dumuzi-kur',
    },
    recommendedFrameIds: ['ref-obsidian-awakening', 'ref-kur-gods'],
    scenePrompt:
      'Inside the circular opening landing bay of an obsidian ziggurat starship suspended above a glowing crimson magma chasm: towering Inanna with floating zero-gravity silver hair exchanges a heavy tragic gaze with scarred magma-cybernetic Dumuzi holding his lava-dripping double scythe, while armored Adamu stands ready beside them in matte-black cobalt-veined Imhullu armor gripping the glowing blue graviton blade of Mušḫuššu’s Fang.',
    cameraMovement: 'Slow sweeping anamorphic arc circling the three figures as the floor opens onto the burning abyss below.',
  },
  {
    id: 'sc-ch11-anzu',
    chapterLabel: 'Chapter 11',
    act: 'Act I',
    title: 'Wrath of Anzu & The Miniature Black Hole',
    location: 'Innermost Genetic Cavern of Kur beside the lava waterfall',
    atmosphere: 'Blinding lava waterfall, toxic emerald eye beams, fractured gravity ripples',
    summary:
      'With his Imhullu armor melted off by Anzu’s anti-matter blast, Adamu presses both bare hands to the scorching obsidian rock, eyes turning starless black as a trickle of blood slips from his nose and a pinpoint gravitational singularity crushes the gleaming cyber-dragon mid-air.',
    characterIds: ['ozan-adamu', 'anzu-igigi', 'dumuzi'],
    characterFormMap: {
      'ozan-adamu': 'adamu-crater',
      'anzu-igigi': 'anzu-beast',
      dumuzi: 'dumuzi-kur',
    },
    recommendedFrameIds: ['ref-kur-gods', 'ref-obsidian-awakening'],
    scenePrompt:
      'Beside a split molten lava waterfall in a vast subterranean cavern filled with biomechanical clone pods, Adamu kneels with both palms pressed onto dark volcanic stone, cobalt veins flaring and a thin line of blood trailing from his nose as he bends gravity around the colossal gleaming metallic bird-dragon Anzu frozen mid-strike in a shimmering gravitational distortion implosion.',
    cameraMovement: 'Dramatic rapid dolly-in onto Adamu’s hands and eyes, whipping up to Anzu imploding in slow motion.',
  },
  {
    id: 'sc-ch19-bullets',
    chapterLabel: 'Chapter 19',
    act: 'Act I',
    title: 'Violence Turned to Silence on the Coast',
    location: 'Militarized ocean shoreline packed with UN armor & jets',
    atmosphere: 'Salt spray, gunsmoke, sunlit coastal horizon shadowed by obsidian ship',
    summary:
      'Hovering calmly fifty meters above a panicked coastal UN army, Adamu halts thousands of blazing shells and rockets inside a shimmering gravity cushion before letting them chime harmlessly onto the sand before General Alper.',
    characterIds: ['ozan-adamu', 'general-alper'],
    characterFormMap: {
      'ozan-adamu': 'adamu-imhullu',
      'general-alper': 'alper-coastal',
    },
    recommendedFrameIds: ['ref-obsidian-awakening'],
    scenePrompt:
      'Over a smoke-streaked ocean shoreline lined with UN main battle tanks and missile launchers, Adamu floats effortlessly mid-air in matte-black cobalt-veined armor with calm expression while thousands of frozen brass bullets, tracer rounds, and rockets hover suspended in a dense metallic cloud directly before him; below, silver-haired General Alper emerges stunned from the command tank hatch.',
    cameraMovement: 'Slow tracking shot weaving through the frozen mid-air cloud of glittering shells down to General Alper’s shocked face.',
  },
  {
    id: 'sc-ch42-marduk-entry',
    chapterLabel: 'Chapters 42–43',
    act: 'Act II',
    title: 'Echo of the Sun at Derinkuyu’s Gate',
    location: 'Chasm bridge outside Derinkuyu’s cracked circular stone door',
    atmosphere: 'Suffocating sulfur dark shattered by blinding solar-gold storm arrival',
    summary:
      'Seconds before tens of thousands of eyeless Kur Hounds breach Derinkuyu’s acid-cracked stone gate over exhausted Inanna, Dumuzi, and Ningishzida, Rebel Storm God Marduk bursts from the tunnel in mirror-gold Imhullu armor, unleashing intelligent golden lightning.',
    characterIds: ['marduk', 'inanna', 'dumuzi', 'ningishzida'],
    characterFormMap: {
      marduk: 'marduk-storm',
      inanna: 'inanna-derinkuyu-battle',
      dumuzi: 'dumuzi-kur',
      ningishzida: 'ningishzida-sage',
    },
    recommendedFrameIds: ['ref-kur-gods'],
    scenePrompt:
      'On a hundred-meter stone chasm bridge before Derinkuyu’s cracked circular limestone gate swarming with pale eyeless Kur Hounds, towering Rebel Storm God Marduk lands in blazing mirror-gold runic armor slamming his star-core war mace to the stone, sending branching golden-blue lightning arcs across the horde while battered Inanna, kneeling Dumuzi, and robed emerald-serpent sage Ningishzida brace behind him.',
    cameraMovement: 'Low tracking rush behind Marduk’s landing shockwave as golden lightning clears the cavern smoke.',
  },
  {
    id: 'sc-ch46-ozan-name',
    chapterLabel: 'Chapter 46',
    act: 'Act II',
    title: 'A Mortal Name in Derinkuyu’s Dark',
    location: 'Derinkuyu subterranean refuge plaza',
    atmosphere: 'Dim flickering firelight, hushed awe, towering divine luminance',
    summary:
      'Kneeling from her three-meter height to meet Tuğçe’s gaze in the silent refuge, Inanna speaks of the fallen hero "Adamu"—and Tuğçe lifts her chin with tear-streaked pride, answering that his name was Ozan.',
    characterIds: ['inanna', 'tugce', 'marduk', 'dumuzi', 'tan'],
    characterFormMap: {
      inanna: 'inanna-derinkuyu-battle',
      tugce: 'tugce-act1',
      marduk: 'marduk-storm',
      dumuzi: 'dumuzi-kur',
      tan: 'tan-child',
    },
    recommendedFrameIds: ['ref-sirius-sanctuary', 'ref-kur-gods'],
    scenePrompt:
      'Inside the carved tuff-rock sanctuary of Derinkuyu surrounded by awestruck kneeling refugees, three-meter tall Inanna kneels down to eye level before resilient Turkish mother Tuğçe who sits on cold stone cradling infant Beste with three-year-old Tan clinging to her knee; Tuğçe holds her chin high with quiet tearful pride while Marduk dims his golden armor and Dumuzi watches solemnly behind Inanna.',
    cameraMovement: 'Slow emotional dolly-in balancing Inanna’s mythic height with Tuğçe’s unyielding human gaze.',
  },
  {
    id: 'sc-ch63-sirius',
    chapterLabel: 'Chapters 63–65',
    act: 'Act II',
    title: 'Awakening of Sirius at Göbeklitepe',
    location: 'Inner circle of twelve carved T-pillars at Göbeklitepe at night',
    atmosphere: 'Warm torchlight against nocturnal starlight, floating golden limestone dust',
    summary:
      'Stepping straight out of a ten-thousand-year limestone relief, the colossal night-black guardian lion Sirius halts its apocalyptic roar at Tuğçe’s whisper and gently presses its massive head against her shoulder—leaving three mighty gods speechless outside the barrier.',
    characterIds: ['tugce', 'sirius', 'tan', 'beste'],
    characterFormMap: {
      tugce: 'tugce-derinkuyu',
      sirius: 'sirius-lion',
      tan: 'tan-derinkuyu',
      beste: 'beste-derinkuyu',
    },
    recommendedFrameIds: ['ref-sirius-sanctuary'],
    scenePrompt:
      'At night inside the circular carved T-pillar ring of Göbeklitepe dusted with drifting golden stone motes, resilient late-40s mother Tuğçe in an earth-tone wool cloak gently places her hand between the glowing amber-orange eyes of colossal night-black lion Sirius—displaying one stark single white fur tuft dead-center on its black chest—while 21-year-old Tan and 18-year-old Beste watch in quiet awe nearby.',
    cameraMovement: 'Gentle lateral glide capturing the intimate scale contrast between Tuğçe’s hand and the elephant-sized black lion.',
  },
  {
    id: 'sc-ch74-ascension',
    chapterLabel: 'Chapters 73–78',
    act: 'Act II',
    title: 'Swallowing the Apocalypse & Sky-Crystal Dome',
    location: 'Göbeklitepe plateau beneath Enlil’s crimson orbital barrage',
    atmosphere: 'Apocalyptic crimson clouds, blinding white runic energy, crystalline blue shield caustics',
    summary:
      'Clad in Göbeklitepe’s white runic armor, Tan slashes a pitch-black spatial rift mid-air to swallow Enlil’s planet-killing crimson beam whole while Beste’s sky-blue diamond-crystal dome shelters Tuğçe, Sirius, and the three gods.',
    characterIds: ['tan', 'beste', 'enlil-ninurta'],
    characterFormMap: {
      tan: 'tan-ascended',
      beste: 'beste-ascended',
      'enlil-ninurta': 'enlil-flagship',
    },
    recommendedFrameIds: ['ref-gobeklitepe-ascension'],
    scenePrompt:
      'Among the ancient carved T-pillars of Göbeklitepe under a stormy crimson sky filled with descending obsidian dreadnoughts: 21-year-old Tan in radiant pure-white runic energy armor swings his starlight sword to slice a jagged pitch-black dimensional rift swallowing a massive descending crimson plasma beam, while beside him 18-year-old Beste in translucent sky-blue diamond-crystal armor with glowing twin wrist bracers holds aloft a shimmering protective crystal dome.',
    cameraMovement: 'Dynamic hero orbit circling Tan and Beste as the crimson sky beam vanishes into the dark spatial tear.',
  },
  {
    id: 'sc-ch83-dawn',
    chapterLabel: 'Chapters 83–85',
    act: 'Act II',
    title: 'Descent of An & Anu & The Return of Blue Sky',
    location: 'Göbeklitepe at the breaking of a restored golden sunrise',
    atmosphere: 'Parted deep-space galaxy sky giving way to pure azure sunlight and warm dust',
    summary:
      'Twin twelve-meter galaxy-filled silhouettes of primordial gods An and Anu part the heavens to honor Tan’s choice of mercy, banish Enlil, and cleanse the sky—as golden sunlight returns and Sirius shrinks back into a purring black housecat at Tuğçe’s feet.',
    characterIds: ['an-anu', 'tan', 'beste', 'tugce', 'sirius'],
    characterFormMap: {
      'an-anu': 'an-anu-primordial',
      tan: 'tan-ascended',
      beste: 'beste-ascended',
      tugce: 'tugce-derinkuyu',
      sirius: 'sirius-cat',
    },
    recommendedFrameIds: ['ref-gobeklitepe-ascension', 'ref-sirius-sanctuary'],
    scenePrompt:
      'Above the ancient T-pillars of Göbeklitepe, the poisoned red clouds part to reveal two majestic twelve-meter translucent human silhouettes (An and Anu) whose forms are filled entirely with swirling deep-space galaxies and golden star clusters; below, Tan lowers his starlight blade in quiet dignity beside Beste and Tuğçe as the first pure blue sky and golden sunrise wash over the stone circle.',
    cameraMovement: 'Slow majestic tilt from Tan lowering his sword upward to the twelve-meter galactic silhouettes parting the clouds.',
  },
];
