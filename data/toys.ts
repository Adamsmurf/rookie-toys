// The whole site is driven by this one file. Add an entry, get a card and a
// detail page. Blurbs are short editorial summaries; every claim that matters
// should end up backed by a link in `evidence` as the archive grows.

export type Region = "US" | "JP" | "EU";

export type ToyStatus = "confirmed" | "under-research" | "disputed";

export interface Toy {
  slug: string;
  character: string;
  franchise: string;
  toyLine: string;
  manufacturer: string;
  year: number;
  region: Region;
  status: ToyStatus;
  /** Optional. Either "/images/<file>.jpg" (file dropped into public/images)
   *  or a full https:// URL. Missing → styled placeholder card. */
  image?: string;
  /** 1–3 sentence editorial summary shown on the detail page. */
  blurb: string;
  /** Open questions, caveats, JP/US context. */
  notes?: string;
  evidence?: { label: string; url: string }[];
  /** Slugs of other entries worth cross-linking (JP/US pairs, mold siblings). */
  related?: string[];
}

export const toys: Toy[] = [
  {
    slug: "mickey-mouse-charlotte-clark-1930",
    character: "Mickey Mouse",
    franchise: "Disney",
    toyLine: "Charlotte Clark dolls",
    manufacturer: "Charlotte Clark / George Borgfeldt",
    year: 1930,
    region: "US",
    status: "confirmed",
    blurb:
      "Mickey debuted in 1928 (Steamboat Willie), but his first toy came two years later: seamstress Charlotte Clark sewed the first licensed Mickey doll after Disney saw her homemade pattern, and it went into national distribution via George Borgfeldt.",
    notes:
      "Rule reminder: unlicensed Mickey merchandise existed in 1928–1930; the cutoff rule is licensed, mass-market, character product.",
    evidence: [
      { label: "Mickey Mouse — Wikipedia", url: "https://en.wikipedia.org/wiki/Mickey_Mouse" },
    ],
  },
  {
    slug: "diaclone-battle-convoy-1983",
    character: "Battle Convoy",
    franchise: "Diaclone",
    toyLine: "Diaclone",
    manufacturer: "Takara",
    year: 1983,
    region: "JP",
    status: "confirmed",
    blurb:
      "Takara's Diaclone 'Battle Convoy' (1983) is the mold that became Optimus Prime. Hasbro licensed the Diaclone/Microman tooling and launched it in 1984 under a brand-new name — the toy is a year older than the character.",
    notes:
      "Textbook JP/US rookie case: same mold, two markets, two identities. The character's rookie toy is 1984; the mold's rookie toy is 1983.",
    evidence: [
      { label: "Diaclone — Wikipedia", url: "https://en.wikipedia.org/wiki/Diaclone" },
      { label: "Diaclone — TFWiki", url: "https://tfwiki.net/wiki/Diaclone" },
    ],
    related: ["optimus-prime-hasbro-1984"],
  },
  {
    slug: "optimus-prime-hasbro-1984",
    character: "Optimus Prime",
    franchise: "Transformers",
    toyLine: "Transformers G1",
    manufacturer: "Hasbro",
    year: 1984,
    region: "US",
    status: "confirmed",
    blurb:
      "Hasbro's 1984 Optimus Prime rebranded Takara's Diaclone Battle Convoy for a Western audience, paired with the new Transformers fiction. The character was invented for the US line — the molds came from Japan.",
    notes:
      "This entry and the 1983 Diaclone entry are the same object with different identities; both belong in the archive.",
    evidence: [
      { label: "Optimus Prime — TFWiki", url: "https://tfwiki.net/wiki/Optimus_Prime_(G1)" },
      { label: "Optimus Prime — Wikipedia", url: "https://en.wikipedia.org/wiki/Optimus_Prime" },
    ],
    related: ["diaclone-battle-convoy-1983"],
  },
  {
    slug: "lion-o-ljn-1985",
    character: "Lion-O",
    franchise: "ThunderCats",
    toyLine: "ThunderCats (LJN)",
    manufacturer: "LJN",
    year: 1985,
    region: "US",
    status: "confirmed",
    blurb:
      "LJN's 1985 wave launched alongside the Rankin/Bass series, with 8-inch figures built around action features like Lion-O's extendable Sword of Omens. Clean case: character and toy arrived the same year.",
    evidence: [
      { label: "ThunderCats — Wikipedia", url: "https://en.wikipedia.org/wiki/ThunderCats" },
    ],
  },
  {
    slug: "quicksilver-kenner-1986",
    character: "Quicksilver",
    franchise: "SilverHawks",
    toyLine: "SilverHawks (Kenner)",
    manufacturer: "Kenner",
    year: 1986,
    region: "US",
    status: "confirmed",
    blurb:
      "Kenner's 1986 SilverHawks line followed the post-ThunderCats space-hero formula. Quicksilver led the first wave; character and toy debuted together.",
    evidence: [
      { label: "SilverHawks — Wikipedia", url: "https://en.wikipedia.org/wiki/SilverHawks" },
    ],
  },
  {
    slug: "leonardo-playmates-1988",
    character: "Leonardo",
    franchise: "Teenage Mutant Ninja Turtles",
    toyLine: "TMNT (Playmates)",
    manufacturer: "Playmates",
    year: 1988,
    region: "US",
    status: "confirmed",
    blurb:
      "The Turtles first appeared in Mirage Comics in 1984, but their rookie toy is Playmates' 1988 line — a four-year gap that became one of the most successful toy programs of the decade.",
    notes:
      "Good example of the rule biting: 'first appearance' (1984 comic) and 'rookie toy' (1988) are far apart, and both dates matter.",
    evidence: [
      {
        label: "Teenage Mutant Ninja Turtles — Wikipedia",
        url: "https://en.wikipedia.org/wiki/Teenage_Mutant_Ninja_Turtles",
      },
    ],
  },
  {
    slug: "daizyuzin-bandai-1992",
    character: "Daizyuzin (Zyuranger Megazord)",
    franchise: "Super Sentai (Zyuranger)",
    toyLine: "Kyōryū Sentai Zyuranger",
    manufacturer: "Bandai",
    year: 1992,
    region: "JP",
    status: "under-research",
    blurb:
      "Daizyuzin is the Tyrannosaurus mecha whose mold crossed the Pacific to become the Mighty Morphin Megazord in 1993. If the Japanese Zyuranger toys hit retail in 1992, this design's rookie predates Power Rangers itself.",
    notes:
      "OPEN QUESTIONS: exact 1992 retail dates for the Zyuranger toy line; which items were sold vs. catalog-only; whether any MMPR-only items existed before the Japanese equivalents. Close this case or keep it open — that's the site's job.",
    evidence: [
      {
        label: "Kyōryū Sentai Zyuranger — Wikipedia",
        url: "https://en.wikipedia.org/wiki/Ky%C5%8Dry%C5%AB_Sentai_Zyuranger",
      },
    ],
    related: ["mmpr-red-ranger-bandai-1993"],
  },
  {
    slug: "mmpr-red-ranger-bandai-1993",
    character: "Jason (Red Ranger)",
    franchise: "Power Rangers",
    toyLine: "Mighty Morphin Power Rangers",
    manufacturer: "Bandai America",
    year: 1993,
    region: "US",
    status: "confirmed",
    blurb:
      "Bandai America's 1993 Mighty Morphin line is the Red Ranger's rookie toy in the West — and most of it was re-tooled from Bandai Japan's 1992 Zyuranger molds.",
    notes:
      "The JP/US pattern again: US release dates are the character's rookie, Japanese mold dates often come earlier.",
    evidence: [
      {
        label: "Mighty Morphin Power Rangers — Wikipedia",
        url: "https://en.wikipedia.org/wiki/Mighty_Morphin_Power_Rangers",
      },
    ],
    related: ["daizyuzin-bandai-1992"],
  },
  {
    slug: "ben-tennyson-bandai-2006",
    character: "Ben Tennyson",
    franchise: "Ben 10",
    toyLine: "Ben 10 (Bandai)",
    manufacturer: "Bandai",
    year: 2006,
    region: "US",
    status: "confirmed",
    blurb:
      "Bandai's inaugural Ben 10 line shipped in 2006, the year after the show premiered on Cartoon Network (December 2005). Early waves included Heatblast, Four Arms, XLR8, and Diamondhead alongside Ben himself.",
    evidence: [
      {
        label: "Ben 10 (2005 TV series) — Wikipedia",
        url: "https://en.wikipedia.org/wiki/Ben_10_(2005_TV_series)",
      },
    ],
  },
];

export const statusLabels: Record<ToyStatus, string> = {
  confirmed: "Confirmed",
  "under-research": "Under research",
  disputed: "Disputed",
};
