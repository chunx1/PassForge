// PassForge - 密码生成器核心功能
class PasswordGenerator {
    constructor() {
        this.initializeElements();
        this.initializeEventListeners();
        this.initializeTheme();
        this.loadHistory();
        this.loadFavorites();
    }

    // 初始化DOM元素
    initializeElements() {
        // 主要元素
        this.passwordOutput = document.getElementById('passwordOutput');
        this.copyBtn = document.getElementById('copyBtn');
        this.generateBtn = document.getElementById('generateBtn');
        this.batchBtn = document.getElementById('batchBtn');
        
        // 配置元素
        this.passwordLength = document.getElementById('passwordLength');
        this.lengthValue = document.getElementById('lengthValue');
        this.includeUppercase = document.getElementById('includeUppercase');
        this.includeLowercase = document.getElementById('includeLowercase');
        this.includeNumbers = document.getElementById('includeNumbers');
        this.includeSymbols = document.getElementById('includeSymbols');
        this.excludeSimilar = document.getElementById('excludeSimilar');
        this.excludeAmbiguous = document.getElementById('excludeAmbiguous');
        
        // 强度指示器
        this.strengthFill = document.getElementById('strengthFill');
        this.strengthText = document.getElementById('strengthText');
        
        // 历史记录和收藏夹
        this.historyList = document.getElementById('historyList');
        this.favoritesList = document.getElementById('favoritesList');
        this.clearHistory = document.getElementById('clearHistory');
        
        // 模态框
        this.batchModal = document.getElementById('batchModal');
        this.infoModal = document.getElementById('infoModal');
        this.closeBatchModal = document.getElementById('closeBatchModal');
        this.closeInfoModal = document.getElementById('closeInfoModal');
        this.batchCount = document.getElementById('batchCount');
        this.generateBatch = document.getElementById('generateBatch');
        this.exportBatch = document.getElementById('exportBatch');
        this.batchResults = document.getElementById('batchResults');
        
        // 主题切换
        this.themeToggle = document.getElementById('themeToggle');
        this.infoToggle = document.getElementById('infoToggle');
        
        // Toast容器
        this.toastContainer = document.getElementById('toastContainer');
    }

