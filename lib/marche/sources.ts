import "server-only";
import { cotationSimulee, historiqueSimule } from "./demo.ts";
import { INSTRUMENTS, instrumentParId, joursDepuisJanvier, marcheOuvert, type Bougie, type Cotation, type Historique, type Instrument, type Periode } from "./instruments.ts";

/*
 * Sources gratuites, sans clé :
 *  - Binance (miroir public « data-api.binance.vision », accessible depuis tous les pays) pour les cryptos ;
 *  - l'API graphique publique de Yahoo Finance pour les indices, devises et matières premières.
 * Yahoo n'a pas d'offre officielle : avant d'encaisser de vrais abonnements, passer à une source sous licence
 * (voir README). Si une source ne répond pas, on bascule sur des données simulées, signalées à l'écran.
 */

const DELAI_MS = 4500;
const UA = { "User-Agent": "Mozilla/5.0 (compatible; MonArgentCetteSemaine/1.0)", Accept: "application/json" };

async function json<T>(url: string, revalidate: number): Promise<T> {
  const ctrl = AbortSignal.timeout(DELAI_MS);
  const r = await fetch(url, { headers: UA, signal: ctrl, next: { revalidate } });
  if (!r.ok) throw new Error(`${r.status} sur ${new URL(url).host}`);
  return (await r.json()) as T;
}

// ---------------- Yahoo ----------------

type YahooChart = {
  chart: {
    result: {
      meta: {
        regularMarketPrice?: number;
        chartPreviousClose?: number;
        previousClose?: number;
        regularMarketDayHigh?: number;
        regularMarketDayLow?: number;
        regularMarketTime?: number;
      };
      timestamp?: number[];
      indicators: { quote: { open: (number | null)[]; high: (number | null)[]; low: (number | null)[]; close: (number | null)[]; volume: (number | null)[] }[] };
    }[] | null;
    error: unknown;
  };
};

const PARAMS_YAHOO: Record<Periode, [string, string]> = {
  "1J": ["1d", "5m"],
  "5J": ["5d", "15m"],
  "1M": ["1mo", "60m"],
  "6M": ["6mo", "1d"],
  YTD: ["ytd", "1d"],
  "1A": ["1y", "1d"],
  "5A": ["5y", "1wk"],
};

