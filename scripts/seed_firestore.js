import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load service account
const serviceAccount = JSON.parse(
    fs.readFileSync(path.resolve(__dirname, './inventory-management-22411-firebase-adminsdk-fbsvc-2d70bee92f.json'), 'utf-8')
);

console.log("Initializing Firebase Admin...");

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

const BATCH_SIZE = 450;

async function seedCollection(collectionName, data, idField) {
    if (!data || data.length === 0) {
        console.log(`No data for ${collectionName}`);
        return;
    }

    console.log(`Starting seed for ${collectionName}, total items: ${data.length}`);
    let batch = db.batch();
    let count = 0;
    let totalCount = 0;

    for (const item of data) {
        const docId = String(item[idField] || item.id);
        const docRef = db.collection(collectionName).doc(docId);
        batch.set(docRef, item);
        count++;
        totalCount++;

        if (count >= BATCH_SIZE) {
            await batch.commit();
            console.log(`Committed batch for ${collectionName}: ${totalCount}/${data.length}`);
            batch = db.batch();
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
        const dataPath = path.resolve(__dirname, '../src/data/university_data.json');
        console.log("Reading data from:", dataPath);

        const rawData = fs.readFileSync(dataPath, 'utf-8');
        const universityData = JSON.parse(rawData);

        if (universityData.departments) {
            console.log(`Seeding departments: ${universityData.departments.length}`);
            const deptData = universityData.departments.map(d => ({ id: d, name: d }));
            await seedCollection('departments', deptData, 'id');
        }

        if (universityData.staff) {
            await seedCollection('staff', universityData.staff, 'staff_id');
        }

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
