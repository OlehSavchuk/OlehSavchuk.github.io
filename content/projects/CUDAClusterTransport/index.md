---
title: GPU Ensemble QMD & Cluster Transport
date: 2026-12-21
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

Propagating our latest self-consistent unweighted FOPI 8D + $\mathrm{N^3LO}\;\chi\mathrm{EFT}$ posterior out of sample into charge-neutral $\beta$-equilibrated ($n, p, e, \mu$) matter matched thermodynamically to a Baym–Pethick–Sutherland (BPS) outer crust and Douchin–Haensel SLy4 inner crust yields $P_{\mathrm{PNM}}(2\,n_0) = 20.7^{+10.2}_{-6.9}\;\mathrm{MeV\,fm^{-3}}$ (LIGO/Virgo GW170817: $21.8^{+16.9}_{-10.6}\;\mathrm{MeV\,fm^{-3}}$), canonical radius **$R_{1.4} = 11.94^{+0.66}_{-0.90}\;\mathrm{km}$**, quadrupole tidal deformability **$\Lambda_{1.4} = 307^{+162}_{-123}$**, and maximum mass **$M_{\mathrm{TOV}} = 2.16^{+0.13}_{-0.49}\,M_\odot$** ($68.0\%$ of pure heavy-ion + $\chi\mathrm{EFT}$ draws satisfy $M_{\mathrm{TOV}} \ge 2.01\,M_\odot$ with zero astrophysical prior).

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/aps_fig5_speed_of_sound.png" alt="Adiabatic speed of sound squared and pressure in SNM and PNM">
</div>
<p class="eos-caption"><strong>Fig. 5.</strong> (a) Squared adiabatic speed of sound $c_s^2/c^2 = dP/d\varepsilon$ and (b) cold pressure $P(n_B)$ in symmetric nuclear matter ($\delta = 0$, solid red) and exact pure neutron matter ($\delta = 1$, dashed blue) up to $3\,n_0$ from the FOPI 8D + $\mathrm{N^3LO}\;\chi\mathrm{EFT}$ posterior, compared with $\mathrm{N^3LO}\;\chi\mathrm{EFT}$ and GW170817.</p>

<div class="eos-card eos-card-narrow">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/aps_fig6_neutron_star_mr.png" alt="Canonical Neutron-Star Mass-Radius Diagram">
</div>
<p class="eos-caption"><strong>Fig. 6.</strong> Out-of-sample neutron-star $M$–$R$ diagram predicted from FOPI $0.4$–$1.5\;A\,\mathrm{GeV}$ heavy-ion flow + $\mathrm{N^3LO}\;\chi\mathrm{EFT}$ ($68\%$ and $95\%$ credible regions + Full posterior median EoS curve; dashed: Clusters-only + $\chi\mathrm{EFT}$ median EoS) vs. LIGO/Virgo GW170817 and NICER millisecond pulsars (PSR J0030+0451, J0437$-$4715, and J0740+6620).</p>

Finally, keeping the exact FOPI 8D + $\chi\mathrm{EFT}$ $\beta$-equilibrated EoS up to the heavy-ion compression reach $n_B = 2.5\,n_0$ and enforcing an asymptotic high-density return to the perturbative-QCD conformal limit $c_s^2/c^2 \to 1/3$ above $2.5\,n_0$ tests the Bedaque–Steiner conformal sound-speed bound directly:

| High-Density Continuation ($n_B > 2.5\,n_0$) | Peak $c_{s,\max}^2 / c^2$ | $R_{1.4}\;[\mathrm{km}]$ | $\Lambda_{1.4}$ | $M_{\mathrm{TOV}}\;[M_\odot]$ | $P(M_{\mathrm{TOV}} \ge 2.01\,M_\odot)$ |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Stiff causal continuation** ($c_s^2 \le 1$) | $1.00$ | $11.94^{+0.66}_{-0.90}$ | $307^{+162}_{-123}$ | $2.16^{+0.13}_{-0.49}$ | $68.0\%$ |
| **$C^1$ peak $\to$ conformal** ($c_s^2 \to 1/3$) | $0.53$ (at $\sim 3.8\,n_0$) | $11.93^{+0.66}_{-0.88}$ | $305^{+164}_{-128}$ | $1.92^{+0.18}_{-0.39}$ | $34.0\%$ |
| **Direct conformal at $2.5\,n_0$** ($c_s^2 \to 1/3$) | $0.33$ | $11.84^{+0.75}_{-0.86}$ | $292^{+175}_{-121}$ | $1.77^{+0.15}_{-0.13}$ | $0.0\%$ |

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/aps_conformal_softening_cs2_and_mr.png" alt="High-density conformal softening above 2.5 n0 and resulting neutron-star M-R diagram">
</div>
<p class="eos-caption"><strong>Fig. 7.</strong> High-density conformal softening above $2.5\,n_0$ for the FOPI 8D + $\mathrm{N^3LO}\;\chi\mathrm{EFT}$ posterior: (a) $\beta$-equilibrium speed of sound $c_s^2/c^2$ and (b) resulting $M$–$R$ curves. Canonical $1.4\,M_\odot$ stars are invariant to $\Delta R_{1.4} \le 0.10\;\mathrm{km}$; immediate clamping to $c_s^2 \to 1/3$ at $2.5\,n_0$ caps $M_{\mathrm{TOV}}$ at $1.77\,M_\odot$ ($0\%$ support for $M_{\mathrm{TOV}} \ge 2.01\,M_\odot$), whereas a stiff hadronic core or smooth non-monotonic crossover peak above $c_s^2/c^2 = 1/3$ is required to reach PSR J0740+6620.</p>

