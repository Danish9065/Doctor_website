import type { Department, Doctor, Location, Service } from "@/lib/types";

const publicEnv = import.meta.env;

export const site = {
  name: "MediPresence Clinic",
  legalName: "PLACEHOLDER Legal Clinic Name",
  tagline: "Modern, patient-friendly care for everyday health needs.",
  description:
    "A reusable full-stack doctor and clinic website built for appointment requests, service discovery, local SEO, and safe medical marketing.",
  phone: publicEnv.VITE_CLINIC_PHONE || "+91-00000-00000",
  whatsapp: publicEnv.VITE_WHATSAPP_NUMBER || "910000000000",
  email: "appointments@example.com",
  emergencyNote:
    "For medical emergencies, call local emergency services or visit the nearest emergency facility.",
  address: "PLACEHOLDER Address, PLACEHOLDER City, India",
};

export const locations: Location[] = [
  {
    id: "main",
    name: "Main Clinic",
    address: "PLACEHOLDER Address Line, Near Landmark",
    city: "PLACEHOLDER City",
    timings: "Mon-Sat, 9:00 AM - 7:00 PM",
    phone: site.phone,
    mapUrl: "https://maps.google.com/?q=clinic",
  },
];

export const doctors: Doctor[] = [
  {
    id: "dr-aarya-mehta",
    slug: "dr-aarya-mehta",
    name: "Dr. Aarya Mehta",
    qualifications: ["MBBS", "MD"],
    specialty: "General Physician",
    experience: "12+ years",
    languages: ["English", "Hindi"],
    bio: "Demo doctor profile for the template. Replace with client-approved qualifications, registration details, and biography before launch.",
    image: "/images/doctor-placeholder.svg",
    departments: ["general-medicine"],
    services: ["general-consultation", "preventive-health-check"],
    locations: ["main"],
    availability: "Mon, Wed, Fri - 10:00 AM to 2:00 PM",
    featured: true,
  },
  {
    id: "dr-rohan-sen",
    slug: "dr-rohan-sen",
    name: "Dr. Rohan Sen",
    qualifications: ["MBBS", "MS"],
    specialty: "Orthopedic Consultant",
    experience: "10+ years",
    languages: ["English", "Hindi"],
    bio: "Demo profile for specialty clinics. Add verified registration, real photo, and approved treatment scope for a live website.",
    image: "/images/doctor-placeholder.svg",
    departments: ["orthopedics"],
    services: ["joint-pain-consultation"],
    locations: ["main"],
    availability: "Tue, Thu, Sat - 11:00 AM to 4:00 PM",
    featured: true,
  },
];

export const departments: Department[] = [
  {
    id: "general-medicine",
    slug: "general-medicine",
    name: "General Medicine",
    summary: "Primary care, routine consultation, and preventive health support.",
    details:
      "General medicine pages should explain consultation scope in safe, general language and guide patients to request an appointment.",
    services: ["general-consultation", "preventive-health-check"],
    doctors: ["dr-aarya-mehta"],
  },
  {
    id: "orthopedics",
    slug: "orthopedics",
    name: "Orthopedics",
    summary: "Consultation for bone, joint, and mobility concerns.",
    details:
      "Orthopedic content should avoid guaranteed outcomes and focus on consultation, evaluation, and doctor-guided care.",
    services: ["joint-pain-consultation"],
    doctors: ["dr-rohan-sen"],
  },
];

export const services: Service[] = [
  {
    id: "general-consultation",
    slug: "general-consultation",
    name: "General Consultation",
    summary: "Request a visit for common health concerns and routine medical guidance.",
    details:
      "This page gives patients a simple, non-diagnostic overview of what to expect during a general consultation.",
    department: "general-medicine",
    doctors: ["dr-aarya-mehta"],
    faqs: ["How do I request an appointment?", "Can I choose a preferred doctor?"],
  },
  {
    id: "preventive-health-check",
    slug: "preventive-health-check",
    name: "Preventive Health Check",
    summary: "General health review and preventive screening guidance.",
    details:
      "Use this service page to describe client-approved preventive packages without promising diagnosis or outcomes.",
    department: "general-medicine",
    doctors: ["dr-aarya-mehta"],
    faqs: ["Will the clinic confirm my slot?", "Should I bring old reports?"],
  },
  {
    id: "joint-pain-consultation",
    slug: "joint-pain-consultation",
    name: "Joint Pain Consultation",
    summary: "Consultation for joint discomfort, stiffness, and mobility concerns.",
    details:
      "This service should encourage a qualified consultation and avoid medication, exercise, or treatment instructions.",
    department: "orthopedics",
    doctors: ["dr-rohan-sen"],
    faqs: ["Is this for emergencies?", "Can I request a specific time?"],
  },
];

export const faqs = [
  {
    question: "How do I request an appointment?",
    answer:
      "Use the appointment form, call, or WhatsApp the clinic. The clinic team will contact you to confirm availability.",
  },
  {
    question: "Is my appointment confirmed after submitting the form?",
    answer:
      "No. The form creates an appointment request only. A clinic team member must confirm the final slot.",
  },
  {
    question: "Can this website handle multiple doctors and departments?",
    answer:
      "Yes. Doctors, services, departments, locations, and FAQs are content-driven and can be connected to Supabase later.",
  },
];
