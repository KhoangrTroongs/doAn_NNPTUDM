import { useState, useEffect } from 'react';
import api, { productAPI, categoryAPI } from '../api';

function AdminDashboard() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        originalPrice: '',
        image: '',
        images: [],
        imageFile: null,
        imageFiles: [],
        category: '',
        stock: '',
    });

    const [activeTab, setActiveTab] = useState('products');
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [categoryFormData, setCategoryFormData] = useState({
        name: '',
        description: '',
    });

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await categoryAPI.getAll();
            setCategories(response.data);
        } catch (err) {
            console.error('Failed to fetch categories');
        }
    };

    const fetchProducts = async () => {
        try {
            const response = await productAPI.getAll();
            setProducts(response.data);
        } catch (err) {
            setError('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const submitData = new FormData();
            submitData.append('name', formData.name);
            submitData.append('description', formData.description);
            submitData.append('price', formData.price);
            if (formData.originalPrice) submitData.append('originalPrice', formData.originalPrice);
            submitData.append('category', formData.category);
            submitData.append('stock', formData.stock);
            
            // If there's an existing image url and no new file, we could pass it or only pass file
            if (formData.imageFile) {
                submitData.append('image', formData.imageFile);
            } else if (formData.image) {
                submitData.append('image', formData.image);
            }

            // Append multiple gallery images
            if (formData.imageFiles && formData.imageFiles.length > 0) {
                formData.imageFiles.forEach(file => {
                    submitData.append('images', file);
                });
            }
            if (formData.images && formData.images.length > 0) {
                submitData.append('existingImages', JSON.stringify(formData.images));
            }

            // Also configure headers just in case
            const config = {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            };

            if (editingProduct) {
                await api.put(`/products/${editingProduct._id}`, submitData, config);
                setSuccess('Product updated successfully!');
            } else {
                await api.post('/products', submitData, config);
                setSuccess('Product created successfully!');
            }
            fetchProducts();
            setShowModal(false);
            resetForm();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Operation failed');
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setFormData({
            name: product.name,
            description: product.description,
            price: product.price,
            originalPrice: product.originalPrice || '',
            image: product.image,
            images: product.images || [],
            imageFile: null,
            imageFiles: [],
            category: product.category,
            stock: product.stock,
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;

        try {
            await productAPI.delete(id);
            setSuccess('Product deleted successfully!');
            fetchProducts();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to delete product');
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            price: '',
            originalPrice: '',
            image: '',
            images: [],
            imageFile: null,
            imageFiles: [],
            category: '',
            stock: '',
        });
        setEditingProduct(null);
    };

    const openCreateModal = () => {
        resetForm();
        setShowModal(true);
    };

    const handleCategoryChange = (e) => {
        setCategoryFormData({
            ...categoryFormData,
            [e.target.name]: e.target.value,
        });
    };

    const handleCategorySubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            if (editingCategory) {
                await categoryAPI.update(editingCategory._id, categoryFormData);
                setSuccess('Category updated successfully!');
            } else {
                await categoryAPI.create(categoryFormData);
                setSuccess('Category created successfully!');
            }
            fetchCategories();
            setShowCategoryModal(false);
            resetCategoryForm();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Operation failed');
        }
    };

    const handleCategoryEdit = (category) => {
        setEditingCategory(category);
        setCategoryFormData({
            name: category.name,
            description: category.description || '',
        });
        setShowCategoryModal(true);
    };

    const handleCategoryDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this category?')) return;

        try {
            await categoryAPI.delete(id);
            setSuccess('Category deleted successfully!');
            fetchCategories();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError('Failed to delete category');
        }
    };

    const resetCategoryForm = () => {
        setCategoryFormData({
            name: '',
            description: '',
        });
        setEditingCategory(null);
    };

    const openCreateCategoryModal = () => {
        resetCategoryForm();
        setShowCategoryModal(true);
    };

    if (loading) {
        return <div className="spinner"></div>;
    }

    return (
        <div className="section">
            <div className="container">
                <div className="flex-between mb-3">
                    <h1 className="section-title" style={{ margin: 0 }}>Admin Dashboard</h1>
                    <div className="flex gap-1">
                        <button onClick={() => setActiveTab('products')} className={`btn ${activeTab === 'products' ? 'btn-primary' : 'btn-secondary'}`}>
                            Products
                        </button>
                        <button onClick={() => setActiveTab('categories')} className={`btn ${activeTab === 'categories' ? 'btn-primary' : 'btn-secondary'}`}>
                            Categories
                        </button>
                        {activeTab === 'products' ? (
                            <button onClick={openCreateModal} className="btn btn-primary" style={{ marginLeft: '1rem' }}>
                                + Add Product
                            </button>
                        ) : (
                            <button onClick={openCreateCategoryModal} className="btn btn-primary" style={{ marginLeft: '1rem' }}>
                                + Add Category
                            </button>
                        )}
                    </div>
                </div>

                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                {activeTab === 'products' ? (
                    <div className="grid grid-2">
                    {products.map((product) => (
                        <div key={product._id} className="card">
                            <div className="flex gap-2">
                                <img
                                    src={product.image?.startsWith('http') ? product.image : `http://localhost:3001${product.image || '/placeholder.png'}`}
                                    alt={product.name}
                                    style={{ width: '150px', height: '150px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
                                />
                                <div style={{ flex: 1 }}>
                                    <h3>{product.name}</h3>
                                    <p className="text-secondary">{product.description}</p>
                                    <p><strong>Price:</strong> ${product.price}</p>
                                    <p><strong>Category:</strong> {product.category}</p>
                                    <p><strong>Stock:</strong> {product.stock}</p>
                                    <div className="flex gap-1" style={{ marginTop: '1rem' }}>
                                        <button onClick={() => handleEdit(product)} className="btn btn-secondary">
                                            Edit
                                        </button>
                                        <button onClick={() => handleDelete(product._id)} className="btn btn-danger">
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                ) : (
                <div className="grid grid-2">
                    {categories.map((cat) => (
                        <div key={cat._id} className="card">
                            <h3>{cat.name}</h3>
                            <p className="text-secondary">{cat.description}</p>
                            <div className="flex gap-1" style={{ marginTop: '1rem' }}>
                                <button onClick={() => handleCategoryEdit(cat)} className="btn btn-secondary">
                                    Edit
                                </button>
                                <button onClick={() => handleCategoryDelete(cat._id)} className="btn btn-danger">
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
                )}

                {showModal && (
                    <div className="modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()}>
                            <h2 className="mb-2">{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label className="form-label">Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        className="form-input"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        name="description"
                                        className="form-textarea"
                                        value={formData.description}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Price</label>
                                    <input
                                        type="number"
                                        name="price"
                                        className="form-input"
                                        value={formData.price}
                                        onChange={handleChange}
                                        step="0.01"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Original Price (optional)</label>
                                    <input
                                        type="number"
                                        name="originalPrice"
                                        className="form-input"
                                        value={formData.originalPrice}
                                        onChange={handleChange}
                                        step="0.01"
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Cover Image Upload</label>
                                    <input
                                        type="file"
                                        name="imageFile"
                                        className="form-input"
                                        accept="image/*"
                                        onChange={(e) => setFormData({ ...formData, imageFile: e.target.files[0] })}
                                    />
                                    {formData.image && !formData.imageFile && (
                                        <div style={{ marginTop: '1rem' }}>
                                            <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Current Cover Image:</p>
                                            <img
                                                src={formData.image?.startsWith('http') ? formData.image : `http://localhost:3001${formData.image}`}
                                                alt="Current"
                                                style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
                                            />
                                        </div>
                                    )}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Gallery Images (Multiple)</label>
                                    <input
                                        type="file"
                                        name="imageFiles"
                                        className="form-input"
                                        accept="image/*"
                                        multiple
                                        onChange={(e) => setFormData({ ...formData, imageFiles: Array.from(e.target.files) })}
                                    />
                                    {formData.images && formData.images.length > 0 && formData.imageFiles.length === 0 && (
                                        <div style={{ marginTop: '1rem' }}>
                                            <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Current Gallery Images:</p>
                                            <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                                                {formData.images.map((imgUrl, idx) => (
                                                    <img
                                                        key={idx}
                                                        src={imgUrl?.startsWith('http') ? imgUrl : `http://localhost:3001${imgUrl}`}
                                                        alt={`Gallery ${idx}`}
                                                        style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: 'var(--radius-md)' }}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Category</label>
                                    <select
                                        name="category"
                                        className="form-input"
                                        value={formData.category}
                                        onChange={handleChange}
                                        required
                                    >
                                        <option value="" style={{ color: '#000' }}>Select a category</option>
                                        {categories.map((cat) => (
                                            <option key={cat._id} value={cat.name} style={{ color: '#000' }}>
                                                {cat.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Stock</label>
                                    <input
                                        type="number"
                                        name="stock"
                                        className="form-input"
                                        value={formData.stock}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div className="flex gap-1">
                                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                        {editingProduct ? 'Update' : 'Create'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="btn btn-secondary"
                                        style={{ flex: 1 }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {showCategoryModal && (
                    <div className="modal-overlay" onClick={() => setShowCategoryModal(false)}>
                        <div className="modal" onClick={(e) => e.stopPropagation()}>
                            <h2 className="mb-2">{editingCategory ? 'Edit Category' : 'Add Category'}</h2>
                            <form onSubmit={handleCategorySubmit}>
                                <div className="form-group">
                                    <label className="form-label">Category Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        className="form-input"
                                        value={categoryFormData.name}
                                        onChange={handleCategoryChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        name="description"
                                        className="form-textarea"
                                        value={categoryFormData.description}
                                        onChange={handleCategoryChange}
                                    />
                                </div>
                                <div className="flex gap-1">
                                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                        {editingCategory ? 'Update' : 'Create'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowCategoryModal(false)}
                                        className="btn btn-secondary"
                                        style={{ flex: 1 }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default AdminDashboard;
