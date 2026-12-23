import { connection, NextResponse } from 'next/server';
import { publicTestimonials } from '@/lib/testimonials';

/** Ana sayfa: yalnız müşterinin izin verdiği ve panelde onaylanan yorumlar. */
export async function GET() {
  await connection(); // yoksa liste derleme anında donar, sonradan onaylanan yorumlar görünmez
  return NextResponse.json({ success: true, data: publicTestimonials() }, { headers: { 'Cache-Control': 'no-store' } });
}
