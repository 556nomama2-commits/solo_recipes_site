// --- グローバル変数 ---
let allRecipes = []; // すべてのレシピデータを保持する配列
const FAVORITES_KEY = 'favoriteRecipeIds'; // お気に入りID用のキー

const originalTitle = "簡単！料理レシピサイト";

// --- DOM要素の取得 ---
const recipeListContainer = document.getElementById('recipe-list');
const searchBar = document.getElementById('search-bar');
const sortSelect = document.getElementById('sort-select');
const recipeModal = document.getElementById('recipe-modal');
const recipeDetailContent = document.getElementById('recipe-detail-content');
const modalCloseBtn = document.getElementById('modal-close-btn');
const addRecipeBtn = document.getElementById('add-recipe-btn');
const addRecipeModal = document.getElementById('add-recipe-modal');
const addModalCloseBtn = document.getElementById('add-modal-close-btn');
const addRecipeForm = document.getElementById('add-recipe-form');
const addIngredientBtn = document.getElementById('add-ingredient-btn');
const addImageBtn = document.getElementById('add-image-btn');
const addInstructionBtn = document.getElementById('add-instruction-btn');
const showFavoritesBtn = document.getElementById('show-favorites-btn');
const showAllBtn = document.getElementById('show-all-btn');
const mainTitle = document.getElementById('main-title');
const imageLightbox = document.getElementById('image-lightbox');
const lightboxImage = document.getElementById('lightbox-image');
const lightboxCloseBtn = document.getElementById('lightbox-close-btn');

// --- 関数 ---

/**
 * レシピの一覧を表示する関数
 * @param {Array} recipesToDisplay - 表示するレシピの配列
 */
function displayRecipes(recipesToDisplay) {
    recipeListContainer.innerHTML = ''; // コンテナをクリア
    recipesToDisplay.forEach(recipe => {
        const card = document.createElement('div');
        card.className = 'recipe-card';
        card.dataset.recipeId = recipe.id; // 詳細表示用にIDをセット
        card.innerHTML = `
            <img src="${recipe.images[0] || 'https://placehold.jp/280x180.png?text=No+Image'}" alt="${recipe.title}">
            <div class="recipe-title-container">
                <h3>${recipe.title}</h3>
                <button class="favorite-btn ${recipe.isFavorite ? 'favorited' : ''}" data-recipe-id="${recipe.id}">★</button>
            </div>
            <p>${recipe.description}</p>
            <div class="recipe-meta">
                ${recipe.cookingTime ? `<div class="meta-item time">${recipe.cookingTime}</div>` : ''}
                ${recipe.difficulty ? `<div class="meta-item difficulty">${recipe.difficulty}</div>` : ''}
            </div>
        `;
        recipeListContainer.appendChild(card);
    });
}

/**
 * レシピの詳細をモーダルで表示する関数
 * @param {number} recipeId - 表示するレシピのID
 */
function showRecipeDetail(recipeId) {
     const recipe = allRecipes.find(r => r.id === recipeId);
    if (!recipe) {
        console.error(`Recipe with ID ${recipeId} not found.`);
        return;
    }

    recipeDetailContent.innerHTML = `
        <h2>${recipe.title}</h2>
        <div class="recipe-meta" style="justify-content: flex-start; border-top: none; padding-top: 0; margin-top: 0; margin-bottom: 15px;">
            ${recipe.cookingTime ? `<div class="meta-item time">${recipe.cookingTime}</div>` : ''}
            ${recipe.difficulty ? `<div class="meta-item difficulty" style="margin-left: 20px;">${recipe.difficulty}</div>` : ''}
        </div>
        <div class="image-gallery">
            ${recipe.images.map(img => `<img src="${img}" alt="${recipe.title}" style="width:100%; border-radius:5px;">`).join('')}
        </div>
        <h4>材料</h4>
        <ul>
            ${recipe.ingredients.map(ing => `
                <li>
                    <div class="ingredient-info">
                        ${ing.image ? `<img src="${ing.image}" alt="${ing.name}" class="ingredient-image">` : ''}
                        <span>${ing.name}</span>
                    </div>
                    <span>${ing.quantity}</span>
                </li>
            `).join('')}
        </ul>
        <h4>作り方</h4>
        <ol>
            ${recipe.instructions.map(step => {
                const stepText = typeof step === 'string' ? step : step.text;
                const stepImages = (typeof step === 'object' && step.images) ? step.images : [];
                return `
                <li class="instruction-step">
                    ${stepText}
                    <div class="image-gallery">
                        ${stepImages.map(img => `<img src="${img}" alt="手順の画像" style="max-width: 200px;">`).join('')}
                    </div>
                </li>
            `}).join('')}
        </ol>
    `;
    recipeModal.classList.add('show');
}

