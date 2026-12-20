---
title: GPU Ensemble QMD & Cluster Transport
date: 2026-12-20
featured: true
links:
  - type: site
    url: https://github.com/OlehSavchuk/cuda-cluster-transport
tags:
  - CUDA / GPU
  - Heavy-Ion Collisions
  - Bayesian Inference
  - Neutron Stars
  - Light Nuclei
  - Software
---
I built this GPU-native **CUDA C++17** heavy-ion transport and Cooper–Frye freeze-out code uniting **Batched Ensemble Quantum Molecular Dynamics (`--mode qmd`, one CUDA thread block per event in shared memory)** and **Grid Vlasov–BUU (`--mode hic`)** across **58 hadronic and light-nuclear species ($A \le 6$)**. It couples Maruyama Lorentz-contracted wavepackets, saturating Lorentzian momentum-dependent Skyrme + isovector + Coulomb mean fields, 12-point 6D Wigner phase-space coarse-graining, $\Delta(1232)/\pi$ dynamics, and a deterministic signed **4D Cornelius Cooper–Frye** hypersurface particlizer with sub-percent energy conservation and $3\times 3$ Pratt–Torrieri momentum anisotropy.

Moving the $O(A^2)$ pairwise Skyrme, Lorentzian MDI, and $\operatorname{erf}(r/\sqrt{4L})/r$ Gaussian Coulomb interactions into per-SM GPU shared memory delivers **`~179×`–`398×` end-to-end speed-up** over single-core CPU execution — enabling a full **$67{,}200$-event 8D Bayesian inference** of the dense nuclear Equation of State (EoS), high-density saturation of the momentum-dependent mean field, and out-of-sample **neutron-star Mass–Radius ($M$–$R$) structure** across FOPI $\mathrm{Au}+\mathrm{Au}$ ($0.4$–$1.5\;A\,\mathrm{GeV}$) collective flow (**[📄 Preprint Draft PDF](/uploads/cuda-cluster-transport/fopi_8d_eos_and_neutron_stars.pdf)**).
<!--more-->

<style>
  .eos-card {
    background: #ffffff;
    border: 1px solid rgba(128, 128, 128, 0.30);
    border-radius: 10px;
    padding: 12px;
    margin: 18px auto 8px auto;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  }
  .eos-card img {
    display: block;
    width: 100%;
    height: auto;
    margin: 0 auto;
    border-radius: 4px;
    background: #ffffff;
  }
  .eos-card-narrow {
    max-width: 520px;
  }
  .eos-caption {
    font-size: 0.90rem;
    opacity: 0.86;
    margin: 6px auto 24px auto;
    line-height: 1.5;
  }
</style>

### 8D Bayesian Nuclear EoS, Saturating Mean Field & Neutron-Star Structure (`0.4–1.5 A GeV`)

**Manuscript Draft:** *Dense Nuclear Equation of State, Saturating Momentum-Dependent Mean Field, and Neutron-Star Structure from Heavy-Ion Flow at $0.4$–$1.5\;A\,\mathrm{GeV}$* — **Oleh Savchuk, Pawel Danielewicz, William Lynch, and Jérôme Margueron** (**[Download 8-Page Two-Column PDF](/uploads/cuda-cluster-transport/fopi_8d_eos_and_neutron_stars.pdf)**).

To resolve the longstanding degeneracy between static suprasaturation stiffness and momentum-dependent exchange repulsion without disturbing empirical saturation ($n_0 = 0.16\;\mathrm{fm^{-3}}$, $E_0/A - m_N = -16.0\;\mathrm{MeV}$, $P_0 = 0$), we parameterize the cold symmetric nuclear matter energy per baryon ($u \equiv n_B/n_0$) with a high-density Fock-exchange saturation factor $\psi(u)$ and density-dependent Lorentzian range $\Lambda(u)$:

$$
\frac{E_{\mathrm{SNM}}}{A}(u) - m_N = E_{\mathrm{kin}}(u) + c_1 u + c_2 u^{4/3} + c_3 u^2 + c_4 u^3 + \frac{1}{2}\,C_{\mathrm{md}}\,u\,\psi(u)\,F_{\mathrm{md}}\!\bigl(p_F(u); \Lambda(u)\bigr),
$$

