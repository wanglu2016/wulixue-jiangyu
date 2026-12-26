#!/bin/sh
# 把原始数据取到 $RAW（默认在仓库旁边的 raw/）。全部来自公开的仓库和软件包。
set -e
RAW="${RAW:-$(cd "$(dirname "$0")/../.." && pwd)/raw}"; mkdir -p "$RAW/trait" "$RAW/fonts"; cd "$RAW"
c() { [ -d "$2" ] || git clone --depth 1 "https://github.com/$1" "$2"; }
g() { [ -s "$2" ] || curl -fL -o "$2" "$1"; }
c php1ic/pynch pynch                                   # NUBASE2020、AME2020 原表
c OpenExoplanetCatalogue/oec_tables oec                # 外星行星与它们的恒星
c apace7/local_volume_database lvdb                    # 近邻矮星系、球状星团
c exoplanet5/spectral-line-wiki slw                    # NIST 谱线手册、HITRAN 大气线的整理本
g https://raw.githubusercontent.com/ajwheeler/Korg.jl/main/data/linelists/vald_extract_stellar_solar_threshold001.vald vald.txt   # VALD 太阳谱线
g https://raw.githubusercontent.com/RS-eco/traitdata/main/data/pantheria.rda trait/pantheria.rda || g https://raw.githubusercontent.com/RS-eco/traitdata/master/data/pantheria.rda trait/pantheria.rda
g https://raw.githubusercontent.com/google/fonts/main/ofl/lxgwmarkergothic/LXGWMarkerGothic-Regular.ttf fonts/marker.ttf
for w in Regular Bold; do g "https://raw.githubusercontent.com/notofonts/noto-cjk/main/Sans/SubsetOTF/SC/NotoSansSC-$w.otf" "fonts/sans-$w.otf"; done
pip install pdg mendeleev pyreadr pandas numpy fonttools brotli playwright
