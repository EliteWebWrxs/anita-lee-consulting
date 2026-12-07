import "server-only";
import { client } from "./client";

/** Same production dataset and server token; paid reads bypass caching. */
export const coursesClient = client.withConfig({ useCdn: false });