#### 4. Self-Consistent Freeze-Out Potential, Unweighted FOPI 8D & S$\pi$RIT $\mathrm{Sn}+\mathrm{Sn}$ ($270\;A\,\mathrm{MeV}$) Joint Inference

Removing the mean-field potential double-counting in the Cooper–Frye HRG inversion (`e_HRG = e_th - 0.5 * v_mf` in `cooper_frye_gpu.cuh`, keeping chemical $T_{\mathrm{hrg}}$ and kinetic exit $T_{\mathrm{eff}}$ self-consistent with standard vacuum cluster binding energies) resolves ${}^4\mathrm{He}$ over-absorption at low beam energies ($270$–$400\;A\,\mathrm{MeV}$) and eliminates the unphysical low-$u_{t0}$ ${}^4\mathrm{He}$ $v_2$ bump at $1.0\;A\,\mathrm{GeV}$. Re-running the full 28-point FOPI 8D campaign ($0.4$–$1.5\;A\,\mathrm{GeV}$, all 168 4D `.cfsf` hypersurfaces saved) with strictly unweighted ($\omega_j = 1$) likelihoods yields an interior high-density MDI saturation $\kappa_{\mathrm{md}} = 0.16 \pm 0.07$ and $\chi\mathrm{EFT}$-consistent saturation parameters:

| FOPI 8D Parameter (Post-Fix) | **Pure Unweighted ($\omega_j = 1$)** | Group-Unweighted | Unweighted Flat Prior |
| :--- | :---: | :---: | :---: |
| $K_0\;[\mathrm{MeV}]$ | **$215.4^{+12.0}_{-12.2}$** | $225.3^{+14.9}_{-15.1}$ | $202.6$ |
| $Q_0\;[\mathrm{MeV}]$ | **$-434^{+67}_{-54}$** | $-447^{+66}_{-49}$ | $-445$ |
| $m^*_0 / m_N$ | **$0.819^{+0.028}_{-0.022}$** | $0.809^{+0.027}_{-0.023}$ | $0.822$ |
| $\Lambda_0\;[\mathrm{GeV}]$ | **$0.566^{+0.078}_{-0.102}$** | $0.513^{+0.079}_{-0.068}$ | $0.571$ |
| $\kappa_{\mathrm{md}}$ | **$0.156^{+0.067}_{-0.071}$** | $0.194^{+0.107}_{-0.099}$ | $0.152$ |
| $\beta_\Lambda$ | **$+0.068^{+0.078}_{-0.074}$** | $+0.078^{+0.105}_{-0.086}$ | $+0.070$ |
| $L\;[\mathrm{MeV}]$ | **$57.9^{+6.5}_{-6.3}$** | $57.9^{+7.1}_{-6.9}$ | $54.2$ |
| $K_{\mathrm{sym}}\;[\mathrm{MeV}]$ | **$-116^{+76}_{-60}$** | $-108^{+56}_{-54}$ | $-115$ |
| **$P_{\mathrm{SNM}}(2\,n_0)\;[\mathrm{MeV\,fm^{-3}}]$** | **$12.44^{+1.13}_{-1.01}$** | **$12.72^{+1.17}_{-0.91}$** | — |

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_unweighted_8d_corner_potfix.png" alt="Updated unweighted 8D FOPI Bayesian corner plot after freeze-out potential fix">
</div>
<p class="eos-caption"><strong>Fig. 8.</strong> Updated unweighted ($\omega_j = 1$) 8D FOPI Bayesian corner plot after the self-consistent freeze-out potential fix, showing the interior $\kappa_{\mathrm{md}} = 0.16 \pm 0.07$ peak and tight constraints on $K_0, m^*_0/m_N$, and $L$.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_unweighted_eos_and_flow_potfix.png" alt="Updated unweighted FOPI 8D EoS, effective mass, symmetry energy, and excitation functions">
</div>
<p class="eos-caption"><strong>Fig. 9.</strong> Updated FOPI 8D extraction: (a) $P_{\mathrm{SNM}}(n_B)$ running through the center of the Danielewicz (2002) band, (b) smoothly monotonic $m^*(n_B, p_F)/m_N$ and $E_{\mathrm{sym}}(n_B)$, and (c–d) multi-species $dv_1/dy_0$ and $\langle v_2 \rangle$ excitation functions across $0.4$–$1.5\;A\,\mathrm{GeV}$.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_unweighted_v2_profiles_potfix.png" alt="Updated unweighted FOPI 8D differential v2(ut0) profiles across 0.4 to 1.5 A GeV">
</div>
<p class="eos-caption"><strong>Fig. 10.</strong> Updated differential elliptic flow $v_2(u_{t0})$ ($|y_0| < 0.4$) for $p, d, t$ across all six FOPI beam energies.</p>

