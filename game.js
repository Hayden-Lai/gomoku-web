/**
 * @author: Gomoku Web
 * @description: 五子棋游戏主逻辑
 */

// 游戏常量配置
const BOARD_SIZE = 15;  // 棋盘大小 15x15
const CELL_SIZE = 30;   // 每格像素大小
const PIECE_RADIUS = 13;  // 棋子半径

// 游戏状态变量
let board = [];           // 棋盘二维数组
let currentPlayer = 'black';  // 当前玩家，黑方或白方
let gameOver = false;     // 游戏是否结束
let blackScore = 0;       // 黑方胜局数
let whiteScore = 0;       // 白方胜局数
let moveHistory = [];     // 下棋历史记录，用于悔棋

// DOM 元素引用
let canvas;
let ctx;
let gameStatusElement;
let currentTurnElement;
let blackScoreElement;
let whiteScoreElement;

/**
 * 初始化游戏
 */
function initGame() {
    // 获取DOM元素
    canvas = document.getElementById('board');
    ctx = canvas.getContext('2d');
    gameStatusElement = document.getElementById('game-status');
    currentTurnElement = document.getElementById('current-turn');
    blackScoreElement = document.getElementById('black-score');
    whiteScoreElement = document.getElementById('white-score');

    // 设置画布大小
    canvas.width = BOARD_SIZE * CELL_SIZE;
    canvas.height = BOARD_SIZE * CELL_SIZE;

    // 初始化棋盘数组
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));

    // 重置游戏状态
    currentPlayer = 'black';
    gameOver = false;
    moveHistory = [];

    // 绑定事件监听器
    canvas.addEventListener('click', handleClick);
    document.getElementById('restart-btn').addEventListener('click', restartGame);
    document.getElementById('undo-btn').addEventListener('click', undoMove);

    // 绘制初始棋盘
    drawBoard();
    updateUI();
}

/**
 * 绘制棋盘
 */
function drawBoard() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 绘制网格线
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 1;

    for (let i = 0; i < BOARD_SIZE; i++) {
        // 绘制横线
        ctx.beginPath();
        ctx.moveTo(CELL_SIZE / 2, CELL_SIZE / 2 + i * CELL_SIZE);
        ctx.lineTo(CELL_SIZE / 2 + (BOARD_SIZE - 1) * CELL_SIZE, CELL_SIZE / 2 + i * CELL_SIZE);
        ctx.stroke();

        // 绘制竖线
        ctx.beginPath();
        ctx.moveTo(CELL_SIZE / 2 + i * CELL_SIZE, CELL_SIZE / 2);
        ctx.lineTo(CELL_SIZE / 2 + i * CELL_SIZE, CELL_SIZE / 2 + (BOARD_SIZE - 1) * CELL_SIZE);
        ctx.stroke();
    }

    // 绘制天元和星位标记点
    const starPoints = [
        [3, 3], [3, 11], [11, 3], [11, 11], [7, 7]
    ];

    ctx.fillStyle = '#8b4513';
    starPoints.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(CELL_SIZE / 2 + x * CELL_SIZE, CELL_SIZE / 2 + y * CELL_SIZE, 4, 0, Math.PI * 2);
        ctx.fill();
    });
}

/**
 * 绘制棋子
 * @param {number} row - 行索引
 * @param {number} col - 列索引
 * @param {string} color - 棋子颜色，'black'或'white'
 */
