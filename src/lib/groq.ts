import Groq from "groq-sdk";

export const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function enrichIdea(title: string, description: string) {
  try {
    const chat = await groq.chat.completions.create({
      model: "llama3-70b-8192",
      messages: [
        {
          role: "system",
          content: `You are an idea analyst for a software company.
          Return ONLY valid JSON, no markdown, no explanation.
          Schema: { "summary": "one sentence", "tags": ["tag1", "tag2", "tag3"] }`,
        },
        {
          role: "user",
          content: `Title: ${title}\n\nDescription: ${description}`,
        },
      ],
      temperature: 0.5,
      max_tokens: 200,
    });
    const raw = chat.choices[0].message.content ?? "{}";
    return JSON.parse(raw) as { summary: string; tags: string[] };
  } catch {
    return { summary: "", tags: [] };
  }
}

export async function generateWeeklyDigest(
  ideas: { title: string; votes: number }[]
) {
  const chat = await groq.chat.completions.create({
    model: "llama3-70b-8192",
    messages: [
      {
        role: "system",
        content:
          "You are a company strategy analyst. Write a concise 3-paragraph digest of this week's top ideas, highlighting themes and recommended focus areas. Be direct and actionable.",
      },
      {
        role: "user",
        content: JSON.stringify(ideas),
      },
    ],
    temperature: 0.6,
    max_tokens: 500,
  });
  return chat.choices[0].message.content ?? "";
}

export async function suggestImprovements(
  title: string,
  description: string
) {
  try {
    const chat = await groq.chat.completions.create({
      model: "llama3-70b-8192",
      messages: [
        {
          role: "system",
          content: `You are a product manager helping refine ideas. Return ONLY valid JSON.
          Schema: {
            "strengths": ["..."],
            "improvements": ["..."],
            "similar_concepts": ["..."],
            "impact_score": 1-10,
            "feasibility_score": 1-10
          }`,
        },
        {
          role: "user",
          content: `Title: ${title}\nDescription: ${description}`,
        },
      ],
      temperature: 0.5,
      max_tokens: 400,
    });
    return JSON.parse(chat.choices[0].message.content ?? "{}");
  } catch {
    return {
      strengths: [],
      improvements: [],
      similar_concepts: [],
      impact_score: 5,
      feasibility_score: 5,
    };
  }
}
