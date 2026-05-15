export type Doctor = {
  id: string;
  slug: string;
  name: string;
  qualifications: string[];
  specialty: string;
  experience: string;
  languages: string[];
  bio: string;
  image: string;
  departments: string[];
  services: string[];
  locations: string[];
  availability: string;
  featured?: boolean;
};

export type Service = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  details: string;
  department: string;
  doctors: string[];
  faqs: string[];
};

export type Department = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  details: string;
  services: string[];
  doctors: string[];
};

export type Location = {
  id: string;
  name: string;
  address: string;
  city: string;
  timings: string;
  phone: string;
  mapUrl: string;
};
