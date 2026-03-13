// クロスワードゲーム

const gridSize = 7;

// ============================================
// ここから問題データを編集してください
// ============================================
// 横（across）: 左から右へ進む問題
// 縦（down）: 上から下へ進む問題
// number: クリューの番号
// clue: ヒント（ユーザーに表示される）
// answer: 正解（ひらがなで記入）
// ============================================

const puzzleData = {
  // 横のヒント
  across: [
    { number: 1, clue: "ロナウド・ウィーズリーが飼っていたネズミのペット、スキャバーズの正体はピーター□□□□□□？", answer: "ペテグリュー" },
    { number: 2, clue: "守護霊の呪文で守護霊が牝鹿なのはリリー・ポッターとセブルス□□□□？", answer: "スネイプ" },
    { number: 3, clue: "アルバス・ダンブルドアが若い頃過ごした場所は□□□□□の谷", answer: "ゴドリック" },
    { number: 4, clue: "ルーナ・ラブグッドの父親の名前は□□□□□□□・ラブグッド", answer: "ゼノフィリウス" }
  ],
  
  // 縦のヒント
  down: [
    { number: 1, clue: "ルーナ・ラブグッド役の女優の名前は□□□□・リンチ", answer: "イヴァナ" },
    { number: 2, clue: "シリウス・ブラックの弟の名前は□□□□□・ブラック", answer: "レギュラス" },
    { number: 3, clue: "ヴォルデモートのペット兼分霊箱だった蛇の名前は□□□", answer: "ナギニ" },
    { number: 4, clue: "主人公ハリーポッター役の俳優の名前はダニエル・□□□□□", answer: "ラドクリフ" }
  ],
  
  // グリッド：位置情報
  cells: [
    [1, 0, 2, 0, 3],
    [4, 5, 0, 6, 0],
    [0, 0, 7, 0, 0],
    [8, 0, 0, 0, 9],
    [0, 0, 10, 0, 0]
  ]
};

// ============================================
// ここまで問題データの編集対象
// ============================================

let userAnswers = {};
let selectedCell = null;

// セルが無効な範囲かを判定
function isCellDisabled(row, col) {
  // 横のクリューで有効か確認
  let validInAcross = false;
  for (const clue of puzzleData.across) {
    const pos = findPositionForClue(clue.number, 'across');
    if (pos && pos.row === row && col >= pos.col && col < pos.col + clue.answer.length) {
      validInAcross = true;
      break;
    }
  }
  
  // 縦のクリューで有効か確認
  let validInDown = false;
  for (const clue of puzzleData.down) {
    const pos = findPositionForClue(clue.number, 'down');
    if (pos && pos.col === col && row >= pos.row && row < pos.row + clue.answer.length) {
      validInDown = true;
      break;
    }
  }
  
  // 横か縦のいずれかで有効なら有効、両方外なら無効
  return !validInAcross && !validInDown;
}

// ゲーム初期化
function initGame() {
  createGrid();
  createHints();
  attachEventListeners();
}

// グリッド生成
function createGrid() {
  const gridElement = document.getElementById('grid');
  gridElement.innerHTML = '';
  
  const table = document.createElement('table');
  table.className = 'crossword-grid';
  
  for (let row = 0; row < gridSize; row++) {
    const tr = document.createElement('tr');
    for (let col = 0; col < gridSize; col++) {
      const td = document.createElement('td');
      const cellId = `cell-${row}-${col}`;
      td.id = cellId;
      td.className = 'grid-cell';
      
      // セルにデータ属性を追加
      td.dataset.row = row;
      td.dataset.col = col;
      
      // セルが無効な範囲かどうかを判定
      const isDisabled = isCellDisabled(row, col);
      if (isDisabled) {
        td.classList.add('disabled');
      }
      
      // セルにクリックイベント追加
      td.addEventListener('click', () => selectCell(row, col));
      
      // 入力フィールド作成
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = '1';
      input.className = 'cell-input';
      input.placeholder = '';
      input.disabled = isDisabled;
      input.addEventListener('input', (e) => handleInput(e, row, col));
      input.addEventListener('keydown', (e) => handleKeypress(e, row, col));
      input.addEventListener('compositionstart', (e) => e.target.dataset.composing = true);
      input.addEventListener('compositionend', (e) => {
        e.target.dataset.composing = false;
        handleInput(e, row, col);
      });
      
      // セル番号表示
      const numberDiv = document.createElement('div');
      numberDiv.className = 'cell-number';
      
      td.appendChild(numberDiv);
      td.appendChild(input);
      tr.appendChild(td);
    }
    table.appendChild(tr);
  }
  
  gridElement.appendChild(table);
  updateGridNumbers();
}

