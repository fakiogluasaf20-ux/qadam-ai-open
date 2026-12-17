import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

export async function loginWithGoogle(): Promise<User> {
  googleProvider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

// Cloud sync functions
export async function syncStateToCloud(userId: string, appState: any): Promise<void> {
  try {
    const userDocRef = doc(db, 'userStates', userId);
    await setDoc(userDocRef, {
      userId,
      stateJson: JSON.stringify(appState),
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    console.error('Error syncing state to cloud:', error);
  }
}

export async function loadStateFromCloud(userId: string): Promise<any | null> {
  try {
    const userDocRef = doc(db, 'userStates', userId);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      const data = snap.data();
      if (data?.stateJson) {
        return JSON.parse(data.stateJson);
      }
    }
    return null;
  } catch (error) {
    console.error('Error loading state from cloud:', error);
    return null;
  }
}
