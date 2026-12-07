import { describe, expect, it } from "vitest";
import {
  aboutGraph,
  breadcrumbList,
  courseGraph,
  faqGraph,
  ORGANIZATION_ID,
  PERSON_ID,
  priceValue,
  serializeJsonLd,
  siteGraph,
} from "./schema";

const FORBIDDEN = ["address", "telephone", "aggregateRating", "review", "hasCredential", "alumniOf", "award"];

describe("JSON-LD builders", () => {
  it("states only approved organisation facts", () => {
    const json = serializeJsonLd([...siteGraph([]), ...aboutGraph({ path: "/about", name: "About", jobTitle: "Speaker", image: "/x.jpg", sameAs: [] })]);
    for (const key of FORBIDDEN) expect(json).not.toContain(`"${key}"`);
    expect(json).not.toContain("sameAs");
    const org = siteGraph(["https://www.youtube.com/@anitaleeconsulting"])[1]!;
    expect(org["@id"]).toBe(ORGANIZATION_ID);
    expect(org.founder).toEqual({ "@id": PERSON_ID });
    expect(org.sameAs).toEqual(["https://www.youtube.com/@anitaleeconsulting"]);
  });

  it("numbers breadcrumb items from 1 with absolute URLs", () => {
    const list = breadcrumbList([
      { name: "Home", path: "/" },
      { name: "Courses", path: "/courses" },
    ]);
    expect(list.itemListElement).toMatchObject([
      { position: 1, name: "Home" },
      { position: 2, name: "Courses", item: expect.stringMatching(/^https?:\/\/.+\/courses$/) },
    ]);
  });

  it("adds course offers only when a price is shown", () => {
    expect(courseGraph({ path: "/courses/x", name: "X" })[1]).not.toHaveProperty("offers");
    expect(courseGraph({ path: "/courses/x", name: "X", offer: { price: "97", currency: "USD", url: "/courses/x" } })[1]).toHaveProperty("offers.price", "97");
  });

  it("parses only plain displayed prices", () => {
    expect(priceValue("$97")).toBe("97");
    expect(priceValue("$1,200.50")).toBe("1200.50");
    expect(priceValue("[NEEDED: price]")).toBeNull();
    expect(priceValue("From $500")).toBeNull();
  });

  it("leaves FAQ pairs with [NEEDED] markers out", () => {
    expect(faqGraph([{ question: "Q?", answer: "[NEEDED: answer]" }])).toEqual([]);
    expect(faqGraph([{ question: "Q?", answer: "A." }])[0]?.mainEntity).toHaveLength(1);
  });

  it("escapes < so content can't close the script tag", () => {
    expect(serializeJsonLd([{ "@type": "Thing", name: "</script>" }])).not.toContain("</script>");
  });
});
