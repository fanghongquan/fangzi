# 中文打字大冒险

一个给一年级到二年级孩子使用的中文打字闯关游戏。网页打开就能玩，无需账号，不上传数据。

在线体验：<https://fanghongquan.github.io/fangzi/>

## 游戏内容

- 5 个动物主题世界，共 30 关：森林、海洋、云朵、冰雪和星空。
- 每个目标汉字上方都显示带声调的拼音。
- 前期按屏幕提示直接敲拼音字母，并高亮下一个按键。
- 后期切换电脑或平板的中文输入法，实际打出目标汉字。
- 每 6 关安排一次“伙伴挑战”，交替练习拼音字母和中文输入。
- 80% 正确率即可通关，获得 1～3 颗星并解锁下一关。
- 进度只保存在当前浏览器的本地存储中。

## 本地运行

需要 Node.js 20.19 或更高版本（也支持 22.12 以上版本）。

```bash
npm install
npm run dev
```

常用检查：

```bash
npm test
npm run typecheck
npm run test:e2e
npm run build
```

浏览器流程测试使用电脑上已经安装的 Google Chrome。

生产文件会生成到 `docs/`，供 GitHub Pages 直接发布。

## 技术说明

项目使用 TypeScript、Vite、Vitest 和 Playwright。游戏完全在浏览器本地运行，不依赖服务器或第三方接口。

## 许可证

[MIT](./LICENSE)
