/** Warm cafe-themed cover art for roadmap journey cards. */
export const ROADMAP_COVERS: Record<string, string> = {
  "ai-engineer": "/roadmaps/covers/ai-engineer.jpg",
  "backend-engineer": "/roadmaps/covers/backend-engineer.jpg",
  "data-engineer": "/roadmaps/covers/data-engineer.jpg",
  "frontend-engineer": "/roadmaps/covers/frontend-engineer.jpg",
  "devops-engineer": "/roadmaps/covers/devops-engineer.jpg",
  "machine-learning-engineer":
    "/roadmaps/covers/machine-learning-engineer.jpg",
  "cloud-engineer": "/roadmaps/covers/cloud-engineer.jpg",
  "cybersecurity-engineer": "/roadmaps/covers/cybersecurity-engineer.jpg",
  "full-stack-engineer": "/roadmaps/covers/full-stack-engineer.jpg",
  "software-engineer": "/roadmaps/covers/software-engineer.jpg",
};

export function roadmapCoverSrc(slug: string): string | null {
  return ROADMAP_COVERS[slug] ?? null;
}
