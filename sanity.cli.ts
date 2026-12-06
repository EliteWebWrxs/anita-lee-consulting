import { defineCliConfig } from "sanity/cli";
import { sanityEnv } from "./sanity/env";

/** Config for the `sanity` CLI (datasets, CORS, schema validation, typegen). */
export default defineCliConfig({
  api: { projectId: sanityEnv.projectId, dataset: sanityEnv.dataset },
});
