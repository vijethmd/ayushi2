import { GoogleGenerativeAI } from "@google/generative-ai";

export async function generateClinicalInsight(analytics) {
  if (!process.env.GEMINI_API_KEY) {
    return [
      "Demo insight: patients marked as Left Treatment have lower adherence scores and fewer follow-up visits.",
      "Recommended action: flag patients with adherence below 5 and schedule phone follow-ups within 7 days.",
      "Research value: separating Cured, Ongoing, and Left Treatment outcomes improves the quality of clinical study cohorts."
    ].join(" ");
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const prompt = `You are assisting an Ayurveda clinic. Analyze these treatment analytics and provide concise clinical insights with dropout-risk observations: ${JSON.stringify(analytics)}`;
  const result = await model.generateContent(prompt);
  return result.response.text();
}
