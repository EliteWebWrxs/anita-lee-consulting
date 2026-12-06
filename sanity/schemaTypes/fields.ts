import { defineField } from "sanity";
import { validateMailchimpTag } from "./validation";

/** Standard slug generated from `title`. */
export function slugField(options: { source?: string; description?: string } = {}) {
  return defineField({
    name: "slug",
    title: "URL slug",
    type: "slug",
    description: options.description ?? "The last part of the page address. Changing it after launch needs a redirect.",
    options: { source: options.source ?? "title", maxLength: 96 },
    validation: (rule) => rule.required(),
  });
}

/** Mailchimp tag applied when someone signs up or buys through this item. */
export function mailchimpTagField(options: { required?: boolean; description?: string } = {}) {
  return defineField({
    name: "mailchimpTag",
    title: "Mailchimp tag",
    type: "string",
    description:
      options.description ??
      "Exact tag name applied in Mailchimp (must match the tag map). Example format: interest-medspa.",
    validation: (rule) => {
      const base = rule.custom((value: string | undefined) => validateMailchimpTag(value));
      return options.required ? base.required() : base;
    },
  });
}

/**
 * Flag for legal, licensing or financial content. The intake requires this
 * content to be reviewed by Anita before it is published.
 */
export function needsReviewField() {
  return defineField({
    name: "needsReview",
    title: "Needs Anita's review",
    type: "boolean",
    description:
      "Turn on if this contains legal, licensing or financial statements. Turn off only after Anita has reviewed it.",
    initialValue: false,
    validation: (rule) =>
      rule.custom((value: boolean | undefined) =>
        value ? "Marked for Anita's review: review the content, then turn this off before publishing." : true,
      ),
  });
}

/** Permission-to-publish flag for anything quoting a real person. */
export function permissionToPublishField() {
  return defineField({
    name: "permissionToPublish",
    title: "Permission to publish",
    type: "boolean",
    description:
      "Only turn on when the person has agreed in writing to this being published with their name. Publishing is blocked until this is on.",
    initialValue: false,
    validation: (rule) =>
      rule.custom((value: boolean | undefined) =>
        value ? true : "Cannot be published without written permission from the person quoted.",
      ),
  });
}