$$
\psi(u) = \frac{1 + \kappa_{\mathrm{md}}}{1 + \kappa_{\mathrm{md}}\,u}, \qquad \Lambda(u) = \Lambda_0 \left[1 + \beta_\Lambda\bigl(u^{1/3} - 1\bigr)\right].
$$

Training heteroscedastic anisotropic Matérn-$5/2$ Gaussian Process emulators across $28$ Latin-hypercube design points simulated at six semi-central ($0.25 < b_0 < 0.45$) FOPI $\mathrm{Au}+\mathrm{Au}$ beam energies ($0.4, 0.6, 0.8, 1.0, 1.2, 1.5\;A\,\mathrm{GeV}$; $400$ events/energy, **$67{,}200$ full 3D QMD + signed Cooper–Frye events** across $187$ midrapidity directed- and elliptic-flow targets for $p, d, t, A=3, {}^4\mathrm{He}$) simultaneously constrains all eight parameters:

| Parameter / Derived Quantity | **Baseline 8D Full** ($4\%$ $v_1$ sys.) | **Clusters-Only** (No Protons) | **Realistic $13\text{–}16\%$ $v_1$ Sys.** |
| :--- | :---: | :---: | :---: |
| $K_0\;[\mathrm{MeV}]$ | $228.8^{+18.2}_{-18.5}$ | $232.1^{+17.8}_{-18.1}$ | $219.5^{+16.2}_{-15.7}$ |
| $Q_0\;[\mathrm{MeV}]$ | $-396^{+106}_{-81}$ | $-391^{+108}_{-84}$ | $-339^{+122}_{-101}$ |
| $m^*_0 / m_N$ | $0.789^{+0.064}_{-0.038}$ | $0.779^{+0.056}_{-0.036}$ | $0.846^{+0.023}_{-0.057}$ |
| $\Lambda_0\;[\mathrm{GeV}]$ | $0.578^{+0.193}_{-0.126}$ | $0.585^{+0.181}_{-0.128}$ | $0.745^{+0.059}_{-0.139}$ |
| $\kappa_{\mathrm{md}}$ | $0.498^{+0.038}_{-0.084}$ | $0.491^{+0.043}_{-0.095}$ | $0.461^{+0.062}_{-0.116}$ |
| $\beta_\Lambda$ | $+0.057^{+0.096}_{-0.070}$ | $+0.089^{+0.104}_{-0.082}$ | $+0.039^{+0.110}_{-0.063}$ |
| $L\;[\mathrm{MeV}]$ | $53.8^{+9.2}_{-7.7}$ | $53.1^{+9.4}_{-7.6}$ | $54.0^{+7.9}_{-7.2}$ |
| $K_{\mathrm{sym}}\;[\mathrm{MeV}]$ | $-131^{+61}_{-55}$ | $-116^{+64}_{-56}$ | $-128^{+61}_{-55}$ |
| **$P_{\mathrm{SNM}}(2\,n_0)\;[\mathrm{MeV\,fm^{-3}}]$** | **$13.5^{+1.8}_{-1.6}$** | **$13.6^{+1.8}_{-1.6}$** | **$14.3^{+2.2}_{-1.9}$** |

