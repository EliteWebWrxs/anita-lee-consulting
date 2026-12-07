#!/usr/bin/env node
// Seeds the homepage's typed sections into Sanity so Anita can edit them in
// Studio (Pages → Home → "Home page content").
//
//   node scripts/seed/home-page.mjs            # writes scripts/seed/home-page.ndjson
//   npx sanity dataset import scripts/seed/home-page.ndjson <dataset> --replace   (NOT run here)
//
// Source: HOME_FALLBACK in lib/home/content.ts (the final copy from
// docs/content/pages/home.md, with its [NEEDED: …] markers kept so they show
// up in Studio as text to replace). Loaded with Node's TypeScript type
// stripping (Node >= 22.18 / 23.6), no build step.
//
// The document keeps the WordPress import's id (wp-page-home-page), which
// siteSettings.homePage already references, so --replace swaps the old
// WordPress body for the typed home content. Run it after
// content/wordpress/sanity-import.ndjson.

import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { HOME_FALLBACK } from "../../lib/home/content.ts";

export const HOME_DOC_ID = "wp-page-home-page";

const key = (...parts) => createHash("sha1").update(parts.join("/")).digest("hex").slice(0, 12);
const link = (value, path) => ({ _type: "link", _key: key(path, value.href, value.label), label: value.label, href: value.href, openInNewTab: false });
const linkObject = (value) => ({ _type: "link", label: value.label, href: value.href, openInNewTab: false });

/** The Sanity documents for the homepage, deterministic so the file only changes when the copy does. */
export function buildHomeSeed(content = HOME_FALLBACK) {
  const { seo, speakerLink, hero, path, challenge, tools, about, speaking, signup } = content;
  return [
    {
      _id: HOME_DOC_ID,
      _type: "page",
      title: "Home",
      slug: { _type: "slug", current: "home-page" },
      hideNavigation: false,
      needsReview: false,
      home: {
        _type: "homeContent",
        seo,
        speakerLink: linkObject(speakerLink),
        hero: {
          ...hero,
          primary: linkObject(hero.primary),
          secondary: linkObject(hero.secondary),
          chips: hero.chips.map((chip) => ({
            _type: "stageChip",
            _key: key("chip", chip.value),
            value: chip.value,
            label: chip.label,
            line: chip.line,
            links: chip.links.map((l) => link(l, `chip/${chip.value}`)),
          })),
        },
        path: {
          ...path,
          arcs: path.arcs.map((arc) => ({
            _type: "homeArc",
            _key: key("arc", arc.key),
            key: arc.key,
            name: arc.name,
            line: arc.line,
            links: arc.links.map((l) => link(l, `arc/${arc.key}`)),
          })),
        },
        challenge: {
          ...challenge,
          body: challenge.body,
          days: challenge.days.map((day) => ({ _type: "challengeDay", _key: key("day", day.label), ...day })),
          facts: challenge.facts.map((fact) => ({ _type: "challengeFact", _key: key("fact", fact.label), ...fact })),
          primary: linkObject(challenge.primary),
          secondary: linkObject(challenge.secondary),
        },
        tools: {
          heading: tools.heading,
          calculator: { ...tools.calculator, cta: linkObject(tools.calculator.cta) },
          quiz: { ...tools.quiz, cta: linkObject(tools.quiz.cta) },
        },
        about: { ...about, link: linkObject(about.link) },
        speaking: { ...speaking, link: linkObject(speaking.link) },
        signup,
      },
      seo: { _type: "seo", title: seo.title, description: seo.description, noIndex: false },
    },
  ];
}

export function toNdjson(docs) {
  return `${docs.map((doc) => JSON.stringify(doc)).join("\n")}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = fileURLToPath(new URL("./home-page.ndjson", import.meta.url));
  writeFileSync(out, toNdjson(buildHomeSeed()));
  console.log(`Wrote ${out}`);
}
