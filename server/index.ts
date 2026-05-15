import cors from "cors";
import express from "express";
import multer from "multer";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { appointmentSchema, contactSchema } from "../src/lib/validators";
import { getCloudinary, uploadBufferToCloudinary } from "../src/lib/cloudinary";
import { getSupabaseAdmin } from "../src/lib/supabase";

const app = express();
const port = Number(process.env.PORT || 4000);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

function hasValidAdminToken(req: express.Request) {
  const adminToken = process.env.ADMIN_TOKEN;

  if (!adminToken) {
    return false;
  }

  const header = req.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length).trim() : "";

  return token === adminToken;
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    database: getSupabaseAdmin() ? "supabase-configured" : "demo-mode",
    media: getCloudinary() ? "cloudinary-configured" : "demo-mode",
  });
});

app.get("/api/admin/summary", async (req, res) => {
  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return res.json({
      mode: "demo",
      counts: {
        appointments: 8,
        contacts: 4,
        media: 2,
      },
      appointments: [
        {
          id: "demo-appointment-1",
          patientName: "Priya Sharma",
          phone: "+91-90000-00001",
          preferredDoctor: "dr-aarya-mehta",
          preferredService: "general-consultation",
          preferredDate: "2026-05-12",
          status: "new",
          createdAt: new Date().toISOString(),
        },
        {
          id: "demo-appointment-2",
          patientName: "Rahul Nair",
          phone: "+91-90000-00002",
          preferredDoctor: "dr-rohan-sen",
          preferredService: "joint-pain-consultation",
          preferredDate: "2026-05-13",
          status: "follow-up",
          createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
        },
      ],
      contacts: [
        {
          id: "demo-contact-1",
          name: "Anita Rao",
          phone: "+91-90000-00003",
          email: "anita@example.com",
          message: "Please confirm if the clinic is open on Saturday evening.",
          status: "new",
          createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        },
      ],
      media: [
        {
          id: "demo-media-1",
          url: "/images/doctor-placeholder.svg",
          category: "clinic",
          resourceType: "image",
          approved: false,
          createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        },
        {
          id: "demo-media-2",
          url: "/images/doctor-placeholder.svg",
          category: "doctor",
          resourceType: "image",
          approved: true,
          createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
        },
      ],
    });
  }

  if (!process.env.ADMIN_TOKEN) {
    return res.status(503).json({
      ok: false,
      message: "Admin dashboard is disabled until ADMIN_TOKEN is configured.",
    });
  }

  if (!hasValidAdminToken(req)) {
    return res.status(401).json({
      ok: false,
      message: "Enter the admin token to view clinic requests.",
    });
  }

  const [
    appointmentCount,
    contactCount,
    mediaCount,
    appointments,
    contacts,
    media,
  ] = await Promise.all([
    supabase.from("appointment_requests").select("id", { count: "exact", head: true }),
    supabase.from("contact_requests").select("id", { count: "exact", head: true }),
    supabase.from("media_assets").select("id", { count: "exact", head: true }),
    supabase
      .from("appointment_requests")
      .select("id, patient_name, phone, preferred_doctor, preferred_service, preferred_date, status, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("contact_requests")
      .select("id, name, phone, email, message, status, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("media_assets")
      .select("id, secure_url, category, resource_type, approved, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const error = appointmentCount.error || contactCount.error || mediaCount.error ||
    appointments.error || contacts.error || media.error;

  if (error) {
    return res.status(500).json({
      ok: false,
      message: "Could not load admin dashboard data.",
    });
  }

  return res.json({
    mode: "supabase",
    counts: {
      appointments: appointmentCount.count || 0,
      contacts: contactCount.count || 0,
      media: mediaCount.count || 0,
    },
    appointments: (appointments.data || []).map((item) => ({
      id: item.id,
      patientName: item.patient_name,
      phone: item.phone,
      preferredDoctor: item.preferred_doctor,
      preferredService: item.preferred_service,
      preferredDate: item.preferred_date,
      status: item.status,
      createdAt: item.created_at,
    })),
    contacts: (contacts.data || []).map((item) => ({
      id: item.id,
      name: item.name,
      phone: item.phone,
      email: item.email,
      message: item.message,
      status: item.status,
      createdAt: item.created_at,
    })),
    media: (media.data || []).map((item) => ({
      id: item.id,
      url: item.secure_url,
      category: item.category,
      resourceType: item.resource_type,
      approved: item.approved,
      createdAt: item.created_at,
    })),
  });
});

app.post("/api/appointments", async (req, res) => {
  const parsed = appointmentSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      message: "Please check the appointment form.",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return res.json({
      ok: true,
      mode: "demo",
      message:
        "Appointment request captured in demo mode. Add Supabase env values to save it to the database.",
    });
  }

  const { error } = await supabase.from("appointment_requests").insert({
    patient_name: parsed.data.patientName,
    phone: parsed.data.phone,
    email: parsed.data.email || null,
    preferred_doctor: parsed.data.preferredDoctor || null,
    preferred_service: parsed.data.preferredService || null,
    preferred_location: parsed.data.preferredLocation || null,
    preferred_date: parsed.data.preferredDate || null,
    preferred_time: parsed.data.preferredTime || null,
    message: parsed.data.message || null,
    consent: parsed.data.consent,
  });

  if (error) {
    return res.status(500).json({
      ok: false,
      message: "Could not save the appointment request. Please call the clinic.",
    });
  }

  return res.json({
    ok: true,
    mode: "supabase",
    message:
      "Your appointment request has been received. The clinic team will contact you to confirm availability.",
  });
});

app.post("/api/contact", async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      message: "Please check the contact form.",
      errors: parsed.error.flatten().fieldErrors,
    });
  }

  const supabase = getSupabaseAdmin();

  if (!supabase) {
    return res.json({
      ok: true,
      mode: "demo",
      message:
        "Message captured in demo mode. Add Supabase env values to save it to the database.",
    });
  }

  const { error } = await supabase.from("contact_requests").insert({
    name: parsed.data.name,
    phone: parsed.data.phone || null,
    email: parsed.data.email || null,
    message: parsed.data.message,
    consent: parsed.data.consent,
  });

  if (error) {
    return res.status(500).json({
      ok: false,
      message: "Could not save the message. Please call the clinic.",
    });
  }

  return res.json({
    ok: true,
    mode: "supabase",
    message: "Your message has been received. The clinic team will contact you shortly.",
  });
});

