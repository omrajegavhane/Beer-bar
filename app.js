const products = [
  { id: 1, name: "Heineken Lager", category: "import", price: 6.99, desc: "Crisp Dutch lager with a clean, refreshing finish.", image: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&q=80" },
  { id: 2, name: "Guinness Stout", category: "import", price: 7.99, desc: "Rich Irish stout with a creamy head and roasted malt flavor.", image: "https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=400&q=80" },
  { id: 3, name: "Hop Haze IPA", category: "craft", price: 8.99, desc: "Hazy New England IPA bursting with tropical fruit hops.", image: "https://images.unsplash.com/photo-1571613316887-6f8d5cbf7ef7?w=400&q=80" },
  { id: 4, name: "Midnight Porter", category: "craft", price: 8.49, desc: "Dark and smooth porter with notes of chocolate and coffee.", image: "https://images.unsplash.com/photo-1559526324-593bc073d938?w=400&q=80" },
  { id: 5, name: "Sunset Wheat", category: "local", price: 6.49, desc: "Light and hazy wheat beer with a hint of citrus and spice.", image: "https://images.unsplash.com/photo-1436076863939-06870fe779c2?w=400&q=80" },
  { id: 6, name: "River Pale Ale", category: "local", price: 6.99, desc: "Locally brewed pale ale with a balanced hop bitterness.", image: "https://images.unsplash.com/photo-1567696911980-2eed69a46042?w=400&q=80" },
  { id: 7, name: "Corona Extra", category: "import", price: 6.49, desc: "Light Mexican lager, best served with a wedge of lime.", image: "https://images.unsplash.com/photo-1612528443702-f6741f70a049?w=400&q=80" },
  { id: 8, name: "Barrel Aged Stout", category: "craft", price: 12.99, desc: "Imperial stout aged in bourbon barrels. Rich and complex.", image: "https://images.unsplash.com/photo-1600788886242-5c96aabe3757?w=400&q=80" },
  { id: 9, name: "Golden Pils", category: "best", price: 7.49, desc: "Award-winning pilsner with a crisp, golden pour and floral aroma.", image: "https://images.unsplash.com/photo-1566633806327-68e152aaf26d?w=400&q=80", badge: "⭐ Best Seller" },
  { id: 10, name: "Citrus Burst IPA", category: "best", price: 9.49, desc: "Our most popular IPA — bright citrus notes with a smooth finish.", image: "https://images.unsplash.com/photo-1571613316887-6f8d5cbf7ef7?w=400&q=80", badge: "⭐ Best Seller" },
  { id: 11, name: "Classic Amber Ale", category: "best", price: 7.99, desc: "A crowd favorite. Malty sweetness balanced with earthy hops.", image: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&q=80", badge: "⭐ Best Seller" }
];

const coupons = { HAPPYHOUR: 20, WELCOME10: 10, CHEERS15: 15 };
const TAX_RATE = 0.08;

let cart = [];
let discountPercent = 0;
let currentFilter = 'all';
let orderCounter = 1000;

function renderProducts(list) {
  const grid = document.getElementById('product-grid');
  if (!list.length) {
    grid.innerHTML = '<p style="color:#6a9abf;text-align:center;grid-column:1/-1;padding:40px">No beers found 🍺</p>';
    return;
  }
  grid.innerHTML = list.map(p => `
    <div class="product-card">
      ${p.badge ? `<div class="badge">${p.badge}</div>` : ''}
      <img src="${p.image}" alt="${p.name}" loading="lazy" />
      <div class="product-info">
        <h3>${p.name}</h3>
        <span class="category">${p.category}</span>
        <p class="desc">${p.desc}</p>
        <div class="price">$${p.price.toFixed(2)}</div>
        <button class="add-to-cart" onclick="addToCart(${p.id})">Add to Order</button>
      </div>
    </div>
  `).join('');
}

function filterProducts(category, btn) {
  currentFilter = category;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const filtered = category === 'all' ? products : products.filter(p => p.category === category);
  renderProducts(filtered);
}

function searchBeers(query) {
  const q = query.toLowerCase().trim();
  const filtered = q
    ? products.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q))
    : (currentFilter === 'all' ? products : products.filter(p => p.category === currentFilter));
  renderProducts(filtered);
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);
  if (existing) existing.qty++;
  else cart.push({ ...product, qty: 1 });
  updateCart();
  showToast(`${product.name} added!`);
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  updateCart();
}