function drawPiece(row, col, color) {
    const x = CELL_SIZE / 2 + col * CELL_SIZE;
    const y = CELL_SIZE / 2 + row * CELL_SIZE;

    // 绘制棋子阴影
    ctx.beginPath();
    ctx.arc(x + 2, y + 2, PIECE_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fill();

    // 绘制棋子主体
    ctx.beginPath();
    ctx.arc(x, y, PIECE_RADIUS, 0, Math.PI * 2);

    if (color === 'black') {
        // 黑棋渐变效果
        const gradient = ctx.createRadialGradient(x - 3, y - 3, 0, x, y, PIECE_RADIUS);
        gradient.addColorStop(0, '#666666');
        gradient.addColorStop(1, '#000000');
        ctx.fillStyle = gradient;
    } else {
        // 白棋渐变效果
        const gradient = ctx.createRadialGradient(x - 3, y - 3, 0, x, y, PIECE_RADIUS);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(1, '#cccccc');
        ctx.fillStyle = gradient;
    }

    ctx.fill();

    // 白棋添加边框
    if (color === 'white') {
        ctx.strokeStyle = '#999999';
        ctx.lineWidth = 1;
        ctx.stroke();
    }
}

/**
 * 处理棋盘点击事件
 * @param {Event} event - 点击事件对象
 */
function handleClick(event) {
    if (gameOver) {
        return;
    }

    // 计算点击位置对应的行列
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    console.log('点击位置:', x, y);
    console.log('Canvas尺寸:', rect.width, rect.height);

    const col = Math.round((x - CELL_SIZE / 2) / CELL_SIZE);
    const row = Math.round((y - CELL_SIZE / 2) / CELL_SIZE);

    console.log('计算出的行列:', row, col);

    // 检查是否在有效范围内
    if (row < 0 || row >= BOARD_SIZE || col < 0 || col >= BOARD_SIZE) {
        console.log('超出范围');
        return;
    }

    // 检查是否已有棋子
    if (board[row][col] !== null) {
        console.log('该位置已有棋子');
        return;
    }

    // 在该位置放置棋子
    placePiece(row, col);
}

/**
 * 在指定位置放置棋子
 * @param {number} row - 行索引
 * @param {number} col - 列索引
 */
function placePiece(row, col) {
    // 保存到棋盘数组
    board[row][col] = currentPlayer;

    // 记录到历史记录
    moveHistory.push({ row, col });

    // 绘制棋子
    drawPiece(row, col, currentPlayer);

    // 检查是否获胜
    if (checkWin(row, col)) {
        gameOver = true;
        showWinMessage();
        updateScore();
    } else {
        // 切换玩家
        switchPlayer();
    }

    updateUI();
}

/**
 * 检查是否获胜
 * @param {number} row - 最后落子行索引
 * @param {number} col - 最后落子列索引
 * @returns {boolean} 是否获胜
 */
function checkWin(row, col) {
    const directions = [
        [0, 1],   // 水平方向
        [1, 0],   // 垂直方向
        [1, 1],   // 主对角线方向
        [1, -1]   // 副对角线方向
    ];

    const color = board[row][col];

    for (const [dx, dy] of directions) {
        let count = 1;

        // 正向检查
        count += countInDirection(row, col, dx, dy, color);
        // 反向检查
        count += countInDirection(row, col, -dx, -dy, color);

        if (count >= 5) {
            return true;
        }
    }

    return false;
}

/**
 * 统计指定方向上连续相同颜色棋子数量
 * @param {number} row - 起始行索引
 * @param {number} col - 起始列索引
 * @param {number} dx - 行增量
 * @param {number} dy - 列增量
 * @param {string} color - 棋子颜色
 * @returns {number} 连续棋子数量
 */
function countInDirection(row, col, dx, dy, color) {
    let count = 0;
    let r = row + dx;
    let c = col + dy;

    while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === color) {
        count++;
        r += dx;
        c += dy;
    }

    return count;
}

/**
 * 切换当前玩家
 */
function switchPlayer() {
    currentPlayer = currentPlayer === 'black' ? 'white' : 'black';
}

/**
 * 显示获胜信息
 */
function showWinMessage() {
    const winner = currentPlayer === 'black' ? '黑方' : '白方';
    gameStatusElement.textContent = `${winner}获胜！恭喜！`;
}

/**
 * 更新分数显示
 */
function updateScore() {
    if (currentPlayer === 'black') {
        blackScore++;
        blackScoreElement.textContent = `黑方: ${blackScore}`;
    } else {
        whiteScore++;
        whiteScoreElement.textContent = `白方: ${whiteScore}`;
    }
}

/**
 * 更新界面显示
 */
function updateUI() {
    currentTurnElement.textContent = `当前: ${currentPlayer === 'black' ? '黑方' : '白方'}`;
    blackScoreElement.textContent = `黑方: ${blackScore}`;
    whiteScoreElement.textContent = `白方: ${whiteScore}`;
}

/**
 * 重新开始游戏
 */
function restartGame() {
    // 清空棋盘数组
    board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));

    // 重置游戏状态
    currentPlayer = 'black';
    gameOver = false;
    moveHistory = [];

    // 清空状态信息
    gameStatusElement.textContent = '';

    // 重绘棋盘
    drawBoard();
    updateUI();
}

/**
 * 悔棋
 */
function undoMove() {
    if (gameOver || moveHistory.length === 0) {
        return;
    }

    // 移除最后一次记录
    const lastMove = moveHistory.pop();
    board[lastMove.row][lastMove.col] = null;

    // 重绘棋盘
    drawBoard();

    // 重新绘制所有棋子
    moveHistory.forEach(({ row, col }) => {
        drawPiece(row, col, board[row][col]);
    });

    // 切换回上一个玩家
    switchPlayer();
    updateUI();
}

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', initGame);
