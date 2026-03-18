/**
 * SunoAPI Client for Clawdbot
 * 官方 API 文档: https://docs.sunoapi.org
 * API Key 获取: https://sunoapi.org/api-key
 */

const axios = require('axios');

class SunoAPIClient {
  /**
   * @param {string} apiKey - SunoAPI Key (从环境变量 SUNO_API_KEY 读取)
   * @param {string} baseUrl - API Base URL (默认: https://api.sunoapi.org/api/v1)
   */
  constructor(apiKey, baseUrl = 'https://api.sunoapi.org/api/v1') {
    if (!apiKey) {
      throw new Error('SUNO_API_KEY is required. Get it from https://sunoapi.org/api-key');
    }

    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
    this.headers = {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    };
  }

  /**
   * 生成音乐
   * @param {Object} options
   * @param {string} options.prompt - 提示词（描述音乐风格、情绪、乐器等）
   * @param {boolean} options.customMode - 是否自定义模式（默认：false）
   * @param {string} options.style - 风格标签（customMode=true 时必填）
   * @param {string} options.title - 歌曲标题（customMode=true 时必填）
   * @param {boolean} options.instrumental - 是否纯音乐（默认：false）
   * @param {string} options.model - 模型版本: V4, V4_5, V4_5PLUS, V4_5ALL, V5（默认：V4_5）
   * @param {string} options.callBackUrl - 回调 URL（可选）
   * @returns {Promise<string>} taskId - 任务ID，用于查询状态
   */
  async generateMusic(options) {
    const payload = {
      prompt: options.prompt,
      customMode: options.customMode || false,
      instrumental: options.instrumental || false,
      model: options.model || 'V4_5'
    };

    // 自定义模式需要额外参数
    if (options.customMode) {
      if (!options.style || !options.title) {
        throw new Error('style and title are required in customMode');
      }
      payload.style = options.style;
      payload.title = options.title;
    }

    // 回调 URL（必填，用于轮询模式）
    // 如果用户没有提供，使用假的回调 URL（轮询模式会忽略回调）
    payload.callBackUrl = options.callBackUrl || 'https://example.com/suno-callback';

    try {
      const response = await axios.post(
        `${this.baseUrl}/generate`,
        payload,
        {
          headers: this.headers,
          timeout: 30000
        }
      );

      if (response.data.code !== 200) {
        throw new Error(`API Error: ${response.data.msg}`);
      }

      return response.data.data.taskId;
    } catch (error) {
      if (error.response) {
        throw new Error(`HTTP ${error.response.status}: ${error.response.data?.msg || error.message}`);
      }
      throw error;
    }
  }

  /**
   * 生成歌词
   * @param {string} prompt - 歌词主题提示
   * @returns {Promise<string>} taskId - 任务ID
   */
  async generateLyrics(prompt) {
    if (!prompt || prompt.trim().length === 0) {
      throw new Error('Prompt cannot be empty');
    }

    const payload = {
      prompt,
      callBackUrl: process.env.SUNO_CALLBACK_URL || 'https://example.com/suno-callback'
    };

    try {
      const response = await axios.post(
        `${this.baseUrl}/lyrics`,
        payload,
        {
          headers: this.headers,
          timeout: 30000
        }
      );

      if (response.data.code !== 200) {
        throw new Error(`API Error: ${response.data.msg}`);
      }

      return response.data.data.taskId;
    } catch (error) {
      if (error.response) {
        throw new Error(`HTTP ${error.response.status}: ${error.response.data?.msg || error.message}`);
      }
      throw error;
    }
  }

  /**
   * 查询任务状态
   * @param {string} taskId - 任务ID
   * @returns {Promise<Object>} 任务状态信息
   */
  async getTaskStatus(taskId) {
    if (!taskId) {
      throw new Error('taskId is required');
    }

    try {
      const response = await axios.get(
        `${this.baseUrl}/generate/record-info`,
        {
          headers: this.headers,
          params: { taskId },
          timeout: 10000
        }
      );

      return response.data.data;
    } catch (error) {
      if (error.response) {
        throw new Error(`HTTP ${error.response.status}: ${error.response.data?.msg || error.message}`);
      }
      throw error;
    }
  }

