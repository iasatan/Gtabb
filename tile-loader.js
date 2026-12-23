/**
 * Tile Loader System - 1x1km-es csempékre felosztott térkép
 * Ez a rendszer optimalizálja a nagy térképek betöltését
 */

class TileLoader {
  constructor() {
    this.tileSize = 1000; // 1km = 1000m
    this.loadedTiles = new Map(); // key: "x,y", value: tile data
    this.loadDistance = 100; // 100m
    this.isLoading = false;
  }

  /**
   * Térképkoordináták alapján a tile-koordinátákat adja meg
   */
  getTileCoords(x, z) {
    const tx = Math.floor(x / this.tileSize);
    const tz = Math.floor(z / this.tileSize);
    return { tx, tz };
  }

  /**
   * Az aktuális és közelítő csempéket adja meg
   */
  getNearbyTiles(x, z) {
    const { tx, tz } = this.getTileCoords(x, z);
    const range = Math.ceil(this.loadDistance / this.tileSize) + 1;
    const nearby = [];
    
    for (let dx = -range; dx <= range; dx++) {
      for (let dz = -range; dz <= range; dz++) {
        nearby.push({ tx: tx + dx, tz: tz + dz });
      }
    }
    
    return nearby;
  }

  /**
   * Ellenőrzi, betöltött-e egy csempe
   */
  isTileLoaded(tx, tz) {
    return this.loadedTiles.has(`${tx},${tz}`);
  }

  /**
   * Betölt egy csempét az összes szükséges adattal
   * (épületek, utcák, stb. - ezeket az eredeti DATA-ból kell szűrni)
   */
  async loadTile(tx, tz) {
    const key = `${tx},${tz}`;
    if (this.loadedTiles.has(key)) {
      return this.loadedTiles.get(key);
    }

    // Az eredeti DATA-ból szűr szomszédosságon alapuló adatokat
    const minX = tx * this.tileSize;
    const maxX = (tx + 1) * this.tileSize;
    const minZ = tz * this.tileSize;
    const maxZ = (tz + 1) * this.tileSize;

    const tileData = {
      junctions: [], // J - csomópontok
      edges: [],     // E - utak
      buildings: [], // épületek
      timestamp: Date.now()
    };

    // Az adatokat az eredeti DATA-ból szűri
    // Ez akkor fog működni, ha az index.html hozzáférést ad DATA-hoz
    if (typeof DATA !== 'undefined') {
      if (DATA.J) {
        tileData.junctions = DATA.J.filter(j => 
          j.x >= minX && j.x < maxX && j.z >= minZ && j.z < maxZ
        );
      }
      if (DATA.E) {
        tileData.edges = DATA.E.filter(e => {
          // Az él valamelyik pontja a csempén belül van
          return e.p && e.p.some(p => 
            p[0] >= minX && p[0] < maxX && p[1] >= minZ && p[1] < maxZ
          );
        });
      }
      // Később hozzáadható az épületek szűrése, ha az adatmodell támogatja
    }

    this.loadedTiles.set(key, tileData);
    return tileData;
  }

  /**
   * Kitölt egy csempét a memóriából, ha túl messze van
   */
  unloadTile(tx, tz) {
    const key = `${tx},${tz}`;
    if (this.loadedTiles.has(key)) {
      this.loadedTiles.delete(key);
      return true;
    }
    return false;
  }

  /**
   * Frissít: betölt új csempéket és kitölt távolabbakat
   */
  update(playerX, playerZ) {
    const nearby = this.getNearbyTiles(playerX, playerZ);
    const toLoad = [];

    // Betöltendő csempék gyűjtése
    for (const tile of nearby) {
      if (!this.isTileLoaded(tile.tx, tile.tz)) {
        toLoad.push(tile);
      }
    }

    // Kitöltendő csempék gyűjtése
    const toUnload = [];
    for (const [key] of this.loadedTiles) {
      const [tx, tz] = key.split(',').map(Number);
      if (!nearby.some(t => t.tx === tx && t.tz === tz)) {
        toUnload.push({ tx, tz });
      }
    }

    // Betöltés és kitöltés
    if (toLoad.length > 0) {
      this.loadBatch(toLoad);
    }
    for (const tile of toUnload) {
      this.unloadTile(tile.tx, tile.tz);
    }
  }

  /**
   * Kötegelt betöltés
   */
  async loadBatch(tiles) {
    if (this.isLoading) return;
    this.isLoading = true;

    for (const tile of tiles) {
      try {
        await this.loadTile(tile.tx, tile.tz);
      } catch (error) {
        console.error(`Nem sikerült betölteni a csempét (${tile.tx}, ${tile.tz}):`, error);
      }
    }

    this.isLoading = false;
  }

  /**
   * Statisztika a betöltött csempékről
   */
  getStats() {
    let totalJunctions = 0;
    let totalEdges = 0;

    for (const tileData of this.loadedTiles.values()) {
      totalJunctions += tileData.junctions.length;
      totalEdges += tileData.edges.length;
    }

    return {
      loadedTiles: this.loadedTiles.size,
      totalJunctions,
      totalEdges,
      memoryUsage: `${Math.round(this.loadedTiles.size * 50 / 1024)}KB` // Hozzávetőleges
    };
  }
}

// Globális instance
const tileLoader = new TileLoader();
