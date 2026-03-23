import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import User from './models/User.js';
import Student from './models/Student.js';
import Staff from './models/Staff.js';

// Setup ES modules __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://eshanking01_db_user:1HAE7AxLtO5f5NjN@cluster0.enfmkkw.mongodb.net/universityData?retryWrites=true&w=majority&appName=Cluster0';

const seedDatabase = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(MONGO_URI);
        console.log('MongoDB connected successfully.');

        console.log('Clearing existing data...');
        await User.deleteMany({});
        await Student.deleteMany({});
        await Staff.deleteMany({});

        // Create Admin User
        const salt = await bcrypt.genSalt(10);
        const adminHashedPassword = await bcrypt.hash('adminpassword', salt);
        
        await User.create({
            email: 'admin@admin.com',
            password: adminHashedPassword,
            role: 'admin'
        });
        console.log('Admin user created: email=admin@admin.com, password=adminpassword');

        // Create Staff User
        const staffHashedPassword = await bcrypt.hash('staffpassword', salt);
        await User.create({
            email: 'staff@staff.com',
            password: staffHashedPassword,
            role: 'staff'
        });
        console.log('Staff user created: email=staff@staff.com, password=staffpassword');

        // Load JSON data
        console.log('Loading dataset...');
        const rawData = fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'university_data.json'));
        const universityData = JSON.parse(rawData);

        console.log(`Found ${universityData.staff?.length || 0} staff members and ${universityData.students?.length || 0} students to seed.`);

        if (universityData.staff && universityData.staff.length > 0) {
            await Staff.insertMany(universityData.staff);
            console.log('Staff data seeded successfully.');
        }

        if (universityData.students && universityData.students.length > 0) {
            await Student.insertMany(universityData.students);
            console.log('Student data seeded successfully.');
        }

        console.log('Database seeding process fully completed!');
        process.exit(0);

    } catch (error) {
        console.error('Error seeding the database: ', error);
        process.exit(1);
    }
};

seedDatabase();