We further extended the unweighted Bayesian analysis to **S$\pi$RIT ${}^{132}\mathrm{Sn}+{}^{124}\mathrm{Sn}$ and ${}^{108}\mathrm{Sn}+{}^{112}\mathrm{Sn}$ collisions at $270\;A\,\mathrm{MeV}$**, combining central ($b_0 < 0.15$) $\mathrm{d}N/\mathrm{d}y_0$ and cluster double ratios $\mathrm{DR}_{d/p}, \mathrm{DR}_{t/p}$ (Kaneko *et al.*, *PLB* 822, 136681 (2021)), mid-central ($0.15 \le b_0 \le 0.35$) collective flow $v_1(y_0), v_2(y_0), v_{11}, v_{20}$ for $p, d, t, {}^3\mathrm{He}, {}^4\mathrm{He}$ (Kurata-Nishimura *et al.*, *PLB* 871, 139970 (2025)), and high-$p_T$ charged-pion spectral ratios $\mathrm{SR}(\pi^-/\pi^+), \mathrm{DR}(\pi^-/\pi^+)$ (Estee *et al.*, *PRL* 126, 162701 (2021)):

| S$\pi$RIT 5D Parameter (Unweighted, Post-Fix) | Protons + Clusters | Flow-Only | **Joint (+ Charged Pions)** |
| :--- | :---: | :---: | :---: |
| $m^*_0 / m_N$ | $0.903^{+0.031}_{-0.033}$ | $0.947^{+0.009}_{-0.022}$ | **$0.909^{+0.031}_{-0.039}$** |
| $E_{\mathrm{sym},0}\;[\mathrm{MeV}]$ | $30.97^{+0.94}_{-0.81}$ | $31.48^{+1.28}_{-1.06}$ | **$30.74^{+0.58}_{-0.57}$** |
| $L\;[\mathrm{MeV}]$ | $35.2^{+5.0}_{-2.4}$ | $36.7^{+6.8}_{-3.6}$ | **$34.5^{+3.8}_{-1.9}$** |
| $K_{\mathrm{sym}}\;[\mathrm{MeV}]$ | $-78^{+70}_{-72}$ | $-64^{+85}_{-100}$ | **$-207^{+32}_{-26}$** |
| $\Delta m^*_{np}/\delta$ | $-0.044^{+0.124}_{-0.122}$ | $-0.101^{+0.142}_{-0.126}$ | **$+0.096^{+0.058}_{-0.058}$** |

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/spirit_5d_joint_unweighted_corner_potfix.png" alt="SπRIT 5D unweighted joint Bayesian corner plot">
</div>
<p class="eos-caption"><strong>Fig. 11.</strong> Unweighted 5D S$\pi$RIT Bayesian corner plot comparing Protons + Clusters (dashed green), Flow-Only (dotted orange), and the Joint fit including charged-pion spectral ratios (filled blue).</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/spirit_clusters_dndy_and_dr_potfix.png" alt="SπRIT central dN/dy0 spectra, normalized stopping, and cluster double ratios">
</div>
<p class="eos-caption"><strong>Fig. 12.</strong> Central ($b_0 < 0.15$) S$\pi$RIT $\mathrm{d}N/\mathrm{d}y_0$ spectra for $p, d, t$, normalized stopping profiles, and cluster double ratios $\mathrm{DR}_{d/p}(y_0)$ and $\mathrm{DR}_{t/p}(y_0)$ with standard vacuum binding energies vs. Kaneko <em>et al.</em> (2021).</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/spirit_protons_clusters_flow_y0_potfix.png" alt="SπRIT mid-central directed and elliptic flow for protons and light clusters">
</div>
<p class="eos-caption"><strong>Fig. 13.</strong> Mid-central ($0.15 \le b_0 \le 0.35$) S$\pi$RIT directed flow $v_1(y_0)$, elliptic flow $v_2(y_0)$, and mass-hierarchy slopes $v_{11}$ and $v_{20}$ across $p, d, t, {}^3\mathrm{He}, {}^4\mathrm{He}$ vs. Kurata-Nishimura <em>et al.</em> (2025).</p>

#### 5. Final Unweighted FOPI 8D Comparison: Protons + Clusters vs. Clusters-Only & Reduced $v_1$ Weight

Excluding free protons ($p$) and reducing the $v_1$ slope weight ($15\%$ systematic uncertainty) on the exact event-by-event $\langle v \rangle$ (`v_bar`) + self-consistent freeze-out 168-run FOPI dataset lowers the Birge calibration factor from $s^2 = 8.40 \to 5.27$ while preserving soft saturation stiffness ($K_0 = 216\;\mathrm{MeV}$) and stiffening the high-density suprasaturation EoS ($Q_0 = -314\;\mathrm{MeV}$, $P_{\mathrm{SNM}}(2\,n_0) = 14.2^{+1.4}_{-1.3}\;\mathrm{MeV\,fm^{-3}}$, $P_{\mathrm{SNM}}(3\,n_0) = 68.5^{+10.0}_{-11.2}\;\mathrm{MeV\,fm^{-3}}$):

