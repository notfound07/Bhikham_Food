import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from '@/lib/router';
import { useAuth } from '../contexts/AuthContext';

const emptyProduct = {
  name: '',
  category: '',
  description: '',
  image_url: '',
  mrp: '',
  price: '',
  discount_percent: '',
  stock: '',
};

function money(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN')}`;
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [imageName, setImageName] = useState('');
  const { user, loading: authLoading, getAuthHeader } = useAuth();
  const navigate = useNavigate();

  async function api(path, options = {}) {
    const res = await fetch(path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
        ...(options.headers || {}),
      },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || data.error || 'Request failed');
    return data;
  }

  async function loadData() {
    setLoading(true);
    try {
      const productData = await api('/api/products');
      setProducts(Array.isArray(productData) ? productData : productData.products || []);
      const orderData = await api('/api/admin/orders');
      setOrders(Array.isArray(orderData) ? orderData : orderData.orders || []);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login');
      return;
    }
    if (!user.is_admin) {
      setMessage('Access denied. Only the website owner/admin can open this page.');
      setLoading(false);
      return;
    }
    loadData();
  }, [authLoading, user]);

  const stats = useMemo(() => {
    const totalSales = orders
      .filter((o) => ['paid', 'success', 'completed'].includes(String(o.payment_status || o.status || '').toLowerCase()))
      .reduce((sum, o) => sum + Number(o.total_amount || o.total || 0), 0);
    return {
      products: products.length,
      orders: orders.length,
      sales: totalSales,
      pending: orders.filter((o) => String(o.order_status || o.status || '').toLowerCase() === 'pending').length,
    };
  }, [products, orders]);

  function onChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function onImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMessage('Please select a valid image file.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setMessage('Image is too large. Please upload image under 2 MB.');
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    setImageName(file.name);
    setForm((prev) => ({ ...prev, image_url: dataUrl }));
  }

  function editProduct(product) {
    setEditingId(product.id);
    setImageName(product.image_url ? 'Current image selected' : '');
    setForm({
      name: product.name || '',
      category: product.category || '',
      description: product.description || '',
      image_url: product.image_url || product.image || '',
      mrp: product.mrp || product.original_price || '',
      price: product.price || product.sale_price || '',
      discount_percent: product.discount_percent || '',
      stock: product.stock || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveProduct(e) {
    e.preventDefault();
    setMessage('');
    const payload = {
      ...form,
      mrp: Number(form.mrp || form.price || 0),
      price: Number(form.price || 0),
      discount_percent: Number(form.discount_percent || 0),
      stock: Number(form.stock || 0),
    };
    try {
      if (editingId) {
        await api(`/api/products/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
        setMessage('Product updated successfully.');
      } else {
        await api('/api/products', { method: 'POST', body: JSON.stringify(payload) });
        setMessage('Product added successfully.');
      }
      setForm(emptyProduct);
      setImageName('');
      setEditingId(null);
      loadData();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function deleteProduct(id) {
    if (!confirm('Delete this product?')) return;
    try {
      await api(`/api/products/${id}`, { method: 'DELETE' });
      setMessage('Product deleted.');
      loadData();
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function updateOrderStatus(id, status) {
    try {
      await api(`/api/admin/orders/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
      setMessage('Order status updated.');
      loadData();
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (authLoading || loading) return <div style={{ padding: 40 }}>Loading admin dashboard...</div>;

  if (!user?.is_admin) {
    return (
      <main style={{ padding: 40, maxWidth: 800, margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
        <h1>Admin Access Blocked</h1>
        <p style={{ color: '#666' }}>Only the website owner/admin account can access this panel.</p>
        {message && <div style={{ padding: 12, background: '#fee2e2', border: '1px solid #fecaca', borderRadius: 8 }}>{message}</div>}
      </main>
    );
  }

  return (
    <main style={{ padding: 24, maxWidth: 1200, margin: '0 auto', fontFamily: 'Arial, sans-serif' }}>
      <h1 style={{ marginBottom: 8 }}>Admin Dashboard</h1>
      <p style={{ marginBottom: 24, color: '#666' }}>Manage products, orders, sales and inventory.</p>

      {message && <div style={{ padding: 12, marginBottom: 18, background: '#fff3cd', border: '1px solid #ffe69c', borderRadius: 8 }}>{message}</div>}

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
        <div style={card}><strong>Total Products</strong><h2>{stats.products}</h2></div>
        <div style={card}><strong>Total Orders</strong><h2>{stats.orders}</h2></div>
        <div style={card}><strong>Paid Sales</strong><h2>{money(stats.sales)}</h2></div>
        <div style={card}><strong>Pending Orders</strong><h2>{stats.pending}</h2></div>
      </section>

      <section style={card}>
        <h2>{editingId ? 'Edit Product' : 'Add Product'}</h2>
        <form onSubmit={saveProduct} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <input name="name" placeholder="Product name" value={form.name} onChange={onChange} required style={input} />
          <input name="category" placeholder="Category" value={form.category} onChange={onChange} style={input} />
          <label style={{ ...input, cursor: 'pointer', background: '#f9fafb' }}>
            <strong>Upload Product Image</strong>
            <input type="file" accept="image/*" onChange={onImageChange} style={{ display: 'block', marginTop: 8 }} />
            <span style={{ display: 'block', marginTop: 6, color: '#666', fontSize: 12 }}>{imageName || 'No image selected'}</span>
          </label>
          <input name="mrp" placeholder="Main/MRP Price" type="number" value={form.mrp} onChange={onChange} style={input} />
          <input name="price" placeholder="Discounted Price" type="number" value={form.price} onChange={onChange} required style={input} />
          <input name="discount_percent" placeholder="Discount %" type="number" value={form.discount_percent} onChange={onChange} style={input} />
          <input name="stock" placeholder="Stock" type="number" value={form.stock} onChange={onChange} style={input} />
          <textarea name="description" placeholder="Description" value={form.description} onChange={onChange} required style={{ ...input, minHeight: 90, gridColumn: '1 / -1' }} />
          {form.image_url && <div style={{ gridColumn: '1 / -1' }}><img src={form.image_url} alt="Preview" style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 10, border: '1px solid #ddd' }} /></div>}
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
            <button type="submit" style={button}>{editingId ? 'Update Product' : 'Add Product'}</button>
            {editingId && <button type="button" style={secondaryButton} onClick={() => { setEditingId(null); setForm(emptyProduct); setImageName(''); }}>Cancel</button>}
          </div>
        </form>
      </section>

      <section style={{ ...card, marginTop: 24 }}>
        <h2>Product Listing</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={th}>Image</th><th style={th}>Name</th><th style={th}>MRP</th><th style={th}>Price</th><th style={th}>Discount</th><th style={th}>Stock</th><th style={th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td style={td}>{(p.image_url || p.image) ? <img src={p.image_url || p.image} alt={p.name} style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8 }} /> : '-'}</td>
                  <td style={td}>{p.name}</td>
                  <td style={td}><span style={{ textDecoration: 'line-through', color: '#777' }}>{money(p.mrp || p.original_price || p.price)}</span></td>
                  <td style={td}><strong>{money(p.price || p.sale_price)}</strong></td>
                  <td style={td}>{p.discount_percent || 0}%</td>
                  <td style={td}>{p.stock || 0}</td>
                  <td style={td}>
                    <button style={smallButton} onClick={() => editProduct(p)}>Edit</button>{' '}
                    <button style={dangerButton} onClick={() => deleteProduct(p.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!products.length && <tr><td style={td} colSpan="7">No products found. Add your first product above.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section style={{ ...card, marginTop: 24 }}>
        <h2>Recent Orders</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead><tr><th style={th}>Order</th><th style={th}>Customer</th><th style={th}>Amount</th><th style={th}>Payment/Status</th><th style={th}>Update</th></tr></thead>
            <tbody>
              {orders.slice(0, 20).map((o) => (
                <tr key={o.id}>
                  <td style={td}>#{String(o.id).slice(0, 8)}</td>
                  <td style={td}>{o.customer_name || o.name || o.customer_email || '-'}</td>
                  <td style={td}>{money(o.total_amount || o.total)}</td>
                  <td style={td}>{o.payment_status || o.status || '-'}</td>
                  <td style={td}>
                    <select value={o.status || 'pending'} onChange={(e) => updateOrderStatus(o.id, e.target.value)} style={input}>
                      <option value="pending">Pending</option>
                      <option value="payment_created">Payment Created</option>
                      <option value="paid">Paid</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
              {!orders.length && <tr><td style={td} colSpan="5">No orders yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

const card = { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, padding: 18, boxShadow: '0 8px 22px rgba(0,0,0,0.05)' };
const input = { padding: 12, border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14 };
const button = { padding: '12px 18px', background: '#111827', color: '#fff', border: 0, borderRadius: 8, cursor: 'pointer' };
const secondaryButton = { ...button, background: '#6b7280' };
const smallButton = { padding: '8px 12px', background: '#2563eb', color: '#fff', border: 0, borderRadius: 6, cursor: 'pointer' };
const dangerButton = { padding: '8px 12px', background: '#dc2626', color: '#fff', border: 0, borderRadius: 6, cursor: 'pointer' };
const th = { textAlign: 'left', padding: 10, borderBottom: '1px solid #e5e7eb', background: '#f9fafb' };
const td = { padding: 10, borderBottom: '1px solid #e5e7eb', verticalAlign: 'middle' };
