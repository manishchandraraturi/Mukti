export interface StorySceneSpec {
  id: number;
  label: string;
  kicker: string;
  heading: string;
  body: string;
  backdrop: "dark" | "light" | "dawn";
  back: string;
  mid: string;
  front: string;
  overlay: string;
}

export const STORY_FOOTER_NOTE = "Illustrative story. Fictional person. A human always decides.";

export const STORY_SCENES: StorySceneSpec[] = [
  {
    id: 0,
    label: "Cell",
    kicker: "Day after day",
    heading: "721 days in a cell.",
    body: "Ravi (fictional) was arrested for a small offence. He has never been convicted.",
    backdrop: "dark",
    back: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <rect width="800" height="450" fill="#0B1426"/>
      <rect x="0" y="346" width="800" height="104" fill="#14213D"/>
      <line x1="0" y1="346" x2="800" y2="346" stroke="#1B2A41" stroke-width="2"/>
      <!-- Soft moonlight beams (layered solid translucent polygons, no CSS gradients) -->
      <polygon points="562,62 666,62 490,450 220,450" fill="#9FB3D9" opacity="0.11"/>
      <polygon points="576,78 652,78 430,450 278,450" fill="#F4F6FB" opacity="0.06"/>
      <!-- High arched cell window -->
      <path d="M558,158 L558,96 A56,56 0 0 1 670,96 L670,158 Z" fill="#14213D" stroke="#5B6B82" stroke-width="4"/>
      <path d="M566,154 L566,98 A48,48 0 0 1 662,98 L662,154 Z" fill="#9FB3D9" opacity="0.34"/>
      <line x1="590" y1="54" x2="590" y2="156" stroke="#0B1426" stroke-width="5"/>
      <line x1="614" y1="50" x2="614" y2="156" stroke="#0B1426" stroke-width="5"/>
      <line x1="638" y1="54" x2="638" y2="156" stroke="#0B1426" stroke-width="5"/>
      <line x1="564" y1="112" x2="664" y2="112" stroke="#0B1426" stroke-width="4"/>
      <!-- Subtle masonry joints -->
      <g stroke="#1B2A41" stroke-width="1.5" opacity="0.7">
        <line x1="40" y1="90" x2="180" y2="90"/>
        <line x1="40" y1="150" x2="210" y2="150"/>
        <line x1="40" y1="210" x2="170" y2="210"/>
        <line x1="480" y1="240" x2="720" y2="240"/>
        <line x1="510" y1="290" x2="760" y2="290"/>
      </g>
    </svg>`,
    mid: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <!-- Monumental Day counter -->
      <text id="story-day" x="86" y="138" font-family="Source Serif 4, Georgia, serif" font-size="68" font-weight="600" fill="#FFFFFF">Day 1</text>
      <!-- Chalk tally marks drawn on scroll -->
      <g id="story-tally" stroke="#FCA311" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.9">
        <path pathLength="100" d="M90,164 L90,196 M102,164 L102,196 M114,164 L114,196 M126,164 L126,196 M84,190 L134,169"/>
        <path pathLength="100" d="M156,164 L156,196 M168,164 L168,196 M180,164 L180,196 M192,164 L192,196 M150,190 L200,169"/>
        <path pathLength="100" d="M222,164 L222,196 M234,164 L234,196 M246,164 L246,196 M258,164 L258,196 M216,190 L266,169"/>
        <path pathLength="100" d="M288,164 L288,196 M300,164 L300,196 M312,164 L312,196"/>
      </g>
      <!-- Concrete bench -->
      <rect x="292" y="308" width="248" height="22" rx="3" fill="#34465F"/>
      <rect x="314" y="330" width="28" height="58" fill="#1B2A41"/>
      <rect x="492" y="330" width="28" height="58" fill="#1B2A41"/>
      <rect x="292" y="308" width="248" height="4" fill="#9FB3D9" opacity="0.35"/>
      <!-- Sculpted seated editorial silhouette resting head in hand -->
      <g fill="#14213D" stroke="#9FB3D9" stroke-width="1.5" stroke-opacity="0.45">
        <!-- Legs & feet -->
        <path d="M402,296 C432,294 468,296 476,318 L482,386 L450,386 L442,326 L396,326 Z"/>
        <path d="M448,382 L494,382 C500,382 504,388 498,392 L448,392 Z"/>
        <!-- Curved torso & hunched shoulders -->
        <path d="M352,312 C346,268 358,230 390,218 C414,210 434,226 446,256 L458,302 C432,316 382,318 352,312 Z"/>
        <!-- Bent arm resting elbow on knee, hand holding head -->
        <path d="M412,232 C434,242 454,264 462,286 C464,296 452,300 444,292 L430,264 L416,238 Z"/>
        <!-- Sculpted head tilted thoughtfully -->
        <ellipse cx="428" cy="206" rx="22" ry="26" transform="rotate(14 428 206)"/>
      </g>
      <!-- Rim light along back & head -->
      <path d="M446,192 C452,208 446,226 434,234" fill="none" stroke="#9FB3D9" stroke-width="2" opacity="0.65"/>
      <path d="M386,219 C408,210 426,220 438,236" fill="none" stroke="#9FB3D9" stroke-width="1.5" opacity="0.45"/>
    </svg>`,
    front: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <!-- Thick architectural steel cell bars in near 3D plane -->
      <g fill="#0B1426" opacity="0.92">
        <rect x="0" y="0" width="22" height="450"/>
        <rect x="140" y="0" width="20" height="450"/>
        <rect x="280" y="0" width="18" height="450"/>
        <rect x="610" y="0" width="20" height="450"/>
        <rect x="760" y="0" width="40" height="450"/>
        <rect x="0" y="34" width="800" height="12"/>
        <rect x="0" y="408" width="800" height="16"/>
      </g>
      <g fill="#5B6B82" opacity="0.28">
        <rect x="156" y="0" width="3" height="450"/>
        <rect x="294" y="0" width="3" height="450"/>
        <rect x="612" y="0" width="3" height="450"/>
      </g>
    </svg>`,
    overlay: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <rect x="86" y="218" width="150" height="2" fill="#9FB3D9" opacity="0.28"/>
      <text x="86" y="238" font-family="IBM Plex Mono, monospace" font-size="13" fill="#9FB3D9" opacity="0.78">NO CONVICTION ON RECORD</text>
    </svg>`,
  },
  {
    id: 1,
    label: "Rejected",
    kicker: "The court says no",
    heading: "Bail rejected.",
    body: "The date the law set passed months ago. Nobody noticed. Thousands of files are checked by hand.",
    backdrop: "light",
    back: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <rect width="800" height="450" fill="#E9EDF6"/>
      <!-- Neoclassical courtroom fluted columns -->
      <g fill="#D5DCEA">
        <rect x="44" y="36" width="54" height="330"/>
        <rect x="152" y="36" width="54" height="330"/>
        <rect x="594" y="36" width="54" height="330"/>
        <rect x="702" y="36" width="54" height="330"/>
      </g>
      <g stroke="#B4BFD6" stroke-width="2" opacity="0.7">
        <line x1="60" y1="42" x2="60" y2="360"/><line x1="82" y1="42" x2="82" y2="360"/>
        <line x1="168" y1="42" x2="168" y2="360"/><line x1="190" y1="42" x2="190" y2="360"/>
        <line x1="610" y1="42" x2="610" y2="360"/><line x1="632" y1="42" x2="632" y2="360"/>
        <line x1="718" y1="42" x2="718" y2="360"/><line x1="740" y1="42" x2="740" y2="360"/>
      </g>
      <rect x="0" y="366" width="800" height="84" fill="#D5DCEA"/>
      <!-- Architectural scales of justice emblem -->
      <g stroke="#9FB3D9" stroke-width="4" fill="none" stroke-linecap="round">
        <line x1="400" y1="48" x2="400" y2="166"/>
        <line x1="322" y1="84" x2="478" y2="70"/>
        <circle cx="400" cy="48" r="6" fill="#9FB3D9"/>
        <path d="M322,84 L302,130 L342,130 Z"/>
        <path d="M478,70 L458,116 L498,116 Z"/>
      </g>
    </svg>`,
    mid: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <!-- Robed judge silhouette behind elevated bench -->
      <g fill="#1B2A41">
        <ellipse cx="400" cy="148" rx="22" ry="26"/>
        <path d="M342,246 C344,200 368,180 400,180 C432,180 456,200 458,246 Z"/>
      </g>
      <path d="M388,180 L400,206 L412,180 Z" fill="#FFFFFF" opacity="0.9"/>
      <!-- Elevated bench -->
      <rect x="248" y="236" width="304" height="122" rx="6" fill="#1B2A41"/>
      <rect x="240" y="226" width="320" height="18" rx="4" fill="#34465F"/>
      <rect x="266" y="256" width="268" height="82" rx="3" fill="none" stroke="#5B6B82" stroke-width="2" opacity="0.5"/>
      <!-- Animated shockwave ring + wooden/saffron gavel -->
      <circle id="story-ring1" cx="508" cy="218" r="14" fill="none" stroke="#B3202E" stroke-width="3" opacity="0"/>
      <g id="story-gav1" transform="translate(508 214) rotate(-32)">
        <rect x="-10" y="-8" width="96" height="10" rx="5" fill="#5B6B82"/>
        <rect x="-24" y="-22" width="28" height="38" rx="4" fill="#1B2A41"/>
        <rect x="-24" y="-8" width="28" height="10" fill="#FCA311"/>
      </g>
      <!-- Bowed accused silhouette behind wooden dock rail -->
      <g fill="#34465F">
        <ellipse cx="148" cy="252" rx="19" ry="22" transform="rotate(16 148 252)"/>
        <path d="M106,356 C106,304 122,276 150,276 C176,276 190,302 192,356 Z"/>
      </g>
      <rect x="82" y="328" width="142" height="12" rx="3" fill="#5B6B82"/>
      <rect x="92" y="340" width="122" height="58" fill="#1B2A41" opacity="0.88"/>
      <!-- Paper file stacks symbolizing manual backlog -->
      <g fill="#FFFFFF" stroke="#B4BFD6" stroke-width="1.5">
        <rect x="598" y="318" width="76" height="12" rx="1"/>
        <rect x="604" y="304" width="76" height="12" rx="1"/>
        <rect x="596" y="290" width="76" height="12" rx="1"/>
        <rect x="606" y="276" width="76" height="12" rx="1"/>
        <rect x="600" y="262" width="76" height="12" rx="1"/>
      </g>
    </svg>`,
    front: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <rect x="0" y="390" width="800" height="60" fill="#1B2A41" opacity="0.08"/>
    </svg>`,
    overlay: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <g id="story-stR" transform="translate(400 225) rotate(-11)">
        <rect x="-152" y="-44" width="304" height="88" rx="10" fill="#FBE6E8" stroke="#B3202E" stroke-width="6"/>
        <rect x="-140" y="-33" width="280" height="66" rx="6" fill="none" stroke="#B3202E" stroke-width="2" opacity="0.7"/>
        <text x="0" y="13" text-anchor="middle" font-family="IBM Plex Sans, system-ui, sans-serif" font-size="33" font-weight="700" letter-spacing="2" fill="#B3202E">BAIL REJECTED</text>
      </g>
    </svg>`,
  },
  {
    id: 2,
    label: "Reads order",
    kicker: "Then someone opens Mukti",
    heading: "It reads the order.",
    body: "Mukti finds the offence and the dates, applies Section 479 and shows its working: eligible since 10 Jan 2026, 356 days overdue.",
    backdrop: "light",
    back: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <rect width="800" height="450" fill="#F4F6FB"/>
      <circle cx="130" cy="96" r="130" fill="#9FB3D9" opacity="0.24"/>
      <circle cx="690" cy="360" r="150" fill="#FCA311" opacity="0.14"/>
      <rect x="78" y="64" width="644" height="332" rx="14" fill="#1B2A41" opacity="0.06"/>
    </svg>`,
    mid: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <!-- Floating Mukti application window -->
      <rect x="66" y="54" width="668" height="332" rx="12" fill="#FFFFFF" stroke="#D5DCEA" stroke-width="2"/>
      <!-- Window topbar -->
      <rect x="66" y="54" width="668" height="40" rx="12" fill="#E9EDF6"/>
      <rect x="66" y="82" width="668" height="12" fill="#E9EDF6"/>
      <circle cx="92" cy="74" r="5" fill="#B4BFD6"/>
      <circle cx="109" cy="74" r="5" fill="#B4BFD6"/>
      <circle cx="126" cy="74" r="5" fill="#FCA311"/>
      <text x="150" y="79" font-family="Source Serif 4, Georgia, serif" font-size="15" font-weight="600" fill="#1B2A41">Mukti — New Analysis</text>
      <!-- Left pane: court order page -->
      <rect x="92" y="114" width="276" height="246" rx="8" fill="#F4F6FB" stroke="#D5DCEA" stroke-width="1.5"/>
      <text x="112" y="138" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="500" fill="#5B6B82">ORDER_EXCERPT.PDF</text>
      <rect x="112" y="152" width="180" height="8" rx="4" fill="#D5DCEA"/>
      <rect x="112" y="168" width="218" height="8" rx="4" fill="#D5DCEA"/>
      <!-- 3 Highlighted evidence spans -->
      <rect id="story-h1" x="108" y="190" width="236" height="24" rx="4" fill="#FFF1D6" stroke="#FCA311" stroke-width="1.5" opacity="0.25"/>
      <text x="116" y="206" font-family="IBM Plex Mono, monospace" font-size="12" fill="#1B2A41">Section 379 IPC (theft)</text>
      <rect id="story-h2" x="108" y="226" width="236" height="24" rx="4" fill="#FFF1D6" stroke="#FCA311" stroke-width="1.5" opacity="0.25"/>
      <text x="116" y="242" font-family="IBM Plex Mono, monospace" font-size="12" fill="#1B2A41">Arrested: 10 Jan 2025</text>
      <rect id="story-h3" x="108" y="262" width="236" height="24" rx="4" fill="#FFF1D6" stroke="#FCA311" stroke-width="1.5" opacity="0.25"/>
      <text x="116" y="278" font-family="IBM Plex Mono, monospace" font-size="12" fill="#1B2A41">First-time offender: Yes</text>
      <rect x="112" y="302" width="194" height="8" rx="4" fill="#D5DCEA"/>
      <rect x="112" y="318" width="160" height="8" rx="4" fill="#D5DCEA"/>
      <!-- Saffron laser scanner bar -->
      <rect id="story-scan" x="92" y="140" width="276" height="4" rx="2" fill="#FCA311" opacity="0.95"/>
      <!-- Right pane: DetentionTimeline -->
      <text x="398" y="138" font-family="Source Serif 4, Georgia, serif" font-size="22" font-weight="600" fill="#1B2A41">Section 479 date</text>
      <text x="398" y="160" font-family="IBM Plex Mono, monospace" font-size="12" fill="#5B6B82">Max term: 3 years (1,095 days)</text>
      <!-- Track background -->
      <rect x="398" y="206" width="304" height="22" rx="6" fill="#E9EDF6" stroke="#B4BFD6" stroke-width="1.5"/>
      <!-- Animated filled bar -->
      <rect id="story-bar" x="398" y="206" width="20" height="22" rx="6" fill="#1B2A41"/>
      <!-- 1/3 saffron active threshold tick -->
      <line x1="499" y1="194" x2="499" y2="238" stroke="#FCA311" stroke-width="4" stroke-linecap="round"/>
      <text x="499" y="186" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" font-weight="600" fill="#1B2A41">1/3</text>
      <!-- 1/2 tick -->
      <line x1="550" y1="198" x2="550" y2="234" stroke="#5B6B82" stroke-width="2"/>
      <text x="550" y="186" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#5B6B82">1/2</text>
      <!-- End label -->
      <text x="702" y="248" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="11" fill="#5B6B82">max term</text>
      <text x="398" y="248" font-family="IBM Plex Mono, monospace" font-size="11" fill="#5B6B82">10 Jan 2025</text>
      <!-- Animated today marker -->
      <g id="story-td" transform="translate(612 0)">
        <line x1="0" y1="196" x2="0" y2="238" stroke="#B3202E" stroke-width="2.5"/>
        <circle cx="0" cy="196" r="4" fill="#B3202E"/>
        <text x="0" y="264" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600" fill="#B3202E">TODAY</text>
      </g>
    </svg>`,
    front: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <!-- Floating 3D result pills -->
      <g id="story-pl">
        <rect x="398" y="286" width="218" height="34" rx="17" fill="#E3F4F1" stroke="#1B6F66" stroke-width="1.5"/>
        <text x="507" y="308" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#1B6F66">Eligible since 10 Jan 2026</text>
        <rect x="398" y="330" width="174" height="34" rx="17" fill="#FBE6E8" stroke="#B3202E" stroke-width="1.5"/>
        <text x="485" y="352" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#B3202E">356 days overdue</text>
      </g>
    </svg>`,
    overlay: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <!-- Sleek saffron lens / reticle -->
      <g id="story-mag" transform="translate(170 202)">
        <circle cx="0" cy="0" r="28" fill="#FFF1D6" opacity="0.22" stroke="#FCA311" stroke-width="4"/>
        <line x1="20" y1="20" x2="40" y2="40" stroke="#1B2A41" stroke-width="6" stroke-linecap="round"/>
      </g>
    </svg>`,
  },
  {
    id: 3,
    label: "Draft",
    kicker: "Proof, not a verdict",
    heading: "A draft goes to a human.",
    body: "Mukti drafts the Section 479(3) application. The Jail Superintendent files it. The court decides.",
    backdrop: "light",
    back: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <rect width="800" height="450" fill="#F4F6FB"/>
      <rect x="0" y="350" width="800" height="100" fill="#E9EDF6"/>
      <!-- Connecting dashed arc across depth planes -->
      <path d="M188,244 C312,130 488,130 612,244" fill="none" stroke="#9FB3D9" stroke-width="3" stroke-dasharray="8 8"/>
      <!-- Grand pillared Courthouse facade on right -->
      <g fill="#FFFFFF" stroke="#B4BFD6" stroke-width="2">
        <polygon points="560,180 656,118 752,180"/>
        <rect x="572" y="180" width="168" height="170"/>
      </g>
      <g fill="#D5DCEA">
        <rect x="590" y="196" width="18" height="142"/>
        <rect x="626" y="196" width="18" height="142"/>
        <rect x="662" y="196" width="18" height="142"/>
        <rect x="698" y="196" width="18" height="142"/>
      </g>
      <rect x="556" y="338" width="200" height="12" rx="2" fill="#B4BFD6"/>
      <text x="656" y="168" text-anchor="middle" font-family="IBM Plex Sans, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.5" fill="#1B2A41">COURT</text>
    </svg>`,
    mid: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <!-- Jail Superintendent silhouette (peaked cap, uniform shoulders, folder) -->
      <g fill="#1B2A41">
        <!-- Peaked cap -->
        <path d="M108,162 C118,144 166,144 176,162 L182,172 L102,172 Z"/>
        <rect x="108" y="170" width="68" height="6" rx="2" fill="#FCA311"/>
        <!-- Head -->
        <ellipse cx="142" cy="196" rx="20" ry="23"/>
        <!-- Uniform shoulders & torso -->
        <path d="M84,350 C86,268 106,230 142,230 C178,230 198,268 200,350 Z"/>
        <!-- Epaulettes -->
        <rect x="96" y="238" width="24" height="6" rx="2" fill="#FCA311"/>
        <rect x="164" y="238" width="24" height="6" rx="2" fill="#FCA311"/>
      </g>
      <!-- Folder held at chest -->
      <rect x="150" y="268" width="44" height="54" rx="4" fill="#9FB3D9" stroke="#FFFFFF" stroke-width="2"/>
      <text x="142" y="382" text-anchor="middle" font-family="IBM Plex Sans, system-ui, sans-serif" font-size="12" font-weight="600" fill="#34465F">Jail Superintendent</text>
      <text x="656" y="382" text-anchor="middle" font-family="IBM Plex Sans, system-ui, sans-serif" font-size="12" font-weight="600" fill="#34465F">Sessions Court</text>
    </svg>`,
    front: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <!-- Elevated 3D A4 legal application card that signs & glides -->
      <g id="story-ap" transform="translate(296 92)">
        <rect x="10" y="14" width="208" height="268" rx="10" fill="#1B2A41" opacity="0.12"/>
        <rect x="0" y="0" width="208" height="268" rx="10" fill="#FFFFFF" stroke="#B4BFD6" stroke-width="2"/>
        <rect x="0" y="0" width="208" height="8" rx="4" fill="#FCA311"/>
        <text x="104" y="36" text-anchor="middle" font-family="IBM Plex Sans, system-ui, sans-serif" font-size="11" font-weight="700" letter-spacing="1.6" fill="#5B6B82">APPLICATION</text>
        <text x="104" y="60" text-anchor="middle" font-family="Source Serif 4, Georgia, serif" font-size="17" font-weight="600" fill="#1B2A41">Section 479(3) BNSS</text>
        <line x1="22" y1="76" x2="186" y2="76" stroke="#D5DCEA" stroke-width="1.5"/>
        <rect x="22" y="92" width="140" height="7" rx="3" fill="#E9EDF6"/>
        <rect x="22" y="108" width="164" height="7" rx="3" fill="#E9EDF6"/>
        <rect x="22" y="124" width="152" height="7" rx="3" fill="#E9EDF6"/>
        <rect x="22" y="140" width="126" height="7" rx="3" fill="#E9EDF6"/>
        <!-- Rotated translucent DRAFT stamp -->
        <g transform="translate(110 176) rotate(-14)">
          <rect x="-50" y="-18" width="100" height="36" rx="6" fill="#FFF1D6" stroke="#FCA311" stroke-width="2.5" opacity="0.88"/>
          <text x="0" y="6" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" letter-spacing="2" fill="#E08E00">DRAFT</text>
        </g>
        <!-- Animated calligraphic signature path -->
        <line x1="26" y1="238" x2="182" y2="238" stroke="#B4BFD6" stroke-width="1.5"/>
        <path id="story-sig" pathLength="100" d="M32,230 C44,204 54,240 66,222 C76,208 82,234 94,224 C106,214 114,230 130,226 C144,222 156,226 172,220" fill="none" stroke="#1B2A41" stroke-width="3" stroke-linecap="round"/>
        <text x="104" y="254" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="#5B6B82">HUMAN SIGNATURE REQUIRED</text>
      </g>
    </svg>`,
    overlay: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true"></svg>`,
  },
  {
    id: 4,
    label: "Released",
    kicker: "The court looks again",
    heading: "Released on bond.",
    body: "In this story the court grants release. Mukti never decides: it makes the date impossible to miss.",
    backdrop: "light",
    back: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <rect width="800" height="450" fill="#E3F4F1"/>
      <g fill="#FFFFFF" opacity="0.55">
        <rect x="44" y="36" width="54" height="330"/>
        <rect x="152" y="36" width="54" height="330"/>
        <rect x="594" y="36" width="54" height="330"/>
        <rect x="702" y="36" width="54" height="330"/>
      </g>
      <rect x="0" y="366" width="800" height="84" fill="#D5DCEA"/>
      <!-- Balanced scales of justice -->
      <g stroke="#1B6F66" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.72">
        <line x1="400" y1="48" x2="400" y2="162"/>
        <line x1="322" y1="78" x2="478" y2="78"/>
        <circle cx="400" cy="48" r="6" fill="#1B6F66"/>
        <path d="M322,78 L302,124 L342,124 Z"/>
        <path d="M478,78 L458,124 L498,124 Z"/>
      </g>
    </svg>`,
    mid: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <!-- Judge silhouette -->
      <g fill="#1B2A41">
        <ellipse cx="400" cy="148" rx="22" ry="26"/>
        <path d="M342,246 C344,200 368,180 400,180 C432,180 456,200 458,246 Z"/>
      </g>
      <path d="M388,180 L400,206 L412,180 Z" fill="#FFFFFF" opacity="0.95"/>
      <!-- Court bench -->
      <rect x="248" y="236" width="304" height="122" rx="6" fill="#1B2A41"/>
      <rect x="240" y="226" width="320" height="18" rx="4" fill="#34465F"/>
      <!-- Confirmation ring & gavel -->
      <circle id="story-ring2" cx="508" cy="218" r="14" fill="none" stroke="#1B6F66" stroke-width="3" opacity="0"/>
      <g id="story-gav2" transform="translate(508 214) rotate(-26)">
        <rect x="-10" y="-8" width="96" height="10" rx="5" fill="#5B6B82"/>
        <rect x="-24" y="-22" width="28" height="38" rx="4" fill="#1B2A41"/>
        <rect x="-24" y="-8" width="28" height="10" fill="#FCA311"/>
      </g>
      <!-- Accused standing tall and upright behind dock -->
      <g fill="#1B6F66">
        <ellipse cx="148" cy="214" rx="20" ry="24"/>
        <path d="M104,356 C106,274 122,244 148,244 C174,244 190,274 192,356 Z"/>
      </g>
      <rect x="82" y="328" width="142" height="12" rx="3" fill="#5B6B82"/>
      <rect x="92" y="340" width="122" height="58" fill="#1B2A41" opacity="0.88"/>
    </svg>`,
    front: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <rect x="0" y="390" width="800" height="60" fill="#1B6F66" opacity="0.08"/>
    </svg>`,
    overlay: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <g id="story-stG" transform="translate(400 225) rotate(-7)">
        <rect x="-176" y="-44" width="352" height="88" rx="10" fill="#FFFFFF" stroke="#1B6F66" stroke-width="6"/>
        <rect x="-164" y="-33" width="328" height="66" rx="6" fill="none" stroke="#1B6F66" stroke-width="2" opacity="0.65"/>
        <text x="0" y="12" text-anchor="middle" font-family="IBM Plex Sans, system-ui, sans-serif" font-size="30" font-weight="700" letter-spacing="1.8" fill="#1B6F66">RELEASED ON BOND</text>
      </g>
    </svg>`,
  },
  {
    id: 5,
    label: "Freedom",
    kicker: "Freedom the law already gave",
    heading: "Mukti",
    body: "Undertrial Release Radar. Finding the freedom the law already gave.",
    backdrop: "dawn",
    back: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <rect width="800" height="450" fill="#FFF1D6"/>
      <!-- Concentric solid-opacity dawn halo circles (no CSS gradients) -->
      <g id="story-halo">
        <circle cx="400" cy="284" r="240" fill="#FFD166" opacity="0.20"/>
        <circle cx="400" cy="284" r="180" fill="#FFD166" opacity="0.28"/>
        <circle cx="400" cy="284" r="126" fill="#FCA311" opacity="0.26"/>
      </g>
      <circle id="story-sun" cx="400" cy="296" r="76" fill="#FCA311"/>
      <!-- Layered architectural city skyline silhouette -->
      <path d="M0,330 L0,292 L58,292 L58,264 L112,264 L112,302 L162,302 L162,250 L214,250 L214,330 Z" fill="#D5DCEA"/>
      <path d="M586,330 L586,256 L640,256 L640,298 L692,298 L692,272 L750,272 L750,308 L800,308 L800,330 Z" fill="#D5DCEA"/>
      <rect x="0" y="330" width="800" height="120" fill="#E9EDF6"/>
    </svg>`,
    mid: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <!-- Monumental arched prison gateway wall -->
      <path d="M180,350 L180,140 L620,140 L620,350 L504,350 L504,244 A104,104 0 0 0 296,244 L296,350 Z" fill="#1B2A41"/>
      <path d="M296,244 A104,104 0 0 1 504,244" fill="none" stroke="#FCA311" stroke-width="5"/>
      <!-- Stone parapet -->
      <rect x="170" y="128" width="460" height="18" rx="3" fill="#34465F"/>
      <!-- Pathway leading out into daylight -->
      <polygon points="316,350 484,350 568,450 232,450" fill="#FFFFFF" opacity="0.88"/>
      <!-- Striding silhouette walking forward -->
      <g id="story-walk" fill="#0B1426" transform="translate(400 284)">
        <ellipse cx="0" cy="-38" rx="14" ry="17"/>
        <path d="M-20,-14 C-18,-22 18,-22 20,-14 L24,26 L10,26 L18,68 L4,68 L0,28 L-8,68 L-22,68 L-12,26 L-24,26 Z"/>
      </g>
    </svg>`,
    front: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <!-- Two separate 3D hinged iron gate leaves -->
      <g id="story-gate-l">
        <path d="M298,350 L298,244 A102,102 0 0 1 400,142 L400,350 Z" fill="#0B1426" opacity="0.9"/>
        <g stroke="#5B6B82" stroke-width="4">
          <line x1="322" y1="184" x2="322" y2="346"/>
          <line x1="348" y1="158" x2="348" y2="346"/>
          <line x1="374" y1="146" x2="374" y2="346"/>
          <line x1="298" y1="264" x2="400" y2="264"/>
        </g>
      </g>
      <g id="story-gate-r">
        <path d="M400,350 L400,142 A102,102 0 0 1 502,244 L502,350 Z" fill="#0B1426" opacity="0.9"/>
        <g stroke="#5B6B82" stroke-width="4">
          <line x1="426" y1="146" x2="426" y2="346"/>
          <line x1="452" y1="158" x2="452" y2="346"/>
          <line x1="478" y1="184" x2="478" y2="346"/>
          <line x1="400" y1="264" x2="502" y2="264"/>
        </g>
      </g>
    </svg>`,
    overlay: `<svg viewBox="0 0 800 450" class="story-svg" aria-hidden="true">
      <!-- Three soaring bird silhouettes -->
      <g id="story-bird" fill="none" stroke="#1B2A41" stroke-width="3.5" stroke-linecap="round">
        <path d="M350,96 C362,82 374,82 384,96 C394,82 406,82 418,96"/>
        <path d="M446,72 C454,62 462,62 470,72 C478,62 486,62 494,72"/>
        <path d="M302,126 C310,118 318,118 326,126 C334,118 342,118 350,126"/>
      </g>
    </svg>`,
  },
];