| Parameter / Pressure | **Full ($p+$clust)** | **Full (red. $v_1$ 15%)** | **Clusters-Only** | **Clusters-Only (red. $v_1$ 15%)** | **Clusters $v_2$-Only** |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Birge $s^2$ | $8.40$ | $7.87$ | $6.02$ | **$5.27$** | $5.84$ |
| $K_0\;[\mathrm{MeV}]$ | $215.2^{+12.6}_{-12.6}$ | $214.0^{+12.7}_{-12.9}$ | $222.1^{+14.8}_{-15.2}$ | **$216.0^{+14.7}_{-14.4}$** | $216.4^{+14.0}_{-14.9}$ |
| $Q_0\;[\mathrm{MeV}]$ | $-435^{+71}_{-53}$ | $-418^{+79}_{-63}$ | $-349^{+71}_{-66}$ | **$-314^{+78}_{-73}$** | $-286^{+85}_{-81}$ |
| $m^*_0 / m_N$ | $0.820^{+0.027}_{-0.022}$ | $0.833^{+0.029}_{-0.027}$ | $0.804^{+0.022}_{-0.021}$ | **$0.808^{+0.022}_{-0.022}$** | $0.816^{+0.024}_{-0.024}$ |
| $\Lambda_0\;[\mathrm{GeV}]$ | $0.563^{+0.082}_{-0.097}$ | $0.608^{+0.069}_{-0.113}$ | $0.452^{+0.070}_{-0.037}$ | **$0.452^{+0.080}_{-0.038}$** | $0.481^{+0.103}_{-0.060}$ |
| $\kappa_{\mathrm{md}}$ | $0.154^{+0.067}_{-0.070}$ | $0.136^{+0.074}_{-0.070}$ | $0.110^{+0.068}_{-0.059}$ | **$0.107^{+0.062}_{-0.058}$** | $0.109^{+0.069}_{-0.061}$ |
| $\beta_\Lambda$ | $+0.068^{+0.078}_{-0.077}$ | $+0.054^{+0.081}_{-0.070}$ | $+0.052^{+0.088}_{-0.066}$ | **$+0.051^{+0.084}_{-0.068}$** | $+0.054^{+0.087}_{-0.069}$ |
| $L\;[\mathrm{MeV}]$ | $57.7^{+6.3}_{-6.1}$ | $57.3^{+6.6}_{-6.3}$ | $55.8^{+6.6}_{-6.1}$ | **$56.5^{+6.6}_{-6.5}$** | $57.4^{+6.8}_{-6.5}$ |
| $K_{\mathrm{sym}}\;[\mathrm{MeV}]$ | $-120^{+80}_{-58}$ | $-122^{+82}_{-58}$ | $-174^{+48}_{-32}$ | **$-182^{+41}_{-28}$** | $-179^{+44}_{-30}$ |
| **$P_{\mathrm{SNM}}(2\,n_0)\;[\mathrm{MeV\,fm^{-3}}]$** | $12.6 \pm 1.2$ | $12.5^{+1.6}_{-1.0}$ | $13.8^{+1.4}_{-1.1}$ | **$14.2^{+1.4}_{-1.3}$** | $14.7^{+1.7}_{-1.3}$ |
| **$P_{\mathrm{SNM}}(3\,n_0)\;[\mathrm{MeV\,fm^{-3}}]$** | $53.6^{+9.6}_{-7.5}$ | $53.6^{+11.3}_{-6.6}$ | $63.1^{+9.8}_{-8.7}$ | **$68.5^{+10.0}_{-11.2}$** | $71.5^{+13.5}_{-10.4}$ |

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_8d_clusters_only_potfix_corner.png" alt="Final unweighted 8D FOPI Clusters-Only vs Full Bayesian corner plot">
</div>
<p class="eos-caption"><strong>Fig. 14.</strong> Final unweighted 8D FOPI corner plot comparing Clusters-Only ($d, t, A=3, {}^4\mathrm{He}$, filled green), Full Protons + Clusters (dashed blue), and Clusters $v_2$-Only (dotted red).</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_8d_clusters_only_potfix_eos_and_v2.png" alt="Final Clusters-Only extracted SNM pressure, Landau effective mass, and 6-energy cluster v2 profiles">
</div>
<p class="eos-caption"><strong>Fig. 15.</strong> Final Clusters-Only extraction: (a) cold SNM pressure $P_{\mathrm{SNM}}(n_B)$ stiffening cleanly at $2$–$3\,n_0$ within Danielewicz (2002), (e) smoothly monotonic Landau effective mass $m^*(n_B, p_F)/m_N$, and (b–d, f–h) differential deuteron and triton $v_2(u_{t0})$ profiles across $0.4$–$1.5\;A\,\mathrm{GeV}$.</p>

#### 6. Low-Density $\mathrm{N^3LO}\;\chi\mathrm{EFT}$ Prior ($n_B \le 1.5\,n_0$) + FOPI 8D Joint Posterior

Imposing an explicit $\mathrm{N^3LO}\;\chi\mathrm{EFT}$ ($n_B \le 1.5\,n_0$ PNM + SNM) low-density prior on top of the unweighted FOPI 8D likelihood confirms zero tension between heavy-ion flow and chiral effective field theory: the flat-prior FOPI Clusters-Only posterior ($L = 53.6^{+11.0}_{-9.4}\;\mathrm{MeV}$, $Q_0 = -274\;\mathrm{MeV}$, $m^*_0/m_N = 0.813$) already sits inside the $\chi\mathrm{EFT}$ band, and adding $\chi\mathrm{EFT}$ tightens $L$ by $3.5\times$ while preserving the suprasaturation pressure extracted from FOPI flow:

