# 网球版消消乐 (Tennis Match Puzzle)

一个基于网球主题的消消乐游戏，使用纯 JavaScript、HTML5 和 CSS3 开发。

## 🎾 游戏特色

- **经典消消乐玩法**: 交换相邻方块，形成3个或更多相同图标的连线
- **网球主题**: 6种网球元素 - 网球、球拍、奖杯、球场、球鞋、球网
- **流畅动画**: 300ms 过渡动画，60fps 渲染性能
- **响应式设计**: 支持桌面和移动设备
- **音效支持**: 可选的 Web Audio API 音效系统
- **本地存储**: 游戏进度和最高分数保存

## 🚀 快速开始

### 系统要求

- 现代浏览器 (支持 ES6+)
- Python 3.x 或 Node.js (用于本地服务器)
- 可选: Git (用于克隆项目)

### 安装和运行

#### 方法 1: 使用 Python (推荐)

```bash
# 克隆项目
git clone <repository-url>
cd tennis-match-puzzle

# 启动本地服务器
python -m http.server 8000

# 在浏览器中打开
open http://localhost:8000
```

#### 方法 2: 使用 Node.js

```bash
# 安装依赖
npm install

# 启动服务器
npm run serve
# 或者
npm run serve:node

# 在浏览器中打开
open http://localhost:8000
```

#### 方法 3: 使用 PHP

```bash
# 启动 PHP 内置服务器
php -S localhost:8000

# 在浏览器中打开
open http://localhost:8000
```

#### 方法 4: 直接打开文件

对于简单测试，可以直接在浏览器中打开 `index.html` 文件，但某些功能可能受限。

## 🎮 游戏玩法

1. **开始游戏**: 点击"开始游戏"按钮
2. **交换方块**: 点击相邻的两个方块进行交换
3. **形成连线**: 创建3个或更多相同图标的水平或垂直连线
4. **获得分数**: 
   - 3个连线: 100分
   - 4个连线: 200分
   - 5个或更多: 500分
   - 连击奖励: 额外倍数加成
5. **升级**: 达到目标分数进入下一关

## 🛠️ 开发环境

### 项目结构

```
tennis-match-puzzle/
├── index.html              # 游戏主页面
├── css/
│   ├── styles.css         # 主样式表和网球主题
│   └── animations.css     # 动画定义
├── js/
│   ├── models/
│   │   ├── GameModel.js   # 游戏状态管理
│   │   └── MatchEngine.js # 匹配检测算法
│   ├── views/
│   │   └── GameView.js    # DOM渲染和动画
│   ├── controllers/
│   │   └── GameController.js # 输入处理和游戏流程
│   ├── utils/
│   │   ├── constants.js   # 游戏常量
│   │   ├── errors.js      # 错误处理
│   │   ├── AudioManager.js # 音频管理
│   │   └── PerformanceMonitor.js # 性能监控
│   └── main.js           # 游戏初始化
├── assets/
│   ├── images/           # 网球主题图标
│   └── sounds/           # 音效文件
└── tests/               # 测试文件
```

### 开发命令

```bash
# 安装开发依赖
npm install

# 运行测试
npm test

# 监听模式运行测试
npm run test:watch

# 生成测试覆盖率报告
npm run test:coverage

# 代码检查
npm run lint

# 自动修复代码风格
npm run lint:fix

# 启动开发服务器
npm run serve
```

### 技术栈

- **前端**: HTML5, CSS3, JavaScript (ES6+)
- **架构**: MVC 设计模式
- **动画**: CSS3 Transitions
- **音频**: Web Audio API
- **存储**: Local Storage
- **测试**: Jest + JSDOM
- **代码检查**: ESLint

## 🧪 测试

项目包含全面的测试套件：

```bash
# 运行所有测试
npm test

# 运行特定测试文件
npm test -- GameModel.test.js

# 生成详细的覆盖率报告
npm run test:coverage

# 运行综合测试
node run-comprehensive-tests.js
```

### 测试覆盖范围

- 单元测试: 所有核心类和工具函数
- 集成测试: 组件间交互
- 端到端测试: 完整游戏流程
- 性能测试: 动画和渲染性能
- 兼容性测试: 跨浏览器支持
- 响应式测试: 移动设备适配

## 📱 浏览器兼容性

### 支持的浏览器

- **Chrome**: 60+
- **Firefox**: 55+
- **Safari**: 12+
- **Edge**: 79+
- **移动浏览器**: iOS Safari 12+, Chrome Mobile 60+

### 必需的浏览器特性

- ES6+ 支持 (类、箭头函数、const/let)
- CSS3 变换和过渡
- 触摸事件 (移动设备)
- Local Storage
- Web Audio API (可选，有降级方案)

## 🎨 自定义和扩展

### 添加新的瓦片类型

1. 在 `js/utils/constants.js` 中添加新的 `TileType`
2. 在 `css/styles.css` 中添加对应的样式
3. 在 `assets/images/` 中添加图标文件

### 修改游戏配置

编辑 `js/utils/constants.js` 中的 `GameConfig` 对象：

```javascript
export const GameConfig = {
    GRID_WIDTH: 8,           // 网格宽度
    GRID_HEIGHT: 8,          // 网格高度
    MIN_MATCH_LENGTH: 3,     // 最小匹配长度
    ANIMATION_DURATION: 300, // 动画持续时间
    TILE_SIZE: 60           // 瓦片大小
};
```

### 添加新的音效

1. 将音频文件放入 `assets/sounds/` 目录
2. 在 `js/utils/AudioManager.js` 中注册新音效
3. 在适当的游戏事件中调用音效

## 🐛 故障排除

### 常见问题

**问题**: 游戏无法加载
- **解决**: 确保使用 HTTP 服务器而不是直接打开文件
- **原因**: ES6 模块需要 HTTP 协议

**问题**: 音效不工作
- **解决**: 检查浏览器是否支持 Web Audio API
- **备选**: 游戏会自动降级到无音效模式

**问题**: 移动设备上触摸不响应
- **解决**: 确保 viewport meta 标签正确设置
- **检查**: 浏览器开发者工具中的触摸事件

**问题**: 动画卡顿
- **解决**: 检查浏览器性能，关闭其他标签页
- **优化**: 使用 `PerformanceMonitor` 检查帧率

### 调试模式

在浏览器控制台中启用调试：

```javascript
// 启用性能监控
window.game.performanceMonitor.enable();

// 查看游戏状态
console.log(window.game.model.getState());

// 启用详细日志
localStorage.setItem('debug', 'true');
```

## 📄 许可证

MIT License - 详见 LICENSE 文件

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

### 开发流程

1. Fork 项目
2. 创建功能分支: `git checkout -b feature/new-feature`
3. 提交更改: `git commit -am 'Add new feature'`
4. 推送分支: `git push origin feature/new-feature`
5. 提交 Pull Request

### 代码规范

- 使用 ESLint 进行代码检查
- 遵循 MVC 架构模式
- 编写单元测试覆盖新功能
- 保持代码注释的中英文一致性

## 📞 支持

如有问题或建议，请：

1. 查看本 README 的故障排除部分
2. 搜索现有的 Issues
3. 创建新的 Issue 并提供详细信息

---

**享受游戏！🎾**# Amplify_KiroGames
