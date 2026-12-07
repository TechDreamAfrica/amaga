import Link from "next/link";
import Image from "next/image";
import { BookOpen, Clapperboard, Music, Film, Feather, Languages, Heart, ShieldCheck, Sparkles, Users, ChevronDown, ArrowRight, Upload, SearchCheck, Bot } from "lucide-react";
import ContributeForm from "./components/ContributeForm";

const building = [
  { icon: BookOpen, title: "Ghanaian Stories", text: "Folktales, short stories, personal narratives, and fiction." },
  { icon: Clapperboard, title: "Movie and TV Scripts", text: "Screenplays, dialogue, story outlines, and scene descriptions." },
  { icon: Music, title: "Music and Lyrics", text: "Original lyrics, songwriting ideas, music concepts, and artist narratives." },
  { icon: Film, title: "Documentaries", text: "Documentary scripts, interviews, historical accounts, and narration." },
  { icon: Feather, title: "Poetry and Literature", text: "Poems, novels, creative writing, and literary works." },
  { icon: Languages, title: "Languages and Culture", text: "Ghanaian language content, expressions, cultural explanations, and authorized traditional narratives." },
];

const why = [
  "Preserve Ghanaian stories and creative knowledge.",
  "Improve AI understanding of Ghanaian languages.",
  "Support emerging storytellers and filmmakers.",
  "Encourage new creative opportunities.",
  "Develop AI tools for Ghanaian creatives.",
  "Strengthen African representation in AI technology.",
];

const steps = [
  { icon: Upload, title: "Step 1 – Share Your Work", text: "Submit an original story, screenplay, poem, song, interview, or other creative contribution." },
  { icon: SearchCheck, title: "Step 2 – We Review It", text: "Our team checks the submission, ownership information, permissions, content quality, and cultural considerations." },
  { icon: Bot, title: "Step 3 – Help Shape Ghana's Creative AI", text: "Only content with the necessary permissions and approvals is included in the relevant research or training datasets." },
];

const who = ["Storytellers", "Authors and writers", "Musicians and songwriters", "Screenwriters", "Film producers", "Actors and theatre practitioners", "Documentary filmmakers", "Poets", "Cultural researchers", "Historians", "Language researchers", "Students", "Traditional knowledge custodians", "Creative organizations"];

const faqs = [
  ["What type of content can I submit?", "Original stories, scripts, poems, songs, interviews, documentary materials, language resources, and other creative content."],
  ["Can I submit content in Twi, Fante, Ewe, Ga, or other Ghanaian languages?", "Yes. We welcome contributions in Ghanaian languages. Please identify the language when submitting."],
  ["Do I have to be a professional creative?", "No. Anyone with original work and the necessary rights or authorization can contribute."],
  ["Will I lose ownership of my work?", "No. Submitting your work does not automatically transfer ownership. Any permissions you grant must be clearly explained in the contribution agreement."],
  ["Will my work automatically be used to train AI?", "No. Every submission is reviewed. Only material with the necessary rights and permissions may be used for the purposes authorized by the contributor."],
  ["Can I submit traditional Ghanaian folktales?", "Traditional cultural expressions require special care. We welcome properly authorized cultural documentation and community-approved contributions. Additional permissions may be required."],
  ["Can I withdraw my contribution?", "Yes — see the withdrawal process in our Privacy Policy. Withdrawal stops future use and removes your work from future datasets; it cannot undo model training that has already happened or copies already incorporated into model development. We explain this clearly before you submit."],
  ["Will I be paid for my contribution?", "This project does not promise payment, royalties, or other benefits for contributions unless a separate formal arrangement is agreed in writing. If compensation is ever offered, it will be stated clearly in that arrangement — never assumed."],
];

