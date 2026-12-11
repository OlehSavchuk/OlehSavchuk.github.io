---
title: "RG-FFTFlow: Spectral Normalizing Flows for Market Research"
date: 2026-11-17
featured: true
links:
  - type: site
    url: https://github.com/OlehSavchuk/rg-fftflow
tags:
  - Quantitative Finance
  - Normalizing Flow
  - Machine Learning
  - Probability & Statistics
---
`rg-fftflow` applies physics-inspired **Wilsonian Infrared–Ultraviolet (IR–UV) renormalization-group scale separation** and an exact orthogonal `RealFFT` bijection ($\log|\det J| \equiv 0$, verified against `float64` autograd to $<10^{-12}$) to **multi-horizon financial trajectory modeling** and **volatility-managed systematic execution** in PyTorch.

Across multi-seed out-of-sample benchmarks on $30{,}192$ 5-minute `BTC-USD` candles ($24\text{h} \to 8\text{h}$, $H = 96$ steps), `TF-RG-FFTFlow` wins **Peak Volatility Spike CRPS (`0.286`, $-16.4\%$ vs. ICLR 2021 Fourier Flows)** and **Calibration ECE (`0.94%`, $13\times$ lower than dense flows)** with `33%` fewer parameters. Extending to a survivorship-bias-free **10-asset perpetual futures universe** (`2023–2026`, net of `3 bps/leg` fees), coupling pooled `TF-RG-FFTFlow` volatilities with Ledoit–Wolf shrinkage and PC1 crash-contagion scaling (`RG-LW`) achieves **`+1.32` OOS Sharpe (`-8.51%` MaxDD vs. `-73.94%` Buy & Hold)** and **`+127.97%` full-cycle net return (`Sharpe 1.69`, `4.4%` CPCV overfitting probability)**.
<!--more-->

### Out-of-Sample Walk-Forward Execution (`2025-03` $\to$ `2026-11`, `3 bps/leg` Fees)

| Strategy (`2h` Bars, Strictly Chronological OOS) | Net Return | CAGR | Net Sharpe | Max Drawdown | Calmar |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Buy & Hold BTC Spot** | `-28.50%` | `-17.81%` | `-0.47` | `-55.42%` | `-0.32` |
| **Equal-Weight 10-Coin Spot B&H** | `-57.17%` | `-38.53%` | `-0.45` | `-73.94%` | `-0.52` |
| **BTC Multi-Scale Momentum — Fixed `1.0×` (No Vol Model)** | `+34.98%` | `+19.16%` | `+1.00` | `-14.95%` | `+1.28` |
| **BTC Momentum + Rolling-Vol Sizing (No ML)** | `+31.32%` | `+17.26%` | `+1.13` | `-11.89%` | `+1.45` |
| **BTC Momentum + `TF-RG-FFTFlow` Sizing (Ours)** | `+28.35%` | `+15.70%` | **`+1.20`** | `-9.83%` | `+1.60` |
| **10-Asset Netted `RG-LW` Flagship (Ours, Stage 3)** | **`+32.99%`** | **`+17.78%`** | **`+1.32`** | **`-8.51%`** | **`+2.09`** |

### Key Architectural & Quantitative Research Highlights

- **Exact Isometric `RealFFT` Sandwich & Cross-Scale Energy Cascade**: Wraps coupling layers inside a single orthogonal conjugation $\mathcal{F}_{\mathrm{iso}}^{-1} \circ T_\theta \circ \mathcal{F}_{\mathrm{iso}}$, separating macroscopic IR session harmonics ($k \le K_{\mathrm{IR}}$) from UV microstructure fluctuations via a block-triangular energy cascade ($\tilde{u}_{\mathrm{IR}}^{\odot 2} \to s_{\mathrm{UV}}, t_{\mathrm{UV}}$) and a learnable Student-$t_\nu$ latent base.
- **Time–Frequency Duality Across Return vs. Volatility Regimes**: On impulsive 96-step returns, Student-$t$ spectral flows improve joint log-likelihood by **`+11.63 nats`** over Gaussian ICLR 2021 Fourier Flows and cut 8h excursion Range CRPS by **`$42–$149`**; on diurnal log-volatility surfaces, every spectral flow beats time-domain RealNVP by **`+2.37` to `+3.01 nats` ($>21\sigma$)**.
- **Multivariate Covariance Sizing & Statistical Overfitting Audit (`quant_lab/`)**: Combining pooled 10-asset `RG-FFTFlow` forward volatilities with analytical Ledoit–Wolf shrinkage + PC1 absorption contagion improves OOS Gaussian NLL by **`+6.25 nats`** over diagonal volatility, cuts $99\%$ VaR breaches from `10.41%` to `2.31%`, and passes Combinatorially Purged Cross-Validation (**`PBO = 4.44%`**, `100%` of `45` purged splits positive) and Deflated Sharpe Ratio checks.