// グリッドの番号を更新
function updateGridNumbers() {
  // ギリシャ数字の配列
  const romanNumerals = ['', 'Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ'];
  
  puzzleData.across.forEach(clue => {
    const pos = findPositionForClue(clue.number, 'across');
    if (pos) {
      const cell = document.getElementById(`cell-${pos.row}-${pos.col}`);
      if (cell) {
        const romanNum = romanNumerals[clue.number] || clue.number;
        cell.querySelector('.cell-number').textContent = romanNum;
      }
    }
  });
  
  puzzleData.down.forEach(clue => {
    const pos = findPositionForClue(clue.number, 'down');
    if (pos) {
      const cell = document.getElementById(`cell-${pos.row}-${pos.col}`);
      if (cell) {
        const numberDiv = cell.querySelector('.cell-number');
        if (numberDiv.textContent) {
          numberDiv.textContent += `/${clue.number}`;
        } else {
          numberDiv.textContent = clue.number;
        }
      }
    }
  });
}

// ヒント作成
function createHints() {
  const acrossHints = document.getElementById('acrossHints');
  const downHints = document.getElementById('downHints');
  
  acrossHints.innerHTML = '';
  downHints.innerHTML = '';
  
  // ギリシャ数字の配列
  const romanNumerals = ['', 'Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ'];
  
  puzzleData.across.forEach(clue => {
    const li = document.createElement('li');
    const romanNum = romanNumerals[clue.number] || clue.number;
    li.textContent = `${romanNum}. ${clue.clue} (${clue.answer.length}文字)`;
    li.className = 'hint-item';
    li.dataset.number = clue.number;
    li.addEventListener('click', () => focusOnClue(clue.number, 'across'));
    acrossHints.appendChild(li);
  });
  
  puzzleData.down.forEach(clue => {
    const li = document.createElement('li');
    li.textContent = `${clue.number}. ${clue.clue} (${clue.answer.length}文字)`;
    li.className = 'hint-item';
    li.dataset.number = clue.number;
    li.addEventListener('click', () => focusOnClue(clue.number, 'down'));
    downHints.appendChild(li);
  });
}

// クリック時の処理
function selectCell(row, col) {
  const cell = document.getElementById(`cell-${row}-${col}`);
  
  // 前に選択されたセルを解除
  document.querySelectorAll('.grid-cell.selected').forEach(c => {
    c.classList.remove('selected');
  });
  
  cell.classList.add('selected');
  cell.querySelector('.cell-input').focus();
  selectedCell = { row, col };
}

// 文字入力処理
function handleInput(event, row, col) {
  const input = event.target;
  
  // IME入力中は処理をスキップ
  if (input.dataset.composing === 'true') {
    return;
  }
  
  let char = input.value;
  
  // maxLengthで既に1文字に制限されているはずだが、念のため処理
  if (char.length > 1) {
    char = char[char.length - 1];
    input.value = char;
  }
  
  // ひらがなとカタカナを許可
  if (char && !/^[ぁ-んァ-ヴー]$/.test(char)) {
    input.value = '';
    return;
  }
  
  userAnswers[`${row}-${col}`] = char;
  
  // 文字が入力されたら次のセルへ移動
  if (char) {
    moveToNextCell(row, col);
  }
}

// キープレス処理
function handleKeypress(event, row, col) {
  const input = event.target;
  
  // Backspace: 前のセルへ移動
  if (event.key === 'Backspace' && !input.value) {
    event.preventDefault();
    moveToPrevCell(row, col);
    return;
  }
  
  // Enter キー: デフォルト動作を防ぎ、入力を確定
  if (event.key === 'Enter') {
    event.preventDefault();
    return;
  }
  
  // 矢印キー: セル移動
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    selectCell(row, col + 1);
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    selectCell(row, col - 1);
  } else if (event.key === 'ArrowDown') {
    event.preventDefault();
    selectCell(row + 1, col);
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    selectCell(row - 1, col);
  }
}

// 次のセルへ移動
function moveToNextCell(row, col) {
  let nextRow = row;
  let nextCol = col + 1;
  
  if (nextCol >= gridSize) {
    nextCol = 0;
    nextRow++;
  }
  
  if (nextRow < gridSize) {
    selectCell(nextRow, nextCol);
  }
}

