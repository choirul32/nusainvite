export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({
    ok: true,
    layanan: 'undangan-boarding-pass',
    waktu: new Date().toISOString(),
  });
}
