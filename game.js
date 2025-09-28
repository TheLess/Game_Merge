// 游戏配置和状态
class MergeGame {
    constructor() {
        // 使用配置管理系统
        this.config = gameConfig;
        
        // 从配置中获取游戏参数
        this.boardRows = this.config.get('board.rows');
        this.boardCols = this.config.get('board.cols');
        this.generatorPos = this.config.get('board.generatorPos');
        
        this.board = [];
        this.score = 0;
        this.level = 1;
        this.orders = [];
        this.inventory = new Map();
        
        // 从配置中获取物品和权重配置
        this.itemConfig = this.config.get('items');
        this.generationWeights = this.config.get('weights');
        
        this.draggedItem = null;
        this.draggedFromCell = null;
        
        this.init();
    }
    
    init() {
        this.createBoard();
        this.setupEventListeners();
        this.generateRandomOrders();
        this.updateDisplay();
    }
    
    // 创建棋盘
    createBoard() {
        const boardElement = document.getElementById('gameBoard');
        boardElement.innerHTML = '';
        
        // 初始化棋盘数组
        this.board = Array(this.boardRows).fill().map(() => Array(this.boardCols).fill(null));
        
        // 创建棋盘格子
        for (let row = 0; row < this.boardRows; row++) {
            for (let col = 0; col < this.boardCols; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                // 标记生成器位置
                if (row === this.generatorPos.row && col === this.generatorPos.col) {
                    cell.classList.add('generator');
                }
                
                // 添加拖拽事件
                this.setupCellEvents(cell);
                
                boardElement.appendChild(cell);
            }
        }
    }
    
