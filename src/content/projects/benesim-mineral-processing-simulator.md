---
title: BeneSim, a mineral processing simulator
summary: >-
  A steady-state simulator for mineral processing units and whole plants, built in Python
  and Streamlit on the models in R.P. King's textbook, with every model checked against the
  book's worked examples.
category: Engineering Software
tags: [Python, Streamlit, Simulation, Flowsheets, Mass balance]
tools: [Python, Streamlit, pytest]
period: '2026'
sortDate: 2026-11-30
context: Complex engineering problem, Department of Mining Engineering, UET Lahore
featured: true
cover:
  src: /images/projects/benesim-home.jpg
  alt: BeneSim home page listing its simulation tools
gallery:
  - src: /images/projects/benesim-flowsheet.jpg
    alt: BeneSim flowsheet studio showing a circuit diagram and a stream inspector
    caption: Flowsheet studio with the circuit diagram and stream inspector
  - src: /images/projects/benesim-hydrocyclone.jpg
    alt: BeneSim hydrocyclone page with results for King's Example 10.2
    caption: Hydrocyclone model checked against King's Example 10.2
links:
  - { label: Source code on GitHub, url: 'https://github.com/zohaibhar00n/BeneSim' }
status: approved
note: From Zohaib's CV and the public BeneSim repository on his GitHub account.
---

## Overview

BeneSim simulates mineral processing unit operations and whole plants at steady state. Its models follow R.P. King's *Modeling and Simulation of Mineral Processing Systems* (2nd edition, SME, 2012). It runs in a web browser as a Streamlit app on the user's own computer, works offline, and exports results to Excel and to a Word report in the UET course project format.

## Methodology

- Coded 17 tools: size analysis, liberation, settling velocity, vibrating screens (Karra), hydrocyclones (Plitt), jaw, gyratory and cone crushers, grinding mills (power, ball-mill product and Bond), dense-medium separation, jig stratification, magnetic separation, flotation, bubbles and froth, and thickening and filtration.
- Built a flowsheet studio with templates and a drag-and-drop builder that solves recycle loops by sequential modular calculation and shows Sankey, stream, water balance and convergence views.
- Added least-squares mass balance reconciliation with a chi-square test, the two-product formula, and Plitt calibration from a cyclone survey.
- Cited King's equation numbers in every model and wrote about 1,100 automated tests that check each model against its equations and the book's examples.

## Results

Of 40 checks against King's worked examples, 14 match the printed result, 7 differ for a documented reason (mostly slips in the book) and 19 are reference values. None fail. The code is public on GitHub.
