type State = {
  loading: boolean;
  error: string | null;
  professional: string | null;
  quota: { remaining: number; unlocked: boolean } | null;
};

export function chatSending({loading, error, professional, quota}: State) {
  const paused = loading ? 'Chargement de la discussion…'
    : error ? 'Envoi suspendu jusqu’à la prochaine actualisation.'
    : professional && !quota ? 'Limite de messages indisponible. Envoi suspendu.'
    : null;
  const exhausted = quota !== null && !quota.unlocked && quota.remaining <= 0;
  return {paused, canSend: !paused && !exhausted, canRetry: !loading && !!paused};
}
