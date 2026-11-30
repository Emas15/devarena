/**
 * Built-in Substack newsletters, grouped by the interests they serve.
 *
 * Plain TypeScript with no imports, so scripts can load it directly:
 *   node --use-system-ca scripts/check-substack-feeds.mjs   (are they still alive?)
 *
 * `topics` — what the newsletter is about. Every post gets these tags.
 * `also`   — interests it regularly touches. The feed is fetched for these
 *            too, but a post is only tagged when its title or subtitle says so.
 *
 * Every feed here was checked on 2026-11-30: real Substack, responding, and
 * posted within the last 120 days. Extra feeds can still be added through the
 * SUBSTACK_FEEDS environment variable.
 */
export type SubstackFeed = {
  url: string;
  name: string;
  topics: string[];
  also?: string[];
};

export const SUBSTACK_FEED_CATALOG: SubstackFeed[] = [
  // --- Software engineering, architecture, productivity
  {
    url: "https://newsletter.pragmaticengineer.com/feed",
    name: "The Pragmatic Engineer",
    topics: ["backend-development", "full-stack-development", "software-architecture"],
    also: ["developer-productivity", "artificial-intelligence", "ai-engineering", "system-design", "emerging-technologies"],
  },
  {
    url: "https://newsletter.techworld-with-milan.com/feed",
    name: "Tech World With Milan",
    topics: ["software-architecture", "backend-development"],
    also: ["system-design", "developer-productivity", "full-stack-development", "artificial-intelligence"],
  },
  {
    url: "https://read.engineerscodex.com/feed",
    name: "Engineer's Codex",
    topics: ["backend-development", "full-stack-development"],
    also: ["software-architecture", "developer-productivity", "system-design", "artificial-intelligence"],
  },
  {
    url: "https://refactoring.fm/feed",
    name: "Refactoring",
    topics: ["developer-productivity"],
    also: ["software-architecture", "backend-development", "artificial-intelligence"],
  },
  {
    url: "https://newsletter.getdx.com/feed",
    name: "Engineering Enablement",
    topics: ["developer-productivity"],
    also: ["platform-engineering", "artificial-intelligence"],
  },
  {
    url: "https://addyo.substack.com/feed",
    name: "Elevate",
    topics: ["developer-productivity"],
    also: ["frontend-development", "ai-engineering", "artificial-intelligence"],
  },
  {
    url: "https://registerspill.thorstenball.com/feed",
    name: "Register Spill",
    topics: ["developer-productivity"],
    also: ["computer-science", "artificial-intelligence"],
  },
  {
    url: "https://tidyfirst.substack.com/feed",
    name: "Software Design: Tidy First?",
    topics: ["software-architecture"],
    also: ["developer-productivity"],
  },
  {
    url: "https://craftbettersoftware.com/feed",
    name: "Craft Better Software",
    topics: ["software-architecture"],
    also: ["developer-productivity", "ai-engineering"],
  },
  {
    url: "https://www.architecture-weekly.com/feed",
    name: "Architecture Weekly",
    topics: ["software-architecture"],
    also: ["distributed-systems", "database-systems", "backend-development"],
  },
  {
    url: "https://deepengineering.substack.com/feed",
    name: "Packt Deep Engineering",
    topics: ["software-architecture"],
    also: ["backend-development", "distributed-systems", "system-design", "ai-engineering"],
  },
  {
    url: "https://codingchallenges.substack.com/feed",
    name: "Coding Challenges",
    topics: ["full-stack-development", "computer-science"],
    also: ["backend-development", "algorithms-and-data-structures"],
  },

  // --- System design, distributed systems, algorithms, computer science
  {
    url: "https://blog.bytebytego.com/feed",
    name: "ByteByteGo",
    topics: ["system-design", "backend-development"],
    also: ["distributed-systems", "database-systems", "software-architecture", "artificial-intelligence"],
  },
  {
    url: "https://newsletter.systemdesign.one/feed",
    name: "The System Design Newsletter",
    topics: ["system-design", "distributed-systems"],
    also: ["backend-development", "database-systems"],
  },
  {
    url: "https://newsletter.systemdesignclassroom.com/feed",
    name: "System Design Classroom",
    topics: ["system-design", "backend-development"],
    also: ["distributed-systems", "software-architecture", "database-systems"],
  },
  {
    url: "https://bytesizeddesign.substack.com/feed",
    name: "Byte-Sized Design",
    topics: ["system-design", "distributed-systems"],
    also: ["backend-development", "database-systems"],
  },
  {
    url: "https://blog.levelupcoding.com/feed",
    name: "Level Up Coding",
    topics: ["system-design"],
    also: ["backend-development", "computer-science", "devops", "distributed-systems"],
  },
  {
    url: "https://blog.algomaster.io/feed",
    name: "AlgoMaster",
    topics: ["algorithms-and-data-structures", "system-design"],
    also: ["backend-development"],
  },
  {
    url: "https://newsletter.francofernando.com/feed",
    name: "The Polymathic Engineer",
    topics: ["algorithms-and-data-structures", "computer-science"],
    also: ["distributed-systems", "system-design", "backend-development"],
  },
  {
    url: "https://www.thecoder.cafe/feed",
    name: "The Coder Cafe",
    topics: ["computer-science", "distributed-systems"],
    also: ["software-architecture", "backend-development", "system-design"],
  },
  {
    url: "https://blog.codingconfessions.com/feed",
    name: "Confessions of a Code Addict",
    topics: ["computer-science"],
    also: ["backend-development"],
  },
  {
    url: "https://www.computerenhance.com/feed",
    name: "Computer, Enhance!",
    topics: ["computer-science"],
  },

  // --- Frontend and mobile
  {
    url: "https://substack.thisweekinreact.com/feed",
    name: "This Week In React",
    topics: ["frontend-development"],
    also: ["mobile-app-development", "full-stack-development"],
  },
  {
    url: "https://packtwebdevpro.substack.com/feed",
    name: "Packt WebDevPro",
    topics: ["frontend-development", "full-stack-development"],
    also: ["backend-development", "ai-engineering"],
  },
  {
    url: "https://packtmobilepro.substack.com/feed",
    name: "Packt MobilePro",
    topics: ["mobile-app-development"],
  },
  {
    url: "https://thosewhoswift.substack.com/feed",
    name: "Those Who Swift",
    topics: ["mobile-app-development"],
  },
  {
    url: "https://weekly.swiftwithmajid.com/feed",
    name: "SwiftUI Weekly",
    topics: ["mobile-app-development"],
  },
  {
    url: "https://effectiveandroid.substack.com/feed",
    name: "Effective Android",
    topics: ["mobile-app-development"],
  },

  // --- Data engineering, analytics, databases
  {
    url: "https://www.dataengineeringweekly.com/feed",
    name: "Data Engineering Weekly",
    topics: ["data-engineering"],
    also: ["big-data", "data-analytics", "database-systems", "mlops", "ai-engineering"],
  },
  {
    url: "https://seattledataguy.substack.com/feed",
    name: "SeattleDataGuy's Newsletter",
    topics: ["data-engineering"],
    also: ["data-analytics", "big-data", "data-science"],
  },
  {
    url: "https://vutr.substack.com/feed",
    name: "VuTrinh.",
    topics: ["data-engineering", "big-data"],
    also: ["database-systems", "distributed-systems"],
  },
  {
    url: "https://dataengineeringcentral.substack.com/feed",
    name: "Data Engineering Central",
    topics: ["data-engineering", "big-data"],
    also: ["database-systems"],
  },
  {
    url: "https://joereis.substack.com/feed",
    name: "Joe Reis",
    topics: ["data-engineering"],
    also: ["data-analytics", "artificial-intelligence"],
  },
  {
    url: "https://blog.dataexpert.io/feed",
    name: "DataExpert.io",
    topics: ["data-engineering"],
    also: ["big-data", "data-analytics"],
  },
  {
    url: "https://moderndata101.substack.com/feed",
    name: "Modern Data 101",
    topics: ["data-engineering"],
    also: ["data-analytics", "ai-engineering"],
  },
  {
    url: "https://www.datagibberish.com/feed",
    name: "Data Gibberish",
    topics: ["data-engineering"],
    also: ["data-analytics"],
  },
  {
    url: "https://roundup.getdbt.com/feed",
    name: "The Analytics Engineering Roundup",
    topics: ["data-analytics", "data-engineering"],
  },
  {
    url: "https://dataanalysis.substack.com/feed",
    name: "Data Analysis Journal",
    topics: ["data-analytics"],
    also: ["data-science"],
  },
  {
    url: "https://benn.substack.com/feed",
    name: "benn.substack",
    topics: ["data-analytics"],
    also: ["data-engineering", "artificial-intelligence"],
  },
  {
    url: "https://practicaldatamodeling.substack.com/feed",
    name: "Practical Data Modeling",
    topics: ["database-systems", "data-engineering"],
    also: ["data-analytics"],
  },
  {
    url: "https://bytesbtrees.substack.com/feed",
    name: "Bytes & B-Trees",
    topics: ["database-systems"],
  },

  // --- Data science, machine learning, AI
  {
    url: "https://ramikrispin.substack.com/feed",
    name: "Rami's Data Newsletter",
    topics: ["data-science"],
    also: ["data-engineering", "machine-learning", "open-source", "ai-engineering"],
  },
  {
    url: "https://blog.dailydoseofds.com/feed",
    name: "Daily Dose of Data Science",
    topics: ["data-science", "machine-learning"],
    also: ["ai-engineering", "artificial-intelligence", "mlops"],
  },
  {
    url: "https://mlpills.substack.com/feed",
    name: "Machine Learning Pills",
    topics: ["machine-learning", "data-science"],
    also: ["artificial-intelligence"],
  },
  {
    url: "https://thepalindrome.org/feed",
    name: "The Palindrome",
    topics: ["machine-learning", "data-science"],
    also: ["computer-science"],
  },
  {
    url: "https://magazine.sebastianraschka.com/feed",
    name: "Ahead of AI",
    topics: ["machine-learning", "artificial-intelligence"],
    also: ["ai-engineering"],
  },
  {
    url: "https://newsletter.theaiedge.io/feed",
    name: "The AiEdge Newsletter",
    topics: ["machine-learning", "ai-engineering"],
    also: ["artificial-intelligence", "mlops"],
  },
  {
    url: "https://cameronrwolfe.substack.com/feed",
    name: "Deep (Learning) Focus",
    topics: ["machine-learning", "artificial-intelligence"],
  },
  {
    url: "https://machinelearningatscale.substack.com/feed",
    name: "Machine Learning At Scale",
    topics: ["machine-learning", "mlops"],
    also: ["ai-engineering", "system-design"],
  },
  {
    url: "https://machinelearning.substack.com/feed",
    name: "The Machine Learning Engineer",
    topics: ["mlops", "machine-learning"],
    also: ["ai-engineering", "artificial-intelligence"],
  },
  {
    url: "https://simonw.substack.com/feed",
    name: "Simon Willison's Newsletter",
    topics: ["ai-engineering", "artificial-intelligence"],
    also: ["open-source", "developer-productivity"],
  },
  {
    url: "https://gradientflow.substack.com/feed",
    name: "Gradient Flow",
    topics: ["ai-engineering"],
    also: ["artificial-intelligence", "data-engineering", "mlops"],
  },
  {
    url: "https://thesequence.substack.com/feed",
    name: "TheSequence",
    topics: ["artificial-intelligence", "machine-learning"],
    also: ["ai-engineering"],
  },
  {
    url: "https://newsletter.maartengrootendorst.com/feed",
    name: "Exploring Language Models",
    topics: ["artificial-intelligence", "machine-learning"],
    also: ["ai-engineering"],
  },
  {
    url: "https://importai.substack.com/feed",
    name: "Import AI",
    topics: ["artificial-intelligence"],
    also: ["machine-learning", "emerging-technologies"],
  },
  {
    url: "https://www.interconnects.ai/feed",
    name: "Interconnects AI",
    topics: ["artificial-intelligence"],
    also: ["machine-learning", "open-source"],
  },
  {
    url: "https://www.understandingai.org/feed",
    name: "Understanding AI",
    topics: ["artificial-intelligence", "emerging-technologies"],
  },
  {
    url: "https://www.exponentialview.co/feed",
    name: "Exponential View",
    topics: ["emerging-technologies"],
    also: ["artificial-intelligence"],
  },
  {
    url: "https://www.bigtechnology.com/feed",
    name: "Big Technology",
    topics: ["emerging-technologies"],
    also: ["artificial-intelligence"],
  },

  // --- DevOps, cloud, platform, reliability
  // No healthy Substack is dedicated to Azure; the general cloud feeds below
  // are fetched for it and tagged when a post mentions Azure.
  {
    url: "https://devopsbulletin.com/feed",
    name: "DevOps Bulletin",
    topics: ["devops"],
    also: ["cloud-computing", "aws", "azure", "google-cloud", "devsecops", "site-reliability-engineering", "platform-engineering"],
  },
  {
    url: "https://learnkubernetesweekly.substack.com/feed",
    name: "Learn Kubernetes Weekly",
    topics: ["devops", "cloud-computing"],
    also: ["platform-engineering", "aws", "azure", "google-cloud", "site-reliability-engineering"],
  },
  {
    url: "https://infraweekly.substack.com/feed",
    name: "Infra Weekly",
    topics: ["cloud-computing", "devops"],
    also: ["aws", "azure", "google-cloud", "platform-engineering"],
  },
  {
    url: "https://platformweekly.com/feed",
    name: "Platform Weekly",
    topics: ["platform-engineering"],
    also: ["devops", "cloud-computing", "developer-productivity"],
  },
  {
    url: "https://podfailure.substack.com/feed",
    name: "PodFailure",
    topics: ["site-reliability-engineering", "platform-engineering"],
    also: ["devops", "cloud-computing", "aws", "azure", "google-cloud"],
  },
  {
    url: "https://blog.alexewerlof.com/feed",
    name: "Alex Ewerlöf Notes",
    topics: ["site-reliability-engineering"],
    also: ["software-architecture", "distributed-systems", "developer-productivity"],
  },
  {
    url: "https://read.srepath.com/feed",
    name: "Reliability Enablers",
    topics: ["site-reliability-engineering"],
    also: ["devops", "platform-engineering"],
  },
  {
    url: "https://serverlessadvocate.substack.com/feed",
    name: "AWS & AI Newsletter",
    topics: ["aws", "cloud-computing"],
    also: ["software-architecture", "ai-engineering"],
  },
  {
    url: "https://gcptechnuggets.substack.com/feed",
    name: "Google Cloud Platform Technology Nuggets",
    topics: ["google-cloud", "cloud-computing"],
  },

  // --- Security
  {
    url: "https://www.resilientcyber.io/feed",
    name: "Resilient Cyber",
    topics: ["cybersecurity", "devsecops", "application-security"],
  },
  {
    url: "https://www.detectionengineering.net/feed",
    name: "Detection Engineering Weekly",
    topics: ["cybersecurity"],
    also: ["devsecops"],
  },
  {
    url: "https://secpro.substack.com/feed",
    name: "Packt SecPro",
    topics: ["cybersecurity"],
    also: ["application-security", "ethical-hacking", "penetration-testing"],
  },
  {
    url: "https://www.thecyberwhy.com/feed",
    name: "The Cyber Why",
    topics: ["cybersecurity"],
    also: ["application-security"],
  },
  {
    url: "https://thedefensiveline.substack.com/feed",
    name: "The Defensive Line",
    topics: ["cybersecurity"],
    also: ["ethical-hacking"],
  },
  {
    url: "https://pulse.latio.tech/feed",
    name: "Latio Pulse",
    topics: ["devsecops", "application-security"],
    also: ["cybersecurity", "cloud-computing"],
  },
  {
    url: "https://boringappsec.substack.com/feed",
    name: "Boring AppSec",
    topics: ["application-security"],
    also: ["devsecops", "cybersecurity"],
  },
  {
    url: "https://pentesterlab.substack.com/feed",
    name: "PentesterLab Newsletter",
    topics: ["penetration-testing", "ethical-hacking", "application-security"],
  },
  {
    url: "https://redtesters.substack.com/feed",
    name: "RedTesters",
    topics: ["ethical-hacking", "penetration-testing"],
    also: ["cybersecurity"],
  },

  // --- Open source and blockchain
  {
    url: "https://repositoryradar.substack.com/feed",
    name: "Repository Radar",
    topics: ["open-source"],
    also: ["devops", "ai-engineering"],
  },
  {
    url: "https://etherealnews.substack.com/feed",
    name: "Ethereal news",
    topics: ["blockchain"],
  },
  {
    url: "https://christinedkim.substack.com/feed",
    name: "Christine D. Kim",
    topics: ["blockchain"],
  },
  {
    url: "https://www.decentralised.co/feed",
    name: "Decentralised.co",
    topics: ["blockchain"],
    also: ["emerging-technologies"],
  },
];

