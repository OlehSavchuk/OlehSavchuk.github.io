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

### (3+1)D Hydrodynamic Animations

#### 1. From Early-Stage Color Flux Tubes to $p_t\text{–}p_t$ Ridge Correlations $G_2(\Delta\eta, \Delta\varphi)$

{{< anim-video src="uploads/spectralhydro/anim_flux_tubes_to_pt_pt.mp4" alt="3+1D color flux tubes morphing into pt-pt Ridge correlations G2" >}}

Center-of-mass–recentered Glauber/Glasma longitudinal color flux tubes ($\sigma_\perp \approx 1.0\;\text{fm}$, longitudinal balancing width $\sigma_0^\eta \approx 4$) evolve via `(3+1)D` spectral linearized Israel–Stewart hydrodynamics ($\eta_s/s = 0.24$, $\tau_\pi = 2.6\,\eta_s/(sT)$) on top of a $0\text{–}5\%$ $\text{Pb}+\text{Pb}$ background at $\sqrt{s_{NN}} = 2.76\;\text{TeV}$. Without radial flow ($\tau_0 = 0.42\;\text{fm}/c$, $\langle p_t\rangle = 470\;\text{MeV}$), fluid-frame energy tubes produce an almost flat $(\Delta\eta, \Delta\varphi)$ correlation sheet; as collective radial velocity accelerates ($\langle v_\perp\rangle \to 0.55\,c$, $\langle p_t\rangle \to 648\;\text{MeV}$), Doppler beaming focuses outward-moving fluid elements azimuthally and amplifies the near-side $p_t\text{–}p_t$ Ridge by an order of magnitude onto the ALICE $0\text{–}5\%$ data at $\tau_f = 10.1\;\text{fm}/c$.

#### 2. (3+1)D Causal Israel–Stewart Green's Function: Stress Relaxation & Wavefront Spreading

{{< anim-video src="uploads/spectralhydro/anim_3d_greens_relaxation.mp4" alt="3+1D causal Israel-Stewart Green's function shell and shear relaxation" >}}

An off-center energy and longitudinal shear-stress impulse at $(x_0, y_0, \eta_0) = (2.4\;\text{fm}, 0, 0)$ relaxes its non-equilibrium shear tensor $\|\delta\pi\|/\|\delta\pi_0\|$ exponentially on the Israel–Stewart timescale $\tau_\pi$ while launching an anisotropic 3D acoustic compression shell and rarefaction core that remain strictly enclosed inside the causal lightcone $r = \tau - \tau_0$ as inhomogeneous radial flow advects the wavefront outward.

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
