const fs = require('fs/promises');
const path = require('path');

// 用户行为数据文件路径
const USER_ACTIONS_FILE = path.join(process.cwd(), 'src', 'data', 'useraction.js');

/**
 * 读取当前的用户行为数据
 */
async function readUserActions() {
  try {
    // 检查文件是否存在
    try {
      await fs.access(USER_ACTIONS_FILE);
    } catch (error) {
      // 如果文件不存在，创建一个空的数据文件
      await fs.writeFile(
        USER_ACTIONS_FILE,
        '// 用户行为数据存储\nexport const userActions = [];\n\n// 导出默认数据\nexport default userActions;'
      );
      return [];
    }

    // 读取文件内容
    const fileContent = await fs.readFile(USER_ACTIONS_FILE, 'utf-8');
    
    // 提取数组内容
    const match = fileContent.match(/export const userActions = (\[[\s\S]*?\]);/);
    if (match && match[1]) {
      // 使用 eval 解析数组内容（在受控环境中使用）
      // 注意：在生产环境中应该使用更安全的方法
      return eval(match[1]);
    }
    
    return [];
  } catch (error) {
    console.error('读取用户行为数据失败:', error);
    return [];
  }
}

/**
 * 将用户行为数据写入文件
 * @param {Array} actions 用户行为数据数组
 */
async function writeUserActions(actions) {
  try {
    // 格式化数据为漂亮的 JS 代码
    const formattedData = JSON.stringify(actions, null, 2)
      .replace(/"([^"]+)":/g, '$1:') // 移除对象键的引号
      .replace(/"/g, '\''); // 将双引号替换为单引号
    
    // 创建文件内容
    const fileContent = `// 用户行为数据存储
export const userActions = ${formattedData};

// 导出默认数据
export default userActions;`;
    
    // 写入文件
    await fs.writeFile(USER_ACTIONS_FILE, fileContent);
    console.log('用户行为数据已保存到文件');
  } catch (error) {
    console.error('写入用户行为数据失败:', error);
  }
}

/**
 * 添加新的用户行为
 * @param {Object} action 用户行为数据
 */
async function addUserAction(action) {
  try {
    // 读取当前数据
    const actions = await readUserActions();
    
    // 添加新行为
    actions.push({
      ...action,
      id: actions.length + 1, // 简单的 ID 生成
      recorded_at: new Date().toISOString() // 添加记录时间
    });
    
    // 写入更新后的数据
    await writeUserActions(actions);
    
    return true;
  } catch (error) {
    console.error('添加用户行为失败:', error);
    return false;
  }
}

// 如果直接运行脚本，显示当前的用户行为数据
if (require.main === module) {
  (async () => {
    const actions = await readUserActions();
    console.log('当前用户行为数据:', actions);
    console.log(`共有 ${actions.length} 条记录`);
  })();
}

module.exports = {
  readUserActions,
  writeUserActions,
  addUserAction
}; 