#### 1. Multi-Species FOPI Flow Excitation Functions & Proton-Exclusion Invariance

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/aps_fig1_fopi_excitation.png" alt="FOPI directed and elliptic flow excitation functions from 0.4 to 1.5 A GeV">
</div>
<p class="eos-caption"><strong>Fig. 1.</strong> Excitation functions of (a) midrapidity directed-flow slope $dv_1/dy_0|_{y_0=0}$ ($p, d, A=3, {}^4\mathrm{He}$) and (b) midrapidity elliptic squeeze-out $\langle v_2 \rangle$ ($p, d, t$) across $0.4$–$1.5\;A\,\mathrm{GeV}$ FOPI $\mathrm{Au}+\mathrm{Au}$ collisions ($68\%$ credible bands + solid medians: Full fit; dashed: Clusters-only fit excluding free protons).</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/aps_fig2_fopi_v2_profiles.png" alt="Differential elliptic flow v2(ut0) across 0.4 to 1.5 A GeV">
</div>
<p class="eos-caption"><strong>Fig. 2.</strong> Differential elliptic squeeze-out $v_2(u_{t0})$ ($|y_0| < 0.4$) for protons, deuterons, and tritons across all six FOPI beam energies. Excluding free protons from the likelihood shifts $P_{\mathrm{SNM}}(2\,n_0)$ by less than $0.1\;\mathrm{MeV\,fm^{-3}}$ ($13.5 \to 13.6\;\mathrm{MeV\,fm^{-3}}$), confirming that energy-conserving signed Cooper–Frye particlization resolves proton–cluster flow tension without empirical coalescence parameters.</p>

#### 2. 8D Posterior Corner Plot, Suprasaturation EoS & Saturating Optical Potential

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/aps_fig3_8d_corner.png" alt="8D Bayesian posterior corner plot">
</div>
<p class="eos-caption"><strong>Fig. 3.</strong> Marginal 1D and joint 2D ($68\%$ and $95\%$) posterior distributions over $\boldsymbol{\theta}_{8\mathrm{D}} = (K_0, Q_0, m^*_0/m_N, \Lambda_0, \kappa_{\mathrm{md}}, \beta_\Lambda, L, K_{\mathrm{sym}})$ for the full multi-species fit (red) and clusters-only subset (navy dashed).</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/aps_fig4_eos_and_mdi.png" alt="Extracted SNM pressure, symmetry energy, optical potential, and effective mass">
</div>
<p class="eos-caption"><strong>Fig. 4.</strong> (a) Cold symmetric pressure $P_{\mathrm{SNM}}(n_B)$ vs. Danielewicz <em>et al.</em> (2002) and $\mathrm{N^3LO}\;\chi\mathrm{EFT}$; (b) symmetry energy $E_{\mathrm{sym}}(n_B)$ vs. $\chi\mathrm{EFT}$, IAS, and ASY-EOS; (c) single-particle optical potential $U(n_B, p)$ at $n_0$ and $2.5\,n_0$ vs. Hama Dirac phenomenology and linear GBD ($\kappa_{\mathrm{md}}=0$); (d) Fermi-surface Landau effective mass $m^*(n_B, p_F)/m_N$. FOPI flow excludes linear GBD scaling at $99.5\%$ probability ($\kappa_{\mathrm{md}} = 0.50^{+0.04}_{-0.08}$), stabilizing $m^*/m_N \approx 0.79$ across $1.5$–$3\,n_0$.</p>

#### 3. Speed of Sound ($c_s^2/c^2$), Neutron-Star $M$–$R$ Relation & High-Density Conformal Softening

Propagating the 8D heavy-ion posterior out of sample into charge-neutral $\beta$-equilibrated ($n, p, e, \mu$) matter matched thermodynamically to a Baym–Pethick–Sutherland (BPS) outer crust and Douchin–Haensel SLy4 inner crust yields $P_{\mathrm{PNM}}(2\,n_0) = 20.7^{+6.3}_{-5.9}\;\mathrm{MeV\,fm^{-3}}$ (LIGO/Virgo GW170817: $21.8^{+16.9}_{-10.6}\;\mathrm{MeV\,fm^{-3}}$), a conformal sound-speed crossing $c_s^2/c^2 = 1/3$ at $n_B \approx 2.54\,n_0$, canonical radius **$R_{1.4} = 12.11^{+0.46}_{-0.61}\;\mathrm{km}$**, quadrupole tidal deformability **$\Lambda_{1.4} = 355^{+92}_{-101}$**, and maximum mass **$M_{\mathrm{TOV}} = 2.30^{+0.13}_{-0.34}\,M_\odot$** ($84.0\%$ of pure heavy-ion draws satisfy $M_{\mathrm{TOV}} \ge 1.95\,M_\odot$ with zero astrophysical prior).

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/aps_fig5_speed_of_sound.png" alt="Adiabatic speed of sound squared and pressure in SNM and PNM">
</div>
<p class="eos-caption"><strong>Fig. 5.</strong> (a) Squared adiabatic speed of sound $c_s^2/c^2 = dP/d\varepsilon$ and (b) cold pressure $P(n_B)$ in symmetric nuclear matter ($\delta = 0$, solid red) and exact pure neutron matter ($\delta = 1$, dashed blue) up to $3\,n_0$, compared with $\mathrm{N^3LO}\;\chi\mathrm{EFT}$ and GW170817.</p>

