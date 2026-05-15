import {
  Activity,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  FileText,
  HeartPulse,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Stethoscope,
  UploadCloud,
  UsersRound,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { departments, doctors, faqs, locations, services, site } from "@/content/site";
import { bySlug, phoneHref, whatsappHref } from "@/lib/utils";

type ApiState = {
  status: "idle" | "loading" | "success" | "error";
  message: string;
};

type AdminSummary = {
  mode: "demo" | "supabase";
  counts: {
    appointments: number;
    contacts: number;
    media: number;
  };
  appointments: Array<{
    id: string;
    patientName: string;
    phone: string;
    preferredDoctor?: string | null;
    preferredService?: string | null;
    preferredDate?: string | null;
    status: string;
    createdAt: string;
  }>;
  contacts: Array<{
    id: string;
    name: string;
    phone?: string | null;
    email?: string | null;
    message: string;
    status: string;
    createdAt: string;
  }>;
  media: Array<{
    id: string;
    url: string;
    category: string;
    resourceType: string;
    approved: boolean;
    createdAt: string;
  }>;
};

const nav = [
  ["Home", "/"],
  ["Doctors", "/doctors"],
  ["Services", "/services"],
  ["Departments", "/departments"],
  ["Gallery", "/gallery"],
  ["Admin", "/admin"],
  ["Contact", "/contact"],
];

export function App() {
  const [path, setPath] = useState(() => window.location.pathname);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  function go(href: string) {
    window.history.pushState(null, "", href);
    setPath(window.location.pathname);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const page = useMemo(() => renderPage(path, go), [path]);

  return (
    <div className="min-h-screen bg-[#f6f8fb] text-slate-950">
      <div className="bg-[#0f5d64] px-4 py-2 text-sm text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <span>{site.emergencyNote}</span>
          <a className="font-semibold underline underline-offset-4" href={phoneHref(site.phone)}>
            Call {site.phone}
          </a>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4">
          <button className="text-left" onClick={() => go("/")} type="button">
            <span className="block text-xl font-black tracking-tight text-[#145a9f]">{site.name}</span>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Clinic Operations</span>
          </button>

          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map(([label, href]) => (
              <button
                className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                  path === href || (href !== "/" && path.startsWith(href))
                    ? "bg-slate-100 text-[#145a9f]"
                    : "text-slate-700 hover:bg-slate-100 hover:text-[#145a9f]"
                }`}
                key={href}
                onClick={() => go(href)}
                type="button"
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a
              className="inline-flex h-10 items-center gap-2 rounded-md border border-slate-200 px-4 text-sm font-bold text-slate-800 hover:border-teal-300 hover:bg-teal-50"
              href={whatsappHref(site.whatsapp)}
            >
              <MessageCircle size={18} />
              WhatsApp
            </a>
            <button
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#145a9f] px-5 text-sm font-bold text-white shadow-lg shadow-blue-700/20 hover:bg-[#0f477f]"
              onClick={() => go("/appointment")}
              type="button"
            >
              <CalendarCheck size={18} />
              Book Request
            </button>
          </div>

          <button
            aria-label="Toggle menu"
            className="rounded-md border border-slate-200 p-3 lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
            <div className="mx-auto grid max-w-7xl gap-2">
              {nav.map(([label, href]) => (
                <button
                  className="rounded-md px-4 py-3 text-left font-semibold hover:bg-slate-50"
                  key={href}
                  onClick={() => go(href)}
                  type="button"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main>{page}</main>

      <MobileCta go={go} />
      <Footer go={go} />
    </div>
  );
}

function renderPage(path: string, go: (href: string) => void) {
  const [, section, slug] = path.split("/");

  if (section === "doctors" && slug) return <DoctorDetail slug={slug} go={go} />;
  if (section === "services" && slug) return <ServiceDetail slug={slug} go={go} />;
  if (section === "departments" && slug) return <DepartmentDetail slug={slug} go={go} />;
  if (section === "doctors") return <Listing title="Doctors" items={doctors} type="doctors" go={go} />;
  if (section === "services") return <Listing title="Services" items={services} type="services" go={go} />;
  if (section === "departments") return <Listing title="Departments" items={departments} type="departments" go={go} />;
  if (section === "appointment") return <AppointmentPage />;
  if (section === "contact") return <ContactPage />;
  if (section === "about") return <AboutPage go={go} />;
  if (section === "gallery") return <GalleryPage />;
  if (section === "blog") return <BlogPage />;
  if (section === "admin") return <AdminPage go={go} />;
  if (section === "privacy-policy") return <LegalPage title="Privacy Policy" />;
  if (section === "terms") return <LegalPage title="Terms" />;
  return <HomePage go={go} />;
}

function HomePage({ go }: { go: (href: string) => void }) {
  return (
    <>
      <section className="overflow-hidden border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 lg:grid-cols-[1.08fr_0.92fr] lg:py-20">
          <div className="flex flex-col justify-center">
            <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-md border border-blue-100 bg-blue-50 px-3 py-2 text-sm font-bold text-[#145a9f]">
              <ShieldCheck size={16} />
              Patient-safe clinic website system
            </div>
            <h1 className="max-w-4xl text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">
              Professional doctor website with appointments, content, and admin workflow.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Built for doctors, clinics, and healthcare teams that need a polished patient
              experience, structured service pages, and an operations dashboard for incoming requests.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button className="rounded-md bg-[#145a9f] px-6 py-4 font-bold text-white shadow-xl shadow-blue-700/20 hover:bg-[#0f477f]" onClick={() => go("/appointment")} type="button">
                Request appointment
              </button>
              <a className="rounded-md border border-slate-200 px-6 py-4 text-center font-bold text-slate-800 hover:bg-slate-50" href={phoneHref(site.phone)}>
                Call clinic
              </a>
            </div>
            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              <Stat label="Doctors" value="Multi-profile" />
              <Stat label="Backend" value="Supabase-ready" />
              <Stat label="Forms" value="Safe requests" />
            </div>
          </div>

          <div className="relative">
            <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-[#eef7f7] shadow-2xl shadow-slate-900/10">
              <div className="grid gap-6 p-6 sm:grid-cols-[0.9fr_1.1fr]">
                <img className="aspect-[4/5] w-full rounded-md bg-blue-50 object-cover" src="/images/doctor-placeholder.svg" alt="Doctor profile illustration" />
                <div className="flex flex-col justify-between gap-6">
                  <div>
                    <p className="text-sm font-black uppercase tracking-[0.14em] text-[#0f5d64]">Today</p>
                    <h2 className="mt-2 text-2xl font-black text-slate-950">Clinic intake overview</h2>
                  </div>
                  <div className="grid gap-3">
                    {["8 appointment requests", "3 doctors available", "2 media assets pending"].map((item) => (
                      <div className="flex items-center gap-3 rounded-md bg-white p-4 font-semibold shadow-sm" key={item}>
                        <CheckCircle2 className="text-[#0f5d64]" size={20} />
                        {item}
                      </div>
                    ))}
                  </div>
                  <button className="inline-flex w-fit items-center gap-2 rounded-md bg-slate-950 px-4 py-3 text-sm font-bold text-white" onClick={() => go("/admin")} type="button">
                    <Settings size={17} />
                    Open admin
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Section title="Featured Services" eyebrow="Care pathways">
        <CardGrid>
          {services.map((service) => (
            <FeatureCard key={service.id} icon={<HeartPulse />} title={service.name} text={service.summary} onClick={() => go(`/services/${service.slug}`)} />
          ))}
        </CardGrid>
      </Section>

      <Section title="Meet The Doctors" eyebrow="Profiles">
        <CardGrid>
          {doctors.map((doctor) => (
            <DoctorCard doctor={doctor} go={go} key={doctor.id} />
          ))}
        </CardGrid>
      </Section>

      <Section title="Patient Questions" eyebrow="FAQ">
        <div className="grid gap-4 lg:grid-cols-3">
          {faqs.map((faq) => (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" key={faq.question}>
              <h3 className="font-bold text-slate-950">{faq.question}</h3>
              <p className="mt-3 leading-7 text-slate-600">{faq.answer}</p>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}

function Listing({ title, items, type, go }: { title: string; items: Array<{ id: string; slug: string; name: string; summary?: string; specialty?: string; bio?: string }>; type: string; go: (href: string) => void }) {
  return (
    <PageShell title={title} subtitle={`Browse ${title.toLowerCase()} configured from reusable content data.`}>
      <CardGrid>
        {items.map((item) => (
          <button className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl" key={item.id} onClick={() => go(`/${type}/${item.slug}`)} type="button">
            <div className="mb-5 inline-flex rounded-2xl bg-blue-50 p-3 text-blue-700">
              <Stethoscope />
            </div>
            <h2 className="text-2xl font-black">{item.name}</h2>
            <p className="mt-3 leading-7 text-slate-600">{item.summary || item.specialty || item.bio}</p>
          </button>
        ))}
      </CardGrid>
    </PageShell>
  );
}

function DoctorDetail({ slug, go }: { slug: string; go: (href: string) => void }) {
  const doctor = bySlug(doctors, slug);
  if (!doctor) return <PageShell title="Doctor not found" subtitle="This profile does not exist yet." />;

  return (
    <PageShell title={doctor.name} subtitle={`${doctor.specialty} · ${doctor.experience}`}>
      <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
        <img className="rounded-3xl border border-slate-200 bg-blue-50" src={doctor.image} alt={doctor.name} />
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-lg leading-8 text-slate-700">{doctor.bio}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Info icon={<Star />} label="Qualifications" value={doctor.qualifications.join(", ")} />
            <Info icon={<Clock3 />} label="Availability" value={doctor.availability} />
            <Info icon={<MessageCircle />} label="Languages" value={doctor.languages.join(", ")} />
            <Info icon={<MapPin />} label="Location" value={locations[0].name} />
          </div>
          <button className="mt-8 rounded-full bg-blue-700 px-6 py-4 font-bold text-white" onClick={() => go("/appointment")} type="button">
            Request appointment with {doctor.name}
          </button>
        </div>
      </div>
    </PageShell>
  );
}

function ServiceDetail({ slug, go }: { slug: string; go: (href: string) => void }) {
  const service = bySlug(services, slug);
  if (!service) return <PageShell title="Service not found" subtitle="This service does not exist yet." />;
  return (
    <PageShell title={service.name} subtitle={service.summary}>
      <DetailPanel text={service.details} go={go} />
    </PageShell>
  );
}

function DepartmentDetail({ slug, go }: { slug: string; go: (href: string) => void }) {
  const department = bySlug(departments, slug);
  if (!department) return <PageShell title="Department not found" subtitle="This department does not exist yet." />;
  return (
    <PageShell title={department.name} subtitle={department.summary}>
      <DetailPanel text={department.details} go={go} />
    </PageShell>
  );
}

function DetailPanel({ text, go }: { text: string; go: (href: string) => void }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <p className="text-lg leading-8 text-slate-700">{text}</p>
      <p className="mt-6 rounded-2xl bg-amber-50 p-4 text-sm font-semibold leading-6 text-amber-900">
        This information is general and is not a substitute for professional medical advice, diagnosis, or treatment.
      </p>
      <button className="mt-8 rounded-full bg-blue-700 px-6 py-4 font-bold text-white" onClick={() => go("/appointment")} type="button">
        Request appointment
      </button>
    </div>
  );
}

function AppointmentPage() {
  return (
    <PageShell title="Appointment Request" subtitle="Submit a request. The clinic team will contact you to confirm availability.">
      <AppointmentForm />
    </PageShell>
  );
}

function ContactPage() {
  return (
    <PageShell title="Contact Clinic" subtitle="Call, WhatsApp, or send a message to the clinic team.">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <Info icon={<Phone />} label="Phone" value={site.phone} />
          <Info icon={<MessageCircle />} label="WhatsApp" value={site.whatsapp} />
          <Info icon={<MapPin />} label="Address" value={site.address} />
          <Info icon={<Clock3 />} label="Timings" value={locations[0].timings} />
        </div>
        <ContactForm />
      </div>
    </PageShell>
  );
}

function AboutPage({ go }: { go: (href: string) => void }) {
  return (
    <PageShell title="About The Clinic" subtitle={site.description}>
      <DetailPanel text="This template is designed for real clinic content, real doctors, verified services, approved testimonials, and a safe appointment request workflow." go={go} />
    </PageShell>
  );
}

function GalleryPage() {
  return (
    <PageShell title="Gallery" subtitle="Use this page for approved clinic, team, equipment, and facility images.">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <MediaUpload />
        <div className="grid gap-4 sm:grid-cols-2">
          {["Reception", "Consultation Room", "Care Team", "Doctor Profile"].map((item) => (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center font-bold shadow-sm" key={item}>{item}</div>
          ))}
        </div>
      </div>
    </PageShell>
  );
}

function AdminPage({ go }: { go: (href: string) => void }) {
  const [summary, setSummary] = useState<AdminSummary | null>(null);
  const [state, setState] = useState<ApiState>({ status: "loading", message: "Loading admin dashboard..." });

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const storedToken = window.sessionStorage.getItem("clinic-admin-token") || "";
        const headers = storedToken ? { Authorization: `Bearer ${storedToken}` } : undefined;
        const response = await fetch("/api/admin/summary", { headers });
        const data = await response.json();
        if (!active) return;

        if (response.status === 401) {
          const token = window.prompt("Enter admin token");

          if (token) {
            window.sessionStorage.setItem("clinic-admin-token", token);
            loadDashboard();
            return;
          }
        }

        if (!response.ok) {
          setState({ status: "error", message: data.message || "Could not load admin dashboard." });
          return;
        }

        setSummary(data);
        setState({ status: "success", message: "" });
      } catch {
        if (active) {
          setState({ status: "error", message: "Could not connect to the admin API." });
        }
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  const appointmentRows = summary?.appointments ?? [];
  const contactRows = summary?.contacts ?? [];
  const mediaRows = summary?.media ?? [];

  return (
    <PageShell
      title="Clinic Admin"
      subtitle="Review appointment requests, patient messages, media status, and content readiness from one operations view."
    >
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="grid gap-6">
          <div className="grid gap-4 md:grid-cols-3">
            <AdminMetric icon={<CalendarCheck />} label="Appointment requests" value={summary?.counts.appointments ?? 0} />
            <AdminMetric icon={<MessageCircle />} label="Patient messages" value={summary?.counts.contacts ?? 0} />
            <AdminMetric icon={<UploadCloud />} label="Media assets" value={summary?.counts.media ?? 0} />
          </div>

          {state.status === "loading" && <AdminNotice tone="neutral" text={state.message} />}
          {state.status === "error" && <AdminNotice tone="error" text={state.message} />}
          {summary?.mode === "demo" && (
            <AdminNotice
              tone="neutral"
              text="Demo mode is active because Supabase is not configured. Add Supabase env values to show real clinic requests."
            />
          )}

          <AdminPanel
            action={
              <button className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-bold hover:bg-slate-50" onClick={() => go("/appointment")} type="button">
                <CalendarCheck size={16} />
                New request
              </button>
            }
            icon={<CalendarCheck />}
            title="Recent Appointment Requests"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-slate-200 text-xs font-black uppercase text-slate-500">
                  <tr>
                    <th className="py-3 pr-4">Patient</th>
                    <th className="py-3 pr-4">Preference</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointmentRows.map((item) => (
                    <tr key={item.id}>
                      <td className="py-4 pr-4">
                        <p className="font-bold text-slate-950">{item.patientName}</p>
                        <p className="mt-1 text-slate-500">{item.phone}</p>
                      </td>
                      <td className="py-4 pr-4 text-slate-700">
                        {displayName(item.preferredDoctor, doctors) || displayName(item.preferredService, services) || "No preference"}
                      </td>
                      <td className="py-4 pr-4 text-slate-700">{item.preferredDate || "Flexible"}</td>
                      <td className="py-4 pr-4"><StatusPill text={item.status} /></td>
                      <td className="py-4 text-slate-500">{formatAdminDate(item.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminPanel>

          <AdminPanel icon={<MessageCircle />} title="Recent Messages">
            <div className="grid gap-3">
              {contactRows.map((item) => (
                <div className="rounded-md border border-slate-200 p-4" key={item.id}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-black">{item.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{item.email || item.phone || "No contact detail"}</p>
                    </div>
                    <StatusPill text={item.status} />
                  </div>
                  <p className="mt-3 leading-7 text-slate-700">{item.message}</p>
                </div>
              ))}
            </div>
          </AdminPanel>
        </div>

        <aside className="grid gap-6">
          <AdminPanel icon={<FileText />} title="Content Readiness">
            <div className="grid gap-3">
              <ChecklistItem label="Replace placeholder clinic details" done={!site.address.includes("PLACEHOLDER")} />
              <ChecklistItem label="Doctor profiles added" done={doctors.length > 0} />
              <ChecklistItem label="Service pages connected" done={services.length > 0} />
              <ChecklistItem label="Legal copy reviewed" done={false} />
              <ChecklistItem label="Real testimonials only" done={true} />
            </div>
          </AdminPanel>

          <AdminPanel
            action={
              <button className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-bold hover:bg-slate-50" onClick={() => go("/gallery")} type="button">
                <UploadCloud size={16} />
                Upload
              </button>
            }
            icon={<BarChart3 />}
            title="Media Review"
          >
            <div className="grid gap-3">
              {mediaRows.map((item) => (
                <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 p-3" key={item.id}>
                  <div>
                    <p className="font-bold capitalize">{item.category}</p>
                    <p className="text-sm text-slate-500">{item.resourceType} · {formatAdminDate(item.createdAt)}</p>
                  </div>
                  <StatusPill text={item.approved ? "approved" : "pending"} />
                </div>
              ))}
            </div>
          </AdminPanel>

          <AdminPanel icon={<Search />} title="Admin Notes">
            <p className="leading-7 text-slate-600">
              This dashboard is intentionally scoped to request review and content readiness. Configure ADMIN_TOKEN before exposing real clinic requests on a live domain.
            </p>
          </AdminPanel>
        </aside>
      </div>
    </PageShell>
  );
}

function BlogPage() {
  return (
    <PageShell title="Health Tips" subtitle="Educational posts can be added here with doctor/client approval and medical disclaimers.">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-black">Sample educational article slot</h2>
        <p className="mt-3 leading-7 text-slate-600">Blog content should stay general, educational, and client-approved.</p>
      </div>
    </PageShell>
  );
}

function LegalPage({ title }: { title: string }) {
  return (
    <PageShell title={title} subtitle="Replace this draft with client-approved legal content before launch.">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 leading-8 text-slate-700 shadow-sm">
        This website collects appointment/contact information only for clinic follow-up. Do not collect sensitive medical history in this MVP.
      </div>
    </PageShell>
  );
}

function AppointmentForm() {
  const [state, setState] = useState<ApiState>({ status: "idle", message: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ status: "loading", message: "Submitting request..." });
    const form = new FormData(event.currentTarget);

    const payload = {
      patientName: String(form.get("patientName") || ""),
      phone: String(form.get("phone") || ""),
      email: String(form.get("email") || ""),
      preferredDoctor: String(form.get("preferredDoctor") || ""),
      preferredService: String(form.get("preferredService") || ""),
      preferredLocation: String(form.get("preferredLocation") || ""),
      preferredDate: String(form.get("preferredDate") || ""),
      preferredTime: String(form.get("preferredTime") || ""),
      message: String(form.get("message") || ""),
      consent: form.get("consent") === "on",
    };

    const response = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    setState({ status: response.ok ? "success" : "error", message: data.message || "Something went wrong." });
  }

  return (
    <form className="grid gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:grid-cols-2" onSubmit={submit}>
      <Field label="Patient name" name="patientName" required />
      <Field label="Phone" name="phone" required />
      <Field label="Email" name="email" type="email" />
      <Select label="Preferred doctor" name="preferredDoctor" options={doctors.map((doctor) => [doctor.slug, doctor.name])} />
      <Select label="Preferred service" name="preferredService" options={services.map((service) => [service.slug, service.name])} />
      <Select label="Preferred location" name="preferredLocation" options={locations.map((location) => [location.id, location.name])} />
      <Field label="Preferred date" name="preferredDate" type="date" />
      <Field label="Preferred time" name="preferredTime" type="time" />
      <label className="grid gap-2 lg:col-span-2">
        <span className="font-bold">Message</span>
        <textarea className="min-h-32 rounded-2xl border border-slate-200 px-4 py-3 focus-ring" name="message" />
      </label>
      <label className="flex gap-3 rounded-2xl bg-slate-50 p-4 text-sm font-semibold leading-6 text-slate-700 lg:col-span-2">
        <input className="mt-1" name="consent" type="checkbox" />
        I agree to be contacted by the clinic regarding my appointment request. This is not for medical emergencies.
      </label>
      <button className="rounded-full bg-blue-700 px-6 py-4 font-bold text-white disabled:opacity-60 lg:col-span-2" disabled={state.status === "loading"} type="submit">
        Submit appointment request
      </button>
      {state.message && <Status state={state} />}
    </form>
  );
}

function ContactForm() {
  const [state, setState] = useState<ApiState>({ status: "idle", message: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ status: "loading", message: "Sending message..." });
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") || ""),
        phone: String(form.get("phone") || ""),
        email: String(form.get("email") || ""),
        message: String(form.get("message") || ""),
        consent: form.get("consent") === "on",
      }),
    });
    const data = await response.json();
    setState({ status: response.ok ? "success" : "error", message: data.message || "Something went wrong." });
  }

  return (
    <form className="grid gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm" onSubmit={submit}>
      <Field label="Name" name="name" required />
      <Field label="Phone" name="phone" />
      <Field label="Email" name="email" type="email" />
      <label className="grid gap-2">
        <span className="font-bold">Message</span>
        <textarea className="min-h-32 rounded-2xl border border-slate-200 px-4 py-3 focus-ring" name="message" required />
      </label>
      <label className="flex gap-3 rounded-2xl bg-slate-50 p-4 text-sm font-semibold leading-6 text-slate-700">
        <input className="mt-1" name="consent" type="checkbox" />
        I agree to be contacted by the clinic.
      </label>
      <button className="rounded-full bg-blue-700 px-6 py-4 font-bold text-white" type="submit">Send message</button>
      {state.message && <Status state={state} />}
    </form>
  );
}

function MediaUpload() {
  const [state, setState] = useState<ApiState>({ status: "idle", message: "" });
  const [assetUrl, setAssetUrl] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ status: "loading", message: "Uploading media..." });
    setAssetUrl("");

    const formData = new FormData(event.currentTarget);

    async function uploadWithToken(token: string) {
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
      return fetch("/api/media/upload", {
        method: "POST",
        headers,
        body: formData,
      });
    }

    let storedToken = window.sessionStorage.getItem("clinic-admin-token") || "";
    let response = await uploadWithToken(storedToken);

    if (response.status === 401) {
      const token = window.prompt("Enter admin token");

      if (token) {
        window.sessionStorage.setItem("clinic-admin-token", token);
        storedToken = token;
        response = await uploadWithToken(storedToken);
      }
    }

    const data = await response.json();

    setState({
      status: response.ok ? "success" : "error",
      message: data.message || "Something went wrong.",
    });
    setAssetUrl(data.asset?.url || "");
  }

  return (
    <form className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm" onSubmit={submit}>
      <div className="mb-5 inline-flex rounded-2xl bg-teal-50 p-3 text-teal-700">
        <UploadCloud />
      </div>
      <h2 className="text-2xl font-black">Cloudinary media upload</h2>
      <p className="mt-3 leading-7 text-slate-600">
        Upload approved clinic images or videos. Without Cloudinary env values, this runs in demo mode.
      </p>
      <div className="mt-6 grid gap-5">
        <label className="grid gap-2">
          <span className="font-bold">Image or video</span>
          <input accept="image/*,video/*" className="rounded-2xl border border-slate-200 px-4 py-3 focus-ring" name="file" required type="file" />
        </label>
        <Field label="Alt text / description" name="altText" />
        <Select
          label="Category"
          name="category"
          options={[
            ["clinic", "Clinic"],
            ["doctor", "Doctor"],
            ["team", "Team"],
            ["equipment", "Equipment"],
            ["gallery", "Gallery"],
          ]}
        />
        <button className="rounded-full bg-teal-700 px-6 py-4 font-bold text-white" disabled={state.status === "loading"} type="submit">
          Upload media
        </button>
        {state.message && <Status state={state} />}
        {assetUrl && (
          <a className="break-all rounded-2xl bg-slate-50 p-4 text-sm font-bold text-blue-700" href={assetUrl} rel="noreferrer" target="_blank">
            {assetUrl}
          </a>
        )}
      </div>
    </form>
  );
}

function Field({ label, name, type = "text", required = false }: { label: string; name: string; type?: string; required?: boolean }) {
  return (
    <label className="grid gap-2">
      <span className="font-bold">{label}</span>
      <input className="rounded-2xl border border-slate-200 px-4 py-3 focus-ring" name={name} required={required} type={type} />
    </label>
  );
}

function Select({ label, name, options }: { label: string; name: string; options: string[][] }) {
  return (
    <label className="grid gap-2">
      <span className="font-bold">{label}</span>
      <select className="rounded-2xl border border-slate-200 px-4 py-3 focus-ring" name={name}>
        <option value="">No preference</option>
        {options.map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
    </label>
  );
}

function Status({ state }: { state: ApiState }) {
  return (
    <div className={`rounded-md p-4 text-sm font-bold lg:col-span-2 ${state.status === "error" ? "bg-red-50 text-red-700" : "bg-teal-50 text-teal-700"}`}>
      {state.message}
    </div>
  );
}

function AdminPanel({
  action,
  children,
  icon,
  title,
}: {
  action?: React.ReactNode;
  children: React.ReactNode;
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-md bg-blue-50 text-[#145a9f]">{icon}</span>
          <h2 className="text-lg font-black">{title}</h2>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function AdminMetric({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex size-11 items-center justify-center rounded-md bg-teal-50 text-[#0f5d64]">{icon}</span>
        <span className="text-3xl font-black text-slate-950">{value}</span>
      </div>
      <p className="mt-4 text-sm font-bold text-slate-500">{label}</p>
    </div>
  );
}

function AdminNotice({ text, tone }: { text: string; tone: "neutral" | "error" }) {
  return (
    <div className={`rounded-md border p-4 text-sm font-semibold leading-6 ${
      tone === "error" ? "border-red-200 bg-red-50 text-red-800" : "border-blue-100 bg-blue-50 text-[#145a9f]"
    }`}>
      {text}
    </div>
  );
}

function ChecklistItem({ done, label }: { done: boolean; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-slate-200 p-3">
      <span className={`inline-flex size-6 items-center justify-center rounded-full ${done ? "bg-teal-100 text-[#0f5d64]" : "bg-amber-100 text-amber-700"}`}>
        <CheckCircle2 size={16} />
      </span>
      <span className="text-sm font-bold text-slate-700">{label}</span>
    </div>
  );
}

function StatusPill({ text }: { text: string }) {
  const isPositive = ["confirmed", "approved", "done"].includes(text.toLowerCase());
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-black uppercase ${
      isPositive ? "bg-teal-100 text-[#0f5d64]" : "bg-amber-100 text-amber-800"
    }`}>
      {text}
    </span>
  );
}

function displayName(slug: string | null | undefined, items: Array<{ slug: string; name: string }>) {
  if (!slug) return "";
  return items.find((item) => item.slug === slug)?.name || slug;
}

function formatAdminDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function Section({ eyebrow, title, children }: { eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-slate-200 bg-slate-50 px-4 py-16">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-black uppercase tracking-[0.18em] text-[#0f5d64]">{eyebrow}</p>
        <h2 className="mt-3 text-4xl font-black tracking-tight">{title}</h2>
        <div className="mt-8">{children}</div>
      </div>
    </section>
  );
}

function PageShell({ title, subtitle, children }: { title: string; subtitle: string; children?: React.ReactNode }) {
  return (
    <section className="px-4 py-16">
      <div className="mx-auto max-w-7xl">
        <p className="text-sm font-black uppercase tracking-[0.18em] text-[#0f5d64]">MediPresence</p>
        <h1 className="mt-3 max-w-4xl text-5xl font-black tracking-tight">{title}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{subtitle}</p>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

function CardGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

function FeatureCard({ icon, title, text, onClick }: { icon: React.ReactNode; title: string; text: string; onClick: () => void }) {
  return (
    <button className="rounded-lg border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl" onClick={onClick} type="button">
      <div className="mb-5 inline-flex rounded-md bg-blue-50 p-3 text-[#145a9f]">{icon}</div>
      <h3 className="text-2xl font-black">{title}</h3>
      <p className="mt-3 leading-7 text-slate-600">{text}</p>
    </button>
  );
}

function DoctorCard({ doctor, go }: { doctor: (typeof doctors)[number]; go: (href: string) => void }) {
  return (
    <button className="overflow-hidden rounded-lg border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-xl" onClick={() => go(`/doctors/${doctor.slug}`)} type="button">
      <img className="aspect-[4/3] w-full bg-blue-50 object-cover" src={doctor.image} alt={doctor.name} />
      <div className="p-6">
        <h3 className="text-2xl font-black">{doctor.name}</h3>
        <p className="mt-2 font-bold text-[#145a9f]">{doctor.specialty}</p>
        <p className="mt-3 leading-7 text-slate-600">{doctor.bio}</p>
      </div>
    </button>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-black text-slate-950">{value}</p>
    </div>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="mt-4 flex gap-3 rounded-2xl bg-slate-50 p-4 first:mt-0">
      <span className="text-blue-700">{icon}</span>
      <div>
        <p className="text-sm font-bold text-slate-500">{label}</p>
        <p className="mt-1 font-bold text-slate-950">{value}</p>
      </div>
    </div>
  );
}

function MobileCta({ go }: { go: (href: string) => void }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white p-2 shadow-2xl lg:hidden">
      <div className="grid grid-cols-3 gap-2">
        <a className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-sm font-black" href={phoneHref(site.phone)}>
          <Phone size={17} /> Call
        </a>
        <a className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-black text-white" href={whatsappHref(site.whatsapp)}>
          <MessageCircle size={17} /> WhatsApp
        </a>
        <button className="flex items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 text-sm font-black text-white" onClick={() => go("/appointment")} type="button">
          <CalendarCheck size={17} /> Book
        </button>
      </div>
    </div>
  );
}

function Footer({ go }: { go: (href: string) => void }) {
  return (
    <footer className="bg-slate-950 px-4 pb-28 pt-12 text-white lg:pb-12">
      <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
        <div>
          <h2 className="text-2xl font-black">{site.name}</h2>
          <p className="mt-3 leading-7 text-slate-300">{site.tagline}</p>
        </div>
        <div>
          <h3 className="font-black">Quick Links</h3>
          <div className="mt-3 grid gap-2">
            {["/about", "/appointment", "/privacy-policy", "/terms"].map((href) => (
              <button className="w-fit text-slate-300 hover:text-white" key={href} onClick={() => go(href)} type="button">{href.replace("/", "").replace("-", " ") || "home"}</button>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-black">Contact</h3>
          <p className="mt-3 text-slate-300">{site.phone}</p>
          <p className="mt-2 text-slate-300">{site.email}</p>
          <p className="mt-2 text-slate-300">{site.address}</p>
        </div>
      </div>
    </footer>
  );
}
