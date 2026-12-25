export const categories = ["Design System", "AI Native", "3D", "Android", "End-to-end"] as const
export type Category = typeof categories[number]

export type Project = {
  slug: string
  title: string
  summary: string
  scope: string
  categories: Category[]
  note: string
  role: string
  team?: string
  stack: string[]
  repo: string
  demo?: string
  cover: string
  alt: string
  published: boolean
}

const catalog: Project[] = [
  {
    title: "Vend3D",
    slug: "vend3d",
    categories: ["3D"],
    note: "Put your design on a mug",
    published: true,
    scope: "3D product studio · E-commerce",
    summary: "Customize a product in 3D, save a design and take it through a demo checkout.",
    role: "Sole developer",
    stack: ["Next.js", "TypeScript", "Three.js", "React Three Fiber", "Supabase", "PostgreSQL"],
    repo: "https://github.com/Saad-0003/Vend3D",
    demo: "https://vend3d.netlify.app/",
    cover: "/art/vend3d.webp",
    alt: "A ceramic mug with a lime decal between a shirt and a bottle",
  },
  {
    title: "FloodGuard AI",
    slug: "floodguard",
    categories: ["Design System", "AI Native", "End-to-end"],
    note: "Four monsoons on one map",
    published: true,
    scope: "Historical flood frequency · Pakistan",
    summary: "Explore how often a tehsil flooded during Pakistan’s 2022–2025 monsoon seasons.",
    role: "Data collection, application development, geospatial integration and shared validation and testing",
    team: "Mubashir Ali led model training.",
    stack: ["Next.js", "TypeScript", "Flask", "GeoPandas", "scikit-learn", "React Leaflet"],
    repo: "https://github.com/Saad-0003/FloodGuard",
    demo: "https://flood-guard-orpin.vercel.app/",
    cover: "/art/floodguard.webp",
    alt: "Illustrated river channels winding through a mountain valley",
  },
  {
    title: "SmartAid",
    slug: "smartaid",
    categories: ["Android", "End-to-end"],
    note: "Offline after setup",
    published: true,
    scope: "Offline emergency companion · Android",
    summary:
      "Ask a question or add a photo to get step-by-step guidance on an Android phone, even offline after setup.",
    role: "Development and AI engineering",
    team: "Muhammad Ali designed the interface, Umair Haroon handled quality assurance and testing, and Muhammad Danish wrote the technical documentation.",
    stack: ["Flutter", "Dart", "llama.cpp", "SmolVLM2", "Qwen 2.5"],
    repo: "https://github.com/Saad-0003/Smart-Aid",
    cover: "/art/smartaid-navy.webp",
    alt: "SmartAid’s navy SOS screen above a city map traced by a blue route",
  },
]

export const projects = catalog.filter((p) => p.published)
export const studies = [
  {
    slug: "double-vortex",
    title: "Double Vortex",
    cue: "Drag the galaxies apart",
    instruction: "Drag either center or use the arrow keys to change the distance between them.",
  },
  {
    slug: "living-fabric",
    title: "Living Fabric",
    cue: "Pluck the weave",
    instruction:
      "Press and release to pluck the cloth, or move with the arrow keys and press Space.",
  },
  {
    slug: "ink-bloom",
    title: "Ink Bloom",
    cue: "Draw a trail of ink",
    instruction: "Tap or drag to release ink. Use the arrow keys to aim and Space to release.",
  },
] as const
export type Study = (typeof studies)[number]
