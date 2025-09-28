/**
 * 游戏配置管理模块
 * 统一管理所有游戏配置参数
 */
class GameConfig {
    constructor() {
        // 默认配置
        this.config = {
            // 游戏板配置
            board: {
                rows: 9,
                cols: 7,
                generatorPos: { row: 0, col: 0 }
            },
            
            // 物品配置
            items: [
                { id: 1, name: '苹果', level: 1, color: '#e53e3e' },
                { id: 2, name: '橙子', level: 2, color: '#dd6b20' },
                { id: 3, name: '香蕉', level: 3, color: '#d69e2e' },
                { id: 4, name: '葡萄', level: 4, color: '#38a169' },
                { id: 5, name: '草莓', level: 5, color: '#3182ce' },
                { id: 6, name: '蓝莓', level: 6, color: '#805ad5' },
                { id: 7, name: '樱桃', level: 7, color: '#d53f8c' },
                { id: 8, name: '芒果', level: 8, color: '#319795' },
                { id: 9, name: '菠萝', level: 9, color: '#f56500' },
                { id: 10, name: '西瓜', level: 10, color: '#22543d' }
            ],
            
            // 生成权重配置
            weights: [
                { itemId: 1, weight: 84 },
                { itemId: 2, weight: 10 },
                { itemId: 3, weight: 5 },
                { itemId: 4, weight: 1 }
            ],
            
            // 订单配置
            orders: {
                // 订单数量范围
                countRange: { min: 2, max: 4 },
                // 每个订单的物品种类范围
                itemTypesRange: { min: 1, max: 3 },
                // 每种物品的数量范围
                itemQuantityRange: { min: 1, max: 1 },
                // 订单物品选择范围（从前几种物品中选择）
                itemSelectionLimit: 6,
                // 奖励计算倍数
                rewardMultiplier: 2
            },
            
            // 分数和等级配置
            scoring: {
                // 合成奖励倍数
                mergeMultiplier: 10,
                // 升级所需分数间隔
                levelUpInterval: 1000
            },
            
            // 动画配置
            animations: {
                // 生成动画时长（毫秒）
                spawnDuration: 600,
                // 合成动画时长（毫秒）
                mergeDuration: 800,
                // 消息显示时长（毫秒）
                messageDuration: 3000,
                // 升级动画时长（毫秒）
                levelUpDuration: 1000
            },
            
            // 演示模式配置
            demo: {
                // 演示步骤间隔时间（毫秒）
                stepInterval: 1000,
                // 演示消息显示间隔
                messageIntervals: [1000, 2000, 3000, 4000]
            },
            
            // UI配置
            ui: {
                // 消息框位置
                messagePosition: { top: '20px', right: '20px' },
                // 模态框最大宽度
                modalMaxWidth: '600px',
                // 网格间隙
                gridGap: '5px'
            },
            
            // 快捷键配置
            hotkeys: {
                generate: [' ', 'Enter'],
                refreshOrders: ['r', 'R'],
                help: ['h', 'H']
            }
        };
    }
    
    /**
     * 获取配置项
     * @param {string} path - 配置路径，支持点号分隔的嵌套路径
     * @returns {*} 配置值
     */
    get(path) {
        const keys = path.split('.');
        let value = this.config;
        
        for (const key of keys) {
            if (value && typeof value === 'object' && key in value) {
                value = value[key];
            } else {
                console.warn(`配置项 "${path}" 不存在`);
                return undefined;
            }
        }
        
        return value;
    }
    
    /**
     * 设置配置项
     * @param {string} path - 配置路径
     * @param {*} value - 配置值
     */
    set(path, value) {
        const keys = path.split('.');
        let target = this.config;
        
        for (let i = 0; i < keys.length - 1; i++) {
            const key = keys[i];
            if (!(key in target) || typeof target[key] !== 'object') {
                target[key] = {};
            }
            target = target[key];
        }
        
        target[keys[keys.length - 1]] = value;
    }
    
    /**
     * 从JSON文件加载配置
     * @param {File} file - 配置文件
     * @returns {Promise} 加载结果
     */
    loadFromFile(file) {
        return new Promise((resolve, reject) => {
            if (!file) {
                reject(new Error('未提供配置文件'));
                return;
            }
            
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const loadedConfig = JSON.parse(e.target.result);
                    this.mergeConfig(loadedConfig);
                    console.log('配置加载成功！', loadedConfig);
                    resolve(loadedConfig);
                } catch (error) {
                    console.error('配置加载失败:', error);
                    reject(error);
                }
            };
            reader.onerror = () => reject(new Error('文件读取失败'));
            reader.readAsText(file);
        });
    }
    
    /**
     * 合并配置
     * @param {Object} newConfig - 新配置对象
     */
    mergeConfig(newConfig) {
        // 深度合并配置
        this.config = this.deepMerge(this.config, newConfig);
    }
    
    /**
     * 深度合并对象
     * @param {Object} target - 目标对象
     * @param {Object} source - 源对象
     * @returns {Object} 合并后的对象
     */
    deepMerge(target, source) {
        const result = { ...target };
        
        for (const key in source) {
            if (source.hasOwnProperty(key)) {
                if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                    result[key] = this.deepMerge(result[key] || {}, source[key]);
                } else {
                    result[key] = source[key];
                }
            }
        }
        
        return result;
    }
    
    /**
     * 导出当前配置为JSON
     * @returns {string} JSON字符串
     */
    exportConfig() {
        return JSON.stringify(this.config, null, 2);
    }
    
    /**
     * 重置为默认配置
     */
    reset() {
        this.config = this.getDefaultConfig();
    }
    
    /**
     * 获取默认配置的副本
     * @returns {Object} 默认配置
     */
    getDefaultConfig() {
        // 返回默认配置的深拷贝
        return JSON.parse(JSON.stringify(this.config));
    }
    
    /**
     * 验证配置的完整性
     * @returns {Object} 验证结果
     */
    validate() {
        const errors = [];
        const warnings = [];
        
        // 验证必需的配置项
        const requiredPaths = [
            'board.rows',
            'board.cols',
            'items',
            'weights',
            'orders.countRange',
            'scoring.mergeMultiplier'
        ];
        
        for (const path of requiredPaths) {
            if (this.get(path) === undefined) {
                errors.push(`缺少必需的配置项: ${path}`);
            }
        }
        
        // 验证物品配置
        const items = this.get('items');
        if (Array.isArray(items)) {
            items.forEach((item, index) => {
                if (!item.id || !item.name || !item.level) {
                    errors.push(`物品配置 [${index}] 缺少必需字段`);
                }
            });
        }
        
        // 验证权重配置
        const weights = this.get('weights');
        if (Array.isArray(weights)) {
            weights.forEach((weight, index) => {
                if (!weight.itemId || !weight.weight) {
                    errors.push(`权重配置 [${index}] 缺少必需字段`);
                }
            });
        }
        
        return {
            isValid: errors.length === 0,
            errors,
            warnings
        };
    }
}

// 创建全局配置实例
const gameConfig = new GameConfig();

// 导出配置实例和类
if (typeof module !== 'undefined' && module.exports) {
    // Node.js 环境
    module.exports = { GameConfig, gameConfig };
} else {
    // 浏览器环境
    window.GameConfig = GameConfig;
    window.gameConfig = gameConfig;
}
