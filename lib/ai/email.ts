import OpenAI from 'openai';

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OpenAI API key not configured');
  }
  return new OpenAI({ apiKey });
}

export interface BusinessInfo {
  name: string;
  address: string;
  type?: string;
  phone?: string;
}

export async function generateEmail(business: BusinessInfo): Promise<{ subject: string; body: string }> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error('OpenAI API key not configured');
  }

  const prompt = `Generate a professional, personalized outreach email for a web developer reaching out to a business that doesn't have a website.

Business Details:
- Name: ${business.name}
- Address: ${business.address}
- Type: ${business.type || 'business'}
${business.phone ? `- Phone: ${business.phone}` : ''}

The email should:
1. Be friendly and professional
2. Frame the pitch around how they're losing customers without a website
3. Highlight that potential customers are searching online and can't find them
4. Offer to help them get found online and gain more customers
5. Be concise (2-3 short paragraphs)
6. Include a clear call to action
7. Not be pushy or salesy

Generate both a subject line and email body. The tone should be helpful and consultative, not aggressive.`;

  try {
    const openai = getOpenAIClient();
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a professional email writer specializing in business outreach. Write compelling, personalized emails that focus on helping businesses rather than selling to them.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
    });

    const content = completion.choices[0]?.message?.content || '';
    
    // Try to extract subject and body
    const subjectMatch = content.match(/Subject:\s*(.+)/i);
    const subject = subjectMatch?.[1]?.trim() || `Help ${business.name} Get Found Online`;

    // Remove subject line from body
    const body = content
      .replace(/Subject:.*/i, '')
      .replace(/^Subject:.*$/gim, '')
      .trim();

    return {
      subject: subject.length > 100 ? subject.substring(0, 100) : subject,
      body: body || content,
    };
  } catch (error) {
    console.error('OpenAI API error:', error);
    // Fallback email
    return {
      subject: `Help ${business.name} Get Found Online`,
      body: `Hi there,

I noticed that ${business.name} doesn't have a website yet. As a web developer, I wanted to reach out because many potential customers in your area are searching online for businesses like yours, and without a website, you might be missing out on valuable leads.

I'd love to help you create a professional website that helps customers find you easily online. Would you be interested in a quick conversation about how we can get more customers through your door?

Best regards`,
    };
  }
}
