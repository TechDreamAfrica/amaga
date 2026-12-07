import {
  BookMarked,
  Clapperboard,
  Feather,
  Globe2,
  Languages,
  Music4,
  Video,
} from "lucide-react";

const categories = [
  {
    icon: BookMarked,
    title: "Ghanaian Stories",
    body: "Folktales, short stories, personal narratives and fiction rooted in Ghanaian life.",
    accent: "border-l-ghana-red",
  },
  {
    icon: Clapperboard,
    title: "Movie and TV Scripts",
    body: "Screenplays, dialogue, story outlines and scene descriptions for film and television.",
    accent: "border-l-gold",
  },
  {
    icon: Music4,
    title: "Music and Lyrics",
    body: "Original lyrics, songwriting ideas, music concepts and artist narratives.",
    accent: "border-l-ghana-green",
  },
  {
    icon: Video,
    title: "Documentaries",
    body: "Documentary scripts, interviews, historical accounts and narration.",
    accent: "border-l-ghana-red",
  },
  {
    icon: Feather,
    title: "Poetry and Literature",
    body: "Poems, novels, creative writing and literary works in any Ghanaian language.",
    accent: "border-l-gold",
  },
  {
    icon: Languages,
    title: "Languages and Culture",
    body: "Ghanaian language content, expressions, cultural explanations and authorised traditional narratives.",
    accent: "border-l-ghana-green",
  },
];

export function WhatWeAreBuilding() {
  return (
    <section id="building" className="section-y scroll-mt-20 border-b border-slate-200 bg-cream">
      <div className="container-page">
        <div className="max-w-2xl">
          <span className="eyebrow">What we are building</span>
          <h2 className="h2 mt-3">An AI That Understands Ghanaian Creativity.</h2>
          <p className="lede mt-4">
            We are developing an AI system designed to understand and generate creative content
            rooted in Ghanaian stories, languages, history, culture and contemporary experiences.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(({ icon: Icon, title, body, accent }, i) => (
            <article
              key={title}
              className={`group rounded-xl border border-slate-200 border-l-2 bg-white p-5 transition-colors hover:border-slate-300 ${accent}`}
            >
              <div className="flex items-start justify-between">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-gold-pale">
                  <Icon className="h-[19px] w-[19px] text-navy" aria-hidden />
                </span>
                <span className="text-[11px] font-semibold tabular-nums text-slate-300">
                  0{i + 1}
                </span>
              </div>
              <h3 className="mt-4 text-[15.5px] font-semibold text-navy">{title}</h3>
              <p className="mt-1.5 text-[13.5px] leading-6 text-slate-600">{body}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center">
          <p className="inline-flex items-start gap-2.5 text-[13px] leading-6 text-slate-600">
            <Globe2 className="mt-0.5 h-4 w-4 shrink-0 text-ghana-green" aria-hidden />
            Contributions are welcome in English and in Ghanaian languages — Twi, Fante, Ewe, Ga,
            Dangme, Dagbani and others.
          </p>
          <span className="rounded-full border border-slate-200 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Culturally grounded
          </span>
        </div>
      </div>
    </section>
  );
}
