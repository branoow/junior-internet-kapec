import { NextRequest, NextResponse } from "next/server";

/** Mapovanie industry ID na ľudský názov branže pre prompt */
const INDUSTRY_LABELS: Record<string, string> = {
  "fitness": "fitness and gym",
  "real-estate": "real estate",
  "business": "business and consulting",
  "health-wellness": "health and wellness",
  "dating": "dating and relationships",
  "agencies": "agency and marketing",
  "personal-development": "personal development and coaching",
  "sales": "sales",
  "social-media": "social media",
  "personal-finance": "personal finance",
  "ai": "AI and technology",
  "ecommerce": "ecommerce",
  "public-speaking": "public speaking",
  "trading": "trading and investing",
  "amazon-fba": "Amazon FBA",
  "reselling": "reselling",
  "spirituality": "spirituality",
  "careers": "careers and job search",
  "home-services": "home services",
  "travel": "travel",
  "software": "software",
  "kindle": "Kindle book publishing",
  "video-games": "video games",
  "clipping": "clipping and content",
  "sports-betting": "sports betting",
  "vas": "virtual assistants",
  "other": "general business",
};

export async function GET(request: NextRequest) {
  const industry = request.nextUrl.searchParams.get("industry") ?? "";
  const mapped = INDUSTRY_LABELS[industry];
  const industryLabel = mapped !== undefined ? mapped : (industry || "general business");

  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { name: fallbackName(industryLabel) },
      { status: 200 }
    );
  }

  try {
    const { OpenAI } = await import("openai");
    const openai = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com",
    });
    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content:
            "You suggest a single short business name (2-4 words). Reply with only the business name, no quotes, no explanation.",
        },
        {
          role: "user",
          content: `Suggest one catchy business name for someone creating a business in the industry: ${industryLabel}. The name should relate to this industry. Reply with only the name.`,
        },
      ],
      max_tokens: 30,
    });
    const name = completion.choices[0]?.message?.content?.trim();
    return NextResponse.json({ name: name || fallbackName(industryLabel) });
  } catch (e) {
    console.error("DeepSeek generate-business-name:", e);
    return NextResponse.json(
      { name: fallbackName(industryLabel) },
      { status: 200 }
    );
  }
}

function fallbackName(industryLabel: string): string {
  const clean = industryLabel.replace(/\s+/g, " ").trim();
  const first = clean.split(" ")[0] ?? "Business";
  return `${first} Pro`;
}
