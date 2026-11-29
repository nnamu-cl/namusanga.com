---
title: "Representable is not learnable: a 31-parameter network that gradient descent cannot find"
slug: representable-is-not-learnable
tags: [Deep Learning, First Principles]
excerpt: "Approximation theorems are about existence. A hand-built 31-parameter network represents a 32-piece sawtooth exactly; gradient descent on six times the parameters found one piece."
feature_image: p3_approximation.png
series: First Principles, part 3 of 5
---

## Motivation

The third lecture of the course is approximation theory, and it is the part of deep learning that sounds most like a finished subject. One hidden layer can approximate any continuous function. Depth buys exponentially many linear pieces per parameter. Both are theorems, both are true, and I wanted to see what happens when you hand the functions those theorems talk about to Adam. This is the post where I got the biggest gap between what I expected and what I measured.

The thesis: approximation theorems are about existence. A width-2, depth-5 ReLU network with 31 hand-set parameters represents a sawtooth with 32 linear pieces exactly, train MSE 0.0. Gradient descent on a deep network with 193 parameters, trained on the same 2048 points for 8000 steps, ended with 1 linear piece. A shallow network with the same 193 parameters ended with 10. Whether gradient descent finds a function is decided by trainability and by which frequencies it prefers, not by whether the function is representable.

![Panel A: interpolation error against units. Panel B: the sawtooth target and the two trained networks. Panel C: per-frequency residuals](p3_approximation.png)
*Figure 1. Left: max error of the K-unit interpolant of sin(2 pi x) against the h^2/8 bound. Middle: the 32-piece sawtooth (black) and what the deep and shallow trained networks found. Right: residual per frequency during training, plain MLP (solid) against Fourier features (dashed).*