/**
 * モーダルを閉じる関数
 */
function closeRecipeDetail() {
    recipeModal.classList.remove('show');
}

/**
 * 画像をライトボックスで表示する関数
 * @param {string} src - 表示する画像のURL
 */
function openLightbox(src) {
    lightboxImage.src = src;
    imageLightbox.classList.add('show');
}

/**
 * ライトボックスを閉じる関数
 */
function closeLightbox() {
    imageLightbox.classList.remove('show');
}

/**
 * お気に入り状態を切り替える関数
 * @param {number} recipeId - 対象のレシピID
 */
async function toggleFavorite(recipeId) {
    const recipe = allRecipes.find(r => r.id === recipeId);
    if (!recipe) return;

    const newIsFavorite = !recipe.isFavorite;

    try {
        const response = await fetch(`http://localhost:3000/api/recipes/${recipeId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ isFavorite: newIsFavorite }),
        });

        if (!response.ok) {
            throw new Error('お気に入りの更新に失敗しました。');
        }
        // サーバーからのレスポンスが成功したら、クライアント側のデータも更新
        recipe.isFavorite = newIsFavorite;
    } catch (error) {
        console.error('Error updating favorite:', error);
        alert(error.message);
    }
}

/**
 * 検索バーの入力に基づいてレシピをフィルタリングする関数
 */
function filterRecipes() {
    const searchTerm = searchBar.value.toLowerCase();
    const filteredRecipes = allRecipes.filter(recipe => {
        const titleMatch = recipe.title.toLowerCase().includes(searchTerm);
        const ingredientsMatch = recipe.ingredients.some(ing => ing.name.toLowerCase().includes(searchTerm));
        return titleMatch || ingredientsMatch;
    });
    mainTitle.textContent = originalTitle; // 検索時はタイトルを元に戻す
    displayRecipes(filteredRecipes);
}

/**
 * レシピ追加フォームのモーダルを開く関数
 */
function openAddRecipeModal() {
    addRecipeForm.reset(); // フォームをリセット
    document.getElementById('new-ingredients-container').innerHTML = '';
    document.getElementById('new-instructions-container').innerHTML = '';
    document.getElementById('new-images-container').innerHTML = '';
    addImageField(); // 最初の完成画像入力欄を追加
    addIngredientField(); // 最初の材料入力欄を追加
    addInstructionField(); // 最初の手順入力欄を追加
    addRecipeModal.classList.add('show');
}

/**
 * レシピ追加フォームのモーダルを閉じる関数
 */
function closeAddRecipeModal() {
    addRecipeModal.classList.remove('show');
}

/**
 * 完成画像の入力欄をフォームに追加する関数
 */
function addImageField() {
     const container = document.getElementById('new-images-container');
     const div = document.createElement('div');
     div.className = 'dynamic-input-group';
     div.innerHTML = `
        <div class="drop-zone new-image-drop-zone" style="width: 100%;">
             <span class="drop-zone-prompt">画像をドラッグ＆ドロップ<br>またはURLを入力</span>
             <input type="text" placeholder="または、ここに画像URLを貼り付け" class="new-image-url" style="position:absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer;">
        </div>
         <button type="button" class="remove-btn" onclick="this.parentElement.remove()">&times;</button>
     `;
     container.appendChild(div);
}

/**
 * 材料の入力欄をフォームに追加する関数
 */
function addIngredientField() {
    const container = document.getElementById('new-ingredients-container');
    const div = document.createElement('div');
    div.className = 'dynamic-input-group';
    div.innerHTML = `
        <div class="ingredient-input-fields">
            <div class="drop-zone new-ingredient-image-drop-zone">
                <span class="drop-zone-prompt">画像(任意)</span>
                <input type="text" placeholder="URL" class="new-ingredient-image-url" style="position:absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer;">
            </div>
            <input type="text" placeholder="材料名 (例: 豚バラ肉)" class="new-ingredient-name" required>
            <input type="text" placeholder="分量 (例: 100g)" class="new-ingredient-quantity" required>
        </div>
        <button type="button" class="remove-btn" onclick="this.parentElement.remove()">&times;</button>
    `;
    container.appendChild(div);
}

/**
 * 手順の入力欄をフォームに追加する関数
 */
function addInstructionField() {
    const container = document.getElementById('new-instructions-container');
    const div = document.createElement('div');
    div.className = 'dynamic-input-group';
    // 各手順にユニークなIDを持たせるためのタイムスタンプ
    const stepId = `step-images-${Date.now()}`;
    div.innerHTML = `
        <div style="width: 100%;">
            <textarea placeholder="手順の説明" class="new-instruction-text" rows="2" required></textarea>
            <div class="instruction-images-container" id="${stepId}"></div>
            <button type="button" class="add-instruction-image-btn" data-container-id="${stepId}">この手順に画像を追加</button>
        </div>
        <button type="button" class="remove-btn" onclick="this.parentElement.remove()">&times;</button>
    `;
    container.appendChild(div);
    addInstructionImageField(container.querySelector(`[data-container-id="${stepId}"]`)); // 最初の画像入力欄を追加
}

/**
 * 手順画像の入力欄をフォームに追加する関数
 * @param {HTMLElement} button - クリックされた「この手順に画像を追加」ボタン
 */
function addInstructionImageField(button) {
     const containerId = button.dataset.containerId;
     const container = document.getElementById(containerId);
     const div = document.createElement('div');
     div.className = 'instruction-image-input-group';
     div.innerHTML = `
        <div class="drop-zone new-instruction-image-drop-zone" style="flex-grow: 1;">
             <span class="drop-zone-prompt">画像をドラッグ＆ドロップ or URL入力</span>
             <input type="text" placeholder="または、ここに画像URLを貼り付け" class="new-instruction-image-url" style="position:absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer;">
        </div>
         <button type="button" class="remove-btn" onclick="this.parentElement.remove()">&times;</button>
     `;
     container.appendChild(div);
}

/**
 * 新しいレシピを保存する関数
 * @param {Event} event - フォームの送信イベント
 */
async function saveNewRecipe(event) {
    event.preventDefault(); // フォームのデフォルトの送信動作をキャンセル

    // 完成画像のデータを取得
    const images = [];
    // prettier-ignore
    document.querySelectorAll('#new-images-container .new-image-drop-zone').forEach(zone => {
        const urlInput = zone.querySelector('.new-image-url');
        const dataUrl = zone.style.backgroundImage.slice(5, -2); // url("...") から中身を抽出

        if (dataUrl) {
            images.push(dataUrl);
        } else if (urlInput.value) {
            images.push(urlInput.value);
        }
    });

    // 材料のデータを取得
    const ingredients = [];
    document.querySelectorAll('#new-ingredients-container .dynamic-input-group').forEach(group => {
        const name = group.querySelector('.new-ingredient-name').value;
        const quantity = group.querySelector('.new-ingredient-quantity').value;
        const imageDropZone = group.querySelector('.new-ingredient-image-drop-zone');
        let image = '';
        if (imageDropZone) {
            const dataUrl = imageDropZone.style.backgroundImage.slice(5, -2);
            const urlInput = imageDropZone.querySelector('.new-ingredient-image-url');
            if (dataUrl) image = dataUrl;
            else if (urlInput && urlInput.value) image = urlInput.value;
        }

        if (name && quantity) {
            ingredients.push({ name, quantity, image });
        }
    });

    // 手順のデータを取得
    const instructions = [];
    document.querySelectorAll('#new-instructions-container .dynamic-input-group').forEach(group => {
        const text = group.querySelector('.new-instruction-text').value;
        const stepImages = [];
        group.querySelectorAll('.new-instruction-image-drop-zone').forEach(zone => {
            const urlInput = zone.querySelector('.new-instruction-image-url');
            const dataUrl = zone.style.backgroundImage.slice(5, -2);
            if (dataUrl) {
                stepImages.push(dataUrl);
            } else if (urlInput.value) {
                stepImages.push(urlInput.value);
            }
        });

        if (text) {
            instructions.push({ text, images: stepImages });
        }
    });

    // 新しいレシピオブジェクトを作成
    const newRecipe = {
        title: document.getElementById('new-recipe-title').value,
        description: document.getElementById('new-recipe-description').value,
        cookingTime: document.getElementById('new-recipe-time').value,
        difficulty: document.getElementById('new-recipe-difficulty').value,
        images: images,
        ingredients: ingredients,
        instructions: instructions
    };

    try {
        const response = await fetch('http://localhost:3000/api/recipes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(newRecipe),
        });

        if (!response.ok) {
            throw new Error('レシピの保存に失敗しました。');
        }

        const savedRecipe = await response.json();

        // レシピ配列の先頭に追加して再表示
        allRecipes.unshift(savedRecipe);
        displayRecipes(allRecipes);

        // UIを更新
        closeAddRecipeModal();
        document.getElementById('recipe-list').scrollIntoView({ behavior: 'smooth' });
        alert('新しいレシピが追加されました！');

    } catch (error) {
        console.error('Error saving recipe:', error);
        alert(error.message);
    }
}

/**
 * アプリケーションを初期化する非同期関数
 */
async function initializeApp() {
    await fetchAndDisplayRecipes();
}

async function fetchAndDisplayRecipes() {
    try {
        const sortBy = sortSelect.value;
        const response = await fetch(`http://localhost:3000/api/recipes?sort=${sortBy}`);
        const serverRecipes = await response.json();

        // 2. サーバーから取得したレシピをそのまま使用
        allRecipes = serverRecipes;
        
        displayRecipes(allRecipes);

    } catch (error) {
        console.error('レシピデータの読み込みに失敗しました:', error);
        recipeListContainer.innerHTML = '<p>レシピの読み込みに失敗しました。ページを再読み込みしてください。</p>';
    }
}


// ページ読み込み時にアプリケーションを初期化
document.addEventListener('DOMContentLoaded', initializeApp);

// レシピカードクリック時のイベント（イベント委任）
recipeListContainer.addEventListener('click', async (event) => {
    const card = event.target.closest('.recipe-card');
    const favoriteBtn = event.target.closest('.favorite-btn');

    if (favoriteBtn) {
        const recipeId = parseInt(favoriteBtn.dataset.recipeId, 10);
        await toggleFavorite(recipeId);
        // 現在表示されているレシピ（フィルタリングされている可能性も考慮）を再描画
        const currentIds = Array.from(recipeListContainer.children).map(c => parseInt(c.dataset.recipeId, 10));
        const currentRecipes = allRecipes.filter(r => currentIds.includes(r.id));
        displayRecipes(currentRecipes);
    } else if (card && card.dataset.recipeId) {
        showRecipeDetail(parseInt(card.dataset.recipeId, 10));
    }
});

// 検索バーの入力イベント
searchBar.addEventListener('input', filterRecipes);

// 並び替えセレクトボックスの変更イベント
sortSelect.addEventListener('change', fetchAndDisplayRecipes);

// モーダルを閉じるイベント（閉じるボタン）
modalCloseBtn.addEventListener('click', closeRecipeDetail);

// レシピ追加ボタンのクリックイベント
addRecipeBtn.addEventListener('click', openAddRecipeModal);

// レシピ追加モーダルを閉じるイベント（閉じるボタン）
addModalCloseBtn.addEventListener('click', closeAddRecipeModal);

// 材料入力欄を追加するイベント
addIngredientBtn.addEventListener('click', addIngredientField);

// 完成画像入力欄を追加するイベント
addImageBtn.addEventListener('click', addImageField);

// 手順入力欄を追加するイベント
addInstructionBtn.addEventListener('click', addInstructionField);

// 新しいレシピを保存するイベント
addRecipeForm.addEventListener('submit', saveNewRecipe);

// 「お気に入り」ボタンのクリックイベント
showFavoritesBtn.addEventListener('click', () => {
    mainTitle.textContent = "お気に入りレシピ一覧";
    const favoriteRecipes = allRecipes.filter(recipe => recipe.isFavorite);
    displayRecipes(favoriteRecipes);
});

// 「レシピ一覧」ボタンのクリックイベント
showAllBtn.addEventListener('click', () => {
    mainTitle.textContent = originalTitle;
    displayRecipes(allRecipes);
});

// モーダルを閉じるイベント（オーバーレイ部分をクリック）
recipeModal.addEventListener('click', (event) => {
    if (event.target === recipeModal) {
        closeRecipeDetail();
    }
});

addRecipeModal.addEventListener('click', (event) => {
    if (event.target === addRecipeModal) {
        closeAddRecipeModal();
    }
});

// 手順画像入力欄を追加するイベント（イベント委任）
document.getElementById('new-instructions-container').addEventListener('click', function(event) {
    if (event.target && event.target.matches('.add-instruction-image-btn')) {
        addInstructionImageField(event.target);
    }
});

// レシピ詳細内の画像クリックでライトボックスを開く（イベント委任）
recipeDetailContent.addEventListener('click', (event) => {
    if (event.target.tagName === 'IMG') {
        openLightbox(event.target.src);
    }
});

// --- ドラッグ＆ドロップイベント処理 (イベント委任) ---
function handleDragOver(event) {
    event.preventDefault();
    event.stopPropagation();
    const dropZone = event.target.closest('.drop-zone');
    if (dropZone) {
        dropZone.classList.add('dragging');
    }
}

function handleDragLeave(event) {
    event.preventDefault();
    event.stopPropagation();
    const dropZone = event.target.closest('.drop-zone');
    if (dropZone) {
        dropZone.classList.remove('dragging');
    }
}

function handleDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    const dropZone = event.target.closest('.drop-zone');
    if (!dropZone) return;

    dropZone.classList.remove('dragging');
    const files = event.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        if (file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = () => {
                dropZone.style.backgroundImage = `url('${reader.result}')`;
                dropZone.querySelector('.drop-zone-prompt').style.display = 'none'; // プロンプトを非表示
            };
            reader.readAsDataURL(file);
        }
    }
}

