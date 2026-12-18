import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || 'production'
  },
  // `npm run deploy` publishes the Studio at https://<studioHost>.sanity.studio
  studioHost: process.env.SANITY_STUDIO_HOST || 'psa-semences',
  // id of the deployed Studio (given by the first `sanity deploy`), so later deploys don't ask
  deployment: {
    appId: 'fgms5x0yxhtiggvkmychawtl'
  }
});
