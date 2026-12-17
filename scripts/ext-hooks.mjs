// Lets Node load the app's extensionless relative imports so lesson data can be checked outside Next.
export async function resolve(spec, ctx, next) {
  try { return await next(spec, ctx); } catch (e) {
    if ((spec.startsWith('./') || spec.startsWith('../')) && !/\.[a-z]+$/.test(spec)) { return next(spec + '.js', ctx); }
    throw e;
  }
}
