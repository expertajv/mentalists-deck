# Switching on email and password login

GitHub hosts the page, and Firebase (free Spark plan, no card needed) checks the password and stores the progress.

1. Open https://console.firebase.google.com, choose **Create a project**, and name it `mentalists-deck`. Google Analytics can stay off.
2. **Build > Authentication > Get started > Email/Password**: enable it and save.
3. **Authentication > Settings > Authorized domains**: add `expertajv.github.io`.
4. **Build > Firestore Database > Create database**: choose a location near you (for India, `asia-south1`) and production mode.
5. In Firestore, open **Rules**, replace everything with the contents of `firestore.rules`, and publish.
6. **Project settings (gear) > Your apps > Web (`</>`)**: register an app and copy the `firebaseConfig` object.
7. Put that object into `config.js` in place of `null`, then commit and push.

After that, open the site, choose **Create account**, and set your own password there. The same email and password then work on every device.
