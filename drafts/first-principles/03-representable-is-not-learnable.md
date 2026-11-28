---
title: "Representable is not learnable: a 31-parameter network gradient descent can't find"
slug: representable-is-not-learnable
status: draft
tags: [Deep Learning, First Principles, Approximation]
excerpt: "Approximation theorems are about existence. A hand-built 31-parameter network represents a 32-piece function exactly; gradient descent on six times the parameters found one piece."
feature_image: p3_approximation.png
series: First Principles, part 3 of 5
---

**Thesis.** Approximation theorems are about existence. A width-2, depth-5 ReLU network with 31 hand-set
parameters represents a sawtooth with 32 linear pieces exactly. Gradient descent on a 193-parameter deep
network collapsed to [MEASURE 1] piece, and a shallow network with the same parameter budget found
[MEASURE 11]. What gradient descent finds is decided by trainability and spectral bias, not by expressivity.

{% figure p3_approximation.png | Figure 1 | Left: the target sawtooth. Middle: the hand-built 31-parameter network, exact. Right: the trained deep and shallow networks. %}

Code: [nnamu-cl/first-principles-dl](https://github.com/nnamu-cl/first-principles-dl), `make reproduce-p3`.

## 1. Universal approximation, by construction

One hidden layer of ReLUs can interpolate any continuous function on an interval: place a tent at each knot.
The error bound is h^2/8 times the second derivative; the test `test_error_decays_quadratically_in_units`
checks that doubling K quarters the error, and it does: [MEASURE table of K against error].

## 2. What the theorem does not say

How many units. Whether gradient descent finds them. Whether the result generalises. The rest of the post is
those three gaps, measured.

## 3. Depth separation

Telgarsky's construction: compose the tent map L times and you get 2^L pieces from 6L + 1 parameters
(`test_exponential_pieces_linear_parameters`). A shallow network needs at least 2^L minus 1 units for the same
function. Depth buys pieces exponentially; that is the whole argument for depth, in one function.

## 4. Training the same networks

[DRAFT: the experiment. Deep net: collapsed to [MEASURE 1] piece. Shallow net with the same budget: [MEASURE 11]
pieces. Then the diagnosis: dead units? initialisation? learning rate? What the drill reruns changed and what
fixed it, with numbers.]

## 5. Spectral bias

Fit a sum of sines at frequencies 1, 5 and 20 with an MLP and record the residual per frequency over
training: the network learns 1, then 5, then 20, in that order ([MEASURE steps]). Feed the same network
Fourier features of the input and all three fit at once. This is the mechanism behind positional encodings and
NeRF's input mapping.

{% figure p3_spectral_bias.png | Figure 2 | Per-frequency residual over training, plain MLP against Fourier features. %}

## 6. For practitioners

When a model underfits, there are three different diagnoses: capacity, optimisation, spectral bias. The fixes
are different (more units, better init or schedule, input features), and the first one is the one people reach
for and the one that is least often right.

## Claims and evidence

| claim | evidence |
|---|---|
| interpolation error proportional to 1/K^2, under the bound | `test_error_decays_quadratically_in_units`, `figures/p3_approximation.json` (A) |
| tent^L net: exactly 2^L pieces with 6L + 1 parameters | `test_exponential_pieces_linear_parameters` |
| trained deep: [MEASURE 1] piece; shallow: [MEASURE 11] (same budget) | `figures/p3_approximation.json` (B), plus drill reruns |
| MLP learns f = 1, 5, 20 in order; Fourier features fit all | (C) |

## Reproduce

`make reproduce-p3`. CPU: [MEASURE], wall-clock [MEASURE].

## Credits

UDL ch. 3 to 4; Telgarsky (2016) on depth separation; Rahaman et al. (2019) on spectral bias; Tancik et al.
(2020) on Fourier features. MIT 6.7960 session on approximation theory. Course: MITx Deep Learning (1x).
