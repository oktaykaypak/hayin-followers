/**
 * Hayın Takipçiler - Native JavaScript Implementation
 * 
 * Bu uygulama Instagram'da takip ettiğiniz kullanıcıları listeler
 * ve seçtiğiniz kullanıcıları otomatik olarak unfollow eder.
 * 
 * UYARI: Instagram'ın ToS'unu ihlal edebilir. Kendi riskinizle kullanın.
 */

'use strict';

// ============================================================================
// CONSTANTS
// ============================================================================

const CONSTANTS = {
    INSTAGRAM_HOSTNAME: 'www.instagram.com',
    UNFOLLOWERS_PER_PAGE: 50,
    WHITELISTED_RESULTS_STORAGE_KEY: 'iu_whitelisted-results',
    GRAPHQL_QUERY_HASH: '3dec7e2c57367ef3da3d987d89f9dbc8',
    WITHOUT_PROFILE_PICTURE_URL_IDS: [
        '44884218_345707102882519_2446069589734326272_n',
        '464760996_1254146839119862_3605321457742435801_n'
    ],
    DEFAULT_TIMINGS: {
        timeBetweenSearchCycles: 1000,        // 1 saniye
        timeToWaitAfterFiveSearchCycles: 10000, // 10 saniye
        timeBetweenUnfollows: 4000,           // 4 saniye
        timeToWaitAfterFiveUnfollows: 300000  // 5 dakika
    }
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Cookie değerini okur
 * @param {string} name - Cookie adı
 * @returns {string|null} Cookie değeri veya null
 */
function getCookie(name) {
    const cookieString = `; ${document.cookie}`;
    const cookieParts = cookieString.split(`; ${name}=`);
    
    if (cookieParts.length !== 2) {
        return null;
    }
    
    return cookieParts.pop().split(';').shift();
}

/**
 * Promise tabanlı gecikme fonksiyonu
 * @param {number} ms - Milisaniye cinsinden gecikme
 * @returns {Promise}
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Instagram GraphQL API URL'i oluşturur
 * @param {string|null} endCursor - Sayfalama cursor'ı
 * @returns {string} API URL'i
 */
function generateGraphQLUrl(endCursor = null) {
    const userId = getCookie('ds_user_id');
    
    if (!userId) {
        throw new Error('ds_user_id cookie bulunamadı. Instagram\'a giriş yapmış olmalısınız.');
    }
    
    const baseUrl = 'https://www.instagram.com/graphql/query/';
    const variables = {
        id: userId,
        include_reel: 'true',
        fetch_mutual: 'false',
        first: '24'
    };
    
    if (endCursor) {
        variables.after = endCursor;
    }
    
    const queryString = `query_hash=${CONSTANTS.GRAPHQL_QUERY_HASH}&variables=${encodeURIComponent(JSON.stringify(variables))}`;
    
    return `${baseUrl}?${queryString}`;
}

/**
 * Unfollow endpoint URL'i oluşturur
 * @param {string} userId - Unfollow edilecek kullanıcı ID'si
 * @returns {string} Unfollow endpoint URL'i
 */
function generateUnfollowUrl(userId) {
    return `https://www.instagram.com/web/friendships/${userId}/unfollow/`;
}

/**
 * Kullanıcıları filtreler
 * @param {Array} results - Tüm sonuçlar
 * @param {Array} whitelistedResults - Beyaz listedeki kullanıcılar
 * @param {string} currentTab - Aktif tab ('non_whitelisted' | 'whitelisted')
 * @param {string} searchTerm - Arama terimi
 * @param {Object} filter - Filtre seçenekleri
 * @returns {Array} Filtrelenmiş kullanıcı listesi
 */
function filterUsers(results, whitelistedResults, currentTab, searchTerm, filter) {
    return results.filter(user => {
        const isWhitelisted = whitelistedResults.some(w => w.id === user.id);
        
        // Tab filtresi
        if (currentTab === 'non_whitelisted' && isWhitelisted) return false;
        if (currentTab === 'whitelisted' && !isWhitelisted) return false;
        
        // Filtre seçenekleri
        if (!filter.showPrivate && user.is_private) return false;
        if (!filter.showVerified && user.is_verified) return false;
        if (!filter.showFollowers && user.follows_viewer) return false;
        if (!filter.showNonFollowers && !user.follows_viewer) return false;
        
        // Profil fotoğrafı filtresi
        if (!filter.showWithOutProfilePicture) {
            const hasDefaultPic = CONSTANTS.WITHOUT_PROFILE_PICTURE_URL_IDS.some(
                id => user.profile_pic_url.includes(id)
            );
            if (hasDefaultPic) return false;
        }
        
        // Arama filtresi
        if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();
            const matchesUsername = user.username.toLowerCase().includes(searchLower);
            const matchesFullName = user.full_name && user.full_name.toLowerCase().includes(searchLower);
            if (!matchesUsername && !matchesFullName) return false;
        }
        
        return true;
    });
}

/**
 * Sayfalama için kullanıcıları alır
 * @param {Array} users - Tüm kullanıcılar
 * @param {number} page - Sayfa numarası (1'den başlar)
 * @returns {Array} Sayfa kullanıcıları
 */
function getPageUsers(users, page) {
    const sorted = [...users].sort((a, b) => a.username.localeCompare(b.username));
    const startIndex = (page - 1) * CONSTANTS.UNFOLLOWERS_PER_PAGE;
    const endIndex = startIndex + CONSTANTS.UNFOLLOWERS_PER_PAGE;
    return sorted.slice(startIndex, endIndex);
}