<div class="eos-card eos-card-narrow">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/aps_fig6_neutron_star_mr.png" alt="Canonical Neutron-Star Mass-Radius Diagram">
</div>
<p class="eos-caption"><strong>Fig. 6.</strong> Out-of-sample neutron-star $M$–$R$ diagram predicted purely from FOPI $0.4$–$1.5\;A\,\mathrm{GeV}$ heavy-ion flow ($68\%$ and $95\%$ credible regions + posterior median EoS curve; dashed: clusters-only median EoS) vs. LIGO/Virgo GW170817 and NICER millisecond pulsars (PSR J0030+0451, J0437$-$4715, and J0740+6620).</p>

Finally, keeping the exact FOPI 8D $\beta$-equilibrated EoS up to the heavy-ion compression reach $n_B = 2.5\,n_0$ and enforcing an asymptotic high-density return to the perturbative-QCD conformal limit $c_s^2/c^2 \to 1/3$ above $2.5\,n_0$ tests the Bedaque–Steiner conformal sound-speed bound directly:

| High-Density Continuation ($n_B > 2.5\,n_0$) | Peak $c_{s,\max}^2 / c^2$ | $R_{1.4}\;[\mathrm{km}]$ | $\Lambda_{1.4}$ | $M_{\mathrm{TOV}}\;[M_\odot]$ | $P(M_{\mathrm{TOV}} \ge 2.01\,M_\odot)$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Stiff causal continuation** ($c_s^2 \le 1$) | $1.00$ | $12.16^{+0.42}_{-0.72}$ | $357^{+76}_{-119}$ | $2.27^{+0.15}_{-0.27}$ | $83.3\%$ |
| **$C^1$ peak $\to$ conformal** ($c_s^2 \to 1/3$) | $0.53$ (at $\sim 3.8\,n_0$) | $12.16^{+0.42}_{-0.72}$ | $355^{+76}_{-122}$ | $2.03^{+0.18}_{-0.31}$ (median EoS: $2.06$) | $54.0\%$ |
| **Direct conformal at $2.5\,n_0$** ($c_s^2 \to 1/3$) | $0.33$ | $12.11^{+0.43}_{-0.73}$ | $344^{+83}_{-131}$ | $1.82^{+0.10}_{-0.12}$ | $3.3\%$ |

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/aps_conformal_softening_cs2_and_mr.png" alt="High-density conformal softening above 2.5 n0 and resulting neutron-star M-R diagram">
</div>
<p class="eos-caption"><strong>Fig. 7.</strong> High-density conformal softening above $2.5\,n_0$: (a) $\beta$-equilibrium speed of sound $c_s^2/c^2$ and (b) resulting $M$–$R$ curves. Canonical $1.4\,M_\odot$ stars are invariant to $\Delta R_{1.4} \le 0.05\;\mathrm{km}$; immediate clamping to $c_s^2 \to 1/3$ at $2.5\,n_0$ caps $M_{\mathrm{TOV}}$ at $1.82\,M_\odot$ (ruled out by PSR J0740+6620), whereas a smooth crossover-like peak ($c_{s,\max}^2/c^2 \approx 0.53$ near $3.8\,n_0$ returning to $1/3$ by $6\,n_0$) yields $M_{\mathrm{TOV}} \approx 2.06\,M_\odot$ right on PSR J0740+6620.</p>

