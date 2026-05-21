// ============================================================
// 孕妇菜谱 - 主应用逻辑（卡通SVG版 · 纯文字步骤）
// ============================================================

let currentCategory = 'all';
let currentKeyword = '';

// ==================== DOM 引用 ====================
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

const mainContent = $('mainContent');
const detailPage = $('detailPage');
const searchInput = $('searchInput');
const catBtns = $$('.cat-btn');

// ==================== 知识面板折叠 ====================
function toggleKnowledge() {
  const body = $('knowledgeBody');
  const icon = $('toggleIcon');
  body.classList.toggle('open');
  icon.classList.toggle('collapsed');
}

// ==================== 图片获取 ====================
function getRecipeImg(recipeId) {
  if (!RECIPE_IMAGES || !RECIPE_IMAGES[recipeId]) return null;
  return RECIPE_IMAGES[recipeId].main;
}

// ==================== 渲染菜谱卡片 ====================
function createRecipeCard(recipe) {
  const src = getRecipeImg(recipe.id);
  const imgHtml = src
    ? `<div class="card-img-container"><img class="card-img" src="${src}" alt="${recipe.name}" loading="lazy"></div>`
    : `<div class="card-img-container" style="display:flex;align-items:center;justify-content:center;font-size:48px;">${recipe.icon||'🍳'}</div>`;

  return `
    <div class="recipe-card" onclick="openDetail('${recipe.id}')">
      ${imgHtml}
      <div class="card-body">
        <h3>${recipe.name}</h3>
        <div class="card-tags">
          ${recipe.tags.map((tag, i) =>
            tag ? `<span class="card-tag ${recipe.tagTypes[i] || ''}">${tag}</span>` : ''
          ).join('')}
        </div>
      </div>
    </div>
  `;
}

// ==================== 渲染分类标题 ====================
function renderSectionTitle(title, icon) {
  return `<div class="section-title"><span>${icon}</span><span>${title}</span><div class="title-line"></div></div>`;
}

function renderMeat() {
  let h = `<div id="section-meat">${renderSectionTitle('荤菜','🥩')}<div class="recipe-grid">`;
  recipes.meat.forEach(r => { h += createRecipeCard(r); });
  return h + '</div></div>';
}

function renderVegetable() {
  let h = `<div id="section-veg">${renderSectionTitle('素菜','🥬')}<div class="recipe-grid">`;
  recipes.vegetable.forEach(r => { h += createRecipeCard(r); });
  return h + '</div></div>';
}

function renderSoup() {
  let h = `<div id="section-soup">${renderSectionTitle('汤类','🍲')}<div class="recipe-grid">`;
  recipes.soup.forEach(r => { h += createRecipeCard(r); });
  return h + '</div></div>';
}

// ==================== 渲染首页 ====================
function renderHome() {
  const h = `
    <div class="welcome-section">
      <h2>👶 孕期营养厨房</h2>
      <p>精选孕妇安全菜谱 · 荤素搭配 · 营养均衡<br>所有菜品均不含孕妇禁忌食材，请放心食用</p>
      <div class="welcome-imgs">
        <img src="images/cartoon/m1.svg" alt="番茄炖牛腩" class="welcome-food-img">
        <img src="images/cartoon/v2.svg" alt="西红柿炒鸡蛋" class="welcome-food-img">
        <img src="images/cartoon/s1.svg" alt="鲫鱼豆腐汤" class="welcome-food-img">
      </div>
    </div>
    ${renderMeat()}
    ${renderVegetable()}
    ${renderSoup()}
    <div class="footer-info">孕期饮食温馨提示：均衡营养、少食多餐<br>如有特殊情况，请咨询您的产科医生</div>
  `;
  mainContent.innerHTML = h;
}

// ==================== 按分类渲染 ====================
function renderByCategory(category) {
  if (category === 'all') { renderHome(); return; }
  let h = '';
  if (category === 'meat') h += renderMeat();
  else if (category === 'vegetable') h += renderVegetable();
  else if (category === 'soup') h += renderSoup();
  mainContent.innerHTML = h || '<div class="empty-state"><div class="empty-icon">🍳</div><p>暂无菜谱</p></div>';
}