Code: [nnamu-cl/first-principles-dl](https://github.com/nnamu-cl/first-principles-dl), `make reproduce-p3`.

## Universal approximation, by construction

The constructive version of the theorem is the one worth doing by hand. Put K + 1 knots on [0, 1], place a ReLU tent at each knot, and the network interpolates the target at the knots and is linear between them. The error of linear interpolation is at most h^2 / 8 times the maximum of |f''|, with h the knot spacing. For sin(2 pi x) that maximum is 4 pi^2. Here is what I measured, max error over 20001 points.

| K units | measured max error | h^2/8 bound | ratio |
|---|---|---|---|
| 2 | 1.000 | 1.234 | 0.81 |
| 4 | 0.211 | 0.308 | 0.68 |
| 8 | 0.0704 | 0.0771 | 0.91 |
| 16 | 0.0188 | 0.0193 | 0.98 |
| 32 | 0.00479 | 0.00482 | 0.99 |
| 64 | 0.00120 | 0.00120 | 1.00 |
| 256 | 7.53e-5 | 7.53e-5 | 1.00 |

Doubling K quarters the error, every time, and from 32 units upward the bound is tight to three digits. So the theorem is not only true but sharp here. That is the good news and it is also the whole of the good news.

## What the theorem does not say

It does not say how many units you need for a target you do not know. It does not say gradient descent will find those units. It does not say the result generalises. The rest of this post is the second gap, measured.

## Depth separation

Telgarsky's construction is one function. Take the tent map T(x) = 2 relu(x) minus 4 relu(x minus 1/2) on [0, 1], which goes up to 1 at the midpoint and back down. Compose it with itself L times and you get a sawtooth with 2^L teeth, that is 2^L linear pieces. A width-2 ReLU network of depth L computes T composed L times with 6L + 1 parameters, so pieces grow exponentially while parameters grow linearly. The test test_exponential_pieces_linear_parameters checks that for L from 1 to 6. A one-hidden-layer network needs at least 2^L minus 1 units for the same function, because each ReLU unit can add at most one kink. That is the argument for depth, in one function, and I find it more convincing than any benchmark.

For L = 5 the hand-built network has 31 parameters, 32 pieces and zero training error on 2048 evenly spaced points. My piece counter (second differences along a fine grid) reports 32 for it.

## Training the same networks

Then I did the thing the theorem does not cover. Two networks, same data (the 2048-point sawtooth), same optimiser (Adam, learning rate 1e-3, 8000 full-batch steps, seed 0), same loss. The deep one: ten hidden layers of width 4, 193 parameters. The shallow one: one hidden layer of 64 units, also 193 parameters. Both have far more than the 31 parameters the function needs, and the deep one contains the hand-built network as a special case of its weights.

Deep trained: train MSE 0.083, 1 linear piece. Shallow trained: train MSE 0.083, 10 pieces. The target has variance 0.083 on [0, 1] (it is a sawtooth between 0 and 1 with mean one half), so an MSE of 0.083 is what you get by predicting a constant. The deep network learned the mean. It had the pieces in its hypothesis space and it did not find them, and the plot in the middle of Figure 1 shows a flat blue line through a 32-tooth sawtooth.

I expected the deep network to find at least a few teeth. What I think happened: a tent-map network has all its weights at exactly 2 and minus 4, and a random initialisation with ten layers of width 4 sits nowhere near that; most of the units are dead or nearly linear on [0, 1], and the gradient toward the sawtooth is tiny compared with the gradient toward the mean. The shallow net is in a better place at initialisation, since 64 random kinks on [0, 1] are already a crude piecewise fit, and it kept 10 of them. Neither got anywhere near 32. The lesson is not that depth is bad; it is that the parameter count tells you nothing about what training will reach from where it starts. I have not yet tried the obvious fixes (a larger learning rate, more width in the deep net, a different initialisation) and I would rather publish the failure as measured than guess at the fix.

## Spectral bias

The second mechanism is about which frequencies gradient descent learns first. Target: sin(2 pi x) + sin(10 pi x) + sin(40 pi x) on 512 points, frequencies 1, 5 and 20. Two networks with the same 3-layer, 256-unit ReLU body: one takes x directly, the other takes 128 random Fourier features of x with scale 10, as in Tancik et al. Adam, learning rate 1e-3, 8000 steps, and every 200 steps I measured the residual at each of the three frequencies relative to its starting value.

Plain MLP: the frequency-1 residual is below 0.1 by step 200 and below 0.01 by step 800. Frequency 5 is below 0.1 by step 600 and only reaches 0.01 at step 5400. Frequency 20 never gets below 0.5; it is at 0.89 at step 2000 and 0.55 at step 8000. The network learns 1, then 5, and is still working on 20 when I stopped it. With Fourier features all three residuals are below 0.01 at the first checkpoint, step 200, and end around 1e-4. The right panel of Figure 1 is that, on a log scale; the dashed lines fall off the bottom of the plot while the solid green line for f = 20 barely moves.

This is Rahaman et al.'s spectral bias and it is the mechanism behind positional encodings in transformers and the input mapping in NeRF. The network is not short of capacity; it is short of a path from its initialisation to the high-frequency function, and the feature map builds that path.

## For practitioners

When a model underfits there are three different diagnoses: not enough capacity, an optimisation problem, or spectral bias. The fixes are different: more units, a better initialisation or schedule, or a different input representation. The first fix is the one people reach for first, and in both experiments above it was the wrong one. The deep network had six times the parameters it needed and the plain MLP had the same capacity as the Fourier one.

## Reproduce it

`make reproduce-p3` runs all three parts in one script. On my AMD EPYC Rome box (4 cores, no GPU) it took 1 min 47 s on its own, and 3 min 22 s when I had two other experiments running next to it. The numbers are in figures/p3_approximation.json: section A has the table, B the pieces and MSEs, C the residual histories at every 200 steps. Seed 0 throughout; I have not run other seeds for part B and the one-piece result should be read as one seed.

## Credits

UDL (Prince) chapters 3 and 4; Telgarsky (2016) on depth separation and his Deep Learning Theory notes; Rahaman et al. (2019) on spectral bias; Tancik et al. (2020) on Fourier features. MIT 6.7960 session on approximation theory. Course: MITx Deep Learning (1x). Figures mine.
