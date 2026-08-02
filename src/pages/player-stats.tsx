import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  UserCheck, Search, Trophy, TrendingUp, Swords, Shield, Target, Award,
  ChevronRight, Users, Sparkles, X, Activity, BarChart2
} from "lucide-react";
import { getBrawlerImg, MODE_LABELS, MODE_EMOJI } from "@/lib/brawl-utils";
import { useLanguage } from "@/lib/i18n";

type PlayerStat = {
  name: string;
  tag?: string;
  teamCode?: string;
  teamName?: string;
  region?: string;
  totalGames: number;
  wins: number;
  losses: number;
  winRate: number;
  mvpCount: number;
  estimatedKd: number;
  brawlers: { name: string; games: number; wins: number; winRate: number }[];
  modes: Record<string, { games: number; wins: number; winRate: number }>;
  recentMatches: {
    scrimId?: string;
    time: string;
    mode: string;
    map: string;
    myTeam: string;
    opponentTeam: string;
    won: boolean;
    brawler: string;
  }[];
};

export default function PlayerStatsPage() {
  const { lang } = useLanguage();
  const [search, setSearch] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState<PlayerStat | null>(null);
  const [comparePlayer, setComparePlayer] = useState<PlayerStat | null>(null);
  const [isComparing, setIsComparing] = useState(false);

  const { data: players = [], isLoading } = useQuery<PlayerStat[]>({
    queryKey: ["/api/players/leaderboard", search],
    queryFn: async () => {
      const url = search 
        ? `/api/players/leaderboard?search=${encodeURIComponent(search)}`
        : "/api/players/leaderboard";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch player stats");
      return res.json();
    },
    refetchInterval: 15000,
  });

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      {/* ── Header Banner ──────────────────────────────────────────────── */}
      <div className="relative border-b border-border/30 bg-card/20 backdrop-blur-md overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[500px] h-[250px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 relative z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono font-bold tracking-wider uppercase mb-3">
                <UserCheck className="w-3.5 h-3.5" />
                {lang === "de" ? "Player Intelligence & Performance" : "Player Intelligence & Performance"}
              </div>
              <h1 className="text-3xl sm:text-4xl font-black font-mono tracking-tight flex items-center gap-3">
                {lang === "de" ? "Spieler-Statistiken & Tracking" : "Player Statistics Tracking"}
              </h1>
              <p className="text-sm font-mono text-muted-foreground mt-1 max-w-xl">
                {lang === "de"
                  ? "Tracke Win-Rates, K/D-Ratios, Lieblings-Brawler & Performance aller Profi-Spieler im BSC EMEA Bereich."
                  : "Track win rates, K/D ratios, favorite brawlers & personalized performance insights for pro players."}
              </p>
            </div>

            {/* Header Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-card/40 border border-border/30 p-3.5 rounded-xl flex flex-col justify-center">
                <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                  {lang === "de" ? "Getrackte Spieler" : "Tracked Players"}
                </span>
                <span className="text-2xl font-black font-mono text-cyan-400 mt-0.5">
                  {players.length}
                </span>
              </div>
              <div className="bg-card/40 border border-border/30 p-3.5 rounded-xl flex flex-col justify-center">
                <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                  {lang === "de" ? "Top Winrate" : "Top Win Rate"}
                </span>
                <span className="text-2xl font-black font-mono text-emerald-400 mt-0.5">
                  {players[0] ? `${players[0].winRate}%` : "0%"}
                </span>
              </div>
              <div className="bg-card/40 border border-border/30 p-3.5 rounded-xl flex flex-col justify-center">
                <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                  {lang === "de" ? "Beste K/D" : "Peak K/D"}
                </span>
                <span className="text-2xl font-black font-mono text-amber-400 mt-0.5">
                  {players[0] ? `${players[0].estimatedKd}` : "1.0"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 space-y-8">
        {/* ── Search & Controls Bar ──────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-card/30 p-4 rounded-xl border border-border/30">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder={lang === "de" ? "Spieler oder Team suchen…" : "Search player or team…"}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-background/60 border border-border/40 text-sm font-mono focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          <div className="flex items-center gap-3">
            {isComparing && comparePlayer && (
              <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-3 py-1.5 rounded-lg border border-cyan-500/30 flex items-center gap-2">
                Vergleiche: {comparePlayer.name}
                <button onClick={() => { setComparePlayer(null); setIsComparing(false); }} className="hover:text-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            )}
            <button
              onClick={() => setIsComparing(!isComparing)}
              className={`px-3.5 py-2 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 border ${
                isComparing
                  ? "bg-cyan-500/20 text-cyan-400 border-cyan-500/40"
                  : "bg-background/40 border-border/40 text-muted-foreground hover:text-foreground"
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              {lang === "de" ? "Spieler-Vergleich" : "Compare Players"}
            </button>
          </div>
        </div>

        {/* ── Players Leaderboard Table ────────────────────────────────────── */}
        <div className="bg-card/20 border border-border/30 rounded-xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-border/30 flex items-center justify-between bg-card/30">
            <h2 className="text-base font-mono font-bold flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              {lang === "de" ? "Profi-Spieler Leaderboard" : "Pro Player Leaderboard"}
            </h2>
            <span className="text-xs font-mono text-muted-foreground">
              {players.length} {lang === "de" ? "Spieler erfasst" : "players tracked"}
            </span>
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground font-mono">
              {lang === "de" ? "Lade Spieler-Daten…" : "Loading player statistics…"}
            </div>
          ) : players.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground font-mono">
              {lang === "de" ? "Keine Spieler gefunden." : "No players found."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/20 bg-card/40 text-[10px] font-mono uppercase text-muted-foreground tracking-widest">
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">{lang === "de" ? "Spieler" : "Player"}</th>
                    <th className="py-3 px-4">{lang === "de" ? "Team" : "Team"}</th>
                    <th className="py-3 px-4 text-center">{lang === "de" ? "Spiele" : "Games"}</th>
                    <th className="py-3 px-4 text-center">Win Rate</th>
                    <th className="py-3 px-4 text-center">Est. K/D</th>
                    <th className="py-3 px-4 text-center">MVPs</th>
                    <th className="py-3 px-4">{lang === "de" ? "Lieblings-Brawler" : "Fav Brawlers"}</th>
                    <th className="py-3 px-4 text-right">Aktion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/10 text-xs font-mono">
                  {players.map((p, idx) => {
                    const topBrawler = p.brawlers[0];
                    const isSelected = selectedPlayer?.name === p.name;
                    const isComparingTarget = comparePlayer?.name === p.name;

                    return (
                      <tr
                        key={p.name}
                        onClick={() => {
                          if (isComparing && !comparePlayer) {
                            setComparePlayer(p);
                          } else {
                            setSelectedPlayer(p);
                          }
                        }}
                        className={`hover:bg-cyan-500/5 transition-colors cursor-pointer ${
                          isSelected || isComparingTarget ? "bg-cyan-500/10" : ""
                        }`}
                      >
                        <td className={`py-3.5 px-4 font-black ${
                          idx === 0 ? "text-amber-400" : idx === 1 ? "text-slate-300" : idx === 2 ? "text-amber-600" : "text-muted-foreground/60"
                        }`}>
                          #{idx + 1}
                        </td>

                        <td className="py-3.5 px-4 font-bold text-foreground">
                          <div className="flex items-center gap-2">
                            <span className="text-sm">{p.name}</span>
                            {p.tag && (
                              <span className="text-[10px] font-normal text-muted-foreground/50">
                                #{p.tag.replace(/^#/, "")}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3.5 px-4">
                          {p.teamCode ? (
                            <span className="inline-block bg-primary/10 border border-primary/20 text-primary px-2 py-0.5 rounded text-[10px] font-bold">
                              {p.teamCode}
                            </span>
                          ) : (
                            <span className="text-muted-foreground/40">-</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-center font-bold text-foreground">
                          {p.totalGames}
                        </td>

                        <td className="py-3.5 px-4 text-center font-bold text-emerald-400">
                          {p.winRate}%
                        </td>

                        <td className="py-3.5 px-4 text-center font-bold text-amber-400">
                          {p.estimatedKd}
                        </td>

                        <td className="py-3.5 px-4 text-center font-bold text-cyan-400">
                          {p.mvpCount > 0 ? (
                            <span className="inline-flex items-center gap-1 bg-cyan-500/10 px-2 py-0.5 rounded text-cyan-400 border border-cyan-500/20">
                              <Award className="w-3 h-3 text-cyan-400" />
                              {p.mvpCount}
                            </span>
                          ) : (
                            <span className="text-muted-foreground/40">0</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            {p.brawlers.slice(0, 3).map((b) => (
                              <div
                                key={b.name}
                                className="flex items-center gap-1 bg-black/40 border border-border/30 px-1.5 py-0.5 rounded text-[10px]"
                                title={`${b.name}: ${b.games}G, ${b.winRate}% WR`}
                              >
                                <img
                                  src={getBrawlerImg(b.name)}
                                  alt={b.name}
                                  className="w-4 h-4 rounded-full object-cover"
                                  onError={(e) => { (e.target as HTMLElement).style.display = "none"; }}
                                />
                                <span className="truncate max-w-[60px] text-muted-foreground">{b.name}</span>
                              </div>
                            ))}
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <button className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 ml-auto text-xs">
                            {lang === "de" ? "Details" : "Details"}
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── Player Detail Modal / Card ──────────────────────────────────── */}
        <AnimatePresence>
          {selectedPlayer && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setSelectedPlayer(null)}
            >
              <motion.div
                initial={{ scale: 0.95, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 10 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-card/95 border border-border/50 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl relative"
              >
                {/* Close Button */}
                <button
                  onClick={() => setSelectedPlayer(null)}
                  className="absolute top-4 right-4 text-muted-foreground hover:text-foreground p-1"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Header */}
                <div className="flex items-center gap-4 border-b border-border/30 pb-4">
                  <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 font-black font-mono text-xl">
                    {selectedPlayer.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-2xl font-black font-mono text-foreground flex items-center gap-2">
                      {selectedPlayer.name}
                      {selectedPlayer.teamCode && (
                        <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded border border-primary/30">
                          {selectedPlayer.teamCode}
                        </span>
                      )}
                    </h2>
                    <p className="text-xs font-mono text-muted-foreground">
                      {selectedPlayer.teamName || "Pro Player"} · Region: {selectedPlayer.region || "EMEA"}
                    </p>
                  </div>
                </div>

                {/* Key Metrics Grid */}
                <div className="grid grid-cols-4 gap-3">
                  <div className="bg-black/30 p-3 rounded-xl border border-border/20 text-center">
                    <div className="text-[10px] font-mono text-muted-foreground uppercase">{lang === "de" ? "Spiele" : "Games"}</div>
                    <div className="text-xl font-black font-mono text-foreground mt-0.5">{selectedPlayer.totalGames}</div>
                  </div>
                  <div className="bg-black/30 p-3 rounded-xl border border-border/20 text-center">
                    <div className="text-[10px] font-mono text-muted-foreground uppercase">Win Rate</div>
                    <div className="text-xl font-black font-mono text-emerald-400 mt-0.5">{selectedPlayer.winRate}%</div>
                  </div>
                  <div className="bg-black/30 p-3 rounded-xl border border-border/20 text-center">
                    <div className="text-[10px] font-mono text-muted-foreground uppercase">Est. K/D</div>
                    <div className="text-xl font-black font-mono text-amber-400 mt-0.5">{selectedPlayer.estimatedKd}</div>
                  </div>
                  <div className="bg-black/30 p-3 rounded-xl border border-border/20 text-center">
                    <div className="text-[10px] font-mono text-muted-foreground uppercase">MVPs</div>
                    <div className="text-xl font-black font-mono text-cyan-400 mt-0.5">{selectedPlayer.mvpCount}</div>
                  </div>
                </div>

                {/* Top Brawlers section */}
                <div className="space-y-3">
                  <h3 className="text-sm font-mono font-bold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    {lang === "de" ? "Meistgespielte Brawler" : "Most Played Brawlers"}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedPlayer.brawlers.map((b) => (
                      <div key={b.name} className="flex items-center justify-between bg-black/40 border border-border/25 p-2.5 rounded-xl">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <img
                            src={getBrawlerImg(b.name)}
                            alt={b.name}
                            className="w-8 h-8 rounded-lg object-cover border border-border/30"
                            onError={(e) => { (e.target as HTMLElement).style.display = "none"; }}
                          />
                          <div className="min-w-0">
                            <div className="font-mono font-bold text-xs truncate">{b.name}</div>
                            <div className="text-[10px] font-mono text-muted-foreground">{b.games} Spiele</div>
                          </div>
                        </div>
                        <span className="font-mono font-bold text-xs text-emerald-400">{b.winRate}% WR</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Matches */}
                {selectedPlayer.recentMatches.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-sm font-mono font-bold flex items-center gap-2">
                      <Swords className="w-4 h-4 text-orange-400" />
                      {lang === "de" ? "Letzte Scrim-Spiele" : "Recent Scrim Matches"}
                    </h3>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {selectedPlayer.recentMatches.map((m, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between bg-black/30 border border-border/20 p-2 rounded-lg text-xs font-mono"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${m.won ? "bg-emerald-400" : "bg-red-400"}`} />
                            <span className="font-bold text-foreground truncate max-w-[120px]">{m.mode}</span>
                            <span className="text-[10px] text-muted-foreground truncate max-w-[100px]">{m.map}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[10px] text-muted-foreground">{m.brawler}</span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              m.won ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                            }`}>
                              {m.won ? "SIEG" : "NIEDERLAGE"}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
