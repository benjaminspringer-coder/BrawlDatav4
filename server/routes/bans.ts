import { Router } from "express";
import { db, matchesTable, scrimsTable } from "@workspace/db";

const router = Router();

type DraftEntry = { team?: string; value: string; imageUrl?: string | null; type?: string; playerName?: string | null };

router.get("/bans/stats", async (req, res) => {
  try {
    const { mode: modeFilter, map: mapFilter, source = "all" } = req.query as Record<string, string>;

    const brawlerBanMap = new Map<string, {
      name: string;
      totalBans: number;
      byMode: Record<string, number>;
      byMap: Record<string, number>;
    }>();

    const duoBanMap = new Map<string, number>();
    let totalDraftsScanned = 0;

    // Scan Matcherino matches
    if (source === "all" || source === "matcherino") {
      const allMatches = await db.select().from(matchesTable);
      for (const m of allMatches) {
        if (!Array.isArray(m.maps)) continue;
        for (const mapObj of m.maps as any[]) {
          const gameMode = mapObj.gameMode || "";
          const mapName = mapObj.mapName || "";

          if (modeFilter && gameMode.toLowerCase() !== modeFilter.toLowerCase()) continue;
          if (mapFilter && mapName.toLowerCase() !== mapFilter.toLowerCase()) continue;

          totalDraftsScanned++;
          const bansInMap: string[] = [];

          if (Array.isArray(mapObj.bans)) {
            for (const ban of mapObj.bans as DraftEntry[]) {
              if (!ban || !ban.value) continue;
              const name = ban.value.trim();
              if (!name) continue;

              const key = name.toUpperCase();
              if (!brawlerBanMap.has(key)) {
                brawlerBanMap.set(key, { name, totalBans: 0, byMode: {}, byMap: {} });
              }

              const item = brawlerBanMap.get(key)!;
              item.totalBans++;

              if (gameMode) {
                item.byMode[gameMode] = (item.byMode[gameMode] || 0) + 1;
              }
              if (mapName) {
                item.byMap[mapName] = (item.byMap[mapName] || 0) + 1;
              }

              if (!bansInMap.includes(name)) {
                bansInMap.push(name);
              }
            }
          }

          // Count duo bans
          for (let i = 0; i < bansInMap.length; i++) {
            for (let j = i + 1; j < bansInMap.length; j++) {
              const pair = [bansInMap[i], bansInMap[j]].sort().join(" + ");
              duoBanMap.set(pair, (duoBanMap.get(pair) || 0) + 1);
            }
          }
        }
      }
    }

    // Convert map to array and compute percentages
    const brawlers = Array.from(brawlerBanMap.values())
      .map((b) => ({
        ...b,
        banRate: totalDraftsScanned > 0 ? Number(((b.totalBans / totalDraftsScanned) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.totalBans - a.totalBans);

    const topDuos = Array.from(duoBanMap.entries())
      .map(([pair, count]) => ({ pair, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);

    res.json({
      totalDraftsScanned,
      brawlers,
      topDuos,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to fetch ban stats");
    res.status(500).json({ error: "Failed to fetch ban stats" });
  }
});

export default router;
