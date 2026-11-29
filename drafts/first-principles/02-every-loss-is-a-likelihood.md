---
title: "Every loss is a likelihood, and your MSE model's error bars are wrong exactly where it matters"
slug: every-loss-is-a-likelihood
tags: [Deep Learning, First Principles]
excerpt: "Picking a loss means picking a noise model. Two models with the same test error and the same overall calibration gave opposite answers on the hard half of the data."
feature_image: p2_heteroscedastic.png
series: First Principles, part 2 of 5
---

## Motivation

Part 1 was about what a network is. This part is about what it means to learn one, and the one idea I want to pin down with a measurement is that a loss function is a modelling decision, not a default. UDL chapter 5 says it in one line: pick a distribution for the target, let the network output its parameters, minimise the negative log-likelihood. Mean squared error is what you get when that distribution is a Gaussian with a fixed variance. The fixed variance is the part people forget they chose, and this post is about what it costs.

The thesis: on data whose noise grows with the input, a network trained with MSE and the same network trained with a heteroscedastic Gaussian likelihood reach the same test MSE (0.1168 and 0.1165). The MSE model's 90% intervals cover 91.0% of the test points overall, which looks right, but they cover 99.96% of the low-noise half and 82.3% of the high-noise half. The likelihood model covers 89.6% and 90.4%. Same error, same headline calibration, opposite behaviour on the cases that matter.

