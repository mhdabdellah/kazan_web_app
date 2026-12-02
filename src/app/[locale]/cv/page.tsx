"use client";

import {
  ArrowLeft,
  Award,
  Briefcase,
  Code2,
  Cpu,
  Database,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  Server,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { Logo } from "@/components/ui/Logo";
import { site } from "@/lib/site";

export default function EngineerCvPage() {
  const { locale } = useLocale();
  const [cvLang, setCvLang] = useState<"tr" | "en">(locale === "tr" ? "tr" : "en");
  const t = (en: string, tr: string) => (cvLang === "tr" ? tr : en);
  const eng = site.engineer;

  const education = [
    {
      school: t("Gazi University, Ankara, Türkiye", "Gazi Üniversitesi, Ankara, Türkiye"),
      period: t("2025 – Present", "2025 – Günümüz"),
      degree: t(
        "Ph.D. Program in Information Systems (Ongoing)",
        "Bilişim Sistemleri Doktora Programı (Devam ediyor)",
      ),
    },
    {
      school: t("University of Nouakchott, Nouakchott, Mauritania", "Nouakchott Üniversitesi, Nouakchott, Moritanya"),
      period: "2023",
      degree: t(
        "Professional Master's in Computer Science, Data Science & Networks",
        "Bilgisayar Bilimleri, Veri Bilimi ve Ağlar Yüksek Lisansı (Profesyonel Yüksek Lisans)",
      ),
    },
    {
      school: t("University of Nouakchott, Nouakchott, Mauritania", "Nouakchott Üniversitesi, Nouakchott, Moritanya"),
      period: "2021",
      degree: t(
        "Internet & Intranet Development and Management (DA2I)",
        "İnternet ve İntranet Geliştirme ve Yönetimi (DA2I)",
      ),
    },
  ];

  const experience = [
    {
      org: t(
        "Independent National Electoral Commission (CENI), Nouakchott, Mauritania",
        "Bağımsız Ulusal Seçim Komisyonu (CENI), Nouakchott, Moritanya",
      ),
      subtitle: t(
        "National electoral infrastructure digitalization project under consecutive two-year contracts",
        "Ardışık iki yıllık sözleşme kapsamında yürütülen ulusal seçim altyapısı dijitalleştirme projesi",
      ),
      role: t("Software Engineer — Mobile & Web Developer", "Yazılım Mühendisi — Mobil ve Web Geliştirici"),
      period: "2024 – 2025",
      bullets: [
        t(
          "Designed and developed an integrated software system (mobile app, web supervision dashboard, and centralized backend) to digitalize electoral equipment tracking.",
          "Seçim ekipmanı takibini dijitalleştirmek amacıyla mobil uygulama, web gözetim paneli ve merkezi backend mimarisinden oluşan entegre bir yazılım sistemi tasarladı ve geliştirdi.",
        ),
        t(
          "Built the mobile app for real-time field equipment tracking and the web-based audit interface supporting centralized data management.",
          "Saha ekipmanlarının gerçek zamanlı takibini sağlayan mobil uygulamayı ve merkezi veri yönetimini destekleyen web tabanlı denetim arayüzünü oluşturdu.",
        ),
        t(
          "Strengthened electoral transparency by making equipment traceability verifiable before election day.",
          "Ekipman izlenebilirliğini dijitalleştirerek ve seçim gününden önce hedeflerine ulaştığını doğrulanabilir hâle getirerek seçim sürecinin şeffaflığını güçlendirdi.",
        ),
      ],
    },
    {
      org: "Software Savants",
      subtitle: "",
      role: t("Software Engineer — Flutter Developer", "Yazılım Mühendisi — Flutter Geliştirici"),
      period: t("2023 – Oct 2024", "2023 – Ekim 2024"),
      bullets: [
        t(
          "Led Flutter-based design, development, and continuous improvement across multiple production mobile applications.",
          "Birden fazla mobil uygulama projesinin Flutter tabanlı tasarım, geliştirme ve sürdürülebilir iyileştirme süreçlerini yürüttü.",
        ),
      ],
    },
    {
      org: "SELAMPAY",
      subtitle: "",
      role: t(
        "Full-Stack Developer | Software & AI Engineer",
        "Full-Stack Geliştirici | Yazılım ve Yapay Zekâ Mühendisi",
      ),
      period: "2021 – 2023",
      bullets: [
        t(
          "Developed a multi-platform (mobile, web, desktop) attendance system combining image, video, and audio recognition via entry security cameras for Master's thesis.",
          "Giriş güvenlik kameraları üzerinden görüntü, video ve ses tanımayı birleştirerek şirketlere güvenli devam takibi sunan çok platformlu (mobil, web ve masaüstü) sistemi yüksek lisans mezuniyet projesi kapsamında geliştirdi.",
        ),
        t(
          "Integrated AI models for face recognition, classification, and object detection into existing mobile solutions.",
          "Yüz tanıma, sınıflandırma ve nesne tespiti amaçlı yapay zekâ modellerini entegre ederek şirketin mevcut mobil çözümlerinin işlevselliğini iyileştirdi.",
        ),
        t(
          "Built Firebase & Cloud Functions components and deployed applications to Google Cloud Platform (GCP).",
          "Cloud Functions dâhil Firebase ve bulut bileşenlerini oluşturarak uygulamaların Google Cloud Platform (GCP) ortamlarına dağıtımını gerçekleştirdi.",
        ),
      ],
    },
    {
      org: t(
        "Freelance & Personal Software Projects (incl. KAZAN Menswear B2B ERP/CRM)",
        "Serbest ve Kişisel Yazılım Projeleri (KAZAN Menswear B2B ERP/CRM dâhil)",
      ),
      subtitle: "",
      role: t("Full-Stack & Flutter Developer", "Full-Stack ve Flutter Geliştirici"),
      period: t("2021 – Present", "2021 – Günümüz"),
      bullets: [
        t(
          "Built end-to-end AI-powered web and mobile apps with Java, JavaScript, Python, and Dart using Spring Boot, Django, Flask, Flutter, React.js, and Next.js, with Postman-verified REST APIs.",
          "Java, JavaScript, Python ve Dart dilleri ile Spring Boot, Django, Flask, Flutter, React.js ve Next.js kullanarak yapay zekâ destekli web ve mobil projelerde frontend, backend ve Postman ile doğrulanan API katmanlarını uçtan uca geliştirdi.",
        ),
        t(
          "Integrated ML/DL components into Docker, Kubernetes, and Jenkins DevOps pipelines, deploying to Firebase, GCP, Vercel, DigitalOcean, and Render.",
          "Makine öğrenmesi ve derin öğrenme bileşenlerini Docker, Kubernetes ve Jenkins tabanlı DevOps süreçleriyle bütünleştirerek uygulamaları Firebase, GCP, Vercel, DigitalOcean ve Render ortamlarına dağıttı.",
        ),
        t(
          "Structured team version control and task tracking using Git, GitHub, and Trello.",
          "Ekip içi sürüm kontrolünü ve görev takibini Git, GitHub ve Trello araçlarıyla yapılandırdı.",
        ),
      ],
    },
  ];

  const skillGroups = [
    {
      icon: Code2,
      title: t("Programming Languages", "Programlama Dilleri"),
      items: "Java, Python, Dart, JavaScript, TypeScript, SQL, HTML, CSS, XML",
    },
    {
      icon: Layers,
      title: t("Frameworks & APIs", "Framework ve API"),
      items: "Spring Boot, Django, Flask, Flutter, React.js, Next.js, REST API (Postman)",
    },
    {
      icon: Cpu,
      title: t("AI & Data Science", "Yapay Zekâ ve Veri"),
      items: t(
        "Machine Learning, Deep Learning, Computer Vision (Face Recognition, Object Detection, Classification), Audio Recognition",
        "Makine Öğrenmesi, Derin Öğrenme, Görüntü İşleme (Yüz Tanıma, Nesne Tespiti, Sınıflandırma), Ses Tanıma",
      ),
    },
    {
      icon: Database,
      title: t("Databases", "Veritabanları"),
      items: "PostgreSQL (Prisma), MySQL, SQL Server, MongoDB, Firebase",
    },
    {
      icon: Server,
      title: t("DevOps & Cloud", "DevOps ve Bulut"),
      items: "Docker, Docker Compose, Kubernetes, Jenkins, Google Cloud Platform (GCP), Firebase (Cloud Functions), Vercel, DigitalOcean, Render",
    },
    {
      icon: Wrench,
      title: t("Tools & Methodologies", "Araçlar ve Yöntemler"),
      items: t(
        "Git, GitHub, Trello, Agile Methodologies, UML, Merise, Design Patterns",
        "Git, GitHub, Trello, Çevik (Agile) Yöntemler, UML, Merise, Tasarım Kalıpları",
      ),
    },
  ];

  return (
    <div className="min-h-dvh bg-[#F7F8FA] text-[#1A1D24]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-md print:hidden">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href={`/${locale}`}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3.5 py-1.5 text-xs font-semibold text-navy hover:border-gold-deep"
            >
              <ArrowLeft className="rtl-flip h-3.5 w-3.5" />
              <span>{t("Back to KAZAN Website", "KAZAN Sitesine Dön")}</span>
            </Link>
            <div className="hidden sm:block">
              <Logo tone="dark" />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex rounded-full border border-line bg-canvas p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setCvLang("en")}
                className={`rounded-full px-3 py-1 transition-colors ${
                  cvLang === "en" ? "bg-navy text-gold" : "text-slate hover:text-navy"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setCvLang("tr")}
                className={`rounded-full px-3 py-1 transition-colors ${
                  cvLang === "tr" ? "bg-navy text-gold" : "text-slate hover:text-navy"
                }`}
              >
                TR
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-9 items-center gap-2 rounded-full bg-navy px-4 text-xs font-semibold text-gold hover:bg-navy-soft"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{t("Print / PDF", "Yazdır / PDF")}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main CV Container */}
      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        {/* Hero Header Card */}
        <section className="overflow-hidden rounded-3xl border border-line bg-navy p-7 text-white shadow-lift sm:p-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="text-start">
              <p className="eyebrow text-gold">
                {t("Software Architect · KAZAN Menswear Digital Platform", "Yazılım Mimarı · KAZAN Menswear Dijital Platformu")}
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-wide text-white sm:text-4xl">
                {eng.name}
              </h1>
              <p className="mt-2 text-sm text-white/80 sm:text-base">
                {t(eng.titleEn, eng.titleTr)}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-white/75">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-gold" />
                  {eng.location}
                </span>
                <a href={`mailto:${eng.email}`} className="inline-flex items-center gap-1.5 hover:text-gold" dir="ltr">
                  <Mail className="h-3.5 w-3.5 text-gold" />
                  {eng.email}
                </a>
                <a href={eng.phoneHref} className="inline-flex items-center gap-1.5 hover:text-gold" dir="ltr">
                  <Phone className="h-3.5 w-3.5 text-gold" />
                  {eng.phoneDisplay}
                </a>
              </div>
            </div>

            {/* Direct Action Links */}
            <div className="flex flex-wrap gap-2.5 md:flex-col md:items-end print:hidden">
              <a
                href={eng.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 text-xs font-semibold text-white hover:border-gold hover:text-gold"
              >
                <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                  <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.16c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                </svg>
                <span>{eng.githubDisplay}</span>
              </a>
              <a
                href={eng.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 text-xs font-semibold text-white hover:border-gold hover:text-gold"
              >
                <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 fill-current text-gold">
                  <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9h4v12H3V9Zm7 0h3.8v1.64h.05c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.58c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.95V21h-4V9Z" />
                </svg>
                <span>LinkedIn Profile</span>
              </a>
              <a
                href={eng.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-emerald-600 px-4 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp {eng.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </section>

        <div className="mt-8 grid gap-8 lg:grid-cols-12 text-start">
          {/* Left 8 cols: Experience + Education */}
          <div className="space-y-8 lg:col-span-8">
            {/* Professional Experience */}
            <section className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
              <div className="flex items-center gap-2.5 border-b border-line pb-4">
                <Briefcase className="h-5 w-5 text-gold-deep" />
                <h2 className="font-display text-2xl font-semibold text-navy">
                  {t("Professional Experience & Projects", "Profesyonel Deneyim & Projeler")}
                </h2>
              </div>

              <div className="mt-6 space-y-6">
                {experience.map((job) => (
                  <div key={job.org} className="border-b border-line/70 pb-6 last:border-b-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-base font-bold text-navy">{job.org}</h3>
                      <span className="rounded-full bg-canvas px-3 py-0.5 font-mono text-xs font-semibold text-gold-deep">
                        {job.period}
                      </span>
                    </div>
                    {job.subtitle ? (
                      <p className="mt-1 text-xs italic text-slate">{job.subtitle}</p>
                    ) : null}
                    <p className="mt-1 text-sm font-semibold text-gold-deep">{job.role}</p>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-charcoal">
                      {job.bullets.map((b, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Education */}
            <section className="rounded-3xl border border-line bg-white p-6 shadow-soft sm:p-8">
              <div className="flex items-center gap-2.5 border-b border-line pb-4">
                <GraduationCap className="h-5 w-5 text-gold-deep" />
                <h2 className="font-display text-2xl font-semibold text-navy">
                  {t("Education", "Eğitim")}
                </h2>
              </div>

              <div className="mt-5 space-y-4">
                {education.map((edu) => (
                  <div
                    key={edu.degree}
                    className="flex flex-col justify-between gap-1 rounded-2xl border border-line bg-canvas p-4 sm:flex-row sm:items-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-navy">{edu.school}</p>
                      <p className="mt-0.5 text-sm text-charcoal">{edu.degree}</p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-semibold text-gold-deep">
                      {edu.period}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right 4 cols: Technical Skills, Languages, Certifications */}
          <div className="space-y-6 lg:col-span-4">
            {/* Languages & Certifications */}
            <section className="rounded-3xl border border-line bg-white p-6 shadow-soft">
              <div className="flex items-center gap-2 border-b border-line pb-3">
                <Globe className="h-4 w-4 text-gold-deep" />
                <h2 className="font-display text-lg font-semibold text-navy">
                  {t("Languages", "Yabancı Diller")}
                </h2>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li className="flex items-center justify-between">
                  <span className="font-semibold text-navy">{t("Arabic", "Arapça")}</span>
                  <span className="rounded-full bg-navy/5 px-2.5 py-0.5 text-xs text-slate">
                    {t("Native", "Ana dil")}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="font-semibold text-navy">{t("Turkish", "Türkçe")}</span>
                  <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs font-semibold text-gold-deep">
                    {t("Advanced / TÖMER C1", "İleri düzey / TÖMER C1")}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="font-semibold text-navy">{t("French", "Fransızca")}</span>
                  <span className="rounded-full bg-navy/5 px-2.5 py-0.5 text-xs text-slate">
                    {t("Intermediate / DELF B2", "Orta düzey / DELF B2")}
                  </span>
                </li>
                <li className="flex items-center justify-between">
                  <span className="font-semibold text-navy">{t("English", "İngilizce")}</span>
                  <span className="rounded-full bg-navy/5 px-2.5 py-0.5 text-xs text-slate">
                    {t("Intermediate", "Orta düzey")}
                  </span>
                </li>
              </ul>

              <div className="mt-6 border-t border-line pt-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-deep">
                  <Award className="h-4 w-4" />
                  <span>{t("Certifications", "Sertifikalar")}</span>
                </div>
                <p className="mt-2 text-sm text-charcoal">
                  {t(
                    "TÖMER — 1-Year Turkish Language Education (C1 Certificate)",
                    "TÖMER – 1 Yıllık Türkçe Dil Eğitimi (C1 Sertifikası)",
                  )}
                </p>
              </div>
            </section>

            {/* Technical Stack */}
            <section className="rounded-3xl border border-line bg-white p-6 shadow-soft">
              <h2 className="border-b border-line pb-3 font-display text-lg font-semibold text-navy">
                {t("Technical Expertise", "Teknik Yetkinlikler")}
              </h2>
              <div className="mt-4 space-y-4">
                {skillGroups.map((group) => {
                  const Icon = group.icon;
                  return (
                    <div key={group.title}>
                      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-deep">
                        <Icon className="h-3.5 w-3.5" />
                        <span>{group.title}</span>
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate">{group.items}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
