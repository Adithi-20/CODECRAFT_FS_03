require('dotenv').config({ path: './config/config.env' });
const mongoose = require('mongoose');
const Product = require('../models/Product');

const products = [
    {
        name: 'Fresh Apples',
        description: 'Crisp and sweet local apples.',
        price: 120,
        image: 'https://via.placeholder.com/300x200?text=Apples',
        category: 'fruits'
    },
    {
        name: 'Organic Milk 1L',
        description: 'Local organic milk.',
        price: 60,
        image: 'https://via.placeholder.com/300x200?text=Milk',
        category: 'dairy'
    },
    {
        name: 'Fresh Bread',
        description: 'Baked today. Soft and warm.',
        price: 40,
        image: 'https://via.placeholder.com/300x200?text=Bread',
        category: 'bakery'
    }
];

async function seedData() {
    try {
        await mongoose.connect(process.env.MONGO_URI || process.env.MONGODB_URI);
        await Product.deleteMany();
        await Product.insertMany(products);
        console.log('✅ Products added successfully!');
        process.exit();
    } catch (error) {
        console.error('❌ Error seeding data:', error);
        process.exit(1);
    }
}

seedData();
