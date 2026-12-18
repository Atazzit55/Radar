/** Sonde de santé pour Coolify : répond 200 si le serveur Next tourne. */
export function GET() {
  return Response.json({ ok: true });
}
