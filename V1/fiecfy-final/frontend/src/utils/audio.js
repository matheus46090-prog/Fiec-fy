const configuredApiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';
const apiOrigin = configuredApiUrl.replace(/\/api\/?$/, '');

export function resolveAudioUrl(rawUrl) {
  if (!rawUrl) return null;

  const value = String(rawUrl).trim();
  if (!value) return null;
  if (/^(blob:|data:)/i.test(value)) return value;

  const streamUrl = value.match(/^(?:(?:https?:)?\/\/[^/]+)?(\/api\/stream\/[^?#]+)(\?[^#]*)?(#.*)?$/i);
  if (streamUrl) {
    return `${apiOrigin}${streamUrl[1]}${streamUrl[2] || ''}${streamUrl[3] || ''}`;
  }

  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith('//')) return `${window.location.protocol}${value}`;
  if (value.startsWith('/api/')) return `${apiOrigin}${value}`;
  if (value.startsWith('/')) return value;

  return new URL(value, `${apiOrigin}/`).toString();
}

export function audioErrorMessage(mediaError) {
  switch (mediaError?.code) {
    case 1:
      return 'A reprodução foi interrompida.';
    case 2:
      return 'Não foi possível carregar o áudio agora.';
    case 3:
      return 'O arquivo de áudio não pôde ser decodificado.';
    case 4:
      return 'Este formato de áudio não é compatível.';
    default:
      return 'Não foi possível reproduzir esta faixa.';
  }
}