| Parameter / Derived Quantity | **Clusters-Only (Flat Prior)** | **Clusters-Only + $\mathrm{N^3LO}\;\chi\mathrm{EFT}$** | **Full ($p+$Clusters) + $\mathrm{N^3LO}\;\chi\mathrm{EFT}$** |
| :--- | :---: | :---: | :---: |
| $K_0\;[\mathrm{MeV}]$ | $214.0^{+15.3}_{-14.5}$ | **$212.7^{+14.3}_{-13.6}$** | $208.9^{+12.5}_{-12.0}$ |
| $Q_0\;[\mathrm{MeV}]$ | $-274^{+97}_{-91}$ | **$-269^{+91}_{-88}$** | $-427^{+87}_{-62}$ |
| $m^*_0 / m_N$ | $0.813^{+0.024}_{-0.023}$ | **$0.815 \pm 0.022$** | $0.831^{+0.030}_{-0.027}$ |
| $\Lambda_0\;[\mathrm{GeV}]$ | $0.449^{+0.081}_{-0.036}$ | **$0.445^{+0.077}_{-0.033}$** | $0.588^{+0.073}_{-0.106}$ |
| $\kappa_{\mathrm{md}}$ | $0.111^{+0.068}_{-0.061}$ | **$0.109^{+0.069}_{-0.058}$** | $0.146^{+0.073}_{-0.072}$ |
| $\beta_\Lambda$ | $+0.055^{+0.085}_{-0.067}$ | **$+0.053^{+0.084}_{-0.067}$** | $+0.059^{+0.082}_{-0.071}$ |
| $L\;[\mathrm{MeV}]$ | $53.6^{+11.0}_{-9.4}$ | **$52.8^{+3.1}_{-2.8}$** | $51.2^{+3.3}_{-3.1}$ |
| $K_{\mathrm{sym}}\;[\mathrm{MeV}]$ | $-183^{+44}_{-27}$ | **$-187^{+38}_{-24}$** | $-106^{+99}_{-71}$ |
| **$P_{\mathrm{SNM}}(2\,n_0)\;[\mathrm{MeV\,fm^{-3}}]$** | $14.9^{+1.9}_{-1.4}$ | **$14.9^{+1.8}_{-1.3}$** | $12.4^{+1.7}_{-1.3}$ |
| **$P_{\mathrm{SNM}}(3\,n_0)\;[\mathrm{MeV\,fm^{-3}}]$** | $74.3^{+14.4}_{-12.5}$ | **$74.0^{+13.4}_{-11.5}$** | $52.5^{+11.1}_{-6.4}$ |
| **$P_{\mathrm{PNM}}(2\,n_0)\;[\mathrm{MeV\,fm^{-3}}]$** | $15.6^{+4.3}_{-3.6}$ | **$15.2^{+4.0}_{-3.3}$** | $20.7^{+10.2}_{-6.9}$ |

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_8d_chieft_prior_corner.png" alt="8D FOPI Bayesian corner plot with explicit N3LO chiEFT low-density prior">
</div>
<p class="eos-caption"><strong>Fig. 16.</strong> 8D FOPI (reduced $v_1$ $15\%$ sys.) posterior comparing Flat-prior Clusters-Only (dashed gray), Clusters-Only + $\mathrm{N^3LO}\;\chi\mathrm{EFT}$ (filled green), and Full Protons + Clusters + $\mathrm{N^3LO}\;\chi\mathrm{EFT}$ (navy). Adding $\chi\mathrm{EFT}$ tightens $L$ from $\pm 10\;\mathrm{MeV}$ to $\pm 3\;\mathrm{MeV}$ with zero shift in the posterior peak.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_8d_chieft_prior_eos.png" alt="SNM pressure, PNM pressure, symmetry energy, and Landau effective mass with N3LO chiEFT prior">
</div>
<p class="eos-caption"><strong>Fig. 17.</strong> Extracted (a) cold SNM pressure $P_{\mathrm{SNM}}(n_B)$, (b) pure neutron matter pressure $P_{\mathrm{PNM}}(n_B)$ vs. $\chi\mathrm{EFT}$ and GW170817, (c) symmetry energy $E_{\mathrm{sym}}(n_B)$, and (d) Landau effective mass $m^*(n_B, p_F)/m_N$ under the $\mathrm{N^3LO}\;\chi\mathrm{EFT}$ + FOPI 8D joint inference.</p>

---

### Unified Best Extracted Model: Soft → Peak → Conformal ($c_s^2 = 1/3$) EoS + 4D MDI + Density/Momentum In-Medium Cross Sections

Combining our three dedicated FOPI Bayesian extractions into a single strictly causal transport model ($\max c_s^2 = 0.905 < 1$, dropping continuously to the conformal $c_s^2 = 1/3$ plateau above $u_c = 3.01\,n_0$):

