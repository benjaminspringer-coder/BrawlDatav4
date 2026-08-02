import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ShieldAlert, Flame, Search, Filter, Layers, Zap, Trophy, SlidersHorizontal
} from "lucide-react";
import { getBrawlerImg, MODE_LABELS, MODE_COLOR, MODE_EMOJI } from "@/lib/brawl-utils";
import { useLanguage } from "@/lib/i18n";

type BanBrawlerStat = {
  name: string;
  totalBans: number;
  banRate: number;
  byMode: Record<string, number>;
  byMap: Record<string, number>;
};

type BanDuoStat = {
  pair: string;
  count: number;
};

type BanStatsResponse = {
  totalDraftsScanned: number;
  brawlers: BanBrawlerStat[];
  topDuos: BanDuoStat[];
};

export default function BansPage() {
  const { lang } = useLanguage();
  const [search, setSearch] = useState("");
  const [selectedMode, setSelectedMode] = useState<string>("all");

  const { data, isLoading, error } = useQuery<BanStatsResponse>({
    queryKey: ["/api/bans/stats", selectedMode],
    queryFn: async () => {
      const url = selectedMode !== "all" 
        ? `/api/bans/stats?mode=${encodeURIComponent(selectedMode)}` 
        : "/api/bans/stats";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch ban stats");
      return res.json();
    },
    refetchInterval: 15000,
  });

  const brawlers = data?.brawlers || [];
  const filteredBrawlers = brawlers.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase().trim())
  );

  const topBanned = brawlers[0];

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* ── Header Banner ──────────────────────────────────────────────── */}
      <div className="relative border-b border-border/30 bg-card/20 backdrop-blur-md overflow-hidden">
        <div className="absolute top-0 right-1/4 w-[500px] h-[250px] bg-red-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono font-bold tracking-wider uppercase mb-3">
                <ShieldAlert className="w-3.5 h-3.5" />
                {lang === "de" ? "Matcherino & Scrim Ban Intel" : "Matcherino & Scrim Ban Intel"}
              </div>
              <h1 className="text-3xl sm:text-4xl font-black font-mono tracking-tight flex items-center gap-3">
                {lang === "de" ? "Brawler Ban-Statistiken" : "Brawler Ban Intelligence"}
              </h1>
              <p className="text-sm font-mono text-muted-foreground mt-1 max-w-xl">
                {lang === "de"
                  ? "Echtzeit-Analyse aller Brawler-Bans aus offiziellen Matcherino-Turnieren und Pro-Scrims."
                  : "Real-time ban rates, draft priority, and ban combos from Matcherino tournaments and pro scrims."}
              </p>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="bg-card/40 border border-border/30 p-3.5 rounded-xl flex flex-col justify-center">
                <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                  {lang === "de" ? "Analysierte Drafts" : "Drafts Scanned"}
                </span>
                <span className="text-2xl font-black font-mono text-primary mt-0.5">
                  {data?.totalDraftsScanned ?? 0}
                </span>
              </div>
              <div className="bg-card/40 border border-border/30 p-3.5 rounded-xl flex flex-col justify-center">
                <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                  {lang === "de" ? "Meistgebannter Brawler" : "Most Banned"}
                </span>
                <span className="text-lg font-black font-mono text-red-400 mt-0.5 truncate flex items-center gap-1.5">
                  {topBanned ? (
                    <>
                      <img
                        src={getBrawlerImg(topBanned.name)}
                        alt={topBanned.name}
                        className="w-5 h-5 rounded-full object-cover shrink-0"
                        onError={(e) => { (e.target as HTMLElement).style.display = "none"; }}
                      />
                      {topBanned.name}
                    </>
                  ) : "-"}
                </span>
              </div>
              <div className="bg-card/40 border border-border/30 p-3.5 rounded-xl flex flex-col justify-center col-span-2 sm:col-span-1">
                <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                  {lang === "de" ? "Höchste Banrate" : "Peak Ban Rate"}
                </span>
                <span className="text-2xl font-black font-mono text-orange-400 mt-0.5">
                  {topBanned ? `${topBanned.banRate}%` : "0%"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 space-y-8">
        {/* ── Filters Bar ──────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-card/30 p-4 rounded-xl border border-border/30">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={lang === "de" ? "Brawler suchen…" : "Search brawler…"}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-background/60 border border-border/40 text-sm font-mono focus:outline-none focus:border-red-500/50"
            />
          </div>

          {/* Mode Selector */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 custom-scrollbar">
            <button
              onClick={() => setSelectedMode("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                selectedMode === "all"
                  ? "bg-red-500/20 text-red-400 border border-red-500/30"
                  : "bg-background/40 text-muted-foreground hover:text-foreground hover:bg-white/5"
              }`}
            >
              {lang === "de" ? "Alle Modi" : "All Modes"}
            </button>
            {Object.entries(MODE_LABELS).map(([mKey, label]) => (
              <button
                key={mKey}
                onClick={() => setSelectedMode(mKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
                  selectedMode === mKey
                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                    : "bg-background/40 text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}
              >
                <span>{MODE_EMOJI[mKey]}</span>
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Main Layout: Ban Rankings & Ban Duos ─────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols: Ban Rankings List */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-mono font-bold flex items-center gap-2">
                <Flame className="w-4 h-4 text-red-400" />
                {lang === "de" ? "Ban Ranking" : "Ban Priority Ranking"}
                <span className="text-xs text-muted-foreground font-normal">
                  ({filteredBrawlers.length} Brawlers)
                </span>
              </h2>
            </div>

            {isLoading ? (
              <div className="p-12 text-center text-muted-foreground font-mono">
                {lang === "de" ? "Lade Ban-Daten…" : "Loading ban intelligence…"}
              </div>
            ) : filteredBrawlers.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground font-mono bg-card/10 rounded-xl border border-border/20">
                {lang === "de" ? "Keine Brawler gefunden." : "No brawlers found matching filter."}
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredBrawlers.map((b, i) => {
                  const maxBans = brawlers[0]?.totalBans || 1;
                  const relativePct = Math.min(100, (b.totalBans / maxBans) * 100);

                  // Find top mode for this brawler
                  const topMode = Object.entries(b.byMode || {}).sort((a, b) => b[1] - a[1])[0];

                  return (
                    <motion.div
                      key={b.name}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: Math.min(i * 0.02, 0.4) }}
                      className="group relative bg-card/20 hover:bg-card/40 border border-border/30 hover:border-red-500/30 rounded-xl p-3.5 transition-all overflow-hidden"
                    >
                      {/* Background fill bar */}
                      <div
                        className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-red-500/10 to-transparent pointer-events-none transition-all group-hover:from-red-500/15"
                        style={{ width: `${relativePct}%` }}
                      />

                      <div className="relative z-10 flex items-center justify-between gap-4">
                        {/* Rank + Icon + Name */}
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className={`font-mono text-sm font-black w-6 text-center ${
                            i === 0 ? "text-amber-400" : i === 1 ? "text-slate-300" : i === 2 ? "text-amber-600" : "text-muted-foreground/50"
                          }`}>
                            #{i + 1}
                          </span>

                          <div className="relative w-11 h-11 rounded-lg bg-black/40 border border-border/40 overflow-hidden shrink-0 flex items-center justify-center">
                            <img
                              src={getBrawlerImg(b.name)}
                              alt={b.name}
                              className="w-full h-full object-cover transform group-hover:scale-110 transition-transform"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = "none";
                              }}
                            />
                          </div>

                          <div className="min-w-0">
                            <h3 className="font-mono font-bold text-sm text-foreground truncate group-hover:text-red-400 transition-colors">
                              {b.name}
                            </h3>
                            {topMode && (
                              <span className="text-[10px] font-mono text-muted-foreground/70 flex items-center gap-1 mt-0.5">
                                <span>{MODE_EMOJI[topMode[0]] || "🎮"}</span>
                                {MODE_LABELS[topMode[0]] || topMode[0]}: {topMode[1]} Bans
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Ban Count & Ban Rate */}
                        <div className="flex items-center gap-6 text-right shrink-0">
                          <div>
                            <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                              {lang === "de" ? "Total Bans" : "Total Bans"}
                            </div>
                            <div className="text-base font-black font-mono text-foreground">
                              {b.totalBans}
                            </div>
                          </div>
                          <div className="min-w-[70px]">
                            <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                              {lang === "de" ? "Ban Rate" : "Ban Rate"}
                            </div>
                            <div className="text-base font-black font-mono text-red-400">
                              {b.banRate}%
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Col: Top Ban Duos */}
          <div className="space-y-4">
            <h2 className="text-lg font-mono font-bold flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              {lang === "de" ? "Häufigste Ban-Kombos" : "Top Ban Duos"}
            </h2>
            <div className="bg-card/20 border border-border/30 rounded-xl p-4 space-y-3">
              <p className="text-xs font-mono text-muted-foreground/70">
                {lang === "de"
                  ? "Brawler-Paare, die im selben Draft am häufigsten zusammen gebannt wurden."
                  : "Brawler pairs most frequently banned together in the same draft."}
              </p>

              {(!data?.topDuos || data.topDuos.length === 0) ? (
                <div className="py-6 text-center text-xs font-mono text-muted-foreground">
                  {lang === "de" ? "Keine Ban-Kombos erfasst." : "No ban combos recorded yet."}
                </div>
              ) : (
                <div className="space-y-2">
                  {data.topDuos.map((duo, idx) => {
                    const [b1, b2] = duo.pair.split(" + ");
                    return (
                      <div
                        key={duo.pair}
                        className="flex items-center justify-between bg-black/30 border border-border/20 p-2.5 rounded-lg text-xs font-mono"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-[10px] text-muted-foreground/40 w-4">{idx + 1}.</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <img
                              src={getBrawlerImg(b1)}
                              alt={b1}
                              className="w-5 h-5 rounded object-cover"
                              onError={(e) => { (e.target as HTMLElement).style.display = "none"; }}
                            />
                            <span className="font-bold text-foreground truncate max-w-[80px]">{b1}</span>
                          </div>
                          <span className="text-red-400/50">+</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <img
                              src={getBrawlerImg(b2)}
                              alt={b2}
                              className="w-5 h-5 rounded object-cover"
                              onError={(e) => { (e.target as HTMLElement).style.display = "none"; }}
                            />
                            <span className="font-bold text-foreground truncate max-w-[80px]">{b2}</span>
                          </div>
                        </div>

                        <span className="font-mono font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20 shrink-0">
                          {duo.count}x
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
