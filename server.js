const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fetch = require('node-fetch');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname)));

const API_CONFIG = {
  doubao: {
    defaultUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    model: 'ep-20260528012247-4lrzf',
    apiKey: process.env.DOUBAO_API_KEY
  },
  deepseek: {
    defaultUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    apiKey: process.env.DEEPSEEK_API_KEY
  }
};

const spots = [
  {
    id: 1,
    name: "书海馆",
    type: "图书馆",
    reason: "简约现代的建筑风格，通透的玻璃幕墙，黄昏时分阳光洒进来拍照超好看",
    bestTime: "16:00-18:00",
    location: "图书馆位置",
    tags: ["建筑", "文艺", "光影"],
    emoji: "📚",
    checkinCount: 1234
  },
  {
    id: 2,
    name: "白鹭溪",
    type: "自然景观",
    reason: "湖边垂柳依依，常有白鹭飞过，清晨和傍晚水面倒影特别美",
    bestTime: "06:30-08:00, 17:30-19:00",
    location: "校园中心湖区",
    tags: ["自然", "水景", "动物"],
    emoji: "🌿",
    checkinCount: 986
  },
  {
    id: 3,
    name: "校训石",
    type: "地标建筑",
    reason: "三亚学院标志性景点，背后是翠绿的山峦，构图绝佳",
    bestTime: "08:00-11:00, 15:00-17:00",
    location: "校门入口处",
    tags: ["地标", "纪念", "必打卡"],
    emoji: "🪨",
    checkinCount: 2156
  },
  {
    id: 4,
    name: "艺术学院展厅",
    type: "艺术馆",
    reason: "不定期举办各类艺术展览，室内光线柔和，很有艺术氛围",
    bestTime: "09:00-17:00",
    location: "艺术楼",
    tags: ["艺术", "室内", "展览"],
    emoji: "🎨",
    checkinCount: 567
  },
  {
    id: 5,
    name: "田径场看台",
    type: "体育设施",
    reason: "高处俯瞰整个校园，傍晚时分看日落超浪漫",
    bestTime: "17:00-19:30",
    location: "北区田径场",
    tags: ["日落", "全景", "浪漫"],
    emoji: "🏟️",
    checkinCount: 892
  },
  {
    id: 6,
    name: "食堂门口凤凰木",
    type: "植物景观",
    reason: "每年5-6月凤凰花开时，红彤彤一片超级壮观",
    bestTime: "05:00-06:30（花期）",
    location: "北三食堂门口",
    tags: ["花景", "季节限定", "红色"],
    emoji: "🌺",
    checkinCount: 1543
  },
  {
    id: 7,
    name: "书山馆天台",
    type: "天台",
    reason: "视野开阔，可以看到远处的山景，夜景也很美",
    bestTime: "18:30-21:00",
    location: "书山馆顶层",
    tags: ["夜景", "全景", "天台"],
    emoji: "🌃",
    checkinCount: 432
  },
  {
    id: 8,
    name: "樱花大道",
    type: "植物景观",
    reason: "春天樱花盛开时，漫步其中仿佛置身日本动漫场景",
    bestTime: "02:00-03:30（花期）",
    location: "东区宿舍楼旁",
    tags: ["花景", "春天", "浪漫"],
    emoji: "🌸",
    checkinCount: 1876
  }
];

app.post('/api/chat', async (req, res) => {
  try {
    const { question, model } = req.body;

    if (!question || !model) {
      return res.status(400).json({ error: '缺少必要参数' });
    }

    if (model === 'local') {
      return res.json({ answer: '请使用大模型模式' });
    }

    const modelConfig = API_CONFIG[model];
    if (!modelConfig || !modelConfig.apiKey) {
      return res.status(400).json({ error: '该模型未配置 API Key，请联系管理员' });
    }

    const spotsInfo = spots.map(s => `- ${s.name} (${s.type}): ${s.reason} 最佳时间: ${s.bestTime} 位置: ${s.location}`).join('\n');
    const systemPrompt = `你是三亚学院美景打卡助手。请根据以下校园点位信息回答用户问题：\n\n${spotsInfo}\n\n要求：\n1. 回答要亲切友好，有帮助\n2. 推荐相关的打卡点，并说明理由\n3. 给出拍照建议\n4. 回答要简洁，不要太长\n5. 如果用户问路线，根据地图位置给出合理的路线建议`;

    const apiUrl = modelConfig.defaultUrl;
    console.log(`\n========== API 调用开始 ==========`);
    console.log(`模型: ${model}`);
    console.log(`API URL: ${apiUrl}/chat/completions`);
    console.log(`模型ID: ${modelConfig.model}`);
    console.log(`API Key长度: ${modelConfig.apiKey ? modelConfig.apiKey.length : 0}`);
    
    const requestBody = {
      model: modelConfig.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: question }
      ],
      temperature: 0.7,
      max_tokens: 800
    };
    console.log(`请求体大小: ${JSON.stringify(requestBody).length} 字符`);
    
    const response = await fetch(`${apiUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${modelConfig.apiKey}`
      },
      body: JSON.stringify(requestBody)
    });

    console.log(`API 响应状态: ${response.status}`);
    console.log(`响应头:`, JSON.stringify(Object.fromEntries(response.headers.entries())));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API 调用失败:', response.status, errorText);
      console.log(`========== API 调用结束 ==========\n`);
      return res.status(response.status).json({ error: `API 调用失败: ${errorText}` });
    }

    const data = await response.json();
    console.log(`API 响应数据:`, JSON.stringify(data).substring(0, 500));
    const answer = data.choices?.[0]?.message?.content;

    if (!answer) {
      console.error('未获取到有效回答');
      console.log(`========== API 调用结束 ==========\n`);
      return res.status(500).json({ error: '未获取到有效回答' });
    }

    console.log(`回答长度: ${answer.length} 字符`);
    console.log(`========== API 调用成功 ==========\n`);
    res.json({ answer });
  } catch (error) {
    console.error('服务器错误:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
});

app.get('/api/config', (req, res) => {
  const availableModels = [];
  if (API_CONFIG.doubao.apiKey) availableModels.push('doubao');
  if (API_CONFIG.deepseek.apiKey) availableModels.push('deepseek');
  availableModels.push('local');
  
  res.json({ 
    availableModels,
    message: 'API Key 安全存储在服务端'
  });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const os = require('os');

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

app.listen(PORT, '0.0.0.0', () => {
  const localIP = getLocalIP();
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║   🌴 三亚学院美景打卡助手 - 大模型版（安全后端）          ║
║                                                            ║
║   本机访问: http://localhost:${PORT}                         ║
║   局域网访问: http://${localIP}:${PORT}                      ║
║                                                            ║
║   安全提示: API Key 存储在服务端 .env 文件中，前端看不到   ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
  `);
});
