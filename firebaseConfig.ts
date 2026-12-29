import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth, initializeAuth } from 'firebase/auth';
// @ts-expect-error Firebase exposes this export only in its React Native entry point.
import { getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// TODO: Replace the following with your app's Firebase project configuration
// See: https://firebase.google.com/docs/web/setup#config-object
const firebaseConfig = {
    apiKey: "AIzaSyDWoRu1fwjubWBbR5dRhP-R4kTHrdsWMpQ",
    authDomain: "ramadanapp-d5e4a.firebaseapp.com",
    projectId: "ramadanapp-d5e4a",
    storageBucket: "ramadanapp-d5e4a.firebasestorage.app",
    messagingSenderId: "96225242289",
    appId: "1:96225242289:web:d2eb93e97739d1cca10690",
    measurementId: "G-546EMK43CT"
};

// Initialize Firebase
let app: FirebaseApp;
let auth: Auth;

if (getApps().length === 0) {
    app = initializeApp(firebaseConfig);
    auth = Platform.OS === 'web' ? getAuth(app) : initializeAuth(app, {
        persistence: getReactNativePersistence(ReactNativeAsyncStorage)
    });
} else {
    app = getApp();
    auth = getAuth(app);
}

// Initialize Firestore
const db = getFirestore(app);

export { auth, db };
