/**
 * 高级自动化示例
 * 展示更复杂的自动化场景和技巧
 */

const { chromium } = require('playwright');

/**
 * 示例 1: 处理多步骤表单
 */
async function multiStepFormExample() {
  const browser = await chromium.launch({ headless: false, slowMo: 200 });
  const page = await browser.newPage();

  try {
    console.log('=== 多步骤表单示例 ===');

    // 假设这是一个多步骤表单
    await page.goto('file://' + __dirname + '/test-form.html');

    // 步骤 1: 填写基本信息
    console.log('步骤 1: 填写基本信息...');
    await page.fill('input[name="reportNumber"]', 'TEST-2024-001');
    await page.waitForTimeout(500);

    // 步骤 2: 填写验证码
    console.log('步骤 2: 填写验证码...');
    await page.fill('input[name="verifyCode"]', '12345');
    await page.waitForTimeout(500);

    // 步骤 3: 提交并等待结果
    console.log('步骤 3: 提交表单...');
    await page.click('button[type="submit"]');

    // 等待结果显示
    await page.waitForSelector('.result.show', { timeout: 5000 });
    console.log('✓ 表单提交成功！');

    // 等待结果文本更新（等待"正在查询"变为实际结果）
    await page.waitForTimeout(2000);

    // 提取结果
    const resultText = await page.textContent('#resultText');
    console.log('\n查询结果:');
    console.log('─────────────────────────────────');
    console.log(resultText);
    console.log('─────────────────────────────────\n');

  } catch (error) {
    console.error('错误:', error.message);
  } finally {
    await page.waitForTimeout(3000);
    await browser.close();
  }
}

/**
 * 示例 2: 截图和调试
 */
async function screenshotExample() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    console.log('=== 截图示例 ===');

    await page.goto('file://' + __dirname + '/test-form.html');

    // 全页截图
    await page.screenshot({
      path: 'screenshots/full-page.png',
      fullPage: true
    });
    console.log('✓ 已保存全页截图');

    // 填写表单
    await page.fill('input[name="verifyCode"]', 'ABC123');

    // 特定元素截图
    await page.locator('.container').screenshot({
      path: 'screenshots/form-container.png'
    });
    console.log('✓ 已保存表单容器截图');

    // 提交后截图
    await page.click('button[type="submit"]');
    await page.waitForSelector('.result.show');

    await page.screenshot({
      path: 'screenshots/result.png',
      fullPage: true
    });
    console.log('✓ 已保存结果截图');

  } catch (error) {
    console.error('错误:', error.message);
  } finally {
    await browser.close();
  }
}

/**
 * 示例 3: 数据驱动测试
 */
async function dataDrivenExample() {
  const browser = await chromium.launch({ headless: false, slowMo: 100 });
  const page = await browser.newPage();

  // 测试数据
  const testData = [
    { reportNumber: 'RPT-001', verifyCode: 'ABC123' },
    { reportNumber: 'RPT-002', verifyCode: 'XYZ789' },
    { reportNumber: 'RPT-003', verifyCode: 'QWE456' }
  ];

  try {
    console.log('=== 数据驱动测试示例 ===');

    for (let i = 0; i < testData.length; i++) {
      const data = testData[i];
      console.log(`\n测试用例 ${i + 1}:`, data);

      await page.goto('file://' + __dirname + '/test-form.html');

      // 填写表单
      await page.fill('input[name="reportNumber"]', data.reportNumber);
      await page.fill('input[name="verifyCode"]', data.verifyCode);

      // 提交
      await page.click('button[type="submit"]');

      // 等待结果
      await page.waitForSelector('.result.show');

      // 等待结果加载完成
      await page.waitForTimeout(2000);

      // 提取并显示结果
      const resultText = await page.textContent('#resultText');
      const resultVisible = await page.isVisible('.result.show');

      console.log(`✓ 测试用例 ${i + 1} ${resultVisible ? '通过' : '失败'}`);
      console.log('  结果预览:', resultText.substring(0, 50) + '...');

      await page.waitForTimeout(1000);
    }

  } catch (error) {
    console.error('错误:', error.message);
  } finally {
    await browser.close();
  }
}

/**
 * 示例 4: 错误处理和重试机制
 */
async function errorHandlingExample() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  // 重试函数
  async function retryOperation(operation, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await operation();
      } catch (error) {
        console.log(`尝试 ${i + 1}/${maxRetries} 失败: ${error.message}`);
        if (i === maxRetries - 1) throw error;
        await page.waitForTimeout(1000);
      }
    }
  }

  try {
    console.log('=== 错误处理示例 ===');

    await page.goto('file://' + __dirname + '/test-form.html');

    // 使用重试机制点击按钮
    await retryOperation(async () => {
      await page.click('button[type="submit"]', { timeout: 2000 });
    });

    console.log('✓ 操作成功完成');

  } catch (error) {
    console.error('最终失败:', error.message);

    // 保存错误截图
    await page.screenshot({ path: 'screenshots/error.png' });
    console.log('✓ 已保存错误截图');

  } finally {
    await browser.close();
  }
}

