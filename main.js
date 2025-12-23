// --- 1. FAKE DATABASE (Simulating an API) ---
const INITIAL_DATA = [
    { id: 1, name: "Spicy Ramen", price: 14.99, partner: "Ichiraku", likes: 1204, media: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800" },
    { id: 2, name: "Cheesy Pizza", price: 18.00, partner: "Luigi's", likes: 890, media: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800" }
];

const app = {
    user: JSON.parse(localStorage.getItem('user')) || null,
    reels: JSON.parse(localStorage.getItem('reels')) || INITIAL_DATA,

    init() {
        if (this.user) {
            this.showScreen(this.user.role === 'user' ? 'screen-feed' : 'screen-dashboard');
            if (this.user.role === 'user') this.renderFeed();
            else this.renderDashboard();
        }
        this.setupEventListeners();
    },

    // --- UTILS ---
    async fakeApiCall(taskName, duration = 1500) {
        document.getElementById('loading-overlay').classList.remove('hidden');
        document.getElementById('loading-text').innerText = taskName;
        await new Promise(res => setTimeout(res, duration));
        document.getElementById('loading-overlay').classList.add('hidden');
    },

    showScreen(screenId) {
        document.querySelectorAll('section').forEach(s => s.classList.add('hidden'));
        document.getElementById(screenId).classList.remove('hidden');
    },

    // --- AUTH ---
    async login(role) {
        await this.fakeApiCall('Authenticating...');
        this.user = { role, token: 'fake_jwt_123' };
        localStorage.setItem('user', JSON.stringify(this.user));
        this.init();
    },

    logout() {
        localStorage.removeItem('user');
        location.reload();
    },

    // --- UI RENDERING ---
    renderFeed() {
        const container = document.getElementById('screen-feed');
        container.innerHTML = this.reels.map(reel => `
            <div class="h-screen w-full snap-start relative bg-zinc-900">
                <img src="${reel.media}" class="h-full w-full object-cover">
                <div class="absolute inset-0 reel-gradient flex flex-col justify-end p-6">
                    <h2 class="text-2xl font-bold">${reel.name}</h2>
                    <p class="text-orange-500 font-bold mb-1">$${reel.price}</p>
                    <p class="text-sm text-gray-300">@${reel.partner}</p>
                </div>
                <div class="absolute right-4 bottom-20 flex flex-col gap-6 items-center">
                    <button class="flex flex-col items-center">
                        <div class="bg-zinc-800/80 p-4 rounded-full"><i data-lucide="heart"></i></div>
                        <span class="text-xs mt-1">${reel.likes}</span>
                    </button>
                    <button onclick="app.bookNow('${reel.name}')" class="bg-orange-600 p-4 rounded-full shadow-lg">
                        <i data-lucide="shopping-bag"></i>
                    </button>
                </div>
            </div>
        `).join('');
        lucide.createIcons();
    },

    renderDashboard() {
        const grid = document.getElementById('partner-reels-grid');
        const myReels = this.reels.filter(r => r.partner === "Your Brand" || r.id < 3);
        
        document.getElementById('stat-reels').innerText = myReels.length;
        document.getElementById('stat-likes').innerText = myReels.reduce((acc, curr) => acc + curr.likes, 0);

        grid.innerHTML = myReels.map(r => `
            <div class="aspect-[9/16] bg-zinc-800 rounded-lg overflow-hidden">
                <img src="${r.media}" class="h-full w-full object-cover">
            </div>
        `).join('');
    },

    async bookNow(name) {
        await this.fakeApiCall(`Booking ${name}...`, 2000);
        alert('Booking Successful! Your food is on the way.');
    },

    setupEventListeners() {
        const form = document.getElementById('upload-form');
        if (form) {
            form.onsubmit = async (e) => {
                e.preventDefault();
                await this.fakeApiCall('Uploading Reel...', 2500);
                
                const newReel = {
                    id: Date.now(),
                    name: document.getElementById('food-name').value,
                    price: document.getElementById('food-price').value,
                    media: document.getElementById('food-img').value,
                    partner: "Your Brand",
                    likes: 0
                };

                this.reels.unshift(newReel);
                localStorage.setItem('reels', JSON.stringify(this.reels));
                this.renderDashboard();
                this.showScreen('screen-dashboard');
            };
        }
    }
};

// Start the app
app.init();