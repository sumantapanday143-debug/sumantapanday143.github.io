# Rupya Catch — Coin Catch Game 🪙

Coins pakdo, bomb se bacho! 60 second ka mobile game — Hindi / English dono me.
Catch the coins, avoid the bombs! A 60-second mobile game in Hindi and English.

- 🪙 Coin = +10 point
- ⭐ Sunehra (gold) coin = +50 point
- 💣 Bomb = 1 life gayi (kul 3 life)
- 👆 Finger / mouse ghumao, ya keyboard par ← → dabao
- Level badhne par coins tez girte hain

---

## 1) GitHub par daalna aur free live karna (GitHub Pages)

1. [github.com](https://github.com) par free account banao (agar nahi hai).
2. Naya repository banao, naam rakho: `rupya-catch-game` (Public rakho).
3. Is folder ki saari files repository me upload karo
   (GitHub website par **Add file → Upload files** se bhi ho jayega,
   ya computer par git se `git push` kar do).
4. Repository me **Settings → Pages** kholo.
5. **Branch: `main`** aur folder **`/ (root)`** select karke **Save** dabao.
6. 1–2 minute me game live ho jayega is type ke link par:
   `https://TUMHARA-USERNAME.github.io/rupya-catch-game/`
7. Ye link apne YouTube / Instagram / Facebook par share kar sakte ho.
   Phone par browser menu se **"Add to Home screen"** karne se ye app jaisa khulega.

> Note: GitHub Pages bilkul free hai. Iske liye koi paisa nahi lagta.

---

## 2) Ads kaise aayenge? (Google AdSense — web ke liye)

Game me 3 ad jagah bani hui hain, lekin abhi wo **demo placeholder** hain.
Real ads tabhi dikhenge jab AdSense account approve hoga. Bina approval ke
koi real ad nahi chalega — ye Google ka rule hai.

Steps:

1. [adsense.google.com](https://adsense.google.com) par jaakar AdSense account banao.
2. Apni website (GitHub Pages wala link, ya apna khud ka domain ho to wo) add karo.
3. Google site ko check karega. Approval me kuch din lag sakte hain.
   Site par original content, Privacy Policy page (is project me `privacy.html` hai)
   aur kuch real visitors hone se approval ke chance badhte hain.
4. Approval ke baad AdSense dashboard se:
   - **Publisher ID** milega, jaise `ca-pub-1234567890123456`
   - Ek **Display ad unit (320×50)** banao, uska **Slot ID** milega, jaise `1234567890`
5. `ads-config.js` file kholo aur IDs paste kar do:

   ```js
   ADSENSE_CLIENT_ID: "ca-pub-1234567890123456",
   BANNER_SLOT_ID: "1234567890",
   ```

6. File GitHub par phir se upload/push kar do. Neeche wala banner ad real ho jayega.

### ⚠️ Sabse zaroori baat

**Apne khud ke ads par kabhi click mat karna, aur doston se bhi click mat karwana.**
Google pakad leta hai aur AdSense account hamesha ke liye band (ban) ho sakta hai,
paisa bhi ruk jata hai. Ads sirf asli visitors ke liye hain.

### Interstitial aur Rewarded ad ke baare me

- **Interstitial** = rounds ke beech aane wala full-screen ad
- **Rewarded** = "ad dekho, extra life lo" wala ad

Ye dono formats web (AdSense) par aam taur par nahi milte — ye zyada tar
**AdMob (Android app)** ke formats hain. Isliye web version me ye dono
abhi **demo** hain. Real app banega to wahan real chalenge (neeche dekho).

---

## 3) Real Android app + Play Store + AdMob (baad ka step)

Agar game ko asli Android app banana hai:

1. **Google Play Developer account** chahiye — ek baar ka **US$25** charge hai.
2. Game ko app me badalne ke liye Capacitor / Cordova jaisa tool use hota hai
   (yehi HTML/CSS/JS code app ke andar chal jata hai).
3. **AdMob** ([admob.google.com](https://admob.google.com)) par app register karke
   Banner, Interstitial aur Rewarded ad units bante hain. Unki IDs
   `ads-config.js` me `ADMOB_...` wali jagah par rakhi ja sakti hain,
   lekin app ke andar unhe chalane ke liye AdMob plugin code alag se lagega.
4. Play Store par app daalte time Privacy Policy ka link dena padta hai —
   is project ki `privacy.html` ko live karke wahi link de sakte ho.

> Play Store par paisa kamane ke liye bhi wahi rule hai: **apne ads khud click
> mat karna**, warna AdMob account ban ho sakta hai.

---

## Files

| File | Kaam |
|---|---|
| `index.html` | Game ka page |
| `styles.css` | Design / rang |
| `game.js` | Poora game logic |
| `ads-config.js` | Ad IDs yahan paste karni hain |
| `manifest.webmanifest` + `icon.svg` | Home screen par app jaisa icon |
| `privacy.html` | Privacy Policy page (AdSense/AdMob ke liye zaroori) |
| `README.md` | Ye file |

Koi bahari image, font ya library nahi hai — sab kuch isi folder me hai,
isliye game tez khulta hai aur bina internet ke bhi basic roop se chal sakta hai
(ads ke liye internet chahiye hoga).
