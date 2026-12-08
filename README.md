# 培養皿細菌生長網頁網格模擬
## 最新整合版 test
[細菌生長模擬器](https://ng00sj.github.io/PetriDish/test/test/)

## 舊版模擬
[單菌模擬器](https://ng00sj.github.io/PetriDish/單菌模擬器)

[多菌模擬器](https://ng00sj.github.io/PetriDish/多菌模擬器)

[現象一：pH 值調節競爭](https://ng00sj.github.io/PetriDish/20261202大腸桿菌和乳酸桿菌競爭生長v1)

[現象二：盤尼西林抑菌](https://ng00sj.github.io/PetriDish/N2)

[現象三：濕度逆境](https://ng00sj.github.io/PetriDish/N3)

20261128 更新：
* 改成可以畫線撒菌（更像抹培養皿）。
* 用 Latex 渲染所用公式（看起來舒服）。
* 增加適應度，以及其依賴的 pH 值（局部）、含氧量（局部）、溫度（全域一致）、濕度（全域一致）。
* 讓細菌有控制 pH 值、含氧量的能力。
* 增加 pH 值、含氧量的分布圖。
* 我調了三個預設模式，分別表現出低度聚集、中度聚集、高度聚集。

20261130-1204 更新：
* 更新單菌模擬器、多菌模擬器。
* 新增三個現象的模擬頁面。

20261207~1209 更新：
* 合併、加導覽列、改風格、調排版。

## 模擬內容物
### 環境因子
* pH 值 $\text{pH}_\text{env}$（局部）、含氧量 $O_2$（局部）、溫度 $T$（全域一致）、濕度 $H$（全域一致）、營養 $c$（局部）、毒素（僅於多菌模擬器）。

### 其他方程式
* 細菌動態（其中 $\mu_k(c) = \dfrac{\mu_{\max,k}\,c}{K_{c,k} + c}$，環境適應度 $E_k(x,y) = f_T(T)\,f_{\text{pH},k}(\text{pH})\,f_{O_2,k}(O_2)\,f_H(H)$。）：

  ```math
  \begin{aligned}
  \frac{\partial b_k}{\partial t} &= \underbrace{\mu_k(c)\, E_k(x,y)\, b_k \left(1 -
  \frac{b_{\text{tot}}}{K}\right)_+ \left(1 + \sigma_{\eta,k}\sqrt{\Delta
  t}\,\eta_k\right)}_{\text{環境加權生長}} \\
  &\quad + \underbrace{D_{b,k}^{\text{eff}} \nabla^2 b_k}_{\text{濕度調節擴散}} - \underbrace{\nabla \cdot
  \left[\chi_k\, b_k \left(1 - \frac{b_{\text{tot}}}{K}\right)_+ \nabla b_k\right]}_{\text{自我聚集}} \\
  &\quad + \underbrace{\nabla \cdot \left\{M_{\text{ch},k} \phi_k \nabla
  \Big[2\phi_k(1-\phi_k)(1-2\phi_k) - \kappa_{\text{ch},k}\nabla^2\phi_k\Big]\right\}}_{\text{相分離}} \\
  &\quad - \underbrace{d\big(1 - E_k(x,y)\big)\,b_k}_{\text{逆境衰亡}} - \underbrace{\gamma_{T,k} T \,
  b_k}_{\text{毒殺}}
  \end{aligned}
  ```

  * 細菌生長：有隨機性、受營養（Monod Model）、適應度影響。
  * 細菌移動：擴散（受濕度影響）、聚集、相分離（Cahn-Hilliard Model）。
  * 細菌死亡：衰亡、毒殺。

* 環境場動態：pH 值、含氧量、營養、毒素。

  ```math
  \begin{aligned}
  \frac{\partial (\text{pH})}{\partial t} &= \underbrace{D_{\text{pH}} \nabla^2 (\text{pH})}_{\text{離子擴散}} + \underbrace{\alpha_{\text{pH}} \, \frac{c}{K_c + c} \, b_{\text{tot}}}_{\text{代謝產酸/產鹼}} + \underbrace{\beta_{\text{buf}} (\text{pH}_{\text{env}} - \text{pH})}_{\text{緩衝液平衡}}\\
  \frac{\partial O_2}{\partial t} &= \underbrace{D_{O_2} \nabla^2 O_2}_{\text{氧氣擴散}} - \underbrace{q_{O_2} \, \frac{c}{K_c + c} \frac{O_2}{K_{O_2} + O_2} \, b_{\text{tot}}}_{\text{好氧呼吸消耗}} + \underbrace{k_{La} (O_{2,\text{env}} - O_2)}_{\text{空氣溶氧補充}}\\
  \frac{\partial c}{\partial t} &= \underbrace{D_c \nabla^2 c}_{\text{營養擴散}} - \underbrace{q\,\mu(c)\,E(x,y)\,b_{\text{tot}}}_{\text{環境加權消耗}} + \underbrace{s(1 - c)}_{\text{基質補充}}, \qquad \mu(c) = \frac{\mu_{\max}\,c}{K_c + c}\\
  \frac{\partial T}{\partial t} &= \underbrace{D_T \nabla^2 T}_{\text{毒素擴散}} + \sum_{k=1}^{M}
  \underbrace{p_{T,k} \frac{c}{K_{c,k} + c} b_k}_{\text{毒素分泌}} - \underbrace{\lambda_T T}_{\text{自然降解}}
  \end{aligned}
  ```


## 說明
* 舊版乃 AI 生成的，先拿來作參考。
* 20261128更：目前覺得好像可以拿來用，Gemini 蠻強的。