/**
 * 示例 5: 监听网络请求
 */
async function networkMonitoringExample() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  try {
    console.log('=== 网络监听示例 ===');

    // 监听所有请求
    page.on('request', request => {
      console.log('→', request.method(), request.url());
    });

    // 监听响应
    page.on('response', response => {
      console.log('←', response.status(), response.url());
    });

    // 拦截特定请求
    await page.route('**/*.{png,jpg,jpeg}', route => {
      console.log('阻止图片加载:', route.request().url());
      route.abort();
    });

    await page.goto('file://' + __dirname + '/test-form.html');
    await page.waitForTimeout(2000);

  } catch (error) {
    console.error('错误:', error.message);
  } finally {
    await browser.close();
  }
}

/**
 * 示例 6: 性能监控
 */
async function performanceExample() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    console.log('=== 性能监控示例 ===');

    const startTime = Date.now();

    await page.goto('file://' + __dirname + '/test-form.html');

    const loadTime = Date.now() - startTime;
    console.log(`页面加载时间: ${loadTime}ms`);

    // 测量操作性能
    const fillStartTime = Date.now();
    await page.fill('input[name="verifyCode"]', 'TEST123');
    await page.click('button[type="submit"]');
    await page.waitForSelector('.result.show');
    const operationTime = Date.now() - fillStartTime;

    console.log(`操作完成时间: ${operationTime}ms`);

    // 获取性能指标
    const performanceMetrics = await page.evaluate(() => {
      const perfData = window.performance.timing;
      return {
        loadTime: perfData.loadEventEnd - perfData.navigationStart,
        domReady: perfData.domContentLoadedEventEnd - perfData.navigationStart,
        responseTime: perfData.responseEnd - perfData.requestStart
      };
    });

    console.log('性能指标:', performanceMetrics);

  } catch (error) {
    console.error('错误:', error.message);
  } finally {
    await browser.close();
  }
}

/**
 * 示例 7: 导出数据到 JSON
 */
async function dataExportExample() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const fs = require('fs');

  try {
    console.log('=== 数据导出示例 ===');

    await page.goto('file://' + __dirname + '/test-form.html');

    // 填写并提交表单
    await page.fill('input[name="reportNumber"]', 'EXPORT-001');
    await page.fill('input[name="verifyCode"]', 'DATA123');
    await page.click('button[type="submit"]');
    await page.waitForSelector('.result.show');

    // 等待结果加载完成
    await page.waitForTimeout(2000);

    // 提取数据
    const extractedData = await page.evaluate(() => {
      return {
        timestamp: new Date().toISOString(),
        reportNumber: document.getElementById('reportNumber').value,
        verifyCode: document.getElementById('verifyCode').value,
        resultText: document.getElementById('resultText').textContent,
        resultHTML: document.getElementById('resultText').innerHTML,
        pageTitle: document.title
      };
    });

    // 保存为 JSON
    const outputPath = 'data/extracted-data.json';
    fs.mkdirSync('data', { recursive: true });
    fs.writeFileSync(outputPath, JSON.stringify(extractedData, null, 2));

    console.log('✓ 数据已导出到:', outputPath);
    console.log('\n导出的数据:');
    console.log('─────────────────────────────────');
    console.log(JSON.stringify(extractedData, null, 2));
    console.log('─────────────────────────────────');

  } catch (error) {
    console.error('错误:', error.message);
  } finally {
    await browser.close();
  }
}

// 主菜单
async function main() {
  const fs = require('fs');

  // 确保截图目录存在
  fs.mkdirSync('screenshots', { recursive: true });

  console.log('\n========================================');
  console.log('   浏览器自动化高级示例');
  console.log('========================================\n');

  console.log('选择要运行的示例:\n');
  console.log('1. 多步骤表单处理');
  console.log('2. 截图和调试');
  console.log('3. 数据驱动测试');
  console.log('4. 错误处理和重试');
  console.log('5. 网络请求监听');
  console.log('6. 性能监控');
  console.log('7. 数据导出到 JSON');
  console.log('8. 运行所有示例\n');

  // 这里可以添加用户输入选择逻辑
  // 为了演示，我们运行第一个示例
  await multiStepFormExample();
}

// 导出所有示例函数
module.exports = {
  multiStepFormExample,
  screenshotExample,
  dataDrivenExample,
  errorHandlingExample,
  networkMonitoringExample,
  performanceExample,
  dataExportExample
};

// 如果直接运行此文件
if (require.main === module) {
  main().catch(console.error);
}