function applyCoupon() {
  const code = document.getElementById('coupon-input').value.trim().toUpperCase();
  if (coupons[code]) {
    discountPercent = coupons[code];
    updateCart();
    showToast(`Coupon applied! ${discountPercent}% off`);
  } else {
    showToast('Invalid coupon code');
  }
}

function updateCart() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discountAmt = subtotal * (discountPercent / 100);
  const afterDiscount = subtotal - discountAmt;
  const tax = afterDiscount * TAX_RATE;
  const total = afterDiscount + tax;

  document.getElementById('cart-count').textContent = count;
  document.getElementById('subtotal').textContent = subtotal.toFixed(2);
  document.getElementById('tax-amt').textContent = tax.toFixed(2);
  document.getElementById('cart-total').textContent = total.toFixed(2);

  const discRow = document.getElementById('discount-row');
  if (discountPercent > 0) {
    discRow.style.display = 'flex';
    document.getElementById('discount-amt').textContent = discountAmt.toFixed(2);
  } else {
    discRow.style.display = 'none';
  }

  const cartItems = document.getElementById('cart-items');
  if (!cart.length) {
    cartItems.innerHTML = '<p class="empty-cart">No drinks yet</p>';
    return;
  }
  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" />
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>$${(item.price * item.qty).toFixed(2)}</p>
      </div>
      <div class="cart-item-qty">
        <button onclick="changeQty(${item.id}, -1)">−</button>
        <span>${item.qty}</span>
        <button onclick="changeQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join('');
}

function toggleCart() {
  document.getElementById('cart-sidebar').classList.toggle('open');
  document.getElementById('cart-overlay').classList.toggle('open');
}

function checkout() {
  if (!cart.length) { showToast('No drinks in your order!'); return; }
  generateBill();
}

function generateBill() {
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discountAmt = subtotal * (discountPercent / 100);
  const afterDiscount = subtotal - discountAmt;
  const tax = afterDiscount * TAX_RATE;
  const total = afterDiscount + tax;
  const orderId = `#BB-${++orderCounter}`;
  const now = new Date();
  const dateStr = now.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

  document.getElementById('bill-date').textContent = dateStr;
  document.getElementById('bill-order-id').textContent = `Order ${orderId}`;

  document.getElementById('bill-items').innerHTML = `
    <table class="bill-table">
      <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
      <tbody>
        ${cart.map(i => `
          <tr>
            <td>${i.name}</td>
            <td>${i.qty}</td>
            <td>$${i.price.toFixed(2)}</td>
            <td>$${(i.price * i.qty).toFixed(2)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;

  document.getElementById('bill-totals').innerHTML = `
    <div class="bill-total-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
    ${discountPercent > 0 ? `<div class="bill-total-row discount"><span>Discount (${discountPercent}%)</span><span>-$${discountAmt.toFixed(2)}</span></div>` : ''}
    <div class="bill-total-row"><span>Tax (8%)</span><span>$${tax.toFixed(2)}</span></div>
    <div class="bill-total-row grand"><span>TOTAL</span><span>$${total.toFixed(2)}</span></div>
  `;

  document.getElementById('bill-overlay').style.display = 'block';
  document.getElementById('bill-modal').style.display = 'flex';

  // Clear cart after bill
  cart = [];
  discountPercent = 0;
  document.getElementById('coupon-input').value = '';
  updateCart();
  document.getElementById('cart-sidebar').classList.remove('open');
  document.getElementById('cart-overlay').classList.remove('open');
}

function closeBill() {
  document.getElementById('bill-overlay').style.display = 'none';
  document.getElementById('bill-modal').style.display = 'none';
}

function printBill() {
  window.print();
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

renderProducts(products);
