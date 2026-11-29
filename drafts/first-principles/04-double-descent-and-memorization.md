---
title: "Double descent and memorization on a laptop: what the bias-variance curve leaves out"
slug: double-descent-and-memorization-on-a-laptop
tags: [Deep Learning, First Principles]
excerpt: "Measured directly, variance is not even monotone in model size, the interpolation spike is a spike in the norm of the solution, and whether the second descent wins depends on the problem."
feature_image: p4_double_descent.png
series: First Principles, part 4 of 5
---

## Motivation

Every introduction to generalisation draws the same U: simple models underfit, complex models overfit, the sweet spot is in the middle. FCV chapter 11 and UDL chapter 8 both draw it, and then UDL 8.4 points out that modern networks sit far to the right of the U and work anyway. I wanted to measure the U on a problem where every term is computable, then walk off its right edge and see what is there.

The thesis: the U-shaped bias-variance curve is a special case. Measured directly, variance is not monotone in model degree, past the interpolation threshold the test error comes back down, and the spike at the threshold is a spike in the norm of the solution. Whether the second descent beats the classical optimum depends on the problem: on my synthetic task it did not (1.56 against 0.62) and on MNIST it did (0.026 against 0.047).

Variance went down when I went from a quadratic to a cubic. That was the prediction I got wrong, so that is where this starts.

