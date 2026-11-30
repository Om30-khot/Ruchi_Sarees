import { useEffect, useState } from 'react';
import './App.css';
import { db } from './firebase';
import {
  ADMIN_PIN,
  STORE_WHATSAPP,
  STORE_UPI_ID,
  FALLBACK_IMAGE,
  SAMPLE_SAREES,
  compressImageFile
} from './storeData';
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp
} from 'firebase/firestore';

function App() {
  const [sarees, setSarees] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [isAdmin, setIsAdmin] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');

  const [name, setName] = useState('');
  const [fabric, setFabric] = useState('');
  const [category, setCategory] = useState('Silk');
  const [color, setColor] = useState('');
  const [lengthBlouse, setLengthBlouse] = useState('6.3m (Includes Blouse Piece)');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('');
  const [sareePhoto, setSareePhoto] = useState('');

  

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI / GPay / PhonePe');

  useEffect(() => {
    const loadStoreData = async () => {
      try {
        const sareeSnap = await getDocs(collection(db, 'sarees'));
        setSarees(sareeSnap.docs.map((d) => ({ id: d.id, ...d.data() })));

        const orderSnap = await getDocs(collection(db, 'orders'));
        setOrders(orderSnap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error('Error loading store data:', err);
      }
    };
    loadStoreData();
  }, []);

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (pinInput === ADMIN_PIN) {
      setIsAdmin(true);
      setShowPinModal(false);
      setPinInput('');
    } else {
      alert('Incorrect Admin PIN');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    setIsFormOpen(false);
    setShowOrders(false);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.item(0);
    if (!file) return;
    try {
      const compressedDataUrl = await compressImageFile(file);
      setSareePhoto(compressedDataUrl);

    } catch (err) {
      console.error('Image error:', err);
      alert('Could not read that image file.');
    }
  };

  const handleAddSaree = async (e) => {
    e.preventDefault();
    if (!name.trim() || !cost) {
      alert('Please enter Saree Name and Price.');
      return;
    }
    try {
      const newSaree = {
        name: name.trim(),
        fabric: fabric.trim() || 'Handloom Silk',
        category,
        color: color.trim() || 'Traditional',
        lengthBlouse: lengthBlouse.trim() || '6.3m (Includes Blouse Piece)',
        description: description.trim() || 'Handcrafted heritage saree with rich zari detailing.',
        price: Number(cost),
        image: sareePhoto || FALLBACK_IMAGE,

        createdAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, 'sarees'), newSaree);
      setSarees((prev) => [...prev, { id: docRef.id, ...newSaree }]);

      setName('');
      setFabric('');
      setCategory('Silk');
      setColor('');
      setLengthBlouse('6.3m (Includes Blouse Piece)');
      setDescription('');
      setCost('');
      setSareePhoto('');

      setIsFormOpen(false);
      alert('New saree added to Ruchi Sarees!');
    } catch (err) {
      console.error('Error saving saree:', err);
      alert('Failed to save saree.');
    }
  };

  const handleDeleteSaree = async (id) => {
    if (String(id).startsWith('sample-')) return;
    try {
      await deleteDoc(doc(db, 'sarees', id));
      setSarees((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error('Error deleting saree:', err);
    }
  };
  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      alert('Your bag is empty.');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !customerAddress.trim()) {
      alert('Please enter your Full Name, Phone Number, and Delivery Address.');
      return;
    }

    const totalAmount = cart.reduce((sum, item) => sum + Number(item.price), 0);

    const lines = cart
      .map((item, i) => (i + 1) + '. ' + item.name + ' - Rs. ' + Number(item.price).toLocaleString('en-IN'))
      .join('\n');

    const rawText =
      'Hello Ruchi Sarees! Order Details:\n\n' +
      lines +
      '\n\nTotal: Rs. ' +
      totalAmount.toLocaleString('en-IN') +
      '\nPayment Mode: ' +
      paymentMethod +
      '\nName: ' +
      customerName +
      '\nPhone: ' +
      customerPhone +
      '\nAddress: ' +
      customerAddress;

    const waHost = 'api.' + 'whatsapp.com';
const waUrl = new URL('https://' + waHost);
waUrl.pathname = '/send';
waUrl.searchParams.set('phone', STORE_WHATSAPP);
waUrl.searchParams.set('text', rawText);

window.open(waUrl.toString(), '_blank');




    

    try {
      const orderData = {
        customerName: String(customerName),
        customerPhone: String(customerPhone),
        customerAddress: String(customerAddress),
        paymentMethod: String(paymentMethod),
        items: cart.map((item) => ({ name: String(item.name), price: Number(item.price) })),
        total: Number(totalAmount),
        createdAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, 'orders'), orderData);
      setOrders((prev) => [...prev, { id: docRef.id, ...orderData }]);
    } catch (err) {
      console.error('Firestore save note:', err);
    }

    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setIsBagOpen(false);
  };

  const activeCatalog = [...SAMPLE_SAREES, ...sarees];

  const displayedSarees =
    selectedCategory === 'All'
      ? activeCatalog
      : activeCatalog.filter((s) => (s.category || 'Silk').toLowerCase() === selectedCategory.toLowerCase());

  const totalBagPrice = cart.reduce((sum, item) => sum + Number(item.price), 0);
  const upiLink =
    'upi://pay?pa=' +
    STORE_UPI_ID +
    '&pn=Ruchi%20Sarees&am=' +
    totalBagPrice +
    '&cu=INR';

  return (
    <div className="ruchi-app">
      <header className="navbar">
        <div className="logo" onClick={() => setSelectedCategory('All')} style={{ cursor: 'pointer' }}>
          RUCHI SAREES
        </div>
        <nav className="nav-links">
          {['All', 'Silk', 'Bridal', 'Festive'].map((cat) => (
            <a
              key={cat}
              href="#collections"
              className={selectedCategory === cat ? 'active-link' : ''}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat === 'All' ? 'Collections' : cat}
            </a>
          ))}
        </nav>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {isAdmin ? (
            <button type="button" className="admin-pill-btn active" onClick={handleAdminLogout}>
              Exit Admin
            </button>
          ) : (
            <button type="button" className="admin-pill-btn" onClick={() => setShowPinModal(true)}>
              Admin
            </button>
          )}
          <button type="button" className="cart-btn" onClick={() => setIsBagOpen(true)}>
            Bag ({cart.length})
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <h1>Timeless Grace Woven in Every Thread</h1>
          <p>Discover handcrafted Banarasi, Kanjeevaram, and festive sarees curated for elegance.</p>
          <a href="#collections" className="primary-btn" onClick={() => setSelectedCategory('All')}>
            Explore Collection
          </a>
        </div>
      </section>

      <main id="collections" className="catalog">
        <div className="catalog-top-bar">
          <h2>{selectedCategory === 'All' ? 'Signature Collection' : selectedCategory + ' Collection'}</h2>
          {isAdmin && (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button type="button" className="admin-pill-btn" onClick={() => setShowOrders(!showOrders)}>
                {showOrders ? 'Hide Orders' : 'Orders (' + orders.length + ')'}
              </button>
              <button type="button" className="primary-btn" onClick={() => setIsFormOpen(!isFormOpen)}>
                {isFormOpen ? 'Close Form' : '+ Add New Saree'}
              </button>
            </div>
          )}
        </div>

        {isAdmin && showOrders && (
          <div className="add-saree-box">
            <h3>Customer Orders ({orders.length})</h3>
            {orders.length === 0 ? (
              <p>No customer orders yet.</p>
            ) : (
              orders.map((ord) => (
                <div key={ord.id} style={{ padding: '10px 0', borderBottom: '1px solid #eee' }}>
                  <strong>{ord.customerName}</strong> ({ord.customerPhone}) - <strong>Rs. {Number(ord.total).toLocaleString('en-IN')}</strong>
                  <p style={{ fontSize: '0.85rem', color: '#6b1d2f' }}>Payment: {ord.paymentMethod || 'WhatsApp Order'}</p>
                  <p style={{ fontSize: '0.9rem', color: '#555' }}>Address: {ord.customerAddress}</p>
                </div>
              ))
            )}
          </div>
        )}

        {isAdmin && isFormOpen && (
          <form className="add-saree-box" onSubmit={handleAddSaree}>
            <h3>Add New Saree & Details</h3>
            <div className="form-grid">
              <input type="text" placeholder="Saree Name * (e.g., Yeola Paithani Silk)" value={name} onChange={(e) => setName(e.target.value)} required />
              <input type="text" placeholder="Fabric & Weave (e.g., Pure Katan Silk)" value={fabric} onChange={(e) => setFabric(e.target.value)} />
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Silk">Silk</option>
                <option value="Bridal">Bridal</option>
                <option value="Festive">Festive</option>
              </select>
              <input type="text" placeholder="Color (e.g., Crimson & Gold)" value={color} onChange={(e) => setColor(e.target.value)} />
              <input type="text" placeholder="Length & Blouse (e.g., 6.3m with Blouse)" value={lengthBlouse} onChange={(e) => setLengthBlouse(e.target.value)} />
              <input type="number" placeholder="Price in Rs. *" value={cost} onChange={(e) => setCost(e.target.value)} required />
              <input type="text" placeholder="Description (e.g., Handwoven zari border)" value={description} onChange={(e) => setDescription(e.target.value)} />
              <label className="file-upload-label">
                <span>Upload Saree Photo:</span>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} />
              </label>
            </div>
            {sareePhoto && <img src={sareePhoto} alt="Preview" className="photo-preview" />}

            <div>
              <button type="submit" className="primary-btn" style={{ marginTop: '14px' }}>
                Save Saree to Store
              </button>
            </div>
          </form>
        )}
        <div className="saree-grid">
          {displayedSarees.map((saree) => (
            <div key={saree.id} className="saree-card">
              <img src={saree.image || FALLBACK_IMAGE} alt={saree.name} />
              <div className="saree-info">
                <span className="fabric-tag">{saree.fabric} - {saree.category || 'Silk'}</span>
                <h3>{saree.name}</h3>
                {saree.color && (
                  <p className="saree-meta">
                    Color: <strong>{saree.color}</strong> | {saree.lengthBlouse || '6.3m with Blouse'}
                  </p>
                )}
                {saree.description && <p className="saree-desc">{saree.description}</p>}
                <p className="price">Rs. {Number(saree.price).toLocaleString('en-IN')}</p>
                <div className="card-actions">
                  <button type="button" className="add-btn" onClick={() => setCart((prev) => [...prev, saree])}>
                    Add to Bag
                  </button>
                  {isAdmin && !String(saree.id).startsWith('sample-') && (
                    <button type="button" className="delete-btn" onClick={() => handleDeleteSaree(saree.id)}>
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {showPinModal && (
        <div className="bag-overlay" style={{ justifyContent: 'center', alignItems: 'center' }} onClick={() => setShowPinModal(false)}>
          <form className="add-saree-box" style={{ width: '340px', margin: '0' }} onClick={(e) => e.stopPropagation()} onSubmit={handleAdminLogin}>
            <h3>Owner Admin Access</h3>
            <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '12px' }}>
              Enter your store Admin PIN to add or manage sarees.
            </p>
            <input
              type="password"
              placeholder="Enter Admin PIN"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              style={{ width: '100%', padding: '10px', marginBottom: '12px', border: '1px solid #ccc', borderRadius: '4px' }}
              autoFocus
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="submit" className="primary-btn" style={{ flex: 1 }}>Unlock</button>
              <button type="button" className="delete-btn" onClick={() => setShowPinModal(false)}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {isBagOpen && (
        <div className="bag-overlay" onClick={() => setIsBagOpen(false)}>
          <div className="bag-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="bag-header">
              <h3>Your Bag ({cart.length})</h3>
              <button type="button" className="close-bag-btn" onClick={() => setIsBagOpen(false)}>X</button>
            </div>
            {cart.length === 0 ? (
              <p className="empty-bag-msg">Your shopping bag is empty.</p>
            ) : (
              <>
                <div className="bag-items-list">
                  {cart.map((item, idx) => (
                    <div key={idx} className="bag-item-row">
                      <div>
                        <strong>{item.name}</strong>
                        <p>Rs. {Number(item.price).toLocaleString('en-IN')}</p>
                      </div>
                      <button type="button" className="remove-item-btn" onClick={() => setCart((prev) => prev.filter((_, i) => i !== idx))}>
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="bag-total-row">
                  <span>Total:</span>
                  <strong>Rs. {totalBagPrice.toLocaleString('en-IN')}</strong>
                </div>

                <div className="checkout-form">
                  <h4>1. Delivery Details</h4>
                  <input type="text" placeholder="Full Name *" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
                  <input type="tel" placeholder="Phone / WhatsApp *" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
                  <textarea placeholder="Delivery Address *" rows="2" value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} />

                  <h4 style={{ marginTop: '6px' }}>2. Payment Option</h4>
                  <div className="payment-options-group">
                    <label
                      className={paymentMethod === 'UPI / GPay / PhonePe' ? 'payment-option-card selected' : 'payment-option-card'}
                      onClick={() => setPaymentMethod('UPI / GPay / PhonePe')}
                    >
                      <input type="radio" name="pay" checked={paymentMethod === 'UPI / GPay / PhonePe'} readOnly />
                      <span>UPI / GPay / PhonePe</span>
                    </label>

                    <label
                      className={paymentMethod === 'Cash on Delivery' ? 'payment-option-card selected' : 'payment-option-card'}
                      onClick={() => setPaymentMethod('Cash on Delivery')}
                    >
                      <input type="radio" name="pay" checked={paymentMethod === 'Cash on Delivery'} readOnly />
                      <span>Cash on Delivery (COD)</span>
                    </label>
                  </div>

                  {paymentMethod === 'UPI / GPay / PhonePe' && (
                    <div className="upi-box">
                      <p style={{ fontSize: '0.85rem', marginBottom: '8px' }}>
                        Scan QR or Pay <strong>Rs. {totalBagPrice.toLocaleString('en-IN')}</strong> to:
                      </p>
                                            <img
                        src="/images/upi-qr.jpg"
                        alt="Scan UPI QR Code"
                        style={{ width: '150px', height: '150px', margin: '0 auto 8px', display: 'block', borderRadius: '6px', objectFit: 'contain' }}
                      />

                      <div style={{ fontWeight: 'bold', color: '#6b1d2f', marginBottom: '8px' }}>{STORE_UPI_ID}</div>
                      <button
                        type="button"
                        className="admin-pill-btn"
                        onClick={() => {
                          navigator.clipboard.writeText(STORE_UPI_ID);
                          alert('Copied UPI ID: ' + STORE_UPI_ID);
                        }}
                      >
                        Copy UPI ID
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handlePlaceOrder}
                    className="primary-btn"
                    style={{ width: '100%', marginTop: '10px', cursor: 'pointer' }}
                  >
                    Place Order via WhatsApp
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <footer className="footer">
        <p>© 2026 Ruchi Sarees. Handcrafted Heritage & Bridal Elegance.</p>
      </footer>
    </div>
  );
}

export default App;
