// Set only after the owner approves publication and the final domain.
export const origin=process.env.INDEX_SITE==="true" && process.env.SITE_URL
  ? new URL(process.env.SITE_URL).origin : undefined
