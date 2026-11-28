---
title: "Every loss is a likelihood, and your MSE model's error bars are wrong exactly where it matters"
slug: every-loss-is-a-likelihood
status: draft
tags: [Deep Learning, First Principles, Statistics]
excerpt: "Picking a loss means picking a noise model. Two models with the same accuracy and the same overall calibration can give opposite answers on the hard cases."
feature_image: p2_heteroscedastic.png
series: First Principles, part 2 of 5
---

**Thesis.** Picking a loss means picking a noise model. On data whose noise varies with the input, an MSE model
and a heteroscedastic negative-log-likelihood model reach the same test error ([MEASURE 0.117] for both). The
MSE model's 90% intervals cover about [MEASURE 100]% of the easy cases and [MEASURE 82]% of the hard ones, and
the overall number looks fine ([MEASURE 91]%). The NLL model covers [MEASURE 90] and [MEASURE 91]%.

Same test MSE. Same overall calibration. Very different behaviour on the cases that matter.

Code and figures: [nnamu-cl/first-principles-dl](https://github.com/nnamu-cl/first-principles-dl),
`make reproduce-p2`. Laptop CPU, minutes.

## 1. Learning as empirical risk minimisation

FCV's four ingredients: data, hypothesis space, objective, optimiser. [DRAFT: one paragraph each, with the
notation used in the rest of the post.]

## 2. The recipe behind every loss

UDL ch. 5 gives one recipe: choose a distribution p(y | theta), let the network output theta, minimise minus
log p. Gaussian with fixed variance gives MSE. Bernoulli gives binary cross-entropy. Categorical gives
cross-entropy. Poisson gives its own loss. I implemented each from the density and tested them against
`torch.distributions` to [MEASURE 1e-6].

[DRAFT: the four derivations in a compact table; code block for one of them, under 25 lines.]

## 3. Three ways to the same answer

Ridge regression in closed form, gradient descent on the ridge objective, and the MAP estimate under a Gaussian
prior all land on the same weights when lambda = sigma^2 / tau^2. Tests `test_map_equals_ridge` and
`test_gd_converges_to_closed_form_ridge` pin it.

## 4. Empirical risk versus true risk

On a generator I control I can compute the true risk. The plot of the gap against n, with the Bayes floor drawn
in, is the honest version of "more data helps".

{% figure p2_erm_risk.png | Figure 1 | Empirical and true risk against sample size, with the Bayes error floor. %}

## 5. The heteroscedastic experiment

[DRAFT: the generator (noise grows with x), the two models, the interval plot, the coverage table.]

{% figure p2_heteroscedastic.png | Figure 2 | 90% intervals from the MSE model (constant width) and the heteroscedastic model (width tracks the noise). %}

| nominal | MSE model, easy region | MSE model, hard region | NLL model, easy | NLL model, hard |
|---|---|---|---|---|
| 50% | [MEASURE] | [MEASURE] | [MEASURE] | [MEASURE] |
| 80% | [MEASURE] | [MEASURE] | [MEASURE] | [MEASURE] |
| 90% | [MEASURE 99.96] | [MEASURE 82] | [MEASURE 90] | [MEASURE 91] |
| 95% | [MEASURE] | [MEASURE] | [MEASURE] | [MEASURE] |

## 6. Why log-variance, and how it fails

The network predicts log sigma^2, not sigma^2, so the variance stays positive and the gradient stays sane.
The failure mode is variance collapse on points the model fits well. [DRAFT: did it happen in my runs; what the
guard was.]

## 7. Where this shows up at work

Forecasting, pricing, risk scoring. The aggregate calibration number is the one that gets reported and it is
the one that hides the problem. Report conditional calibration, by region of the input, or do not report
calibration.

## Claims and evidence

| claim | evidence |
|---|---|
| same test MSE ([MEASURE 0.117]) for both models | `figures/p2_heteroscedastic.json` |
| MSE model [MEASURE 99.96] / [MEASURE 82]% conditional coverage; NLL about [MEASURE 90] / [MEASURE 91] | same |
| ridge equals MAP equals the GD fixed point | `test_map_equals_ridge`, `test_gd_converges_to_closed_form_ridge` |

## Reproduce

`make reproduce-p2`. CPU: [MEASURE], wall-clock [MEASURE].

## Credits

FCV ch. 9; UDL ch. 5 (loss functions) and ch. 8; Nix and Weigend (1994) on heteroscedastic networks. Course:
MITx Deep Learning (1x).