/**
 * Maksimum sayfa sayısını hesaplar
 * @param {Array} users - Kullanıcı listesi
 * @returns {number} Maksimum sayfa sayısı
 */
function getMaxPage(users) {
    const max = Math.ceil(users.length / CONSTANTS.UNFOLLOWERS_PER_PAGE);
    return max < 1 ? 1 : max;
}

/**
 * Kullanıcı listesini panoya kopyalar
 * @param {Array} users - Kullanıcı listesi
 */
async function copyToClipboard(users) {
    const sorted = [...users].sort((a, b) => a.username.localeCompare(b.username));
    const text = sorted.map(u => u.username).join('\n');
    
    try {
        await navigator.clipboard.writeText(text);
        showToast('Liste panoya kopyalandı!', 'success');
    } catch (error) {
        console.error('Panoya kopyalama hatası:', error);
        showToast('Panoya kopyalama başarısız!', 'error');
    }
}

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

class AppState {
    constructor() {
        this.state = {
            status: 'initial', // 'initial' | 'scanning' | 'unfollowing'
            page: 1,
            searchTerm: '',
            currentTab: 'non_whitelisted',
            percentage: 0,
            results: [],
            selectedResults: [],
            whitelistedResults: [],
            filter: {
                showNonFollowers: true,
                showFollowers: false,
                showVerified: true,
                showPrivate: true,
                showWithOutProfilePicture: true
            },
            unfollowLog: [],
            timings: { ...CONSTANTS.DEFAULT_TIMINGS },
            scanningPaused: false
        };
        
        this.listeners = [];
    }
    
    /**
     * State'i günceller
     * @param {Object|Function} updates - Güncellemeler veya güncelleme fonksiyonu
     */
    setState(updates) {
        if (typeof updates === 'function') {
            this.state = { ...this.state, ...updates(this.state) };
        } else {
            this.state = { ...this.state, ...updates };
        }
        
        this.notifyListeners();
    }
    
    /**
     * State değişikliği dinleyicisi ekler
     * @param {Function} listener - Dinleyici fonksiyonu
     */
    subscribe(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }
    
    /**
     * Tüm dinleyicilere bildirim gönderir
     */
    notifyListeners() {
        this.listeners.forEach(listener => listener(this.state));
    }
    
    /**
     * Beyaz listeyi localStorage'a kaydeder
     */
    saveWhitelist() {
        try {
            localStorage.setItem(
                CONSTANTS.WHITELISTED_RESULTS_STORAGE_KEY,
                JSON.stringify(this.state.whitelistedResults)
            );
        } catch (error) {
            console.error('localStorage kayıt hatası:', error);
        }
    }
    
    /**
     * Beyaz listeyi localStorage'dan yükler
     */
    loadWhitelist() {
        try {
            const stored = localStorage.getItem(CONSTANTS.WHITELISTED_RESULTS_STORAGE_KEY);
            if (stored) {
                this.state.whitelistedResults = JSON.parse(stored);
            }
        } catch (error) {
            console.error('localStorage okuma hatası:', error);
            this.state.whitelistedResults = [];
        }
    }
}

// ============================================================================
// UI COMPONENTS
// ============================================================================

/**
 * DOM element oluşturur
 * @param {string} tag - HTML tag adı
 * @param {Object} props - Element özellikleri
 * @param {...Node|string} children - Alt elementler
 * @returns {HTMLElement}
 */
function createElement(tag, props = {}, ...children) {
    const element = document.createElement(tag);
    
    // Props'ları uygula
    Object.entries(props).forEach(([key, value]) => {
        if (key === 'className') {
            element.className = value;
        } else if (key === 'style' && typeof value === 'object') {
            Object.assign(element.style, value);
        } else if (key.startsWith('on') && typeof value === 'function') {
            const eventName = key.substring(2).toLowerCase();
            element.addEventListener(eventName, value);
        } else if (key !== 'children') {
            element.setAttribute(key, value);
        }
    });
    
    // Children'ları ekle
    children.forEach(child => {
        if (typeof child === 'string' || typeof child === 'number') {
            element.appendChild(document.createTextNode(String(child)));
        } else if (child instanceof Node) {
            element.appendChild(child);
        } else if (Array.isArray(child)) {
            child.forEach(c => {
                if (c instanceof Node) element.appendChild(c);
            });
        }
    });
    
    return element;
}

/**
 * Toast bildirimi gösterir
 * @param {string} message - Mesaj
 * @param {string} type - Tip ('success' | 'error' | 'info' | 'warning')
 */