function handleUrlPaste(event) {
    const input = event.target;
    const dropZone = input.closest('.drop-zone');
    setTimeout(() => { // ペーストが完了するのを待つ
        if (input.value && dropZone) {
            dropZone.style.backgroundImage = `url('${input.value}')`;
            dropZone.querySelector('.drop-zone-prompt').style.display = 'none';
        }
    }, 100);
}

document.body.addEventListener('dragover', handleDragOver);
document.body.addEventListener('dragleave', handleDragLeave);
document.body.addEventListener('drop', handleDrop);
document.body.addEventListener('paste', handleUrlPaste, true); // URL入力欄でのペーストイベント
document.body.addEventListener('input', handleUrlPaste, true); // URL入力欄での入力イベント

// ライトボックスを閉じるイベント
lightboxCloseBtn.addEventListener('click', closeLightbox);
imageLightbox.addEventListener('click', (event) => {
    // 画像以外の背景部分をクリックしたら閉じる
    if (event.target === imageLightbox) {
        closeLightbox();
    }
});

// モーダルを閉じるイベント（Escapeキー）
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && recipeModal.classList.contains('show')) {
        closeRecipeDetail();
    }
    if (event.key === 'Escape' && addRecipeModal.classList.contains('show')) {
        closeAddRecipeModal();
    }
    if (event.key === 'Escape' && imageLightbox.classList.contains('show')) {
        closeLightbox();
    }
});
