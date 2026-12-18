// Sonde de santé lancée par Coolify dans le conteneur : code 0 si /api/health répond 200, 1 sinon.
// Un script plutôt qu'une commande en ligne : le champ de Coolify refuse les opérateurs comme =>.
const port = process.env.PORT ?? "3000";

try {
  const response = await fetch(`http://127.0.0.1:${port}/api/health`, { signal: AbortSignal.timeout(4000) });
  process.exit(response.ok ? 0 : 1);
} catch {
  process.exit(1);
}
