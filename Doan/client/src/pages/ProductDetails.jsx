import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { productAPI, cartAPI } from '../api';

function ProductDetails({ user }) {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [activeImage, setActiveImage] = useState('');

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const fetchProduct = async () => {
        try {
            const response = await productAPI.getById(id);
            setProduct(response.data);
            setActiveImage(response.data.image);
        } catch (err) {
            setError('Failed to load product details');
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = async () => {
        if (!user) {
            setError('Please login to add items to cart');
            return;
        }

        if (user.role === 'admin') {
            setError('Admins cannot add items to cart');
            return;
        }

        try {
            await cartAPI.add(product._id, 1);
            setSuccess('Product added to cart!');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to add to cart');
            setTimeout(() => setError(''), 3000);
        }
    };

    if (loading) {
        return <div className="spinner"></div>;
    }

    if (!product) {
        return (
            <div className="section container text-center">
                <h2>Product not found</h2>
                <Link to="/products" className="btn btn-primary mt-2">Back to Products</Link>
            </div>
        );
    }

    const getImageSrc = (imgUrl) => {
        if (!imgUrl) return '/placeholder.png';
        return imgUrl.startsWith('http') ? imgUrl : `http://localhost:3001${imgUrl}`;
    };

    // Prepare gallery images (combining main image and extra images)
    const gallery = [product.image];
    if (product.images && product.images.length > 0) {
        product.images.forEach(img => {
            if (img !== product.image) gallery.push(img);
        });
    }

    return (
        <div className="section">
            <div className="container">
                <div style={{ marginBottom: '1rem' }}>
                    <Link to="/products" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>
                        &larr; Back to Products
                    </Link>
                </div>
                
                {error && <div className="alert alert-error">{error}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <div className="card" style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 1fr', gap: '2rem', alignItems: 'start' }}>
                    {/* Image Gallery Column */}
                    <div>
                        <img 
                            src={getImageSrc(activeImage)} 
                            alt={product.name} 
                            style={{ width: '100%', height: '400px', objectFit: 'cover', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}
                        />
                        {gallery.length > 1 && (
                            <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', padding: '0.5rem 0' }}>
                                {gallery.map((img, index) => (
                                    <img 
                                        key={index}
                                        src={getImageSrc(img)}
                                        alt={`${product.name} - ${index}`}
                                        onClick={() => setActiveImage(img)}
                                        style={{ 
                                            width: '80px', 
                                            height: '80px', 
                                            objectFit: 'cover', 
                                            borderRadius: 'var(--radius-sm)',
                                            cursor: 'pointer',
                                            border: activeImage === img ? '2px solid var(--primary-gradient)' : '2px solid transparent'
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Details Column */}
                    <div>
                        <span className="badge" style={{ background: 'var(--card-bg)', marginBottom: '1rem' }}>
                            {product.category}
                        </span>
                        <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{product.name}</h1>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                            <span style={{ fontSize: '2rem', fontWeight: 'bold', background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                ${product.price}
                            </span>
                            {product.originalPrice && (
                                <span style={{ fontSize: '1.2rem', textDecoration: 'line-through', color: 'var(--text-secondary)' }}>
                                    ${product.originalPrice}
                                </span>
                            )}
                        </div>

                        <div style={{ marginBottom: '2rem' }}>
                            <h3 style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>Description</h3>
                            <p style={{ fontSize: '1.1rem', lineHeight: '1.8' }}>{product.description}</p>
                        </div>

                        <div style={{ marginBottom: '2rem', padding: '1rem', background: 'var(--dark-bg)', borderRadius: 'var(--radius-sm)' }}>
                            <p><strong>Availability:</strong> {product.stock > 0 ? (
                                <span style={{ color: 'var(--success)' }}>In Stock ({product.stock} left)</span>
                            ) : (
                                <span style={{ color: 'var(--error)' }}>Out of Stock</span>
                            )}</p>
                        </div>

                        {(!user || user.role === 'user') && (
                            <button
                                onClick={handleAddToCart}
                                className="btn btn-primary"
                                style={{ width: '100%', padding: '1rem', fontSize: '1.2rem' }}
                                disabled={product.stock === 0}
                            >
                                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetails;
