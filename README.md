# LurKul

En liten mobile-first spelsamling i ren HTML, Tailwind (via CDN) och vanilla JavaScript. Inga byggsteg, ingen backend — öppna och spela.

Innehåller fyra spel:

- **X & Y** — två slumpade situationer (alltid från olika kategorier) per par. Hitta en replik som funkar i båda. Tap växlar mellan situationerna, "Nästa par" laddar nytt par.
- **Med andra ord** — 60 sekunder, ett vardagsord i taget. Förklara utan att säga ordet. Svep **upp** = rätt gissning, svep **ner** = skip. Buzzer när tiden är ute.
- **Sjung ordet** — ett ord (svenskt eller engelskt) visas. Den som först sjunger en låt med ordet i vinner rundan. Inget tidtagarur — tap för nästa ord.
- **Pest eller kolera** — två otrevliga eller roliga alternativ. Tap växlar mellan A och B, "Nästa par" hämtar ett nytt par.

## Kör appen lokalt

Eftersom appen är helt statisk räcker det med en enkel HTTP-server. Stå i mappen `lurkul/` och kör något av följande:

```bash
# Python 3 (vanligast)
python3 -m http.server 8000

# Node (om du har npx)
npx serve .

# eller använd "Live Server"-tillägget i VS Code
```

Öppna sedan `http://localhost:8000` i mobilen eller i webbläsarens DevTools-mobilvy.

> Tips: I Chrome DevTools → Toggle device toolbar (Cmd+Shift+M) → välj iPhone-profil för bäst känsla.

## Filstruktur

```
lurkul/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── app.js
│   ├── data.js
│   └── games/
│       ├── xy.js
│       ├── medAndraOrd.js
│       ├── sjungOrdet.js
│       └── pestEllerKolera.js
└── README.md
```

## Lägga till nytt innehåll

All speldata bor i `js/data.js`.

### Ny situation till "X & Y"

X & Y bygger på en pool av situationer med kategori. Spelet slumpar ihop två
situationer från **olika** kategorier till varje par, så du behöver bara lägga
till enskilda situationer. Öppna `js/data.js` och lägg till ett objekt i
`xy`-arrayen:

```js
xy: [
  // ...
  { text: "När du försöker öppna en konservburk utan öppnare.", category: "Objekt" },
],
```

Texten visas rakt av på kortet. Kategorier som används: `Mat`, `Kropp`,
`Objekt`, `Socialt` (skriv exakt så). Vill du ha en ny kategori räcker det att
ange den — spelet plockar automatiskt par från olika kategorier.

### Nytt ord till "Med andra ord"

Lägg till en sträng i `moa`-arrayen i `js/data.js`:

```js
moa: [
  // ...
  "luftmadrass",
  "cykelhjälm",
],
```

Orden slumpas automatiskt varje runda.

### Nytt par till "Pest eller kolera"

Öppna `js/data.js` och lägg till ett objekt i `pek`-arrayen:

```js
pek: [
  // ...
  { a: "Bara kunna äta soppa", b: "Bara kunna äta knäckebröd" },
],
```

`a` blir Alternativ A och `b` blir Alternativ B.

### Nytt ord till "Sjung ordet"

Lägg till en sträng i `song`-arrayen i `js/data.js`. Mixa gärna svenska och engelska ord — orden bör vara såna som ofta dyker upp i låttexter:

```js
song: [
  // ...
  "regnbåge",
  "shine",
],
```

## Färgpalett

| Roll | Hex | Tailwind-klass |
|---|---|---|
| Bakgrund (cream) | `#FDF8E7` | `bg-cream` |
| Primär mörkgrön  | `#537B42` | `bg-darkGreen` / `text-darkGreen` |
| Accent ljusgrön  | `#8BC273` | `bg-lightGreen` |
| Primär korall    | `#B86868` | `bg-darkCoral` / `text-darkCoral` |
| Accent korall    | `#DF8686` | `bg-lightCoral` |
