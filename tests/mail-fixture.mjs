// Loaded only in the isolated mail integration test.
if (!process.send || process.env.RESEND_API_KEY !== "test-only")
  throw Error("Missing test IPC channel");
globalThis.fetch = async (url, opts) => {
  if (url !== "https://api.resend.com/emails")
    throw Error("Unexpected provider");
  const mail = JSON.parse(opts.body);
  process.send(mail);
  return Response.json({ id: "fixture" });
};
