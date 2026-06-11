import { NextRequest, NextResponse } from 'next/server';
import { generateProceduralLesson } from '../../../lib/lessonGenerator';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const topic = searchParams.get('topic');

    if (!topic) {
      return NextResponse.json(
        { error: 'Topic query parameter is required' },
        { status: 400 }
      );
    }

    // Server-side procedural layout and timing generation
    const lesson = generateProceduralLesson(topic);

    return NextResponse.json(lesson);
  } catch (error: any) {
    console.error('Failed to compile chalkboard lesson:', error);
    return NextResponse.json(
      { error: 'Failed to generate visual timeline', details: error.message },
      { status: 500 }
    );
  }
}
