---
title: "Grokking on a laptop: weight decay, memorization and a Fourier progress measure"
slug: grokking-on-a-laptop
tags: [Deep Learning, First Principles]
excerpt: "A small MLP memorises modular addition in 100 steps and generalises 3900 steps later. Remove weight decay and it never does. A Fourier measure on the embeddings moves before the test accuracy does."
feature_image: p5_grokking.png
series: First Principles, part 5 of 5
---

## Motivation

This is the part of the series I wanted to get to from the start. Grokking, from Power et al. (2022), is the observation that on small algorithmic tasks a network can reach 100% training accuracy, sit there for thousands of steps with test accuracy at zero, and then suddenly generalise. It is the most direct demonstration I know that memorising and generalising are different things the same network does at different times, and it fits on a CPU. The question I wanted my own numbers on: does anything inside the network move during the plateau, before the test accuracy does?

The thesis: on addition mod 97, a small MLP memorises the training set by step 100 and generalises at step 4000, 3900 steps later. With weight decay set to zero it never generalises in 8000 steps. Test loss, the weight norm, and a Fourier measure on the embedding matrix all move during the plateau, and the Fourier measure starts rising at step 1500, about 650 steps before test accuracy leaves zero.

![Train and test accuracy, weight norm and Fourier energy fraction against step, with and without weight decay](p5_grokking.png)
*Figure 1. Left: train (dashed) and test (solid) accuracy against step, log scale, weight decay 1.0 and 0. Middle: L2 norm of all weights. Right: fraction of the embedding matrix's energy in its top five frequencies.*

