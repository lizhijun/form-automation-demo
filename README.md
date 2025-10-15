# 表单自动化示例项目

> **仅供学习使用**：本项目演示如何使用 Playwright 进行浏览器自动化和表单操作。请仅在您自己的网站或有明确授权的测试环境中使用这些技术。

## 项目简介

这是一个教学项目，展示如何使用 Playwright 实现：
- 浏览器自动化控制
- 表单自动填写
- 元素定位和交互
- 页面截图和数据提取

## 目录结构

```
form-automation-demo/
├── index.js           # 主自动化脚本
├── test-form.html     # 本地测试页面
├── advanced-demo.js   # 高级功能示例（即将创建）
├── package.json       # 项目配置
└── README.md          # 本文件
```

## 快速开始

### 1. 安装依赖

首先确保已安装 Node.js（建议 v14 或更高版本），然后安装 Playwright 浏览器：

```bash
npm run install-browser
# 或
npx playwright install chromium
```

### 2. 运行示例

**方式一：交互式菜单（推荐）**

```bash
npm start
```

这将显示一个交互式菜单，让您选择要运行的示例。

**方式二：直接运行**

```bash
# 运行基础示例
npm run demo

# 运行高级示例
npm run advanced
```

**基础示例将：**
1. 启动浏览器（可见模式）
2. 打开本地测试页面 `test-form.html`
3. 自动填写验证码输入框
4. 点击查询按钮
5. **显示完整的查询结果**

### 3. 在浏览器中测试 HTML 页面

也可以直接在浏览器中打开测试页面：

```bash
open test-form.html  # macOS
# 或在浏览器中打开文件
```

## 代码示例

### 基础用法

```javascript
const { chromium } = require('playwright');

async function basicExample() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  await page.goto('https://your-test-site.com');
  await page.fill('input[name="username"]', 'testuser');
  await page.click('button[type="submit"]');

  await browser.close();
}
```

### 高级配置用法

```javascript
const { advancedFormAutomation } = require('./index');

const config = {
  url: 'file://' + __dirname + '/test-form.html',
  headless: false,
  slowMo: 300,

  formFields: [
    {
      selector: 'input[name="verifyCode"]',
      value: '123456',
      delay: 500
    }
  ],

  submitButton: 'button[type="submit"]',
  screenshot: 'result.png',
  resultSelector: '#resultText'
};

advancedFormAutomation(config).then(result => {
  console.log('结果:', result);
});
```

## 核心功能说明

### 1. 元素定位

Playwright 支持多种选择器：

```javascript
// CSS 选择器
await page.click('button.submit');

// 文本选择器
await page.click('text=查询');

// XPath
await page.click('xpath=//button[@type="submit"]');

// 组合选择器
await page.click('button:has-text("查询")');
```

### 2. 表单操作

```javascript
// 填写输入框
await page.fill('input[name="username"]', 'value');

// 选择下拉框
await page.selectOption('select[name="city"]', 'beijing');

// 勾选复选框
await page.check('input[type="checkbox"]');

// 上传文件
await page.setInputFiles('input[type="file"]', 'path/to/file');
```

### 3. 等待元素

```javascript
// 等待元素出现
await page.waitForSelector('.result', { timeout: 5000 });

// 等待导航
await page.waitForNavigation();

// 等待网络空闲
await page.waitForLoadState('networkidle');

// 等待固定时间（不推荐，仅用于演示）
await page.waitForTimeout(1000);
```

### 4. 数据提取

```javascript
// 获取文本内容
const text = await page.textContent('.result');

// 获取属性
const href = await page.getAttribute('a', 'href');

// 获取多个元素
const items = await page.$$eval('li', elements =>
  elements.map(el => el.textContent)
);
```

### 5. 截图和调试

```javascript
// 整页截图
await page.screenshot({ path: 'screenshot.png', fullPage: true });

// 特定元素截图
await page.locator('.result').screenshot({ path: 'element.png' });

// 生成 PDF
await page.pdf({ path: 'page.pdf' });
```

## 学习要点

### 1. 选择器策略

- **优先使用稳定的选择器**：ID、name 属性等
- **避免使用脆弱的选择器**：绝对路径、索引等
- **使用数据属性**：`data-testid` 等专门用于测试的属性

### 2. 等待策略

```javascript
// ❌ 不好的做法
await page.waitForTimeout(3000);
await page.click('button');

// ✅ 好的做法
await page.waitForSelector('button', { state: 'visible' });
await page.click('button');
```

### 3. 错误处理

```javascript
try {
  await page.click('button', { timeout: 5000 });
} catch (error) {
  console.error('元素未找到:', error);
  await page.screenshot({ path: 'error.png' });
}
```

### 4. 性能优化

```javascript
// 并行操作
await Promise.all([
  page.waitForNavigation(),
  page.click('button')
]);

// 禁用不必要的资源
await page.route('**/*.{png,jpg,jpeg}', route => route.abort());
```

## 常见问题

### Q: 如何处理动态加载的内容？

```javascript
// 等待元素出现
await page.waitForSelector('.dynamic-content');

// 或等待网络请求完成
await page.waitForResponse(response =>
  response.url().includes('/api/data')
);
```

### Q: 如何处理弹窗（alert/confirm）？

```javascript
page.on('dialog', async dialog => {
  console.log(dialog.message());
  await dialog.accept();
});
```

### Q: 如何处理多个标签页？

```javascript
const [newPage] = await Promise.all([
  context.waitForEvent('page'),
  page.click('a[target="_blank"]')
]);

await newPage.waitForLoadState();
```

### Q: 如何模拟移动设备？

```javascript
const iPhone = playwright.devices['iPhone 12'];
const context = await browser.newContext({
  ...iPhone
});
```

## 学习资源

- [Playwright 官方文档](https://playwright.dev/)
- [Playwright 中文文档](https://playwright.nodejs.cn/)
- [选择器最佳实践](https://playwright.dev/docs/selectors)
- [测试最佳实践](https://playwright.dev/docs/best-practices)

## 道德和法律提醒

### ⚠️ 重要提示

1. **仅用于学习目的**：本项目旨在教学浏览器自动化技术
2. **遵守服务条款**：不要在未授权的网站上使用自动化
3. **尊重 robots.txt**：遵守网站的爬虫规则
4. **避免滥用**：不要进行高频请求或DDoS攻击
5. **保护隐私**：不要收集、存储他人的敏感信息

### 合法使用场景

✅ 测试您自己开发的网站
✅ 有明确授权的自动化测试
✅ 使用提供官方 API 的服务
✅ 教育和学习目的（在测试环境中）

### 不当使用场景

❌ 未经授权访问他人网站
❌ 绕过登录或验证机制
❌ 抓取受版权保护的内容
❌ 干扰正常的网站运营

## 进阶学习

完成基础示例后，可以尝试：

1. **编写更复杂的自动化流程**
2. **处理验证码识别（使用OCR库）**
3. **实现数据爬取和存储**
4. **集成到测试框架（如 Jest）**
5. **使用 Page Object Model 模式**

## 许可证

MIT License - 仅供学习使用

## 贡献

欢迎提出改进建议和问题！

---

**记住：技术本身是中性的，关键在于如何使用。请负责任地使用自动化技术！**
