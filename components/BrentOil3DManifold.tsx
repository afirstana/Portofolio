"use client";

import { useEffect, useRef, useState, useMemo, useCallback } from "react";

export interface CrisisPin {
  id: string;
  year: number;
  date: string;
  name: string;
  tag: string;
  price: number;
  pctImpact: number;
  description: string;
  returnShock: number; // approximate daily shock %
  volatilitySpike: number; // normalized elevation
}

export const HISTORICAL_CRISIS_PINS: CrisisPin[] = [
  {
    id: "gulf-war",
    year: 1990,
    date: "1990-08-02",
    name: "Gulf War (Kuwait Invasion)",
    tag: "Supply Shock",
    price: 22.25,
    pctImpact: 59.7,
    description: "Iraqi invasion triggered immediate oil supply shock and Middle Eastern geopolitical panic, price surged by +59.7% in 30 days.",
    returnShock: 8.5,
    volatilitySpike: 8.8,
  },
  {
    id: "asian-crisis",
    year: 1998,
    date: "1998-12-10",
    name: "Asian Financial Crisis & Oil Glut",
    tag: "Demand Shock",
    price: 9.55,
    pctImpact: -38.4,
    description: "Severe Asian economic contraction collapsed demand while OPEC delayed cuts, driving prices to historic lows below $9.60/bbl.",
    returnShock: -6.8,
    volatilitySpike: 6.2,
  },
  {
    id: "supercycle-ath",
    year: 2008,
    date: "2008-07-03",
    name: "Commodity Supercycle All-Time High",
    tag: "Price Spike ($143.95)",
    price: 143.95,
    pctImpact: 112.5,
    description: "Peak industrialization in China and emerging markets drove Brent to $143.95/bbl before the Lehman collapse plunged it to $33.73.",
    returnShock: 10.4,
    volatilitySpike: 9.9,
  },
  {
    id: "arab-spring",
    year: 2011,
    date: "2011-04-11",
    name: "Arab Spring & Libyan War",
    tag: "Geopolitical Shock",
    price: 126.65,
    pctImpact: 35.2,
    description: "Revolutions in North Africa and Libyan civil war took 1.5M bpd offline, keeping oil sustainably above $100 for 3.5 years.",
    returnShock: 5.8,
    volatilitySpike: 6.5,
  },
  {
    id: "shale-war",
    year: 2014,
    date: "2014-11-27",
    name: "US Shale Boom & OPEC Price War",
    tag: "Structural Oversupply",
    price: 114.55,
    pctImpact: -58.2,
    description: "Sharp US horizontal fracking oversupply met OPEC refusal to cut production, triggering a multi-year price rout to $27/bbl.",
    returnShock: -7.5,
    volatilitySpike: 7.4,
  },
  {
    id: "covid-nadir",
    year: 2020,
    date: "2020-04-21",
    name: "COVID-19 Demand Crash & Market Nadir",
    tag: "Demand Collapse ($9.10)",
    price: 9.10,
    pctImpact: -68.4,
    description: "Global transport lockdowns erased 30% of global oil demand while storage filled to capacity, driving physical spot down to $9.10/bbl.",
    returnShock: -14.2,
    volatilitySpike: 10.0,
  },
  {
    id: "russia-ukraine",
    year: 2022,
    date: "2022-03-08",
    name: "Russia-Ukraine War & Sanctions",
    tag: "Supply Dislocation",
    price: 133.18,
    pctImpact: 46.8,
    description: "Invasion of Ukraine and European energy embargo fears spiked prompt prices to $139/bbl with historic backwardation curves.",
    returnShock: 9.8,
    volatilitySpike: 8.9,
  },
];

interface Point3D {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  zDepth: number;
  world: Point3D;
}

interface Quad3D {
  p1: ProjectedPoint;
  p2: ProjectedPoint;
  p3: ProjectedPoint;
  p4: ProjectedPoint;
  avgDepth: number;
  avgElevation: number;
}