Code: [nnamu-cl/first-principles-dl](https://github.com/nnamu-cl/first-principles-dl), `make reproduce-p5`.

## Regularisation from scratch

Before the main experiment I wrote the standard regularisers from their definitions: inverted dropout, L2 and decoupled weight decay inside my own Adam, early stopping, label smoothing, a shift augmentation. The one worth stating in words: L2 and weight decay are the same thing for SGD and different things for Adam. With SGD, adding lambda w to the gradient and multiplying w by (1 minus lr lambda) are the same update. With Adam the L2 term goes through the second-moment normalisation and the decay does not. My Adam with L2 matches torch.optim.Adam(weight_decay=...) to 1e-6, my decoupled version matches AdamW to 1e-6, and test_l2_equals_wd_for_sgd_but_not_for_adam shows the two diverge under Adam by more than 1e-3. This matters below because the grokking optimiser is AdamW: "weight decay 1.0" means the decoupled kind.

## A fair regulariser comparison

Which regularisers help on a small dataset, once you control for the usual sloppiness? 1000 MNIST training images, a 784-512-512-10 MLP, 60 epochs for every method, each method's hyperparameter picked on a 5000-image validation split from the training set (never on test), then the chosen setting re-run over 3 seeds on the full 10000-image test set with a bootstrap 95% CI on the mean.

| regulariser | chosen setting | test accuracy, mean of 3 seeds | 95% CI | outside the no-regulariser CI? |
|---|---|---|---|---|
| none | | 90.04% | 89.81 to 90.22 | |
| L2 inside Adam | 1e-4 | 89.76% | 89.53 to 90.02 | no |
| weight decay (AdamW) | 1.0 | 90.17% | 90.04 to 90.34 | no |
| dropout | p = 0.5 | 90.61% | 90.51 to 90.75 | yes, +0.6 |
| early stopping | patience 5 | 89.79% | 89.64 to 89.90 | no |
| shift augmentation | 1 pixel | 94.18% | 94.06 to 94.26 | yes, +4.1 |
| label smoothing | 0.1 | 91.29% | 91.07 to 91.43 | yes, +1.3 |
| ensemble of 5 unregularised nets | | 90.18% | 90.08 to 90.24 | no |

Three of the eight are outside the noise, and the ranking surprised me. A one-pixel random shift is worth 4.1 points, more than everything else combined. Label smoothing is worth 1.3 and dropout 0.6. L2, decoupled weight decay, early stopping and even a five-model ensemble are within a few tenths of the unregularised 90.0% with overlapping intervals. I expected weight decay and the ensemble to show up clearly; on 1000 images with 60 epochs of Adam they do not. The method that encodes something true about the data (a shifted digit is the same digit) beats every method that only constrains the weights. Hyperparameters were selected on seed 0 only and the CIs are over 3 seeds, so treat the small gaps as suggestive and the 4-point one as real.

![Test accuracy per regulariser with 95% bootstrap CIs](p5_regularizers.png)
*Figure 2. MNIST test accuracy per method, n = 1000 training images, 3 seeds, 95% bootstrap CI; the dotted line is the unregularised mean.*

## The grokking setup

Task: (a + b) mod 97, all 9409 pairs, 40% for training and 60% for test. Model: a 128-dimensional embedding per token, the two embeddings concatenated into one ReLU layer of 512 units, then a linear layer to 97 outputs. Optimiser: AdamW, learning rate 1e-3, betas (0.9, 0.98), full batch, 8000 steps, evaluated every 50 steps. Two runs, identical except weight decay 1.0 against 0. Seed 0. Everything is in scripts/p5_grokking.py.

## The result and the control

With weight decay 1.0: training accuracy is 100% at step 100, where test accuracy is 0.0%. It stays at zero through step 1000 (0.05%) and step 1500 (0.4%). At step 2000 it is 3.2%, at 2500 17.8%, at 3000 48.6%, at 3500 79.6%, and it crosses 95% at step 4000 (95.7%). By step 5000 it is 100% and stays there. The weight norm over the same run goes from 113 at initialisation to 114 at step 100, then falls through the plateau: 98 at step 800, 90 at 2000, 79 at 4000, 68 at 8000. The network is getting smaller the whole time it looks stuck.

With weight decay 0: training accuracy is 100% at step 100 as before. Test accuracy never leaves zero; after step 100 the largest value it reaches in 8000 steps is 0.07% (chance is 1.03%). The weight norm goes the other way, 113 to 125 at step 100, 150 at 2000, 182 at 4000, 224 at 8000. The test loss climbs the whole way, from 4.6 at initialisation to 49 at step 8000: the memorising solution keeps getting more confident about wrong answers. Weight decay is not a nicety here; it is the difference between a network that generalises and one that never will.

## Looking inside

Nanda et al. (2023) reverse-engineered the generalising solution on this task: the embeddings become sparse in the Fourier basis, a handful of frequencies carry the answer. So at every evaluation I took the DFT of the embedding matrix along the token axis and recorded the fraction of its energy (excluding the mean) in the top five frequencies. At initialisation that is 0.117 for both runs, close to the 5 out of 48 of a flat spectrum.

With weight decay 1.0 it is 0.117 at step 0, 0.124 at step 800, 0.138 at 1500, 0.153 at 2000, 0.189 at 3000, 0.234 at 4000 and 0.425 at 8000. With weight decay 0 it is 0.117 at step 0 and 0.124 at step 8000; it never moves. The right panel of Figure 1 is those two curves. It keeps rising after test accuracy has saturated, so what the measure tracks is the structure of the solution, not the accuracy.

## Is it a progress measure?

The claim in Nanda et al. is that the Fourier structure grows during the plateau, before the accuracy jumps. That is a claim about the ordering of events, so here is my ordering, from the same run, with "test accuracy leaves zero" defined as the first evaluation above 5%.

| event | step |
|---|---|
| training accuracy reaches 100% | 100 |
| test loss peaks and starts falling | 800 |
| Fourier fraction has risen 0.02 above its initial value | 1500 |
| test accuracy above 5% | 2150 |
| test accuracy above 50% | 3050 |
| test accuracy above 95% | 4000 |

The Fourier measure leads test accuracy by about 650 steps on the 5% definition and by 2500 on the 95% one. But the test loss leads both: it peaks at 12.5 at step 800 and is already falling when the Fourier fraction moves. So the honest ranking is test loss, then Fourier structure, then test accuracy. The Fourier measure is a progress measure in the sense that matters, it moves before the thing you care about, but on this run the plain test loss moved earlier and is free. Where the Fourier measure wins is interpretability: a falling test loss says something is happening, the Fourier fraction says what.

Side note: I expected the Fourier fraction to be close to 1 by the end, because the published circuits use three to five frequencies. At 8000 steps it is 0.42 and still climbing. Either the MLP solution is less sparse than the transformer one, or it needs longer, and I have not run long enough to say which.

## Training-fraction sweep

The script takes `--fracs 0.3 0.4 0.5` to sweep the fraction of pairs seen in training. I ran only 0.4 for this post, since the two runs above already took 12 min 55 s on this box. The delay-against-fraction curve is not measured yet, so I am not quoting it.

## Limits

One task, one architecture, one seed. A second seed is the first thing I would run, then other operations, the fraction sweep, and a transformer in place of the MLP to see whether the Fourier fraction reaches the sparsity Nanda et al. report.

## Reproduce it

`make reproduce-p5` runs both scripts. On my AMD EPYC Rome box (4 cores, no GPU, with another experiment running alongside) the grokking script took 12 min 55 s for the two 8000-step runs and the regulariser comparison took 4 min 33 s. Numbers in figures/p5_grokking.json (every logged step: train_acc, test_acc, test_loss, weight_norm, fourier_frac, plus memorized_at, generalized_at, fourier_rise_at) and figures/p5_regularizers.json.

## Credits

UDL chapters 9 and 20; Power et al. (2022) on grokking; Nanda et al. (2023) on progress measures; Gromov (2023) on grokking in two-layer MLPs; Loshchilov and Hutter (2019) on decoupled weight decay. Course: MITx Deep Learning (1x). Figures mine.
