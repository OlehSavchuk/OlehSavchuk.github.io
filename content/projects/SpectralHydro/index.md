---
title: 3+1D Spectral Linearized Relativistic Hydrodynamics
date: 2026-11-23
featured: true
links:
  - type: site
    url: https://github.com/OlehSavchuk/spectralhydro
tags:
  - Hydrodynamics
  - Heavy-Ion Collisions
  - CUDA / GPU
  - JAX
  - Software
---
`spectralhydro` is a GPU-accelerated **JAX (`cuFFT` + `cuBLAS` + automatic differentiation)** framework for **3+1D linearized causal relativistic viscous hydrodynamics (Israel–Stewart / DNMR)** in Milne coordinates $(\tau, x, y, \eta_s)$. It computes thermal fluctuation correlators, retarded space-time Green's functions $G_{ab}(\mathbf{x}_1, \mathbf{x}_2; \tau_1, \tau_2)$, and event-by-event Cooper–Frye hadron observables directly with **zero Monte Carlo noise**.

Replacing finite differences / finite elements with Fourier pseudo-spectral operators and backward discrete adjoints (`jax.vjp`) evaluates a 15-bin 3+1D $[p_T]$ rapidity covariance matrix to $<0.5\%$ accuracy in **`5.4 s`** on a single `RTX 3060` GPU (**`~780×`** faster than 3D FEM adjoints, **`~1.6×10⁴×`** faster than dense FD4 Green's functions, and **`~8.9×10⁵×`** faster than 3D FD2 Langevin Monte Carlo), while enforcing relativistic stochastic FDT kick conservation to **`2.23×10⁻¹⁵`** (`float64` machine precision).
<!--more-->

### Speed-Up vs. Finite Differences, Finite Elements & Langevin MC (`1× RTX 3060` GPU)

| Method (Target: `<0.5%` 3+1D $[p_T]$ Covariance) | Discretization / Sampling | Wall-Clock Time | Relative Speed-Up |
| :--- | :--- | :---: | :---: |
| **Spectral Backward Adjoint (`spectralhydro`, `jax.vjp`)** | $18^2 \times 24$ Fourier + ETD2RK | **`5.4 s`** | **`1×` (Baseline)** |
| **Spectral Dense $G$ (`spectralhydro`, batched `jax.jvp`)** | $18^2 \times 24$ forward propagator | `21 s` | `4×` slower |
| **3D Finite Element Adjoint (Sparse Mass)** | CG / GMRES sparse linear solves | `4.2 × 10³ s` | `~780×` slower |
| **3D FD4 Dense Green's Functions** | $36^3 \times 10$ columns | `8.5 × 10⁴ s` | `~1.6 × 10⁴×` slower |
| **3D FD2 Langevin Monte Carlo** | $96^2 \times 64$, $4 \times 10^4$ events | `4.8 × 10⁶ s` (~55 days) | `~8.9 × 10⁵×` slower |

### Physics & Numerical Highlights

- **Exact Milne Parity-Split Spectral & 3+1D Adjoint Solvers**: Combines a $7\times 7 \oplus 3\times 3$ 4th-order Magnus + Paterson–Stockmeyer Van Loan propagator on viscous Bjorken backgrounds with a full 3+1D inhomogeneous pseudo-spectral `ETD2RK` solver supporting forward (`jax.jvp`) and backward adjoint (`jax.vjp`) evolution.
- **HotQCD $(2+1)$-Flavor Crossover EoS**: Fits all 55 continuum-extrapolated HotQCD Lattice QCD points (*Phys. Rev. D* 90, 094503) with closed-form thermodynamic consistency $T(\epsilon)\,ds/d\epsilon \equiv 1$ ($<10^{-15}$), matching the CMS $\text{Pb}+\text{Pb}$ $5.02\;\text{TeV}$ speed-of-sound measurement ($c_s^2 = 0.238$ vs. $0.241 \pm 0.016$).
- **STAR $\text{Au}+\text{Au}$ $200\;\text{GeV}$ & ALICE $\text{Pb}+\text{Pb}$ $2.76\;\text{TeV}$ Observables**: Reproduces STAR 9-centrality $[p_T]$ fluctuations in **`91.6 s`** total (`18` full 3+1D Glauber + adjoint runs), continues Pratt susceptibility-cooling $G_2(\Delta\eta, \Delta\varphi)$ to 3+1D with background flow harmonics $v_1\dots v_4$, and models the 2D soft-particle ridge and ALICE long-range harmonics $V_{1\Delta\dots 4\Delta}(p_T)$.