export function BrentOil3DManifold() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [zoomPct, setZoomPct] = useState<number>(105);
  const [isDraggingUI, setIsDraggingUI] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<"isometric" | "topdown" | "fattail" | null>("isometric");
  const [isAutoRotate, setIsAutoRotate] = useState<boolean>(true);
  const [renderMode, setRenderMode] = useState<"wireframe" | "shaded" | "hybrid">("hybrid");
  const [selectedCrisis, setSelectedCrisis] = useState<CrisisPin | null>(HISTORICAL_CRISIS_PINS[5]);

  const yawRef = useRef<number>(-0.75);
  const pitchRef = useRef<number>(0.52);
  const zoomRef = useRef<number>(1.05);
  const isDragging = useRef<boolean>(false);
  const lastMousePos = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const animFrameId = useRef<number>(0);
  const targetCam = useRef<{ yaw: number; pitch: number; zoom: number } | null>(null);

  const { gridPoints, years, shocks, yearIndexMap } = useMemo(() => {
    const startYear = 1987;
    const endYear = 2024;
    const yearList: number[] = [];
    for (let y = startYear; y <= endYear; y++) yearList.push(y);

    const shockList: number[] = [];
    for (let s = -14; s <= 14; s += 1.55) {
      shockList.push(Math.round(s * 10) / 10);
    }

    const map = new Map<number, number>();
    yearList.forEach((y, i) => map.set(y, i));

    const matrix: Point3D[][] = [];

    yearList.forEach((year, xi) => {
      matrix[xi] = [];
      const crisis = HISTORICAL_CRISIS_PINS.find((c) => c.year === year);

      let eraVol = 1.8;
      if (year >= 1990 && year <= 1991) eraVol = 4.2;
      else if (year >= 1997 && year <= 1999) eraVol = 3.4;
      else if (year >= 2007 && year <= 2009) eraVol = 4.8;
      else if (year >= 2014 && year <= 2016) eraVol = 3.7;
      else if (year >= 2020 && year <= 2022) eraVol = 5.2;

      shockList.forEach((shock, yi) => {
        const normDist = Math.exp(-0.5 * Math.pow(shock / eraVol, 2));
        let elevation = normDist * 5.5;

        if (crisis) {
          const distToShock = Math.abs(shock - crisis.returnShock);
          const fatTailSpike = Math.exp(-0.5 * Math.pow(distToShock / 1.8, 2)) * crisis.volatilitySpike;
          elevation = Math.max(elevation, fatTailSpike);
        }

        elevation += Math.sin(xi * 0.4 + yi * 0.3) * 0.15;
        if (elevation < 0.05) elevation = 0.05;

        matrix[xi][yi] = {
          x: (xi / (yearList.length - 1) - 0.5) * 380,
          y: (yi / (shockList.length - 1) - 0.5) * 260,
          z: (elevation / 10) * 160,
        };
      });
    });

    return { gridPoints: matrix, years: yearList, shocks: shockList, yearIndexMap: map };
  }, []);

  const setPreset = useCallback((preset: "isometric" | "topdown" | "fattail") => {
    setIsAutoRotate(false);
    setActivePreset(preset);
    if (preset === "isometric") {
      targetCam.current = { yaw: -0.75, pitch: 0.52, zoom: 1.05 };
    } else if (preset === "topdown") {
      targetCam.current = { yaw: 0, pitch: 1.54, zoom: 1.15 };
    } else if (preset === "fattail") {
      targetCam.current = { yaw: 0, pitch: 0.08, zoom: 1.25 };
    }
  }, []);

  const selectCrisis = useCallback(
    (pin: CrisisPin) => {
      setSelectedCrisis(pin);
      setIsAutoRotate(false);
      setActivePreset(null);
      const xi = yearIndexMap.get(pin.year) ?? 15;
      const normalizedX = xi / (years.length - 1) - 0.5;
      targetCam.current = {
        yaw: -0.65 - normalizedX * 0.4,
        pitch: 0.48,
        zoom: 1.18,
      };
    },
    [yearIndexMap, years.length]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const handleNativeWheel = (e: WheelEvent) => {
      e.preventDefault();
      setIsAutoRotate(false);
      setActivePreset(null);
      targetCam.current = null;
      const nextZoom = Math.max(0.6, Math.min(2.5, zoomRef.current - e.deltaY * 0.001));
      zoomRef.current = nextZoom;
      setZoomPct(Math.round(nextZoom * 100));
    };

    canvas.addEventListener("wheel", handleNativeWheel, { passive: false });

    const render = () => {
      if (isAutoRotate && !isDragging.current) {
        yawRef.current += 0.003;
      }

      if (targetCam.current) {
        yawRef.current += (targetCam.current.yaw - yawRef.current) * 0.1;
        pitchRef.current += (targetCam.current.pitch - pitchRef.current) * 0.1;
        zoomRef.current += (targetCam.current.zoom - zoomRef.current) * 0.1;

        if (
          Math.abs(targetCam.current.yaw - yawRef.current) < 0.001 &&
          Math.abs(targetCam.current.pitch - pitchRef.current) < 0.001 &&
          Math.abs(targetCam.current.zoom - zoomRef.current) < 0.001
        ) {
          yawRef.current = targetCam.current.yaw;
          pitchRef.current = targetCam.current.pitch;
          zoomRef.current = targetCam.current.zoom;
          targetCam.current = null;
        }
        const nextPct = Math.round(zoomRef.current * 100);
        setZoomPct((prev) => (prev === nextPct ? prev : nextPct));
      }

      const localYaw = yawRef.current;
      const localPitch = pitchRef.current;
      const localZoom = zoomRef.current;

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const bgGrad = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, width * 0.7);
      bgGrad.addColorStop(0, "#0e131d");
      bgGrad.addColorStop(0.6, "#080c14");
      bgGrad.addColorStop(1, "#03060a");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2 - 25;
      const focalLength = 550 * localZoom;
      const camDist = 600;

      const project = (p: Point3D): ProjectedPoint => {
        const cosY = Math.cos(localYaw);
        const sinY = Math.sin(localYaw);
        const x1 = p.x * cosY - p.y * sinY;
        const y1 = p.x * sinY + p.y * cosY;

        const centeredZ = p.z - 45;
        const cosP = Math.cos(localPitch);
        const sinP = Math.sin(localPitch);
        const xCam = x1;
        const yCam = centeredZ * cosP + y1 * sinP;
        const zCam = camDist + y1 * cosP - centeredZ * sinP;

        const f = focalLength / Math.max(zCam, 50);

        return {
          x: cx + xCam * f,
          y: cy - yCam * f,
          zDepth: zCam,
          world: p,
        };
      };

      const projectedGrid: ProjectedPoint[][] = [];
      for (let i = 0; i < gridPoints.length; i++) {
        projectedGrid[i] = [];
        for (let j = 0; j < gridPoints[i].length; j++) {
          projectedGrid[i][j] = project(gridPoints[i][j]);
        }
      }

      const quads: Quad3D[] = [];
      for (let i = 0; i < gridPoints.length - 1; i++) {
        for (let j = 0; j < gridPoints[i].length - 1; j++) {
          const p1 = projectedGrid[i][j];
          const p2 = projectedGrid[i + 1][j];
          const p3 = projectedGrid[i + 1][j + 1];
          const p4 = projectedGrid[i][j + 1];

          const avgDepth = (p1.zDepth + p2.zDepth + p3.zDepth + p4.zDepth) / 4;
          const avgElevation = (p1.world.z + p2.world.z + p3.world.z + p4.world.z) / 4;

          quads.push({ p1, p2, p3, p4, avgDepth, avgElevation });
        }
      }

      quads.sort((a, b) => b.avgDepth - a.avgDepth);

      quads.forEach((quad) => {
        ctx.beginPath();
        ctx.moveTo(quad.p1.x, quad.p1.y);
        ctx.lineTo(quad.p2.x, quad.p2.y);
        ctx.lineTo(quad.p3.x, quad.p3.y);
        ctx.lineTo(quad.p4.x, quad.p4.y);
        ctx.closePath();

        const normZ = Math.min(Math.max(quad.avgElevation / 140, 0), 1);

        if (renderMode === "shaded" || renderMode === "hybrid") {
          let r = 0;
          let g = 240;
          let b = 255;
          let alpha = 0.22 + normZ * 0.55;

          if (normZ < 0.4) {
            const t = normZ / 0.4;
            r = Math.round(0 + t * 40);
            g = Math.round(220 + t * 20);
            b = Math.round(255 - t * 50);
          } else if (normZ < 0.75) {
            const t = (normZ - 0.4) / 0.35;
            r = Math.round(40 + t * 205);
            g = Math.round(240 - t * 85);
            b = Math.round(205 - t * 190);
          } else {
            const t = (normZ - 0.75) / 0.25;
            r = Math.round(245 + t * 10);
            g = Math.round(155 - t * 105);
            b = Math.round(15 + t * 55);
          }

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
          ctx.fill();
        }

        if (renderMode === "wireframe" || renderMode === "hybrid") {
          ctx.lineWidth = 0.8;
          ctx.strokeStyle =
            normZ > 0.65
              ? `rgba(244, 63, 94, ${0.45 + normZ * 0.4})`
              : normZ > 0.3
              ? `rgba(245, 158, 11, ${0.35 + normZ * 0.3})`
              : "rgba(0, 240, 255, 0.22)";
          ctx.stroke();
        }
      });

      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";

      const tStart = projectedGrid[0][0];
      const tEnd = projectedGrid[gridPoints.length - 1][0];
      ctx.beginPath();
      ctx.moveTo(tStart.x, tStart.y);
      ctx.lineTo(tEnd.x, tEnd.y);
      ctx.stroke();

      ctx.font = '10px "Courier New", monospace';
      ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
      ctx.textAlign = "center";
      [1987, 1995, 2003, 2011, 2019, 2024].forEach((yr) => {
        const idx = yearIndexMap.get(yr);
        if (idx !== undefined) {
          const pt = projectedGrid[idx][0];
          ctx.fillText(String(yr), pt.x, pt.y + 16);
        }
      });

      ctx.textAlign = "right";
      const edgeYearIdx = 0;
      [-10, 0, 10].forEach((s) => {
        const shockIdx = shocks.findIndex((val) => Math.abs(val - s) < 1);
        if (shockIdx !== -1) {
          const pt = projectedGrid[edgeYearIdx][shockIdx];
          ctx.fillText(`${s > 0 ? "+" : ""}${s}%`, pt.x - 12, pt.y + 4);
        }
      });

      HISTORICAL_CRISIS_PINS.forEach((pin) => {
        const xi = yearIndexMap.get(pin.year);
        if (xi === undefined) return;

        let closestYIdx = 0;
        let minDist = 999;
        shocks.forEach((sh, yIdx) => {
          const d = Math.abs(sh - pin.returnShock);
          if (d < minDist) {
            minDist = d;
            closestYIdx = yIdx;
          }
        });

        const terrainPt = projectedGrid[xi][closestYIdx];
        const beaconHeight = terrainPt.world.z + 36;
        const beaconWorld: Point3D = {
          x: terrainPt.world.x,
          y: terrainPt.world.y,
          z: beaconHeight,
        };
        const beaconPt = project(beaconWorld);

        const isSelected = selectedCrisis?.id === pin.id;

        ctx.beginPath();
        ctx.setLineDash([2, 2]);
        ctx.lineWidth = isSelected ? 1.5 : 1;
        ctx.strokeStyle = isSelected ? "#f43f5e" : "rgba(245, 158, 11, 0.6)";
        ctx.moveTo(terrainPt.x, terrainPt.y);
        ctx.lineTo(beaconPt.x, beaconPt.y);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.arc(terrainPt.x, terrainPt.y, isSelected ? 4 : 2.5, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? "#f43f5e" : "#f59e0b";
        ctx.fill();

        const size = isSelected ? 7 : 5;
        ctx.save();
        ctx.translate(beaconPt.x, beaconPt.y);
        ctx.rotate(Math.PI / 4);

        if (isSelected) {
          ctx.beginPath();
          ctx.rect(-size * 1.5, -size * 1.5, size * 3, size * 3);
          ctx.strokeStyle = "rgba(244, 63, 94, 0.4)";
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        ctx.fillStyle = isSelected ? "#f43f5e" : "#00f0ff";
        ctx.fillRect(-size, -size, size * 2, size * 2);
        ctx.restore();

        ctx.font = `bold ${isSelected ? "10.5px" : "9px"} "Courier New", monospace`;
        ctx.fillStyle = isSelected ? "#ffffff" : "rgba(255, 255, 255, 0.75)";
        ctx.textAlign = "center";
        ctx.fillText(`${pin.year}`, beaconPt.x, beaconPt.y - 12);
      });

      ctx.restore();
      animFrameId.current = requestAnimationFrame(render);
    };

    animFrameId.current = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animFrameId.current);
      canvas.removeEventListener("wheel", handleNativeWheel);
    };
  }, [isAutoRotate, renderMode, selectedCrisis, gridPoints, shocks, yearIndexMap, years]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsAutoRotate(false);
    setActivePreset(null);
    targetCam.current = null;
    isDragging.current = true;
    setIsDraggingUI(true);
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging.current) return;
    const dx = e.clientX - lastMousePos.current.x;
    const dy = e.clientY - lastMousePos.current.y;
    lastMousePos.current = { x: e.clientX, y: e.clientY };

    yawRef.current += dx * 0.008;
    pitchRef.current = Math.max(0.05, Math.min(1.55, pitchRef.current + dy * 0.008));
  };

  const handleMouseUp = () => {
    isDragging.current = false;
    setIsDraggingUI(false);
  };

  const handleZoomIn = () => {
    setIsAutoRotate(false);
    setActivePreset(null);
    targetCam.current = null;
    const nextZoom = Math.min(2.5, Math.round((zoomRef.current + 0.15) * 100) / 100);
    zoomRef.current = nextZoom;
    setZoomPct(Math.round(nextZoom * 100));
  };

  const handleZoomOut = () => {
    setIsAutoRotate(false);
    setActivePreset(null);
    targetCam.current = null;
    const nextZoom = Math.max(0.6, Math.round((zoomRef.current - 0.15) * 100) / 100);
    zoomRef.current = nextZoom;
    setZoomPct(Math.round(nextZoom * 100));
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1) {
      setIsAutoRotate(false);
      setActivePreset(null);
      targetCam.current = null;
      isDragging.current = true;
      setIsDraggingUI(true);
      lastMousePos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDragging.current || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - lastMousePos.current.x;
    const dy = e.touches[0].clientY - lastMousePos.current.y;
    lastMousePos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };

    yawRef.current += dx * 0.008;
    pitchRef.current = Math.max(0.05, Math.min(1.55, pitchRef.current + dy * 0.008));
  };

  const handleTouchEnd = () => {
    isDragging.current = false;
    setIsDraggingUI(false);
  };

  return (
    <div
      ref={containerRef}
      style={{
        border: "1px solid var(--line)",
        backgroundColor: "#05080e",
        borderRadius: 4,
        overflow: "hidden",
        position: "relative",
        boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "12px 18px",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          backgroundColor: "rgba(10, 15, 25, 0.85)",
          backdropFilter: "blur(12px)",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              display: "inline-block",
              width: 8,
              height: 8,
              backgroundColor: "#00f0ff",
              borderRadius: "50%",
              boxShadow: "0 0 10px #00f0ff",
            }}
          />
          <strong className="mono" style={{ fontSize: 11.5, letterSpacing: "0.08em", color: "#ffffff" }}>
            3D VOLATILITY & CRISIS MANIFOLD (TERRAIN SURFACE)
          </strong>
          <span className="mono" style={{ fontSize: 10, color: "#94a3b8" }}>
            [1987 — 2024 • 9,011 TRADING DAYS]
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            className="mono"
            aria-pressed={activePreset === "isometric"}
            onClick={() => setPreset("isometric")}
            style={{
              padding: "4px 10px",
              fontSize: 10,
              backgroundColor: activePreset === "isometric" ? "rgba(0, 240, 255, 0.15)" : "rgba(255, 255, 255, 0.06)",
              color: activePreset === "isometric" ? "#00f0ff" : "#f1f5f9",
              border: activePreset === "isometric" ? "1px solid #00f0ff" : "1px solid rgba(255, 255, 255, 0.18)",
              borderRadius: 2,
              cursor: "pointer",
            }}
          >
            3D Orbit
          </button>
          <button
            type="button"
            className="mono"
            aria-pressed={activePreset === "topdown"}
            onClick={() => setPreset("topdown")}
            style={{
              padding: "4px 10px",
              fontSize: 10,
              backgroundColor: activePreset === "topdown" ? "rgba(0, 240, 255, 0.15)" : "rgba(255, 255, 255, 0.06)",
              color: activePreset === "topdown" ? "#00f0ff" : "#f1f5f9",
              border: activePreset === "topdown" ? "1px solid #00f0ff" : "1px solid rgba(255, 255, 255, 0.18)",
              borderRadius: 2,
              cursor: "pointer",
            }}
          >
            Top-Down Heatmap
          </button>
          <button
            type="button"
            className="mono"
            aria-pressed={activePreset === "fattail"}
            onClick={() => setPreset("fattail")}
            style={{
              padding: "4px 10px",
              fontSize: 10,
              backgroundColor: activePreset === "fattail" ? "rgba(0, 240, 255, 0.15)" : "rgba(255, 255, 255, 0.06)",
              color: activePreset === "fattail" ? "#00f0ff" : "#f1f5f9",
              border: activePreset === "fattail" ? "1px solid #00f0ff" : "1px solid rgba(255, 255, 255, 0.18)",
              borderRadius: 2,
              cursor: "pointer",
            }}
          >
            Fat-Tail Profile
          </button>
          <button
            type="button"
            className="mono"
            aria-pressed={isAutoRotate}
            onClick={() => setIsAutoRotate((v) => !v)}
            style={{
              padding: "4px 10px",
              fontSize: 10,
              backgroundColor: isAutoRotate ? "rgba(0, 240, 255, 0.15)" : "rgba(255, 255, 255, 0.06)",
              color: isAutoRotate ? "#00f0ff" : "#cbd5e1",
              border: isAutoRotate ? "1px solid #00f0ff" : "1px solid rgba(255, 255, 255, 0.18)",
              borderRadius: 2,
              cursor: "pointer",
            }}
          >
            {isAutoRotate ? "Auto-Spin: ON" : "Auto-Spin: OFF"}
          </button>
          <button
            type="button"
            className="mono"
            onClick={() => setRenderMode((m) => (m === "hybrid" ? "wireframe" : m === "wireframe" ? "shaded" : "hybrid"))}
            style={{
              padding: "4px 10px",
              fontSize: 10,
              backgroundColor: "rgba(255, 255, 255, 0.06)",
              color: "#f1f5f9",
              border: "1px solid rgba(255, 255, 255, 0.18)",
              borderRadius: 2,
              cursor: "pointer",
              textTransform: "uppercase",
            }}
          >
            Mode: {renderMode}
          </button>

          {/* Zoom In / Out Pill with Magnification Percentage */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              backgroundColor: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              borderRadius: 2,
              overflow: "hidden",
            }}
          >
            <button
              type="button"
              className="mono"
              onClick={handleZoomIn}
              title="Zoom In (+)"
              style={{
                padding: "4px 8px",
                fontSize: 10,
                fontWeight: 700,
                backgroundColor: "transparent",
                color: "#00f0ff",
                border: "none",
                borderRight: "1px solid rgba(255, 255, 255, 0.15)",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <span>+</span>
              <span>ZOOM IN</span>
            </button>
            <span
              className="mono"
              style={{
                fontSize: 9.5,
                fontWeight: 700,
                color: "#cbd5e1",
                padding: "0 6px",
                userSelect: "none",
              }}
            >
              {zoomPct}%
            </span>
            <button
              type="button"
              className="mono"
              onClick={handleZoomOut}
              title="Zoom Out (−)"
              style={{
                padding: "4px 8px",
                fontSize: 10,
                fontWeight: 700,
                backgroundColor: "transparent",
                color: "#00f0ff",
                border: "none",
                borderLeft: "1px solid rgba(255, 255, 255, 0.15)",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <span>−</span>
              <span>ZOOM OUT</span>
            </button>
          </div>
        </div>
      </div>

      <div style={{ position: "relative", height: 520, width: "100%", cursor: isDraggingUI ? "grabbing" : "grab" }}>
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{ width: "100%", height: "100%", display: "block" }}
        />

        {/* Floating Vertical Quick Zoom Widget */}
        <div
          style={{
            position: "absolute",
            top: 16,
            right: 18,
            display: "flex",
            flexDirection: "column",
            gap: 4,
            zIndex: 10,
            backgroundColor: "rgba(10, 12, 18, 0.85)",
            backdropFilter: "blur(8px)",
            padding: 4,
            borderRadius: 4,
            border: "1px solid rgba(0, 240, 255, 0.2)",
            boxShadow: "0 4px 14px rgba(0, 0, 0, 0.5)",
          }}
        >
          <button
            type="button"
            onClick={handleZoomIn}
            className="mono"
            title="Zoom In (+)"
            aria-label="Zoom In"
            style={{
              width: 30,
              height: 30,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
              fontWeight: 700,
              color: "#00f0ff",
              backgroundColor: "rgba(0, 240, 255, 0.06)",
              border: "1px solid rgba(0, 240, 255, 0.2)",
              borderRadius: 3,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            +
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="mono"
            title="Zoom Out (−)"
            aria-label="Zoom Out"
            style={{
              width: 30,
              height: 30,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
              fontWeight: 700,
              color: "#00f0ff",
              backgroundColor: "rgba(0, 240, 255, 0.06)",
              border: "1px solid rgba(0, 240, 255, 0.2)",
              borderRadius: 3,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
          >
            −
          </button>
        </div>

        <div
          className="mono"
          style={{
            position: "absolute",
            bottom: 16,
            left: 18,
            pointerEvents: "none",
            fontSize: 10,
            color: "#cbd5e1",
            backgroundColor: "rgba(5, 8, 14, 0.78)",
            backdropFilter: "blur(6px)",
            padding: "8px 10px",
            borderRadius: 4,
            border: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          <span>X: Time (1987 – 2024 Epochs)</span>
          <span>Y: Daily Return Shock (-14% to +14%)</span>
          <span>Z: Empirical Kurtosis Elevation (45.43)</span>
          <span style={{ marginTop: 4, color: "#00f0ff" }}>Tip: Drag mouse/touch to orbit 360° • Scroll to zoom</span>
        </div>

        <div
          className="mono"
          style={{
            position: "absolute",
            bottom: 16,
            right: 18,
            pointerEvents: "none",
            backgroundColor: "rgba(5, 8, 14, 0.78)",
            backdropFilter: "blur(6px)",
            padding: "8px 10px",
            borderRadius: 4,
            border: "1px solid rgba(255, 255, 255, 0.08)",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            gap: 5,
            fontSize: 9.5,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ color: "#f43f5e", fontWeight: 700 }}>CRISIS PEAK (&gt;8% SHOCK)</span>
            <span style={{ width: 12, height: 12, backgroundColor: "#f43f5e", borderRadius: 2 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ color: "#f59e0b" }}>ELEVATED VOLATILITY (3-7%)</span>
            <span style={{ width: 12, height: 12, backgroundColor: "#f59e0b", borderRadius: 2 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ color: "#00f0ff" }}>CALM EQUILIBRIUM (0-2%)</span>
            <span style={{ width: 12, height: 12, backgroundColor: "#00f0ff", borderRadius: 2 }} />
          </div>
        </div>
      </div>

      <div
        style={{
          padding: "12px 18px",
          borderTop: "1px solid rgba(255, 255, 255, 0.08)",
          backgroundColor: "rgba(10, 15, 25, 0.95)",
          display: "flex",
          alignItems: "center",
          gap: 8,
          overflowX: "auto",
          whiteSpace: "nowrap",
          scrollbarWidth: "none",
        }}
      >
        <span className="mono" style={{ fontSize: 10, color: "#94a3b8", marginRight: 6 }}>
          SELECT CRISIS PIN:
        </span>
        {HISTORICAL_CRISIS_PINS.map((pin) => {
          const isSelected = selectedCrisis?.id === pin.id;
          return (
            <button
              type="button"
              key={pin.id}
              onClick={() => selectCrisis(pin)}
              className="mono"
              style={{
                padding: "6px 12px",
                fontSize: 10,
                backgroundColor: isSelected ? "rgba(244, 63, 94, 0.18)" : "rgba(255, 255, 255, 0.04)",
                color: isSelected ? "#f43f5e" : "#f1f5f9",
                border: isSelected ? "1px solid #f43f5e" : "1px solid rgba(255, 255, 255, 0.15)",
                borderRadius: 2,
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              <strong>{pin.year}</strong> — {pin.name.split(" (")[0]}
            </button>
          );
        })}
      </div>

      {selectedCrisis && (
        <div
          style={{
            padding: "18px 24px",
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            backgroundColor: "rgba(15, 22, 36, 0.98)",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 20,
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <span
                className="mono"
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  backgroundColor: "#f43f5e",
                  color: "#ffffff",
                  padding: "2px 6px",
                  borderRadius: 2,
                }}
              >
                {selectedCrisis.tag}
              </span>
              <span className="mono" style={{ fontSize: 11, color: "#94a3b8" }}>
                {selectedCrisis.date}
              </span>
            </div>
            <h3 style={{ margin: "4px 0 6px", fontSize: 18, color: "#ffffff", letterSpacing: "-0.03em" }}>
              {selectedCrisis.name}
            </h3>
            <p style={{ margin: 0, fontSize: 13, color: "#cbd5e1", lineHeight: 1.6 }}>
              {selectedCrisis.description}
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))",
              gap: 12,
              backgroundColor: "rgba(0, 0, 0, 0.35)",
              padding: "14px 18px",
              borderRadius: 4,
              border: "1px solid rgba(255, 255, 255, 0.06)",
            }}
          >
            <div>
              <span className="mono" style={{ fontSize: 9.5, color: "#94a3b8", display: "block" }}>
                SPOT PRICE
              </span>
              <strong className="mono" style={{ fontSize: 18, color: "#ffffff" }}>
                ${selectedCrisis.price.toFixed(2)}
              </strong>
            </div>
            <div>
              <span className="mono" style={{ fontSize: 9.5, color: "#94a3b8", display: "block" }}>
                30D SHOCK %
              </span>
              <strong
                className="mono"
                style={{
                  fontSize: 18,
                  color: selectedCrisis.pctImpact >= 0 ? "#10b981" : "#f43f5e",
                }}
              >
                {selectedCrisis.pctImpact >= 0 ? "+" : ""}
                {selectedCrisis.pctImpact.toFixed(1)}%
              </strong>
            </div>
            <div>
              <span className="mono" style={{ fontSize: 9.5, color: "#94a3b8", display: "block" }}>
                FAT-TAIL SPIKE
              </span>
              <strong className="mono" style={{ fontSize: 18, color: "#f59e0b" }}>
                {selectedCrisis.volatilitySpike.toFixed(1)}x Vol
              </strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
