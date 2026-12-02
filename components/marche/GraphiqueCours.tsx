"use client";
import {
  AreaSeries,
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  LineStyle,
  createChart,
  type IChartApi,
  type IPriceLine,
  type ISeriesApi,
  type MouseEventParams,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";
import { LayoutGroup, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import Variation from "./Variation";
import { PERIODES, fmtPrix, instrumentParId, type Historique, type Periode } from "@/lib/marche/instruments";
import { useCotation } from "@/lib/marche/store";

const LIBELLE_PERIODE: Record<Periode, string> = { "1J": "aujourd'hui", "5J": "sur 5 jours", "1M": "sur 1 mois", "6M": "sur 6 mois", "1A": "sur 1 an", "5A": "sur 5 ans" };

/** Décalage de l'heure de Paris (le graphique affiche l'heure locale des marchés européens). */
function decalageParis(ms: number): number {
  const d = new Date(ms);
  const paris = new Date(d.toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const utc = new Date(d.toLocaleString("en-US", { timeZone: "UTC" }));
  return (paris.getTime() - utc.getTime()) / 1000;
}
const versTemps = (ms: number) => (Math.floor(ms / 1000) + decalageParis(ms)) as UTCTimestamp;

function lire(v: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(v).trim();
}

type Props = {
  id: string;
  compact?: boolean;
  hauteur?: number;
  periodeInitiale?: Periode;
  className?: string;
};

export default function GraphiqueCours({ id, compact = false, hauteur = 360, periodeInitiale = "1J", className = "" }: Props) {
  const inst = instrumentParId(id)!;
  const cotation = useCotation(id);
  const [periode, setPeriode] = useState<Periode>(periodeInitiale);
  const [mode, setMode] = useState<"ligne" | "bougies">("ligne");
  const [hist, setHist] = useState<Historique | null>(null);
  const [charge, setCharge] = useState(true);
  const [survol, setSurvol] = useState<{ prix: number; t: number } | null>(null);

  const boite = useRef<HTMLDivElement>(null);
  const chart = useRef<IChartApi | null>(null);
  const serie = useRef<ISeriesApi<"Area"> | ISeriesApi<"Candlestick"> | null>(null);
  const volume = useRef<ISeriesApi<"Histogram"> | null>(null);
  const ligneRef = useRef<IPriceLine | null>(null);

  // Chargement de l'historique
  useEffect(() => {
    const ctrl = new AbortController();
    setCharge(true);
    fetch(`/api/marche/historique?id=${id}&periode=${periode}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((h: Historique) => {
        setHist(h);
        setCharge(false);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [id, periode]);

  const reference = useMemo(() => {
    if (!hist?.bougies.length) return cotation?.reference ?? 0;
    if (periode === "1J") return hist.reference ?? cotation?.reference ?? hist.bougies[0].o;
    return hist.bougies[0].c;
  }, [hist, periode, cotation?.reference]);

  const dernier = hist?.bougies.at(-1)?.c;
  const prixDirect = periode === "1J" && cotation ? cotation.prix : dernier ?? cotation?.prix ?? 0;
  const prixAffiche = survol?.prix ?? prixDirect;
  const variation = reference ? ((prixAffiche - reference) / reference) * 100 : 0;
  const hausse = (prixDirect ?? 0) >= reference;

  // Création du graphique (une fois)
  useEffect(() => {
    if (!boite.current) return;
    const c = createChart(boite.current, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: lire("--discret") || "#626873",
        fontFamily: "JetBrains Mono Variable, ui-monospace, monospace",
        fontSize: 11,
        attributionLogo: !compact,
      },
      grid: { vertLines: { visible: false }, horzLines: { visible: !compact, color: "rgba(255,255,255,0.04)" } },
      rightPriceScale: { visible: !compact, borderVisible: false, scaleMargins: { top: 0.12, bottom: 0.08 } },
      leftPriceScale: { visible: false },
      timeScale: { visible: !compact, borderVisible: false, timeVisible: true, secondsVisible: false, fixLeftEdge: true, fixRightEdge: true, lockVisibleTimeRangeOnResize: true },
      crosshair: {
        mode: CrosshairMode.Magnet,
        vertLine: { color: "rgba(255,255,255,0.35)", width: 1, style: LineStyle.Solid, labelVisible: !compact, labelBackgroundColor: "#20232a" },
        horzLine: { visible: !compact, color: "rgba(255,255,255,0.18)", style: LineStyle.Dashed, labelBackgroundColor: "#20232a" },
      },
      handleScroll: !compact,
      handleScale: !compact,
      localization: { locale: "fr-FR", priceFormatter: (p: number) => fmtPrix(inst, p) },
    });
    chart.current = c;
    const surMouvement = (p: MouseEventParams<Time>) => {
      const s = serie.current;
      if (!p.time || !s || !p.point || p.point.x < 0) return setSurvol(null);
      const d = p.seriesData.get(s) as { value?: number; close?: number } | undefined;
      const prix = d?.value ?? d?.close;
      if (prix === undefined) return setSurvol(null);
      setSurvol({ prix, t: (p.time as number) * 1000 });
    };
    c.subscribeCrosshairMove(surMouvement);
    return () => {
      c.unsubscribeCrosshairMove(surMouvement);
      c.remove();
      chart.current = null;
      serie.current = null;
      volume.current = null;
      ligneRef.current = null;
    };
  }, [compact, inst]);

  // Séries + données
  useEffect(() => {
    const c = chart.current;
    if (!c || !hist) return;
    if (serie.current) c.removeSeries(serie.current);
    if (volume.current) c.removeSeries(volume.current);
    volume.current = null;
    ligneRef.current = null;
    const H = lire("--hausse") || "#22d38a";
    const B = lire("--baisse") || "#ff5a6e";
    const couleur = hausse ? H : B;
    const pf = { type: "custom" as const, formatter: (p: number) => fmtPrix(inst, p), minMove: 1 / 10 ** inst.decimales };

    if (mode === "ligne") {
      const s = c.addSeries(AreaSeries, {
        lineColor: couleur,
        topColor: `${couleur}55`,
        bottomColor: `${couleur}00`,
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: !compact,
        crosshairMarkerRadius: 5,
        crosshairMarkerBorderColor: "#07080a",
        crosshairMarkerBorderWidth: 2,
        crosshairMarkerBackgroundColor: couleur,
        priceFormat: pf,
      });
      s.setData(hist.bougies.map((b) => ({ time: versTemps(b.t), value: b.c })));
      serie.current = s;
    } else {
      const s = c.addSeries(CandlestickSeries, {
        upColor: H,
        downColor: B,
        borderVisible: false,
        wickUpColor: H,
        wickDownColor: B,
        priceLineVisible: false,
        priceFormat: pf,
      });
      s.setData(hist.bougies.map((b) => ({ time: versTemps(b.t), open: b.o, high: b.h, low: b.l, close: b.c })));
      serie.current = s;
      if (hist.bougies.some((b) => b.v > 0)) {
        const v = c.addSeries(HistogramSeries, { priceScaleId: "vol", priceFormat: { type: "volume" }, lastValueVisible: false, priceLineVisible: false });
        v.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
        v.setData(hist.bougies.map((b) => ({ time: versTemps(b.t), value: b.v, color: b.c >= b.o ? `${H}44` : `${B}44` })));
        volume.current = v;
      }
    }
    if (periode === "1J" && reference) {
      ligneRef.current = serie.current.createPriceLine({ price: reference, color: "rgba(255,255,255,0.25)", lineWidth: 1, lineStyle: LineStyle.Dotted, axisLabelVisible: false, title: "" });
    }
    c.timeScale().fitContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hist, mode, compact]);

  // Couleur qui suit la tendance
  useEffect(() => {
    const s = serie.current;
    if (!s || mode !== "ligne") return;
    const couleur = hausse ? lire("--hausse") : lire("--baisse");
    (s as ISeriesApi<"Area">).applyOptions({ lineColor: couleur, topColor: `${couleur}55`, bottomColor: `${couleur}00`, crosshairMarkerBackgroundColor: couleur });
  }, [hausse, mode]);

  // Mise à jour en direct du dernier point (vue « aujourd'hui »)
  useEffect(() => {
    const s = serie.current;
    const der = hist?.bougies.at(-1);
    if (!s || !der || periode !== "1J" || !cotation) return;
    const time = versTemps(der.t);
    if (mode === "ligne") (s as ISeriesApi<"Area">).update({ time, value: cotation.prix });
    else (s as ISeriesApi<"Candlestick">).update({ time, open: der.o, high: Math.max(der.h, cotation.prix), low: Math.min(der.l, cotation.prix), close: cotation.prix });
  }, [cotation, hist, periode, mode]);

  const dateSurvol = survol
    ? new Date(survol.t).toLocaleString("fr-FR", periode === "1J" || periode === "5J" ? { weekday: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" } : { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    : null;
  const simule = hist?.simule || cotation?.simule;

  return (
    <div className={className}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <p className={`font-display font-semibold tracking-tight chiffres ${compact ? "text-3xl" : "text-4xl sm:text-5xl"}`}>{fmtPrix(inst, prixAffiche)}</p>
          <div className="mt-2 flex items-center gap-2 text-sm">
            <Variation pct={variation} />
            <span className="text-attenue">{dateSurvol ?? LIBELLE_PERIODE[periode]}</span>
            {simule && <span className="rounded-md bg-accent-fond text-accent px-1.5 py-0.5 text-[11px] font-semibold">Simulation</span>}
          </div>
        </div>
        {!compact && (
          <div className="flex rounded-xl bg-panneau-2 p-1 text-xs font-semibold">
            {(["ligne", "bougies"] as const).map((m) => (
              <button key={m} type="button" onClick={() => setMode(m)} aria-pressed={mode === m} className={`rounded-lg px-3 py-1.5 transition-colors ${mode === m ? "bg-panneau-3 text-texte" : "text-attenue hover:text-texte"}`}>
                {m === "ligne" ? "Courbe" : "Bougies"}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative mt-4" style={{ height: hauteur }}>
        <div ref={boite} className="absolute inset-0" onMouseLeave={() => setSurvol(null)} />
        {charge && <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-white/[0.03] to-transparent animate-pulse pointer-events-none" />}
      </div>

      <LayoutGroup id={`periodes-${id}-${compact}`}>
        <div className="mt-3 flex justify-between sm:justify-start sm:gap-1" role="tablist" aria-label="Période">
          {PERIODES.map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={periode === p}
              onClick={() => setPeriode(p)}
              className={`relative rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${periode === p ? "text-fond" : "text-attenue hover:text-texte"}`}
            >
              {periode === p && <motion.span layoutId="pastille" className="absolute inset-0 rounded-full bg-texte" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <span className="relative">{p}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>
    </div>
  );
}
