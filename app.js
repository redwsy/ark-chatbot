/**
 * 主应用程序 - 协调各个模块的工作
 */
class App {
    constructor() {
        this.audioAnalyzer = new AudioAnalyzer();
        this.scoreGenerator = new ScoreGenerator();
        this.currentAudioFile = null;
        this.pitchSequence = null;
        
        this.initializeElements();
        this.bindEvents();
    }

    /**
     * 初始化DOM元素
     */
    initializeElements() {
        this.fileInput = document.getElementById('audioFile');
        this.audioElement = document.getElementById('audioElement');
        this.audioPlayer = document.getElementById('audioPlayer');
        this.analyzeBtn = document.getElementById('analyzeBtn');
        this.clearBtn = document.getElementById('clearBtn');
        this.loadingMessage = document.getElementById('loadingMessage');
        this.errorMessage = document.getElementById('errorMessage');
        this.results = document.getElementById('results');
        this.staffCanvas = document.getElementById('staffCanvas');
        this.jianpuDisplay = document.getElementById('jianpuDisplay');
    }

    /**
     * 绑定事件监听器
     */
    bindEvents() {
        // 文件选择事件
        this.fileInput.addEventListener('change', (e) => {
            this.handleFileSelect(e);
        });

        // 分析按钮事件
        this.analyzeBtn.addEventListener('click', () => {
            this.analyzeAudio();
        });

        // 清空按钮事件
        this.clearBtn.addEventListener('click', () => {
            this.clearResults();
        });

        // 拖拽上传支持
        document.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        document.addEventListener('drop', (e) => {
            e.preventDefault();
            const files = e.dataTransfer.files;
            if (files.length > 0 && files[0].type.startsWith('audio/')) {
                this.fileInput.files = files;
                this.handleFileSelect({ target: { files: files } });
            }
        });
    }

    /**
     * 处理文件选择
     * @param {Event} event - 文件选择事件
     */
    handleFileSelect(event) {
        const file = event.target.files[0];
        if (!file) return;

        // 验证文件类型
        if (!file.type.startsWith('audio/')) {
            this.showError('请选择音频文件！');
            return;
        }

        // 验证文件大小（限制为50MB）
        if (file.size > 50 * 1024 * 1024) {
            this.showError('文件大小不能超过50MB！');
            return;
        }

        this.currentAudioFile = file;
        this.hideError();
        this.showAudioPlayer(file);
        this.analyzeBtn.disabled = false;
    }

    /**
     * 显示音频播放器
     * @param {File} file - 音频文件
     */
    showAudioPlayer(file) {
        const url = URL.createObjectURL(file);
        this.audioElement.src = url;
        this.audioPlayer.style.display = 'block';
    }

    /**
     * 分析音频
     */
    async analyzeAudio() {
        if (!this.currentAudioFile) {
            this.showError('请先选择音频文件！');
            return;
        }

        this.showLoading();
        this.hideError();
        this.analyzeBtn.disabled = true;

        try {
            // 分析音频
            this.pitchSequence = await this.audioAnalyzer.analyzeAudio(this.currentAudioFile);
            
            if (!this.pitchSequence || this.pitchSequence.length === 0) {
                throw new Error('无法从音频中提取音高信息，请尝试其他音频文件');
            }

            // 生成谱子
            this.generateScores();
            
            this.showResults();
        } catch (error) {
            console.error('音频分析失败:', error);
            this.showError('音频分析失败: ' + error.message);
        } finally {
            this.hideLoading();
            this.analyzeBtn.disabled = false;
        }
    }

    /**
     * 生成谱子
     */
    generateScores() {
        // 初始化Canvas
        this.scoreGenerator.initCanvas(this.staffCanvas);
        
        // 生成五线谱
        this.scoreGenerator.generateStaff(this.pitchSequence);
        
        // 生成简谱
        const jianpu = this.scoreGenerator.generateJianpu(this.pitchSequence);
        this.jianpuDisplay.textContent = jianpu;
    }

    /**
     * 显示加载状态
     */
    showLoading() {
        this.loadingMessage.style.display = 'block';
    }

    /**
     * 隐藏加载状态
     */
    hideLoading() {
        this.loadingMessage.style.display = 'none';
    }

    /**
     * 显示错误信息
     * @param {string} message - 错误信息
     */
    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.style.display = 'block';
    }

    /**
     * 隐藏错误信息
     */
    hideError() {
        this.errorMessage.style.display = 'none';
    }

    /**
     * 显示结果
     */
    showResults() {
        this.results.style.display = 'grid';
        this.results.scrollIntoView({ behavior: 'smooth' });
    }

    /**
     * 清空结果
     */
    clearResults() {
        // 清空文件输入
        this.fileInput.value = '';
        this.currentAudioFile = null;
        
        // 隐藏音频播放器
        this.audioPlayer.style.display = 'none';
        this.audioElement.src = '';
        
        // 清空结果
        this.results.style.display = 'none';
        this.scoreGenerator.clear();
        this.jianpuDisplay.textContent = '';
        
        // 重置按钮状态
        this.analyzeBtn.disabled = true;
        
        // 隐藏错误和加载信息
        this.hideError();
        this.hideLoading();
        
        // 清理音频分析器
        this.audioAnalyzer.stop();
        this.pitchSequence = null;
    }

    /**
     * 获取分析统计信息
     * @returns {Object} 统计信息
     */
    getAnalysisStats() {
        if (!this.pitchSequence) return null;

        const frequencies = this.pitchSequence.map(note => note.frequency);
        const notes = this.pitchSequence.map(note => note.note.name);
        
        return {
            totalNotes: this.pitchSequence.length,
            duration: this.pitchSequence.length > 0 ? 
                this.pitchSequence[this.pitchSequence.length - 1].time : 0,
            frequencyRange: {
                min: Math.min(...frequencies),
                max: Math.max(...frequencies)
            },
            mostCommonNote: this.getMostCommonNote(notes),
            averageFrequency: frequencies.reduce((a, b) => a + b, 0) / frequencies.length
        };
    }

    /**
     * 获取最常见的音符
     * @param {Array} notes - 音符数组
     * @returns {string} 最常见的音符
     */
    getMostCommonNote(notes) {
        const noteCount = {};
        notes.forEach(note => {
            noteCount[note] = (noteCount[note] || 0) + 1;
        });
        
        return Object.keys(noteCount).reduce((a, b) => 
            noteCount[a] > noteCount[b] ? a : b
        );
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    const app = new App();
    
    // 添加键盘快捷键支持
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'o':
                    e.preventDefault();
                    document.getElementById('audioFile').click();
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (!app.analyzeBtn.disabled) {
                        app.analyzeAudio();
                    }
                    break;
                case 'Escape':
                    e.preventDefault();
                    app.clearResults();
                    break;
            }
        }
    });

    // 添加帮助信息
    console.log('🎵 歌曲伴奏谱生成器已启动！');
    console.log('快捷键：');
    console.log('Ctrl/Cmd + O: 打开文件');
    console.log('Ctrl/Cmd + Enter: 分析音频');
    console.log('Ctrl/Cmd + Escape: 清空结果');
});

// 导出App类
window.App = App;