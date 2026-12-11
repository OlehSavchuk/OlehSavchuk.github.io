---
title: Resume & Curriculum Vitae
type: page
---

<style>
  .cv-actions { display: flex; flex-wrap: wrap; gap: 0.75rem; margin: 0 0 1.5rem 0; }
  .cv-btn { display: inline-block; padding: .55rem 1.1rem; border-radius: 8px; background: #0ea5e9; color: #fff !important; text-decoration: none; font-weight: 600; }
  .cv-btn:hover { background: #0284c7; }
  .cv-btn-secondary { background: #334155; }
  .cv-btn-secondary:hover { background: #1e293b; }
  @media print { .cv-actions { display: none; } }
</style>

<div class="cv-actions">
<a class="cv-btn" href="/uploads/Oleh_Savchuk_Resume.pdf" download>Download 1-Page Quant / ML Resume (PDF)</a>
<a class="cv-btn cv-btn-secondary" href="/uploads/Oleh_Savchuk_CV.pdf" download>Download Full Academic CV (PDF)</a>
</div>

**Oleh Savchuk, PhD** · savchukolegv@gmail.com · [olehsavchuk.github.io](https://olehsavchuk.github.io) · [LinkedIn](https://www.linkedin.com/in/oleh-savchuk-5640291b9/) · [GitHub](https://github.com/OlehSavchuk)

## Selected Quantitative, ML & GPU Systems

- **[RG-FFTFlow](https://github.com/OlehSavchuk/rg-fftflow)** (`PyTorch`, Quant Finance) — Exact isometric `RealFFT` normalizing flows ($\log|\det J| \equiv 0$) with Wilsonian IR–UV scale separation and Student-$t_\nu$ bases (`#1` Peak Volatility CRPS `0.286`, `0.94%` ECE), coupled with Ledoit–Wolf shrinkage & PC1 crash contagion across a 10-asset perpetual-futures universe (`+1.32` OOS Sharpe, `-8.51%` MaxDD vs. `-73.94%` Buy & Hold; `+127.97%` full-cycle net return, `4.44%` CPCV PBO).
- **[spectralhydro](https://github.com/OlehSavchuk/spectralhydro)** (`JAX`, `cuFFT`, Autodiff) — 3+1D pseudo-spectral linearized Israel–Stewart hydrodynamics & discrete adjoints (`5.4 s` on one RTX 3060 — `~780×` faster than 3D FEM, `~1.6×10⁴×` faster than FD4, `~8.9×10⁵×` faster than Langevin MC; `2.23×10⁻¹⁵` stochastic conservation).
- **[cuda-cluster-transport](https://github.com/OlehSavchuk/cuda-cluster-transport)** (`CUDA C++17`) — Batched shared-memory GPU QMD & Boltzmann transport achieving `179×–486×` speedups over single-core CPU.
- **[FFTFlow](https://github.com/OlehSavchuk/FFTFlow)** & **[ML-for-Femtoscopy](https://github.com/OlehSavchuk/ML-for-Femtoscopy)** (`PyTorch`, `TensorFlow Probability`) — Spectral normalizing flows (*Phys. Rev. D* **107**, 056001) and differentiable inverse-problem density estimation.

## Research & Technical Focus

Quantitative Modeling & Time-Series Volatility · Probabilistic Machine Learning & Normalizing Flows · Bayesian Inference · GPU / High-Performance Computing (CUDA, JAX, C++17) · Heavy-Ion Collisions & Dense Nuclear Matter EoS

## Academic Appointments

- **Nov 2025 – Pres.** — **Adjunct Research Associate**, Michigan State University, FRIB, East Lansing, MI, USA  
  Investigating the dense nuclear matter Equation of State and cluster production.
- **2024 – 2025** — **Postdoctoral Research Associate**, Michigan State University, FRIB, East Lansing, MI, USA  
  Focused on dense nuclear matter Equation of State and phenomenological transport models.
- **2022 – 2024** — **Visiting Scholar**, Michigan State University, FRIB, East Lansing, MI, USA  
  Studied fluctuations, local charge conservation, and correlations in heavy-ion collisions.
- **Summer 2023** — **Visiting Researcher**, CERN, Geneva, Switzerland  
  Evaluated experimental sensitivity to dark matter candidates at new experimental setups.
- **2022** — **Visiting Researcher**, GSI Helmholtzzentrum für Schwerionenforschung, Darmstadt, Germany  
  Explored the nuclear equation of state at SIS18/SIS100 via flow, dileptons, and fluctuations.
- **2020 – 2021** — **Research Scholar**, Frankfurt Institute for Advanced Studies (FIAS), Frankfurt, Germany  
  Applied machine learning frameworks and artificial intelligence techniques to statistical physics.

## Awards & Fellowships

- **2024** — **International Research Travel Award Program – Ukraine**  
  Awarded for a 1-month research stay at Lawrence Berkeley National Laboratory (LBNL) to collaborate on fluctuation models with Dr. Volker Koch.

## Education

- **2021 – 2024** — **Ph.D. in Theoretical Physics**, Bogolyubov Institute for Theoretical Physics, Kyiv, Ukraine  
  Thesis: *Equation of State of Strongly Interacting Matter and Relativistic Heavy-Ion Collisions*  ·  Advisor: Prof. Dr. Mark Gorenstein
- **2018 – 2020** — **M.S. in Theoretical Physics**, Taras Shevchenko National University of Kyiv, Kyiv, Ukraine  
  Advisor: Prof. Dr. Mark Gorenstein
- **2014 – 2018** — **B.S. in Theoretical Physics**, Taras Shevchenko National University of Kyiv, Kyiv, Ukraine  
  Thesis: *Finite Volume and Lifetime Effects on Secondary-Particle Spectra in Relativistic Heavy-Ion Collisions*  ·  Advisor: Prof. Dr. Dmitry Anchishkin

## Technical & Computer Skills

- **Languages & GPU/HPC:** Python, C++17, CUDA, Pybind11, OpenMP, MPI, Fortran, C, Java, Linux, Git, CI/CD
- **ML & Quant Stack:** PyTorch, JAX (`jit`/`jvp`/`vjp`), TensorFlow Probability, Keras, Normalizing Flows, Bayesian Inference, Gaussian Processes, Time-Series Econometrics (`GARCH-t`, Ledoit–Wolf shrinkage, CPCV/PBO/DSR)
- **Scientific & Numerical Tools:** Pseudo-Spectral PDEs (`cuFFT`), Discrete Adjoints, Monte Carlo, UrQMD, SMASH, ROOT, Mathematica, MATLAB, LaTeX

## Academic Metrics & Summary

- **Metrics:** 529+ citations, h-index 11 (INSPIRE-HEP / Google Scholar)
- **Publications** 23 peer-reviewed articles on QCD properties, dynamics, and equation of state; 2 papers on general relativity; 1 paper on Machine Learning and Normalizing Flows. 3 preprints/manuscripts in preparation (listed separately below).
- **Presentations** 25 talks and presentations at international conferences, workshops, and institutions.
- **Teaching** Delivered introductory calculus courses, specialized seminars, and guest lectures covering the phenomenology of heavy-ion collisions, mathematical physics, and numerical modeling for students at Taras Shevchenko National University, Kyiv Academic University, and the Bogolyubov Institute.

## Selected Outreach & Service

- **2025** Co-organized the FRIB and IRL-NPA workshop on dense nuclear matter equation of state
- **2025** Co-organized the FRIB exhibition stand at the Michigan State University Science Fair.
- **2025** Presented nuclear physics concepts to visiting K-12 school students at FRIB.
- **2024** Volunteered for the public outreach theatrical production "Isotopes in Motion" at FRIB.
- **2024** Demonstrated science activities to children and families at the FRIB, WKAR, and PBS Kids public days.
- **2024** Participated as a mentor/representative at the Gender Minorities in Physics (GeMS) luncheon during the APS DNP meeting.
- **2023** Presented public science seminars aimed at general audiences at the Bogolyubov Institute for Theoretical Physics.
- **2022** Coordinated logistical and academic safety placement solutions for displaced Ukrainian graduate students.
- **2018 – 2020** Conducted supplementary peer-tutoring sessions in Calculus and Classical Mechanics for first-year undergraduate physics students.
- **2016 – 2020** Coordinated and ran the university tabletop gaming and social club at Taras Shevchenko National University.

## Published Papers

1. O. Savchuk, “Net-proton fluctuations influenced by baryon stopping and quark deconfinement”, *Phys. Rev. C* **111**, 024913 (2025) — [DOI](https://doi.org/10.1103/PhysRevC.111.024913) · [arXiv:2407.17670](https://arxiv.org/abs/2407.17670)
2. O. Savchuk, “Sensitivity of transverse momentum correlations to early-stage and thermal fluctuations”, *J. Phys. G* **52**, 035106 (2025) — [DOI](https://doi.org/10.1088/1361-6471/adaed9) · [arXiv:2402.12504](https://arxiv.org/abs/2402.12504)
3. O. Savchuk, S. Pratt, “Correlations of conserved quantities at finite baryon density”, *Phys. Rev. C* **109**, 024910 (2024) — [DOI](https://doi.org/10.1103/PhysRevC.109.024910) · [arXiv:2311.02046](https://arxiv.org/abs/2311.02046)
4. O. S. Stashko, O. V. Savchuk, V. I. Zhdanov, “Quasinormal modes of naked singularities in presence of nonlinear scalar fields”, *Phys. Rev. D* **109**, 024012 (2024) — [DOI](https://doi.org/10.1103/PhysRevD.109.024012) · [arXiv:2307.04295](https://arxiv.org/abs/2307.04295)
5. V. A. Kuznietsov, O. Savchuk, R. V. Poberezhnyuk, V. Vovchenko, M. I. Gorenstein, H. Stoecker, “Molecular dynamics analysis of particle number fluctuations in the mixed phase of a first-order phase transition”, *Phys. Rev. C* **107**, 055206 (2023) — [DOI](https://doi.org/10.1103/PhysRevC.107.055206) · [arXiv:2303.09193](https://arxiv.org/abs/2303.09193)
6. O. S. Stashko, O. V. Savchuk, L. M. Satarov, I. N. Mishustin, M. I. Gorenstein, V. I. Zhdanov, “Pion stars embedded in neutrino clouds”, *Phys. Rev. D* **107**, 114025 (2023) — [DOI](https://doi.org/10.1103/PhysRevD.107.114025) · [arXiv:2303.06190](https://arxiv.org/abs/2303.06190)
7. T. Reichert et al., “Decoding the flow evolution in Au+Au reactions at 1.23A GeV using hadron flow correlations and dileptons”, *Phys. Lett. B* **841**, 137947 (2023) — [DOI](https://doi.org/10.1016/j.physletb.2023.137947) · [arXiv:2302.13919](https://arxiv.org/abs/2302.13919)
8. A. Sorensen et al., “Dense nuclear matter equation of state from heavy-ion collisions”, *Prog. Part. Nucl. Phys.* **134**, 104080 (2024) — [DOI](https://doi.org/10.1016/j.ppnp.2023.104080) · [arXiv:2301.13253](https://arxiv.org/abs/2301.13253)
9. O. Savchuk, R. V. Poberezhnyuk, A. Motornenko, J. Steinheimer, M. I. Gorenstein, V. Vovchenko, “Phase transition amplification of proton number fluctuations in nuclear collisions from a transport model approach”, *Phys. Rev. C* **107**, 024913 (2023) — [DOI](https://doi.org/10.1103/PhysRevC.107.024913) · [arXiv:2211.13200](https://arxiv.org/abs/2211.13200)
10. S. Chen et al., “Fourier-flow model generating Feynman paths”, *Phys. Rev. D* **107**, 056001 (2023) — [DOI](https://doi.org/10.1103/PhysRevD.107.056001) · [arXiv:2211.03470](https://arxiv.org/abs/2211.03470)
11. O. Savchuk et al., “Enhanced dilepton emission from a phase transition in dense matter”, *J. Phys. G* **50**, 125104 (2023) — [DOI](https://doi.org/10.1088/1361-6471/acfccf) · [arXiv:2209.05267](https://arxiv.org/abs/2209.05267)
12. O. Savchuk, R. V. Poberezhnyuk, M. I. Gorenstein, “Possible origin of HADES data on proton number fluctuations in Au+Au collisions”, *Phys. Lett. B* **835**, 137540 (2022) — [DOI](https://doi.org/10.1016/j.physletb.2022.137540) · [arXiv:2209.01883](https://arxiv.org/abs/2209.01883)
13. M. Gazdzicki, M. Gorenstein, I. Pidhurskyi, O. Savchuk, L. Tinti, “Equilibration and Locality”, *Acta Phys. Polon. B* **53**, 8-A2 (2022) — [DOI](https://doi.org/10.5506/APhysPolB.53.8-A2) · [arXiv:2206.01151](https://arxiv.org/abs/2206.01151)
14. V. A. Kuznietsov, O. Savchuk, O. S. Stashko, M. I. Gorenstein, “Critical point influenced by Bose-Einstein condensation”, *Phys. Rev. C* **106**, 034319 (2022) — [DOI](https://doi.org/10.1103/PhysRevC.106.034319) · [arXiv:2206.00424](https://arxiv.org/abs/2206.00424)
15. V. A. Kuznietsov, O. Savchuk, M. I. Gorenstein, V. Koch, V. Vovchenko, “Critical point particle number fluctuations from molecular dynamics”, *Phys. Rev. C* **105**, 044903 (2022) — [DOI](https://doi.org/10.1103/PhysRevC.105.044903) · [arXiv:2201.08486](https://arxiv.org/abs/2201.08486)
16. V. A. Kuznietsov, O. S. Stashko, O. V. Savchuk, M. I. Gorenstein, “Critical point and Bose-Einstein condensation in pion matter”, *Phys. Rev. C* **104**, 055202 (2021) — [DOI](https://doi.org/10.1103/PhysRevC.104.055202) · [arXiv:2108.08140](https://arxiv.org/abs/2108.08140)
17. O. Savchuk, V. Vovchenko, V. Koch, J. Steinheimer, H. Stoecker, “Constraining baryon annihilation in the hadronic phase of heavy-ion collisions via event-by-event fluctuations”, *Phys. Lett. B* **827**, 136983 (2022) — [DOI](https://doi.org/10.1016/j.physletb.2022.136983) · [arXiv:2106.08239](https://arxiv.org/abs/2106.08239)
18. O. S. Stashko, O. V. Savchuk, R. V. Poberezhnyuk, V. Vovchenko, M. I. Gorenstein, “Phase diagram of interacting pion matter and isospin charge fluctuations”, *Phys. Rev. C* **103**, 065201 (2021) — [DOI](https://doi.org/10.1103/PhysRevC.103.065201) · [arXiv:2102.02567](https://arxiv.org/abs/2102.02567)
19. R. V. Poberezhnyuk, O. Savchuk, M. I. Gorenstein, V. Vovchenko, H. Stoecker, “Higher order conserved charge fluctuations inside the mixed phase”, *Phys. Rev. C* **103**, 024912 (2021) — [DOI](https://doi.org/10.1103/PhysRevC.103.024912) · [arXiv:2011.06420](https://arxiv.org/abs/2011.06420)
20. M. Gazdzicki, M. I. Gorenstein, O. Savchuk, L. Tinti, “Notes on statistical ensembles in the Cell Model”, *Int. J. Mod. Phys. E* **29**, 2050060 (2020) — [DOI](https://doi.org/10.1142/s0218301320500603)
21. O. S. Stashko, D. V. Anchishkin, O. V. Savchuk, M. I. Gorenstein, “Thermodynamic properties of interacting bosons with zero chemical potential”, *J. Phys. G* **48**, 055106 (2021) — [DOI](https://doi.org/10.1088/1361-6471/abd5a5) · [arXiv:2007.06321](https://arxiv.org/abs/2007.06321)
22. R. V. Poberezhnyuk et al., “Critical point fluctuations: Finite size and global charge conservation effects”, *Phys. Rev. C* **102**, 024908 (2020) — [DOI](https://doi.org/10.1103/PhysRevC.102.024908) · [arXiv:2004.14358](https://arxiv.org/abs/2004.14358)
23. O. Savchuk et al., “Bose-Einstein condensation phenomenology in systems with repulsive interactions”, *Phys. Rev. C* **102**, 035202 (2020) — [DOI](https://doi.org/10.1103/PhysRevC.102.035202) · [arXiv:2004.09004](https://arxiv.org/abs/2004.09004)
24. V. Vovchenko, O. Savchuk, R. V. Poberezhnyuk, M. I. Gorenstein, V. Koch, “Connecting fluctuation measurements in heavy-ion collisions with the grand-canonical susceptibilities”, *Phys. Lett. B* **811**, 135868 (2020) — [DOI](https://doi.org/10.1016/j.physletb.2020.135868) · [arXiv:2003.13905](https://arxiv.org/abs/2003.13905)
25. O. Savchuk, R. V. Poberezhnyuk, V. Vovchenko, M. I. Gorenstein, “Binomial acceptance corrections for particle number distributions in high-energy reactions”, *Phys. Rev. C* **101**, 024917 (2020) — [DOI](https://doi.org/10.1103/PhysRevC.101.024917) · [arXiv:1911.03426](https://arxiv.org/abs/1911.03426)
26. O. Savchuk, V. Vovchenko, R. V. Poberezhnyuk, M. I. Gorenstein, H. Stoecker, “Traces of the nuclear liquid-gas phase transition in the analytic properties of hot QCD”, *Phys. Rev. C* **101**, 035205 (2020) — [DOI](https://doi.org/10.1103/PhysRevC.101.035205) · [arXiv:1909.04461](https://arxiv.org/abs/1909.04461)

## Unpublished Papers & Preprints

1. O. Savchuk, “Collectivity in pPb Collisions with Femtoscopy”, [arXiv:2510.22456](https://arxiv.org/abs/2510.22456) — Prepared for submission to Phys. Lett. B
2. O. Savchuk, P. Danielewicz, D. Kincses, A. Sorensen, “Probing vorticity through femtoscopic correlations”, [arXiv:2510.10795](https://arxiv.org/abs/2510.10795)
3. O. Savchuk, P. Danielewicz, W. Lynch, J. Margueron, “Freeze-out model of light nuclei formation in heavy-ion collision transport”, [arXiv:2605.11275](https://arxiv.org/abs/2605.11275)

## Talks & Presentations

- **2026** — **[Freeze-out of light nuclei at low and intermediate energies](/events/aps-dnp-philadelphia-2026/)**, APS DNP, Philadelphia, PA
- **2026** — **[Light Nuclei Formation in Heavy-Ion Collisions](/events/tmep-meeting/)**, TMEP Meeting
- **2026** — **[Dynamics of Conserved-Charge Fluctuations in Heavy-Ion Collisions](/events/uh-coffee-discussion/)**, UH Coffee Discussion
- **2025** — **[Mapping collective flow with femtoscopy](/events/irl-npa-workshop-on-dense-nuclear-matter/)**, Nuclear Physics and Dense Matter Equation of State Workshop, East Lansing, MI
- **2025** — **[Efficient Emulation of Smooth Functions for Bayesian Inference](/events/aps-dnp-chicago-2025/)**, APS DNP, Chicago, IL
- **2025** — **Early-stage effects in fluctuations and correlations of conserved charges**, APS DNP, Chicago, IL
- **2025** — **[Femtoscopy of rotating sources](https://archive.aps.org/dnp/2025/p07/6)**, APS DNP, Chicago, IL
- **2025** — **Femtoscopy of rotating sources**, XV Conference of Young Scientists: Problems of Theoretical Physics, BITP, Kyiv, Ukraine
- **2025** — **Deconfinement effects in net-proton fluctuations**, 15th Conference on the Intersections of Particle and Nuclear Physics (CIPANP), Madison, WI
- **2025** — **Initial state and recombination effects on net-proton fluctuation**, Invited Seminar, Vanderbilt University, Nashville, TN
- **2024** — **Net-proton fluctuations influenced by baryon stopping and quark deconfinement**, Workshop on Particle Correlations and Femtoscopy (WPCF), France
- **2024** — **Minimizing Emulator Uncertainty**, IRL-NPA FRIB Workshop, East Lansing, MI
- **2024** — **Minimizing Emulator Uncertainty**, Fall Meeting of the APS Division of Nuclear Physics, Boston, MS
- **2024** — **Baryon Stopping Signal in Net-Proton Fluctuations**, Fall Meeting of the APS Division of Nuclear Physics, Boston, MS
- **2024** — **Fluctuations and local charge conservation**, CERN - Ukraine: "Past - Present - Future" Conference, Kyiv, Ukraine
- **2023** — **Correlations of conserved charges at finite density**, Quark Matter 2023, Houston, TX
- **2022** — **Enhanced dilepton emission from a phase transition in dense matter**, Dense Nuclear Matter Equation of State from Heavy-Ion Collisions, Seattle, WA
- **2022** — **Dilepton production from coarse grained UrQMD with a CMF equation of state**, Transport Meeting, Frankfurt, Germany
- **2022** — **Enhanced dilepton emission from a phase transition in dense matter**, BES-Tea Seminar Series, Online
- **2022** — **Constraining baryon annihilation in the hadronic phase via event-by-event fluctuations**, Heavy Ion Collisions in the QCD Phase Diagram, Subatech, Nantes, France
- **2021** — **Constraining baryon annihilation in the hadronic phase via event-by-event fluctuations**, 12th Conference of Young Scientists, BITP, Kyiv, Ukraine
- **2020** — **Bose-Einstein condensation phenomenology in systems with repulsive interactions**, 11th Conference of Young Scientists, BITP, Kyiv, Ukraine
- **2019** — **Traces of nuclear liquid-gas transition in analytic structure of hot QCD**, 19th Zimanyi School Winter Workshop on Heavy-Ion Physics, Budapest, Hungary
- **2018** — **Finite Volume and Lifetime Effects on Secondary-Particle Spectra**, 18th Zimanyi School Winter Workshop on Heavy-Ion Physics, Budapest, Hungary

## Languages

Ukrainian (Native) · English (Fluent)

*Updated December 2026*


