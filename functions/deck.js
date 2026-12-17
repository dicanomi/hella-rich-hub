export async function onRequest(context) {
  const url = new URL(context.request.url);
  // Fetch the directory entry to avoid Pages' index.html canonical redirect.
  url.pathname = '/';

  return context.env.ASSETS.fetch(new Request(url.toString(), context.request));
}
