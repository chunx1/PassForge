// WebReview - 网站测评平台交互功能
class WebReviewApp {
    constructor() {
        this.initializeElements();
        this.initializeEventListeners();
        this.initializeAnimations();
        this.initializeScrollEffects();
    }

    // 初始化DOM元素
    initializeElements() {
        // 导航元素
        this.navbar = document.querySelector('.navbar');
        this.navToggle = document.querySelector('.nav-toggle');
        this.navMenu = document.querySelector('.nav-menu');
        this.navLinks = document.querySelectorAll('.nav-link');

        // 滚动相关元素
        this.backToTop = document.getElementById('backToTop');
        this.sections = document.querySelectorAll('section');

        // 文章卡片元素
        this.reviewCards = document.querySelectorAll('.review-card');
        this.likeButtons = document.querySelectorAll('.like-btn');
        this.shareButtons = document.querySelectorAll('.share-btn');

        // 表单元素
        this.newsletterForm = document.querySelector('.newsletter-form');
        this.emailInput = document.querySelector('.email-input');
        this.subscribeBtn = document.querySelector('.newsletter-form .btn');

        // 加载更多按钮
        this.loadMoreBtn = document.querySelector('.load-more .btn');

        // 分类卡片
        this.categoryCards = document.querySelectorAll('.category-card');
    }

