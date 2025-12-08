const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const RECIPES_FILE = path.join(__dirname, 'recipes.json');

// ミドルウェアの設定
app.use(cors()); // CORSを有効にする
app.use(express.json()); // JSONリクエストボディをパースする
app.use(express.static(path.join(__dirname, 'website'))); // 静的ファイルを提供

// レシピデータを読み込む関数
const readRecipes = () => {
    if (!fs.existsSync(RECIPES_FILE)) {
        return [];
    }
    const data = fs.readFileSync(RECIPES_FILE);
    return JSON.parse(data);
};

// レシピデータを書き込む関数
const writeRecipes = (recipes) => {
    fs.writeFileSync(RECIPES_FILE, JSON.stringify(recipes, null, 2));
};

// APIエンドポイント

// すべてのレシピを取得 (GET /api/recipes)
app.get('/api/recipes', (req, res) => {
    let recipes = readRecipes();
    const sortBy = req.query.sort;

    if (sortBy === 'popular') {
        // 人気順: isFavoriteがtrueのものを先に、その後IDの降順（新着順）
        recipes.sort((a, b) => {
            if (a.isFavorite && !b.isFavorite) return -1;
            if (!a.isFavorite && b.isFavorite) return 1;
            return b.id - a.id;
        });
    } else {
        // デフォルトは新着順 (IDの降順)
        recipes.sort((a, b) => b.id - a.id);
    }

    res.json(recipes);
});

// 新しいレシピを追加 (POST /api/recipes)
app.post('/api/recipes', (req, res) => {
    const recipes = readRecipes();
    const newRecipe = req.body;

    // 簡単なIDを割り振る（本番環境ではより堅牢な方法を推奨）
    newRecipe.id = Date.now(); 
    newRecipe.isFavorite = false; // デフォルトのお気に入り状態
    
    recipes.unshift(newRecipe); // 配列の先頭に追加
    writeRecipes(recipes);
    
    res.status(201).json(newRecipe);
});

// 特定のレシピを更新 (PATCH /api/recipes/:id)
app.patch('/api/recipes/:id', (req, res) => {
    const recipes = readRecipes();
    const recipeId = parseInt(req.params.id, 10);
    const recipeIndex = recipes.findIndex(r => r.id === recipeId);

    if (recipeIndex === -1) {
        return res.status(404).json({ message: 'Recipe not found' });
    }

    // isFavoriteプロパティのみを更新
    const updatedRecipe = { ...recipes[recipeIndex], ...req.body };
    recipes[recipeIndex] = updatedRecipe;

    writeRecipes(recipes);

    res.json(updatedRecipe);
});

// ルートURLへのアクセスをindex.htmlにリダイレクト
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'website', 'Savefile.html'));
});


// サーバーを起動
app.listen(PORT, () => {
    console.log(`サーバーが http://localhost:${PORT} で起動しました`);
});
