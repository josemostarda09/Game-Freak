// Configuração da API Flask
const API_BASE_URL = 'http://localhost:5000/api';

// Estado do carrinho
let cart = [];

// Elementos DOM
const featuredProductsEl = document.getElementById('featuredProducts');
const recommendedProductsEl = document.getElementById('recommendedProducts');
const recommendationTextEl = document.getElementById('recommendationText');
const cartIconEl = document.getElementById('cartIcon');
const cartCountEl = document.getElementById('cartCount');
const cartSidebarEl = document.getElementById('cartSidebar');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const closeCartEl = document.getElementById('closeCart');
const overlayEl = document.getElementById('overlay');
const refreshRecommendationsBtn = document.getElementById('refreshRecommendations');
const checkoutBtn = document.getElementById('checkoutBtn');

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    console.log('GAME-Freak inicializado');
    loadFeaturedProducts();
    loadRecommendations();
    loadCartFromStorage();
    setupEventListeners();
});

// Carregar produtos em destaque da API
async function loadFeaturedProducts() {
    try {
        showLoading(featuredProductsEl);
        
        const response = await fetch(`${API_BASE_URL}/products/featured`);
        
        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }
        
        const products = await response.json();
        
        featuredProductsEl.innerHTML = '';
        products.forEach(product => {
            const productCard = createProductCard(product);
            featuredProductsEl.appendChild(productCard);
        });
    } catch (error) {
        console.error('Erro ao carregar produtos:', error);
        showError(featuredProductsEl, 'Erro ao carregar produtos. Verifique se a API Flask está rodando.');
    }
}

// Carregar recomendações da API
async function loadRecommendations() {
    try {
        showLoading(recommendedProductsEl);
        
        // Simular um ID de usuário (em um sistema real, isso viria da autenticação)
        const userId = 1;
        const response = await fetch(`${API_BASE_URL}/recommendations/${userId}`);
        
        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        
        recommendationTextEl.textContent = data.message;
        
        recommendedProductsEl.innerHTML = '';
        data.recommendations.forEach(product => {
            const productCard = createProductCard(product);
            recommendedProductsEl.appendChild(productCard);
        });
    } catch (error) {
        console.error('Erro ao carregar recomendações:', error);
        showError(recommendedProductsEl, 'Erro ao carregar recomendações. Usando dados locais...');
        loadLocalRecommendations();
    }
}

// Carregar recomendações locais em caso de falha na API
function loadLocalRecommendations() {
    const localProducts = [
        { id: 1, name: "Pikachu VMAX", type: "Elétrico", price: 89.90 },
        { id: 3, name: "Blastoise V", type: "Água", price: 69.90 },
        { id: 5, name: "Gyarados", type: "Água", price: 29.90 },
        { id: 7, name: "Gardevoir", type: "Fada", price: 49.90 }
    ];
    
    recommendationTextEl.textContent = "Recomendações baseadas em cartas populares:";
    
    recommendedProductsEl.innerHTML = '';
    localProducts.forEach(product => {
        const productCard = createProductCard(product);
        recommendedProductsEl.appendChild(productCard);
    });
}

