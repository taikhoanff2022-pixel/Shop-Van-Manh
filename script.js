class ShoppingCart {
    constructor() {
        this.cart = JSON.parse(localStorage.getItem('vanmanh_cart')) || [];
        this.updateCartDisplay();
        this.bindEvents();
    }

    bindEvents() {
        // Add to cart
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const product = e.target.closest('.product');
                this.addToCart({
                    id: product.dataset.id,
                    name: product.dataset.name,
                    price: parseInt(product.dataset.price)
                });
            });
        });

        // View cart
        document.getElementById('view-cart').addEventListener('click', () => {
            this.showCart();
        });

        // Close modals
        document.querySelectorAll('.close').forEach(close => {
            close.addEventListener('click', (e) => {
                e.target.closest('.modal').style.display = 'none';
            });
        });

        // Checkout
        document.getElementById('checkout').addEventListener('click', () => {
            if (this.cart.length === 0) {
                alert('Giỏ hàng trống!');
                return;
            }
            document.getElementById('cart-modal').style.display = 'none';
            document.getElementById('checkout-modal').style.display = 'block';
        });

        // Checkout form
        document.getElementById('checkout-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.processPurchase();
        });

        // Close checkout on outside click
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    addToCart(product) {
        const existing = this.cart.find(item => item.id === product.id);
        if (existing) {
            existing.quantity += 1;
        } else {
            product.quantity = 1;
            this.cart.push(product);
        }
        localStorage.setItem('vanmanh_cart', JSON.stringify(this.cart));
        this.updateCartDisplay();
        this.showNotification(`${product.name} đã được thêm vào giỏ hàng!`);
    }

    removeFromCart(id) {
        this.cart = this.cart.filter(item => item.id !== id);
        localStorage.setItem('vanmanh_cart', JSON.stringify(this.cart));
        this.renderCartItems();
        this.updateCartDisplay();
    }

    updateQuantity(id, change) {
        const item = this.cart.find(item => item.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                this.removeFromCart(id);
            } else {
                localStorage.setItem('vanmanh_cart', JSON.stringify(this.cart));
                this.renderCartItems();
                this.updateCartDisplay();
            }
        }
    }

    getTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    updateCartDisplay() {
        document.getElementById('cart-count').textContent = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        document.getElementById('cart-total').textContent = this.formatPrice(this.getTotal());
        document.getElementById('modal-total').textContent = this.formatPrice(this.getTotal());
    }

    renderCartItems() {
        const container = document.getElementById('cart-items');
        if (this.cart.length === 0) {
            container.innerHTML = '<p>Giỏ hàng trống</p>';
            return;
        }

        container.innerHTML = this.cart.map(item => `
            <div class="cart-item">
                <span>${item.name} - ${this.formatPrice(item.price)}</span>
                <div>
                    <button onclick="cart.updateQuantity('${item.id}', -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="cart.updateQuantity('${item.id}', 1)">+</button>
                    <button onclick="cart.removeFromCart('${item.id}')" style="background:#e74c3c;">Xóa</button>
                </div>
            </div>
        `).join('');
    }

    showCart() {
        this.renderCartItems();
        document.getElementById('cart-modal').style.display = 'block';
    }

    processPurchase() {
        const form = document.getElementById('checkout-form');
        const formData = new FormData(form);
        const order = {
            items: [...this.cart],
            total: this.getTotal(),
            customer: {
                name: formData.get('name') || form.querySelector('input[type="text"]').value,
                email: formData.get('email') || form.querySelector('input[type="email"]').value,
                phone: formData.get('phone') || form.querySelector('input[type="tel"]').value,
                address: formData.get('address') || form.querySelector('textarea').value
            },
            date: new Date().toLocaleString('vi-VN')
        };

        // Simulate purchase processing
        alert(`Cảm ơn ${order.customer.name}!\nĐơn hàng của bạn đã được xác nhận.\nTổng tiền: ${this.formatPrice(order.total)}\nChúng tôi sẽ giao hàng đến ${order.customer.address}`);
        
        // Clear cart
        this.cart = [];
        localStorage.removeItem('vanmanh_cart');
        this.updateCartDisplay();
        document.getElementById('checkout-modal').style.display = 'none';
        form.reset();
    }

    formatPrice(price) {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    }

    showNotification(message) {
        // Simple notification
        const notif = document.createElement('div');
        notif.style.cssText = 'position:fixed;top:20px;right:20px;background:#27ae60;color:white;padding:1rem;border-radius:5px;z-index:1001;';
        notif.textContent = message;
        document.body.appendChild(notif);
        setTimeout(() => notif.remove(), 3000);
    }
}

// Initialize cart
const cart = new ShoppingCart();