function showToast(message, type = 'info') {
    const toast = createElement('div', {
        className: `toast toast-${type} show`,
        role: 'alert'
    },
        createElement('p', { className: 'toast__message' }, message),
        createElement('button', {
            className: 'toast__close-button',
            onClick: () => toast.remove(),
            title: 'Kapat'
        }, '×')
    );
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

/**
 * Progress bar oluşturur
 * @param {number} percentage - Yüzde (0-100)
 * @returns {HTMLElement}
 */
function createProgressBar(percentage) {
    return createElement('progress', {
        className: 'progressbar',
        value: percentage,
        max: 100
    });
}

// ============================================================================
// MAIN APPLICATION
// ============================================================================

class InstagramUnfollowersApp {
    constructor() {
        this.appState = new AppState();
        this.scanAbortController = null;
        this.unfollowAbortController = null;
        this.searchInput = null;
        this.searchDebounceTimer = null;
        
        this.init();
    }
    
    /**
     * Uygulamayı başlatır
     */
    init() {
        // Hostname kontrolü
        if (location.hostname !== CONSTANTS.INSTAGRAM_HOSTNAME) {
            alert('Bu uygulama sadece Instagram\'da kullanılabilir!');
            return;
        }
        
        // Sayfa içeriğini temizle
        document.title = 'Hayın Takipçiler';
        document.body.innerHTML = '';
        document.body.className = 'iu-app';
        
        // CSS'i ekle
        this.injectStyles();
        
        // Beyaz listeyi yükle
        this.appState.loadWhitelist();
        
        // State değişikliklerini dinle
        this.appState.subscribe(state => this.render(state));
        
        // Before unload uyarısı
        window.addEventListener('beforeunload', (e) => {
            const isActive = state.status !== 'initial' && state.percentage < 100;
            if (isActive) {
                e.preventDefault();
                e.returnValue = 'Yapılan değişiklikler kaydedilmeyebilir.';
                return e.returnValue;
            }
        });
        
        // İlk render
        this.render(this.appState.state);
    }
    
    /**
     * CSS stillerini ekler
     */
    injectStyles() {
        const style = createElement('style', {}, `
            * { box-sizing: border-box; margin: 0; padding: 0; }
            
            body.iu-app {
                background-color: #111;
                color: #fff;
                font-family: system-ui, -apple-system, sans-serif;
                margin: 0;
            }
            
            .app-container {
                max-width: 1300px;
                margin: 0 auto;
                display: flex;
                flex-direction: column;
            }
            
            .app-header {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                height: 4rem;
                background-color: #222;
                z-index: 100;
                display: flex;
                align-items: center;
                padding: 0 1rem;
            }
            
            .app-header-content {
                width: 100%;
                max-width: 1300px;
                margin: 0 auto;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .logo {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                cursor: pointer;
                font-size: 1rem;
                letter-spacing: 2px;
            }
            
            .search-bar {
                color: #fff;
                background-color: rgba(0, 0, 0, 0);
                border: 1px solid #333;
                border-radius: 8px;
                padding: 0.5rem;
                font-weight: bold;
                font-family: inherit;
            }
            
            .progressbar {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 8px;
            }
            
            .main-content {
                margin-top: 4rem;
                display: flex;
                min-height: calc(100vh - 4rem);
            }
            
            .sidebar {
                position: sticky;
                top: 4rem;
                width: 300px;
                min-width: 300px;
                border-right: 1px solid #333;
                padding: 1rem;
                overflow-y: auto;
                max-height: calc(100vh - 4rem);
            }
            
            .content-area {
                flex: 1;
                padding: 1rem;
                overflow-y: auto;
            }
            
            .run-scan-button {
                position: absolute;
                left: 50%;
                top: 50%;
                transform: translate(-50%, -50%);
                width: 160px;
                height: 160px;
                border-radius: 50%;
                border: 1px solid #fff;
                background-color: rgba(0, 0, 0, 0);
                color: #fff;
                font-size: 2em;
                cursor: pointer;
            }
            
            .run-scan-button:hover {
                background-color: #222;
            }
            
            .filter-section {
                margin-bottom: 1.5rem;
            }
            
            .filter-section h3 {
                margin-bottom: 0.5rem;
            }
            
            .filter-checkbox {
                display: flex;
                align-items: center;
                gap: 0.5rem;
                margin: 0.5rem 0;
                padding: 0.5rem;
                background: #222;
                border-radius: 8px;
                cursor: pointer;
            }
            
            .filter-checkbox input {
                width: 1.1rem;
                height: 1.1rem;
                cursor: pointer;
            }
            
            .tabs {
                display: flex;
                gap: 0.5rem;
                margin-bottom: 1rem;
            }
            
            .tab {
                flex: 1;
                padding: 1rem;
                text-align: center;
                background: #222;
                border-radius: 8px;
                cursor: pointer;
                font-size: 1.2rem;
            }
            
            .tab.active {
                background: #333;
            }
            
            .user-list {
                display: grid;
                gap: 1rem;
            }
            
            .user-item {
                display: flex;
                align-items: center;
                gap: 1rem;
                padding: 1rem;
                background: #222;
                border-radius: 8px;
                cursor: default;
            }
            
            .user-item:hover {
                background: #2a2a2a;
            }
            
            .user-item input[type="checkbox"] {
                width: 1.2rem;
                height: 1.2rem;
                cursor: pointer;
                margin-right: 0.5rem;
            }
            
            .user-avatar {
                width: 75px;
                height: 75px;
                border-radius: 50%;
                object-fit: cover;
            }
            
            .user-info {
                flex: 1;
            }
            
            .username {
                font-size: 1.2rem;
                font-weight: bold;
                color: #fff;
                text-decoration: none;
            }
            
            .full-name {
                font-size: 0.9rem;
                color: #aaa;
            }
            
            .badges {
                display: flex;
                gap: 0.5rem;
                margin-top: 0.5rem;
            }
            
            .badge {
                padding: 0.2rem 0.5rem;
                border-radius: 12px;
                font-size: 0.8rem;
            }
            
            .badge.verified {
                background: #49adf4;
                color: #fff;
            }
            
            .badge.private {
                border: 2px solid #51bb42;
                color: #51bb42;
            }
            
            .controls {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin: 1rem 0;
                padding: 1rem;
                background: #222;
                border-radius: 8px;
            }
            
            .button {
                padding: 0.5rem 1rem;
                border: 1px solid #333;
                border-radius: 8px;
                background: #222;
                color: #fff;
                cursor: pointer;
                font-size: 1rem;
            }
            
            .button:hover {
                background: #333;
            }
            
            .button.unfollow {
                background: #ac2626;
            }
            
            .button.unfollow:hover {
                background: #c03030;
            }
            
            .pagination {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 1rem;
                margin: 1rem 0;
            }
            
            .toast {
                position: fixed;
                bottom: 1rem;
                right: 1rem;
                max-width: 360px;
                padding: 0.8rem;
                border-radius: 6px;
                box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
                display: flex;
                justify-content: space-between;
                align-items: start;
                gap: 0.5rem;
                z-index: 1000;
                opacity: 0;
                transform: translateY(20px);
                transition: all 0.3s ease;
            }
            
            .toast.show {
                opacity: 1;
                transform: translateY(0);
            }
            
            .toast-success {
                background: #56d756;
                color: #fff;
            }
            
            .toast-error {
                background: #ac2626;
                color: #fff;
            }
            
            .toast-info {
                background: #2196f3;
                color: #fff;
            }
            
            .toast__close-button {
                background: none;
                border: none;
                color: inherit;
                cursor: pointer;
                font-size: 1.2em;
                padding: 0;
                width: 24px;
                height: 24px;
            }
        `);
        
        document.head.appendChild(style);
    }
    
    /**
     * Ana render fonksiyonu
     * @param {Object} state - Uygulama state'i
     */
    render(state) {
        // Input'un focus durumunu ve cursor pozisyonunu koru
        let wasFocused = false;
        let cursorPosition = null;
        if (this.searchInput && document.activeElement === this.searchInput) {
            wasFocused = true;
            cursorPosition = this.searchInput.selectionStart;
        }
        
        const container = createElement('div', { className: 'app-container' },
            this.renderHeader(state),
            createElement('div', { className: 'main-content' },
                state.status !== 'initial' && this.renderSidebar(state),
                this.renderContent(state)
            )
        );
        
        document.body.innerHTML = '';
        document.body.appendChild(container);
        
        // Input focus'unu geri yükle
        if (wasFocused && this.searchInput && state.status !== 'initial') {
            this.searchInput.focus();
            if (cursorPosition !== null) {
                this.searchInput.setSelectionRange(cursorPosition, cursorPosition);
            }
        }
    }
    
    /**
     * Header'ı render eder
     * @param {Object} state - State
     * @returns {HTMLElement}
     */
    renderHeader(state) {
        const isActive = state.status !== 'initial' && state.percentage < 100;
        
        return createElement('header', { className: 'app-header' },
            isActive && createProgressBar(state.percentage),
            createElement('div', { className: 'app-header-content' },
                createElement('div', {
                    className: 'logo',
                    onClick: () => {
                        if (!isActive) {
                            if (confirm('Instagram\'a geri dönmek istiyor musunuz?')) {
                                location.reload();
                            }
                        } else {
                            if (confirm('İşlemi durdurmak istiyor musunuz?')) {
                                this.appState.setState({ status: 'initial' });
                            }
                        }
                    }
                }, '📷 Hayın Takipçiler'),
                state.status === 'scanning' && createElement('button', {
                    className: 'button',
                    onClick: () => this.copyList(state)
                }, 'Listeyi Kopyala'),
                state.status !== 'initial' && (() => {
                    // Input'u bir kez oluştur veya mevcut olanı kullan
                    if (!this.searchInput) {
                        this.searchInput = createElement('input', {
                            type: 'text',
                            className: 'search-bar',
                            placeholder: 'Ara...'
                        });
                        
                        // Debounced input handler
                        this.searchInput.addEventListener('input', (e) => {
                            const value = e.target.value;
                            
                            // Input value'sunu hemen güncelle (kullanıcı yazmaya devam edebilsin)
                            this.searchInput.value = value;
                            
                            // Debounce: 300ms bekle, sonra state'i güncelle
                            if (this.searchDebounceTimer) {
                                clearTimeout(this.searchDebounceTimer);
                            }
                            
                            this.searchDebounceTimer = setTimeout(() => {
                                this.appState.setState({ searchTerm: value });
                            }, 300);
                        });
                    }
                    
                    // State'ten gelen değerle senkronize et (eğer dışarıdan değiştirilmişse)
                    if (this.searchInput.value !== state.searchTerm) {
                        const cursorPosition = this.searchInput.selectionStart;
                        this.searchInput.value = state.searchTerm;
                        // Cursor pozisyonunu koru
                        if (cursorPosition !== null) {
                            this.searchInput.setSelectionRange(
                                Math.min(cursorPosition, state.searchTerm.length),
                                Math.min(cursorPosition, state.searchTerm.length)
                            );
                        }
                    }
                    
                    return this.searchInput;
                })()
            )
        );
    }
    
    /**
     * Sidebar'ı render eder
     * @param {Object} state - State
     * @returns {HTMLElement}
     */
    renderSidebar(state) {
        const filteredUsers = filterUsers(
            state.results,
            state.whitelistedResults,
            state.currentTab,
            state.searchTerm,
            state.filter
        );
        
        return createElement('aside', { className: 'sidebar' },
            createElement('div', { className: 'filter-section' },
                createElement('h3', {}, 'Filtreler'),
                this.createFilterCheckbox('showNonFollowers', 'Non-Followers', state),
                this.createFilterCheckbox('showFollowers', 'Followers', state),
                this.createFilterCheckbox('showVerified', 'Verified', state),
                this.createFilterCheckbox('showPrivate', 'Private', state),
                this.createFilterCheckbox('showWithOutProfilePicture', 'Without Profile Picture', state)
            ),
            createElement('div', { className: 'filter-section' },
                createElement('p', {}, `Gösterilen: ${filteredUsers.length}`),
                createElement('p', {}, `Toplam: ${state.results.length}`)
            ),
            state.status === 'scanning' && createElement('div', { className: 'controls' },
                createElement('button', {
                    className: 'button',
                    onClick: () => {
                        this.appState.setState({
                            scanningPaused: !state.scanningPaused
                        });
                        showToast(!state.scanningPaused ? 'Duraklatıldı' : 'Devam ediyor', 'info');
                    }
                }, state.scanningPaused ? 'Devam Et' : 'Duraklat'),
                createElement('button', {
                    className: 'button unfollow',
                    onClick: () => this.startUnfollow(state)
                }, `UNFOLLOW (${state.selectedResults.length})`),
                createElement('button', {
                    className: 'button',
                    style: { marginTop: '0.5rem', width: '100%' },
                    onClick: () => {
                        if (confirm('Yeni bir tarama başlatmak istiyor musunuz? Mevcut veriler temizlenecek.')) {
                            this.startScan();
                        }
                    }
                }, '🔄 Yeni Tarama Başlat')
            ),
            state.status === 'scanning' && this.renderPagination(state, filteredUsers)
        );
    }
    
    /**
     * Filtre checkbox'ı oluşturur
     * @param {string} key - Filtre anahtarı
     * @param {string} label - Etiket
     * @param {Object} state - State
     * @returns {HTMLElement}
     */
    createFilterCheckbox(key, label, state) {
        const checkbox = createElement('input', {
            type: 'checkbox',
            id: `filter-${key}`
        });
        
        // Checked durumunu set et
        checkbox.checked = state.filter[key];
        
        // Event listener ekle
        checkbox.addEventListener('change', (e) => {
            const currentState = this.appState.state;
            
            if (currentState.selectedResults.length > 0) {
                if (!confirm('Filtre değişikliği seçili kullanıcıları temizleyecek. Devam edilsin mi?')) {
                    // Kullanıcı iptal etti, checkbox'ı eski haline döndür
                    checkbox.checked = !e.target.checked;
                    return;
                }
            }
            
            this.appState.setState({
                filter: { ...currentState.filter, [key]: e.target.checked },
                selectedResults: []
            });
        });
        
        return createElement('label', {
            className: 'filter-checkbox',
            htmlFor: `filter-${key}`
        },
            checkbox,
            label
        );
    }
    
    /**
     * Sayfalama kontrollerini render eder
     * @param {Object} state - State
     * @param {Array} filteredUsers - Filtrelenmiş kullanıcılar
     * @returns {HTMLElement}
     */
    renderPagination(state, filteredUsers) {
        const maxPage = getMaxPage(filteredUsers);
        
        // Önceki sayfa butonu
        const prevButton = createElement('button', {
            className: 'button'
        }, '❮');
        
        if (state.page <= 1) {
            prevButton.disabled = true;
            prevButton.style.opacity = '0.5';
            prevButton.style.cursor = 'not-allowed';
        } else {
            prevButton.addEventListener('click', () => {
                const currentState = this.appState.state;
                if (currentState.page > 1) {
                    this.appState.setState({ page: currentState.page - 1 });
                }
            });
        }
        
        // Sonraki sayfa butonu
        const nextButton = createElement('button', {
            className: 'button'
        }, '❯');
        
        if (state.page >= maxPage) {
            nextButton.disabled = true;
            nextButton.style.opacity = '0.5';
            nextButton.style.cursor = 'not-allowed';
        } else {
            nextButton.addEventListener('click', () => {
                const currentState = this.appState.state;
                if (currentState.page < maxPage) {
                    this.appState.setState({ page: currentState.page + 1 });
                }
            });
        }
        
        return createElement('div', { className: 'pagination' },
            prevButton,
            createElement('span', {}, `${state.page} / ${maxPage}`),
            nextButton
        );
    }
    
    /**
     * Ana içeriği render eder
     * @param {Object} state - State
     * @returns {HTMLElement}
     */
    renderContent(state) {
        if (state.status === 'initial') {
            return createElement('div', { className: 'content-area', style: { position: 'relative', minHeight: '400px' } },
                createElement('button', {
                    className: 'run-scan-button',
                    onClick: () => this.startScan()
                }, 'RUN'),
                state.results.length > 0 && createElement('button', {
                    className: 'button',
                    style: {
                        position: 'absolute',
                        left: '50%',
                        top: '60%',
                        transform: 'translateX(-50%)',
                        padding: '1rem 2rem',
                        fontSize: '1.2rem'
                    },
                    onClick: () => {
                        if (confirm('Yeni bir tarama başlatmak istiyor musunuz? Mevcut veriler temizlenecek.')) {
                            this.startScan();
                        }
                    }
                }, '🔄 Yeni Tarama Başlat')
            );
        }
        
        if (state.status === 'scanning') {
            return this.renderScanningContent(state);
        }
        
        if (state.status === 'unfollowing') {
            return this.renderUnfollowingContent(state);
        }
        
        return createElement('div', { className: 'content-area' }, 'Bilinmeyen durum');
    }
    
    /**
     * Scanning içeriğini render eder
     * @param {Object} state - State
     * @returns {HTMLElement}
     */
    renderScanningContent(state) {
        const filteredUsers = filterUsers(
            state.results,
            state.whitelistedResults,
            state.currentTab,
            state.searchTerm,
            state.filter
        );
        
        const pageUsers = getPageUsers(filteredUsers, state.page);
        let currentLetter = '';
        
        return createElement('div', { className: 'content-area' },
            createElement('div', { className: 'tabs' },
                createElement('div', {
                    className: `tab ${state.currentTab === 'non_whitelisted' ? 'active' : ''}`,
                    onClick: () => {
                        this.appState.setState({
                            currentTab: 'non_whitelisted',
                            selectedResults: [],
                            page: 1
                        });
                    }
                }, 'Non-Whitelisted'),
                createElement('div', {
                    className: `tab ${state.currentTab === 'whitelisted' ? 'active' : ''}`,
                    onClick: () => {
                        this.appState.setState({
                            currentTab: 'whitelisted',
                            selectedResults: [],
                            page: 1
                        });
                    }
                }, 'Whitelisted')
            ),
            createElement('div', { className: 'user-list' },
                ...pageUsers.map(user => {
                    const letter = user.username[0].toUpperCase();
                    const showLetter = letter !== currentLetter;
                    if (showLetter) currentLetter = letter;
                    
                    const isSelected = state.selectedResults.some(s => s.id === user.id);
                    const isWhitelisted = state.whitelistedResults.some(w => w.id === user.id);
                    
                    const checkbox = createElement('input', {
                        type: 'checkbox',
                        id: `checkbox-${user.id}`
                    });
                    
                    if (isSelected) {
                        checkbox.checked = true;
                    }
                    
                    checkbox.addEventListener('change', (e) => {
                        e.stopPropagation();
                        const currentState = this.appState.state;
                        if (e.target.checked) {
                            if (!currentState.selectedResults.some(s => s.id === user.id)) {
                                this.appState.setState({
                                    selectedResults: [...currentState.selectedResults, user]
                                });
                            }
                        } else {
                            this.appState.setState({
                                selectedResults: currentState.selectedResults.filter(s => s.id !== user.id)
                            });
                        }
                    });
                    
                    const userItem = createElement('div', { className: 'user-item' },
                        checkbox,
                        createElement('div', {
                            style: { position: 'relative', cursor: 'pointer', marginRight: '1rem' }
                        },
                            createElement('img', {
                                className: 'user-avatar',
                                src: user.profile_pic_url,
                                alt: user.username
                            }),
                            createElement('div', {
                                className: 'avatar-overlay',
                                style: {
                                    position: 'absolute',
                                    top: '50%',
                                    left: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    display: 'none',
                                    fontSize: '2rem',
                                    color: '#fff',
                                    fontWeight: 'bold',
                                    textShadow: '0 0 10px rgba(0,0,0,0.8)'
                                }
                            }, isWhitelisted ? '✓' : '+')
                        ),
                        createElement('div', { className: 'user-info', style: { flex: 1 } },
                            createElement('a', {
                                className: 'username',
                                href: `/${user.username}`,
                                target: '_blank',
                                rel: 'noreferrer'
                            }, user.username),
                            user.full_name && createElement('div', { className: 'full-name' }, user.full_name),
                            createElement('div', { className: 'badges' },
                                user.is_verified && createElement('span', { className: 'badge verified' }, '✓'),
                                user.is_private && createElement('span', { className: 'badge private' }, 'Private')
                            )
                        ),
                        (() => {
                            const whitelistBtn = createElement('button', {
                                className: 'button',
                                style: { 
                                    padding: '0.5rem 1rem',
                                    fontSize: '0.9rem',
                                    backgroundColor: isWhitelisted ? '#51bb42' : '#333',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }
                            }, isWhitelisted ? '✓ Whitelist\'ten Çıkar' : '+ Whitelist\'e Ekle');
                            
                            whitelistBtn.addEventListener('click', (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                this.toggleWhitelist(user, state);
                            });
                            
                            return whitelistBtn;
                        })()
                    );
                    
                    // Avatar hover efekti ve click handler
                    const avatarContainer = userItem.querySelector('.user-avatar').parentElement;
                    const overlay = userItem.querySelector('.avatar-overlay');
                    const avatarImg = userItem.querySelector('.user-avatar');
                    
                    if (avatarContainer && overlay && avatarImg) {
                        avatarContainer.addEventListener('mouseenter', () => {
                            avatarImg.style.filter = 'brightness(0.25) blur(3px)';
                            overlay.style.display = 'block';
                        });
                        
                        avatarContainer.addEventListener('mouseleave', () => {
                            avatarImg.style.filter = '';
                            overlay.style.display = 'none';
                        });
                        
                        avatarContainer.addEventListener('click', (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            this.toggleWhitelist(user, state);
                        });
                    }
                    
                    return createElement('div', { key: user.id },
                        showLetter && createElement('div', {
                            style: { fontSize: '2rem', margin: '1rem 0', paddingBottom: '0.5rem', borderBottom: '1px solid #222' }
                        }, letter),
                        userItem
                    );
                })
            )
        );
    }
    
    /**
     * Unfollowing içeriğini render eder
     * @param {Object} state - State
     * @returns {HTMLElement}
     */
    renderUnfollowingContent(state) {
        const filteredLog = state.unfollowLog.filter(log => {
            if (state.filter.showSucceeded && log.unfollowedSuccessfully) return true;
            if (state.filter.showFailed && !log.unfollowedSuccessfully) return true;
            return false;
        });
        
        return createElement('div', { className: 'content-area' },
            createElement('div', { className: 'filter-section' },
                createElement('h3', {}, 'Filtreler'),
                (() => {
                    const succeededCheckbox = createElement('input', {
                        type: 'checkbox',
                        id: 'filter-showSucceeded'
                    });
                    succeededCheckbox.checked = state.filter.showSucceeded;
                    succeededCheckbox.addEventListener('change', (e) => {
                        const currentState = this.appState.state;
                        this.appState.setState({
                            filter: { ...currentState.filter, showSucceeded: e.target.checked }
                        });
                    });
                    
                    return createElement('label', {
                        className: 'filter-checkbox',
                        htmlFor: 'filter-showSucceeded'
                    },
                        succeededCheckbox,
                        'Başarılı'
                    );
                })(),
                (() => {
                    const failedCheckbox = createElement('input', {
                        type: 'checkbox',
                        id: 'filter-showFailed'
                    });
                    failedCheckbox.checked = state.filter.showFailed;
                    failedCheckbox.addEventListener('change', (e) => {
                        const currentState = this.appState.state;
                        this.appState.setState({
                            filter: { ...currentState.filter, showFailed: e.target.checked }
                        });
                    });
                    
                    return createElement('label', {
                        className: 'filter-checkbox',
                        htmlFor: 'filter-showFailed'
                    },
                        failedCheckbox,
                        'Başarısız'
                    );
                })()
            ),
            state.unfollowLog.length === state.selectedResults.length && state.selectedResults.length > 0 && createElement('div', {
                style: { textAlign: 'center', padding: '2rem', color: '#56d756', fontSize: '1.5rem' }
            }, '✅ TAMAMLANDI!'),
            state.unfollowLog.length === state.selectedResults.length && state.selectedResults.length > 0 && createElement('button', {
                className: 'button',
                style: {
                    display: 'block',
                    margin: '1rem auto',
                    padding: '1rem 2rem',
                    fontSize: '1.2rem'
                },
                onClick: () => {
                    if (confirm('Yeni bir tarama başlatmak istiyor musunuz?')) {
                        this.startScan();
                    }
                }
            }, '🔄 Yeni Tarama Başlat'),
            createElement('div', { className: 'user-list' },
                ...filteredLog.map((log, index) => createElement('div', {
                    key: log.user.id,
                    style: {
                        padding: '1rem',
                        background: log.unfollowedSuccessfully ? '#222' : '#ac2626',
                        borderRadius: '8px',
                        marginBottom: '0.5rem'
                    }
                },
                    log.unfollowedSuccessfully ? 'Unfollowed' : 'Failed to unfollow',
                    ' ',
                    createElement('a', {
                        href: `/${log.user.username}`,
                        target: '_blank',
                        rel: 'noreferrer',
                        style: { color: 'inherit' }
                    }, log.user.username),
                    ` [${index + 1}/${state.selectedResults.length}]`
                ))
            )
        );
    }
    
    /**
     * Beyaz listeyi toggle eder
     * @param {Object} user - Kullanıcı
     * @param {Object} state - State
     */
    toggleWhitelist(user, state) {
        const isWhitelisted = state.whitelistedResults.some(w => w.id === user.id);
        
        let newWhitelist;
        if (isWhitelisted) {
            newWhitelist = state.whitelistedResults.filter(w => w.id !== user.id);
        } else {
            newWhitelist = [...state.whitelistedResults, user];
        }
        
        this.appState.setState({ whitelistedResults: newWhitelist });
        this.appState.saveWhitelist();
    }
    
    /**
     * Listeyi kopyalar
     * @param {Object} state - State
     */
    async copyList(state) {
        const filteredUsers = filterUsers(
            state.results,
            state.whitelistedResults,
            state.currentTab,
            state.searchTerm,
            state.filter
        );
        
        await copyToClipboard(filteredUsers);
    }
    
    /**
     * Taramayı başlatır
     */
    async startScan() {
        this.appState.loadWhitelist();
        
        this.appState.setState({
            status: 'scanning',
            page: 1,
            searchTerm: '',
            currentTab: 'non_whitelisted',
            percentage: 0,
            results: [],
            selectedResults: [],
            filter: {
                showNonFollowers: true,
                showFollowers: false,
                showVerified: true,
                showPrivate: true,
                showWithOutProfilePicture: true
            }
        });
        
        this.appState.setState({ scanningPaused: false });
        this.scanAbortController = new AbortController();
        
        try {
            await this.scanFollowers();
        } catch (error) {
            console.error('Taramada hata:', error);
            showToast('Taramada hata oluştu!', 'error');
        }
    }
    
    /**
     * Takipçileri tarar
     */
    async scanFollowers() {
        const results = [];
        let cycleCount = 0;
        let url = generateGraphQLUrl();
        let hasNextPage = true;
        let totalProcessed = 0;
        let totalCount = -1;
        
        while (hasNextPage && this.appState.state.status === 'scanning') {
            // Pause kontrolü
            while (this.appState.state.scanningPaused && this.appState.state.status === 'scanning') {
                await sleep(1000);
            }
            
            if (this.appState.state.status !== 'scanning') break;
            
            try {
                const response = await fetch(url, {
                    signal: this.scanAbortController.signal
                });
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
                
                const jsonData = await response.json();
                const responseData = jsonData.data.user.edge_follow;
                
                // İlk iterasyonda toplam sayıyı al
                if (totalCount === -1) {
                    totalCount = responseData.count;
                }
                
                hasNextPage = responseData.page_info.has_next_page;
                url = generateGraphQLUrl(responseData.page_info.end_cursor);
                totalProcessed += responseData.edges.length;
                
                // Kullanıcıları ekle
                responseData.edges.forEach(edge => {
                    results.push(edge.node);
                });
                
                // State'i güncelle
                this.appState.setState({
                    percentage: Math.floor((totalProcessed / totalCount) * 100),
                    results: [...results]
                });
                
                // Rate limiting delay
                const delay = Math.floor(
                    Math.random() * (this.appState.state.timings.timeBetweenSearchCycles * 0.3) +
                    this.appState.state.timings.timeBetweenSearchCycles * 0.7
                );
                await sleep(delay);
                
                // Her 6 döngüde bir daha uzun bekle
                cycleCount++;
                if (cycleCount > 6) {
                    cycleCount = 0;
                    showToast(
                        `${this.appState.state.timings.timeToWaitAfterFiveSearchCycles / 1000} saniye bekleniyor...`,
                        'info'
                    );
                    await sleep(this.appState.state.timings.timeToWaitAfterFiveSearchCycles);
                }
            } catch (error) {
                if (error.name === 'AbortError') {
                    break;
                }
                console.error('API hatası:', error);
                await sleep(2000); // Hata durumunda 2 saniye bekle
            }
        }
        
        if (this.appState.state.status === 'scanning') {
            showToast('Tarama tamamlandı!', 'success');
        }
    }
    
    /**
     * Unfollow işlemini başlatır
     * @param {Object} state - State
     */
    async startUnfollow(state) {
        if (state.selectedResults.length === 0) {
            alert('En az bir kullanıcı seçmelisiniz!');
            return;
        }
        
        if (!confirm(`Seçili ${state.selectedResults.length} kullanıcıyı unfollow etmek istediğinize emin misiniz?`)) {
            return;
        }
        
        const csrftoken = getCookie('csrftoken');
        if (!csrftoken) {
            alert('CSRF token bulunamadı. Lütfen sayfayı yenileyin.');
            return;
        }
        
        this.appState.setState({
            status: 'unfollowing',
            percentage: 0,
            unfollowLog: [],
            filter: {
                showSucceeded: true,
                showFailed: true
            }
        });
        
        this.unfollowAbortController = new AbortController();
        
        try {
            await this.unfollowUsers(state.selectedResults, csrftoken);
        } catch (error) {
            console.error('Unfollow hatası:', error);
            showToast('Unfollow işleminde hata oluştu!', 'error');
        }
    }
    
    /**
     * Kullanıcıları unfollow eder
     * @param {Array} users - Unfollow edilecek kullanıcılar
     * @param {string} csrftoken - CSRF token
     */
    async unfollowUsers(users, csrftoken) {
        let processedCount = 0;
        
        for (const user of users) {
            if (this.appState.state.status !== 'unfollowing') break;
            
            processedCount++;
            const percentage = Math.floor((processedCount / users.length) * 100);
            
            try {
                const response = await fetch(generateUnfollowUrl(user.id), {
                    method: 'POST',
                    headers: {
                        'content-type': 'application/x-www-form-urlencoded',
                        'x-csrftoken': csrftoken
                    },
                    mode: 'cors',
                    credentials: 'include',
                    signal: this.unfollowAbortController.signal
                });
                
                const success = response.ok;
                
                this.appState.setState({
                    percentage,
                    unfollowLog: [
                        ...this.appState.state.unfollowLog,
                        {
                            user,
                            unfollowedSuccessfully: success
                        }
                    ]
                });
                
                // Son kullanıcı değilse bekle
                if (processedCount < users.length) {
                    // Rate limiting delay
                    const delay = Math.floor(
                        Math.random() * (this.appState.state.timings.timeBetweenUnfollows * 0.2) +
                        this.appState.state.timings.timeBetweenUnfollows * 0.8
                    );
                    await sleep(delay);
                    
                    // Her 5 unfollow'ta bir 5 dakika bekle
                    if (processedCount % 5 === 0) {
                        showToast(
                            `${this.appState.state.timings.timeToWaitAfterFiveUnfollows / 60000} dakika bekleniyor...`,
                            'info'
                        );
                        await sleep(this.appState.state.timings.timeToWaitAfterFiveUnfollows);
                    }
                }
            } catch (error) {
                if (error.name === 'AbortError') {
                    break;
                }
                
                console.error('Unfollow hatası:', error);
                
                this.appState.setState({
                    percentage,
                    unfollowLog: [
                        ...this.appState.state.unfollowLog,
                        {
                            user,
                            unfollowedSuccessfully: false
                        }
                    ]
                });
            }
        }
        
        if (this.appState.state.status === 'unfollowing') {
            showToast('Unfollow işlemi tamamlandı!', 'success');
        }
    }
}

// ============================================================================
// INITIALIZATION
// ============================================================================

// Sayfa yüklendiğinde uygulamayı başlat
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new InstagramUnfollowersApp();
    });
} else {
    new InstagramUnfollowersApp();
}

