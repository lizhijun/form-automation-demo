/**
 * 表单自动化示例 - 仅供学习使用
 *
 * 重要提示：
 * 1. 此代码仅用于教学目的，展示浏览器自动化技术
 * 2. 请仅在您自己的网站或有明确授权的测试环境中使用
 * 3. 未经授权对第三方网站使用自动化可能违反其服务条款
 */

const { chromium } = require('playwright');

async function autoFillForm() {
  console.log('启动浏览器...');

  // 启动浏览器，headless: false 可以看到浏览器操作过程
  const browser = await chromium.launch({
    headless: false,
    slowMo: 500 // 减慢操作速度，便于观察
  });

  const context = await browser.newContext();
  const page = await context.newPage();

  try {
    // 访问本地测试页面
    console.log('正在访问测试页面...');
    await page.goto('file://' + __dirname + '/test-form.html');

    // 等待页面加载
    await page.waitForLoadState('networkidle');
    console.log('页面加载完成');

    // 查找并填写验证码输入框
    console.log('正在填写表单...');
    const inputSelector = 'input[name="verifyCode"]';

    // 等待输入框出现
    await page.waitForSelector(inputSelector, { timeout: 5000 });

    // 填写验证码（这里使用示例验证码）
    const testVerifyCode = '123456';
    await page.fill(inputSelector, testVerifyCode);
    console.log(`已输入验证码: ${testVerifyCode}`);

    // 等待一下让用户看到输入过程
    await page.waitForTimeout(1000);

    // 查找并点击查询按钮
    const buttonSelector = 'button[type="submit"], input[type="submit"], button:has-text("查询")';
    await page.click(buttonSelector);
    console.log('已点击查询按钮');

    // 等待结果区域显示
    await page.waitForSelector('.result.show', { timeout: 5000 });
    console.log('结果区域已显示');

    // 等待结果加载完成（等待"正在查询"变为实际结果）
    await page.waitForTimeout(2000);

    // 获取结果
    console.log('\n正在获取结果...');
    const resultText = await page.textContent('#resultText');
    console.log('\n========== 查询结果 ==========');
    console.log(resultText);
    console.log('================================\n');

    console.log('\n操作完成！浏览器将在 5 秒后关闭...');
    await page.waitForTimeout(5000);

  } catch (error) {
    console.error('发生错误:', error.message);
    console.log('浏览器将在 5 秒后关闭...');
    await page.waitForTimeout(5000);
  } finally {
    await browser.close();
  }
}

// 更高级的示例：处理动态表单
async function advancedFormAutomation(config) {
  const browser = await chromium.launch({
    headless: config.headless || false,
    slowMo: config.slowMo || 100
  });

  const context = await browser.newContext({
    // 设置视口大小
    viewport: { width: 1280, height: 720 },
    // 设置用户代理
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
  });

  const page = await context.newPage();

  try {
    console.log(`访问页面: ${config.url}`);
    await page.goto(config.url);

    // 等待特定元素出现
    if (config.waitForSelector) {
      await page.waitForSelector(config.waitForSelector, { timeout: 10000 });
    }

    // 填写表单字段
    if (config.formFields) {
      for (const field of config.formFields) {
        console.log(`填写字段: ${field.selector} = ${field.value}`);

        if (field.type === 'select') {
          await page.selectOption(field.selector, field.value);
        } else {
          await page.fill(field.selector, field.value);
        }

        // 可选：每个字段填写后等待一下
        if (field.delay) {
          await page.waitForTimeout(field.delay);
        }
      }
    }

    // 截图保存当前状态
    if (config.screenshot) {
      await page.screenshot({
        path: config.screenshot,
        fullPage: true
      });
      console.log(`已保存截图: ${config.screenshot}`);
    }

    // 点击提交按钮
    if (config.submitButton) {
      console.log('点击提交按钮...');
      await page.click(config.submitButton);

      // 等待导航或响应
      if (config.waitForNavigation) {
        await page.waitForNavigation({ timeout: 10000 });
      } else {
        await page.waitForTimeout(2000);
      }
    }

    // 提取结果
    if (config.resultSelector) {
      const result = await page.textContent(config.resultSelector);
      console.log('查询结果:', result);
      return result;
    }

    return '操作成功完成';

  } catch (error) {
    console.error('错误:', error.message);

    // 错误时也截图，便于调试
    await page.screenshot({ path: 'error-screenshot.png' });
    throw error;

  } finally {
    if (!config.keepOpen) {
      await browser.close();
    }
  }
}

// 导出函数供其他模块使用
module.exports = {
  autoFillForm,
  advancedFormAutomation
};

// 如果直接运行此文件
if (require.main === module) {
  console.log('=== 表单自动化示例 ===\n');
  console.log('运行简单示例...\n');

  autoFillForm().catch(console.error);
}
