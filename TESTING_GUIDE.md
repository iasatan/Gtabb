# 🎮 Gtabb - Vegyes Tesztelés a Javítások Után

## 🚀 Rövid Tesztelési Útmutató

Nyisd meg az `index.html`-t böngészőben és próbáld ki az alábbiakat!

---

## ✅ Teszt 1: Sebességmérő Kijelzés

**Lépések:**
1. Az alkalmazás indulása után **szállj be egy autóba** (F gomb)
2. Nézz a **jobb alsó sarkon** (a műszerfal alatt)
3. Egy **kerek szám** (50-180) legyen látható a sebességmérőben (lim)

**Elvárt Eredmény:**
- ✅ Sebességmérő mutat egy számot (pl. `120 km/h`)
- ✅ Sebességmérő frissül, ha ütközöl (csökken)
- ✅ Ütközés után az autó összeroncsálódik, amikor `maxSpeed ≤ 0`

---

## ✅ Teszt 2: Épületre Felmászás

**Lépések:**
1. Szállj **ki az autóból** (F gomb)
2. Sétálj oda egy **épülethez** (játéktér szélén vagy város középpontjában)
3. Az avatar az épület **falánál** kell legyen
4. Nyomj **SPACE** gombot
5. Az avatar felmászik az **épület tetejére**

**Elvárt Eredmény:**
- ✅ A játékos Y pozíciója megváltozik (felfelé emelkedik)
- ✅ Az épületre fel lehet mászni
- ✅ Az épületen közlekedhet (a tető közepén)
- ✅ Leugorhat (még egy SPACE nyomásával)

**Tipp:** Szürke/barnaság épületek vannak szétszórva. Próbálj meg egy kis házhoz közeleledni.

---

## ✅ Teszt 3: Nagy Épületek = Zöld Terület

**Lépések:**
1. Az alkalmazás indulása után menj **fel a levegőbe** (kamera váltás: `P` gomb)
2. Repülj körbe a város fölött
3. Keress meg **nagy zöld területeket** (parkok, plázák, vásárcsarnok)
4. Az **épületek helyett zöld füves terület** legyen látható

**Elvárt Eredmény:**
- ✅ Nagy épületek helyett **zöld füves területek** vannak
- ✅ Nem látszanak **szürke/barna nagy épületek**
- ✅ A zöld terület ugyanolyan, mint más parkok

**Megjegyzés:** A nagy épületek (500+ m² területű) nem kerülnek 3D-s épületként felépítésre, csak zöld terület helyettesítésül.

---

## 🐛 Ha Valami Nem Működik

| Problem | Megoldás |
|---------|----------|
| **Nem látom a sebességmérőt** | Győződj meg, hogy autóban vagy-e (`F` gomb) |
| **Nem tudom megmászni az épületet** | Közelebb kell lenni az épület falához |
| **Az épületek továbbra is szürkék** | Képernyőt újratölteni (`F5`), cache-t törölni |
| **Az autó nem kopik össze ütközéskor** | Másik autóval ütközz össze, nem épülettel |

---

## 📊 Teszt Checklist

- [ ] Sebességmérő mutat számot az autóban
- [ ] Fel lehet mászni az épületre
- [ ] Az épületre fel lehet mászni (nem esik vissza)
- [ ] Nagyépületek zöld, nem szürkék
- [ ] Ütközés után az autó sebessége csökken
- [ ] Az autó összeroncsálódik sok ütközés után

---

## 💻 Erőforrások

- **Javítások:** [BUGFIXES.md](./BUGFIXES.md)
- **Szintaxis ellenőrzés:** `node check-syntax.js`
- **Tesztelési oldal:** [TEST_FIXES.html](./TEST_FIXES.html)
- **Szerver indítása:** `node server.js` (localhost:8888)

---

**Sikeres tesztelés után**: Ha minden működik, az összes bejelentett hiba **javítva van**! 🎉