| Sector | Extracted Parameters | Key Physics Finding |
| :--- | :--- | :--- |
| **Mean Field (6D MAP EoS)** | $K_0 = 225.0\;\mathrm{MeV}$, $Q_0 = -415.1\;\mathrm{MeV}$, $A_{\mathrm{step}} = 12.0\;\mathrm{MeV}$, $u_t = 2.74$, $w_t = 0.106$, $u_c = 3.01$ | Soft up to $2\,n_0$ ($P = 13.3\;\mathrm{MeV\,fm^{-3}}$), sharp $c_s^2$ peak above $2.5\,n_0$ ($P(A_{\mathrm{step}}>5\;\mathrm{MeV}) = 87\%$), conformal $1/3$ above $3\,n_0$ |
| **Momentum Dependence (4D MDI)** | $m^*_0/m_N = 0.794$, $\Lambda_0 = 0.650\;\mathrm{GeV}/c$, $\kappa_{\mathrm{md}} = 0.558$, $\beta_\Lambda = -0.121$ | Consistent with Hama nucleon–nucleus optical potential ($0.05$–$1.0\;\mathrm{GeV}$) |
| **In-Medium Cross Sections (4D XS)** | $\nu_{\mathrm{lo}} = 2.15 \to \nu_{\mathrm{hi}} = 3.08$, $p_{0,\nu} = 0.74\;\mathrm{GeV}/c$, $p_{0,\mathrm{G}} = 0.65\;\mathrm{GeV}/c$ | Strong Brueckner $G$-matrix low-$p_{\mathrm{cm}}$ suppression ($96\text{–}99\%$ prob.) recovering smoothly toward vacuum above $p_{\mathrm{cm}} \sim 0.8\;\mathrm{GeV}/c$ |

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_6d_cs2peak_nu140_v2heavy_eos_and_flow.png" alt="6D Soft-to-Peak-to-Conformal EoS and FOPI flow bands">
</div>
<p class="eos-caption"><strong>Fig. 18.</strong> 6D Soft → Peak → Conformal ($c_s^2 = 1/3$) Bayesian posterior ($v_2$-weighted, $\nu_{\mathrm{xs}} = 1.40$): (a) $P_{\mathrm{SNM}}(n_B)$ vs. Danielewicz (2002), (b) $c_s^2/c^2(n_B)$, (c) $dv_1/dy_0$, and (d–f) $v_2(u_{t0})$ at $0.4, 1.0, 1.5\;A\;\mathrm{GeV}$.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_4d_xs_v2y0_med_ratio_and_flow.png" alt="4D density and momentum dependent in-medium cross-section extraction">
</div>
<p class="eos-caption"><strong>Fig. 19.</strong> 4D Bayesian extraction of the in-medium cross-section ratio $\sigma_{\mathrm{med}}/\sigma_{\mathrm{vac}}(n_B, p_{\mathrm{cm}})$ from 169 FOPI observables ($v_2(u_{t0}) + v_2(y_0) + v_1$): (a) density dependence, (b) momentum dependence at $1\,n_0$ and $2\,n_0$, and (c–f) simultaneous flow description.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_qmd_yields_by_energy.png" alt="10-energy FOPI central yields for the unified best model">
</div>
<p class="eos-caption"><strong>Fig. 20.</strong> Full 10-energy FOPI central ($b_0 < 0.15$) hadron and light-cluster multiplicities ($90$–$1500\;A\;\mathrm{MeV}$) for the Unified Best Extracted Model.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_qmd_v1_vs_y0_by_energy.png" alt="10-energy FOPI directed flow v1(y0) for the unified best model">
</div>
<p class="eos-caption"><strong>Fig. 21.</strong> Full 10-energy FOPI semi-central ($0.25 < b_0 < 0.45$) directed flow $v_1(y_0)$ for $p, d, A=3, ^4\mathrm{He}$.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_qmd_v2_vs_ut0_by_energy.png" alt="10-energy FOPI elliptic flow v2(ut0) for the unified best model">
</div>
<p class="eos-caption"><strong>Fig. 22.</strong> Full 10-energy FOPI mid-rapidity ($|y_0| < 0.4$) elliptic flow $v_2(u_{t0})$ for $p, d, t, ^4\mathrm{He}$.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_qmd_v2_vs_y0_by_energy.png" alt="10-energy FOPI elliptic flow v2(y0) vs FOPI Fig. 23 data">
</div>
<p class="eos-caption"><strong>Fig. 23.</strong> Full 10-energy FOPI rapidity-dependent elliptic flow $v_2(y_0)$ ($u_{t0} > 0.4$ for $E_{\mathrm{lab}} \ge 400\;A\;\mathrm{MeV}$) compared directly against FOPI (Nucl. Phys. A 876, Fig. 23) data for $p, d, ^4\mathrm{He}$.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_cs2peak_unified_cs2_and_mr.png" alt="Neutron-star M-R diagram for Soft-to-Peak-to-Conformal EoS and Unified Best Model">
</div>
<p class="eos-caption"><strong>Fig. 24.</strong> $\beta$-equilibrated speed of sound $c_s^2/c^2(n_B)$ and neutron-star $M$–$R$ diagram for the 6D Soft → Peak → Conformal ($c_s^2 = 1/3$ at $u_c \approx 3\,n_0$) posteriors and the Unified Best Model ($R_{1.4} = 11.50\;\mathrm{km}$, $\Lambda_{1.4} = 259$, $M_{\mathrm{TOV}} = 1.86\,M_\odot$ under a hard $3\,n_0$ cutoff).</p>

---

### Low-Energy FOPI ($90$–$400\;A\;\mathrm{MeV}$) & S$\pi$RIT $\mathrm{Sn}+\mathrm{Sn}$ ($270\;A\;\mathrm{MeV}$) Benchmark