    // 初始化事件监听器
    initializeEventListeners() {
        // 移动端导航切换
        this.navToggle.addEventListener('click', () => this.toggleMobileNav());

        // 导航链接点击
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleNavClick(e));
        });

        // 返回顶部按钮
        this.backToTop.addEventListener('click', () => this.scrollToTop());

        // 点赞按钮
        this.likeButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleLike(e));
        });

        // 分享按钮
        this.shareButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleShare(e));
        });

        // 新闻订阅表单
        this.newsletterForm.addEventListener('submit', (e) => this.handleNewsletterSubmit(e));

        // 加载更多按钮
        this.loadMoreBtn.addEventListener('click', () => this.loadMoreReviews());

        // 分类卡片点击
        this.categoryCards.forEach(card => {
            card.addEventListener('click', () => this.handleCategoryClick(card));
        });

        // 文章卡片点击
        this.reviewCards.forEach(card => {
            card.addEventListener('click', (e) => this.handleCardClick(e, card));
        });

        // 滚动事件
        window.addEventListener('scroll', () => this.handleScroll());

        // 窗口大小变化
        window.addEventListener('resize', () => this.handleResize());

        // 键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    // 初始化动画
    initializeAnimations() {
        // 为元素添加淡入动画类
        const animatedElements = document.querySelectorAll('.review-card, .category-card, .section-header');
        animatedElements.forEach(el => {
            el.classList.add('fade-in');
        });

        // 观察器用于触发动画
        this.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        // 开始观察元素
        document.querySelectorAll('.fade-in').forEach(el => {
            this.observer.observe(el);
        });
    }

    // 初始化滚动效果
    initializeScrollEffects() {
        // 平滑滚动到指定元素
        this.smoothScrollTo = (target) => {
            const element = document.querySelector(target);
            if (element) {
                const offsetTop = element.offsetTop - 70; // 考虑导航栏高度
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        };

        // 更新导航栏状态
        this.updateNavbarState = () => {
            const scrollY = window.scrollY;
            
            if (scrollY > 100) {
                this.navbar.classList.add('scrolled');
                this.backToTop.classList.add('visible');
            } else {
                this.navbar.classList.remove('scrolled');
                this.backToTop.classList.remove('visible');
            }

            // 更新活动导航链接
            this.updateActiveNavLink();
        };

        // 更新活动导航链接
        this.updateActiveNavLink = () => {
            const scrollY = window.scrollY + 100;
            
            this.sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.offsetHeight;
                const sectionId = section.getAttribute('id');
                
                if (scrollY >= sectionTop && scrollY < sectionTop + sectionHeight) {
                    this.navLinks.forEach(link => {
                        link.classList.remove('active');
                        if (link.getAttribute('href') === `#${sectionId}`) {
                            link.classList.add('active');
                        }
                    });
                }
            });
        };
    }

    // 切换移动端导航
    toggleMobileNav() {
        this.navMenu.classList.toggle('active');
        this.navToggle.classList.toggle('active');
        document.body.classList.toggle('nav-open');
    }

    // 处理导航链接点击
    handleNavClick(e) {
        e.preventDefault();
        const target = e.target.getAttribute('href');
        
        if (target.startsWith('#')) {
            this.smoothScrollTo(target);
        }

        // 关闭移动端菜单
        if (window.innerWidth <= 768) {
            this.toggleMobileNav();
        }
    }

    // 滚动到顶部
    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    // 处理点赞
    handleLike(e) {
        e.stopPropagation();
        const btn = e.currentTarget;
        const countElement = btn.querySelector('.btn-text');
        let count = parseInt(countElement.textContent);

        if (btn.classList.contains('liked')) {
            // 取消点赞
            btn.classList.remove('liked');
            count--;
            this.showToast('已取消点赞', 'info');
        } else {
            // 点赞
            btn.classList.add('liked');
            count++;
            this.showToast('点赞成功！', 'success');
        }

        countElement.textContent = count;
        
        // 添加动画效果
        btn.style.transform = 'scale(1.2)';
        setTimeout(() => {
            btn.style.transform = 'scale(1)';
        }, 200);
    }

    // 处理分享
    handleShare(e) {
        e.stopPropagation();
        const card = e.currentTarget.closest('.review-card');
        const title = card.querySelector('.card-title').textContent;
        const url = window.location.href;

        if (navigator.share) {
            // 使用原生分享API
            navigator.share({
                title: title,
                text: '查看这篇精彩的网站测评',
                url: url
            }).then(() => {
                this.showToast('分享成功！', 'success');
            }).catch(() => {
                this.fallbackShare(title, url);
            });
        } else {
            this.fallbackShare(title, url);
        }
    }

    // 降级分享方案
    fallbackShare(title, url) {
        // 复制链接到剪贴板
        navigator.clipboard.writeText(url).then(() => {
            this.showToast('链接已复制到剪贴板', 'success');
        }).catch(() => {
            // 显示分享选项
            this.showShareModal(title, url);
        });
    }

    // 显示分享模态框
    showShareModal(title, url) {
        const modal = document.createElement('div');
        modal.className = 'share-modal';
        modal.innerHTML = `
            <div class="share-modal-content">
                <h3>分享 "${title}"</h3>
                <div class="share-options">
                    <button class="share-option" data-platform="wechat">微信</button>
                    <button class="share-option" data-platform="weibo">微博</button>
                    <button class="share-option" data-platform="qq">QQ</button>
                    <button class="share-option" data-platform="copy">复制链接</button>
                </div>
                <button class="close-modal">关闭</button>
            </div>
        `;

        document.body.appendChild(modal);

        // 添加事件监听器
        modal.querySelectorAll('.share-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const platform = e.target.dataset.platform;
                this.shareToPlatform(platform, title, url);
                document.body.removeChild(modal);
            });
        });

        modal.querySelector('.close-modal').addEventListener('click', () => {
            document.body.removeChild(modal);
        });

        // 点击背景关闭
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
            }
        });
    }

    // 分享到指定平台
    shareToPlatform(platform, title, url) {
        const encodedTitle = encodeURIComponent(title);
        const encodedUrl = encodeURIComponent(url);

        switch (platform) {
            case 'wechat':
                this.showToast('请使用微信扫描二维码分享', 'info');
                break;
            case 'weibo':
                window.open(`https://service.weibo.com/share/share.php?title=${encodedTitle}&url=${encodedUrl}`);
                break;
            case 'qq':
                window.open(`https://connect.qq.com/widget/shareqq/index.html?title=${encodedTitle}&url=${encodedUrl}`);
                break;
            case 'copy':
                navigator.clipboard.writeText(url).then(() => {
                    this.showToast('链接已复制到剪贴板', 'success');
                });
                break;
        }
    }

    // 处理新闻订阅
    handleNewsletterSubmit(e) {
        e.preventDefault();
        const email = this.emailInput.value.trim();

        if (!this.validateEmail(email)) {
            this.showToast('请输入有效的邮箱地址', 'error');
            return;
        }

        // 模拟订阅请求
        this.subscribeBtn.textContent = '订阅中...';
        this.subscribeBtn.disabled = true;

        setTimeout(() => {
            this.showToast('订阅成功！感谢您的关注', 'success');
            this.emailInput.value = '';
            this.subscribeBtn.textContent = '订阅';
            this.subscribeBtn.disabled = false;
        }, 2000);
    }

    // 验证邮箱格式
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    // 加载更多测评
    loadMoreReviews() {
        this.loadMoreBtn.textContent = '加载中...';
        this.loadMoreBtn.disabled = true;

        // 模拟加载更多内容
        setTimeout(() => {
            this.showToast('暂无更多内容', 'info');
            this.loadMoreBtn.textContent = '加载更多测评';
            this.loadMoreBtn.disabled = false;
        }, 1500);
    }

    // 处理分类点击
    handleCategoryClick(card) {
        const category = card.querySelector('.category-title').textContent;
        this.showToast(`正在加载 ${category} 相关测评...`, 'info');
        
        // 添加点击动画
        card.style.transform = 'scale(0.95)';
        setTimeout(() => {
            card.style.transform = 'scale(1)';
        }, 150);
    }

    // 处理文章卡片点击
    handleCardClick(e, card) {
        // 如果点击的是按钮，不处理卡片点击
        if (e.target.closest('.action-btn') || e.target.closest('.play-btn')) {
            return;
        }

        const title = card.querySelector('.card-title').textContent;
        this.showToast(`正在加载 "${title}" 的详细测评...`, 'info');
        
        // 添加点击动画
        card.style.transform = 'scale(0.98)';
        setTimeout(() => {
            card.style.transform = 'scale(1)';
        }, 150);
    }

    // 处理滚动事件
    handleScroll() {
        this.updateNavbarState();
        this.parallaxEffect();
    }

    // 视差效果
    parallaxEffect() {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero');
        
        if (hero) {
            const rate = scrolled * -0.5;
            hero.style.transform = `translateY(${rate}px)`;
        }
    }

    // 处理窗口大小变化
    handleResize() {
        // 如果窗口变大，关闭移动端菜单
        if (window.innerWidth > 768) {
            this.navMenu.classList.remove('active');
            this.navToggle.classList.remove('active');
            document.body.classList.remove('nav-open');
        }
    }

    // 处理键盘事件
    handleKeyboard(e) {
        // ESC键关闭移动端菜单
        if (e.key === 'Escape') {
            this.navMenu.classList.remove('active');
            this.navToggle.classList.remove('active');
            document.body.classList.remove('nav-open');
        }

        // 空格键或回车键滚动到下一个部分
        if (e.key === ' ' || e.key === 'Enter') {
            if (e.target === document.body) {
                e.preventDefault();
                this.scrollToNextSection();
            }
        }
    }

    // 滚动到下一个部分
    scrollToNextSection() {
        const currentScroll = window.scrollY;
        const sections = Array.from(this.sections);
        
        for (let section of sections) {
            if (section.offsetTop > currentScroll + 100) {
                this.smoothScrollTo(`#${section.id}`);
                break;
            }
        }
    }

    // 显示Toast通知
    showToast(message, type = 'info') {
        // 移除现有的toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${message}</span>
            <button class="toast-close">&times;</button>
        `;

        // 添加样式
        toast.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: white;
            border: 1px solid #e5e7eb;
            border-radius: 8px;
            padding: 1rem;
            box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
            display: flex;
            align-items: center;
            gap: 0.75rem;
            z-index: 10000;
            max-width: 400px;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(toast);

        // 关闭按钮事件
        toast.querySelector('.toast-close').addEventListener('click', () => {
            toast.remove();
        });

        // 自动移除
        setTimeout(() => {
            if (toast.parentNode) {
                toast.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }
        }, 5000);
    }

    // 搜索功能
    initializeSearch() {
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.placeholder = '搜索测评文章...';
        searchInput.className = 'search-input';
        
        // 添加到导航栏
        const navContainer = document.querySelector('.nav-container');
        navContainer.appendChild(searchInput);

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            this.filterReviews(query);
        });
    }

    // 过滤测评文章
    filterReviews(query) {
        this.reviewCards.forEach(card => {
            const title = card.querySelector('.card-title').textContent.toLowerCase();
            const description = card.querySelector('.card-description').textContent.toLowerCase();
            const category = card.querySelector('.category').textContent.toLowerCase();
            
            if (title.includes(query) || description.includes(query) || category.includes(query)) {
                card.style.display = 'block';
                card.classList.add('fade-in');
            } else {
                card.style.display = 'none';
            }
        });
    }

    // 主题切换功能
    initializeThemeToggle() {
        const themeToggle = document.createElement('button');
        themeToggle.className = 'theme-toggle';
        themeToggle.innerHTML = '🌙';
        themeToggle.title = '切换主题';

        const navContainer = document.querySelector('.nav-container');
        navContainer.appendChild(themeToggle);

        themeToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark-theme');
            const isDark = document.body.classList.contains('dark-theme');
            themeToggle.innerHTML = isDark ? '☀️' : '🌙';
            
            // 保存主题偏好
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        });

        // 加载保存的主题
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark') {
            document.body.classList.add('dark-theme');
            themeToggle.innerHTML = '☀️';
        }
    }

    // 懒加载图片
    initializeLazyLoading() {
        const images = document.querySelectorAll('img[loading="lazy"]');
        
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => {
            imageObserver.observe(img);
        });
    }

    // 性能监控
    initializePerformanceMonitoring() {
        // 监控页面加载性能
        window.addEventListener('load', () => {
            const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
            console.log(`页面加载时间: ${loadTime}ms`);
        });

        // 监控用户交互
        let interactionCount = 0;
        document.addEventListener('click', () => {
            interactionCount++;
            if (interactionCount === 10) {
                console.log('用户活跃度: 高');
            }
        });
    }
}

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }

    .share-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    }

    .share-modal-content {
        background: white;
        padding: 2rem;
        border-radius: 12px;
        text-align: center;
        max-width: 400px;
        width: 90%;
    }

    .share-options {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
        margin: 1.5rem 0;
    }

    .share-option {
        padding: 0.75rem;
        border: 1px solid #e5e7eb;
        border-radius: 8px;
        background: white;
        cursor: pointer;
        transition: all 0.2s ease;
    }

    .share-option:hover {
        background: #f3f4f6;
        border-color: #6366f1;
    }

    .close-modal {
        background: #6366f1;
        color: white;
        border: none;
        padding: 0.5rem 1.5rem;
        border-radius: 6px;
        cursor: pointer;
    }

    .navbar.scrolled {
        background: rgba(255, 255, 255, 0.98);
        box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
    }

    .dark-theme {
        --bg-primary: #111827;
        --bg-secondary: #1f2937;
        --bg-tertiary: #374151;
        --text-primary: #f9fafb;
        --text-secondary: #d1d5db;
        --text-muted: #9ca3af;
        --border-color: #374151;
    }

    .search-input {
        padding: 0.5rem 1rem;
        border: 1px solid #e5e7eb;
        border-radius: 6px;
        background: white;
        font-size: 0.875rem;
        width: 200px;
    }

    .theme-toggle {
        background: none;
        border: 1px solid #e5e7eb;
        border-radius: 6px;
        padding: 0.5rem;
        cursor: pointer;
        font-size: 1.25rem;
        transition: all 0.2s ease;
    }

    .theme-toggle:hover {
        background: #f3f4f6;
    }

    .nav-open {
        overflow: hidden;
    }

    img.loaded {
        opacity: 1;
        transition: opacity 0.3s ease;
    }

    img[loading="lazy"] {
        opacity: 0;
    }
`;
document.head.appendChild(style);

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    const app = new WebReviewApp();
    
    // 初始化额外功能
    app.initializeSearch();
    app.initializeThemeToggle();
    app.initializeLazyLoading();
    app.initializePerformanceMonitoring();
    
    // 显示欢迎消息
    setTimeout(() => {
        app.showToast('欢迎来到 WebReview！', 'success');
    }, 1000);
});

// 导出类供其他脚本使用
window.WebReviewApp = WebReviewApp;
