# 怎样从头做一遍

```
sh tools/qushu.sh    # 取原始数据，约 300 MB，放在仓库旁边的 raw/
sh tools/zuo.sh      # 做数据、套页、裁字体、打包
```

预览图：先 `python3 -m http.server 8123`，再 `python3 tools/preview.py`（要装 Playwright 的 chromium）。

| 脚本 | 做什么 |
| --- | --- |
| `parse.py` | 读 `data/faxian/*.txt`，查引用的名字在不在、年份有没有倒过来 |
| `jiangyu.py` | 合并手写的万物表、核素、原子、兽、行星、恒星、星团、矮星系，换成质量和半径的对数。按经验公式推算的行星在这里剔掉 |
| `yuanliu.py` | 给每个发现找横向位置：靠近本学科，也靠近承接的对象，字不相叠。算影响、前人、后人 |
| `hesu.py` | 解析 NUBASE2020 的定宽表：半衰期、衰变方式、发现年份、结合能 |
| `lizi.py` | 从粒子数据组的数据库取质量、寿命、独占衰变道 |
| `guangpu.py` | 合并 NIST 手册的发射线、VALD 的太阳暗线、HITRAN 的大气线 |
| `changshu.py` | 历次测量与今天的值相比，算偏了几个误差 |
| `dutu.py` | “读图”里的全部数字 |
| `gongyong.py` | 上面几个脚本公用的部分 |

想改内容：发现在 `data/faxian/`，一行一个，写成 `名称|年份|人物|类（见、理、器、法、错）|诺奖年|承自|说明`，“承自”用英文逗号隔开，前面加 `!` 表示推翻。万物在 `data/wanwu.txt`，常数的旧值在 `data/changshu.txt`。改完跑 `zuo.sh`。

算推演的程序都在 `assets/tuiyan.js`，气泡室在 `assets/lizi.js`，立体的核素图在 `assets/hesu.js`，没有用别的库。
