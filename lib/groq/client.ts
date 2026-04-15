import Groq from 'groq-sdk'

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
})

export const GROQ_MODEL = 'llama3-70b-8192'

export function parseGroqJSON<T>(response: string): T {
  // Strip markdown code fences if present
  let cleaned = response.trim()
  if (cleaned.startsWith('```')) {
    cleaned = cleaned
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim()
  }

  try {
    return JSON.parse(cleaned) as T
  } catch (firstError) {
    // Try to extract JSON object or array from the response
    const jsonMatch = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/)
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]) as T
      } catch {
        throw new Error(
          `Failed to parse Groq JSON response: ${firstError instanceof Error ? firstError.message : 'unknown error'}. Raw: ${cleaned.slice(0, 200)}`
        )
      }
    }
    throw new Error(
      `Failed to parse Groq JSON response: ${firstError instanceof Error ? firstError.message : 'unknown error'}. Raw: ${cleaned.slice(0, 200)}`
    )
  }
}

export async function callGroq(systemPrompt: string, userContent: string): Promise<string> {
  const completion = await groq.chat.completions.create({
    model: GROQ_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userContent },
    ],
    temperature: 0.7,
    max_tokens: 4096,
  })

  return completion.choices[0]?.message?.content ?? ''
}
