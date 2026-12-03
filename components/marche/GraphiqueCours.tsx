"use client";
import {
  AreaSeries,
  CandlestickSeries,
  ColorType,
  CrosshairMode,
  HistogramSeries,
  LineSeries,
  LineStyle,
  createChart,
  createSeriesMarkers,
  type IChartApi,
  type ISeriesApi,
  type ISeriesMarkersPluginApi,
  type MouseEventParams,
  type SeriesMarker,
  type SeriesType,
  type Time,
  type UTCTimestamp,
} from "lightweight-charts";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import IconeInstrument from "./IconeInstrument";
import Variation from "./Variation";
import { ecartPct, moyenneMobile, statsPeriode } from "@/lib/marche/indicateurs";
import { INSTRUMENTS, LIBELLE_PERIODE, NOM_PERIODE, PERIODES, fmtPct, fmtPrix, instrumentParId, type Bougie, type Historique, type Periode } from "@/lib/marche/instruments";
import { useCotation } from "@/lib/marche/store";

/** Décalage de l'heure de Paris (le graphique affiche l'heure locale des marchés européens). */
function decalageParis(ms: number): number {
  const d = new Date(ms);
  const paris = new Date(d.toLocaleString("en-US", { timeZone: "Europe/Paris" }));
  const utc = new Date(d.toLocaleString("en-US", { timeZone: "UTC" }));
  return (paris.getTime() - utc.getTime()) / 1000;
}
const versTemps = (ms: number) => (Math.floor(ms / 1000) + decalageParis(ms)) as UTCTimestamp;

function lire(v: string, defaut: string) {
  if (typeof document === "undefined") return defaut;
  return getComputedStyle(document.documentElement).getPropertyValue(v).trim() || defaut;
}

const COULEURS_COMPARAISON = ["--bleu", "--orange", "--violet"];
const MAX_COMPARAISON = 3;

type Survol = {
  x: number;
  y: number;
  t: number;
  bougie?: Bougie;
  valeur?: number; // prix (ou % en mode comparaison)
  mm20?: number;
  mm50?: number;
  comps: { id: string; v: number; couleur: string }[];
};

type Point = { time: UTCTimestamp; t: number; c: number };

type Props = {
  id: string;
  compact?: boolean;
  hauteur?: number;
  periodeInitiale?: Periode;
  className?: string;
  /** Affiche les outils avancés : comparaison, indicateurs, mesure et statistiques. */
  outils?: boolean;
};

