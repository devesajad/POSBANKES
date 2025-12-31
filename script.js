if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js')
    .then(() => console.log('Service Worker Registered - التطبيق جاهز للعمل بدون إنترنت'))
    .catch((err) => console.log('SW Registration Failed', err));
}
let products = JSON.parse(localStorage.getItem('products_final')) || [];
let sales = JSON.parse(localStorage.getItem('sales_final')) || [];
let cart = [];
let myChart = null;

const formatDinar = (num) => new Intl.NumberFormat('ar-IQ').format(num) + " د.ع";

// تفعيل التبويبات
function showTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabId).classList.add('active');
    document.querySelector(`button[onclick="showTab('${tabId}')"]`).classList.add('active');

    if (tabId === 'reports-tab') {
        initChart();
        updateStats();
    }
}
// دالة حذف المنتج من المخزن
function deleteProduct(id, event) {
    // منع الضغط على البطاقة من إضافة المنتج للسلة عند الضغط على زر الحذف
    event.stopPropagation();

    if (confirm("هل أنت متأكد من حذف هذا المنتج نهائياً من المخزن؟")) {
        // تصفية المصفوفة وحذف المنتج الذي يحمل هذا المعرف
        products = products.filter(p => p.id !== id);
        
        // تحديث البيانات في الذاكرة المحلية وإعادة عرض المنتجات
        saveData();
        renderProducts();
        
        // إظهار تنبيه بسيط
        alert("تم حذف المنتج بنجاح");
    }
}

function addProduct() {
    const name = document.getElementById('pName').value;
    const price = parseFloat(document.getElementById('pPrice').value);
    const stock = parseInt(document.getElementById('pStock').value);

    if (name && price > 0) {
        products.push({ id: Date.now(), name, price, stock });
        saveData();
        renderProducts();
        clearInputs();
    }
}

function renderProducts() {
    const grid = document.getElementById('productsDisplay');
    const search = document.getElementById('searchInput').value.toLowerCase();
    
    grid.innerHTML = products.filter(p => p.name.toLowerCase().includes(search)).map(p => `
        <div class="product-item" onclick="addToCart(${p.id})">
            <button class="delete-product-btn" onclick="deleteProduct(${p.id}, event)">🗑️</button>
            
            <div style="font-size: 2rem; margin-bottom: 10px;">📦</div>
            <strong>${p.name}</strong>
            <div style="color:var(--primary); font-weight:bold; margin: 5px 0;">${formatDinar(p.price)}</div>
            <small>المتوفر: ${p.stock}</small>
        </div>
    `).join('');
}
function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product || product.stock <= 0) return alert("الكمية غير كافية!");

    const item = cart.find(c => c.id === id);
    if (item) item.qty++; else cart.push({...product, qty: 1});
    renderCart();
}

function renderCart() {
    const total = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);
    document.getElementById('totalPrice').innerText = formatDinar(total);
    document.getElementById('cartBody').innerHTML = cart.map(i => `
        <div class="cart-row">
            <span>${i.name} (x${i.qty})</span>
            <span>${formatDinar(i.price * i.qty)}</span>
        </div>
    `).join('');
}

function confirmAndPrint() {
    if (cart.length === 0) return;
    const total = cart.reduce((sum, i) => sum + (i.price * i.qty), 0);

    // تسجيل البيع
    sales.push({ date: new Date().toLocaleDateString('ar-IQ'), amount: total });
    
    // تحديث المخزن
    cart.forEach(item => {
        const p = products.find(prod => prod.id === item.id);
        if (p) p.stock -= item.qty;
    });

    saveData();
    window.print();
    cart = [];
    renderCart();
    renderProducts();
}

function updateStats() {
    const totalRev = sales.reduce((sum, s) => sum + s.amount, 0);
    document.getElementById('statRev').innerText = formatDinar(totalRev);
    document.getElementById('statCount').innerText = sales.length;
}

function initChart() {
    const ctx = document.getElementById('salesChart').getContext('2d');
    if (myChart) myChart.destroy();
    
    myChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: sales.map(s => s.date).slice(-7), // آخر 7 مبيعات
            datasets: [{
                label: 'المبيعات اليومية',
                data: sales.map(s => s.amount).slice(-7),
                backgroundColor: '#4361ee'
            }]
        }
    });
}

function saveData() {
    localStorage.setItem('products_final', JSON.stringify(products));
    localStorage.setItem('sales_final', JSON.stringify(sales));
}

function clearInputs() {
    document.getElementById('pName').value = '';
    document.getElementById('pPrice').value = '';
    document.getElementById('pStock').value = '';
}

function toggleDarkMode() { document.body.classList.toggle('dark-mode'); }

// اختصار F8
window.addEventListener('keydown', (e) => { if(e.key === 'F8') confirmAndPrint(); });

renderProducts();