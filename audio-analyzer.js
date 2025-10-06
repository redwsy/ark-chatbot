/**
 * 音频分析器 - 使用Web Audio API分析音频并提取音高信息
 */
class AudioAnalyzer {
    constructor() {
        this.audioContext = null;
        this.analyser = null;
        this.dataArray = null;
        this.source = null;
        this.isAnalyzing = false;
    }

    /**
     * 初始化音频上下文
     */
    async init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 2048;
            this.analyser.smoothingTimeConstant = 0.8;
            
            const bufferLength = this.analyser.frequencyBinCount;
            this.dataArray = new Uint8Array(bufferLength);
            
            return true;
        } catch (error) {
            console.error('音频上下文初始化失败:', error);
            return false;
        }
    }

    /**
     * 分析音频文件并提取音高序列
     * @param {File} audioFile - 音频文件
     * @returns {Promise<Array>} 音高序列
     */
    async analyzeAudio(audioFile) {
        if (!this.audioContext) {
            await this.init();
        }

        try {
            // 读取音频文件
            const arrayBuffer = await audioFile.arrayBuffer();
            const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
            
            // 创建音频源
            this.source = this.audioContext.createBufferSource();
            this.source.buffer = audioBuffer;
            this.source.connect(this.analyser);
            this.analyser.connect(this.audioContext.destination);

            // 分析音频数据
            const pitchSequence = await this.extractPitchSequence(audioBuffer);
            
            return pitchSequence;
        } catch (error) {
            console.error('音频分析失败:', error);
            throw error;
        }
    }

    /**
     * 从音频缓冲区提取音高序列
     * @param {AudioBuffer} audioBuffer - 音频缓冲区
     * @returns {Promise<Array>} 音高序列
     */
    async extractPitchSequence(audioBuffer) {
        const sampleRate = audioBuffer.sampleRate;
        const channelData = audioBuffer.getChannelData(0); // 使用左声道
        const windowSize = 1024; // 窗口大小
        const hopSize = 512; // 跳跃大小
        const pitchSequence = [];

        // 简化的音高检测算法
        for (let i = 0; i < channelData.length - windowSize; i += hopSize) {
            const window = channelData.slice(i, i + windowSize);
            const pitch = this.detectPitch(window, sampleRate);
            
            if (pitch > 0) {
                pitchSequence.push({
                    time: i / sampleRate,
                    frequency: pitch,
                    note: this.frequencyToNote(pitch)
                });
            }
        }

        return pitchSequence;
    }

    /**
     * 使用自相关方法检测音高
     * @param {Float32Array} window - 音频窗口
     * @param {number} sampleRate - 采样率
     * @returns {number} 频率 (Hz)
     */
    detectPitch(window, sampleRate) {
        // 简化的自相关音高检测
        const minPeriod = Math.floor(sampleRate / 800); // 最高音高约800Hz
        const maxPeriod = Math.floor(sampleRate / 80);  // 最低音高约80Hz
        
        let bestPeriod = 0;
        let bestCorrelation = 0;

        for (let period = minPeriod; period < maxPeriod && period < window.length / 2; period++) {
            let correlation = 0;
            for (let i = 0; i < window.length - period; i++) {
                correlation += window[i] * window[i + period];
            }
            
            if (correlation > bestCorrelation) {
                bestCorrelation = correlation;
                bestPeriod = period;
            }
        }

        if (bestPeriod > 0 && bestCorrelation > 0.1) {
            return sampleRate / bestPeriod;
        }
        
        return 0;
    }

    /**
     * 将频率转换为音符
     * @param {number} frequency - 频率 (Hz)
     * @returns {Object} 音符信息
     */
    frequencyToNote(frequency) {
        // A4 = 440Hz 作为参考
        const A4 = 440;
        const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        
        // 计算半音数
        const semitones = 12 * Math.log2(frequency / A4);
        const noteIndex = Math.round(semitones) % 12;
        const octave = Math.floor(semitones / 12) + 4;
        
        // 确保音符索引为正数
        const adjustedNoteIndex = (noteIndex + 12) % 12;
        
        return {
            name: noteNames[adjustedNoteIndex],
            octave: octave,
            frequency: frequency,
            semitones: semitones
        };
    }

    /**
     * 停止分析
     */
    stop() {
        if (this.source) {
            this.source.stop();
            this.source = null;
        }
        this.isAnalyzing = false;
    }

    /**
     * 清理资源
     */
    dispose() {
        this.stop();
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
    }
}

// 导出类
window.AudioAnalyzer = AudioAnalyzer;