function fmtDate(ms: number, periode: Periode, court = false) {
  const intraday = periode === "1J" || periode === "5J" || periode === "1M";
  return new Date(ms).toLocaleString(
    "fr-FR",
    intraday
      ? { weekday: court ? undefined : "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }
      : { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" },
  );
}

function Bascule({ actif, onClick, children, titre, desactive = false }: { actif: boolean; onClick: () => void; children: React.ReactNode; titre?: string; desactive?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={actif}
      title={titre}
      disabled={desactive}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-35 disabled:cursor-not-allowed ${actif ? "border-encre bg-encre text-white" : "border-ligne-forte text-attenue hover:text-texte hover:border-texte/40"}`}
    >
      {children}
    </button>
  );
}

export default function GraphiqueCours({ id, compact = false, hauteur = 360, periodeInitiale = "1J", className = "", outils = false }: Props) {
  const inst = instrumentParId(id)!;
  const cotation = useCotation(id);
  const [periode, setPeriode] = useState<Periode>(periodeInitiale);
  const [mode, setMode] = useState<"ligne" | "bougies">("ligne");
  const [hist, setHist] = useState<Historique | null>(null);
  const [charge, setCharge] = useState(true);
  const [survol, setSurvol] = useState<Survol | null>(null);
  const [comparer, setComparer] = useState<string[]>([]);
  const [histComp, setHistComp] = useState<Record<string, Historique>>({});
  const [menuComparer, setMenuComparer] = useState(false);
  const [ind, setInd] = useState({ mm20: false, mm50: false, volume: false });
  const [mesure, setMesure] = useState<{ actif: boolean; a?: Point; b?: Point }>({ actif: false });
  const [, setVersion] = useState(0);

  const boite = useRef<HTMLDivElement>(null);
  const chart = useRef<IChartApi | null>(null);
  const series = useRef<{
    principale: ISeriesApi<SeriesType> | null;
    volume: ISeriesApi<"Histogram"> | null;
    mm20: ISeriesApi<"Line"> | null;
    mm50: ISeriesApi<"Line"> | null;
    comps: Map<string, { s: ISeriesApi<"Line">; couleur: string }>;
    marqueurs: ISeriesMarkersPluginApi<Time> | null;
  }>({ principale: null, volume: null, mm20: null, mm50: null, comps: new Map(), marqueurs: null });
  const parTemps = useRef(new Map<number, Bougie>());
  const mesureRef = useRef(mesure);
  mesureRef.current = mesure;

  const enComparaison = comparer.length > 0;
  const enComparaisonRef = useRef(enComparaison);
  enComparaisonRef.current = enComparaison;

  // Réinitialise les outils quand on change d'instrument.
  useEffect(() => {
    setComparer((c) => c.filter((x) => x !== id));
    setMesure((m) => ({ actif: m.actif }));
  }, [id]);

  // ---- Chargement de l'historique principal ----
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
    setMesure((m) => ({ actif: m.actif }));
    return () => ctrl.abort();
  }, [id, periode]);

  // ---- Chargement des historiques à comparer ----
  useEffect(() => {
    if (!comparer.length) return;
    const ctrl = new AbortController();
    Promise.all(
      comparer.map((c) =>
        fetch(`/api/marche/historique?id=${c}&periode=${periode}`, { signal: ctrl.signal })
          .then((r) => r.json() as Promise<Historique>)
          .catch(() => null),
      ),
    ).then((liste) => {
      if (ctrl.signal.aborted) return;
      const res: Record<string, Historique> = {};
      liste.forEach((h, i) => h && (res[comparer[i]] = h));
      setHistComp(res);
    });
    return () => ctrl.abort();
  }, [comparer, periode]);

  const reference = useMemo(() => {
    if (!hist?.bougies.length) return cotation?.reference ?? 0;
    if (periode === "1J") return hist.reference ?? cotation?.reference ?? hist.bougies[0].o;
    return hist.bougies[0].c;
  }, [hist, periode, cotation?.reference]);

  const stats = useMemo(() => (hist ? statsPeriode(hist.bougies, inst.type, periode === "1J" ? reference : null) : null), [hist, inst.type, periode, reference]);

  const dernier = hist?.bougies.at(-1)?.c;
  const prixDirect = periode === "1J" && cotation ? cotation.prix : dernier ?? cotation?.prix ?? 0;
  const prixSurvol = survol ? (enComparaison ? survol.bougie?.c : survol.bougie?.c ?? survol.valeur) : undefined;
  const prixAffiche = prixSurvol ?? prixDirect;
  const variation = reference ? ((prixAffiche - reference) / reference) * 100 : 0;
  const hausse = (prixDirect ?? 0) >= reference;
  const aDuVolume = !!hist?.bougies.some((b) => b.v > 0);

  // ---- Création du graphique (une fois) ----
  useEffect(() => {
    if (!boite.current) return;
    const encre = lire("--texte", "#0c0d10");
    const c = createChart(boite.current, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: lire("--discret", "#8a909a"),
        fontFamily: "JetBrains Mono Variable, ui-monospace, monospace",
        fontSize: 11,
        attributionLogo: false,
      },
      grid: { vertLines: { visible: false }, horzLines: { visible: !compact, color: "rgba(12,13,16,0.06)", style: LineStyle.Solid } },
      rightPriceScale: { visible: !compact, borderVisible: false, scaleMargins: { top: 0.14, bottom: 0.1 } },
      leftPriceScale: { visible: false },
      timeScale: { visible: !compact, borderVisible: false, timeVisible: true, secondsVisible: false, fixLeftEdge: true, fixRightEdge: true, lockVisibleTimeRangeOnResize: true },
      crosshair: {
        mode: CrosshairMode.Magnet,
        vertLine: { color: "rgba(12,13,16,0.4)", width: 1, style: LineStyle.Dashed, labelVisible: false },
        horzLine: { visible: !compact, color: "rgba(12,13,16,0.25)", style: LineStyle.Dashed, labelBackgroundColor: encre },
      },
      handleScroll: compact ? false : { mouseWheel: false, pressedMouseMove: true, horzTouchDrag: false, vertTouchDrag: false },
      handleScale: compact ? false : { mouseWheel: true, pinch: true, axisPressedMouseMove: true, axisDoubleClickReset: true },
      localization: { locale: "fr-FR", priceFormatter: (p: number) => (enComparaisonRef.current ? fmtPct(p) : fmtPrix(inst, p)) },
    });
    chart.current = c;

    const surMouvement = (p: MouseEventParams<Time>) => {
      const s = series.current;
      if (!p.time || !s.principale || !p.point || p.point.x < 0) return setSurvol(null);
      const d = p.seriesData.get(s.principale) as { value?: number; close?: number } | undefined;
      const valeur = d?.value ?? d?.close;
      const lireLigne = (serie: ISeriesApi<"Line"> | null) => (serie ? (p.seriesData.get(serie) as { value?: number } | undefined)?.value : undefined);
      const comps: Survol["comps"] = [];
      s.comps.forEach(({ s: serie, couleur }, cid) => {
        const v = lireLigne(serie);
        if (v !== undefined) comps.push({ id: cid, v, couleur });
      });
      // En comparaison, les marchés n'ont pas tous les mêmes horaires : on garde l'infobulle tant qu'au moins une courbe a un point.
      if (valeur === undefined && !comps.length) return setSurvol(null);
      setSurvol({
        x: p.point.x,
        y: p.point.y,
        t: (p.time as number) * 1000,
        valeur,
        bougie: parTemps.current.get(p.time as number),
        mm20: lireLigne(s.mm20),
        mm50: lireLigne(s.mm50),
        comps,
      });
    };
    const surClic = (p: MouseEventParams<Time>) => {
      if (!mesureRef.current.actif || !p.time) return;
      const b = parTemps.current.get(p.time as number);
      if (!b) return;
      const pt: Point = { time: p.time as UTCTimestamp, t: (p.time as number) * 1000, c: b.c };
      setMesure((m) => (!m.a || m.b ? { actif: true, a: pt } : { actif: true, a: m.a, b: pt }));
    };
    const surPlage = () => setVersion((v) => v + 1);
    c.subscribeCrosshairMove(surMouvement);
    c.subscribeClick(surClic);
    c.timeScale().subscribeVisibleLogicalRangeChange(surPlage);
    return () => {
      c.unsubscribeCrosshairMove(surMouvement);
      c.unsubscribeClick(surClic);
      c.timeScale().unsubscribeVisibleLogicalRangeChange(surPlage);
      c.remove();
      chart.current = null;
      series.current = { principale: null, volume: null, mm20: null, mm50: null, comps: new Map(), marqueurs: null };
    };
  }, [compact, inst]);

  // ---- Séries et données ----
  useEffect(() => {
    const c = chart.current;
    if (!c || !hist?.bougies.length) return;
    const s = series.current;
    s.marqueurs?.detach();
    for (const serie of [s.principale, s.volume, s.mm20, s.mm50]) if (serie) c.removeSeries(serie);
    s.comps.forEach(({ s: serie }) => c.removeSeries(serie));
    s.comps = new Map();
    s.principale = s.volume = s.mm20 = s.mm50 = null;
    s.marqueurs = null;

    const H = lire("--hausse", "#00875a");
    const B = lire("--baisse", "#d4253b");
    const ENCRE = lire("--texte", "#0c0d10");
    const couleur = hausse ? H : B;
    const pf = { type: "custom" as const, formatter: (p: number) => fmtPrix(inst, p), minMove: 1 / 10 ** inst.decimales };
    const pfPct = { type: "custom" as const, formatter: (p: number) => fmtPct(p), minMove: 0.01 };

    parTemps.current = new Map(hist.bougies.map((b) => [versTemps(b.t), b]));
    const base = hist.bougies[0].c;

    if (enComparaison) {
      // Tout est ramené en % depuis le début de la période : on compare des pommes avec des pommes.
      const principale = c.addSeries(LineSeries, { color: ENCRE, lineWidth: 2, priceLineVisible: false, lastValueVisible: true, crosshairMarkerRadius: 4, priceFormat: pfPct });
      principale.setData(hist.bougies.map((b) => ({ time: versTemps(b.t), value: ecartPct(base, b.c) })));
      principale.createPriceLine({ price: 0, color: "rgba(12,13,16,0.3)", lineWidth: 1, lineStyle: LineStyle.Dotted, axisLabelVisible: false, title: "" });
      s.principale = principale;
      comparer.forEach((cid, k) => {
        const h = histComp[cid];
        if (!h?.bougies.length) return;
        const coul = lire(COULEURS_COMPARAISON[k], "#2f62ff");
        const b0 = h.bougies[0].c;
        const serie = c.addSeries(LineSeries, { color: coul, lineWidth: 2, priceLineVisible: false, lastValueVisible: true, crosshairMarkerRadius: 4, priceFormat: pfPct });
        serie.setData(h.bougies.map((b) => ({ time: versTemps(b.t), value: ecartPct(b0, b.c) })));
        s.comps.set(cid, { s: serie, couleur: coul });
      });
    } else if (mode === "ligne") {
      const serie = c.addSeries(AreaSeries, {
        lineColor: couleur,
        topColor: `${couleur}38`,
        bottomColor: `${couleur}00`,
        lineWidth: 2,
        priceLineVisible: false,
        lastValueVisible: !compact,
        crosshairMarkerRadius: 5,
        crosshairMarkerBorderColor: "#ffffff",
        crosshairMarkerBorderWidth: 2,
        crosshairMarkerBackgroundColor: couleur,
        priceFormat: pf,
      });
      serie.setData(hist.bougies.map((b) => ({ time: versTemps(b.t), value: b.c })));
      s.principale = serie;
    } else {
      const serie = c.addSeries(CandlestickSeries, { upColor: H, downColor: B, borderVisible: false, wickUpColor: H, wickDownColor: B, priceLineVisible: false, priceFormat: pf });
      serie.setData(hist.bougies.map((b) => ({ time: versTemps(b.t), open: b.o, high: b.h, low: b.l, close: b.c })));
      s.principale = serie;
    }

    if (!enComparaison && s.principale) {
      const closes = hist.bougies.map((b) => b.c);
      const tracer = (n: number, coul: string) => {
        const mm = moyenneMobile(closes, n);
        const serie = c.addSeries(LineSeries, { color: coul, lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false, priceFormat: pf });
        serie.setData(hist.bougies.flatMap((b, i) => (mm[i] === null ? [] : [{ time: versTemps(b.t), value: mm[i]! }])));
        return serie;
      };
      if (ind.mm20) s.mm20 = tracer(20, lire("--bleu", "#2f62ff"));
      if (ind.mm50) s.mm50 = tracer(50, lire("--orange", "#ff6a1a"));
      if (ind.volume && aDuVolume) {
        const v = c.addSeries(HistogramSeries, { priceScaleId: "vol", priceFormat: { type: "volume" }, lastValueVisible: false, priceLineVisible: false });
        v.priceScale().applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
        v.setData(hist.bougies.map((b) => ({ time: versTemps(b.t), value: b.v, color: b.c >= b.o ? `${H}40` : `${B}40` })));
        s.volume = v;
      }
      if (periode === "1J" && reference) {
        s.principale.createPriceLine({ price: reference, color: "rgba(12,13,16,0.35)", lineWidth: 1, lineStyle: LineStyle.Dotted, axisLabelVisible: !compact, title: compact ? "" : "Veille" });
      }
      if (!compact && stats) {
        const marques: SeriesMarker<Time>[] = [
          { time: versTemps(stats.haut.t), position: "aboveBar", color: ENCRE, shape: "arrowDown", text: `+ haut ${fmtPrix(inst, stats.haut.v)}`, size: 0.8 },
          { time: versTemps(stats.bas.t), position: "belowBar", color: ENCRE, shape: "arrowUp", text: `+ bas ${fmtPrix(inst, stats.bas.v)}`, size: 0.8 },
        ];
        s.marqueurs = createSeriesMarkers(s.principale, marques.sort((a, b) => (a.time as number) - (b.time as number)));
      }
    }
    c.timeScale().fitContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hist, mode, compact, enComparaison, histComp, ind, aDuVolume]);

  // Couleur qui suit la tendance
  useEffect(() => {
    const s = series.current.principale;
    if (!s || mode !== "ligne" || enComparaison) return;
    const couleur = hausse ? lire("--hausse", "#00875a") : lire("--baisse", "#d4253b");
    (s as ISeriesApi<"Area">).applyOptions({ lineColor: couleur, topColor: `${couleur}38`, bottomColor: `${couleur}00`, crosshairMarkerBackgroundColor: couleur });
  }, [hausse, mode, enComparaison]);

  // Mise à jour en direct du dernier point (vue « aujourd'hui »)
  useEffect(() => {
    const s = series.current.principale;
    const der = hist?.bougies.at(-1);
    if (!s || !der || periode !== "1J" || !cotation || enComparaison) return;
    const time = versTemps(der.t);
    try {
      if (mode === "ligne") (s as ISeriesApi<"Area">).update({ time, value: cotation.prix });
      else (s as ISeriesApi<"Candlestick">).update({ time, open: der.o, high: Math.max(der.h, cotation.prix), low: Math.min(der.l, cotation.prix), close: cotation.prix });
    } catch {}
  }, [cotation, hist, periode, mode, enComparaison]);

  // Échap annule la mesure
  useEffect(() => {
    if (!mesure.actif) return;
    const f = (e: KeyboardEvent) => e.key === "Escape" && setMesure({ actif: false });
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [mesure.actif]);

  const simule = hist?.simule || cotation?.simule;
  const largeur = boite.current?.clientWidth ?? 600;
  const ts = chart.current?.timeScale();
  const xA = mesure.a && ts ? ts.timeToCoordinate(mesure.a.time) : null;
  const xB = mesure.b && ts ? ts.timeToCoordinate(mesure.b.time) : null;
  const resultatMesure = mesure.a && mesure.b ? (() => {
    const [d, f] = mesure.a.t <= mesure.b.t ? [mesure.a, mesure.b] : [mesure.b, mesure.a];
    return { d, f, pct: ecartPct(d.c, f.c), ecart: f.c - d.c, jours: Math.round((f.t - d.t) / 86_400_000) };
  })() : null;

  const disponibles = INSTRUMENTS.filter((i) => i.id !== id && !comparer.includes(i.id));
  const perfComp = (cid: string) => {
    const h = histComp[cid];
    if (!h?.bougies.length) return null;
    return ecartPct(h.bougies[0].c, h.bougies.at(-1)!.c);
  };

  return (
    <div className={className}>
      {/* ---- En-tête : prix, variation ---- */}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <p className={`font-display font-semibold tracking-[-0.035em] chiffres leading-none ${compact ? "text-[2.1rem]" : "text-[2.6rem] sm:text-6xl"}`}>{fmtPrix(inst, prixAffiche)}</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm">
            <Variation pct={variation} />
            <span className="text-attenue">{survol ? fmtDate(survol.t, periode) : LIBELLE_PERIODE[periode]}</span>
            {simule && <span className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-encre">Simulation</span>}
          </div>
        </div>
        {!compact && (
          <div className="flex rounded-full border border-ligne-forte p-0.5 text-xs font-semibold" role="group" aria-label="Type de graphique">
            {(["ligne", "bougies"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                aria-pressed={mode === m}
                disabled={enComparaison && m === "bougies"}
                className={`rounded-full px-3.5 py-1.5 transition-colors disabled:opacity-35 ${mode === m && !(enComparaison && m === "bougies") ? "bg-encre text-white" : "text-attenue hover:text-texte"}`}
              >
                {m === "ligne" ? "Courbe" : "Bougies"}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ---- Légende de comparaison ---- */}
      {enComparaison && (
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <span className="inline-flex items-center gap-2 rounded-full bg-panneau-2 px-3 py-1.5 font-semibold">
            <span className="h-0.5 w-4 rounded bg-encre" /> {inst.court}
            <span className={`chiffres ${stats && stats.perf >= 0 ? "text-hausse" : "text-baisse"}`}>{stats ? fmtPct(ecartPct(hist!.bougies[0].c, hist!.bougies.at(-1)!.c)) : "…"}</span>
          </span>
          {comparer.map((cid, k) => {
            const ci = instrumentParId(cid)!;
            const p = perfComp(cid);
            return (
              <span key={cid} className="inline-flex items-center gap-2 rounded-full bg-panneau-2 pl-3 pr-1 py-1 font-semibold">
                <span className="h-0.5 w-4 rounded" style={{ background: `var(${COULEURS_COMPARAISON[k]})` }} /> {ci.court}
                <span className={`chiffres ${p !== null && p >= 0 ? "text-hausse" : "text-baisse"}`}>{p !== null ? fmtPct(p) : "…"}</span>
                <button type="button" onClick={() => setComparer((c) => c.filter((x) => x !== cid))} className="grid place-items-center size-5 rounded-full hover:bg-panneau-3" aria-label={`Retirer ${ci.nom} de la comparaison`}>
                  ×
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* ---- Le graphique ---- */}
      <div className={`relative mt-4 ${mesure.actif ? "cursor-crosshair" : ""}`} style={{ height: hauteur }}>
        <div ref={boite} className="absolute inset-0" onMouseLeave={() => setSurvol(null)} />
        {charge && <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-transparent via-panneau-3/60 to-transparent animate-pulse pointer-events-none" />}

        {/* Zone mesurée */}
        {xA !== null && (
          <div
            className="absolute top-0 bottom-6 pointer-events-none border-x border-encre/40"
            style={{
              left: Math.min(xA, xB ?? xA),
              width: Math.max(1, Math.abs((xB ?? xA) - xA)),
              background: resultatMesure ? (resultatMesure.pct >= 0 ? "var(--hausse-fond)" : "var(--baisse-fond)") : "transparent",
            }}
          />
        )}

        {/* Infobulle */}
        {survol && !compact && (
            <div
              className="apparait-vite absolute top-2 z-10 pointer-events-none w-[13.5rem] rounded-2xl bg-encre text-white p-3 text-xs shadow-[0_18px_40px_-16px_rgb(12_13_16/0.6)]"
              style={{ left: survol.x > largeur / 2 ? Math.max(0, survol.x - 232) : Math.min(largeur - 216, survol.x + 16) }}
            >
              <p className="font-mono text-[10.5px] uppercase tracking-wider text-white/60">{fmtDate(survol.t, periode)}</p>
              {enComparaison ? (
                <ul className="mt-2 space-y-1">
                  {survol.valeur !== undefined && (
                    <li className="flex justify-between gap-3"><span className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-white" />{inst.court}</span><span className="chiffres font-semibold">{fmtPct(survol.valeur)}</span></li>
                  )}
                  {survol.comps.map((c) => (
                    <li key={c.id} className="flex justify-between gap-3">
                      <span className="flex items-center gap-1.5"><span className="h-0.5 w-3" style={{ background: c.couleur }} />{instrumentParId(c.id)?.court}</span>
                      <span className="chiffres font-semibold">{fmtPct(c.v)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  <p className="mt-1 text-base font-semibold chiffres">{fmtPrix(inst, survol.bougie?.c ?? survol.valeur ?? 0)}</p>
                  <p className={`chiffres font-semibold ${variation >= 0 ? "text-[#6ee7b7]" : "text-[#fda4af]"}`}>
                    {fmtPct(variation)} <span className="text-white/50 font-normal">vs {periode === "1J" ? "veille" : "début"}</span>
                  </p>
                  {survol.bougie && (
                    <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-0.5 text-white/75">
                      <dt>Ouv.</dt><dd className="text-right chiffres text-white">{fmtPrix(inst, survol.bougie.o)}</dd>
                      <dt>Haut</dt><dd className="text-right chiffres text-white">{fmtPrix(inst, survol.bougie.h)}</dd>
                      <dt>Bas</dt><dd className="text-right chiffres text-white">{fmtPrix(inst, survol.bougie.l)}</dd>
                      {survol.bougie.v > 0 && (<><dt>Volume</dt><dd className="text-right chiffres text-white">{new Intl.NumberFormat("fr-FR", { notation: "compact" }).format(survol.bougie.v)}</dd></>)}
                    </dl>
                  )}
                  {(survol.mm20 !== undefined || survol.mm50 !== undefined) && (
                    <dl className="mt-2 pt-2 border-t border-white/15 grid grid-cols-2 gap-x-3 gap-y-0.5 text-white/75">
                      {survol.mm20 !== undefined && (<><dt className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-bleu" />MM 20</dt><dd className="text-right chiffres text-white">{fmtPrix(inst, survol.mm20)}</dd></>)}
                      {survol.mm50 !== undefined && (<><dt className="flex items-center gap-1.5"><span className="h-0.5 w-3 bg-orange" />MM 50</dt><dd className="text-right chiffres text-white">{fmtPrix(inst, survol.mm50)}</dd></>)}
                    </dl>
                  )}
                </>
              )}
            </div>
          )}
      </div>

      {/* ---- Périodes ---- */}
      <LayoutGroup id={`periodes-${id}-${compact}`}>
        <div className="mt-3 -mx-1 flex gap-0.5 overflow-x-auto sans-barre px-1" role="tablist" aria-label="Période">
          {PERIODES.filter((p) => !compact || p !== "YTD").map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={periode === p}
              onClick={() => setPeriode(p)}
              className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${periode === p ? "text-white" : "text-attenue hover:text-texte"}`}
            >
              {periode === p && <motion.span layoutId="pastille" className="absolute inset-0 rounded-full bg-encre" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <span className="relative">{NOM_PERIODE[p]}</span>
            </button>
          ))}
        </div>
      </LayoutGroup>

      {/* ---- Outils ---- */}
      {outils && !compact && (
        <>
          <div className="mt-4 pt-4 border-t border-ligne flex flex-wrap items-center gap-2">
            <div className="relative">
              <Bascule actif={menuComparer} onClick={() => setMenuComparer((m) => !m)} titre="Superposer d'autres marchés, en % depuis le début de la période" desactive={comparer.length >= MAX_COMPARAISON}>
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M2 12l4-5 3 3 5-6" /><path d="M2 9l4-2 3 1 5-3" opacity=".5" /></svg>
                Comparer
              </Bascule>
              <AnimatePresence>
                {menuComparer && (
                  <motion.ul
                    initial={{ opacity: 0, y: -4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full mt-2 z-20 w-60 max-h-72 overflow-auto rounded-2xl carte p-1.5"
                  >
                    {disponibles.map((i) => (
                      <li key={i.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setComparer((c) => [...c, i.id].slice(0, MAX_COMPARAISON));
                            setMenuComparer(false);
                            setMesure({ actif: false });
                          }}
                          className="w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm hover:bg-panneau-2"
                        >
                          <IconeInstrument inst={i} taille={24} />
                          <span className="font-semibold">{i.nom}</span>
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
            <span className="mx-1 h-5 w-px bg-ligne-forte" aria-hidden />
            <Bascule actif={ind.mm20} onClick={() => setInd((x) => ({ ...x, mm20: !x.mm20 }))} desactive={enComparaison} titre="Moyenne des 20 derniers points : lisse les à-coups pour voir la tendance de fond">
              <span className="h-0.5 w-3 rounded bg-bleu" /> MM 20
            </Bascule>
            <Bascule actif={ind.mm50} onClick={() => setInd((x) => ({ ...x, mm50: !x.mm50 }))} desactive={enComparaison} titre="Moyenne des 50 derniers points : la tendance plus longue">
              <span className="h-0.5 w-3 rounded bg-orange" /> MM 50
            </Bascule>
            <Bascule actif={ind.volume && aDuVolume} onClick={() => setInd((x) => ({ ...x, volume: !x.volume }))} desactive={enComparaison || !aDuVolume} titre={aDuVolume ? "Quantités échangées sur chaque intervalle" : "Volume non fourni par la source pour cet actif"}>
              Volume
            </Bascule>
            <span className="mx-1 h-5 w-px bg-ligne-forte" aria-hidden />
            <Bascule actif={mesure.actif} onClick={() => setMesure((m) => ({ actif: !m.actif }))} titre="Clique deux points du graphique pour mesurer la variation entre eux">
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M2 13h12M4 13V9M8 13V6M12 13V3" /></svg>
              Mesurer
            </Bascule>
          </div>

          <AnimatePresence initial={false}>
            {mesure.actif && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="mt-3 rounded-2xl bg-panneau-2 px-4 py-3 text-sm flex flex-wrap items-center justify-between gap-2">
                  {resultatMesure ? (
                    <p>
                      Du <strong>{fmtDate(resultatMesure.d.t, periode, true)}</strong> au <strong>{fmtDate(resultatMesure.f.t, periode, true)}</strong>
                      {resultatMesure.jours > 1 && <span className="text-attenue"> ({resultatMesure.jours} jours)</span>} :{" "}
                      <span className={`chiffres font-bold ${resultatMesure.pct >= 0 ? "text-hausse" : "text-baisse"}`}>{fmtPct(resultatMesure.pct)}</span>{" "}
                      <span className="chiffres text-attenue">({resultatMesure.ecart >= 0 ? "+" : "−"}{fmtPrix(inst, Math.abs(resultatMesure.ecart))})</span>
                    </p>
                  ) : (
                    <p className="text-attenue">{mesure.a ? "Clique maintenant le point d'arrivée." : "Clique un premier point sur le graphique."}</p>
                  )}
                  <button type="button" onClick={() => setMesure({ actif: false })} className="text-xs font-semibold text-attenue hover:text-texte">Fermer (Échap)</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ---- Statistiques de la période ---- */}
          {stats && (
            <dl className="mt-5 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 border-t border-l border-ligne">
              {[
                { l: `Performance`, v: fmtPct(stats.perf), c: stats.perf >= 0 ? "text-hausse" : "text-baisse", aide: `Variation ${LIBELLE_PERIODE[periode]}` },
                { l: "Plus haut", v: fmtPrix(inst, stats.haut.v), aide: fmtDate(stats.haut.t, periode, true) },
                { l: "Plus bas", v: fmtPrix(inst, stats.bas.v), aide: fmtDate(stats.bas.t, periode, true) },
                { l: "Amplitude", v: fmtPct(stats.amplitude).replace("+", ""), aide: "Écart entre plus bas et plus haut" },
                { l: "Sous le plus haut", v: fmtPct(stats.ecartAuHaut), c: stats.ecartAuHaut < -0.005 ? "text-baisse" : "", aide: "Distance du dernier cours au sommet" },
                { l: "Volatilité", v: stats.volatilite !== null ? `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 }).format(stats.volatilite)} %` : "—", aide: "Annualisée : plus c'est haut, plus ça secoue" },
              ].map((s) => (
                <div key={s.l} className="border-r border-b border-ligne px-3.5 py-3">
                  <dt className="etiquette !text-[10px]">{s.l}</dt>
                  <dd className={`mt-1 font-semibold chiffres text-[15px] ${s.c ?? ""}`}>{s.v}</dd>
                  <dd className="text-[11px] text-discret leading-snug">{s.aide}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-3 text-[11px] text-discret">Molette pour zoomer, cliquer-glisser pour se déplacer, double-clic sur l&apos;axe pour réinitialiser. Indicateurs pédagogiques, pas des signaux d&apos;achat ou de vente.</p>
        </>
      )}
    </div>
  );
}
