---
title: GPU Ensemble QMD & Cluster Transport
date: 2026-11-30
featured: true
links:
  - type: site
    url: https://github.com/OlehSavchuk/cuda-cluster-transport/tree/feat/gpu-ensemble-qmd
tags:
  - CUDA / GPU
  - Heavy-Ion Collisions
  - Light Nuclei
  - Software
---
I built this GPU-native **CUDA C++17** heavy-ion transport and Cooper–Frye freeze-out code uniting **Batched Ensemble Quantum Molecular Dynamics (`--mode qmd`, one CUDA thread block per event in shared memory)** and **Grid Vlasov–BUU (`--mode hic`)** across **58 hadronic and light-nuclear species ($A \le 6$)**. It couples momentum-dependent Skyrme (`SM`/`HM`) + Coulomb mean fields, 6D Wigner and phase-space Pauli blocking, $\Delta(1232)/\pi$ dynamics, on-GPU 24-field Eckart $T_B^{\mu\nu}$ coarse-graining, and a **4D Cornelius Cooper–Frye** hypersurface particlizer with Pratt–Torrieri shear anisotropy.

Moving the $O(A^2)$ pairwise Skyrme, Lorentzian MDI, and $\operatorname{erf}(r/\sqrt{4L})/r$ Gaussian Coulomb interactions into per-SM GPU shared memory delivers a **major speed-up over single-core CPU execution**: **`~179×` faster** on the pure QMD kernel (`22.3 ms/event` on one `RTX 3060` vs. `4.0 s/event` on a `Ryzen 5 5600X` core), **`~240×–400×` faster end-to-end** with $10\times$-oversampled 4D Cornelius Cooper–Frye freeze-out (`5,000` $\text{Au}+\text{Au}$ events in **`2.0 min`** instead of **`8–13 hours`**, and a full `500,000`-event 10-energy × 5-EoS FOPI excitation scan in **`~2.5 hours`** instead of **`~33 CPU-core days`**), and up to **`~486×` faster** in high-$N_{\text{test}}$ (`39.4M`-baryon) Vlasov–BUU.
<!--more-->

### Measured GPU vs. CPU Performance (`RTX 3060 12 GB` vs. `Ryzen 5 5600X`, Native `FP32`)

| Simulation Mode / Campaign | Workload | **1 CPU Core** | **All 6 Cores / 12 Threads** | **Single `RTX 3060` GPU** | **Measured Speed-Up (vs. 1 Core)** |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Pure QMD Kernel** | $5{,}000$ $\text{Au}+\text{Au}$ events @ $1.2\,A\;\text{GeV}$ | `~5.6 h` (`4.00 s/ev`) | `~45 min` | **`111.4 s` (`22.3 ms/ev`)** | **`~179×`** |
| **End-to-End QMD + 4D Cooper–Frye ($10\times$)** | $5{,}000$ events + $68^3$ $T_B^{\mu\nu}$ + Cornelius $A \le 6$ | `~8.0–13.3 h` | `~65–75 min` | **`2.0 min` (`121.6 s`)** | **`~238×–392×`** |
| **End-to-End QMD + 4D Cooper–Frye ($10\times$)** | $10{,}000$ events (`3.94M` wavepackets) | `~16.1–26.5 h` | `~2.2 h` | **`4.0 min` (`240.0 s`)** | **`~241×–398×`** |
| **Full FOPI Excitation Scan** | `10` energies × `5` EoS × `2` $b$ (`500,000` QMD events) | `~33 days` | `~4–4.5 days` | **`~2.5 hours`** | **`~315×`** |
| **Grid Vlasov–BUU + HCGF** | $N_{\text{test}} = 100{,}000$ (`39.4M` test baryons, $68^3$ Poisson) | `~52.3 h` (ensemble) | — | **`6.5 min` (`387.7 s`)** | **`~486×`** (`>1,000×` vs. $O(N^2)$) |

### Key Physics & GPU Architecture Highlights

- **Shared-Memory Batched QMD (`qmd_ensemble.cuh`)**: Assigns one heavy-ion collision event per CUDA thread block so all $O(A^2)$ two-body Skyrme, symmetry, Lorentzian MDI, and Gaussian Coulomb forces, Warp-0 cooperative in-medium collision root-finding, and 6D Wigner-overlap Pauli blocking stay in fast on-chip SRAM.
- **4D Cornelius Cooper–Frye Particlizer (`cooper_frye_hypersurface.cuh`)**: Constructs exact 3+1D $n_B = n_{\text{fr}}$ freeze-out hypersurface elements $d\Sigma_\mu$ (`Line -> Square -> Cube -> Hypercube`), inverts the quantum Fermi/Bose $A \le 6$ cluster-gas EoS (including 43 discrete TUNL excited nuclear states with multi-step sequential decays), and applies volume-preserving ($\det\Lambda = 1$) Pratt–Torrieri local shear anisotropy.
- **FOPI $\text{Au}+\text{Au}$ Benchmark ($0.09\text{–}1.50\,A\;\text{GeV}$)**: Benchmarked across 10 beam energies (`90–1500 A MeV`) for `SM-MD` ($K_0 = 215\;\text{MeV}$), `HM-MD` ($K_0 = 380\;\text{MeV}$), `Soft`/`Hard` non-MD Skyrme, and pure `Cascade` against FOPI light-cluster ($p, d, t, {}^3\text{He}, {}^4\text{He}$), pion ($\pi^\pm$), directed-flow ($v_1$), and elliptic squeeze-out ($v_2$) data.
