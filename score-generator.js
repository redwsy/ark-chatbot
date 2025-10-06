/**
 * 谱子生成器 - 生成五线谱和简谱
 */
class ScoreGenerator {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.staffHeight = 20; // 五线谱线间距
        this.staffTop = 50;    // 五线谱顶部位置
        this.noteWidth = 20;   // 音符宽度
        this.noteHeight = 15;  // 音符高度
    }

    /**
     * 初始化Canvas
     * @param {HTMLCanvasElement} canvas - Canvas元素
     */
    initCanvas(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        
        // 设置Canvas尺寸
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        
        // 设置样式
        this.ctx.fillStyle = '#333';
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 2;
        this.ctx.font = '16px Arial';
    }

    /**
     * 生成五线谱
     * @param {Array} pitchSequence - 音高序列
     */
    generateStaff(pitchSequence) {
        if (!this.ctx) return;

        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 绘制五线谱
        this.drawStaff();

        // 绘制音符
        this.drawNotes(pitchSequence);

        // 绘制谱号
        this.drawClef();
    }

    /**
     * 绘制五线谱
     */
    drawStaff() {
        const startX = 60;
        const endX = this.canvas.width / window.devicePixelRatio - 20;
        
        // 绘制五条线
        for (let i = 0; i < 5; i++) {
            const y = this.staffTop + i * this.staffHeight;
            this.ctx.beginPath();
            this.ctx.moveTo(startX, y);
            this.ctx.lineTo(endX, y);
            this.ctx.stroke();
        }
    }

    /**
     * 绘制谱号
     */
    drawClef() {
        // 简化的高音谱号
        this.ctx.font = 'bold 40px Arial';
        this.ctx.fillText('𝄞', 20, this.staffTop + 3 * this.staffHeight);
    }

    /**
     * 绘制音符
     * @param {Array} pitchSequence - 音高序列
     */
    drawNotes(pitchSequence) {
        if (!pitchSequence || pitchSequence.length === 0) return;

        const startX = 80;
        const noteSpacing = 30;
        const maxNotes = Math.floor((this.canvas.width / window.devicePixelRatio - startX - 20) / noteSpacing);
        
        // 限制显示的音符数量
        const displayNotes = pitchSequence.slice(0, maxNotes);

        displayNotes.forEach((noteData, index) => {
            const x = startX + index * noteSpacing;
            const y = this.getNoteY(noteData.note);
            
            this.drawNote(x, y, noteData.note);
        });
    }

    /**
     * 根据音符获取Y坐标
     * @param {Object} note - 音符对象
     * @returns {number} Y坐标
     */
    getNoteY(note) {
        // 音符到五线谱位置的映射
        const notePositions = {
            'C': 4, 'C#': 4, 'D': 3.5, 'D#': 3.5, 'E': 3, 'F': 2.5, 'F#': 2.5,
            'G': 2, 'G#': 2, 'A': 1.5, 'A#': 1.5, 'B': 1
        };

        const basePosition = notePositions[note.name] || 2;
        const octaveOffset = (note.octave - 4) * 3.5; // 每八度3.5个线间距
        
        return this.staffTop + (basePosition - octaveOffset) * this.staffHeight;
    }

    /**
     * 绘制单个音符
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     * @param {Object} note - 音符对象
     */
    drawNote(x, y, note) {
        // 绘制音符头（椭圆）
        this.ctx.beginPath();
        this.ctx.ellipse(x, y, this.noteWidth / 2, this.noteHeight / 2, 0, 0, 2 * Math.PI);
        this.ctx.fill();

        // 如果音符在高音区，绘制加线
        if (y < this.staffTop - this.staffHeight) {
            this.drawLedgerLine(x, y);
        }
        // 如果音符在低音区，绘制加线
        else if (y > this.staffTop + 4 * this.staffHeight) {
            this.drawLedgerLine(x, y);
        }

        // 绘制升号或降号
        if (note.name.includes('#')) {
            this.drawSharp(x - 15, y);
        } else if (note.name.includes('b')) {
            this.drawFlat(x - 15, y);
        }
    }

    /**
     * 绘制加线
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    drawLedgerLine(x, y) {
        this.ctx.beginPath();
        this.ctx.moveTo(x - this.noteWidth / 2 - 5, y);
        this.ctx.lineTo(x + this.noteWidth / 2 + 5, y);
        this.ctx.stroke();
    }

    /**
     * 绘制升号
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    drawSharp(x, y) {
        this.ctx.font = '20px Arial';
        this.ctx.fillText('♯', x, y + 5);
    }

    /**
     * 绘制降号
     * @param {number} x - X坐标
     * @param {number} y - Y坐标
     */
    drawFlat(x, y) {
        this.ctx.font = '20px Arial';
        this.ctx.fillText('♭', x, y + 5);
    }

    /**
     * 生成简谱
     * @param {Array} pitchSequence - 音高序列
     * @returns {string} 简谱字符串
     */
    generateJianpu(pitchSequence) {
        if (!pitchSequence || pitchSequence.length === 0) {
            return '暂无音频数据';
        }

        let jianpu = '简谱：\n\n';
        
        // 音符到简谱数字的映射
        const noteToNumber = {
            'C': '1', 'C#': '1#', 'D': '2', 'D#': '2#', 'E': '3', 'F': '4', 
            'F#': '4#', 'G': '5', 'G#': '5#', 'A': '6', 'A#': '6#', 'B': '7'
        };

        // 按时间分组音符（每4个音符一组）
        const groups = [];
        for (let i = 0; i < pitchSequence.length; i += 4) {
            groups.push(pitchSequence.slice(i, i + 4));
        }

        groups.forEach((group, groupIndex) => {
            jianpu += `第${groupIndex + 1}小节：\n`;
            
            group.forEach((noteData, noteIndex) => {
                const noteNumber = noteToNumber[noteData.note.name] || '?';
                const octave = noteData.note.octave;
                
                // 添加高低音点
                let displayNote = noteNumber;
                if (octave > 4) {
                    displayNote = '·' + noteNumber; // 高音点
                } else if (octave < 4) {
                    displayNote = noteNumber + '·'; // 低音点
                }
                
                jianpu += displayNote + ' ';
            });
            
            jianpu += '\n\n';
        });

        // 添加节拍信息
        jianpu += '节拍：4/4\n';
        jianpu += '调号：C大调\n';
        jianpu += '速度：中板\n\n';
        
        // 添加音符说明
        jianpu += '音符说明：\n';
        jianpu += '1 2 3 4 5 6 7 = do re mi fa sol la si\n';
        jianpu += '· = 高音点（高八度）\n';
        jianpu += '· = 低音点（低八度）\n';
        jianpu += '# = 升号\n';

        return jianpu;
    }

    /**
     * 清空画布
     */
    clear() {
        if (this.ctx) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
}

// 导出类
window.ScoreGenerator = ScoreGenerator;