    // 初始化事件监听器
    initializeEventListeners() {
        // 密码生成
        this.generateBtn.addEventListener('click', () => this.generatePassword());
        this.batchBtn.addEventListener('click', () => this.openBatchModal());
        
        // 复制功能
        this.copyBtn.addEventListener('click', () => this.copyPassword());
        
        // 长度滑块
        this.passwordLength.addEventListener('input', (e) => {
            this.lengthValue.textContent = e.target.value;
            this.updatePresetButtons();
        });
        
        // 预设长度按钮
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const length = parseInt(e.target.dataset.length);
                this.passwordLength.value = length;
                this.lengthValue.textContent = length;
                this.updatePresetButtons();
            });
        });
        
        // 模板按钮
        document.querySelectorAll('.template-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.applyTemplate(e.target.dataset.template);
            });
        });
        
        // 字符类型变化时自动生成
        [this.includeUppercase, this.includeLowercase, this.includeNumbers, this.includeSymbols].forEach(checkbox => {
            checkbox.addEventListener('change', () => this.validateCharacterTypes());
        });
        
        // 批量生成
        this.generateBatch.addEventListener('click', () => this.generateBatchPasswords());
        this.exportBatch.addEventListener('click', () => this.exportBatchPasswords());
        
        // 模态框控制
        this.closeBatchModal.addEventListener('click', () => this.closeModal(this.batchModal));
        this.closeInfoModal.addEventListener('click', () => this.closeModal(this.infoModal));
        this.infoToggle.addEventListener('click', () => this.openModal(this.infoModal));
        
        // 历史记录
        this.clearHistory.addEventListener('click', () => this.clearHistoryList());
        
        // 主题切换
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        
        // 点击模态框外部关闭
        [this.batchModal, this.infoModal].forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal);
                }
            });
        });
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'g':
                        e.preventDefault();
                        this.generatePassword();
                        break;
                    case 'c':
                        if (this.passwordOutput.value) {
                            e.preventDefault();
                            this.copyPassword();
                        }
                        break;
                }
            }
            if (e.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    // 初始化主题
    initializeTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        this.setTheme(savedTheme);
    }

    // 设置主题
    setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const themeIcon = this.themeToggle.querySelector('.theme-icon');
        
        switch(theme) {
            case 'dark':
                themeIcon.textContent = '☀️';
                break;
            case 'high-contrast':
                themeIcon.textContent = '🔆';
                break;
            default:
                themeIcon.textContent = '🌙';
        }
        
        localStorage.setItem('theme', theme);
    }

    // 切换主题
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const themes = ['light', 'dark', 'high-contrast'];
        const currentIndex = themes.indexOf(currentTheme);
        const nextTheme = themes[(currentIndex + 1) % themes.length];
        this.setTheme(nextTheme);
    }

    // 验证字符类型选择
    validateCharacterTypes() {
        const hasAnyType = this.includeUppercase.checked || 
                          this.includeLowercase.checked || 
                          this.includeNumbers.checked || 
                          this.includeSymbols.checked;
        
        if (!hasAnyType) {
            this.showToast('请至少选择一种字符类型', 'warning');
            // 自动选择小写字母
            this.includeLowercase.checked = true;
        }
    }

    // 应用预设模板
    applyTemplate(template) {
        // 移除所有模板按钮的active类
        document.querySelectorAll('.template-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // 添加当前模板的active类
        document.querySelector(`[data-template="${template}"]`).classList.add('active');
        
        switch(template) {
            case 'simple':
                this.passwordLength.value = 8;
                this.includeUppercase.checked = true;
                this.includeLowercase.checked = true;
                this.includeNumbers.checked = true;
                this.includeSymbols.checked = false;
                this.excludeSimilar.checked = false;
                this.excludeAmbiguous.checked = false;
                break;
            case 'standard':
                this.passwordLength.value = 12;
                this.includeUppercase.checked = true;
                this.includeLowercase.checked = true;
                this.includeNumbers.checked = true;
                this.includeSymbols.checked = true;
                this.excludeSimilar.checked = false;
                this.excludeAmbiguous.checked = false;
                break;
            case 'strong':
                this.passwordLength.value = 16;
                this.includeUppercase.checked = true;
                this.includeLowercase.checked = true;
                this.includeNumbers.checked = true;
                this.includeSymbols.checked = true;
                this.excludeSimilar.checked = true;
                this.excludeAmbiguous.checked = false;
                break;
            case 'ultra':
                this.passwordLength.value = 24;
                this.includeUppercase.checked = true;
                this.includeLowercase.checked = true;
                this.includeNumbers.checked = true;
                this.includeSymbols.checked = true;
                this.excludeSimilar.checked = true;
                this.excludeAmbiguous.checked = true;
                break;
        }
        
        this.lengthValue.textContent = this.passwordLength.value;
        this.updatePresetButtons();
    }

    // 更新预设按钮状态
    updatePresetButtons() {
        const currentLength = parseInt(this.passwordLength.value);
        document.querySelectorAll('.preset-btn').forEach(btn => {
            const btnLength = parseInt(btn.dataset.length);
            btn.classList.toggle('active', btnLength === currentLength);
        });
    }

    // 生成密码
    generatePassword() {
        this.validateCharacterTypes();
        
        const options = {
            length: parseInt(this.passwordLength.value),
            includeUppercase: this.includeUppercase.checked,
            includeLowercase: this.includeLowercase.checked,
            includeNumbers: this.includeNumbers.checked,
            includeSymbols: this.includeSymbols.checked,
            excludeSimilar: this.excludeSimilar.checked,
            excludeAmbiguous: this.excludeAmbiguous.checked
        };
        
        const password = this.createPassword(options);
        this.passwordOutput.value = password;
        this.updatePasswordStrength(password);
        this.addToHistory(password, options);
        
        // 自动复制到剪贴板
        this.copyPassword();
    }

    // 创建密码
    createPassword(options) {
        let charset = '';
        
        if (options.includeUppercase) {
            charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        }
        if (options.includeLowercase) {
            charset += 'abcdefghijklmnopqrstuvwxyz';
        }
        if (options.includeNumbers) {
            charset += '0123456789';
        }
        if (options.includeSymbols) {
            charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';
        }
        
        // 排除相似字符
        if (options.excludeSimilar) {
            charset = charset.replace(/[0oO1lI]/g, '');
        }
        
        // 排除歧义字符
        if (options.excludeAmbiguous) {
            charset = charset.replace(/[{}[\]|\\]/g, '');
        }
        
        if (charset.length === 0) {
            throw new Error('没有可用的字符类型');
        }
        
        // 使用加密安全的随机数生成器
        const array = new Uint32Array(options.length);
        crypto.getRandomValues(array);
        
        let password = '';
        for (let i = 0; i < options.length; i++) {
            password += charset[array[i] % charset.length];
        }
        
        return password;
    }

    // 更新密码强度
    updatePasswordStrength(password) {
        const strength = this.calculatePasswordStrength(password);
        
        // 更新强度条
        this.strengthFill.className = 'strength-fill';
        this.strengthFill.classList.add(strength.level);
        
        // 更新强度文本
        this.strengthText.textContent = strength.text;
        this.strengthText.className = 'strength-text';
        this.strengthText.classList.add(strength.level);
    }

    // 计算密码强度
    calculatePasswordStrength(password) {
        let score = 0;
        const length = password.length;
        
        // 长度评分 (40%)
        if (length >= 8) score += 10;
        if (length >= 12) score += 10;
        if (length >= 16) score += 10;
        if (length >= 20) score += 10;
        
        // 字符类型多样性 (30%)
        if (/[a-z]/.test(password)) score += 7.5;
        if (/[A-Z]/.test(password)) score += 7.5;
        if (/[0-9]/.test(password)) score += 7.5;
        if (/[^a-zA-Z0-9]/.test(password)) score += 7.5;
        
        // 字符分布均匀性 (20%)
        const charCounts = {};
        for (let char of password) {
            charCounts[char] = (charCounts[char] || 0) + 1;
        }
        const maxCount = Math.max(...Object.values(charCounts));
        const uniformity = 1 - (maxCount - 1) / (length - 1);
        score += uniformity * 20;
        
        // 常见模式检测 (10%)
        const commonPatterns = [
            /123|abc|qwe|asd|zxc/i,
            /password|admin|user|test/i,
            /(.)\1{2,}/, // 重复字符
            /(.)(.)\1\2/, // 交替模式
        ];
        
        let patternPenalty = 0;
        commonPatterns.forEach(pattern => {
            if (pattern.test(password)) {
                patternPenalty += 2.5;
            }
        });
        score -= patternPenalty;
        
        // 确定强度等级
        if (score >= 80) {
            return { level: 'strong', text: '极强', score };
        } else if (score >= 60) {
            return { level: 'good', text: '强', score };
        } else if (score >= 40) {
            return { level: 'fair', text: '中等', score };
        } else {
            return { level: 'weak', text: '弱', score };
        }
    }

    // 复制密码
    async copyPassword() {
        if (!this.passwordOutput.value) {
            this.showToast('请先生成密码', 'warning');
            return;
        }
        
        try {
            await navigator.clipboard.writeText(this.passwordOutput.value);
            this.copyBtn.classList.add('copied');
            this.showToast('密码已复制到剪贴板', 'success');
            
            setTimeout(() => {
                this.copyBtn.classList.remove('copied');
            }, 2000);
        } catch (err) {
            // 降级方案
            this.passwordOutput.select();
            document.execCommand('copy');
            this.showToast('密码已复制到剪贴板', 'success');
        }
    }

    // 批量生成密码
    generateBatchPasswords() {
        const count = parseInt(this.batchCount.value) || 10;
        if (count < 1 || count > 100) {
            this.showToast('生成数量必须在1-100之间', 'error');
            return;
        }
        
        this.validateCharacterTypes();
        
        const options = {
            length: parseInt(this.passwordLength.value),
            includeUppercase: this.includeUppercase.checked,
            includeLowercase: this.includeLowercase.checked,
            includeNumbers: this.includeNumbers.checked,
            includeSymbols: this.includeSymbols.checked,
            excludeSimilar: this.excludeSimilar.checked,
            excludeAmbiguous: this.excludeAmbiguous.checked
        };
        
        this.batchPasswords = [];
        this.batchResults.innerHTML = '';
        
        for (let i = 0; i < count; i++) {
            try {
                const password = this.createPassword(options);
                this.batchPasswords.push(password);
                
                const item = document.createElement('div');
                item.className = 'batch-result-item';
                item.innerHTML = `
                    <span class="password-preview">${password}</span>
                    <div class="item-actions">
                        <button class="item-btn" onclick="passwordGenerator.copyBatchPassword('${password}')" title="复制">📋</button>
                        <button class="item-btn" onclick="passwordGenerator.addToFavorites('${password}')" title="收藏">⭐</button>
                    </div>
                `;
                this.batchResults.appendChild(item);
            } catch (err) {
                this.showToast('生成密码时出错', 'error');
                return;
            }
        }
        
        this.showToast(`成功生成 ${count} 个密码`, 'success');
    }

    // 复制批量密码中的单个密码
    async copyBatchPassword(password) {
        try {
            await navigator.clipboard.writeText(password);
            this.showToast('密码已复制', 'success');
        } catch (err) {
            this.showToast('复制失败', 'error');
        }
    }

    // 导出批量密码
    exportBatchPasswords() {
        if (!this.batchPasswords || this.batchPasswords.length === 0) {
            this.showToast('没有可导出的密码', 'warning');
            return;
        }
        
        const content = this.batchPasswords.join('\n');
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `passwords_${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('密码文件已下载', 'success');
    }

    // 添加到历史记录
    addToHistory(password, options) {
        const history = this.getHistory();
        const historyItem = {
            password,
            options,
            timestamp: Date.now(),
            strength: this.calculatePasswordStrength(password)
        };
        
        history.unshift(historyItem);
        
        // 限制历史记录数量
        if (history.length > 50) {
            history.splice(50);
        }
        
        localStorage.setItem('passwordHistory', JSON.stringify(history));
        this.renderHistory();
    }

    // 获取历史记录
    getHistory() {
        try {
            return JSON.parse(localStorage.getItem('passwordHistory') || '[]');
        } catch {
            return [];
        }
    }

    // 渲染历史记录
    renderHistory() {
        const history = this.getHistory();
        
        if (history.length === 0) {
            this.historyList.innerHTML = '<p class="empty-state">暂无生成记录</p>';
            return;
        }
        
        this.historyList.innerHTML = history.map(item => `
            <div class="history-item">
                <span class="password-preview">${item.password}</span>
                <div class="item-actions">
                    <button class="item-btn" onclick="passwordGenerator.copyHistoryPassword('${item.password}')" title="复制">📋</button>
                    <button class="item-btn" onclick="passwordGenerator.addToFavorites('${item.password}')" title="收藏">⭐</button>
                    <button class="item-btn" onclick="passwordGenerator.removeFromHistory(${item.timestamp})" title="删除">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    // 复制历史记录中的密码
    async copyHistoryPassword(password) {
        try {
            await navigator.clipboard.writeText(password);
            this.showToast('密码已复制', 'success');
        } catch (err) {
            this.showToast('复制失败', 'error');
        }
    }

    // 从历史记录中删除
    removeFromHistory(timestamp) {
        const history = this.getHistory();
        const filtered = history.filter(item => item.timestamp !== timestamp);
        localStorage.setItem('passwordHistory', JSON.stringify(filtered));
        this.renderHistory();
    }

    // 清空历史记录
    clearHistoryList() {
        if (confirm('确定要清空所有历史记录吗？')) {
            localStorage.removeItem('passwordHistory');
            this.renderHistory();
            this.showToast('历史记录已清空', 'success');
        }
    }

    // 加载历史记录
    loadHistory() {
        this.renderHistory();
    }

    // 添加到收藏夹
    addToFavorites(password) {
        const favorites = this.getFavorites();
        
        if (favorites.includes(password)) {
            this.showToast('密码已在收藏夹中', 'warning');
            return;
        }
        
        favorites.unshift(password);
        
        // 限制收藏夹数量
        if (favorites.length > 20) {
            favorites.splice(20);
        }
        
        localStorage.setItem('passwordFavorites', JSON.stringify(favorites));
        this.renderFavorites();
        this.showToast('已添加到收藏夹', 'success');
    }

    // 获取收藏夹
    getFavorites() {
        try {
            return JSON.parse(localStorage.getItem('passwordFavorites') || '[]');
        } catch {
            return [];
        }
    }

    // 渲染收藏夹
    renderFavorites() {
        const favorites = this.getFavorites();
        
        if (favorites.length === 0) {
            this.favoritesList.innerHTML = '<p class="empty-state">暂无收藏密码</p>';
            return;
        }
        
        this.favoritesList.innerHTML = favorites.map(password => `
            <div class="favorite-item">
                <span class="password-preview">${password}</span>
                <div class="item-actions">
                    <button class="item-btn" onclick="passwordGenerator.copyFavoritePassword('${password}')" title="复制">📋</button>
                    <button class="item-btn" onclick="passwordGenerator.removeFromFavorites('${password}')" title="删除">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    // 复制收藏夹中的密码
    async copyFavoritePassword(password) {
        try {
            await navigator.clipboard.writeText(password);
            this.showToast('密码已复制', 'success');
        } catch (err) {
            this.showToast('复制失败', 'error');
        }
    }

    // 从收藏夹中删除
    removeFromFavorites(password) {
        const favorites = this.getFavorites();
        const filtered = favorites.filter(p => p !== password);
        localStorage.setItem('passwordFavorites', JSON.stringify(filtered));
        this.renderFavorites();
        this.showToast('已从收藏夹删除', 'success');
    }

    // 加载收藏夹
    loadFavorites() {
        this.renderFavorites();
    }

    // 打开模态框
    openModal(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    // 关闭模态框
    closeModal(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    // 关闭所有模态框
    closeAllModals() {
        [this.batchModal, this.infoModal].forEach(modal => {
            this.closeModal(modal);
        });
    }

    // 打开批量生成模态框
    openBatchModal() {
        this.openModal(this.batchModal);
    }

    // 显示Toast通知
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
        `;
        
        this.toastContainer.appendChild(toast);
        
        // 自动移除
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    }
}

// 初始化应用
let passwordGenerator;

document.addEventListener('DOMContentLoaded', () => {
    passwordGenerator = new PasswordGenerator();
    
    // 显示欢迎消息
    setTimeout(() => {
        passwordGenerator.showToast('欢迎使用 PassForge！按 Ctrl+G 快速生成密码', 'info');
    }, 1000);
});

// 注册Service Worker (PWA支持)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
