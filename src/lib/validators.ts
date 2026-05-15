import { z } from "zod";

export const appointmentSchema = z.object({
  patientName: z.string().min(2, "Name is required"),
  phone: z.string().min(7, "Phone number is required"),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  preferredDoctor: z.string().optional(),
  preferredService: z.string().optional(),
  preferredLocation: z.string().optional(),
  preferredDate: z.string().optional(),
  preferredTime: z.string().optional(),
  message: z.string().max(800, "Please keep the message short").optional(),
  consent: z.literal(true, {
    error: "Consent is required",
  }),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().optional(),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  message: z.string().min(5, "Message is required").max(800),
  consent: z.literal(true, {
    error: "Consent is required",
  }),
});
