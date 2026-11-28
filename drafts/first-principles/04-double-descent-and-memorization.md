---
title: "Double descent and memorization on a laptop: what the bias-variance curve leaves out"
slug: double-descent-and-memorization-on-a-laptop
status: draft
tags: [Deep Learning, First Principles, Generalization]
excerpt: "Measured directly, variance is not even monotone in model size, the interpolation spike is a spike in the solution's norm, and whether the second descent wins depends on the problem."
feature_image: p4_double_descent.png
series: First Principles, part 4 of 5
---

**Thesis.** The U-shaped bias-variance curve is a special case. Measured directly, variance is not monotone in
model degree. Past the interpolation threshold, test error comes back down, and the spike at the threshold is
a spike in the norm of the solution. Whether the second descent beats the classical optimum depends on the
problem: it did not on my synthetic task ([MEASURE 0.62] against [MEASURE 1.55]) and it did on MNIST
([MEASURE 0.047] against [MEASURE 0.026]).

Variance went down when I went from a line to a cubic. That was the prediction I got wrong, and it is where
this post starts.

Code: [nnamu-cl/first-principles-dl](https://github.com/nnamu-cl/first-principles-dl), `make reproduce-p4`.

## 1. The decomposition, measured

With a generator I control, bias^2 + variance + noise must equal the test MSE. Over [MEASURE] Monte Carlo
draws it does, within [MEASURE 5]% (`test_decomposition_identity_holds`). Every later claim rests on this
identity holding.

## 2. The non-monotone variance

At n = 30, variance for a degree-1 fit was [MEASURE] and for degree 3 it was [MEASURE], lower. [DRAFT: the
random-design explanation; the plot.]

{% figure p4_bias_variance.png | Figure 1 | Bias squared, variance and total error against polynomial degree at n = 30. %}

## 3. Double descent in closed form

Random ReLU features plus minimum-norm least squares. Sweep the number of features p through n. Test error:
[MEASURE 0.62] well below n, [MEASURE about 740] at p = n, [MEASURE 1.55] far above n. The coefficient norm
spikes at the same place. Ridge regularisation flattens the spike.

{% figure p4_double_descent.png | Figure 2 | Test error and coefficient norm against the number of random features, synthetic task, with ridge curves. %}

## 4. Why gradient descent lands on the minimum-norm solution

UDL 9.2: started from zero, gradient descent on an underdetermined least-squares problem stays in the row space
and converges to the minimum-norm interpolator. The implicit regulariser is the optimiser.

## 5. The same curve on MNIST

[DRAFT: the MNIST version with and without label noise; here the second descent won, [MEASURE 0.026] against
[MEASURE 0.047].]

## 6. Rethinking generalization, on a CPU

Zhang et al. on a laptop: random labels, shuffled pixels, random pixels. The MLP memorised random labels in
about [MEASURE 35] epochs against [MEASURE 11] for the true labels, with test accuracy [MEASURE 1.1]%, below
chance, and there is a reason it is below chance rather than at it. [DRAFT: the reason.]

## 7. Counterpoint

Wilson (2025) argues none of this is mysterious once you think in terms of soft inductive biases. [DRAFT: where
my results agree with that reading and where they do not.]

## Claims and evidence

| claim | evidence |
|---|---|
| decomposition identity holds within [MEASURE 5]% | `test_decomposition_identity_holds` |
| var(degree 1) > var(degree 3) at n = 30 | `figures/p4_bias_variance.json` |
| synthetic: [MEASURE 0.62] to [MEASURE 740] at p = n to [MEASURE 1.55]; MNIST: [MEASURE 0.047] to [MEASURE 130] to [MEASURE 0.026] | `figures/p4_double_descent.json` |
| random labels memorised in about [MEASURE 35] epochs against [MEASURE 11]; test accuracy [MEASURE 1.1]% | `figures/p4_random_labels.json` |

## Reproduce

`make reproduce-p4`. CPU: [MEASURE], wall-clock [MEASURE].

## Credits

FCV ch. 11; UDL ch. 8 to 9; Belkin et al. (2019); Hastie et al. (2022); Zhang et al. (2017); Wilson (2025).
Course: MITx Deep Learning (1x).
