export const interview = [
  "Do you work or study? What does a normal day involve?",
  "Which part of your daily routine do you enjoy most?",
  "How do you usually spend your weekends?",
  "Is there anything you would change about the area where you live?",
  "What kinds of things did you enjoy making as a child?",
  "When did you last learn a practical skill?",
  "Do you prefer to learn by watching someone or by reading instructions? Why?",
  "How often do you teach other people things?",
  "Describe a time when you learned to do something difficult.\n\nYou should say\n• what you wanted to learn\n• who or what helped you\n• what you found particularly difficult\n\nand explain how you felt when you succeeded.",
  "Would you like to develop that skill further?",
  "What practical skills should schools teach every child?",
  "Why do some adults find it difficult to return to education?",
  "How far should employers be responsible for training workers whose jobs are changing?",
  "Can online instruction replace learning from a skilled person in the workplace?",
  "How might society preserve skills that are no longer commercially valuable?",
];
export const chart = [
  ["Source", "2000", "2010", "2020"],
  ["Coal", "48%", "35%", "14%"],
  ["Natural gas", "24%", "31%", "28%"],
  ["Hydroelectricity", "18%", "17%", "16%"],
  ["Wind", "3%", "10%", "25%"],
  ["Solar", "0%", "2%", "12%"],
  ["Other", "7%", "5%", "5%"],
];
export const tasks = [
  "The table shows the percentage of electricity generated from different sources in one country in three years. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.",
  "Some people argue that governments should invest in projects that will benefit future generations, even if this means spending less on services today. Others believe that present needs should come first. Discuss both views and give your own opinion. Give reasons and relevant examples from your knowledge or experience.",
  "You have started attending an evening course at a community centre. A recent change has made it difficult for you to continue. Write a letter to the centre manager.\n\n• Describe the course and what you enjoy about it.\n• Explain the change and why it is a problem.\n• Suggest how the manager could help.\n\nBegin your letter “Dear Sir or Madam,”. You do not need to write any addresses.",
  "In many places, people prefer to buy new household items instead of repairing old ones. Why is this happening? What could people and local authorities do to encourage repairs? Give reasons and relevant examples from your own knowledge or experience.",
];
export function normalize(x) {
  return String(x ?? "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[.,!]$/, "");
}
export function correctAnswer(q, value) {
  return [q.a, ...(q.accept || [])].some(
    (a) => normalize(a) === normalize(value),
  );
}
export function voiceBand(results, cue) {
  const usable = Object.entries(results).filter(
    ([k, x]) => x?.scores?.length === 4,
  );
  const sections = [
    usable.filter(([k]) => +k < cue),
    usable.filter(([k]) => +k === cue),
    usable.filter(([k]) => +k > cue),
  ];
  if (sections[0].length < 2 || !sections[1].length || sections[2].length < 2)
    return 0;
  const means = sections.map(
    (s) =>
      s.reduce((v, [, x]) => v + x.scores.reduce((a, b) => a + b, 0), 0) /
      (4 * s.length),
  );
  return Math.round((means.reduce((a, b) => a + b, 0) * 2) / 3) / 2;
}