Code: [nnamu-cl/first-principles-dl](https://github.com/nnamu-cl/first-principles-dl), `make reproduce-p4`.

## The decomposition, measured

Polynomial regression of sin(pi x) on [-1, 1], Gaussian noise with standard deviation 0.3 (so the noise floor is 0.09), n = 30 training points, degrees 0 to 15. With a generator I control I draw 1000 fresh training sets per degree, fit each, and compute bias squared, variance and the directly measured test MSE on a fixed grid of 201 points. The identity test MSE = bias^2 + variance + noise has to hold, and it does: across all 16 degrees the sum is within 0.2% of the measured test MSE (test_decomposition_identity_holds). Every later claim rests on that, so it was the first thing I checked.

## The non-monotone variance

Here are the first six degrees at n = 30, no regularisation, 1000 draws.

| degree | bias^2 | variance | test MSE |
|---|---|---|---|
| 0 | 0.498 | 0.019 | 0.607 |
| 1 | 0.200 | 0.022 | 0.311 |
| 2 | 0.201 | 0.047 | 0.338 |
| 3 | 0.005 | 0.018 | 0.112 |
| 4 | 0.005 | 0.036 | 0.131 |
| 5 | 0.000 | 0.057 | 0.147 |

Variance at degree 2 is 0.047; at degree 3 it is 0.018, less than half. The textbook story says variance only goes up with capacity, and I believed it going in. What actually happens is that a quadratic cannot fit an odd function, so it fits the noise instead, and which noise it fits depends on where the 30 points landed. The cubic has a term that matches the target, so its fit depends less on the particular sample. A model with the right shape moves less when the data moves, even with more parameters. The best degree is 3, test MSE 0.112, against a noise floor of 0.09.

From degree 6 the classical story takes over: variance 0.23 at degree 6, 0.70 at 7, 5.5 at 8, and 270 million at degree 15, where a 16-parameter polynomial through 30 noisy points goes wherever it likes between them. Ridge with lambda 0.001 holds degree 15 to 0.24.

![Bias squared, variance and total error against polynomial degree at n = 30](p4_bias_variance.png)
*Figure 1. Bias squared, variance, measured test MSE and their sum against degree, n = 30, 1000 Monte Carlo draws. Left: no regularisation. Right: ridge, lambda 0.001.*

## Double descent in closed form

Now walk off the right edge. The cleanest model is random ReLU features plus least squares: fix a random matrix W, map x to relu(x W) with p features, fit a linear readout. Below p = n the solution is unique. Above it there are infinitely many interpolators and I take the minimum-norm one, which is what numpy's lstsq returns. Sweep p through n.

Synthetic task: 10-dimensional Gaussian inputs, target sin(3 x dot w) plus noise 0.3, n = 100, 2000 test points, 10 feature draws per p.

| p | 5 | 50 | 90 | 100 | 110 | 150 | 500 | 3000 |
|---|---|---|---|---|---|---|---|---|
| test MSE | 0.62 | 1.22 | 7.2 | 737 | 9.6 | 2.6 | 1.65 | 1.56 |
| norm of coefficients | 0.8 | 29 | 182 | 1705 | 205 | 99 | 60 | 53 |

Test error 0.62 at p = 5, 737 at p = n = 100, back to 1.56 at p = 3000; training error is zero for every p from 100 up. The coefficient norm follows the same curve, 0.8 to 1705 and back to 53. At p = n there is exactly one interpolating solution and it is enormous; past p = n the minimum-norm solution has room to be small again. The spike in test error is a spike in the norm. Ridge with lambda 0.001 caps the peak at 1.95 and lambda 0.1 removes it (0.72 everywhere above p = 50).

On this task the second descent never gets back to the first: the far right of the curve, 1.56, is two and a half times worse than p = 5 at 0.62. Belkin et al.'s claim is that the curve keeps going down after the spike, and it does. Whether it goes below the classical minimum is a property of the problem.

![Test error and coefficient norm against the number of random features, synthetic and MNIST](p4_double_descent.png)
*Figure 2. Left: test MSE against p on the synthetic task, n = 100, three ridge values. Middle: norm of the fitted coefficients. Right: the same sweep on MNIST, n = 1000. Vertical dotted line at p = n.*

## Why gradient descent lands on the minimum-norm solution

UDL 9.2: start gradient descent from zero on an underdetermined least-squares problem and every update is a combination of the rows of the feature matrix, so the iterate stays in the row space, and the only interpolating solution there is the minimum-norm one. Two tests, test_min_norm_matches_pinv_and_ridge_limit and test_min_norm_is_smallest_interpolator, pin that down for my implementation. The implicit regulariser is the optimiser, which is why the closed-form curve is a fair stand-in for training a network.

## The same curve on MNIST

Same random ReLU features, n = 1000 MNIST images, one-hot targets, 2000 test images, 3 feature draws per p. Test MSE 0.047 at p = 250, 130 at p = n = 1000, 0.026 at p = 8000. Here the second descent wins: 0.026 is below the best classical point, 0.047. The coefficient norm spikes from 2 to 881 at p = n and settles at 9.8. Ridge with lambda 0.01 flattens the spike to 0.147 and lands in the same place. Same mechanism, opposite answer, and the only thing that changed is the data.

## Rethinking generalization, on a CPU

Zhang et al. (2017) showed that standard networks fit random labels. I ran it on 2000 MNIST images with a 784-512-512-10 MLP, Adam at 1e-3, 100 epochs, measuring epochs to 99.9% training accuracy and test accuracy against the true labels.

| training labels | epochs to 99.9% train accuracy | test accuracy, true labels |
|---|---|---|
| true | 11 | 92.2% |
| 20% corrupted | 31 | 80.6% |
| 50% corrupted | 36 | 55.7% |
| 80% corrupted | 38 | 21.2% |
| 100% random | 35 | 1.2% |
| true labels, pixels shuffled by a fixed permutation | 11 | not measured, no clean test set exists |
| true labels, pixels replaced by noise | 11 | same |

The network memorised 2000 random labels in 35 epochs against 11 for the true labels, and hit 100% training accuracy in every row. That is Zhang et al.'s result on a CPU in under two minutes: capacity is enough to fit anything, so capacity alone cannot explain generalisation on the real labels. Two things I did not expect. First, the slowdown is not proportional to the corruption: 20% already costs 20 extra epochs and 100% costs only 4 more than that. Once there is noise to memorise the time goes on the noise, however much of it there is. Second, test accuracy on random labels is 1.2%, below the 10% of a coin flip over ten classes. That is not noise. Same-digit MNIST images look alike, so a test 7 lands near training 7s that were all labelled something other than 7, and the network is confidently wrong in a way anti-correlated with the truth. It could only do that by learning the visual structure. The right panel of Figure 3 shows the same on the partial rows: at 20% and 50% the test accuracy is above the straight line from clean to chance, at 80% and 100% below it.

![Training curves for each condition, and test accuracy against the corrupted fraction](p4_random_labels.png)
*Figure 3. Left: training accuracy per epoch for every condition, 2000 MNIST images, 784-512-512-10 MLP. Right: test accuracy on the true labels against the fraction of corrupted training labels, with the straight line to chance for comparison.*

## Counterpoint

Wilson (2025) argues none of this is mysterious once you think in soft inductive biases: prefer simple solutions, allow complex ones when the data demands it. The minimum-norm readout is exactly that. My synthetic task pushes back a little: a soft bias toward small norm still lost to the small model there, so the bias has to match the problem, not just be present.

## Reproduce it

`make reproduce-p4` runs the three scripts. On my AMD EPYC Rome box (4 cores, no GPU) the bias-variance sweep took 5 s, double descent 52 s including the MNIST part, and the random-labels run 101 s. Numbers in figures/p4_bias_variance.json, figures/p4_double_descent.json and figures/p4_random_labels.json.

## Credits

FCV chapter 11; UDL chapters 8 and 9; Belkin et al. (2019); Hastie et al. (2022); Zhang et al. (2017); Wilson (2025). Course: MITx Deep Learning (1x). Figures mine.
