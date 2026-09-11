// Bind preview origins to trusted Netlify runtime context, not build-only environment variables.
// Docs: https://docs.netlify.com/build/functions/api/ (context.site and context.deploy).
export function createNetlifyAdapter(site, createHandler, options = {}) {
  const handlers = new Map();
  const clients = new WeakMap();
  return (request, context) => {
    if (
      context?.site?.id !== site.deployment.siteId ||
      !/^[a-f0-9]{24}$/.test(context?.deploy?.id || "") ||
      !/^[a-z0-9-]+$/.test(context?.site?.name || "")
    ) {
      return Response.json(
        { error: "deployment_context_unavailable" },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    const previewOrigin = `https://${context.deploy.id}--${context.site.name}.netlify.app`;
    const binding = options.previewBinding;
    const alias = binding?.origin;
    const aliasMatches =
      binding?.siteId === context.site.id &&
      binding?.deployId === context.deploy.id &&
      typeof alias === "string" &&
      new RegExp(
        `^https://deploy-preview-[1-9][0-9]*--${context.site.name}\\.netlify\\.app$`,
      ).test(alias);
    if (!handlers.has(previewOrigin)) {
      if (handlers.size >= 4) handlers.delete(handlers.keys().next().value);
      handlers.set(
        previewOrigin,
        createHandler(site, {
          ...options,
          allowedOrigins: [previewOrigin, ...(aliasMatches ? [alias] : [])],
          getClientKey: (r) => clients.get(r),
        }),
      );
    }
    clients.set(request, context.ip);
    return handlers.get(previewOrigin)(request);
  };
}