A dedicated 5D Bayesian fit on low-energy FOPI (`90`, `150`, `250`, `400 A MeV`) yields a softer low-density EoS ($K_0 = 167^{+17}_{-16}\;\mathrm{MeV}$), weaker MDI repulsion ($m^*_0/m_N = 0.880^{+0.013}_{-0.015}$, $\Lambda_0 = 0.505\;\mathrm{GeV}/c$), and stronger low-$p_{\mathrm{cm}}$ in-medium cross-section suppression ($\nu_{\mathrm{xs}} = 0.785$, $p_{0,\mathrm{G}} = 0.637\;\mathrm{GeV}/c$), which directly improves the out-of-sample **S$\pi$RIT $^{132}\mathrm{Sn}+{}^{124}\mathrm{Sn}$ & $^{108}\mathrm{Sn}+{}^{112}\mathrm{Sn}$ ($270\;A\;\mathrm{MeV}$)** multi-species flow ($v_1, v_2$) while simultaneously reproducing central $dN/dy_0$ and cluster double ratios $\mathrm{DR}_{d/p}, \mathrm{DR}_{t/p}$:

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_lowE_5d_flow_and_physics.png" alt="Dedicated 90-400 A MeV 5D FOPI Bayesian fit and comparison to high-energy parameters">
</div>
<p class="eos-caption"><strong>Fig. 25.</strong> Dedicated low-energy ($90$–$400\;A\;\mathrm{MeV}$) 5D Bayesian fit: (a) $dv_1/dy_0$, (b) extracted $\sigma_{\mathrm{med}}/\sigma_{\mathrm{vac}}(n_B)$, (c–d) comparison with high-energy ($0.4$–$1.5\;A\;\mathrm{GeV}$) parameters, and (e–h) $v_2(u_{t0})$ across $90$–$400\;A\;\mathrm{MeV}$.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/spirit_unified_vs_lowE_flow.png" alt="SπRIT Sn+Sn 270 A MeV directed and elliptic flow vs Unified and Low-E Best models">
</div>
<p class="eos-caption"><strong>Fig. 26.</strong> Out-of-sample S$\pi$RIT $^{132}\mathrm{Sn}+{}^{124}\mathrm{Sn}$ (left) and $^{108}\mathrm{Sn}+{}^{112}\mathrm{Sn}$ (right) mid-central ($0.15 \le b_0 \le 0.35$) directed flow $v_1(y_0)$ and elliptic flow $v_2(y_0)$ for $p, d, t, ^3\mathrm{He}, ^4\mathrm{He}$ vs. Kurata-Nishimura et al. (PLB 871, 2025), comparing the Unified Best (solid) and Low-$E$ Best (dashed) models.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/spirit_unified_vs_lowE_yields_and_dr.png" alt="SπRIT Sn+Sn 270 A MeV central dN/dy0 and cluster double ratios DR_{d/p}, DR_{t/p}">
</div>
<p class="eos-caption"><strong>Fig. 27.</strong> Central ($b_0 < 0.15$) S$\pi$RIT $^{132}\mathrm{Sn}+{}^{124}\mathrm{Sn}$ and $^{108}\mathrm{Sn}+{}^{112}\mathrm{Sn}$ proton, deuteron, and triton rapidity distributions $dN/dy_0$ and cluster double ratios $\mathrm{DR}_{d/p}(y_0), \mathrm{DR}_{t/p}(y_0)$ vs. Kaneko et al. (PLB 822, 2021).</p>

---

### 11D Master Joint Bayesian Extraction (Peak EoS + 4D MDI + In-Medium XS, 480 GPU Runs)

A full **11D joint Bayesian inference** (`120` causal maximin LHS points × `4` FOPI energies `0.4, 0.6, 1.0, 1.5 A GeV` = **480 GPU runs**, **228 FOPI observables**: $v_2(u_{t0}) + \text{Fig. 23 } v_2(y_0) + dv_1/dy_0$) varying the 5D Peak EoS, 4D saturating Lorentzian MDI, and 2D in-medium cross-section screening simultaneously — with a smooth supraconformal peak in $c_s^2(n_B)$ relaxing back to the conformal limit $c_s^2 \to 1/3$ at super-large density ($n_B \sim 6\text{–}7\,n_0$):

