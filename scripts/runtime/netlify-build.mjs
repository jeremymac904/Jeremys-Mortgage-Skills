// Netlify read-only build variables are not assumed to exist at function runtime.
// https://docs.netlify.com/build/configure-builds/environment-variables/
export function previewBinding(site, env = {}) {
  if (
    env.CONTEXT !== "deploy-preview" ||
    env.SITE_ID !== site.deployment.siteId ||
    !/^[a-f0-9]{24}$/.test(env.DEPLOY_ID || "") ||
    !/^[a-z0-9-]+$/.test(env.SITE_NAME || "") ||
    !/^[1-9][0-9]*$/.test(env.REVIEW_ID || "")
  )
    return null;
  const origin = `https://deploy-preview-${env.REVIEW_ID}--${env.SITE_NAME}.netlify.app`;
  if (env.DEPLOY_PRIME_URL !== origin) return null;
  return { siteId: env.SITE_ID, deployId: env.DEPLOY_ID, origin };
}
