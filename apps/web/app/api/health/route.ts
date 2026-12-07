import { APP_NAME } from '@/src/lib/brand';
import { NextResponse } from 'next/server';

export function GET() {
  return NextResponse.json({
    ok: true,
    service: APP_NAME,
    surface: 'web',
    time: new Date().toISOString(),
  });
}
