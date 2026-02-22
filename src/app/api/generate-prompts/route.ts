import { NextRequest, NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { getAnthropicClient } from '@/lib/anthropic';
import { METAPROMPT } from '@/lib/metaprompt';
import { ImageAnalysis } from '@/types/analysis';
import { VibeMotionPrompt, PromptPreferences } from '@/types/prompt';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      analysis: ImageAnalysis;
      preferences?: PromptPreferences;
    };

    const { analysis, preferences } = body;

    if (!analysis) {
      return NextResponse.json(
        { error: 'Analysis data is required' },
        { status: 400 }
      );
    }

    let userMessage = `Here is the image analysis:\n\n${JSON.stringify(analysis, null, 2)}\n\nGenerate 2-3 Vibe Motion prompt variations for this image.`;

    if (preferences) {
      userMessage += `\n\nUser preferences:\n${JSON.stringify(preferences, null, 2)}`;
    }

    const client = getAnthropicClient();
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: METAPROMPT,
      messages: [
        {
          role: 'user',
          content: userMessage,
        },
      ],
    });

    const textBlock = message.content.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      return NextResponse.json(
        { error: 'No text response from Claude' },
        { status: 500 }
      );
    }

    // Strip markdown code fences if present
    let jsonText = textBlock.text.trim();
    if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }

    const parsed = JSON.parse(jsonText) as {
      prompts: Array<{
        id: string;
        title: string;
        prompt: string;
        negativePrompt?: string;
        style: VibeMotionPrompt['style'];
        duration: VibeMotionPrompt['duration'];
        tags: string[];
        confidence: number;
      }>;
    };

    const prompts: VibeMotionPrompt[] = parsed.prompts.map((p) => ({
      id: nanoid(),
      title: p.title,
      prompt: p.prompt,
      style: p.style,
      duration: p.duration,
      tags: p.tags,
      confidence: p.confidence,
    }));

    return NextResponse.json({ prompts });
  } catch (error) {
    console.error('Prompt generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Prompt generation failed' },
      { status: 500 }
    );
  }
}
