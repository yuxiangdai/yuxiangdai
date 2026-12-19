const katex = require('katex')

const render = (tex, displayMode = true) =>
  katex.renderToString(tex, { displayMode })

module.exports = {
  linear: render(
    String.raw`\mathbf{S}_t = \mathbf{S}_{t-1} + \mathbf{k}_t\mathbf{v}_t^\top,\qquad \mathbf{o}_t = \mathbf{S}_t^\top\mathbf{q}_t.`
  ),
  learningRate: render(String.raw`\beta_t`, false),
  loss: render(
    String.raw`\mathcal{L}_t(\mathbf{S}) = \tfrac12\|\mathbf{S}^\top\mathbf{k}_t - \mathbf{v}_t\|^2.`
  ),
  delta: render(String.raw`\begin{aligned}
        \mathbf{S}_t &= \mathbf{S}_{t-1} - {\color{#b52622}\beta_t\nabla_{\mathbf{S}}\mathcal{L}_t(\mathbf{S}_{t-1})} \\
        &= (\mathbf{I} - {\color{#b52622}\beta_t\mathbf{k}_t\mathbf{k}_t^\top})\mathbf{S}_{t-1} + {\color{#b52622}\beta_t}\mathbf{k}_t\mathbf{v}_t^\top.
      \end{aligned}`),
  gate: render(String.raw`\color{#b52622}\alpha_t`, false),
  gatedDelta: render(
    String.raw`\mathbf{S}_t = {\color{#b52622}\alpha_t}(\mathbf{I} - \beta_t\mathbf{k}_t\mathbf{k}_t^\top)\mathbf{S}_{t-1} + \beta_t\mathbf{k}_t\mathbf{v}_t^\top.`
  ),
  diagonalGate: render(
    String.raw`\color{#b52622}\operatorname{Diag}(\boldsymbol{\alpha}_t)`,
    false
  ),
  kimi: render(String.raw`\begin{aligned}
        \mathbf{S}_t &= (\mathbf{I} - \beta_t\mathbf{k}_t\mathbf{k}_t^\top){\color{#b52622}\operatorname{Diag}(\boldsymbol{\alpha}_t)}\mathbf{S}_{t-1} + \beta_t\mathbf{k}_t\mathbf{v}_t^\top \in \mathbb{R}^{d_k\times d_v}; \\
        \mathbf{o}_t &= \mathbf{S}_t^\top\mathbf{q}_t \in \mathbb{R}^{d_v}.
      \end{aligned}`),
}
