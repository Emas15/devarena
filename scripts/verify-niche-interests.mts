import {
  INTEREST_CATEGORIES,
  INTEREST_KEYWORDS,
  INTEREST_SUBREDDITS,
  INTEREST_YOUTUBE_CHANNELS,
  INTEREST_YOUTUBE_QUERIES,
} from "../src/lib/constants.ts";
import {
  inferTopics,
  keepInterestMatched,
} from "../src/lib/adapters/base.ts";
import {
  filterItemsByTopic,
  scoreInterestChip,
} from "../src/lib/interest-match.ts";
import type { ContentItem } from "../src/lib/types.ts";

const slugs = INTEREST_CATEGORIES.flatMap((c) =>
  c.interests.map((i) => i.slug),
);

const report = {
  catalog: slugs.length,
  missingKw: slugs.filter((s) => !INTEREST_KEYWORDS[s]),
  missingSub: slugs.filter((s) => !INTEREST_SUBREDDITS[s]),
  missingQ: slugs.filter((s) => !INTEREST_YOUTUBE_QUERIES[s]),
  missingCh: slugs.filter((s) => !INTEREST_YOUTUBE_CHANNELS[s]),
};
console.log(JSON.stringify(report, null, 2));

const niche = "penetration-testing";
const items = [
  {
    id: "1",
    title: "OWASP Top 10 walkthrough for web apps",
    topics: ["application-security"],
    tags: ["owasp"],
    description: "",
    body_preview: "",
    source: "devto",
    content_type: "article",
  },
  {
    id: "2",
    title: "Metasploit pentest lab basics",
    topics: ["penetration-testing"],
    tags: ["r/AskNetsec"],
    description: "nmap scan",
    body_preview: "",
    source: "reddit",
    content_type: "reddit",
  },
  {
    id: "3",
    title: "React hooks tutorial",
    topics: ["frontend-development"],
    tags: ["react"],
    description: "",
    body_preview: "",
    source: "youtube",
    content_type: "youtube",
  },
] as ContentItem[];

console.log(
  "scores",
  items.map((i) => ({ t: i.title, score: scoreInterestChip(i, niche) })),
);
console.log(
  "filtered",
  filterItemsByTopic(items, niche).map((i) => i.title),
);
console.log(
  "infer",
  inferTopics(["Metasploit nmap penetration test"], [niche]),
);
console.log(
  "keep",
  keepInterestMatched(
    { title: "Metasploit nmap penetration test", topics: [niche], tags: [] },
    [niche],
  ),
);
console.log(
  "reject",
  keepInterestMatched(
    {
      title: "React hooks tutorial",
      topics: ["frontend-development"],
      tags: [],
    },
    [niche],
  ),
);

const ok =
  report.missingKw.length === 0 &&
  report.missingSub.length === 0 &&
  report.missingQ.length === 0 &&
  report.missingCh.length === 0 &&
  filterItemsByTopic(items, niche).length === 1 &&
  filterItemsByTopic(items, niche)[0]?.title.includes("Metasploit");

console.log(ok ? "VERIFY_OK" : "VERIFY_FAIL");
process.exit(ok ? 0 : 1);
