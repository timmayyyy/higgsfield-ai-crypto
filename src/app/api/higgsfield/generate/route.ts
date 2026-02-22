import { NextRequest, NextResponse } from 'next/server';
import { submitGeneration } from '@/lib/higgsfield';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      model: string;
      prompt: string;
      negativePrompt?: string;
      imageUrl: string;
      duration?: number;
    };

    const { model, prompt, imageUrl } = body;

    if (!model || !prompt || !imageUrl) {
      return NextResponse.json(
        { error: 'model, prompt, and imageUrl are required' },
        { status: 400 }
      );
    }

    const result = await submitGeneration({
      model: body.model,
      prompt: body.prompt,
      negativePrompt: body.negativePrompt,
      imageUrl: body.imageUrl,
      duration: body.duration,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Generation failed' },
      { status: 500 }
    );
  }
}
