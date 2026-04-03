import {NextRequest,NextResponse} from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const key = process.env.DEEPSEEK_API_KEY;

  const fieldsStr = Object.entries(body)
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n");

  const prompt = `You are a startup AI assistant. Generate detailed, professional markdown content based on the following inputs. Format output with clear headers and bullet points.

Inputs:
${fieldsStr}

Generate these sections: Funding Stage Roadmap | Milestone Checklist | Investor Target List | Pitch Timeline | Cap Table Notes

Be specific, data-driven, and actionable.`;

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      }),
    });

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content || "No output generated.";
    return NextResponse.json({ result: content });
  } catch {
    return NextResponse.json({ error: "Failed to call DeepSeek API" }, { status: 500 });
  }
}
