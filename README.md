# AI 发展史 · AI Chronicle

[打开时间线](https://andypolaris-star.github.io/ai-chronicle/) · [下载单文件离线版](https://andypolaris-star.github.io/ai-chronicle/offline.html) · [查看最近的运行](https://github.com/andypolaris-star/ai-chronicle/actions/workflows/chronicle.yml)

从 1943 年出发，沿金色曲线探索人工智能发展史。主时间线保留第一版的 130 个节点和此后人工收录的事件。前沿动态按计划独立更新。曲线是历史叙事示意，两次下行标记 AI 寒冬，2022 年后的加速形态不代表实测的智能或增长率。

## 第一次打开

1. 在图上拖动、滚轮缩放，点光点查看故事和来源。「最新收录」展开已收录的近期节点。
2. 点「前沿动态」看近期公告。「模型更新」按关键词筛选模型和仓库信息。「预印本」单独展示 arXiv 样本。按领域筛选，或输入机构、标题和编号搜索。标题和摘要节选保留来源语言。
3. 点顶部时间可查看各来源的采集状态。页面显示北京时间，采用每 4 小时一次的计划，预计在 00、04、08、12、16、20 点的第 23 分钟触发。GitHub 可能排队或跳过运行。已打开的页面需要刷新。
4. 点「原文」核对内容，再点「个人收录」，编辑标题、领域和简介。保存后只在当前浏览器的这条时间线上出现。
5. 在「事件索引」中导出个人记录，换浏览器、从旧离线版迁移或切换到线上版时可导入。导入只追加有效的新记录。收藏与个人事件存在本地，不上传。收藏不在个人事件导出文件中。

## 站长如何公开收录

只需有仓库写入权限的 GitHub 账号，无需编程或粘贴令牌。

1. 阅读候选条目的原文。确认时间、出处和结论，点击条目右下角的 12 位编号复制。
2. 打开 [采集与发布](https://github.com/andypolaris-star/ai-chronicle/actions/workflows/chronicle.yml)，点击 **Run workflow**（运行工作流），选择 **main**。
3. 选择「普通收录」或「重大收录」，粘贴编号。建议填 40 字以内的中文标题、600 字以内的简介及准确领域。原题超长时必须缩短，原文没有摘要时需补写。综合类默认归入模型，可以改选。
4. 点击运行。等待 build 与 deploy 均变绿，回到网站刷新。自动采集不会给任何新动态加重大事件标识。
5. 候选仍在动态列表时，可用相同编号重新收录并修改内容。若已过期，可在仓库的 [selection.json](data/selection.json) 查找编号。选「撤下或恢复」可撤下该编号的人工收录或取消隐藏。「隐藏动态」同时从公开时间线撤下该候选并在动态中隐藏，历史提交和缓存仍然公开。初版 130 项独立保存在 [history.json](data/history.json)。

每次收录后等待发布结束再处理下一条。公开任务、日志、提交记录和仓库数据可被任何人查看。请只填写适合公开的资料，不要填写隐私、账号密码或 API 密钥。

## 如何维护

- **立即更新**　进入 [Actions](https://github.com/andypolaris-star/ai-chronicle/actions/workflows/chronicle.yml)，选择 Run workflow → main → 仅刷新，确认运行。只想从已有数据重建时用「仅用缓存发布」。
- **个别来源延迟**　网站会保留该来源上次的数据并标出延迟。若连续出错，核对来源网址或网页结构，修改 [collect.py](collect.py) 中的来源及解析规则。全部读取失败时不会替换已发布版本。距最近一次成功超过 12 小时，在线页面显示更新延迟。
- **停止更新**　检查最新运行的错误步骤。公开仓库长时间没有活动，定时任务可能被停用。在工作流页面选择 Enable workflow，然后手动运行一次。[GitHub 关于停用与重新启用的说明](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)
- **发布失败**　到 [Pages 设置](https://github.com/andypolaris-star/ai-chronicle/settings/pages) 确认 Source 是 GitHub Actions。若 main 分支改为禁止机器人提交，采集任务的保存步骤会失败。处理原因后重新运行。无需购买模型服务。
- **完整备份**　在仓库首页选择 Code → Download ZIP。网站「下载离线版」保存的是已打包的网页快照。两者都不包含浏览器里的个人记录。

## 来源与取舍

读取 OpenAI、Anthropic 新闻与研究、Google DeepMind、Google AI、Gemini、DeepSeek、Hugging Face 博客、通义千问、Kimi、智谱的公开模型仓库及 arXiv 的 cs.AI 订阅。展开前沿动态的来源状态可直达各入口。

- 默认最近 60 天，按规范化网址和标题去重，动态按来源设置上限，防止高频来源挤掉其他机构。不同写法的同一件事仍可能同时出现。
- 模型仓库采用创建日期，可能早于公告。arXiv 日期为订阅公告日，每次按领域抽样，每个领域至多 3 篇，保留至多 90 篇。预印本没有经过本站同行评审。原始来源保留各自权利。
- 关键词用于归类，无法自动判定真实性、重要程度和成果优先权。已收录节点独立保存，动态过期或来源失效后不会自动移除节点。
- 动态更新由 GitHub Actions 的标准 Linux 运行器完成，发布到 GitHub Pages。工作流使用 GitHub 提供的临时令牌，仅提交两份公开数据文件，网页无需后台、付费模型、ChatGPT 订阅或个人令牌。遵守 [Actions 用量规则](https://docs.github.com/en/actions/concepts/billing-and-usage) 和 [Pages 限制](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)。

## 本机重建与检查

需要 Python 3.10 或更高版本，只用标准库。在源码目录打开终端。

```sh
python update.py --offline
python -m unittest
```

双击 `site/offline.html` 即可离线浏览。首次从仓库下载源码需要先运行构建。要在本机联网刷新，加上 `--fetch`，即 `python update.py --fetch --offline`。本地重建不会修改公开仓库。可用 Node.js 运行 `node test_site.cjs` 检查筛选、曲线和离线打包。

初版年代与出处参考 [Nyarlathoteppppp / video-claude](https://github.com/Nyarlathoteppppp/video-claude/blob/main/ai_history/milestones.csv)，保留 [MIT 许可与署名](site/LICENSE-data.txt)。插图为 AI 生成的示意画。