// 前のセルへ移動
function moveToPrevCell(row, col) {
  let prevRow = row;
  let prevCol = col - 1;
  
  if (prevCol < 0) {
    prevCol = gridSize - 1;
    prevRow--;
  }
  
  if (prevRow >= 0) {
    selectCell(prevRow, prevCol);
  }
}

// ヒントをクリックしたときの処理
function focusOnClue(number, direction) {
  const pos = findPositionForClue(number, direction);
  if (pos) {
    selectCell(pos.row, pos.col);
  }
}

// クリュー番号から位置を検索
function findPositionForClue(number, direction) {
  // 7x7グリッド用の位置情報
  const positions = {
    'across': {
      1: { row: 0, col: 1 },   // ペテグリュー (6文字)
      2: { row: 2, col: 0 },   // スネイプ (4文字)
      3: { row: 4, col: 1 },   // ゴドリック (5文字)
      4: { row: 6, col: 0 }    // ゼノフィリウス (7文字)
    },
    'down': {
      1: { row: 0, col: 1 },   // イヴァナ (4文字)
      2: { row: 0, col: 3 },   // レギュラス (5文字)
      3: { row: 0, col: 6 },   // ナギニ (3文字)
      4: { row: 2, col: 1 }    // ラドクリフ (5文字)
    }
  };
  
  return positions[direction] && positions[direction][number];
}

// 判定
function checkAnswers() {
  let correct = 0;
  let total = 0;
  
  puzzleData.across.forEach(clue => {
    const pos = findPositionForClue(clue.number, 'across');
    if (pos) {
      let userAnswer = '';
      for (let i = 0; i < clue.answer.length; i++) {
        const input = document.querySelector(`#cell-${pos.row}-${pos.col + i} .cell-input`);
        if (input) {
          userAnswer += input.value;
        }
      }
      
      total++;
      if (userAnswer === clue.answer) {
        correct++;
        highlightCorrect(pos, clue.answer.length, 'across');
      }
    }
  });
  
  puzzleData.down.forEach(clue => {
    const pos = findPositionForClue(clue.number, 'down');
    if (pos) {
      let userAnswer = '';
      for (let i = 0; i < clue.answer.length; i++) {
        const input = document.querySelector(`#cell-${pos.row + i}-${pos.col} .cell-input`);
        if (input) {
          userAnswer += input.value;
        }
      }
      
      total++;
      if (userAnswer === clue.answer) {
        correct++;
        highlightCorrect(pos, clue.answer.length, 'down');
      }
    }
  });
  
  showResult(correct, total);
}

// 正解をハイライト
function highlightCorrect(pos, length, direction) {
  if (direction === 'across') {
    for (let i = 0; i < length; i++) {
      const cell = document.getElementById(`cell-${pos.row}-${pos.col + i}`);
      if (cell) cell.classList.add('correct');
    }
  } else {
    for (let i = 0; i < length; i++) {
      const cell = document.getElementById(`cell-${pos.row + i}-${pos.col}`);
      if (cell) cell.classList.add('correct');
    }
  }
}

// 結果表示
function showResult(correct, total) {
  const modal = document.getElementById('resultModal');
  const title = document.getElementById('resultTitle');
  const message = document.getElementById('resultMessage');
  
  const percentage = Math.round((correct / total) * 100);
  
  if (percentage === 100) {
    title.textContent = '完璧です！🎉';
    message.textContent = `全${total}問すべて正解しました！`;
  } else {
    title.textContent = '結果';
    message.textContent = `${correct}/${total}問正解しました（${percentage}%）`;
  }
  
  modal.classList.remove('hidden');
}

// イベントリスナー登録
function attachEventListeners() {
  document.getElementById('checkBtn').addEventListener('click', checkAnswers);
  document.getElementById('resetBtn').addEventListener('click', resetGame);
  document.getElementById('modalCloseBtn').addEventListener('click', () => {
    document.getElementById('resultModal').classList.add('hidden');
  });
}

// ゲームリセット
function resetGame() {
  userAnswers = {};
  document.querySelectorAll('.cell-input').forEach(input => {
    input.value = '';
  });
  document.querySelectorAll('.grid-cell').forEach(cell => {
    cell.classList.remove('selected', 'correct');
  });
  document.getElementById('resultModal').classList.add('hidden');
}

// ゲーム開始
window.addEventListener('DOMContentLoaded', initGame);
