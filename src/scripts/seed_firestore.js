const { initializeApp } = require('firebase/app');
const { getFirestore, collection, writeBatch, doc } = require('firebase/firestore');
const { getAuth, signInWithEmailAndPassword } = require('firebase/auth');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables
const envPath = path.resolve(__dirname, '../../.env.local');
if (fs.existsSync(envPath)) {
    const envConfig = dotenv.parse(fs.readFileSync(envPath));
    for (const k in envConfig) {
        process.env[k] = envConfig[k];
    }
}

const firebaseConfig = {
    apiKey: process.env.VITE_FIREBASE_API_KEY,
    authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.VITE_FIREBASE_APP_ID
};

console.log("Initializing Firebase with project:", firebaseConfig.projectId);

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Use fetch polyfill if necessary (Node 18+ has fetch built-in)
if (!global.fetch) {
    // If user is on old node version, we might have issues. Assuming modern node.
    console.warn("Global fetch not found. Ensure Node version >= 18.");
}

const BATCH_SIZE = 450; // Firestore limit is 500

async function seedCollection(collectionName, data, idField) {
    if (!data || data.length === 0) {
        console.log(`No data for ${collectionName}`);
        return;
    }

    console.log(`Starting seed for ${collectionName}, total items: ${data.length}`);
    let batch = writeBatch(db);
    let count = 0;
    let totalCount = 0;

    for (const item of data) {
        const docRef = doc(db, collectionName, String(item[idField]));
        batch.set(docRef, item);
        count++;
        totalCount++;

        if (count >= BATCH_SIZE) {
            await batch.commit();
            console.log(`Committed batch for ${collectionName}: ${totalCount}/${data.length}`);
            batch = writeBatch(db);
            count = 0;
        }
    }

    if (count > 0) {
        await batch.commit();
        console.log(`Committed final batch for ${collectionName}: ${totalCount}/${data.length}`);
    }
    console.log(`Finished seeding ${collectionName}.`);
}

async function runSeed() {
    try {
        // Authenticate (optional, depends on security rules)
        // If rules require auth, we need a valid user. 
        // For now, we attempt anonymous access if rules allow, or just proceed.
        // If specific user needed:
        // await signInWithEmailAndPassword(auth, "admin@example.com", "password");

        const dataPath = path.resolve(__dirname, '../data/university_data.json');
        console.log("Reading data from:", dataPath);

        const rawData = fs.readFileSync(dataPath, 'utf-8');
        const universityData = JSON.parse(rawData);

        // Departments (simple array of strings usually, but check structure)
        // Based on JSON view: "departments": ["CSE", "ECE", ...]
        // We'll store departments as documents in 'departments' collection with ID = name
        if (universityData.departments) {
            console.log(`Seeding departments: ${universityData.departments.length}`);
            const deptData = universityData.departments.map(d => ({ id: d, name: d }));
            await seedCollection('departments', deptData, 'id');
        }

        // Staff
        if (universityData.staff) {
            await seedCollection('staff', universityData.staff, 'staff_id');
        }

        // Students
        if (universityData.students) {
            await seedCollection('students', universityData.students, 'student_id');
        }

        console.log("Database seeding completed successfully.");
        process.exit(0);

    } catch (error) {
        console.error("Error seeding database:", error);
        process.exit(1);
    }
}

runSeed();
