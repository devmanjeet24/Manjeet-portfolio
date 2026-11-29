/** Education and certifications. */

export interface EducationItem {
  institution: string;
  degree: string;
  field: string;
  period: string;
  description?: string;
}

export interface Certification {
  title: string;
  issuer: string;
  year: number;
  url?: string;
}

export const education: EducationItem[] = [
  {
    institution: "Mangalayatan University, Aligarh",
    degree: "Bachelor of Computer Applications (BCA)",
    field: "Computer Applications",
    period: "Jan 2025 - Present",
    description: "Currently pursuing, alongside full-time work.",
  },
  {
    institution: "Swami Vivekanand Subharti University, Meerut",
    degree: "Bachelor of Computer Applications (BCA)",
    field: "Computer Applications",
    period: "Jan 2021 - Dec 2024",
  },
];

export const certifications: Certification[] = [];
