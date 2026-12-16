import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentSingleTabManager,
  doc, collection, setDoc, onSnapshot, deleteField, FieldPath
} from 'firebase/firestore';

// Diese Werte sind öffentlich. Geschützt sind die Daten durch die
// Sicherheitsregeln in firebase/firestore.rules und die Anmeldung.
const firebaseConfig = {
  apiKey: 'AIzaSyATUZzA7PKoM6n8dLJWNAx_exoD6fwBMdM',
  authDomain: 'coop-salary.firebaseapp.com',
  projectId: 'coop-salary',
  storageBucket: 'coop-salary.firebasestorage.app',
  messagingSenderId: '35771280741',
  appId: '1:35771280741:web:1846d51e6df944c8edc58c'
};

let auth = null;

// Schmale Hülle um Firestore, damit der Rest der App nur doc()/collection()
// mit set() und onSnapshot() kennt.
export function wrap(fs){
  const snapDoc = s => ({exists: s.exists(), data: () => s.data()});
  return {
    doc: path => {
      const ref = doc(fs, path);
      return {
        // JSON-Kopie: Firestore lehnt undefined-Werte ab
        set: data => setDoc(ref, JSON.parse(JSON.stringify(data))),
        // Nur einen Tag im Monatsdokument schreiben (null = Tag entfernen).
        // mergeFields ersetzt genau entries.<Tag> und lässt alle anderen Tage stehen.
        // deleteField() erst nach der JSON-Kopie einsetzen, sonst geht es verloren.
        setzeTag: (ds, wert) => setDoc(ref,
          {entries: {[ds]: wert === null ? deleteField() : JSON.parse(JSON.stringify(wert))}},
          {mergeFields: [new FieldPath('entries', ds)]}),
        onSnapshot: (ok, err) => onSnapshot(ref, s => ok(snapDoc(s)), err)
      };
    },
    collection: name => {
      const ref = collection(fs, name);
      return {
        onSnapshot: (ok, err) => onSnapshot(ref, s => ok({
          docChanges: () => s.docChanges().map(ch => ({
            type: ch.type,
            doc: {id: ch.doc.id, data: () => ch.doc.data()}
          }))
        }), err)
      };
    }
  };
}

export function startFirebase(){
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  // Lokaler Zwischenspeicher: die App läuft auch ohne Internet weiter
  const fs = initializeFirestore(app, {
    localCache: persistentLocalCache({tabManager: persistentSingleTabManager()})
  });
  return {db: wrap(fs)};
}

export const signIn = (email, pw) => signInWithEmailAndPassword(auth, email, pw);
export const signOutUser = () => signOut(auth);
export const onUser = cb => onAuthStateChanged(auth, cb);
