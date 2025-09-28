# 🔧 游戏配置系统说明

## 概述

本项目已经重构为使用统一的配置管理系统，所有游戏参数都集中在配置文件中管理，便于调整和维护。

## 文件结构

```
MergeGame/
├── config.js          # 配置管理核心模块
├── config.json        # 主配置文件
├── config_extended.json # 扩展配置文件（包含emoji）
├── test_config.html   # 配置系统测试页面
└── CONFIG_README.md   # 本说明文件
```

## 配置系统特性

### ✨ 主要功能

- **统一管理**: 所有配置参数集中管理
- **动态加载**: 支持运行时加载配置文件
- **类型安全**: 配置验证和类型检查
- **嵌套访问**: 支持点号分隔的嵌套路径访问
- **深度合并**: 智能合并配置对象
- **导出功能**: 可导出当前配置为JSON

### 🎯 配置项分类

#### 1. 游戏板配置 (`board`)
```json
{
  "board": {
    "rows": 9,           // 棋盘行数
    "cols": 7,           // 棋盘列数
    "generatorPos": {    // 生成器位置
      "row": 0,
      "col": 0
    }
  }
}
```

#### 2. 物品配置 (`items`)
```json
{
  "items": [
    {
      "id": 1,           // 物品ID
      "name": "苹果",     // 物品名称
      "level": 1,        // 物品等级
      "color": "#e53e3e" // 物品颜色
    }
  ]
}
```

#### 3. 生成权重配置 (`weights`)
```json
{
  "weights": [
    {
      "itemId": 1,       // 物品ID
      "weight": 40       // 生成权重
    }
  ]
}
```

#### 4. 订单配置 (`orders`)
```json
{
  "orders": {
    "countRange": { "min": 2, "max": 4 },        // 订单数量范围
    "itemTypesRange": { "min": 1, "max": 3 },    // 每个订单物品种类范围
    "itemQuantityRange": { "min": 1, "max": 3 }, // 每种物品数量范围
    "itemSelectionLimit": 6,                     // 订单物品选择范围（前N种）
    "rewardMultiplier": 20                       // 奖励计算倍数
  }
}
```

#### 5. 分数和等级配置 (`scoring`)
```json
{
  "scoring": {
    "mergeMultiplier": 10,    // 合成奖励倍数
    "levelUpInterval": 1000   // 升级所需分数间隔
  }
}
```

#### 6. 动画配置 (`animations`)
```json
{
  "animations": {
    "spawnDuration": 600,     // 生成动画时长（毫秒）
    "mergeDuration": 800,     // 合成动画时长（毫秒）
    "messageDuration": 3000,  // 消息显示时长（毫秒）
    "levelUpDuration": 1000   // 升级动画时长（毫秒）
  }
}
```

#### 7. 演示模式配置 (`demo`)
```json
{
  "demo": {
    "stepInterval": 1000,                    // 演示步骤间隔
    "messageIntervals": [1000, 2000, 3000, 4000] // 各步骤消息间隔
  }
}
```

#### 8. UI配置 (`ui`)
```json
{
  "ui": {
    "messagePosition": { "top": "20px", "right": "20px" }, // 消息位置
    "modalMaxWidth": "600px",                               // 模态框最大宽度
    "gridGap": "5px"                                       // 网格间隙
  }
}
```

#### 9. 快捷键配置 (`hotkeys`)
```json
{
  "hotkeys": {
    "generate": [" ", "Enter"],    // 生成物品快捷键
    "refreshOrders": ["r", "R"],   // 刷新订单快捷键
    "help": ["h", "H"]             // 帮助快捷键
  }
}
```

## API 使用说明

### 基本用法

```javascript
// 获取配置项
const boardRows = gameConfig.get('board.rows');
const orderConfig = gameConfig.get('orders');

// 设置配置项
gameConfig.set('scoring.mergeMultiplier', 15);
gameConfig.set('new.nested.value', 'test');

// 加载配置文件
await gameConfig.loadFromFile(file);

// 验证配置
const validation = gameConfig.validate();
if (!validation.isValid) {
    console.error('配置错误:', validation.errors);
}

// 导出配置
const configJson = gameConfig.exportConfig();
```

### 高级功能

```javascript
// 深度合并配置
gameConfig.mergeConfig({
    orders: {
        countRange: { min: 3, max: 5 }
    }
});

// 重置为默认配置
gameConfig.reset();

// 获取默认配置副本
const defaultConfig = gameConfig.getDefaultConfig();
```

## 配置文件格式

### 标准格式
配置文件必须是有效的JSON格式，包含所需的配置节点。

### 示例配置文件
```json
{
  "board": {
    "rows": 9,
    "cols": 7,
    "generatorPos": { "row": 0, "col": 0 }
  },
  "items": [
    { "id": 1, "name": "🍎", "level": 1, "color": "#e53e3e" }
  ],
  "weights": [
    { "itemId": 1, "weight": 40 }
  ],
  "orders": {
    "countRange": { "min": 2, "max": 4 },
    "rewardMultiplier": 20
  }
}
```

## 测试和调试

### 配置系统测试
打开 `test_config.html` 进行配置系统的完整测试：
- 配置系统状态检查
- 配置项验证
- 配置读取测试
- 配置修改测试
- 配置导出功能

### 浏览器控制台调试
```javascript
// 在浏览器控制台中可以直接访问配置
console.log(gameConfig.get('board.rows'));
gameConfig.set('scoring.mergeMultiplier', 20);
console.log(gameConfig.exportConfig());
```

## 迁移指南

### 从硬编码到配置系统

**之前的硬编码方式:**
```javascript
const boardRows = 9;
const orderCount = Math.floor(Math.random() * 3) + 2;
this.score += mergedItem * 10;
```

**现在的配置方式:**
```javascript
const boardRows = this.config.get('board.rows');
const orderConfig = this.config.get('orders.countRange');
const orderCount = Math.floor(Math.random() * (orderConfig.max - orderConfig.min + 1)) + orderConfig.min;
const mergeMultiplier = this.config.get('scoring.mergeMultiplier');
this.score += mergedItem * mergeMultiplier;
```

## 最佳实践

1. **配置验证**: 在加载配置后始终进行验证
2. **错误处理**: 妥善处理配置加载失败的情况
3. **默认值**: 为所有配置项提供合理的默认值
4. **文档更新**: 添加新配置项时及时更新文档
5. **版本控制**: 对配置文件进行版本控制管理

## 故障排除

### 常见问题

1. **配置加载失败**
   - 检查JSON格式是否正确
   - 确认文件路径是否正确
   - 查看浏览器控制台错误信息

2. **配置项不存在**
   - 使用 `gameConfig.validate()` 检查配置完整性
   - 确认配置路径拼写正确

3. **类型错误**
   - 检查配置项的数据类型是否符合预期
   - 使用配置验证功能进行检查

### 调试技巧

```javascript
// 检查配置是否正确加载
console.log('配置状态:', gameConfig.validate());

// 查看当前所有配置
console.log('当前配置:', gameConfig.exportConfig());

// 检查特定配置项
console.log('订单配置:', gameConfig.get('orders'));
```

## 更新日志

- **v1.0**: 初始配置系统实现
- 统一管理所有游戏参数
- 支持动态配置加载
- 提供配置验证功能
- 完整的测试套件

---

📝 **注意**: 修改配置后建议进行完整测试，确保游戏功能正常运行。
