---
title: "Width-2 networks can't untangle circles: neural nets as distribution transformers"
slug: width-2-networks-cannot-untangle-circles
status: draft
tags: [Deep Learning, First Principles, PyTorch]
excerpt: "A neural network is a sequence of maps that move the data distribution until the classes are linearly separable. Width caps which moves are possible, and you can watch a width-2 net fail."
feature_image: p1_layers_circles_w2.png
series: First Principles, part 1 of 5
---

**Thesis.** A neural network is a sequence of maps that move the data distribution until the classes are
linearly separable. Width caps which moves are possible: a width-2 tanh net stalls at about [MEASURE 66]% on
concentric circles, while width 3 or more reaches [MEASURE 100]%.

Everything in this post runs on a laptop CPU in seconds. Code, tests and figures:
[nnamu-cl/first-principles-dl](https://github.com/nnamu-cl/first-principles-dl), `make reproduce-p1`.

{% figure p1_layers_circles_w2.png | Figure 1 | Two concentric circles pushed through the layers of a width-2 tanh network. Each panel is the data after one more layer. The classes never become separable. %}

## 1. The building blocks, in ten lines

A linear layer, a pointwise nonlinearity, an output layer (FCV 12.7). I wrote each one with its backward pass
by hand and checked it against PyTorch. The thing the textbook skips is that numerical stability is part of
the specification: the naive softplus `log(1 + exp(x))` overflows in float32 at x = [MEASURE 89]; the stable
form matches torch to [MEASURE 1e-6]. The test `test_softplus_matches_and_is_stable` enforces it.

[DRAFT: 2 to 3 paragraphs. Show the fused softmax plus cross-entropy backward, (p minus y)/B, and the gradcheck
that proves it. Keep the code block under 25 lines.]

## 2. The perceptron and a theorem you can test

Novikoff's bound says the perceptron makes at most (R/gamma)^2 mistakes on linearly separable data. On my
separable datasets the measured mistake count was [MEASURE 3 to 30] times below the bound. A theorem that is
true and loose is still useful; this is where I show how loose.

{% figure p1_perceptron.png | Figure 2 | Measured perceptron mistakes against the Novikoff bound across margins. %}

## 3. XOR by hand

[DRAFT: what one hidden layer buys; the hand-set weights that solve XOR, and why no single linear boundary can.]

## 4. Networks as distribution transformers

This is the picture that made the rest of the course click (FCV ch. 13). Each layer is a map from R^d to R^d.
Train a width-2 network on circles and plot the data after every layer: the rings rotate, stretch and fold, and
they stay rings. Train width 3 and the inner disc is lifted out of the ring in the third dimension, then cut
with a plane.

{% figure p1_layers_spirals_w2.png | Figure 3 | The same experiment on two interleaved spirals. %}

## 5. Why width 2 fails

Olah's 2014 argument: a layer of width equal to the input dimension with a bijective nonlinearity is close to a
homeomorphism, and homeomorphisms preserve topology. A disc inside a ring cannot be pulled out of it without an
extra dimension to move through. Width 2 has no spare dimension; width 3 does. The accuracy numbers above are
that topological fact measured.

## 6. Linear regions

A ReLU network is piecewise linear; the pieces are the activation patterns. I counted regions along random
lines through the input space at initialisation and after training: [MEASURE] regions before, [MEASURE] after.
The regions are the "pieces" the network has to work with, which sets up part 3 of the series.

{% figure p1_regions_circles.png | Figure 4 | Linear regions of the trained ReLU net on circles. %}

## Claims and evidence

| claim | evidence |
|---|---|
| width-2 tanh net: about [MEASURE 66]% on circles; width 3: [MEASURE]% | `figures/p1_circles.json` |
| Novikoff bound [MEASURE 3 to 30] times loose | `figures/p1_perceptron.json` |
| stable softplus matches torch, naive version overflows | `test_softplus_matches_and_is_stable` |

## Reproduce

`git clone https://github.com/nnamu-cl/first-principles-dl && cd first-principles-dl && make reproduce-p1`.
CPU: [MEASURE model], wall-clock [MEASURE].

## Credits

FCV (Torralba, Isola, Freeman) ch. 12 to 13; UDL (Prince) ch. 3 to 4; Olah, "Neural Networks, Manifolds, and
Topology" (2014); Novikoff (1962). Course: MITx Deep Learning (1x). All figures are mine.
