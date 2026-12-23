/**
 * Tile Loader integrációs modul az index.html-hez
 * Ez a kód bekerül az index.html <script> tag-jébe
 */

// Globális tile loader inicializálása
let tileLoader = null;

// Az original step() függvény kiterjesztése
const originalStep = typeof step === 'function' ? step : null;

function initTileLoader() {
  if (!tileLoader) {
    tileLoader = new TileLoader();
    console.log('TileLoader inicializálva');
  }
}

function stepWithTiles(dt) {
  // Eredeti step() hívása
  if (originalStep) {
    originalStep(dt);
  }

  // Tile loader frissítése
  if (tileLoader && curV && P) {
    // Játékos pozíciója alapján dinamikus betöltés
    tileLoader.update(P.x, P.z);
    
    // Opciónal: debug info megjelenítése
    if (window.__DEBUG_TILES) {
      const stats = tileLoader.getStats();
      console.log(`Tiles: ${stats.loadedTiles}, Junctions: ${stats.totalJunctions}, Edges: ${stats.totalEdges}`);
    }
  }
}

// Az integrációs pont az index.html loop() függvénybe:
// Az originalStep helyett stepWithTiles() hívása
// (ezt az index.html szerkesztéskor kell végezni)