  /**
   * 等待任务完成（轮询模式）
   * @param {string} taskId - 任务ID
   * @param {number} maxWaitTime - 最大等待时间（秒，默认：600）
   * @param {number} interval - 轮询间隔（毫秒，默认：30000）
   * @param {Function} onProgress - 进度回调函数 (status, elapsed) => {}
   * @returns {Promise<Object>} 生成结果
   */
  async waitForCompletion(taskId, maxWaitTime = 600, interval = 30000, onProgress = null) {
    const startTime = Date.now();
    const maxWaitMs = maxWaitTime * 1000;

    while (Date.now() - startTime < maxWaitMs) {
      try {
        const status = await this.getTaskStatus(taskId);
        const elapsed = Math.floor((Date.now() - startTime) / 1000);

        // 进度回调
        if (onProgress) {
          onProgress(status.status, elapsed);
        }

        if (status.status === 'SUCCESS') {
          // API 返回的数据结构可能是 response.data 或 response.sunoData
          if (status.response && status.response.sunoData) {
            // 转换 sunoData 为标准格式
            return {
              data: status.response.sunoData.map(track => ({
                id: track.id,
                audio_url: track.audioUrl,
                source_audio_url: track.sourceAudioUrl,
                stream_url: track.streamAudioUrl,
                image_url: track.imageUrl,
                title: track.title || 'Untitled',
                tags: track.tags || 'N/A',
                duration: track.duration || 0,
                prompt: track.prompt,
                model_name: track.modelName
              }))
            };
          } else if (status.response && status.response.data) {
            return status.response;
          } else {
            return status.response;
          }
        } else if (status.status === 'FAILED') {
          throw new Error(`Generation failed: ${status.errorMessage || 'Unknown error'}`);
        } else if (status.status === 'PENDING' || status.status === 'GENERATING') {
          // 继续等待
          if (onProgress) {
            onProgress(status.status, elapsed);
          }
        }

        // 等待后重试
        await new Promise(resolve => setTimeout(resolve, interval));
      } catch (error) {
        // 网络错误重试
        if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
          console.warn('⚠️ 网络超时，重试中...');
          continue;
        }
        throw error;
      }
    }

    throw new Error(`Generation timeout after ${maxWaitTime} seconds`);
  }

  /**
   * 延长音频
   * @param {string} audioId - 音频ID
   * @param {Object} options - 延长选项
   * @param {boolean} options.defaultParamFlag - 使用默认参数（默认：true）
   * @param {string} options.prompt - 延长提示（可选）
   * @param {number} options.continueAt - 从第几秒开始延长（可选）
   * @param {string} options.model - 模型版本（默认：V4_5）
   * @returns {Promise<string>} taskId
   */
  async extendAudio(audioId, options = {}) {
    if (!audioId) {
      throw new Error('audioId is required');
    }

    const payload = {
      audioId,
      defaultParamFlag: options.defaultParamFlag !== false,
      model: options.model || 'V4_5'
    };

    if (options.prompt) payload.prompt = options.prompt;
    if (options.continueAt) payload.continueAt = options.continueAt;

    try {
      const response = await axios.post(
        `${this.baseUrl}/generate/extend`,
        payload,
        {
          headers: this.headers,
          timeout: 30000
        }
      );

      if (response.data.code !== 200) {
        throw new Error(`API Error: ${response.data.msg}`);
      }

      return response.data.data.taskId;
    } catch (error) {
      if (error.response) {
        throw new Error(`HTTP ${error.response.status}: ${error.response.data?.msg || error.message}`);
      }
      throw error;
    }
  }

  /**
   * 分离人声和伴奏
   * @param {string} taskId - 原任务ID
   * @param {string} audioId - 音频ID
   * @returns {Promise<string>} taskId
   */
  async separateVocals(taskId, audioId) {
    if (!taskId || !audioId) {
      throw new Error('taskId and audioId are required');
    }

    const payload = {
      taskId,
      audioId,
      callBackUrl: process.env.SUNO_CALLBACK_URL || 'https://example.com/suno-callback'
    };

    try {
      const response = await axios.post(
        `${this.baseUrl}/vocal-removal/generate`,
        payload,
        {
          headers: this.headers,
          timeout: 30000
        }
      );

      if (response.data.code !== 200) {
        throw new Error(`API Error: ${response.data.msg}`);
      }

      return response.data.data.taskId;
    } catch (error) {
      if (error.response) {
        throw new Error(`HTTP ${error.response.status}: ${error.response.data?.msg || error.message}`);
      }
      throw error;
    }
  }

  /**
   * 查询剩余配额
   * @returns {Promise<number>} 剩余 credits 数量
   */
  async getRemainingCredits() {
    try {
      const response = await axios.get(
        `${this.baseUrl}/get-credits`,
        {
          headers: this.headers,
          timeout: 10000
        }
      );

      return response.data.data.credits;
    } catch (error) {
      if (error.response) {
        throw new Error(`HTTP ${error.response.status}: ${error.response.data?.msg || error.message}`);
      }
      throw error;
    }
  }

  /**
   * 格式化音频信息为可读文本
   * @param {Object} track - 音频轨道对象
   * @returns {string} 格式化的文本
   */
  static formatTrackInfo(track) {
    const minutes = Math.floor(track.duration / 60);
    const seconds = String(Math.floor(track.duration % 60)).padStart(2, '0');

    return `🎵 **${track.title || 'Untitled'}**
   🎼 风格：${track.tags || 'N/A'}
   ⏱️ 时长：${minutes}:${seconds}
   🆔 ID：\`${track.id}\`
   🔗 下载：${track.audio_url}`;
  }

  /**
   * 格式化任务状态为可读文本
   * @param {string} status - 任务状态
   * @param {number} elapsed - 已用时间（秒）
   * @returns {string} 状态描述
   */
  static formatStatus(status, elapsed) {
    const elapsedStr = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`;

    const statusMap = {
      'PENDING': '⏳ 排队中',
      'GENERATING': '🎵 生成中',
      'SUCCESS': '✅ 完成',
      'FAILED': '❌ 失败'
    };

    return `${statusMap[status] || status} | ⏱️ 已用时 ${elapsedStr}`;
  }
}

module.exports = SunoAPIClient;