| Parameter / Observable | Clusters-Only (`228` obs) | Full $p+$Clusters (`228` obs) | Constraint / Reference |
| :--- | :---: | :---: | :---: |
| $K_0\;[\mathrm{MeV}]$ | **$214.7^{+9.6}_{-10.2}$** | **$215.7^{+9.6}_{-9.8}$** | GMR / $\chi\mathrm{EFT}$ |
| $Q_0\;[\mathrm{MeV}]$ | **$-359^{+59}_{-69}$** | **$-373^{+43}_{-41}$** | — |
| $A_{\mathrm{step}}\;[\mathrm{MeV}]$ ($P>5\;\mathrm{MeV}$) | **$13.6^{+9.0}_{-6.4}$** (**92.8%**) | **$18.7^{+5.1}_{-6.0}$** (**99.6%**) | Supraconformal $c_s^2$ peak |
| $u_t = n_t/n_0$, $w_t$ | **$2.48^{+0.11}_{-0.16}$**, **$0.190^{+0.022}_{-0.030}$** | **$2.51^{+0.09}_{-0.11}$**, **$0.173 \pm 0.023$** | Stiffening onset |
| $m^*_0/m_N$, $\Lambda_0\;[\mathrm{GeV}/c]$ | **$0.855^{+0.012}_{-0.014}$**, **$0.667 \pm 0.066$** | **$0.848 \pm 0.012$**, **$0.646 \pm 0.054$** | Hama optical potential |
| $\kappa_{\mathrm{md}}$, $\beta_\Lambda$ | **$0.28 \pm 0.13$**, **$+0.06^{+0.09}_{-0.10}$** | **$0.26^{+0.12}_{-0.10}$**, **$+0.01 \pm 0.08$** | MDI density saturation |
| $\nu_{\mathrm{lo}}$, $p_{0,\mathrm{G}}\;[\mathrm{GeV}/c]$ | **$1.56^{+0.25}_{-0.22}$**, **$0.651 \pm 0.087$** | **$1.44^{+0.23}_{-0.18}$**, **$0.675^{+0.073}_{-0.062}$** | Brueckner $G$-matrix XS |
| $P_{\mathrm{SNM}}(2.0, 3.0\,n_0)\;[\mathrm{MeV\,fm^{-3}}]$ | **$13.7^{+0.9}_{-0.8}$**, **$107.3^{+7.9}_{-7.4}$** | **$13.7$, $110.5$** | Danielewicz (2002) |
| $P_{\beta\text{-eq}}(2.0, 3.0, 5.0\,n_0)\;[\mathrm{MeV\,fm^{-3}}]$ | **$11.4^{+0.9}_{-0.7}$**, **$72.1^{+7.7}_{-8.8}$**, **$368^{+49}_{-69}$** | **$11.4$, $73.0$, $352$** | $\chi\mathrm{EFT}$ + GW170817 |
| $M_{\mathrm{TOV}}\;[M_\odot]$ ($P\ge 2.01\,M_\odot$) | **$2.21^{+0.10}_{-0.13}$** (**93.3%**) | **$2.18 \pm 0.11$** (**93.3%**) | PSR J0740 ($2.08 \pm 0.07$) |
| $R_{1.4}$, $R_{2.0}\;[\mathrm{km}]$, $\Lambda_{1.4}$ | **$11.52^{+0.11}_{-0.15}$**, **$11.47^{+0.14}_{-0.27}$**, **$258^{+10}_{-30}$** | **$11.53 \pm 0.11$**, **$11.45^{+0.18}_{-0.21}$**, **$260^{+21}_{-16}$** | J0437 + J0030 + GW170817 |

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_11d_master_corner.png" alt="11D Master FOPI Bayesian corner plot">
</div>
<p class="eos-caption"><strong>Fig. 28.</strong> Full 11D Master Bayesian corner plot (120 causal design points, 480 GPU jobs, 228 FOPI observables across $0.4, 0.6, 1.0, 1.5\;A\;\mathrm{GeV}$): Clusters-Only (filled green) and Full $p+$Clusters (dashed navy) converge cleanly on unimodal posteriors across all 11 parameters.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_11d_master_eos_mdi_xs_mr.png" alt="11D Master SNM pressure, beta-eq speed of sound peak, in-medium cross section, and neutron-star M-R diagram">
</div>
<p class="eos-caption"><strong>Fig. 29.</strong> 11D Master extraction: (a) cold SNM pressure $P_{\mathrm{SNM}}(n_B)$ vs. Danielewicz (2002), (b) $\beta$-equilibrated $c_s^2/c^2(n_B)$ peaking at $\approx 0.68\text{–}0.73$ near $3.8\,n_0$ before returning to $c_s^2 \to 1/3$ at $6\text{–}7\,n_0$, (c) in-medium cross-section ratio $\sigma_{\mathrm{med}}/\sigma_{\mathrm{vac}}(p_{\mathrm{cm}})$, and (d) neutron-star $M$–$R$ diagram clearing GW170817, PSR J0437, PSR J0030, and PSR J0740 ($M_{\mathrm{TOV}} = 2.21^{+0.10}_{-0.13}\,M_\odot$).</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_11d_master_pressure_snm_vs_beta.png" alt="Comparison of pressure P(n_B) in symmetric nuclear matter vs beta-equilibrated neutron-star matter">
</div>
<p class="eos-caption"><strong>Fig. 30.</strong> Direct comparison of cold pressure $P(n_B)$ in symmetric nuclear matter ($P_{\mathrm{SNM}}$, green) vs. $\beta$-equilibrated neutron-star matter ($P_{\beta\text{-eq}}$, crimson): (a) linear scale up to $3\,n_0$ vs. Danielewicz (2002) and $\mathrm{N^3LO}\;\chi\mathrm{EFT}$, showing the crossing near $1.9\,n_0$ driven by $L = 52.8\;\mathrm{MeV}$ and $K_{\mathrm{sym}} = -187\;\mathrm{MeV}$; (b) log scale up to $6\,n_0$ vs. GW170817 (90% CI).</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_11d_master_v1_4energies.png" alt="11D Master directed flow slope and 4-energy v1(y0) profiles vs FOPI">
</div>
<p class="eos-caption"><strong>Fig. 31.</strong> 11D Master posterior directed flow: (a) $dv_1/dy_0|_{y_0=0}$ excitation function and (b–e) full $v_1(y_0)$ rapidity profiles across $0.4, 0.6, 1.0, 1.5\;A\;\mathrm{GeV}$ for $p, d, A=3, ^4\mathrm{He}$ vs. FOPI.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_11d_master_v2_ut0_4energies.png" alt="11D Master 4-energy v2(ut0) vs FOPI">
</div>
<p class="eos-caption"><strong>Fig. 32.</strong> 11D Master posterior mid-rapidity elliptic flow $v_2(u_{t0})$ ($|y_0|<0.4$) across $0.4, 0.6, 1.0, 1.5\;A\;\mathrm{GeV}$ for $p, d, t$ vs. FOPI.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_11d_master_v2_y0_4energies.png" alt="11D Master 4-energy v2(y0) vs FOPI Fig. 23">
</div>
<p class="eos-caption"><strong>Fig. 33.</strong> 11D Master posterior rapidity-dependent elliptic flow $v_2(y_0)$ ($u_{t0} > 0.4$) across $0.4, 0.6, 1.0, 1.5\;A\;\mathrm{GeV}$ for $p, d, ^4\mathrm{He}$ vs. FOPI (Nucl. Phys. A 876, Fig. 23).</p>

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