export default function Home() {
  return (
    <>
      {/* A · Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-gold bg-gold/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-navy"><Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Ghana Creative AI</p>
            <h1 className="mt-4 text-4xl font-black leading-[1.05] tracking-tight text-navy sm:text-5xl">Your Story Deserves to Be Part of the Future.</h1>
            <p className="mt-4 text-lg leading-relaxed text-slate-700">
              We are building a Ghana-focused Creative AI powered by stories, scripts, music, cultural knowledge, and creative expressions from Ghanaian people. Contribute your original work and help preserve, celebrate, and inspire the next generation of Ghanaian creativity.
            </p>
            <p className="mt-3 text-sm font-semibold text-slate-600">Your stories. Your creativity. Our culture. Help us build an AI that understands Ghanaian stories, languages, music, films, and creative expressions.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="#contribute" className="inline-flex items-center justify-center gap-2 rounded-md bg-gold px-6 py-3.5 text-base font-extrabold text-navy hover:bg-gold-dark hover:text-white">Contribute Your Work <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
              <Link href="#building" className="inline-flex items-center justify-center rounded-md border-2 border-navy px-6 py-3.5 text-base font-bold text-navy hover:bg-navy hover:text-white">Discover the Project</Link>
            </div>
            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-500"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-ghana-green" aria-hidden="true" /> No account needed · You keep ownership · Permissions are explicit and optional · Every submission is reviewed before any use</p>
          </div>
          <figure className="overflow-hidden rounded-lg border border-slate-200 bg-mist">
            <Image src="/images/hero.jpg" alt="Ghanaian storytellers, writers, filmmakers and musicians in traditional dress, arranged in the shape of the map of Ghana" width={900} height={900} priority className="h-auto w-full object-cover" />
            <figcaption className="px-4 py-3 text-xs leading-relaxed text-slate-600">Ghanaian storytellers, writers, filmmakers, musicians, and creative professionals — the voices this project is built around.</figcaption>
          </figure>
        </div>
      </section>

      {/* B · What we are building */}
      <section id="building" className="bg-mist">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-3xl font-black tracking-tight text-navy sm:text-4xl">An AI That Understands Ghanaian Creativity.</h2>
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-700">We are developing an AI system designed to understand and generate creative content rooted in Ghanaian stories, languages, history, culture, and contemporary experiences.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {building.map((c) => (
              <article key={c.title} className="rounded-lg border border-slate-200 bg-white p-5">
                <c.icon className="h-8 w-8 text-ghana-red" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-extrabold text-navy">{c.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{c.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* C · Why it matters */}
      <section id="why" className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-3xl font-black tracking-tight text-navy sm:text-4xl">Help Preserve and Grow Ghanaian Creativity.</h2>
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-700">
            Ghana has a rich creative heritage, but much of its creative knowledge and language content is scattered across communities, personal collections, archives, and individual creators. Your contribution can help build a rich, diverse, ethically sourced Ghanaian creative dataset.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {why.map((w) => (
              <li key={w} className="flex items-start gap-3 rounded-lg border border-slate-200 p-4"><Heart className="mt-0.5 h-5 w-5 shrink-0 text-ghana-green" aria-hidden="true" /><span className="text-[15px] font-medium text-slate-800">{w}</span></li>
            ))}
          </ul>
          <p className="mt-5 rounded-md bg-mist p-4 text-sm text-slate-600"><strong className="text-navy">Please note:</strong> Not every submission will become training data. Every submission is reviewed for rights, permissions, quality, and cultural considerations before any approved use.</p>
        </div>
      </section>

      {/* D · Contribution form */}
      <section id="contribute" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <h2 className="text-3xl font-black tracking-tight text-navy sm:text-4xl">Share Your Creative Work</h2>
          <p className="mt-3 text-lg leading-relaxed text-slate-700">Have a story, script, poem, song, documentary concept, or cultural narrative? We would love to hear from you.</p>
          <div className="mt-8"><ContributeForm /></div>
        </div>
      </section>

      {/* E · How it works */}
      <section id="how" className="bg-mist">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-3xl font-black tracking-tight text-navy sm:text-4xl">How It Works</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((s) => (
              <article key={s.title} className="rounded-lg border border-slate-200 bg-white p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-md bg-navy"><s.icon className="h-6 w-6 text-gold" aria-hidden="true" /></span>
                <h3 className="mt-4 text-lg font-extrabold text-navy">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* F · Who can contribute */}
      <section id="who" className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-3xl font-black tracking-tight text-navy sm:text-4xl">This Project Is for Every Ghanaian Creative.</h2>
          <p className="mt-3 max-w-3xl text-lg leading-relaxed text-slate-700">We encourage contributions from all regions and Ghanaian language communities — at home and in the diaspora.</p>
          <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {who.map((w) => (
              <li key={w} className="flex items-center gap-2 rounded-md border border-slate-200 bg-mist px-3 py-3 text-sm font-semibold text-navy"><Users className="h-4 w-4 shrink-0 text-ghana-red" aria-hidden="true" />{w}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* G · FAQ */}
      <section id="faq" className="bg-mist">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <h2 className="text-3xl font-black tracking-tight text-navy sm:text-4xl">Frequently Asked Questions</h2>
          <div className="mt-8 space-y-3">
            {faqs.map(([q, a]) => (
              <details key={q} className="group rounded-lg border border-slate-200 bg-white p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-bold text-navy">
                  {q}<ChevronDown className="h-5 w-5 shrink-0 text-ghana-red transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* H · Final CTA */}
      <section className="bg-navy">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
          <h2 className="text-3xl font-black tracking-tight text-white sm:text-4xl">Let's Build the Future of Ghanaian Creativity Together.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-slate-200">Every story matters. Every language matters. Every creative voice matters. Share your work and help shape an AI that represents Ghanaian creativity.</p>
          <Link href="#contribute" className="mt-7 inline-flex items-center gap-2 rounded-md bg-gold px-7 py-3.5 text-base font-extrabold text-navy hover:bg-gold-dark hover:text-white">Contribute Your Work Today <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
        </div>
      </section>
    </>
  );
}