    // 设置格子事件
    setupCellEvents(cell) {
        cell.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (this.canDropItem(parseInt(cell.dataset.row), parseInt(cell.dataset.col))) {
                cell.classList.add('drag-over');
            }
        });
        
        cell.addEventListener('dragleave', () => {
            cell.classList.remove('drag-over');
        });
        
        cell.addEventListener('drop', (e) => {
            e.preventDefault();
            cell.classList.remove('drag-over');
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            this.handleDrop(row, col);
        });
    }
    
    // 设置事件监听器
    setupEventListeners() {
        document.getElementById('generateBtn').addEventListener('click', () => {
            this.generateItem();
        });
        
        document.getElementById('refreshOrdersBtn').addEventListener('click', () => {
            this.generateRandomOrders();
        });
        
        document.getElementById('loadConfigBtn').addEventListener('click', () => {
            document.getElementById('configFile').click();
        });
        
        document.getElementById('configFile').addEventListener('change', (e) => {
            this.loadConfig(e.target.files[0]);
        });
        
        document.getElementById('helpBtn').addEventListener('click', () => {
            this.showHelp();
        });
        
        document.getElementById('demoBtn').addEventListener('click', () => {
            this.startDemo();
        });
        
        // 添加键盘快捷键
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case ' ':
                case 'Enter':
                    e.preventDefault();
                    this.generateItem();
                    break;
                case 'r':
                case 'R':
                    if (e.ctrlKey) {
                        e.preventDefault();
                        this.generateRandomOrders();
                    }
                    break;
                case 'h':
                case 'H':
                    this.showHelp();
                    break;
            }
        });
    }
    
    // 生成物品
    generateItem() {
        const generatorCell = this.board[this.generatorPos.row][this.generatorPos.col];
        if (generatorCell !== null) {
            alert('生成器位置被占用！');
            return;
        }
        
        const itemId = this.getRandomItemByWeight();
        if (itemId) {
            this.board[this.generatorPos.row][this.generatorPos.col] = itemId;
            this.updateBoard();
            this.updateInventory();
            this.updateOrdersDisplay(); // 更新订单状态
        }
    }
    
    // 根据权重随机选择物品
    getRandomItemByWeight() {
        const totalWeight = this.generationWeights.reduce((sum, item) => sum + item.weight, 0);
        let random = Math.random() * totalWeight;
        
        for (const item of this.generationWeights) {
            random -= item.weight;
            if (random <= 0) {
                return item.itemId;
            }
        }
        
        return this.generationWeights[0].itemId;
    }
    
    // 检查是否可以放置物品
    canDropItem(row, col) {
        // 不能放在生成器位置（除非是生成器本身生成的）
        if (row === this.generatorPos.row && col === this.generatorPos.col) {
            return this.board[row][col] === null;
        }
        return true;
    }
    
    // 处理拖拽放置
    handleDrop(row, col) {
        if (!this.draggedItem || !this.draggedFromCell) return;
        
        const targetItem = this.board[row][col];
        
        // 如果目标位置为空，直接移动
        if (targetItem === null) {
            this.board[row][col] = this.draggedItem;
            this.board[this.draggedFromCell.row][this.draggedFromCell.col] = null;
        }
        // 如果目标位置有相同物品，进行合成
        else if (targetItem === this.draggedItem) {
            const mergedItem = this.mergeItems(this.draggedItem);
            if (mergedItem) {
                // 添加合成动画
                const targetCell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                const targetItemElement = targetCell.querySelector('.item');
                if (targetItemElement) {
                    targetItemElement.classList.add('merging');
                }
                
                this.board[row][col] = mergedItem;
                this.board[this.draggedFromCell.row][this.draggedFromCell.col] = null;
                const mergeMultiplier = this.config.get('scoring.mergeMultiplier');
                this.score += mergedItem * mergeMultiplier;
                this.checkLevelUp();
                
                // 显示合成消息
                const itemName = this.itemConfig.find(item => item.id === mergedItem)?.name || '未知物品';
                this.showMessage(`🔄 合成成功！获得 ${itemName}`, 'info');
            }
        }
        
        this.draggedItem = null;
        this.draggedFromCell = null;
        this.updateBoard();
        this.updateInventory();
        this.updateOrdersDisplay(); // 更新订单状态
        this.updateDisplay();
    }
    
    // 合成物品
    mergeItems(itemId) {
        const currentItem = this.itemConfig.find(item => item.id === itemId);
        if (!currentItem) return null;
        
        const nextLevel = currentItem.level + 1;
        const nextItem = this.itemConfig.find(item => item.level === nextLevel);
        
        return nextItem ? nextItem.id : null;
    }
    
    // 更新棋盘显示
    updateBoard() {
        const cells = document.querySelectorAll('.cell');
        
        cells.forEach(cell => {
            const row = parseInt(cell.dataset.row);
            const col = parseInt(cell.dataset.col);
            const itemId = this.board[row][col];
            
            // 清除之前的物品
            const existingItem = cell.querySelector('.item');
            if (existingItem) {
                existingItem.remove();
            }
            
            // 添加新物品
            if (itemId !== null) {
                const item = this.createItemElement(itemId, row, col);
                cell.appendChild(item);
                cell.classList.add('occupied');
            } else {
                cell.classList.remove('occupied');
            }
        });
    }
    
    // 创建物品元素
    createItemElement(itemId, row, col) {
        const itemConfig = this.itemConfig.find(item => item.id === itemId);
        if (!itemConfig) return null;
        
        const itemElement = document.createElement('div');
        itemElement.className = `item level-${itemConfig.level}`;
        itemElement.textContent = itemConfig.name;
        itemElement.draggable = true;
        
        // 添加生成动画
        itemElement.classList.add('spawning');
        const spawnDuration = this.config.get('animations.spawnDuration');
        setTimeout(() => itemElement.classList.remove('spawning'), spawnDuration);
        
        // 拖拽事件
        itemElement.addEventListener('dragstart', (e) => {
            this.draggedItem = itemId;
            this.draggedFromCell = { row, col };
            itemElement.classList.add('dragging');
        });
        
        itemElement.addEventListener('dragend', () => {
            itemElement.classList.remove('dragging');
        });
        
        return itemElement;
    }
    
    // 更新库存显示
    updateInventory() {
        this.inventory.clear();
        
        // 统计棋盘上的物品
        for (let row = 0; row < this.boardRows; row++) {
            for (let col = 0; col < this.boardCols; col++) {
                const itemId = this.board[row][col];
                if (itemId !== null) {
                    this.inventory.set(itemId, (this.inventory.get(itemId) || 0) + 1);
                }
            }
        }
        
        console.log('库存更新完成:', Array.from(this.inventory.entries()));
        
        // 更新显示
        const inventoryElement = document.getElementById('inventory');
        inventoryElement.innerHTML = '';
        
        this.itemConfig.forEach(item => {
            const count = this.inventory.get(item.id) || 0;
            if (count > 0) {
                const inventoryItem = document.createElement('div');
                inventoryItem.className = `inventory-item level-${item.level}`;
                inventoryItem.innerHTML = `
                    <div>${item.name}</div>
                    <div class="inventory-count">×${count}</div>
                `;
                inventoryElement.appendChild(inventoryItem);
            }
        });
        
        // 注意：不在这里调用updateOrdersDisplay，避免循环调用
    }
    
    // 生成随机订单
    generateRandomOrders() {
        this.orders = [];
        const orderConfig = this.config.get('orders.countRange');
        const orderCount = Math.floor(Math.random() * (orderConfig.max - orderConfig.min + 1)) + orderConfig.min;
        
        for (let i = 0; i < orderCount; i++) {
            const order = this.createRandomOrder(i + 1);
            this.orders.push(order);
        }
        
        this.updateOrdersDisplay();
    }
    
    // 创建随机订单
    createRandomOrder(orderNum) {
        const requirements = [];
        const orderConfig = this.config.get('orders');
        const itemTypesRange = orderConfig.itemTypesRange;
        const itemQuantityRange = orderConfig.itemQuantityRange;
        const itemSelectionLimit = orderConfig.itemSelectionLimit;
        const rewardMultiplier = orderConfig.rewardMultiplier;
        
        const itemCount = Math.floor(Math.random() * (itemTypesRange.max - itemTypesRange.min + 1)) + itemTypesRange.min;
        const usedItems = new Set(); // 防止重复选择相同物品
        
        for (let i = 0; i < itemCount; i++) {
            const availableItems = Math.min(itemSelectionLimit, this.itemConfig.length);
            let randomItem;
            let attempts = 0;
            
            // 尝试选择未使用的物品，最多尝试10次
            do {
                randomItem = this.itemConfig[Math.floor(Math.random() * availableItems)];
                attempts++;
            } while (usedItems.has(randomItem.id) && attempts < 10);
            
            // 如果所有物品都已使用，跳出循环
            if (usedItems.has(randomItem.id)) {
                break;
            }
            
            usedItems.add(randomItem.id);
            const quantity = Math.floor(Math.random() * (itemQuantityRange.max - itemQuantityRange.min + 1)) + itemQuantityRange.min;
            requirements.push({
                itemId: randomItem.id,
                quantity: quantity,
                name: randomItem.name
            });
        }
        
        const reward = requirements.reduce((sum, req) => sum + req.quantity * req.itemId * rewardMultiplier, 0);
        
        return {
            id: orderNum,
            title: `订单 #${orderNum}`,
            requirements: requirements,
            reward: reward,
            completed: false
        };
    }
    
    // 更新订单显示
    updateOrdersDisplay() {
        const ordersElement = document.getElementById('ordersList');
        ordersElement.innerHTML = '';
        
        this.orders.forEach(order => {
            const orderElement = document.createElement('div');
            orderElement.className = `order ${order.completed ? 'completed' : ''}`;
            
            const requirementsHtml = order.requirements.map(req => 
                `<span class="requirement">${req.name} ×${req.quantity}</span>`
            ).join('');
            
            const canComplete = this.canCompleteOrder(order);
            
            orderElement.innerHTML = `
                <div class="order-title">${order.title}</div>
                <div class="order-requirements">${requirementsHtml}</div>
                <div class="order-reward">奖励: ${order.reward} 分</div>
                <button class="complete-btn" ${!canComplete || order.completed ? 'disabled' : ''} 
                        onclick="game.completeOrder(${order.id})">
                    ${order.completed ? '已完成' : (canComplete ? '完成订单' : '材料不足')}
                </button>
            `;
            
            ordersElement.appendChild(orderElement);
        });
    }
    
    // 检查是否可以完成订单
    canCompleteOrder(order) {
        console.log('检查订单完成条件:', order.title);
        console.log('订单需求:', order.requirements);
        console.log('当前库存:', Array.from(this.inventory.entries()));
        
        const result = order.requirements.every(req => {
            const available = this.inventory.get(req.itemId) || 0;
            console.log(`物品 ${req.name} (ID:${req.itemId}): 需要 ${req.quantity}, 拥有 ${available}`);
            return available >= req.quantity;
        });
        
        console.log('订单可完成:', result);
        return result;
    }
    
    // 完成订单
    completeOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order || order.completed || !this.canCompleteOrder(order)) {
            return;
        }
        
        // 消耗物品
        order.requirements.forEach(req => {
            this.removeItemsFromBoard(req.itemId, req.quantity);
        });
        
        // 标记订单完成
        order.completed = true;
        this.score += order.reward;
        
        this.updateBoard();
        this.updateInventory();
        this.updateOrdersDisplay();
        this.updateDisplay();
        this.checkLevelUp();
        
        // 显示完成效果
        this.showCompletionEffect(order);
    }
    
    // 从棋盘移除指定数量的物品
    removeItemsFromBoard(itemId, quantity) {
        let removed = 0;
        for (let row = 0; row < this.boardRows && removed < quantity; row++) {
            for (let col = 0; col < this.boardCols && removed < quantity; col++) {
                if (this.board[row][col] === itemId) {
                    this.board[row][col] = null;
                    removed++;
                }
            }
        }
    }
    
    // 显示完成效果
    showCompletionEffect(order) {
        // 添加视觉效果
        const orderElements = document.querySelectorAll('.order');
        orderElements.forEach(el => {
            if (el.querySelector('.order-title').textContent === order.title) {
                el.classList.add('completing');
                const mergeDuration = this.config.get('animations.mergeDuration');
                setTimeout(() => el.classList.remove('completing'), mergeDuration);
            }
        });
        
        // 显示完成消息
        this.showMessage(`订单 ${order.title} 完成！获得 ${order.reward} 分！`, 'success');
        console.log(`订单 ${order.title} 完成！获得 ${order.reward} 分！`);
    }
    
    // 显示消息提示
    showMessage(text, type = 'info') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.textContent = text;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#48bb78' : '#4299e1'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease-out;
        `;
        
        document.body.appendChild(messageDiv);
        
        const messageDuration = this.config.get('animations.messageDuration');
        setTimeout(() => {
            messageDiv.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => messageDiv.remove(), 300);
        }, messageDuration);
    }
    
    // 检查升级
    checkLevelUp() {
        const levelUpInterval = this.config.get('scoring.levelUpInterval');
        const newLevel = Math.floor(this.score / levelUpInterval) + 1;
        if (newLevel > this.level) {
            this.level = newLevel;
            this.showLevelUpEffect();
        }
    }
    
    // 显示升级效果
    showLevelUpEffect() {
        this.showMessage(`🎉 恭喜升级到 ${this.level} 级！`, 'success');
        
        // 添加升级动画效果
        const levelElement = document.getElementById('level');
        const levelUpDuration = this.config.get('animations.levelUpDuration');
        levelElement.style.animation = `levelUp ${levelUpDuration}ms ease-out`;
        setTimeout(() => {
            levelElement.style.animation = '';
        }, levelUpDuration);
        
        console.log(`恭喜升级到 ${this.level} 级！`);
    }
    
    // 演示模式
    startDemo() {
        this.showMessage('🎮 开始演示模式！', 'info');
        
        // 自动生成一些物品
        const messageIntervals = this.config.get('demo.messageIntervals');
        setTimeout(() => {
            this.generateItem();
            this.showMessage('✨ 生成了第一个物品', 'info');
        }, messageIntervals[0]);
        
        setTimeout(() => {
            this.generateItem();
            this.showMessage('✨ 生成了第二个物品', 'info');
        }, messageIntervals[1]);
        
        setTimeout(() => {
            // 如果有相同物品，尝试合成
            this.tryAutoMerge();
        }, messageIntervals[2]);
        
        setTimeout(() => {
            this.showMessage('🎯 查看右侧的订单，尝试完成它们！', 'info');
        }, messageIntervals[3]);
    }
    
    // 尝试自动合成
    tryAutoMerge() {
        for (let row = 0; row < this.boardRows; row++) {
            for (let col = 0; col < this.boardCols; col++) {
                const item = this.board[row][col];
                if (item !== null) {
                    // 查找相邻的相同物品
                    const neighbors = [
                        {row: row-1, col: col},
                        {row: row+1, col: col},
                        {row: row, col: col-1},
                        {row: row, col: col+1}
                    ];
                    
                    for (const neighbor of neighbors) {
                        if (neighbor.row >= 0 && neighbor.row < this.boardRows && 
                            neighbor.col >= 0 && neighbor.col < this.boardCols &&
                            this.board[neighbor.row][neighbor.col] === item) {
                            
                            // 执行合成
                            const mergedItem = this.mergeItems(item);
                            if (mergedItem) {
                                this.board[row][col] = mergedItem;
                                this.board[neighbor.row][neighbor.col] = null;
                                const mergeMultiplier = this.config.get('scoring.mergeMultiplier');
                                this.score += mergedItem * mergeMultiplier;
                                this.updateBoard();
                                this.updateInventory();
                                this.updateOrdersDisplay(); // 更新订单状态
                                this.updateDisplay();
                                this.showMessage('🔄 自动合成成功！', 'info');
                                return;
                            }
                        }
                    }
                }
            }
        }
    }
    
    // 显示帮助信息
    showHelp() {
        const helpContent = `
            <h3>🎮 游戏帮助</h3>
            <div style="text-align: left; line-height: 1.6;">
                <h4>🎯 游戏目标</h4>
                <p>通过合成物品来完成订单，获得更高的分数！</p>
                
                <h4>🕹️ 操作方法</h4>
                <ul>
                    <li><strong>生成物品</strong>: 点击"生成物品"按钮或按空格键/回车键</li>
                    <li><strong>移动物品</strong>: 拖拽物品到空白位置</li>
                    <li><strong>合成物品</strong>: 将两个相同物品拖拽到一起</li>
                    <li><strong>完成订单</strong>: 拥有足够物品时点击"完成订单"</li>
                </ul>
                
                <h4>⌨️ 快捷键</h4>
                <ul>
                    <li><strong>空格/回车</strong>: 生成物品</li>
                    <li><strong>Ctrl+R</strong>: 刷新订单</li>
                    <li><strong>H</strong>: 显示帮助</li>
                </ul>
                
                <h4>💡 游戏技巧</h4>
                <ul>
                    <li>优先合成高级物品以节省空间</li>
                    <li>根据订单需求规划物品生成</li>
                    <li>注意生成器位置不能被占用</li>
                    <li>合理利用棋盘空间布局</li>
                </ul>
            </div>
        `;
        
        this.showModal('游戏帮助', helpContent);
    }
    
    // 显示模态框
    showModal(title, content) {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 2000;
            animation: fadeIn 0.3s ease-out;
        `;
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = `
            background: white;
            padding: 30px;
            border-radius: 15px;
            max-width: 600px;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 10px 30px rgba(0,0,0,0.3);
            animation: slideUp 0.3s ease-out;
        `;
        
        modalContent.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                <h2 style="margin: 0; color: #4a5568;">${title}</h2>
                <button onclick="this.closest('.modal').remove()" style="
                    background: #e53e3e;
                    color: white;
                    border: none;
                    width: 30px;
                    height: 30px;
                    border-radius: 50%;
                    cursor: pointer;
                    font-size: 16px;
                ">×</button>
            </div>
            ${content}
        `;
        
        modal.className = 'modal';
        modal.appendChild(modalContent);
        document.body.appendChild(modal);
        
        // 点击背景关闭
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });
    }
    
    // 更新显示
    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
    }
    
    // 加载配置文件
    async loadConfig(file) {
        if (!file) return;
        
        try {
            await this.config.loadFromFile(file);
            
            // 重新获取配置
            this.boardRows = this.config.get('board.rows');
            this.boardCols = this.config.get('board.cols');
            this.generatorPos = this.config.get('board.generatorPos');
            this.itemConfig = this.config.get('items');
            this.generationWeights = this.config.get('weights');
            
            // 重新初始化游戏
            this.createBoard();
            this.generateRandomOrders();
            this.updateBoard();
            this.updateInventory();
            this.updateDisplay();
            
            alert('配置加载成功！');
        } catch (error) {
            alert('配置文件格式错误！');
            console.error('配置加载失败:', error);
        }
    }
}

// 调试函数：手动检查订单状态
function debugOrderStatus() {
    if (!game) {
        console.log('游戏未初始化');
        return;
    }
    
    console.log('=== 订单调试信息 ===');
    console.log('当前订单数量:', game.orders.length);
    console.log('当前库存:', Array.from(game.inventory.entries()));
    
    game.orders.forEach((order, index) => {
        console.log(`\n订单 ${index + 1}: ${order.title}`);
        console.log('需求:', order.requirements);
        console.log('是否可完成:', game.canCompleteOrder(order));
        console.log('是否已完成:', order.completed);
    });
}

// 初始化游戏
let game;
document.addEventListener('DOMContentLoaded', () => {
    game = new MergeGame();
    // 导出游戏实例和调试函数供调试使用
    window.game = game;
    window.debugOrderStatus = debugOrderStatus;
    
    console.log('游戏已加载，可以在控制台使用 debugOrderStatus() 来调试订单状态');
});
