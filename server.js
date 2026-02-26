require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY;

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Allow CORS for local dev
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, X-API-Key');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});

// ─── API Key Authentication Middleware ──────────────────────────────────────
// Protects all /api/* routes — pass key via 'X-API-Key' header or '?api_key=' query param
app.use('/api', (req, res, next) => {
    const key = req.headers['x-api-key'] || req.query.api_key;
    if (!key) {
        return res.status(401).json({ error: 'API key required. Pass it in the X-API-Key header.' });
    }
    if (key !== API_KEY) {
        return res.status(403).json({ error: 'Invalid API key.' });
    }
    next();
});

// ─── Menu Data ─────────────────────────────────────────────────────────────
const menuData = {
    breakfast: [
        { id: 1, name: "Masala Dosa", price: 40, image: "https://images.unsplash.com/photo-1630383249896-424e482df921?w=400&h=300&fit=crop", tags: ["veg"], cal: 220, desc: "Crispy rice crepe with spiced potato filling" },
        { id: 2, name: "Poha", price: 25, image: "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=400&h=300&fit=crop", tags: ["veg", "healthy"], cal: 180, desc: "Flattened rice with peanuts & herbs" },
        { id: 3, name: "Egg Sandwich", price: 35, image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=300&fit=crop", tags: [], cal: 280, desc: "Toasted bread with spiced egg filling" },
        { id: 4, name: "Idli Sambar", price: 30, image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=400&h=300&fit=crop", tags: ["veg", "healthy"], cal: 150, desc: "Steamed rice cakes with lentil soup" },
        { id: 5, name: "Paratha & Curd", price: 35, image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=300&fit=crop", tags: ["veg"], cal: 320, desc: "Whole wheat flatbread with fresh curd" },
        { id: 6, name: "Fruit Bowl", price: 45, image: "https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=400&h=300&fit=crop", tags: ["veg", "vegan", "healthy"], cal: 120, desc: "Seasonal fresh fruit medley" },
        { id: 7, name: "Upma", price: 25, image: "https://images.unsplash.com/photo-1567337710282-00832b415979?w=400&h=300&fit=crop", tags: ["veg", "healthy"], cal: 200, desc: "Semolina porridge with vegetables" },
        { id: 8, name: "Omelette & Toast", price: 40, image: "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400&h=300&fit=crop", tags: [], cal: 310, desc: "Fluffy omelette with buttered toast" },
        { id: 9, name: "Smoothie Bowl", price: 60, image: "https://images.unsplash.com/photo-1590301157890-4810ed352733?w=400&h=300&fit=crop", tags: ["veg", "vegan", "healthy"], cal: 190, desc: "Blended fruits with granola toppings" },
        { id: 10, name: "Veg Sandwich", price: 30, image: "https://images.unsplash.com/photo-1528736235302-52922df5c122?w=400&h=300&fit=crop", tags: ["veg"], cal: 240, desc: "Grilled sandwich with fresh veggies" }
    ],
    lunch: [
        { id: 11, name: "Veg Thali", price: 60, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop", tags: ["veg"], cal: 550, desc: "Rice, roti, dal, sabzi & salad" },
        { id: 12, name: "Chicken Biryani", price: 80, image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&h=300&fit=crop", tags: [], cal: 650, desc: "Fragrant basmati rice with spiced chicken" },
        { id: 13, name: "Paneer Wrap", price: 55, image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=400&h=300&fit=crop", tags: ["veg"], cal: 420, desc: "Grilled paneer in a whole wheat tortilla" },
        { id: 14, name: "Rajma Chawal", price: 50, image: "https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?w=400&h=300&fit=crop", tags: ["veg", "vegan"], cal: 480, desc: "Kidney bean curry with steamed rice" },
        { id: 15, name: "Chicken Burger", price: 70, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop", tags: [], cal: 520, desc: "Crispy chicken patty with fresh lettuce" },
        { id: 16, name: "Chole Bhature", price: 50, image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=400&h=300&fit=crop", tags: ["veg"], cal: 580, desc: "Spiced chickpeas with fluffy fried bread" },
        { id: 17, name: "Grilled Salad Bowl", price: 65, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop", tags: ["veg", "healthy"], cal: 280, desc: "Mixed greens with grilled veggies & dressing" },
        { id: 18, name: "Egg Fried Rice", price: 55, image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=300&fit=crop", tags: [], cal: 450, desc: "Wok-tossed rice with eggs & veggies" },
        { id: 19, name: "Veg Burger", price: 50, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&h=300&fit=crop", tags: ["veg", "vegan"], cal: 380, desc: "Crispy veggie patty with tangy sauce" },
        { id: 20, name: "Dal Makhani + Naan", price: 65, image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&h=300&fit=crop", tags: ["veg"], cal: 520, desc: "Creamy black lentils with butter naan" }
    ],
    snacks: [
        { id: 21, name: "French Fries", price: 40, image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=300&fit=crop", tags: ["veg", "vegan"], cal: 365, desc: "Crispy golden salted fries" },
        { id: 22, name: "Samosa (2 pcs)", price: 20, image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=400&h=300&fit=crop", tags: ["veg"], cal: 260, desc: "Deep fried pastry with spiced potatoes" },
        { id: 23, name: "Vada Pav", price: 20, image: "https://images.unsplash.com/photo-1606491956689-2ea866880049?w=400&h=300&fit=crop", tags: ["veg"], cal: 300, desc: "Mumbai-style spiced potato fritter burger" },
        { id: 24, name: "Spring Rolls", price: 45, image: "https://images.unsplash.com/photo-1548507200-aaac3e35b69e?w=400&h=300&fit=crop", tags: ["veg"], cal: 220, desc: "Crispy rolls stuffed with veggies" },
        { id: 25, name: "Chicken Nuggets", price: 60, image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=400&h=300&fit=crop", tags: [], cal: 350, desc: "Golden fried chicken bites with dip" },
        { id: 26, name: "Pav Bhaji", price: 45, image: "https://images.unsplash.com/photo-1606491956689-2ea866880049?w=400&h=300&fit=crop", tags: ["veg"], cal: 400, desc: "Spiced mashed veggies with buttered buns" },
        { id: 27, name: "Corn Chat", price: 30, image: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=400&h=300&fit=crop", tags: ["veg", "healthy"], cal: 180, desc: "Spiced sweet corn with herbs & lime" },
        { id: 28, name: "Momos (6 pcs)", price: 40, image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=400&h=300&fit=crop", tags: ["veg"], cal: 240, desc: "Steamed dumplings with spicy chutney" },
        { id: 29, name: "Paneer Tikka", price: 55, image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=400&h=300&fit=crop", tags: ["veg"], cal: 280, desc: "Grilled spiced paneer cubes" },
        { id: 30, name: "Protein Bar", price: 35, image: "https://images.unsplash.com/photo-1622484212850-eb596d769eab?w=400&h=300&fit=crop", tags: ["veg", "healthy"], cal: 200, desc: "Oats & nuts energy bar" }
    ],
    beverages: [
        { id: 31, name: "Masala Chai", price: 15, image: "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=400&h=300&fit=crop", tags: ["veg"], cal: 80, desc: "Spiced Indian milk tea" },
        { id: 32, name: "Cold Coffee", price: 40, image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop", tags: ["veg"], cal: 180, desc: "Chilled blended coffee with ice cream" },
        { id: 33, name: "Fresh Lime Soda", price: 25, image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed514?w=400&h=300&fit=crop", tags: ["veg", "vegan", "healthy"], cal: 60, desc: "Refreshing lime with soda or water" },
        { id: 34, name: "Mango Lassi", price: 35, image: "https://images.unsplash.com/photo-1527661591475-527312dd65f5?w=400&h=300&fit=crop", tags: ["veg"], cal: 200, desc: "Creamy mango yogurt smoothie" },
        { id: 35, name: "Green Smoothie", price: 50, image: "https://images.unsplash.com/photo-1610970881699-44a5587cabec?w=400&h=300&fit=crop", tags: ["veg", "vegan", "healthy"], cal: 130, desc: "Spinach, banana & apple blend" },
        { id: 36, name: "Buttermilk", price: 15, image: "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?w=400&h=300&fit=crop", tags: ["veg", "healthy"], cal: 50, desc: "Spiced salted yogurt drink" },
        { id: 37, name: "Hot Chocolate", price: 45, image: "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?w=400&h=300&fit=crop", tags: ["veg"], cal: 250, desc: "Rich cocoa with steamed milk" },
        { id: 38, name: "Coconut Water", price: 30, image: "https://images.unsplash.com/photo-1525385133512-2f3bdd039054?w=400&h=300&fit=crop", tags: ["veg", "vegan", "healthy"], cal: 45, desc: "Fresh natural coconut water" },
        { id: 39, name: "Iced Tea", price: 30, image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop", tags: ["veg", "vegan"], cal: 70, desc: "Chilled lemon or peach tea" },
        { id: 40, name: "Protein Shake", price: 55, image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=400&h=300&fit=crop", tags: ["veg", "healthy"], cal: 220, desc: "Whey protein with banana & milk" }
    ]
};

const combos = [
    { id: 101, name: "Morning Kickstart", items: ["Masala Dosa", "Masala Chai"], originalPrice: 55, comboPrice: 45, image: "☀️", desc: "Perfect breakfast to start your day" },
    { id: 102, name: "Student Power Lunch", items: ["Veg Thali", "Buttermilk"], originalPrice: 75, comboPrice: 60, image: "💪", desc: "Complete nutrition at pocket-friendly price" },
    { id: 103, name: "Burger Bliss", items: ["Chicken Burger", "French Fries", "Cold Coffee"], originalPrice: 150, comboPrice: 120, image: "🍔", desc: "The ultimate comfort food combo" },
    { id: 104, name: "Healthy Hero", items: ["Grilled Salad Bowl", "Green Smoothie"], originalPrice: 115, comboPrice: 90, image: "🌿", desc: "Stay fit without compromising on taste" },
    { id: 105, name: "Snack Attack", items: ["Momos (6 pcs)", "Samosa (2 pcs)", "Masala Chai"], originalPrice: 75, comboPrice: 55, image: "🎉", desc: "Share with friends between classes" },
    { id: 106, name: "Biryani Feast", items: ["Chicken Biryani", "Mango Lassi"], originalPrice: 115, comboPrice: 95, image: "🍛", desc: "A royal lunch experience" }
];

// ─── In-Memory Cart & Orders ────────────────────────────────────────────────
let cart = [];
let orders = [];
let orderCounter = 1000;

function cartTotal() {
    return cart.reduce((sum, c) => sum + c.price * c.quantity, 0);
}

// ─── API Routes ─────────────────────────────────────────────────────────────

// GET /api/menu  or  /api/menu?category=lunch  or  /api/menu?category=lunch&tag=veg
app.get('/api/menu', (req, res) => {
    const { category, tag } = req.query;
    if (category && menuData[category]) {
        let items = menuData[category];
        if (tag && tag !== 'all') items = items.filter(item => item.tags.includes(tag));
        return res.json(items);
    }
    res.json(menuData);
});

// GET /api/combos
app.get('/api/combos', (req, res) => {
    res.json(combos);
});

// GET /api/search?q=dosa
app.get('/api/search', (req, res) => {
    const { q } = req.query;
    if (!q || q.trim().length < 2) return res.json([]);
    const query = q.toLowerCase();
    const results = [];
    Object.entries(menuData).forEach(([category, items]) => {
        items.forEach(item => {
            if (item.name.toLowerCase().includes(query) || item.desc.toLowerCase().includes(query)) {
                results.push({ ...item, category });
            }
        });
    });
    res.json(results.slice(0, 10));
});

// GET /api/cart
app.get('/api/cart', (req, res) => {
    res.json({ cart, total: cartTotal() });
});

// POST /api/cart  { itemId, name, price, image, quantity? }
app.post('/api/cart', (req, res) => {
    const { itemId, name, price, image, quantity } = req.body;
    if (!itemId || !name || price == null) {
        return res.status(400).json({ error: 'itemId, name and price are required' });
    }
    const existing = cart.find(c => c.itemId === itemId);
    if (existing) {
        existing.quantity += quantity || 1;
    } else {
        cart.push({ itemId, name, price, image, quantity: quantity || 1 });
    }
    res.json({ cart, total: cartTotal() });
});

// DELETE /api/cart/:itemId
app.delete('/api/cart/:itemId', (req, res) => {
    const id = parseInt(req.params.itemId);
    cart = cart.filter(c => c.itemId !== id);
    res.json({ cart, total: cartTotal() });
});

// POST /api/orders  – places the order, clears cart, returns order reference
app.post('/api/orders', (req, res) => {
    if (cart.length === 0) {
        return res.status(400).json({ error: 'Cart is empty' });
    }
    const order = {
        id: `CB-${++orderCounter}`,
        items: [...cart],
        total: cartTotal(),
        placedAt: new Date().toISOString()
    };
    orders.push(order);
    cart = [];
    res.json({ success: true, order });
});

// GET /api/orders  (optional – useful for admin/debug)
app.get('/api/orders', (req, res) => {
    res.json(orders);
});

// Serve index.html for all non-API routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🍽️  CanteenBurg server running → http://localhost:${PORT}`);
});