app.post("/api/media/upload", upload.single("file"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      ok: false,
      message: "Please select an image or video file.",
    });
  }

  if (!req.file.mimetype.startsWith("image/") && !req.file.mimetype.startsWith("video/")) {
    return res.status(400).json({
      ok: false,
      message: "Only image and video uploads are supported.",
    });
  }

  if (!getCloudinary()) {
    return res.json({
      ok: true,
      mode: "demo",
      message:
        "Media upload is in demo mode. Add Cloudinary env values to upload images and videos.",
    });
  }

  if (!process.env.ADMIN_TOKEN) {
    return res.status(503).json({
      ok: false,
      message: "Media upload is disabled until ADMIN_TOKEN is configured.",
    });
  }

  if (!hasValidAdminToken(req)) {
    return res.status(401).json({
      ok: false,
      message: "Enter the admin token to upload clinic media.",
    });
  }

  const folder = process.env.CLOUDINARY_UPLOAD_FOLDER || "doctor-clinic";
  const result = await uploadBufferToCloudinary(req.file.buffer, {
    folder,
    resourceType: "auto",
  });

  if (!result) {
    return res.status(500).json({
      ok: false,
      message: "Cloudinary upload failed. Please check the media configuration.",
    });
  }

  const supabase = getSupabaseAdmin();

  if (supabase) {
    await supabase.from("media_assets").insert({
      public_id: result.public_id,
      secure_url: result.secure_url,
      resource_type: result.resource_type,
      format: result.format || null,
      bytes: result.bytes || null,
      width: result.width || null,
      height: result.height || null,
      duration: result.duration || null,
      alt_text: String(req.body.altText || ""),
      category: String(req.body.category || "clinic"),
    });
  }

  return res.json({
    ok: true,
    mode: "cloudinary",
    message: "Media uploaded to Cloudinary.",
    asset: {
      publicId: result.public_id,
      url: result.secure_url,
      resourceType: result.resource_type,
      format: result.format,
    },
  });
});

const distPath = path.resolve(__dirname, "../dist");
app.use(express.static(distPath));

app.get(/.*/, (_req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

app.listen(port, () => {
  console.log(`API server running on http://localhost:${port}`);
});
