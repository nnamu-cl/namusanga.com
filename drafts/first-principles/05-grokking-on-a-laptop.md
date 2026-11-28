---
title: "Grokking on a laptop: weight decay, memorization and a Fourier progress measure"
slug: grokking-on-a-laptop
status: draft
tags: [Deep Learning, First Principles, Interpretability]
excerpt: "A small MLP memorises modular addition in a hundred steps and generalises thousands of steps later. Remove weight decay and it never does. A Fourier measure on the embeddings moves before the test accuracy does."
feature_image: p5_grokking.png
series: First Principles, part 5 of 5 (flagship)
---

**Thesis.** On modular addition, a small MLP memorises the training set in about [MEASURE 100] steps and
generalises about [MEASURE 3,900] steps later. Remove weight decay and it never generalises in [MEASURE 8,000]
steps. Test loss, weight norm and a Fourier measure on the embedding matrix all move during the plateau,
before test accuracy does.

{% figure p5_grokking.png | Figure 1 | Train and test accuracy against step, weight decay 1.0 (left) and 0 (right). %}

Code: [nnamu-cl/first-principles-dl](https://github.com/nnamu-cl/first-principles-dl), `make reproduce-p5`.
Laptop CPU; the full grokking run takes [MEASURE] minutes.

## 1. Regularisation from scratch

Dropout, L2 and decoupled weight decay, early stopping, label smoothing, each implemented from the definition.
The one worth stating: L2 and weight decay are the same thing for SGD and different things for Adam. My Adam
with L2 matches `torch.optim.Adam(weight_decay=...)` to [MEASURE 1e-6] and my decoupled version matches
`AdamW`; the test `test_l2_equals_wd_for_sgd_but_not_for_adam` shows the two diverge under Adam.

## 2. A fair regulariser comparison

1,000 MNIST images, equal budgets, hyperparameters chosen on validation, [MEASURE] seeds, confidence intervals.
Which regularisers are actually outside the noise?

| regulariser | test accuracy, mean and CI | outside the no-regulariser CI? |
|---|---|---|
| none | [MEASURE] | |
| dropout | [MEASURE] | [MEASURE] |
| weight decay | [MEASURE] | [MEASURE] |
| early stopping | [MEASURE] | [MEASURE] |
| label smoothing | [MEASURE] | [MEASURE] |

## 3. The grokking setup

Task: a + b mod p with p = [MEASURE]. Model: embeddings, one hidden layer of [MEASURE], output layer. Optimiser:
AdamW, learning rate [MEASURE], weight decay 1.0, training fraction [MEASURE]. Every hyperparameter is in
`scripts/p5_grokking.py`.

## 4. The result and the control

Memorised by step [MEASURE 100]. Test accuracy flat near zero until step [MEASURE 4,000], then above 95%. With
weight decay 0: test accuracy stays near zero through [MEASURE 8,000] steps. The weight norm falls through the
plateau in the first run and does not in the second.

{% figure p5_grokking_norm.png | Figure 2 | Weight norm and test loss during the plateau. %}

## 5. Looking inside

Take the DFT of the embedding matrix along the token axis and track the energy in the top five frequencies.
It goes from [MEASURE 0.12] at initialisation to [MEASURE 0.15] by step 2,000, when test accuracy is still
[MEASURE 3]%, to [MEASURE 0.44] at 8,000. With weight decay 0 it stays flat. The frequencies that win are
[MEASURE].

{% figure p5_fourier.png | Figure 3 | Top-5 Fourier energy fraction of the embeddings over training, both runs. %}

## 6. Is it a progress measure?

Compare the step where the Fourier fraction starts to rise with the steps where test loss and test accuracy
move. [DRAFT: the three step numbers and the ordering. If the Fourier measure does not lead, say so.]

## 7. Training-fraction sweep

Delay to generalisation against the fraction of pairs seen in training: [MEASURE table]. [DRAFT: the shape.]

## 8. Limits

One task, one architecture, one seed family. What would make this a real claim: more seeds, other operations,
a transformer, and a check against Nanda et al.'s circuit account.

## Claims and evidence

| claim | evidence |
|---|---|
| memorised by about [MEASURE 100] steps, test above 95% at about [MEASURE 4k] (weight decay 1.0) | `figures/p5_grokking.json` (memorized_at, generalized_at) |
| weight decay 0: test accuracy near 0 through 8k steps | same |
| Fourier top-5 fraction [MEASURE 0.12] to [MEASURE 0.15] by step 2k to [MEASURE 0.44] at 8k; flat at weight decay 0 | same (`fourier_frac`) |
| Adam with L2 is not AdamW | `test_l2_equals_wd_for_sgd_but_not_for_adam` |
| regulariser [MEASURE] beats none outside seed CIs | `figures/p5_regularizers.json` |

## Reproduce

`make reproduce-p5`. CPU: [MEASURE], wall-clock [MEASURE].

## Credits

UDL ch. 9 and 20; Power et al. (2022) on grokking; Nanda et al. (2023) on progress measures; Loshchilov and
Hutter (2019) on decoupled weight decay. Course: MITx Deep Learning (1x).
