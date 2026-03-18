const mongoose = require('mongoose');
require('dotenv').config();
const { connectDB } = require('./utils/db');
const Product = require('./schemas/Product');
const Category = require('./schemas/Category');

const run = async () => {
    try {
        await connectDB();

        // Clear existing categories
        await Category.deleteMany({});
        console.log('Categories cleared');

        // Insert categories
        const categories = [
            { name: 'Bánh Kem Truyền Thống', description: 'Bánh kem với hương vị quen thuộc' },
            { name: 'Bánh Sinh Nhật', description: 'Bánh kem dành riêng cho các bữa tiệc sinh nhật' },
            { name: 'Bánh Cưới', description: 'Bánh kem sang trọng cho tiệc cưới' },
            { name: 'Bánh Cupcake', description: 'Bánh nhỏ nhắn, nhiều hương vị' }
        ];
        
        const insertedCategories = await Category.insertMany(categories);
        console.log('Categories inserted');

        // Optional: clear products if we want a fresh start, but let's just add new ones
        await Product.deleteMany({});
        console.log('Products cleared for fresh seed');

        const products = [
            {
                name: 'Bánh Kem Dâu Tây',
                description: 'Bánh kem trang trí dâu tây tươi mát ngọn ngọt',
                price: 25.00,
                originalPrice: 30.00,
                image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=600&auto=format&fit=crop',
                category: insertedCategories[0].name,
                stock: 10
            },
            {
                name: 'Bánh Sinh Nhật Socola',
                description: 'Bánh kem socola đậm đà cho ngày đặc biệt',
                price: 35.00,
                image: 'https://images.unsplash.com/photo-1606890737304-57a1ca8a5b62?q=80&w=600&auto=format&fit=crop',
                category: insertedCategories[1].name,
                stock: 5
            },
            {
                name: 'Bánh Mousse Trà Xanh',
                description: 'Matcha Nhật Bản thơm lừng',
                price: 28.00,
                originalPrice: 32.00,
                image: 'https://images.unsplash.com/photo-1519869325930-281384150729?q=80&w=600&auto=format&fit=crop',
                category: insertedCategories[3].name,
                stock: 15
            },
            {
                name: 'Bánh Cưới Hoa Hồng',
                description: 'Thiết kế 3 tầng sang trọng tinh tế',
                price: 150.00,
                image: 'https://images.unsplash.com/photo-1535254973040-af83c31d1023?q=80&w=600&auto=format&fit=crop',
                category: insertedCategories[2].name,
                stock: 2
            }
        ];

        await Product.insertMany(products);
        console.log('Sample cakes inserted');

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

run();
