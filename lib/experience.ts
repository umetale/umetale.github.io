export interface Role {
  id: string;
  org: string;
  location: string;
  initials: string;
  title: string;
  period: string;
  current?: boolean;
  highlights: string[];
}

export const ROLES: Role[] = [
  {
    id: "sireto",
    org: "Sireto Technology",
    location: "Kathmandu, Nepal",
    initials: "ST",
    title: "UI/UX Designer (Lead)",
    period: "December 2024 – Present",
    current: true,
    highlights: [
      "Design AI-powered digital products across compliance, Web3, and CRM, while developing scalable design systems, reusable component libraries, and token-based design architectures.",
    ],
  },
  {
    id: "inductiv",
    org: "Inductiv AI Labs Pte. Ltd.",
    location: "Singapore",
    initials: "IA",
    title: "Product Design Consultant (Part-time)",
    period: "June 2025 – August 2025",
    highlights: [
      "Designed an AI-integrated Work-Applied Learning platform to guide participants through their WAL journey.",
      "Led end-to-end product design for Finn AI, simplifying complex financial workflows with cash-position forecasts, scenario analysis, and automated reporting.",
    ],
  },
  {
    id: "susankya",
    org: "Susankya Global",
    location: "Lalitpur, Nepal",
    initials: "SG",
    title: "UI/UX Designer (Lead)",
    period: "April 2024 – December 2024",
    highlights: [
      "Independently led end-to-end design for Kiwiread, an online SAT and PTE learning platform, from research and ideation through UX and interface design.",
      "Mentored junior designers through regular design sessions, critiques, visual guidance, and collaborative problem-solving.",
    ],
  },
  {
    id: "armis",
    org: "Armis Tech",
    location: "Lalitpur, Nepal",
    initials: "AT",
    title: "UI/UX Designer (Founding Designer)",
    period: "February 2022 – August 2023",
    highlights: [
      "As founding designer for Roam, a hotel-booking platform, contributed to early product discovery, research, and end-to-end design.",
      "Defined Roam's loyalty strategy, including membership tiers, rewards, points valuation, redemption, and expiry.",
      "Led product design for KRANE, a construction CRM, covering project tracking, scheduling, bills of materials, and workflow management with a cross-functional San Francisco team.",
    ],
  },
  {
    id: "codegear",
    org: "CodeGear Themes",
    location: "Nepal",
    initials: "CG",
    title: "Graphic Designer",
    period: "June 2020 – January 2022",
    highlights: [
      "Designed e-commerce website templates and components for WordPress and Shopify, maintaining visual consistency and usability across 15+ client projects.",
    ],
  },
];

export const EDUCATION = {
  degree: "B.E. Computer Engineering",
  school: "National College of Engineering, Tribhuvan University",
  year: "2021",
  note: "Licensed engineer, Nepal Engineering Council",
};
