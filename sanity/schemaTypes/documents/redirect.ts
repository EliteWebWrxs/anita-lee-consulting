import { ArrowRightIcon } from "@sanity/icons/ArrowRight";
import { defineField, defineType } from "sanity";
import { sanityEnv } from "../../env";
import { validateRedirectFrom, validateRedirectTo } from "../validation";

export const redirect = defineType({
  name: "redirect",
  title: "Redirect",
  type: "document",
  icon: ArrowRightIcon,
  fields: [
    defineField({
      name: "from",
      title: "From",
      type: "string",
      description: "Old path on this domain, e.g. /home or /old-blog-post.",
      validation: (rule) => [
        rule.custom((value: string | undefined) => validateRedirectFrom(value)),
        rule.custom(async (value: string | undefined, context) => {
          if (!value) return true;
          const id = context.document?._id.replace(/^drafts\./, "");
          const client = context.getClient({ apiVersion: sanityEnv.apiVersion });
          const count = await client.fetch<number>(
            `count(*[_type == "redirect" && from == $from && !(_id in [$id, $draftId])])`,
            { from: value, id: id ?? "", draftId: `drafts.${id ?? ""}` },
          );
          return count > 0 ? "Another redirect already uses this path." : true;
        }),
      ],
    }),
    defineField({
      name: "to",
      title: "To",
      type: "string",
      description: "New path (/about) or full URL (https://…).",
      validation: (rule) =>
        rule.custom((value: string | undefined, context) =>
          validateRedirectTo(value, (context.parent as { from?: string } | undefined)?.from),
        ),
    }),
    defineField({
      name: "permanent",
      title: "Permanent (301/308)",
      type: "boolean",
      description: "Leave on for moved pages. Turn off only for temporary redirects.",
      initialValue: true,
    }),
    defineField({ name: "notes", title: "Internal notes", type: "string" }),
  ],
  preview: {
    select: { from: "from", to: "to", permanent: "permanent" },
    prepare: ({ from, to, permanent }) => ({
      title: `${from ?? "?"} → ${to ?? "?"}`,
      subtitle: permanent ? "Permanent" : "Temporary",
    }),
  },
});
