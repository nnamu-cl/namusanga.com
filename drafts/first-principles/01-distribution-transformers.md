---
title: "Width-2 networks cannot untangle circles: neural nets as distribution transformers"
slug: width-2-networks-cannot-untangle-circles
tags: [Deep Learning, First Principles]
excerpt: "A neural network is a sequence of maps that move the data around until the classes are linearly separable. Width caps which moves are possible, and you can watch a width-2 net fail at it."
feature_image: p1_layers_circles_w2.png
series: First Principles, part 1 of 5
---

## Motivation

I am working through the MITx Deep Learning (1x) course alongside two books, Foundations of Computer Vision (FCV, Torralba, Isola and Freeman) and Understanding Deep Learning (UDL, Prince). The rule I set myself for this series is simple: every claim the books make that can be measured on a CPU, I measure, and if the number disagrees with the book or with my own expectation I write down what happened instead. The code for all five parts is in one repo, [nnamu-cl/first-principles-dl](https://github.com/nnamu-cl/first-principles-dl), and every number below comes from a JSON file that repo writes.

This first part is about what a network is, before any theory of learning. The thesis: a neural network is a sequence of maps that move the data distribution until the classes are linearly separable, and the width of a layer caps which moves are possible. On two concentric circles, a width-2 tanh network stalled at 66.3% training accuracy. Width 3 and up got to 100%.

![Two concentric circles pushed through a width-2 tanh network, one panel per layer](p1_layers_circles_w2.png)
*Figure 1. Two concentric circles pushed through the six tanh layers of a width-2 network. Each panel is the data after one more layer. The rings stretch and fold but never come apart.*

## The building blocks

FCV 12.7 gives you the parts: a linear layer, a pointwise nonlinearity, an output layer and a loss. I wrote each one on raw tensors with the backward pass by hand and checked it against PyTorch. The thing the textbooks skip is that numerical stability is part of the specification, not a detail you add later. The textbook softplus, log(1 + exp(x)), is infinite at x = 10000 because exp overflows; the stable form, max(x, 0) + log(1 + exp(-|x|)), matches torch.nn.functional.softplus to 1e-12 in float64 on inputs from -10000 to 10000. There is a test for it, test_softplus_matches_and_is_stable, and the same pattern (subtract the max before you exponentiate) is what makes log-softmax and cross-entropy usable at all.

The other thing worth writing by hand once is the fused softmax plus cross-entropy backward. The gradient with respect to the logits is (p minus y) divided by the batch size, where p is the softmax and y the one-hot target. Once you have seen that you stop being afraid of the output layer; gradcheck against torch agrees to float64 precision.

## The perceptron, and a theorem you can test

The perceptron is the first learning algorithm in FCV 12.2 and it comes with a theorem. Novikoff's bound says that on linearly separable data with margin gamma, where every point has norm at most R, the perceptron makes at most (R / gamma)^2 mistakes before it converges. A theorem that is true is not the same as a theorem that is tight, so I measured how loose it is: 500 points in 10 dimensions, a planted separator with a known margin, 50 random presentation orders per margin.

| margin gamma | Novikoff bound | mean mistakes (50 orders) | worst order |
|---|---|---|---|
| 0.4 | 12.5 | 4.4 | 6 |
| 0.2 | 49.9 | 11.6 | 16 |
| 0.1 | 193.9 | 26.3 | 40 |
| 0.05 | 798.5 | 73.4 | 120 |
| 0.02 | 4976 | 196.5 | 302 |
| 0.01 | 19933 | 420.0 | 598 |

The bound is never violated, which is the point of a theorem. But it sits 2.8 times above the mean at the widest margin and 47 times above it at the narrowest, and even the worst of the 50 orders is 2 to 33 times below it. I expected the gap to be a constant factor; it is not. The bound scales like 1 / gamma^2 and the measured mistakes scale more like 1 / gamma, so the looseness grows as the problem gets harder. Funny enough, that makes the theorem most pessimistic exactly where you would most want it to be informative.

![Perceptron mistakes against the Novikoff bound across margins](p1_perceptron.png)
*Figure 2. Measured mistakes (mean and worst of 50 orderings) against the Novikoff bound, on a log-log scale. Both axes are decades.*

## XOR by hand

The perceptron cannot learn XOR, and the test test_perceptron_cannot_solve_xor runs it for 200 epochs on the four points to confirm that it never separates them. One hidden layer of two ReLU units fixes it: h1 = relu(x1 + x2), h2 = relu(x1 + x2 minus 1), output h1 minus 2 h2. On (1, 1) that is 2 minus 2 = 0, on (1, 0) or (0, 1) it is 1, on (0, 0) it is 0. Those weights are set by hand in xor_net, and the point is that no single linear boundary does the job, so the hidden layer is not optional. That is the smallest example of what the rest of this post is about.

## Networks as distribution transformers

This is the picture that made the rest of the course click for me, and it is the whole of FCV chapter 13. Each layer is a map from R^d to R^d. If d is 2 you can draw the data after every layer. So I trained a tanh MLP with six hidden layers of width 2 on 1000 points from two concentric circles (Adam, learning rate 0.01, 4000 steps, seed 0) and plotted the hidden activations layer by layer. That is Figure 1. The rings rotate, stretch and fold. They stay rings. Training accuracy ended at 66.3%.

Then I changed one number. With width 3 the same network reached 100% on the circles, and a width-32 ReLU net with three hidden layers reached 100%. The width-2 net is not undertrained; it is the wrong shape.

The same experiment on two interleaved spirals gives 72.6% at width 2 and 98.7% at width 3 (the wide ReLU net is again at 100%).

![Two interleaved spirals pushed through the layers of a width-2 tanh network](p1_layers_spirals_w2.png)
*Figure 3. The same six-layer, width-2 experiment on two interleaved spirals. Train accuracy 72.6%.*

## Why width 2 fails

Olah's 2014 argument is the clean version. A layer whose width equals the input dimension, with a bijective nonlinearity like tanh and a non-singular weight matrix, is a homeomorphism: a continuous deformation with a continuous inverse. Homeomorphisms preserve topology. A disc sitting inside a ring cannot be pulled out of it by any deformation of the plane; you need a third dimension to lift it through. Width 2 gives the network no spare dimension to move through. Width 3 does. The 66.3% against 100% above is that topological fact, measured. The network can still get partial credit by squashing most of one class into a corner, which is what the last panels of Figure 1 show, and that is where the 66% comes from.

Side note: the spirals are not a disc inside a ring, so the topology argument does not forbid width 2 from separating them in principle. It only says it is hard. The measured 72.6% says it is hard in practice too.

## Linear regions

A ReLU network is piecewise linear and the pieces are the activation patterns: which units are on and which are off. I counted the distinct patterns of the width-32 ReLU net on a 300 by 300 grid over [-1.2, 1.2]^2, before and after training. On circles: 1622 regions at initialisation and 1821 after training. On spirals: 1622 at initialisation and 1362 after training. I expected training to add regions in both cases, since more pieces means a more detailed function. It did on circles and it did the opposite on spirals, where the net ended up with fewer, larger pieces arranged along the spiral arms. The number of regions is not the resolution of the function; where the regions are matters more than how many there are. This sets up part 3, where the question becomes what gradient descent actually does with the pieces it has.

![Linear regions of the ReLU net on circles, before and after training, with the decision regions](p1_regions_circles.png)
*Figure 4. Left: activation-pattern regions of the width-32 ReLU net at initialisation (1622). Middle: after training (1821). Right: its decision regions, 100% train accuracy.*

## Reproduce it

Clone [nnamu-cl/first-principles-dl](https://github.com/nnamu-cl/first-principles-dl), install with `pip install -e ".[dev]"` (CPU torch is enough) and run `make reproduce-p1`. On my AMD EPYC Rome box, 4 cores and no GPU, the three scripts took 41 s wall-clock in total. The width-3 runs are `--width 3` on the same script, 23 s and 32 s. The numbers above are in figures/p1_circles_w2.json, figures/p1_circles_w3.json, figures/p1_spirals_w2.json, figures/p1_spirals_w3.json and figures/p1_perceptron.json, all seed 0.

## Credits

FCV (Torralba, Isola, Freeman) chapters 12 and 13; UDL (Prince) chapters 3 and 4; Olah, Neural Networks, Manifolds, and Topology (2014); Novikoff (1962). Course: MITx Deep Learning (1x). All figures are mine, straight out of matplotlib.
