#!/bin/sh
# 从原始数据做到网页。先跑 qushu.sh。
set -e
cd "$(dirname "$0")/.."; export RAW="${RAW:-$(pwd)/../raw}" FONTS="${FONTS:-${RAW:-$(pwd)/../raw}/fonts}"
python3 tools/parse.py      # 发现底本 → 校验引用和年份次序
python3 tools/jiangyu.py    # 疆域
python3 tools/yuanliu.py    # 源流：排位置
python3 tools/hesu.py       # 核素
python3 tools/lizi.py       # 粒子
python3 tools/guangpu.py    # 光谱
python3 tools/changshu.py   # 常数
python3 tools/dutu.py       # 读图里的数字
python3 tools/shell.py      # 套页头
python3 tools/fonts.py      # 裁字体
python3 tools/zip.py        # 离线包
