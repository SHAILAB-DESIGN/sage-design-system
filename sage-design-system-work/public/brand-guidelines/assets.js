// 素材别名映射保留原页面引用；值为相对文件路径。
const assets = {
  "assets/scholar-side.png": "assets/scholar-side.webp",
  "assets/scholar-3d.png": "assets/scholar-3d.webp",
  "assets/scholar-pixel.png": "assets/scholar-pixel.webp",
  "assets/scholar-back.png": "assets/scholar-back.webp",
  "assets/brand-logo.svg": "assets/brand-logo.svg",
  "assets/scholar-intro.mov": "assets/scholar-intro.webm"
};
function embed(value) {
  if (!value || typeof value !== 'object') return;
  Object.keys(value).forEach(key => {
    if (typeof value[key] === 'string' && assets[value[key]]) value[key] = assets[value[key]];
    else embed(value[key]);
  });
}
embed(window.brandContent);

