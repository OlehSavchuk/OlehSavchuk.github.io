---
title: Light-Cluster Transport & Bayesian Nuclear EoS
type: page
robots: noindex, nofollow
sitemap:
  disable: true
---

*Unlisted working summary of our latest **11D Master Joint Bayesian Extraction** across FOPI $\mathrm{Au}+\mathrm{Au}$ ($0.4$–$1.5\;A\;\mathrm{GeV}$) collective flow and multi-messenger neutron-star observations.*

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
  .eos-caption {
    font-size: 0.90rem;
    opacity: 0.86;
    margin: 6px auto 24px auto;
    line-height: 1.5;
  }
</style>

### 11D Master Joint Bayesian Extraction (`0.4`–`1.5 A GeV`, 480 GPU Runs)

Full **11D joint Bayesian inference** (`120` causal maximin LHS design points × `4` FOPI beam energies `0.4, 0.6, 1.0, 1.5 A GeV` = **480 GPU runs**, **228 FOPI observables**: $v_2(u_{t0}) + \text{Fig. 23 } v_2(y_0) + dv_1/dy_0$) varying the 5D Peak EoS, 4D saturating Lorentzian momentum-dependent interaction (MDI), and 2D in-medium cross-section screening simultaneously — with a smooth supraconformal peak in $c_s^2(n_B)$ relaxing back to the conformal limit $c_s^2 \to 1/3$ at super-large density ($n_B \sim 6\text{–}7\,n_0$):

| Parameter / Observable | Clusters-Only (`228` obs) | Full $p+$Clusters (`228` obs) | Constraint / Reference |
| :--- | :---: | :---: | :--- |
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
<p class="eos-caption"><strong>Fig. 1.</strong> Full 11D Master Bayesian corner plot (120 causal design points, 480 GPU jobs, 228 FOPI observables across $0.4, 0.6, 1.0, 1.5\;A\;\mathrm{GeV}$): Clusters-Only (filled green) and Full $p+$Clusters (dashed navy).</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_11d_master_eos_mdi_xs_mr.png" alt="11D Master SNM pressure, beta-eq speed of sound peak, in-medium cross section, and neutron-star M-R diagram">
</div>
<p class="eos-caption"><strong>Fig. 2.</strong> 11D Master extraction: (a) cold SNM pressure $P_{\mathrm{SNM}}(n_B)$ vs. Danielewicz (2002), (b) $\beta$-equilibrated $c_s^2/c^2(n_B)$ peaking at $\approx 0.68\text{–}0.73$ near $3.8\,n_0$ before returning to $c_s^2 \to 1/3$ at $6\text{–}7\,n_0$, (c) in-medium cross-section ratio $\sigma_{\mathrm{med}}/\sigma_{\mathrm{vac}}(p_{\mathrm{cm}})$, and (d) neutron-star $M$–$R$ diagram clearing GW170817, PSR J0437, PSR J0030, and PSR J0740 ($M_{\mathrm{TOV}} = 2.21^{+0.10}_{-0.13}\,M_\odot$).</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_11d_master_pressure_snm_vs_beta.png" alt="Comparison of pressure P(n_B) in symmetric nuclear matter vs beta-equilibrated neutron-star matter">
</div>
<p class="eos-caption"><strong>Fig. 3.</strong> Direct comparison of cold pressure $P(n_B)$ in symmetric nuclear matter ($P_{\mathrm{SNM}}$, green) vs. $\beta$-equilibrated neutron-star matter ($P_{\beta\text{-eq}}$, crimson): (a) linear scale up to $3\,n_0$ vs. Danielewicz (2002) and $\mathrm{N^3LO}\;\chi\mathrm{EFT}$; (b) log scale up to $6\,n_0$ vs. GW170817 (90% CI).</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_11d_master_mdi_and_xs.png" alt="11D Master optical potential U_opt(p), Landau effective mass m*(n_B), and in-medium cross sections">
</div>
<p class="eos-caption"><strong>Fig. 4.</strong> Extracted momentum dependence and in-medium cross sections from the 11D Master posterior: (a) single-particle optical potential $U_{\mathrm{opt}}(n_B, p)$ at $1.0\,n_0$ and $2.5\,n_0$ vs. Hama et al. (1990), (b) Landau effective mass $m^*(n_B, p_F)/m_N$, and (c) density- and momentum-dependent cross-section ratio $\sigma_{\mathrm{med}}/\sigma_{\mathrm{vac}}(n_B)$ at $0.4, 1.0, 1.5\;A\;\mathrm{GeV}$.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_11d_master_v1_4energies.png" alt="11D Master directed flow slope and 4-energy v1(y0) profiles vs FOPI">
</div>
<p class="eos-caption"><strong>Fig. 5.</strong> 11D Master posterior directed flow: (a) $dv_1/dy_0|_{y_0=0}$ excitation function and (b–e) full $v_1(y_0)$ rapidity profiles across $0.4, 0.6, 1.0, 1.5\;A\;\mathrm{GeV}$ for $p, d, A=3, ^4\mathrm{He}$ vs. FOPI.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_11d_master_v2_ut0_4energies.png" alt="11D Master 4-energy v2(ut0) vs FOPI">
</div>
<p class="eos-caption"><strong>Fig. 6.</strong> 11D Master posterior mid-rapidity elliptic flow $v_2(u_{t0})$ ($|y_0|<0.4$) across $0.4, 0.6, 1.0, 1.5\;A\;\mathrm{GeV}$ for $p, d, t$ vs. FOPI.</p>

<div class="eos-card">
  <img loading="lazy" src="/uploads/cuda-cluster-transport/fopi_11d_master_v2_y0_4energies.png" alt="11D Master 4-energy v2(y0) vs FOPI Fig. 23">
</div>
<p class="eos-caption"><strong>Fig. 7.</strong> 11D Master posterior rapidity-dependent elliptic flow $v_2(y_0)$ ($u_{t0} > 0.4$) across $0.4, 0.6, 1.0, 1.5\;A\;\mathrm{GeV}$ for $p, d, ^4\mathrm{He}$ vs. FOPI (Nucl. Phys. A 876, Fig. 23).</p>