---

### Measured GPU vs. CPU Performance (`RTX 3060 12 GB` vs. `Ryzen 5 5600X`, Native `FP32`)

| Simulation Mode / Campaign | Workload | **1 CPU Core** | **All 6 Cores / 12 Threads** | **Single `RTX 3060` GPU** | **Measured Speed-Up (vs. 1 Core)** |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Pure QMD Kernel** | $5{,}000$ $\text{Au}+\text{Au}$ events @ $1.2\,A\;\text{GeV}$ | `~5.6 h` (`4.00 s/ev`) | `~45 min` | **`111.4 s` (`22.3 ms/ev`)** | **`~179×`** |
| **End-to-End QMD + 4D Cooper–Frye ($10\times$)** | $5{,}000$ events + $68^3$ $T_B^{\mu\nu}$ + Cornelius $A \le 6$ | `~8.0–13.3 h` | `~65–75 min` | **`2.0 min` (`121.6 s`)** | **`~238×–392×`** |
| **End-to-End QMD + 4D Cooper–Frye ($10\times$)** | $10{,}000$ events (`3.94M` wavepackets) | `~16.1–26.5 h` | `~2.2 h` | **`4.0 min` (`240.0 s`)** | **`~241×–398×`** |
| **Full FOPI Excitation Scan** | `10` energies × `5` EoS × `2` $b$ (`500,000` QMD events) | `~33 days` | `~4–4.5 days` | **`~2.5 hours`** | **`~315×`** |
| **Grid Vlasov–BUU + HCGF** | $N_{\text{test}} = 100{,}000$ (`39.4M` test baryons, $68^3$ Poisson) | `~52.3 h` (ensemble) | — | **`6.5 min` (`387.7 s`)** | **`~486×`** (`>1,000×` vs. $O(N^2)$) |

### Key Physics & GPU Architecture Highlights

- **Shared-Memory Batched QMD (`qmd_ensemble.cuh`)**: Assigns one heavy-ion collision event per CUDA thread block so all $O(A^2)$ two-body Skyrme, symmetry, saturating Lorentzian MDI, and Gaussian Coulomb forces, Maruyama Lorentz-contracted wavepackets ($\sigma_r = 0.85\;\mathrm{fm}$), Warp-0 Illinois canonical root-finding, and 6D Wigner-overlap Pauli blocking stay in fast on-chip SRAM.
- **Energy-Conserving 4D Cornelius Signed Cooper–Frye Particlizer (`cooper_frye_gpu.cuh`)**: Coarse-grains $T^{\mu\nu} = T_{\mathrm{kin}}^{\mu\nu} + T_{\mathrm{int}}^{\mu\nu}$ on a $100^3$ grid ($\Delta x = 0.50\;\mathrm{fm}$) via persistent 12-point 6D Wigner sampling, extracts exact 3+1D $n_{B,E} = 0.020\;\mathrm{fm^{-3}}$ hypersurface elements $d\Sigma_\mu$ (`Line -> Square -> Cube -> Hypercube`) with sub-percent energy conservation ($|\Delta E_{\mathrm{CF}}|/E_{\mathrm{surf}} < 0.05\%$ at $1.0$–$1.5\;A\,\mathrm{GeV}$), inverts the quantum Fermi/Bose $A \le 6$ cluster-gas EoS across 58 species, and applies volume-preserving ($\det\boldsymbol{\Lambda} = 1$) $3\times 3$ Pratt–Torrieri local momentum anisotropy.
- **FOPI $\text{Au}+\text{Au}$ Campaigns ($0.09$–$1.50\;A\,\text{GeV}$)**: Validated across both a 10-energy benchmark (`90–1500 A MeV`, comparing `SM-MD`, `HM-MD`, non-MD Skyrme, and `Cascade`) and a 28-point ($67{,}200$-event) 8D Bayesian calibration unifying heavy-ion collective flow ($v_1, v_2$) with $\chi\mathrm{EFT}$ and multi-messenger NICER / LIGO–Virgo neutron-star observations.