// ==================== 渲染搜索结果 ====================
function renderSearchResults(keyword) {
  const results = searchRecipes(keyword);
  if (!results || results.length === 0) {
    mainContent.innerHTML = `
      <div class="empty-state"><div class="empty-icon">🔍</div>
      <p>没有找到匹配"${keyword}"的菜谱</p>
      <p style="margin-top:8px;font-size:13px;">试试搜索：鸡、牛肉、豆腐、菠菜、汤...</p></div>`;
    return;
  }
  let h = `<div class="section-title"><span>🔍</span><span>搜索"${keyword}"的结果（${results.length}个）</span><div class="title-line"></div></div><div class="recipe-grid">`;
  results.forEach(r => { h += createRecipeCard(r); });
  mainContent.innerHTML = h + '</div>';
}

// ==================== 详情页面（纯文字步骤）====================
function openDetail(id) {
  const recipe = findRecipeById(id);
  if (!recipe) { showToast('菜谱未找到'); return; }

  const src = getRecipeImg(recipe.id);
  const icon = recipe.icon || '🍳';

  const headerImg = src
    ? `<img class="detail-header-img" src="${src}" alt="${recipe.name}">`
    : `<div class="detail-header-placeholder">${icon}</div>`;

  const stepsHtml = recipe.steps.map((step, i) => `
    <div class="step-item">
      <div class="step-number">${i+1}</div>
      <div class="step-content"><p>${step.text}</p></div>
    </div>
  `).join('');

  const html = `
    <div class="detail-header">
      <button class="detail-back" onclick="closeDetail()">✕</button>
      ${headerImg}
      <h2>${recipe.name}</h2>
      <div class="detail-sub">${recipe.tags.filter(Boolean).join(' · ')} <span style="margin-left:8px;">分类：${recipe.category}</span></div>
    </div>
    <div class="detail-body">
      <div class="nutrition-tip"><strong>🥗 营养功效</strong><br>${recipe.nutrition}</div>
      <div class="ingredients-section">
        <h3>📋 食材准备</h3>
        <div class="ingredient-list">${recipe.ingredients.map(i => `<span class="ingredient-item">${i}</span>`).join('')}</div>
      </div>
      <div class="ingredients-section">
        <h3>🧂 调料</h3>
        <div class="seasoning-list">${recipe.seasonings.map(s => `<span class="seasoning-item">${s}</span>`).join('')}</div>
      </div>
      <div class="steps-section">
        <h3>👩‍🍳 烹饪步骤</h3>
        ${stepsHtml}
      </div>
      <div class="warning-box"><strong>⚠️ 注意事项</strong><br>${recipe.warnings}</div>
    </div>
  `;

  detailPage.innerHTML = html;
  detailPage.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeDetail() {
  detailPage.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => { detailPage.innerHTML = ''; }, 400);
}

// ==================== 分类切换 ====================
function switchCategory(category) {
  currentCategory = category;
  currentKeyword = '';
  catBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.category === category));
  searchInput.value = '';
  renderByCategory(category);
  window.location.hash = category === 'all' ? '' : category;
}

// ==================== 搜索处理 ====================
function handleSearch() {
  const kw = searchInput.value.trim();
  if (!kw) { switchCategory(currentCategory); return; }
  currentKeyword = kw;
  renderSearchResults(kw);
}

// ==================== Toast ====================
function showToast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
}

// ==================== 初始化 ====================
function init() {
  const hash = window.location.hash.replace('#', '');
  if (hash && ['meat','vegetable','soup'].includes(hash)) {
    currentCategory = hash;
    catBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.category === hash));
    renderByCategory(hash);
  } else {
    renderHome();
  }
}

document.addEventListener('DOMContentLoaded', init);

let searchTimer;
searchInput.addEventListener('input', function() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(handleSearch, 300);
});
searchInput.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') { clearTimeout(searchTimer); handleSearch(); }
});
