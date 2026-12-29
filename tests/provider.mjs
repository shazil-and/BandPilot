// Injected only in the isolated test process. No requests reach a paid service.
global.fetch = async (url, opts) => {
  if (url !== "https://api.openai.com/v1/chat/completions")
    throw Error("Unexpected upstream");
  const payload = JSON.parse(opts.body);
  const body = payload.messages[1].content;
  if (payload.modalities && body[1].input_audio.data.length < 2000)
    throw Error("Missing audio");
  const output =
    payload.modalities || payload.response_format
      ? JSON.stringify({
          sufficient: true,
          scores: [7, 7, 7, 7],
          evidence: [
            "Observation one",
            "Observation two",
            "Observation three",
            "Observation four",
          ],
          correction: "Sample correction",
          exercise: "Sample drill",
        })
      : "Test tutor message";
  return Response.json({ choices: [{ message: { content: output } }] });
};
