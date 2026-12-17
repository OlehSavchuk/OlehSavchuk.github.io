---
# Leave the homepage title empty to use the site title
title: ''
summary: ''
date: 2026-12-11
type: landing

sections:
  - block: resume-biography-3
    content:
      # Choose a user profile to display (a folder name within `content/authors/`)
      username: me
      text: ''
      # Show a call-to-action button under your biography? (optional)
      button:
        text: Download Resume (1-Page PDF)
        url: uploads/Oleh_Savchuk_Resume.pdf
      headings:
        about: ''
        education: ''
        interests: ''
    design:
      # Use the new Gradient Mesh which automatically adapts to the selected theme colors
      background:
        gradient_mesh:
          enable: true

      # Name heading sizing to accommodate long or short names
      name:
        size: md # Options: xs, sm, md, lg (default), xl

      # Avatar customization
      avatar:
        size: medium # Options: small (150px), medium (200px, default), large (320px), xl (400px), xxl (500px)
        shape: circle # Options: circle (default), square, rounded

  - block: markdown
    content:
      title: '⚡ Quantitative Research, ML & GPU Systems'
      subtitle: ''
      text: |-
        My research approaches high-variance physical and financial data the way an empirical quantitative desk approaches markets: formulating **testable, parsimonious statistical hypotheses**, anchoring baseline parameters strictly from independent observables rather than free-parameter curve-fitting, and testing competing regime transitions across variance, skewness, and kurtosis via **Bayesian model evidence (Bayes factors)**, **constrained covariance estimation** (Ledoit–Wolf shrinkage & Schur complements), and **out-of-sample overfitting audits** (`CPCV` / `PBO` / `DSR`).

        I implement these models end-to-end as **exact-likelihood normalizing flows** (`PyTorch`), **differentiable discrete-adjoint solvers** (`JAX`/`cuFFT`), and **GPU-native engines** (`CUDA C++17`) — backed by a PhD in theoretical physics (**4 single-author papers**, **26+ peer-reviewed publications**, **529+ citations** across FRIB/MSU, NSF BAND, CERN, GSI, and FIAS). Open to **Quantitative Researcher**, **Quantitative Strategist**, and **ML Research** roles — [get in touch](mailto:savchukolegv@gmail.com) or view my [full CV](/cv/).
    design:
      columns: '1'

  - block: collection
    id: projects
    content:
      title: Featured Systems & Projects
      count: 12
      filters:
        folders:
          - projects
        featured_only: true
    design:
      view: article-grid
      columns: 2
      show_date: false

  - block: markdown
    id: skills
    content:
      title: '🛠️ Technical Stack'
      subtitle: ''
      text: |-
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1rem;">
        <div style="border:1px solid rgba(128,128,128,.35);border-radius:12px;padding:1.1rem 1.25rem;">
        <h3 style="margin:0 0 .6rem;font-size:1.05rem;">Languages &amp; GPU / HPC</h3>
        <p style="margin:0;line-height:1.9;">Python · C++17 · CUDA (shared memory, warp reductions) · Pybind11 · OpenMP · MPI · Fortran · C</p>
        </div>
        <div style="border:1px solid rgba(128,128,128,.35);border-radius:12px;padding:1.1rem 1.25rem;">
        <h3 style="margin:0 0 .6rem;font-size:1.05rem;">Probabilistic ML &amp; AI</h3>
        <p style="margin:0;line-height:1.9;">PyTorch · JAX (jit/jvp/vjp) · TensorFlow Probability · Normalizing Flows · Bayesian Inference · Gaussian Processes</p>
        </div>
        <div style="border:1px solid rgba(128,128,128,.35);border-radius:12px;padding:1.1rem 1.25rem;">
        <h3 style="margin:0 0 .6rem;font-size:1.05rem;">Quantitative &amp; Statistical Modeling</h3>
        <p style="margin:0;line-height:1.9;">Time-Series &amp; Volatility Modeling · GARCH-t · Ledoit–Wolf Shrinkage · CPCV / PBO / DSR Audits · Walk-Forward Execution</p>
        </div>
        <div style="border:1px solid rgba(128,128,128,.35);border-radius:12px;padding:1.1rem 1.25rem;">
        <h3 style="margin:0 0 .6rem;font-size:1.05rem;">Numerical Methods &amp; Tooling</h3>
        <p style="margin:0;line-height:1.9;">Pseudo-Spectral PDEs (cuFFT) · Discrete Adjoints · SDEs &amp; Monte Carlo · Linux · Git · CI/CD · LaTeX</p>
        </div>
        </div>
    design:
      columns: '1'

  - block: collection
    id: papers
    content:
      title: Featured Publications
      filters:
        folders:
          - publications
        featured_only: true
    design:
      view: article-grid
      columns: 2

  - block: collection
    content:
      title: Recent Publications
      text: ''
      count: 6
      filters:
        folders:
          - publications
        exclude_featured: false
    design:
      view: citation

  - block: collection
    id: talks
    content:
      title: Recent & Upcoming Talks
      filters:
        folders:
          - events
    design:
      view: card
---
