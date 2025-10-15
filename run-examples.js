/**
 * 运行示例的交互式菜单
 */

const readline = require('readline');
const {
  multiStepFormExample,
  screenshotExample,
  dataDrivenExample,
  errorHandlingExample,
  networkMonitoringExample,
  performanceExample,
  dataExportExample
} = require('./advanced-demo');

const { autoFillForm } = require('./index');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function showMenu() {
  console.clear();
  console.log('\n╔════════════════════════════════════════════╗');
  console.log('║     表单自动化示例 - 学习演示            ║');
  console.log('╚════════════════════════════════════════════╝\n');

  console.log('选择要运行的示例:\n');
  console.log('  0. 基础示例 - 简单表单填写');
  console.log('  1. 多步骤表单处理');
  console.log('  2. 截图和调试');
  console.log('  3. 数据驱动测试');
  console.log('  4. 错误处理和重试');
  console.log('  5. 网络请求监听');
  console.log('  6. 性能监控');
  console.log('  7. 数据导出到 JSON');
  console.log('  8. 运行所有示例');
  console.log('  9. 退出\n');
}

async function runExample(choice) {
  const fs = require('fs');

  // 确保必要的目录存在
  fs.mkdirSync('screenshots', { recursive: true });
  fs.mkdirSync('data', { recursive: true });

  console.log('\n正在运行示例...\n');

  try {
    switch (choice) {
      case '0':
        await autoFillForm();
        break;
      case '1':
        await multiStepFormExample();
        break;
      case '2':
        await screenshotExample();
        break;
      case '3':
        await dataDrivenExample();
        break;
      case '4':
        await errorHandlingExample();
        break;
      case '5':
        await networkMonitoringExample();
        break;
      case '6':
        await performanceExample();
        break;
      case '7':
        await dataExportExample();
        break;
      case '8':
        console.log('运行所有示例（这可能需要几分钟）...\n');
        await autoFillForm();
        await multiStepFormExample();
        await screenshotExample();
        await dataDrivenExample();
        await errorHandlingExample();
        await networkMonitoringExample();
        await performanceExample();
        await dataExportExample();
        console.log('\n✓ 所有示例运行完成！');
        break;
      case '9':
        console.log('\n再见！\n');
        rl.close();
        return;
      default:
        console.log('\n无效选择，请重试。');
    }

    console.log('\n✓ 示例运行完成！\n');

  } catch (error) {
    console.error('\n✗ 运行出错:', error.message);
  }

  // 询问是否继续
  rl.question('\n按 Enter 键返回菜单...', () => {
    main();
  });
}

function main() {
  showMenu();

  rl.question('请输入选项 (0-9): ', (answer) => {
    runExample(answer.trim());
  });
}

// 检查是否已安装 Playwright 浏览器
async function checkPlaywrightInstallation() {
  const { execSync } = require('child_process');
  const fs = require('fs');

  try {
    // 检查是否存在 Playwright 缓存目录
    const homeDir = require('os').homedir();
    const playwrightCache = `${homeDir}/Library/Caches/ms-playwright`;

    if (!fs.existsSync(playwrightCache)) {
      console.log('\n⚠️  检测到 Playwright 浏览器未安装\n');
      console.log('正在安装 Chromium 浏览器，这可能需要几分钟...\n');

      execSync('npx playwright install chromium', {
        stdio: 'inherit',
        cwd: __dirname
      });

      console.log('\n✓ 浏览器安装完成！\n');
    }
  } catch (error) {
    console.log('\n提示: 如果遇到问题，请手动运行: npx playwright install chromium\n');
  }
}

// 启动程序
(async () => {
  await checkPlaywrightInstallation();
  main();
})();

// 处理退出
rl.on('close', () => {
  console.log('\n再见！\n');
  process.exit(0);
});
