# Gtabb Fejlesztési Terv

Ez a dokumentum nyilvántartja az összes tervezett fejlesztést.

## 1. Autó Sebessége (MEGVALÓSÍTÁS ALATT)
- ✅ **Különböző autótípusok különböző sebessége**
  - sedan: 120 km/h
  - hatchback: 110 km/h
  - suv: 100 km/h
  - taxi: 90 km/h
  - sports-sedan: 150 km/h
  - van: 80 km/h
  - truck: 70 km/h
  - ambulance: 120 km/h
  - stb.

- ✅ **Max sebesség kijelzés az autóban**
  - Az autó műszerfalán vagy kijelzésén látható a maximális sebesség
  - Pl. "120 km/h MAX" vagy hasonló

## 2. Ütközési Sérülés (MEGVALÓSÍTÁS ALATT)
- ✅ **Játékos-NPC ütközés hatása**
  - Az NPC autó/busz eltűnik (már működik)
  - A játékos autójának max sebessége csökken 4-50 km/h-val (random)
  - Ez az érték `P.maxSpeed` vagy `curV.maxSpeed`-ben tárolódik
  - Ha az autó max sebessége ≤ 0, az autó is eltűnik

- **Sérülés megjelenítése**
  - Opcionális: animáció vagy vizuális hatás

## 3. Épületek Kattinthatóvá Tétele (MEGVALÓSÍTÁS ALATT)
- ✅ **Épületek tetejére ugrás**
  - Az épületekre lehessen ugrani/felmászni
  - Az autó tetejére is lehessen ugrani/felmászni
  - A Space gomb automatikusan feloldalat az épület tetejére, ha közel van

- **Implementáció**
  - Méret és magasság alapján "climbable" jelölés az épületekhez
  - Az ugrás logikájának módosítása

## 4. Nagy Épületek Üres Terület (MEGVALÓSÍTÁS ALATT)
- ✅ **Plázák és vásárcsarnok kezelése**
  - building=commercial vagy building=mall
  - Üres terület vagy park helyett beton
  - Fagyalat vagy zöld terület (grass/park)

## 5. Térkép Felosztása Csempékre (TERVFÁZIS)
- 📋 **1x1km-es csempékre felosztás**
  - `tile-loader.js` már létezik alapprototípussal
  - Dinamikus betöltés 100 méteres közelségből
  - Távolabb lévő csempék kitöltése

- **Előnyök**
  - Nagyobb térképek támogatása
  - Jobb teljesítmény
  - Lazán csatolt modulok

- **Implementáció lépéseiː**
  1. Az OSM-adatok generálásakor csempékbe szűrés
  2. Csempénkénti adat-struktura
  3. Dinamikus betöltés a step() függvénybe
  4. Vizuális renderelés frissítése

## Fájlok
- `index.html` - Fő alkalmazás (módosítás alatt)
- `tile-loader.js` - Csempe-betöltési rendszer
- `mission-system.js` - Küldetésrendszer (érintetlen)
- `models.js` - 3D modellek (érintetlen)

## Megjegyzések
- A KRESZ értékelés jelenleg kikapcsolva (`KRESZ=false`)
- Az autók háromfajta típusa: háztartási, NPC, busszok
- Az ütközések a `carBlocked()` és a `drive()` funkcióban kezelődnek
