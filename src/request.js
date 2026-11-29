export function createFetchRequest(req) {
  //2. First, define the origin for the request and build the URL:
  const origin = `${req.protocol}://${req.get('host')}`
  const url = new URL(req.originalUrl || req.url, origin)
  /*We need to use req.originalUrl first (if available), to take into account the Vite middleware potentially changing the URL.
  3. Then, we define a new AbortController to handle when the request is closed:*/
  const controller = new AbortController()
  req.on('close', () => controller.abort())
  //4. Next, we map the Express request headers to Fetch headers:
  const headers = new Headers()
  for (const [key, values] of Object.entries(req.headers)) {
    if (!values) continue
    if (Array.isArray(values)) {
      for (const value of values) {
        headers.append(key, value)
      }
    } else {
      headers.set(key, values)
    }
  }
  //5. Now, we can build the init object for the Fetch request, which consists of method, headers, and AbortController:
  const init = {
    method: req.method,
    headers,
    signal: controller.signal,
  }
  //6. If our request was not a GET or HEAD request, we also get body, so, let’s add that to the Fetch request, too:
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    init.body = req.body
  }
  //7. Finally, let’s create the Fetch Request object from our extracted information:
  return new Request(url.href, init)
}
