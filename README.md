# Kachin Link

Express + Firebase (Auth, Firestore) social app. Red/green theme, Myanmar/English, light/dark.

## 1. Firebase
1. console.firebase.google.com > project ဖန်တီး
2. Build > Authentication > Sign-in method > **Google** ဖွင့်
3. Build > Firestore Database > Create (production mode)
4. Project settings > Your apps > Web (</>) > config ကို `public/firebase-config.js` ထဲ ထည့်
5. Firestore > Rules ထဲမှာ `firestore.rules` ကို paste လုပ် > Publish
6. Authentication > Settings > Authorized domains ထဲ Railway domain ထည့် (xxx.up.railway.app)

## 2. GitHub
```
git add . && git commit -m "Kachin Link v1" && git push
```

## 3. Railway
New Project > Deploy from GitHub repo > repo ရွေး။ `npm start` ကို အလိုလို သုံးမယ်။ Settings > Networking > Generate Domain။

## Local
```
npm install && npm start   # http://localhost:3000
```