const PROMO_TITLE =
  /\b(?:black friday|cyber monday|limited[- ]time (?:offer|deal)|last (?:call|chance)|(?:sale|offer|deal) ends|ends (?:soon|tonight|today|tomorrow)|\d+% off|discount code|coupon|giveaway|early[- ]bird)\b/i;

/** Newsletters also email their sales. Those posts are ads, not content. */
export function isNewsletterPromo(title: string): boolean {
  return PROMO_TITLE.test(title);
}

/** Same feed written two ways (case, trailing slash) must not be fetched twice. */
export function feedKey(url: string): string {
  return url.trim().toLowerCase().replace(/\/+$/, "");
}

/** Built-in feeds worth fetching for these interests. No interests → none. */
export function substackFeedsFor(interestSlugs: string[]): SubstackFeed[] {
  const wanted = new Set(interestSlugs);
  return SUBSTACK_FEED_CATALOG.filter(
    (feed) =>
      feed.topics.some((slug) => wanted.has(slug)) ||
      (feed.also ?? []).some((slug) => wanted.has(slug)),
  );
}

/**
 * Feeds to fetch for one sync: built-in ones that match the interests, then
 * every URL from SUBSTACK_FEEDS that is not already picked.
 * An extra URL that is not in the catalog has no known topics, so its posts
 * are tagged by keywords only.
 */
export function resolveSubstackFeeds(
  interestSlugs: string[],
  extraUrls: string[] = [],
): SubstackFeed[] {
  const feeds = substackFeedsFor(interestSlugs);
  const catalog = new Map(
    SUBSTACK_FEED_CATALOG.map((feed) => [feedKey(feed.url), feed]),
  );
  const picked = new Set(feeds.map((feed) => feedKey(feed.url)));
  for (const url of extraUrls) {
    const key = feedKey(url);
    if (picked.has(key)) continue;
    picked.add(key);
    feeds.push(catalog.get(key) ?? { url, name: url, topics: [] });
  }
  return feeds;
}