async function yahoo(inst: Instrument, periode: Periode, revalidate: number) {
  const [range, interval] = PARAMS_YAHOO[periode];
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(inst.symbole)}?range=${range}&interval=${interval}&includePrePost=false`;
  const d = await json<YahooChart>(url, revalidate);
  const res = d.chart.result?.[0];
  if (!res?.timestamp) throw new Error("réponse Yahoo vide");
  const q = res.indicators.quote[0];
  const bougies: Bougie[] = [];
  res.timestamp.forEach((t, i) => {
    const c = q.close[i];
    if (c == null) return;
    bougies.push({ t: t * 1000, o: q.open[i] ?? c, h: q.high[i] ?? c, l: q.low[i] ?? c, c, v: q.volume[i] ?? 0 });
  });
  if (!bougies.length) throw new Error("aucun point Yahoo");
  return { meta: res.meta, bougies };
}

// ---------------- Binance ----------------

const BINANCE = "https://data-api.binance.vision/api/v3";
type Kline = [number, string, string, string, string, string, ...unknown[]];
const PARAMS_BINANCE: Record<Periode, [string, number]> = {
  "1J": ["5m", 288],
  "5J": ["30m", 240],
  "1M": ["2h", 360],
  "6M": ["1d", 183],
  YTD: ["1d", 0], // calculé selon la date du jour
  "1A": ["1d", 365],
  "5A": ["1w", 260],
};

async function binanceBougies(inst: Instrument, periode: Periode, revalidate: number): Promise<Bougie[]> {
  const [interval, l] = PARAMS_BINANCE[periode];
  const limit = periode === "YTD" ? joursDepuisJanvier() : l;
  const k = await json<Kline[]>(`${BINANCE}/klines?symbol=${inst.symbole}&interval=${interval}&limit=${limit}`, revalidate);
  return k.map((x) => ({ t: x[0], o: +x[1], h: +x[2], l: +x[3], c: +x[4], v: +x[5] }));
}

type Ticker24 = { symbol: string; lastPrice: string; openPrice: string; highPrice: string; lowPrice: string; closeTime: number };

// ---------------- API publique du module ----------------

export async function cotations(): Promise<Cotation[]> {
  const cryptos = INSTRUMENTS.filter((i) => i.source === "binance");
  const autres = INSTRUMENTS.filter((i) => i.source === "yahoo");

  const promCryptos = (async () => {
    const symboles = encodeURIComponent(JSON.stringify(cryptos.map((c) => c.symbole)));
    const [tickers, ...sparks] = await Promise.all([
      json<Ticker24[]>(`${BINANCE}/ticker/24hr?symbols=${symboles}`, 15),
      ...cryptos.map((c) => json<Kline[]>(`${BINANCE}/klines?symbol=${c.symbole}&interval=30m&limit=48`, 60)),
    ]);
    return cryptos.map((inst, i): Cotation => {
      const t = tickers.find((x) => x.symbol === inst.symbole);
      if (!t) throw new Error("ticker manquant");
      return {
        id: inst.id,
        prix: +t.lastPrice,
        reference: +t.openPrice,
        haut: +t.highPrice,
        bas: +t.lowPrice,
        ouverture: +t.openPrice,
        spark: sparks[i].map((k) => +k[4]),
        maj: t.closeTime,
        ouvert: true,
        simule: false,
      };
    });
  })();

  const promAutres = autres.map(async (inst): Promise<Cotation> => {
    const { meta, bougies } = await yahoo(inst, "1J", 30);
    const prix = meta.regularMarketPrice ?? bougies[bougies.length - 1].c;
    return {
      id: inst.id,
      prix,
      reference: meta.chartPreviousClose ?? meta.previousClose ?? bougies[0].o,
      haut: meta.regularMarketDayHigh ?? Math.max(...bougies.map((b) => b.h)),
      bas: meta.regularMarketDayLow ?? Math.min(...bougies.map((b) => b.l)),
      ouverture: bougies[0].o,
      spark: bougies.filter((_, i) => i % 2 === 0).map((b) => b.c),
      maj: (meta.regularMarketTime ?? bougies[bougies.length - 1].t / 1000) * 1000,
      ouvert: marcheOuvert(inst.type),
      simule: false,
    };
  });

  const [rc, ...ra] = await Promise.allSettled([promCryptos, ...promAutres]);
  const resultat: Cotation[] = [];
  if (rc.status === "fulfilled") resultat.push(...rc.value);
  else cryptos.forEach((c) => resultat.push(cotationSimulee(c.id)!));
  ra.forEach((r, i) => resultat.push(r.status === "fulfilled" ? r.value : cotationSimulee(autres[i].id)!));
  return INSTRUMENTS.map((i) => resultat.find((c) => c.id === i.id)!);
}

export async function historique(id: string, periode: Periode): Promise<Historique | null> {
  const inst = instrumentParId(id);
  if (!inst) return null;
  const revalidate = periode === "1J" ? 60 : periode === "5J" ? 300 : 3600;
  try {
    if (inst.source === "binance") {
      const bougies = await binanceBougies(inst, periode, revalidate);
      return { id, periode, bougies, simule: false, reference: periode === "1J" ? bougies[0]?.o ?? null : null };
    }
    const { meta, bougies } = await yahoo(inst, periode, revalidate);
    return { id, periode, bougies, simule: false, reference: periode === "1J" ? meta.chartPreviousClose ?? meta.previousClose ?? null : null };
  } catch {
    const bougies = historiqueSimule(id, periode);
    return { id, periode, bougies, simule: true, reference: periode === "1J" ? cotationSimulee(id)?.reference ?? null : null };
  }
}
