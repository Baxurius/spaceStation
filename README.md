# 🚀 Svemirska stanica — 3D tura i pilot misije

Interaktivna **3D simulacija istraživačke svemirske stanice** napravljena pomoću **Three.js** i **Vite**. Projekat omogućava virtuelni obilazak stanice, slobodno kretanje kamerom i upravljanje stanicom kroz svemir, uz misije istraživanja asteroida i sisteme za bezbednost leta.

## ✨ Funkcionalnosti

- **Tour Mode** — razgledanje stanice iz više unapred definisanih uglova, ručno ili automatski.
- **Orbit i FPV kamera** — rotiranje i zumiranje pogleda ili slobodno kretanje u prvom licu.
- **Interaktivni moduli** — klikom na delove stanice prikazuju se informacije o njihovoj ulozi.
- **Pilot Mode** — upravljanje kretanjem i rotacijom stanice pomoću tastature.
- **Misije istraživanja** — približavanje označenim asteroidima na bezbednoj udaljenosti; nakon završetka bira se sledeći cilj.
- **Detekcija opasnosti** — praćenje najbližeg asteroida, upozorenja i odbrojavanje pri riziku od sudara.
- **Bezbednosni autopilot** — automatsko udaljavanje od asteroida u kritičnim situacijama i povratak stanice na početnu poziciju pri povratku u Tour Mode.
- **Sistem goriva** — potrošnja tokom aktivnog manevrisanja i postepeno dopunjavanje; pri vrlo niskom nivou goriva potisnici se privremeno isključuju.
- **HUD prikaz** — brzina, gorivo, udaljenost najbližeg asteroida, rizik od sudara, status misije i autopilota.
- **Animacije i vizuelni efekti** — solarni paneli, robotska ruka, antena, radar, rotacija asteroida, Zemlja, Mesec i opcioni *bloom* efekat.

## 🛠️ Tehnologije

- **JavaScript (ES modules)**
- **Three.js** — 3D scena, modeli, materijali, osvetljenje i animacije
- **Vite** — razvojni server i priprema produkcijske verzije
- **HTML i CSS** — korisnički interfejs i HUD
- **WebGL** — prikaz 3D grafike u pregledaču

## ▶️ Pokretanje projekta

Potrebni su **Node.js** (preporučeno 18 ili noviji) i **npm**.

1. Preuzmi ili kloniraj repozitorijum i otvori njegov direktorijum u terminalu.
2. Instaliraj zavisnosti:

   ```bash
   npm install
   ```

3. Pokreni razvojni server:

   ```bash
   npm run dev
   ```

4. Otvori **http://localhost:5173** u pregledaču.

### Produkcijska verzija

```bash
npm run build
npm run preview
```

Komanda `build` kreira direktorijum `dist/`, dok `preview` pokreće lokalni pregled izgrađene aplikacije (podrazumevani port u projektu je **4173**).

## 🎮 Kontrole

### Tour Mode

| Kontrola | Akcija |
| --- | --- |
| **Tour Mode** | Prelazak na virtuelni obilazak |
| **Orbit** | Uključuje kameru koja se rotira oko stanice |
| **Miš (prevlačenje)** | Rotiranje pogleda u Orbit režimu |
| **Točkić miša** | Približavanje i udaljavanje kamere |
| **Prev / Next** | Prethodna ili sledeća tačka obilaska |
| **Auto** | Automatska promena tačaka obilaska |
| **FPV** | Uključuje slobodnu kameru u prvom licu |
| **Klik na 3D prikaz** | Zaključavanje miša u FPV režimu |
| **W / A / S / D** | Kretanje FPV kamerom |
| **Space / Shift** | Kretanje FPV kamerom gore / dole |
| **Esc** | Otključavanje miša u FPV režimu |
| **Klik na modul** | Otvaranje informativnog panela |
| **Bloom** | Uključivanje ili isključivanje svetlosnog efekta |

### Pilot Mode

| Taster | Akcija |
| --- | --- |
| **W / S** | Kretanje napred / nazad |
| **A / D** | Rotiranje stanice levo / desno |
| **Q / E** | Bočno kretanje levo / desno |
| **Space** | Kretanje nagore |
| **Shift** | Kretanje nadole |
| **Start Mission / Stop Mission** | Pokretanje ili prekid istraživačke misije |

> **Napomena:** FPV i Pilot Mode nisu isti režim. FPV služi za slobodno kretanje kamerom tokom obilaska, dok Pilot Mode omogućava upravljanje samom stanicom.

## 🪐 Kako funkcionišu misije?

1. Izaberi **Pilot Mode**.
2. Klikni na **Start Mission**.
3. Pronađi asteroid označen svetlećim plavim prstenom.
4. Upravljaj stanicom prema cilju, ali izbegavaj preveliko približavanje.
5. Kada priđeš dovoljno blizu **bez opasnosti od sudara**, misija se označava kao završena.
6. Nakon kratke pauze sistem bira naredni asteroid za istraživanje.

Tokom leta HUD prikazuje stanje goriva i procenjeni rizik (**SAFE**, **CAUTION** ili **DANGER**). Ako se stanica previše približi asteroidu, pojavljuju se upozorenja, a bezbednosni autopilot može preuzeti kontrolu i udaljiti stanicu od opasnosti.

## 📁 Struktura projekta

```text
svemirska_stanica/
├── public/
│   └── textures/          # Teksture stanice i svemirskog okruženja
├── src/
│   ├── scene/             # Scena, kamera, osvetljenje i okruženje
│   ├── station/           # Konstrukcija stanice i njeni delovi
│   ├── systems/           # Pilotiranje, misije, autopilot, gorivo, upozorenja, HUD
│   ├── ui/                # Korisnički interfejs i informativni paneli
│   ├── utils/             # Pomoćne funkcije
│   ├── main.js            # Inicijalizacija, događaji i glavna animaciona petlja
│   └── style.css          # Stilovi interfejsa
├── index.html             # Početna HTML stranica
├── package.json          # Zavisnosti i npm skripte
└── vite.config.js        # Konfiguracija Vite servera
```

## 💡 Napomene

- Za prikaz je potreban pregledač koji podržava **WebGL**. Kontrole su prvenstveno namenjene korišćenju na računaru, uz miš i tastaturu.
- Teksture koje aplikacija koristi nalaze se u `public/textures/`.
- Direktorijum **`node_modules/` nije potrebno postavljati na GitHub** — zavisnosti se instaliraju komandom `npm install`. Preporučuje se da `node_modules/` i `dist/` budu dodati u `.gitignore`.

---

*Projekat predstavlja interaktivnu 3D simulaciju namenjenu istraživanju svemirske stanice i demonstraciji upravljanja, misija i bezbednosnih sistema u Three.js okruženju.*