Code and figures: [nnamu-cl/first-principles-dl](https://github.com/nnamu-cl/first-principles-dl), `make reproduce-p2`.

## Learning as empirical risk minimisation

FCV chapter 9 frames learning as four ingredients: data, a hypothesis space, an objective and an optimiser. I built a small Learner class with exactly those four slots so I could swap one at a time, and the thing that fell out of it is that the objective slot is where all the statistics lives. The data gives you pairs (x, y). The hypothesis space is the architecture. The optimiser is Adam or SGD and does not care what it is minimising. The objective is the only place you say what you believe about y.

## The recipe behind every loss

Write down p(y | theta). Let the network output theta. Minimise minus log p over the training set. A Gaussian with fixed sigma gives (y minus mu)^2 up to constants, which is MSE. A Bernoulli on the sigmoid of a logit gives binary cross-entropy. A categorical on the softmax of a logit vector gives cross-entropy. A Poisson on exp(z) gives z minus y times log of exp(z), plus a log y factorial you can drop. I implemented all four from the density and the tests check each against the matching torch.distributions log_prob to 1e-6 (1e-5 for the Poisson), and check that the fixed-variance Gaussian is exactly one half of the MSE plus a constant.

The fifth one is the interesting one. A Gaussian whose variance also depends on x: the network outputs two numbers, mu(x) and log sigma^2(x), and the loss is one half of log sigma^2 plus (y minus mu)^2 over 2 sigma^2, averaged. That is UDL 5.3.4, Nix and Weigend (1994) in the original. Predicting the log of the variance rather than the variance keeps it positive and keeps the gradient sane when the residual is small.

## Three ways to the same answer

A quick check that the likelihood view and the classical view agree. Ridge regression in closed form, gradient descent on the ridge objective, and the maximum a posteriori estimate under a Gaussian prior on the weights all land on the same weights when lambda equals sigma^2 over tau^2. Two tests pin it, test_map_equals_ridge and test_gd_converges_to_closed_form_ridge. Nothing new here, but it is nice to see the regulariser appear as a prior rather than as a knob.

## Empirical risk against true risk

With a generator I control I can compute the true risk, not estimate it from a held-out set. The generator is a sinusoid plus Gaussian noise with standard deviation 0.3, so the best possible MSE, the Bayes risk, is 0.09. I fit a 1-64-64-1 ReLU MLP by ERM (Adam, 3000 steps) at n from 10 to 1280, three seeds each, and measured the training risk and a 50000-sample Monte Carlo estimate of the true risk.

![Empirical and true risk against training set size, with the Bayes floor](p2_erm_risk.png)
*Figure 1. Training (empirical) risk and Monte Carlo true risk against n, three seeds, 95% bootstrap CI, with the Bayes risk 0.09 drawn in.*

At n = 10 the training MSE was 0.006 and the true MSE 0.277, a gap of 46 times. At n = 80 it is 0.082 against 0.102. At n = 1280 it is 0.088 against 0.0908, and the true risk is within 1% of the Bayes floor. Two things I did not expect. First, the training risk at n = 10 is below the noise variance, which it has to be if the network is fitting the noise, but seeing 0.006 against a floor of 0.09 makes memorisation concrete. Second, the true risk at n = 80 already has a tiny spread across seeds (standard deviation 0.0005) while the training risk is still noisy; the model has stopped depending on which 80 points it saw before the training loss stops bouncing. More data helps, but the honest version of the sentence is that more data closes the gap from above, and the floor is the noise.

## The heteroscedastic experiment

The generator: x uniform on [-1.5, 1.5], y = x sin(3x) plus Gaussian noise with standard deviation 0.05 + 0.3 x^2, so the noise is small in the middle and six times larger at the edges. 2000 training points, 5000 test points, seed 0. Two copies of the same 1-64-64-2 tanh body. One is trained with MSE on its first output; afterwards the only error bar it can give is one global sigma, the standard deviation of its training residuals. The other is trained with the heteroscedastic NLL on both outputs and gives a sigma per input. Both run 4000 steps of Adam at learning rate 3e-3.

![90% intervals from the MSE model and from the heteroscedastic model](p2_heteroscedastic.png)
*Figure 2. 90% prediction intervals. Left: MSE model, constant width. Right: heteroscedastic model, width tracks the noise. The title of each panel carries the measured coverage overall and on the low and high noise halves.*

Coverage is the fraction of test points that fall inside the nominal interval. Here is the full table, with the two halves of the input split at |x| = 0.75.

| nominal | MSE model, overall | NLL model, overall |
|---|---|---|
| 50% | 68.4% | 48.7% |
| 80% | 85.4% | 79.5% |
| 90% | 91.0% | 90.0% |
| 95% | 93.9% | 94.8% |

| 90% interval | low-noise half | high-noise half |
|---|---|---|
| MSE model | 99.96% | 82.3% |
| NLL model | 89.6% | 90.4% |

Look at the 90% row first. 91.0% against 90.0%: if that is the only number you report, both models are calibrated. Then look at the split. The MSE model's single sigma is an average over the whole input; it is far too wide where the data is clean (it covers everything, 99.96%) and too narrow where the data is noisy (82.3%). The model is most overconfident exactly on the hard inputs. The NLL model's per-input sigma is at 89.6% and 90.4%, which is what 90% is supposed to mean.

The 50% row is the same story in a different place. The MSE model covers 68% of points with an interval that should cover half of them. Its intervals are the wrong shape, and the wrongness happens to cancel at the 90% level. I expected the overall numbers to differ more; it took me a while to accept that the aggregate was hiding the whole effect.

Test MSE, 0.1168 for MSE and 0.1165 for NLL. The likelihood model did not pay for its variance head with worse point predictions.

## Where the variance head fails

The known failure mode of a learned variance is collapse: on points the model fits very well the predicted sigma can shrink toward zero, the log-variance goes very negative, and the loss rewards it. In this run it did not happen. The low-noise region has real noise in it, so there was always a floor for sigma to sit on. I would not trust that to hold on data with truly deterministic regions; the standard guard is a lower bound on the predicted log-variance, and I would add one before using this at work.

## Where this shows up at work

Forecasting, pricing, risk scoring. In every one of those the number that gets reported is the aggregate calibration, and the table above is a case where the aggregate is exactly right and the model is still wrong on the inputs you care about. Report calibration by region of the input, or do not report calibration.

## Reproduce it

`make reproduce-p2` runs both scripts. On my AMD EPYC Rome box (4 cores, CPU only) the heteroscedastic experiment took 21 s and the ERM sweep 65 s, 1 min 26 s in total. The numbers are in figures/p2_heteroscedastic.json and figures/p2_erm_risk.json.

## Credits

FCV chapter 9; UDL chapter 5 (loss functions) and chapter 8; Nix and Weigend (1994) on heteroscedastic networks. Course: MITx Deep Learning (1x). Figures are mine.