// Criar card de produto
function createProductCard(product) {
    const cardEl = document.createElement('div');
    cardEl.className = 'product-card';
    
    // Cor baseada no tipo do Pokémon
    const typeColors = {
        'Elétrico': '#FFCB05',
        'Fogo': '#E3350D',
        'Água': '#3D7DCA',
        'Psíquico': '#75515E',
        'Lutador': '#C12239',
        'Fada': '#EF9FBC',
        'Fantasma': '#705898'
    };
    
    const bgColor = typeColors[product.type] || '#3D7DCA';
    
    cardEl.innerHTML = `
        <div class="product-image">
            <img src="${product.image_url || `https://via.placeholder.com/200x280/${bgColor.replace('#', '')}/ffffff?text=${product.name.split(' ')[0]}`}" alt="${product.name}">
        </div>
        <div class="product-info">
            <div class="product-name">${product.name}</div>
            <div class="product-type">Tipo: ${product.type}</div>
            <div class="product-price">R$ ${product.price.toFixed(2)}</div>
            <button class="btn add-to-cart" data-id="${product.id}">Adicionar ao Carrinho</button>
        </div>
    `;
    
    return cardEl;
}

// Configurar event listeners
function setupEventListeners() {
    // Abrir/fechar carrinho
    cartIconEl.addEventListener('click', () => {
        cartSidebarEl.classList.add('active');
        overlayEl.classList.add('active');
        renderCartItems();
    });
    
    closeCartEl.addEventListener('click', () => {
        cartSidebarEl.classList.remove('active');
        overlayEl.classList.remove('active');
    });
    
    overlayEl.addEventListener('click', () => {
        cartSidebarEl.classList.remove('active');
        overlayEl.classList.remove('active');
    });
    
    // Atualizar recomendações
    refreshRecommendationsBtn.addEventListener('click', () => {
        refreshRecommendationsBtn.textContent = 'Atualizando...';
        refreshRecommendationsBtn.disabled = true;
        
        loadRecommendations().finally(() => {
            refreshRecommendationsBtn.textContent = 'Atualizar Recomendações';
            refreshRecommendationsBtn.disabled = false;
        });
    });
    
    // Finalizar compra
    checkoutBtn.addEventListener('click', processCheckout);
    
    // Delegar evento para botões "Adicionar ao Carrinho"
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart')) {
            const productId = parseInt(e.target.getAttribute('data-id'));
            addToCart(productId);
        }
    });
}

// Adicionar produto ao carrinho
async function addToCart(productId) {
    try {
        // Buscar informações completas do produto
        const response = await fetch(`${API_BASE_URL}/products/${productId}`);
        
        if (!response.ok) {
            throw new Error('Produto não encontrado na API');
        }
        
        const product = await response.json();
        
        if (product) {
            const existingItem = cart.find(item => item.id === productId);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image_url,
                    quantity: 1
                });
            }
            
            updateCartUI();
            saveCartToStorage();
            
            // Feedback visual
            showAddToCartFeedback(productId);
        }
    } catch (error) {
        console.error('Erro ao adicionar produto ao carrinho:', error);
        
        // Fallback: usar dados locais se a API falhar
        const localProducts = {
            1: { id: 1, name: "Pikachu VMAX", price: 89.90 },
            2: { id: 2, name: "Charizard GX", price: 149.90 },
            3: { id: 3, name: "Blastoise V", price: 69.90 },
            4: { id: 4, name: "Mewtwo EX", price: 59.90 },
            5: { id: 5, name: "Gyarados", price: 29.90 },
            6: { id: 6, name: "Lucario", price: 39.90 },
            7: { id: 7, name: "Gardevoir", price: 49.90 },
            8: { id: 8, name: "Gengar", price: 79.90 }
        };
        
        const product = localProducts[productId];
        if (product) {
            const existingItem = cart.find(item => item.id === productId);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    ...product,
                    quantity: 1
                });
            }
            
            updateCartUI();
            saveCartToStorage();
            showAddToCartFeedback(productId);
        } else {
            alert('Erro ao adicionar produto ao carrinho');
        }
    }
}

// Feedback visual ao adicionar ao carrinho
function showAddToCartFeedback(productId) {
    const btn = document.querySelector(`.add-to-cart[data-id="${productId}"]`);
    const originalText = btn.textContent;
    btn.textContent = "Adicionado!";
    btn.style.backgroundColor = "#4CAF50";
    
    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.backgroundColor = "";
    }, 1500);
}

// Processar finalização de compra
async function processCheckout() {
    if (cart.length === 0) {
        alert('Seu carrinho está vazio!');
        return;
    }
    
    try {
        const orderData = {
            items: cart,
            total: cart.reduce((total, item) => total + (item.price * item.quantity), 0)
        };
        
        checkoutBtn.textContent = 'Processando...';
        checkoutBtn.disabled = true;
        
        const response = await fetch(`${API_BASE_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });
        
        if (response.ok) {
            const result = await response.json();
            alert(`Compra realizada com sucesso! Pedido #${result.order_id}`);
            cart = [];
            updateCartUI();
            saveCartToStorage();
            cartSidebarEl.classList.remove('active');
            overlayEl.classList.remove('active');
        } else {
            throw new Error('Erro ao processar pedido');
        }
    } catch (error) {
        console.error('Erro ao finalizar compra:', error);
        alert('Erro ao processar sua compra. Tente novamente.');
    } finally {
        checkoutBtn.textContent = 'Finalizar Compra';
        checkoutBtn.disabled = false;
    }
}

// Atualizar interface do carrinho
function updateCartUI() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCountEl.textContent = totalItems;
    
    if (cartSidebarEl.classList.contains('active')) {
        renderCartItems();
    }
}

// Renderizar itens do carrinho
function renderCartItems() {
    cartItemsEl.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p style="text-align: center; padding: 2rem;">Seu carrinho está vazio.</p>';
        cartTotalEl.textContent = '0.00';
        return;
    }
    
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItemEl = document.createElement('div');
        cartItemEl.className = 'cart-item';
        
        cartItemEl.innerHTML = `
            <div class="cart-item-image">
                <img src="${item.image || `https://via.placeholder.com/60x84/3d7dca/ffffff?text=${item.name.split(' ')[0]}`}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">R$ ${item.price.toFixed(2)} x ${item.quantity}</div>
                <div class="cart-item-total">R$ ${itemTotal.toFixed(2)}</div>
            </div>
        `;
        
        cartItemsEl.appendChild(cartItemEl);
    });
    
    cartTotalEl.textContent = total.toFixed(2);
}

// Salvar carrinho no localStorage
function saveCartToStorage() {
    localStorage.setItem('gamefreak_cart', JSON.stringify(cart));
}

// Carregar carrinho do localStorage
function loadCartFromStorage() {
    const savedCart = localStorage.getItem('gamefreak_cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCartUI();
    }
}

// Mostrar loading
function showLoading(element) {
    element.innerHTML = '<div class="loading">Carregando...</div>';
}

// Mostrar erro
function showError(element, message) {
    element.innerHTML = `<div class="error-message">${message}</div>`;
}

// Exportar funções para uso global (se necessário)
window.GameFreak = {
    addToCart,
    loadRecommendations,
    updateCartUI
};