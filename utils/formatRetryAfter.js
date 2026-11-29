/**
 * Converte o `retryAfter` (segundos) devolvido pelo rate limiter da API em um
 * texto legível e traduzido, ex.: "10 min e 38 s" / "10 min and 38 s".
 * Retorna string vazia quando o valor é inválido.
 */
export const formatRetryAfter = (retryAfter, t) => {
  const totalSeconds = Math.ceil(Number(retryAfter));

  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return "";
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes === 0) {
    return t("TimeFormat.seconds", { count: seconds });
  }

  if (seconds === 0) {
    return t("TimeFormat.minutes", { count: minutes });
  }

  return t("TimeFormat.minutesAndSeconds", { minutes, seconds });
};
