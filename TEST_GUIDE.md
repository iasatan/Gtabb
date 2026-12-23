# Gtabb Módosítások - Tesztelési Útmutató

## Implementált Funkciók

### 1. 🎮 Játék Átnevezése
- **Új név:** "Miskolc, a bűn városa" (Régi: "KRESZ gyakorló – Miskolc")
- **Hely:** Browser fül, menü fejléc, loader képernyő

### 2. 💬 Szövegbuborok (Speech Bubbles)
- Beszélgetési üzenetek megjelenítése a játékosok fölött
- Automatikus fade-out 4 másodperc után
- Fehér háttér, fekete szöveg, puha árnyék

### 3. 👤 Játékos Neve
- Csatlakozáskor kérdez a játékostól egy nevet
- localStorage-ban mentés (ne kelljen minden alkalommal beírni)
- Játékosok közötti szinkronizálás

### 4. 💬 Chat Funkció
- Input mező az ablak bal alsó sarkában
- Enter gombra üzenet küldése
- Üzenet megjelenítése szövegbuborásként más játékosoknál

## Tesztelési Lépések

### Előfeltételek
```bash
# 1. Szerver indítása
npm start
# vagy
node server.js  # HTTP: 8888-as port
# WebSocket: 8889-es port
```

### Tesztelési Forgatókönyv

#### 1. Játék Átnevezése Tesztelése
```
1. Nyisd meg a böngészőt: http://localhost:8888
2. Ellenőrizd:
   - Browser fül fejléc: "Miskolc, a bűn városa"
   - Loader képernyő: "Miskolc, a bűn városa"
   - Menü fejléc: "Miskolc, a bűn városa"
```

#### 2. Játékos Neve Tesztelése
```
1. Böngésző megnyitása után popup jelenik meg: "Add meg a játékos nevedet a multiplayer módhoz:"
2. Írj be egy nevet (pl. "János")
3. Kattints OK
4. Ellenőrízd:
   - localStorage-ban mentésre kerül-e (F12 > Application > Local Storage)
   - Frissítsd az oldalt - ugyanez a név betöltődik
5. Másik böngésző ablakban nyisd meg ugyanazt az oldalt
   - Más nevet ad meg (pl. "Péter")
6. Mindkét ablakban ellenőrizd, hogy a játékosok nevei megjelennek-e
```

#### 3. Chat és Szövegbuborok Tesztelése
```
1. Nyisd meg az oldalt két különböző böngésző ablakban
2. Mindkét ablakban adjon meg egy nevet (pl. "János", "Péter")
3. Az egyik ablakban kattints az input mezőre (bal alsó: "Üzenet írása...")
4. Írj be egy üzenetet (pl. "Halló!")
5. Nyomj Enter-t
6. Ellenőrizd:
   - Az üzenet megjelenik az #log panelben az első ablakban
   - Szövegbuborá megjelenik a játékos fölött a másik ablakban
   - Az üzenet 4 másodperc után eltűnik
7. Ismételd meg a másoik ablakból is
```

#### 4. Teljes Integráció Tesztelése
```
1. Nyisd meg az oldalt 3 böngésző ablakban
2. Mindkét ablakban adjon meg különböző neveket
3. Küldj üzeneteket oda-vissza
4. Ellenőrizd:
   - Minden szövegbuborá megjelenik
   - Minden üzenet szinkronizálódik
   - Nincsenek szintaktikai hibák a konzolban (F12 > Console)
```

## Debuggolási Tippek

### Console Üzenetek
- `[MP]` prefix-szel kezdődő üzenetek a multiplayer modult jelölik
- Ellenőrizd az F12 > Console lapot

### LocalStorage Ellenőrzése
```javascript
// A konzolban:
localStorage.getItem('playerName')
// Törlés ha szükséges:
localStorage.removeItem('playerName')
```

### Szövegbuborok Renderelése
- Ha szövegbuborok nem jelennek meg, ellenőrizd:
  - Legalább 2 böngésző ablak csatlakozva van-e
  - A chat üzenet küldve lett-e (Enter)
  - A szövegbuborok CSS osztálya: `.speech-bubble`

### WebSocket Kapcsolat
- Ellenőrizd az F12 > Network lapot
- Keressen "ws" protokollú kapcsolatot
- Ha nincs, a WebSocket szerver nem fut

## Ismert Korlátozások

1. **2D Szövegbubokok:** A szövegbuborok 2D-ben jelennek meg (nem 3D)
2. **Képernyőn kívüli buborok:** Ha a játékos képernyőn kívül van, a buborá nem látható
3. **Üzenet Hossz:** Max 200 karakter (szerveroldalon korlátozott)

## Jövőbeli Fejlesztések

- [ ] 3D szövegbuborok Three.js-sel
- [ ] Képernyőn kívüli buborok jelzése nyílakkal
- [ ] Szövegbuborok animációja
- [ ] Privát üzenetek
- [ ] Üzenet történet
- [ ] Emotikonok gyors kiválasztása

---

**Verzió:** 1.0  
**Dátum:** 2024  
**Módosított fájlok:** index.html, multiplayer-client.js, multiplayer-init.js  
**Hozzáadott fájlok:** CHANGES_SUMMARY.md
