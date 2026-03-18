const express = require('express');
const router = express.Router();
const Product = require('../schemas/Product');
const User = require('../schemas/User'); // Check dependency/auth logic later
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage config
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir)
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, 'product-' + uniqueSuffix + path.extname(file.originalname))
    }
});
const upload = multer({ storage: storage });
// Basic auth middleware
const auth = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).send('Access Denied');
    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET || 'secretkey');
        req.user = verified;
        next();
    } catch (err) {
        res.status(400).send('Invalid Token');
    }
};

// Get all products
router.get('/', async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get single product
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Admin: Add product
router.post('/', auth, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'images', maxCount: 10 }]), async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).send('Admin only');
    const productData = { ...req.body };
    if (req.files) {
        // Main image
        if (req.files.image && req.files.image.length > 0) {
            productData.image = `/uploads/${req.files.image[0].filename}`;
        }
        // Gallery images
        if (req.files.images && req.files.images.length > 0) {
            productData.images = req.files.images.map(f => `/uploads/${f.filename}`);
        }
    }
    const product = new Product(productData);
    try {
        const newProduct = await product.save();
        res.status(201).json(newProduct);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Admin: Update product
router.put('/:id', auth, upload.fields([{ name: 'image', maxCount: 1 }, { name: 'images', maxCount: 10 }]), async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).send('Admin only');
    const productData = { ...req.body };
    if (req.files) {
        if (req.files.image && req.files.image.length > 0) {
            productData.image = `/uploads/${req.files.image[0].filename}`;
        }
        if (req.files.images && req.files.images.length > 0) {
            productData.images = req.files.images.map(f => `/uploads/${f.filename}`);
        }
    }
    
    // Existing gallery images can be sent an array string
    if (req.body.existingImages) {
        try {
            const parsedImages = JSON.parse(req.body.existingImages);
            productData.images = (productData.images || []).concat(parsedImages);
        } catch (e) {
            // parse error
        }
    }

    try {
        const updatedProduct = await Product.findByIdAndUpdate(req.params.id, productData, { new: true });
        res.json(updatedProduct);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Admin: Delete product
router.delete('/:id', auth, async (req, res) => {
    if (req.user.role !== 'admin') return res.status(403).send('Admin only');
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: 'Product deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
