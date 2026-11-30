# Sources for gpus.csv and gpu-reference-chart.png

Fetched 2026-11-30 (UTC) with curl; HTTP status shown is what was observed. Text was extracted with pdftotext or a tag stripper into ./fetched/*.txt.

Conventions: dense tensor rates only. Where a source prints a sparse figure (marked * or 'with sparsity') the cell holds half of it and is flagged derived. 'n/a' = feature or unit absent. 'n/p' = not published in any fetched source, left blank on purpose rather than guessed.

## Source list

| id | role | title | URL fetched | HTTP |
|---|---|---|---|---|
| S1 | primary | CUDA Programming Guide 5.1 Compute Capabilities (Tables 32-34: features, SM and memory limits per CC) | https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html | 200 |
| S2 | primary | CUDA C++ Programming Guide 12.9.2 PDF, Table 28 Technical Specifications per Compute Capability (has CC 7.0 column) | https://docs.nvidia.com/cuda/archive/12.9.2/pdf/CUDA_C_Programming_Guide.pdf | 200 |
| S3 | primary, mirror | NVIDIA H100 Tensor Core GPU Architecture whitepaper v1.02 (mirror at ece.lsu.edu; resources.nvidia.com link geo-redirected to nvidia.com/de-de) | https://www.ece.lsu.edu/gp/refs/gtc22-whitepaper-hopper.pdf | 200 |
| S4 | primary | NVIDIA A100 Tensor Core GPU Architecture whitepaper (GA100) | https://images.nvidia.com/aem-dam/en-zz/Solutions/data-center/nvidia-ampere-architecture-whitepaper.pdf | 200 |
| S5 | primary | NVIDIA Ampere GA102 GPU Architecture whitepaper v2 | https://www.nvidia.com/content/PDF/nvidia-ampere-ga-102-gpu-architecture-whitepaper-v2.pdf | 200 |
| S6 | primary | NVIDIA Ada GPU Architecture whitepaper (AD102, AD103, AD104, L40 appendices) | https://images.nvidia.com/aem-dam/Solutions/geforce/ada/nvidia-ada-gpu-architecture.pdf | 200 |
| S7 | primary | NVIDIA Turing Architecture whitepaper (TU102/TU104, Tesla T4) | https://images.nvidia.com/aem-dam/en-zz/Solutions/design-visualization/technologies/turing-architecture/NVIDIA-Turing-Architecture-Whitepaper.pdf | 200 |
| S8 | primary | NVIDIA Tesla V100 / Volta Architecture whitepaper | https://images.nvidia.com/content/volta-architecture/pdf/volta-architecture-whitepaper.pdf | 200 |
| S9 | primary | NVIDIA RTX Blackwell PRO GPU Architecture whitepaper v1.1 (GB202, RTX PRO 6000 Blackwell) | https://www.nvidia.cn/content/dam/en-zz/Solutions/design-visualization/quadro-product-literature/pdf/NVIDIA-RTX-Blackwell-PRO-GPU-Architecture-v1_1.pdf | 200 |
| S10 | primary | NVIDIA Blackwell datasheet (GB200 NVL72 / GB200 NVL4 / HGX B200, Individual Blackwell GPU Specifications table) | https://dam-cdn.nvd.orangelogic.com/AssetLink/01dyp27s6aj4e0483cs5goo15354m438.pdf | 200 |
| S11 | primary | CUDA Blackwell Tuning Guide 13.5 | https://docs.nvidia.com/cuda/blackwell-tuning-guide/index.html | 200 |
| S12 | primary | CUDA Hopper Tuning Guide | https://docs.nvidia.com/cuda/hopper-tuning-guide/index.html | 200 |
| S13 | primary | CUDA Ada Tuning Guide | https://docs.nvidia.com/cuda/ada-tuning-guide/index.html | 200 |
| S14 | primary | CUDA Ampere Tuning Guide | https://docs.nvidia.com/cuda/ampere-tuning-guide/index.html | 200 |
| S15 | primary | CUDA Turing Tuning Guide | https://docs.nvidia.com/cuda/turing-tuning-guide/index.html | 200 |
| S16 | primary | CUDA Volta Tuning Guide | https://docs.nvidia.com/cuda/volta-tuning-guide/index.html | 200 |
| S17 | primary | PTX ISA 9.5 (release notes + Target ISA Notes for wgmma, tcgen05, cp.async.bulk, mbarrier, clusters) | https://docs.nvidia.com/cuda/parallel-thread-execution/index.html | 200 |
| S18 | primary | NVIDIA H100 product page (spec table, sparse figures marked *) | https://www.nvidia.com/en-us/data-center/h100/ | 200 |
| S19 | primary, mirror | NVIDIA H100 Tensor Core GPU datasheet (SXM / PCIe / NVL columns; mirror at openzeka.com) | https://openzeka.com/wp-content/uploads/2023/12/h100-datasheet-1.pdf | 200 |
| S20 | primary | NVIDIA H100 PCIe GPU Product Brief PB-11133-001_v02 (clocks, board power, memory) | https://www.nvidia.com/content/dam/en-zz/Solutions/gtcs22/data-center/h100/PB-11133-001_v01.pdf | 200 |
| S21 | primary, mirror | NVIDIA H200 Tensor Core GPU datasheet (mirror at nor-tech.com) | https://nor-tech.com/wp-content/uploads/2025/09/H200-Datasheet-9-15-25.pdf | 200 |
| S22 | primary | NVIDIA A100 Tensor Core GPU datasheet (40/80GB PCIe and SXM) | https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/a100/pdf/nvidia-a100-datasheet-us-nvidia-1758950-r4-web.pdf | 200 |
| S23 | primary | NVIDIA A10 datasheet | https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/a10/pdf/a10-datasheet.pdf | 200 |
| S24 | primary | NVIDIA A10 Product Brief (clocks, board power) | https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/a10/pdf/A10-Product-Brief.pdf | 200 |
| S25 | primary | NVIDIA T4 Tensor Core GPU datasheet | https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/tesla-t4/t4-tensor-core-datasheet-951643.pdf | 200 |
| S26 | primary | NVIDIA V100 datasheet (PCIe / SXM2 columns) | https://images.nvidia.com/content/technologies/volta/pdf/volta-v100-datasheet-update-us-1165301-r5.pdf | 200 |
| S27 | primary | NVIDIA L4 Tensor Core GPU datasheet (NVIDIA DAM CDN) | https://dam-cdn.nvd.orangelogic.com/AssetLink/820ri71giuyi0of21d2jokm46e1l81wa.pdf | 200 |
| S28 | primary | NVIDIA L4 GPU Accelerator Product Brief PB-11316-001_v01 (clocks, board power) | https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/l4/PB-11316-001_v01.pdf | 200 |
| S29 | primary, mirror | NVIDIA L40S datasheet (mirror at pny.com) | https://www.pny.com/en-eu/File%20Library/Professional/DATASHEET/DATA%20CENTER%20CARDS/PNY-NVIDIA-L40S-Datasheet.pdf | 200 |
| S30 | primary | NVIDIA RTX PRO 6000 Blackwell Workstation Edition datasheet | https://www.nvidia.com/content/dam/en-zz/Solutions/design-visualization/quadro-product-literature/workstation-datasheet-blackwell-rtx-pro6000-x-nvidia-us-3519208-web.pdf | 200 |
| S31 | primary | AMD Instinct MI300X Accelerator data sheet | https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/data-sheets/amd-instinct-mi300x-data-sheet.pdf | 200 |
| S32 | primary | ROCm documentation: AMD GPU specifications table (gfx942 LDS, L2, VGPR file) | https://rocm.docs.amd.com/en/latest/reference/gpu-arch-specs.html (final URL: https://rocm.docs.amd.com/en/latest/reference/gpu-specs.html) | 200 |
| S33 | primary | NVIDIA developer page: CUDA GPUs - compute capability per product | https://developer.nvidia.com/cuda-gpus (final URL: https://developer.nvidia.com/cuda/gpus) | 200 |
| S34 | primary | NVIDIA GB200 NVL72 product page (NVLink 1.8 TB/s per GPU) | https://www.nvidia.com/en-us/data-center/gb200-nvl72/ | 200 |
| S35 | secondary | Chips and Cheese: Nvidia's B200 (cites NVIDIA Hot Chips 2024 talk: 148 SMs, 126 MB L2, TMEM) | https://chipsandcheese.com/p/nvidias-b200-keeping-the-cuda-juggernaut | 200 |
| S36 | primary | NVIDIA GeForce RTX 4090 product page | https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4090/ | 200 |
| S37 | primary | NVIDIA A10 product page (dense | sparse tensor table) | https://www.nvidia.com/en-us/data-center/products/a10-gpu/ | 200 |
| S38 | primary | NVIDIA T4 product page | https://www.nvidia.com/en-us/data-center/tesla-t4/ | 200 |
| S39 | primary | NVIDIA H200 product page | https://www.nvidia.com/en-us/data-center/h200/ | 200 |
| S40 | primary | NVIDIA L40S product page | https://www.nvidia.com/en-us/data-center/l40s/ | 200 |
| S41 | primary | NVIDIA L4 product page | https://www.nvidia.com/en-us/data-center/l4/ | 200 |
| S42 | primary | NVIDIA A100 product page | https://www.nvidia.com/en-us/data-center/a100/ | 200 |

Not usable: resources.nvidia.com datasheet/whitepaper links (H100, H200, L4, L40S, Hopper WP) returned HTTP 200 but geo-redirected to https://www.nvidia.com/de-de/ with no PDF; NVIDIA-hosted mirrors or the NVIDIA DAM CDN were used instead and marked 'mirror'. TechPowerUp GPU database pages (15 URLs) returned a JavaScript bot wall over curl and HTTP 403 in a headless browser, so no TechPowerUp number appears anywhere in the chart. The NVIDIA Blackwell Architecture Technical Brief PDF mirror (aspsys.com) is an image-only PDF (no text layer), not used.

## Per-cell provenance

Format: `column: value [source ids]`; `(derived: how)` marks cells computed rather than quoted; `(note: ...)` records source disagreements or caveats.

### V100 SXM2

Row note: BF16 column holds the FP16 tensor rate (no BF16 on Volta).

- Architecture (die): Volta (GV100) [S8]
- Compute capability / sm_XX: 7.0 / sm_70 [S3,S17]
- Arch-specific 'a' target: none [S17]
- SM count: 80 [S8]
- FP32 CUDA cores per SM: 64 [S8]
- Tensor core generation (per SM): 1st (8/SM) [S8]
- Max threads per SM: 2048 [S2,S3]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S2,S3]
- Shared memory per SM, max configurable (KB): 96 [S2,S3,S8]
- Shared memory per block, max opt-in (KB): 96 [S2]
- Combined L1 + shared memory per SM (KB): 128 [S16]
- L2 cache (MB): 6 [S8]
- DERIVED: L2 KB per SM: 77 (derived: L2 MB x 1024 / SM count)
- Memory type and size: HBM2 16/32 GB [S8,S26]
- Memory bandwidth (GB/s): 900 [S8,S26]
- FP32 non-tensor (TFLOP/s): 15.7 [S8]
- FP64 non-tensor (TFLOP/s): 7.8 [S8]
- FP64 tensor (TFLOP/s): n/a [S8] (note: no FP64 tensor core before Ampere)
- TF32 tensor dense (TFLOP/s): n/a [S4] (note: TF32 introduced in A100)
- FP16/BF16 tensor dense (TFLOP/s): 125 [S8] (note: FP16 only; no BF16 tensor on Volta)
- FP8 tensor dense (TFLOP/s): n/a [S17]
- FP4/FP6 tensor dense (TFLOP/s): n/a
- Boost clock (MHz): 1530 [S8]
- TDP / board power (W): 300 [S8]
- NVLink bandwidth (GB/s, bidirectional): 300 [S26,S14]
- PCIe generation: Gen3 [S26]
- cp.async (HW memcpy_async): no [S1]
- mbarrier (HW split arrive/wait, tx-count): no [S1]
- FP8 tensor cores: no [S1,S17]
- Thread block clusters / DSMEM: no [S1]
- TMA (cp.async.bulk.tensor): no [S1]
- wgmma (warpgroup MMA): no [S17]
- tcgen05 / TMEM: no [S17]
- Typical peak-GEMM pipeline pattern: mma.sync (HMMA m8n8k4) from registers; loads via LDG then STS, register double-buffering [S17]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 139 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 1.56 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 139: square GEMM needs N > ~400 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### T4

- Architecture (die): Turing (TU104) [S7]
- Compute capability / sm_XX: 7.5 / sm_75 [S33,S17]
- Arch-specific 'a' target: none [S17]
- SM count: 40 [S7] (derived: 2560 CUDA cores / 64 per SM (Turing WP states 2560 cores, 320 tensor cores for T4))
- FP32 CUDA cores per SM: 64 [S7]
- Tensor core generation (per SM): 2nd (8/SM) [S7]
- Max threads per SM: 1024 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1]
- Shared memory per SM, max configurable (KB): 64 [S1,S15]
- Shared memory per block, max opt-in (KB): 64 [S1]
- Combined L1 + shared memory per SM (KB): 96 [S15,S7]
- L2 cache (MB): 4 [S7] (note: TU104 L2 4096 KB)
- DERIVED: L2 KB per SM: 102 (derived: L2 MB x 1024 / SM count)
- Memory type and size: GDDR6 16 GB [S25]
- Memory bandwidth (GB/s): 300 [S25] (note: datasheet 300 GB/s; T4 product page says 320+ GB/s; Turing WP says 320 GB/s)
- FP32 non-tensor (TFLOP/s): 8.1 [S25]
- FP64 non-tensor (TFLOP/s): 0.25 [S1,S25] (derived: FP32:FP64 = 32:1 for CC 7.5 (Table 33))
- FP64 tensor (TFLOP/s): n/a
- TF32 tensor dense (TFLOP/s): n/a
- FP16/BF16 tensor dense (TFLOP/s): 65 [S25] (note: FP16 tensor only)
- FP8 tensor dense (TFLOP/s): n/a
- FP4/FP6 tensor dense (TFLOP/s): n/a
- Boost clock (MHz): n/p (note: not in fetched NVIDIA docs; TechPowerUp returned HTTP 403)
- TDP / board power (W): 70 [S25,S7]
- NVLink bandwidth (GB/s, bidirectional): n/a [S25]
- PCIe generation: Gen3 x16 [S25]
- cp.async (HW memcpy_async): no [S1]
- mbarrier (HW split arrive/wait, tx-count): no [S1]
- FP8 tensor cores: no [S1]
- Thread block clusters / DSMEM: no [S1]
- TMA (cp.async.bulk.tensor): no [S1]
- wgmma (warpgroup MMA): no [S17]
- tcgen05 / TMEM: no [S17]
- Typical peak-GEMM pipeline pattern: ldmatrix + mma.sync m16n8k8/m16n8k16, register double-buffering; INT8 tensor fast path [S17]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 217 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 1.62 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 217: square GEMM needs N > ~600 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### A100 SXM 80GB

- Architecture (die): Ampere (GA100) [S4]
- Compute capability / sm_XX: 8.0 / sm_80 [S33,S17]
- Arch-specific 'a' target: none [S17]
- SM count: 108 [S4]
- FP32 CUDA cores per SM: 64 [S4]
- Tensor core generation (per SM): 3rd (4/SM) [S4]
- Max threads per SM: 2048 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1]
- Shared memory per SM, max configurable (KB): 164 [S1,S14]
- Shared memory per block, max opt-in (KB): 163 [S1,S14]
- Combined L1 + shared memory per SM (KB): 192 [S14]
- L2 cache (MB): 40 [S4,S14]
- DERIVED: L2 KB per SM: 379 (derived: L2 MB x 1024 / SM count)
- Memory type and size: HBM2e 80 GB [S22]
- Memory bandwidth (GB/s): 2039 [S22]
- FP32 non-tensor (TFLOP/s): 19.5 [S4,S22]
- FP64 non-tensor (TFLOP/s): 9.7 [S4]
- FP64 tensor (TFLOP/s): 19.5 [S4]
- TF32 tensor dense (TFLOP/s): 156 [S4,S22]
- FP16/BF16 tensor dense (TFLOP/s): 312 [S4,S22]
- FP8 tensor dense (TFLOP/s): n/a [S17]
- FP4/FP6 tensor dense (TFLOP/s): n/a
- Boost clock (MHz): 1410 [S4]
- TDP / board power (W): 400 [S22,S4]
- NVLink bandwidth (GB/s, bidirectional): 600 [S22,S4]
- PCIe generation: Gen4 [S22]
- cp.async (HW memcpy_async): yes [S1,S14]
- mbarrier (HW split arrive/wait, tx-count): yes (no tx-count) [S1,S17]
- FP8 tensor cores: no [S17]
- Thread block clusters / DSMEM: no [S1]
- TMA (cp.async.bulk.tensor): no [S1]
- wgmma (warpgroup MMA): no [S17]
- tcgen05 / TMEM: no [S17]
- Typical peak-GEMM pipeline pattern: multistage cp.async (LDGSTS) pipeline, ldmatrix, mma.sync m16n8k16; all warps load + compute [S14,S17]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 153 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 2.89 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 153: square GEMM needs N > ~500 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### A10

- Architecture (die): Ampere (GA102) [S23]
- Compute capability / sm_XX: 8.6 / sm_86 [S33]
- Arch-specific 'a' target: none [S17]
- SM count: 72 [S23,S24,S5] (derived: datasheet: 72 RT cores = 1 per SM on GA10x; 31.2 TFLOPS / (2 x 128 x 1.695 GHz) = 71.9)
- FP32 CUDA cores per SM: 128 [S5]
- Tensor core generation (per SM): 3rd (4/SM) [S5]
- Max threads per SM: 1536 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1]
- Shared memory per SM, max configurable (KB): 100 [S1,S14]
- Shared memory per block, max opt-in (KB): 99 [S1]
- Combined L1 + shared memory per SM (KB): 128 [S5,S14]
- L2 cache (MB): n/p [S5] (note: GA102 full die 6144 KB; A10 L2 not stated in fetched NVIDIA docs)
- DERIVED: L2 KB per SM: n/p (derived: L2 MB x 1024 / SM count)
- Memory type and size: GDDR6 24 GB [S23]
- Memory bandwidth (GB/s): 600 [S23]
- FP32 non-tensor (TFLOP/s): 31.2 [S23]
- FP64 non-tensor (TFLOP/s): 0.49 [S1] (derived: 64:1 FP32:FP64 for CC 8.6)
- FP64 tensor (TFLOP/s): n/a
- TF32 tensor dense (TFLOP/s): 62.5 [S37] (note: page quotes 62.5 | 125 sparse)
- FP16/BF16 tensor dense (TFLOP/s): 125 [S37] (note: page quotes 125 | 250 sparse)
- FP8 tensor dense (TFLOP/s): n/a
- FP4/FP6 tensor dense (TFLOP/s): n/a
- Boost clock (MHz): 1695 [S24]
- TDP / board power (W): 150 [S23,S24]
- NVLink bandwidth (GB/s, bidirectional): n/a [S23]
- PCIe generation: Gen4 [S23,S24]
- cp.async (HW memcpy_async): yes [S1]
- mbarrier (HW split arrive/wait, tx-count): yes (no tx-count) [S1]
- FP8 tensor cores: no [S17]
- Thread block clusters / DSMEM: no [S1]
- TMA (cp.async.bulk.tensor): no [S1]
- wgmma (warpgroup MMA): no [S17]
- tcgen05 / TMEM: no [S17]
- Typical peak-GEMM pipeline pattern: same as A100: cp.async multistage + mma.sync; smaller smem (100 KB) limits tile depth [S14]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 208 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 1.74 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 208: square GEMM needs N > ~600 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### L4

Row note: Nicholas current GPU. Very high ridge point: 300 GB/s GDDR6 vs 121 dense BF16 TFLOP/s.

- Architecture (die): Ada (AD104) [S27,S6]
- Compute capability / sm_XX: 8.9 / sm_89 [S33,S17]
- Arch-specific 'a' target: none [S17]
- SM count: 58 [S27,S28] (derived: 30.3 TFLOPS / (2 x 128 x 2.040 GHz) = 58.0 SMs; NVIDIA L4 docs do not print SM count)
- FP32 CUDA cores per SM: 128 [S6]
- Tensor core generation (per SM): 4th (4/SM) [S27,S6]
- Max threads per SM: 1536 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1,S13]
- Shared memory per SM, max configurable (KB): 100 [S1,S13]
- Shared memory per block, max opt-in (KB): 99 [S1,S13]
- Combined L1 + shared memory per SM (KB): 128 [S13]
- L2 cache (MB): n/p [S6] (note: AD104 full die 49152 KB (48 MB); L4 L2 not stated in fetched NVIDIA docs)
- DERIVED: L2 KB per SM: n/p (derived: L2 MB x 1024 / SM count)
- Memory type and size: GDDR6 24 GB [S27,S28]
- Memory bandwidth (GB/s): 300 [S27,S28]
- FP32 non-tensor (TFLOP/s): 30.3 [S27]
- FP64 non-tensor (TFLOP/s): 0.47 [S1] (derived: 64:1 FP32:FP64 for CC 8.9)
- FP64 tensor (TFLOP/s): n/a
- TF32 tensor dense (TFLOP/s): 60 [S27] (derived: datasheet quotes 120 with sparsity; halved)
- FP16/BF16 tensor dense (TFLOP/s): 121 [S27] (derived: datasheet quotes 242 with sparsity; halved)
- FP8 tensor dense (TFLOP/s): 242.5 [S27] (derived: datasheet quotes 485 with sparsity; halved)
- FP4/FP6 tensor dense (TFLOP/s): n/a
- Boost clock (MHz): 2040 [S28]
- TDP / board power (W): 72 [S27,S28]
- NVLink bandwidth (GB/s, bidirectional): n/a [S27]
- PCIe generation: Gen4 x16 [S27,S28]
- cp.async (HW memcpy_async): yes [S1]
- mbarrier (HW split arrive/wait, tx-count): yes (no tx-count) [S1]
- FP8 tensor cores: yes [S27,S17]
- Thread block clusters / DSMEM: no [S1]
- TMA (cp.async.bulk.tensor): no [S1]
- wgmma (warpgroup MMA): no [S17]
- tcgen05 / TMEM: no [S17]
- Typical peak-GEMM pipeline pattern: Ampere-style cp.async multistage + mma.sync; FP8 via mma.sync e4m3/e5m2 (PTX 8.1+ on sm_89) [S17]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 403 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 2.09 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 403: square GEMM needs N > ~1200 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### L40S

- Architecture (die): Ada (AD102) [S29,S6]
- Compute capability / sm_XX: 8.9 / sm_89 [S33]
- Arch-specific 'a' target: none [S17]
- SM count: 142 [S29,S6] (derived: 18176 CUDA cores / 128 per SM; equals L40 table in Ada WP)
- FP32 CUDA cores per SM: 128 [S6]
- Tensor core generation (per SM): 4th (4/SM) [S29]
- Max threads per SM: 1536 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1]
- Shared memory per SM, max configurable (KB): 100 [S1,S13]
- Shared memory per block, max opt-in (KB): 99 [S1,S13]
- Combined L1 + shared memory per SM (KB): 128 [S13]
- L2 cache (MB): 96 [S6] (derived: Ada WP L40 column (same 142-SM AD102 config): 98304 KB; L40S datasheet does not print L2)
- DERIVED: L2 KB per SM: 692 (derived: L2 MB x 1024 / SM count)
- Memory type and size: GDDR6 48 GB ECC [S29]
- Memory bandwidth (GB/s): 864 [S29]
- FP32 non-tensor (TFLOP/s): 91.6 [S29,S40]
- FP64 non-tensor (TFLOP/s): 1.43 [S1] (derived: 64:1)
- FP64 tensor (TFLOP/s): n/a
- TF32 tensor dense (TFLOP/s): 183 [S29] (note: datasheet: 183 | 366 sparse)
- FP16/BF16 tensor dense (TFLOP/s): 362 [S29] (note: datasheet: 362.05 | 733 sparse)
- FP8 tensor dense (TFLOP/s): 733 [S29] (note: datasheet: 733 | 1466 sparse)
- FP4/FP6 tensor dense (TFLOP/s): n/a
- Boost clock (MHz): 2520 [S29] (derived: 91.6 TFLOPS / (2 x 18176) = 2.52 GHz; not printed in datasheet)
- TDP / board power (W): 350 [S29,S40]
- NVLink bandwidth (GB/s, bidirectional): n/a [S29]
- PCIe generation: Gen4 x16 [S29]
- cp.async (HW memcpy_async): yes [S1]
- mbarrier (HW split arrive/wait, tx-count): yes (no tx-count) [S1]
- FP8 tensor cores: yes [S29]
- Thread block clusters / DSMEM: no [S1]
- TMA (cp.async.bulk.tensor): no [S1]
- wgmma (warpgroup MMA): no [S17]
- tcgen05 / TMEM: no [S17]
- Typical peak-GEMM pipeline pattern: as L4; large 96 MB L2 makes L2-resident tiling effective [S13]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 419 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 2.55 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 419: square GEMM needs N > ~1300 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### RTX 4090

Row note: GeForce: FP8/FP16 tensor with FP32 accumulate is half rate vs FP16 accumulate (Ada WP footnote).

- Architecture (die): Ada (AD102) [S6]
- Compute capability / sm_XX: 8.9 / sm_89 [S33]
- Arch-specific 'a' target: none [S17]
- SM count: 128 [S6]
- FP32 CUDA cores per SM: 128 [S6]
- Tensor core generation (per SM): 4th (4/SM) [S6]
- Max threads per SM: 1536 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1]
- Shared memory per SM, max configurable (KB): 100 [S1,S13]
- Shared memory per block, max opt-in (KB): 99 [S1,S13]
- Combined L1 + shared memory per SM (KB): 128 [S6,S13]
- L2 cache (MB): 72 [S6] (note: 73728 KB)
- DERIVED: L2 KB per SM: 576 (derived: L2 MB x 1024 / SM count)
- Memory type and size: GDDR6X 24 GB [S6]
- Memory bandwidth (GB/s): 1008 [S6]
- FP32 non-tensor (TFLOP/s): 82.6 [S6,S36]
- FP64 non-tensor (TFLOP/s): 1.29 [S1] (derived: 64:1)
- FP64 tensor (TFLOP/s): n/a
- TF32 tensor dense (TFLOP/s): 82.6 [S6] (note: WP: 82.6 | 165.2 sparse)
- FP16/BF16 tensor dense (TFLOP/s): 165.2 [S6] (note: FP32 accumulate; 330.3 with FP16 accumulate; sparse 2x)
- FP8 tensor dense (TFLOP/s): 330.3 [S6] (note: FP32 accumulate (v2.02 corrected); 660.6 with FP16 accumulate)
- FP4/FP6 tensor dense (TFLOP/s): n/a
- Boost clock (MHz): 2520 [S6,S36]
- TDP / board power (W): 450 [S6] (note: TGP)
- NVLink bandwidth (GB/s, bidirectional): n/a [S36]
- PCIe generation: Gen4 [S6]
- cp.async (HW memcpy_async): yes [S1]
- mbarrier (HW split arrive/wait, tx-count): yes (no tx-count) [S1]
- FP8 tensor cores: yes [S6]
- Thread block clusters / DSMEM: no [S1]
- TMA (cp.async.bulk.tensor): no [S1]
- wgmma (warpgroup MMA): no [S17]
- tcgen05 / TMEM: no [S17]
- Typical peak-GEMM pipeline pattern: as L4; FP8 tensor with FP32 accumulate runs at half the FP16-accumulate rate on GeForce Ada [S6]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 164 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 1.29 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 164: square GEMM needs N > ~500 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### RTX 2070 Super Max-Q

Row note: Nicholas laptop GPU. Only chip-level facts verified; clock/TDP/TFLOPS left blank (laptop SKU specific).

- Architecture (die): Turing (TU104) [S5]
- Compute capability / sm_XX: 7.5 / sm_75 [S33]
- Arch-specific 'a' target: none [S17]
- SM count: 40 [S5] (derived: desktop RTX 2070 Super config (GA102 WP Table 10: TU104, 40 SMs, 2560 cores); Max-Q laptop part not verified)
- FP32 CUDA cores per SM: 64 [S5,S7]
- Tensor core generation (per SM): 2nd (8/SM) [S5]
- Max threads per SM: 1024 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1]
- Shared memory per SM, max configurable (KB): 64 [S1,S15]
- Shared memory per block, max opt-in (KB): 64 [S1]
- Combined L1 + shared memory per SM (KB): 96 [S15]
- L2 cache (MB): 4 [S5] (note: TU104 4096 KB (desktop 2070 Super table))
- DERIVED: L2 KB per SM: 102 (derived: L2 MB x 1024 / SM count)
- Memory type and size: GDDR6 8 GB [S5] (note: desktop figure)
- Memory bandwidth (GB/s): 448 [S5] (derived: desktop 2070 Super: 14 Gbps x 256-bit; Max-Q not verified)
- FP32 non-tensor (TFLOP/s): n/p (note: Max-Q boost clock is OEM-dependent; no NVIDIA source fetched)
- FP64 non-tensor (TFLOP/s): n/p
- FP64 tensor (TFLOP/s): n/a
- TF32 tensor dense (TFLOP/s): n/a
- FP16/BF16 tensor dense (TFLOP/s): n/p (note: FP16 tensor only; depends on Max-Q clock)
- FP8 tensor dense (TFLOP/s): n/a
- FP4/FP6 tensor dense (TFLOP/s): n/a
- Boost clock (MHz): n/p (note: Max-Q clocks vary by laptop; TechPowerUp HTTP 403)
- TDP / board power (W): n/p (note: Max-Q TGP vary by laptop)
- NVLink bandwidth (GB/s, bidirectional): n/a
- PCIe generation: Gen3 [S7]
- cp.async (HW memcpy_async): no [S1]
- mbarrier (HW split arrive/wait, tx-count): no [S1]
- FP8 tensor cores: no [S1]
- Thread block clusters / DSMEM: no [S1]
- TMA (cp.async.bulk.tensor): no [S1]
- wgmma (warpgroup MMA): no [S17]
- tcgen05 / TMEM: no [S17]
- Typical peak-GEMM pipeline pattern: as T4 (same TU104 SM): ldmatrix + mma.sync, register double-buffering [S17]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): n/p (derived: needs BF16 rate and bandwidth)
- DERIVED: BF16 dense tensor TFLOP/s per SM: n/p (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: n/p (derived: computed from other cells)

### RTX 3070

- Architecture (die): Ampere (GA104) [S5]
- Compute capability / sm_XX: 8.6 / sm_86 [S33]
- Arch-specific 'a' target: none [S17]
- SM count: 46 [S5]
- FP32 CUDA cores per SM: 128 [S5]
- Tensor core generation (per SM): 3rd (4/SM) [S5]
- Max threads per SM: 1536 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1]
- Shared memory per SM, max configurable (KB): 100 [S1,S14]
- Shared memory per block, max opt-in (KB): 99 [S1]
- Combined L1 + shared memory per SM (KB): 128 [S5,S14]
- L2 cache (MB): 4 [S5]
- DERIVED: L2 KB per SM: 89 (derived: L2 MB x 1024 / SM count)
- Memory type and size: GDDR6 8 GB [S5]
- Memory bandwidth (GB/s): 448 [S5]
- FP32 non-tensor (TFLOP/s): 20.3 [S5]
- FP64 non-tensor (TFLOP/s): 0.32 [S1] (derived: 64:1)
- FP64 tensor (TFLOP/s): n/a
- TF32 tensor dense (TFLOP/s): 20.3 [S5] (note: WP: 20.3 | 40.6 sparse)
- FP16/BF16 tensor dense (TFLOP/s): 40.6 [S5] (note: FP32 accumulate; 81.3 with FP16 accumulate)
- FP8 tensor dense (TFLOP/s): n/a
- FP4/FP6 tensor dense (TFLOP/s): n/a
- Boost clock (MHz): 1725 [S5]
- TDP / board power (W): 220 [S5] (note: TGP)
- NVLink bandwidth (GB/s, bidirectional): n/a [S5]
- PCIe generation: Gen4 [S5]
- cp.async (HW memcpy_async): yes [S1]
- mbarrier (HW split arrive/wait, tx-count): yes (no tx-count) [S1]
- FP8 tensor cores: no [S17]
- Thread block clusters / DSMEM: no [S1]
- TMA (cp.async.bulk.tensor): no [S1]
- wgmma (warpgroup MMA): no [S17]
- tcgen05 / TMEM: no [S17]
- Typical peak-GEMM pipeline pattern: as A100 but 100 KB smem and FP32-accumulate tensor rate halved on GeForce [S5,S14]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 91 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 0.88 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 91: square GEMM needs N > ~300 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### H100 SXM

- Architecture (die): Hopper (GH100) [S3]
- Compute capability / sm_XX: 9.0 / sm_90 [S33,S3]
- Arch-specific 'a' target: sm_90a (PTX 8.0) [S17]
- SM count: 132 [S3]
- FP32 CUDA cores per SM: 128 [S3]
- Tensor core generation (per SM): 4th (4/SM) [S3]
- Max threads per SM: 2048 [S1,S3]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1,S3]
- Shared memory per SM, max configurable (KB): 228 [S1,S12,S3]
- Shared memory per block, max opt-in (KB): 227 [S1,S12]
- Combined L1 + shared memory per SM (KB): 256 [S12]
- L2 cache (MB): 50 [S3,S12]
- DERIVED: L2 KB per SM: 388 (derived: L2 MB x 1024 / SM count)
- Memory type and size: HBM3 80 GB [S3,S19]
- Memory bandwidth (GB/s): 3350 [S18,S19] (note: whitepaper preliminary 3000 GB/s)
- FP32 non-tensor (TFLOP/s): 67 [S18,S19] (note: WP preliminary 60)
- FP64 non-tensor (TFLOP/s): 34 [S19]
- FP64 tensor (TFLOP/s): 67 [S19]
- TF32 tensor dense (TFLOP/s): 494.5 [S19] (derived: datasheet 989 with sparsity, halved; WP preliminary dense 500)
- FP16/BF16 tensor dense (TFLOP/s): 989.5 [S19] (derived: datasheet 1979 with sparsity, halved; WP preliminary dense 1000)
- FP8 tensor dense (TFLOP/s): 1979 [S19] (derived: datasheet 3958 with sparsity, halved; WP preliminary dense 2000)
- FP4/FP6 tensor dense (TFLOP/s): n/a
- Boost clock (MHz): 1980 [S19,S3] (derived: 67 TFLOPS / (2 x 16896 cores) = 1.98 GHz; WP lists clock as Not Finalized)
- TDP / board power (W): 700 [S19,S3]
- NVLink bandwidth (GB/s, bidirectional): 900 [S18,S19]
- PCIe generation: Gen5 [S3,S19]
- cp.async (HW memcpy_async): yes [S1]
- mbarrier (HW split arrive/wait, tx-count): yes + tx-count [S1,S17]
- FP8 tensor cores: yes [S3]
- Thread block clusters / DSMEM: yes (portable 8, opt-in 16) [S1,S3]
- TMA (cp.async.bulk.tensor): yes [S1,S12]
- wgmma (warpgroup MMA): yes (sm_90a only) [S17]
- tcgen05 / TMEM: no [S17]
- Typical peak-GEMM pipeline pattern: warp-specialized: 1 producer warp issues TMA + mbarrier expect_tx; 2 consumer warpgroups run wgmma.mma_async from smem; setmaxnreg rebalances regs; ping-pong [S12,S17]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 295 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 7.5 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 295: square GEMM needs N > ~900 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### H100 PCIe

- Architecture (die): Hopper (GH100) [S3]
- Compute capability / sm_XX: 9.0 / sm_90 [S33]
- Arch-specific 'a' target: sm_90a [S17]
- SM count: 114 [S3]
- FP32 CUDA cores per SM: 128 [S3]
- Tensor core generation (per SM): 4th (4/SM) [S3]
- Max threads per SM: 2048 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1]
- Shared memory per SM, max configurable (KB): 228 [S1,S3]
- Shared memory per block, max opt-in (KB): 227 [S1]
- Combined L1 + shared memory per SM (KB): 256 [S12]
- L2 cache (MB): 50 [S3]
- DERIVED: L2 KB per SM: 449 (derived: L2 MB x 1024 / SM count)
- Memory type and size: HBM2e 80 GB [S3,S20]
- Memory bandwidth (GB/s): 2000 [S19,S20]
- FP32 non-tensor (TFLOP/s): 51 [S19]
- FP64 non-tensor (TFLOP/s): 26 [S19]
- FP64 tensor (TFLOP/s): 51 [S19]
- TF32 tensor dense (TFLOP/s): 378 [S19] (derived: 756 sparse halved)
- FP16/BF16 tensor dense (TFLOP/s): 756.5 [S19] (derived: 1513 sparse halved)
- FP8 tensor dense (TFLOP/s): 1513 [S19] (derived: 3026 sparse halved)
- FP4/FP6 tensor dense (TFLOP/s): n/a
- Boost clock (MHz): 1755 [S20]
- TDP / board power (W): 350 [S20,S19] (note: 300-350 W configurable; 350 W default)
- NVLink bandwidth (GB/s, bidirectional): 600 [S19] (note: via NVLink bridge)
- PCIe generation: Gen5 x16 [S20]
- cp.async (HW memcpy_async): yes [S1]
- mbarrier (HW split arrive/wait, tx-count): yes + tx-count [S1]
- FP8 tensor cores: yes [S3]
- Thread block clusters / DSMEM: yes [S1]
- TMA (cp.async.bulk.tensor): yes [S1]
- wgmma (warpgroup MMA): yes (sm_90a) [S17]
- tcgen05 / TMEM: no [S17]
- Typical peak-GEMM pipeline pattern: as H100 SXM [S12]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 378 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 6.64 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 378: square GEMM needs N > ~1100 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### H200 SXM

- Architecture (die): Hopper (GH100) [S21]
- Compute capability / sm_XX: 9.0 / sm_90 [S33]
- Arch-specific 'a' target: sm_90a [S17]
- SM count: 132 [S21,S3] (derived: same FP32/tensor rates as H100 SXM (67 TFLOPS) so same 132-SM GH100 config; not printed in datasheet)
- FP32 CUDA cores per SM: 128 [S3]
- Tensor core generation (per SM): 4th (4/SM) [S21]
- Max threads per SM: 2048 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1]
- Shared memory per SM, max configurable (KB): 228 [S1]
- Shared memory per block, max opt-in (KB): 227 [S1]
- Combined L1 + shared memory per SM (KB): 256 [S12]
- L2 cache (MB): 50 [S3] (derived: GH100 die value; H200 datasheet does not print L2)
- DERIVED: L2 KB per SM: 388 (derived: L2 MB x 1024 / SM count)
- Memory type and size: HBM3e 141 GB [S21,S39]
- Memory bandwidth (GB/s): 4800 [S21,S39]
- FP32 non-tensor (TFLOP/s): 67 [S21]
- FP64 non-tensor (TFLOP/s): 34 [S21]
- FP64 tensor (TFLOP/s): 67 [S21]
- TF32 tensor dense (TFLOP/s): 494.5 [S21] (derived: 989 sparse halved)
- FP16/BF16 tensor dense (TFLOP/s): 989.5 [S21] (derived: 1979 sparse halved)
- FP8 tensor dense (TFLOP/s): 1979 [S21] (derived: 3958 sparse halved)
- FP4/FP6 tensor dense (TFLOP/s): n/a
- Boost clock (MHz): n/p (note: not published; same compute as H100 SXM)
- TDP / board power (W): 700 [S21]
- NVLink bandwidth (GB/s, bidirectional): 900 [S21]
- PCIe generation: Gen5 [S21]
- cp.async (HW memcpy_async): yes [S1]
- mbarrier (HW split arrive/wait, tx-count): yes + tx-count [S1]
- FP8 tensor cores: yes [S21]
- Thread block clusters / DSMEM: yes [S1]
- TMA (cp.async.bulk.tensor): yes [S1]
- wgmma (warpgroup MMA): yes (sm_90a) [S17]
- tcgen05 / TMEM: no [S17]
- Typical peak-GEMM pipeline pattern: as H100 SXM; 43% more HBM bandwidth lowers the ridge point [S12]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 206 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 7.5 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 206: square GEMM needs N > ~600 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### B200 SXM (HGX B200)

Row note: Nicholas current GPU. SM count and cores/SM are third-party (Hot Chips 2024 via Chips and Cheese), everything else NVIDIA.

- Architecture (die): Blackwell (2 dies) [S10]
- Compute capability / sm_XX: 10.0 / sm_100 [S33,S17]
- Arch-specific 'a' target: sm_100a (PTX 8.6); sm_100f family [S17]
- SM count: 148 [S35] (derived: NOT in NVIDIA datasheets; Chips and Cheese citing NVIDIA Hot Chips 2024: 74 of 80 SMs per die enabled. 75 TFLOPS / (2 x 128 x 148) = 1.98 GHz, consistent)
- FP32 CUDA cores per SM: 128 [S35] (derived: third-party; consistent with FP32 rate)
- Tensor core generation (per SM): 5th (4/SM) + TMEM [S10,S17,S35]
- Max threads per SM: 2048 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1,S11]
- Shared memory per SM, max configurable (KB): 228 [S1,S11]
- Shared memory per block, max opt-in (KB): 227 [S1,S11]
- Combined L1 + shared memory per SM (KB): 256 [S11]
- L2 cache (MB): 126 [S11,S35] (note: tuning guide: 'GB200 GPU increases the L2 cache capacity to 126 MB'; Chips and Cheese measured 126 MB on B200)
- DERIVED: L2 KB per SM: 872 (derived: L2 MB x 1024 / SM count)
- Memory type and size: HBM3e 180 GB [S10,S11]
- Memory bandwidth (GB/s): 7700 [S10]
- FP32 non-tensor (TFLOP/s): 75 [S10]
- FP64 non-tensor (TFLOP/s): 37 [S10]
- FP64 tensor (TFLOP/s): 37 [S10]
- TF32 tensor dense (TFLOP/s): 1100 [S10] (derived: 2.2 PFLOPS sparse; datasheet footnote: dense is one-half)
- FP16/BF16 tensor dense (TFLOP/s): 2250 [S10] (derived: 4.5 PFLOPS sparse halved)
- FP8 tensor dense (TFLOP/s): 4500 [S10] (derived: 9 PFLOPS sparse halved (FP8/FP6 same rate))
- FP4/FP6 tensor dense (TFLOP/s): 9000 [S10] (derived: 18 PFLOPS sparse halved)
- Boost clock (MHz): n/p (note: not published by NVIDIA)
- TDP / board power (W): 1000 [S10] (note: configurable up to 1000 W)
- NVLink bandwidth (GB/s, bidirectional): 1800 [S10]
- PCIe generation: Gen5 [S10]
- cp.async (HW memcpy_async): yes [S1]
- mbarrier (HW split arrive/wait, tx-count): yes + tx-count [S1,S17]
- FP8 tensor cores: yes (+FP6/FP4, MX scaling) [S10,S17]
- Thread block clusters / DSMEM: yes (portable 8, non-portable 16) [S11]
- TMA (cp.async.bulk.tensor): yes (+gather4, cta_group) [S1,S17]
- wgmma (warpgroup MMA): no (wgmma requires sm_90a) [S17]
- tcgen05 / TMEM: yes (sm_100a/101a/103a) [S17]
- Typical peak-GEMM pipeline pattern: 1 thread issues TMA loads (multicast across cta_group::2 pair); 1 thread issues tcgen05.mma into TMEM; completion via tcgen05.commit -> mbarrier; epilogue warps tcgen05.ld TMEM to regs [S17]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 292 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 15.2 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 292: square GEMM needs N > ~900 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### GB200 (per GPU)

- Architecture (die): Blackwell (2 dies) [S10]
- Compute capability / sm_XX: 10.0 / sm_100 [S33]
- Arch-specific 'a' target: sm_100a [S17]
- SM count: n/p (note: not published; higher FP32 rate (80 vs 75 TFLOPS) than B200 implies higher clock and/or more SMs)
- FP32 CUDA cores per SM: 128 [S35] (derived: assumed same SM as B200)
- Tensor core generation (per SM): 5th (4/SM) + TMEM [S10,S17]
- Max threads per SM: 2048 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1]
- Shared memory per SM, max configurable (KB): 228 [S1,S11]
- Shared memory per block, max opt-in (KB): 227 [S1,S11]
- Combined L1 + shared memory per SM (KB): 256 [S11]
- L2 cache (MB): 126 [S11]
- DERIVED: L2 KB per SM: n/p (derived: L2 MB x 1024 / SM count)
- Memory type and size: HBM3e 186 GB [S10]
- Memory bandwidth (GB/s): 8000 [S10]
- FP32 non-tensor (TFLOP/s): 80 [S10]
- FP64 non-tensor (TFLOP/s): 40 [S10]
- FP64 tensor (TFLOP/s): 40 [S10]
- TF32 tensor dense (TFLOP/s): 1250 [S10] (derived: 2.5 PFLOPS sparse halved)
- FP16/BF16 tensor dense (TFLOP/s): 2500 [S10] (derived: 5 PFLOPS sparse halved)
- FP8 tensor dense (TFLOP/s): 5000 [S10] (derived: 10 PFLOPS sparse halved)
- FP4/FP6 tensor dense (TFLOP/s): 10000 [S10] (derived: 20 PFLOPS sparse halved)
- Boost clock (MHz): n/p
- TDP / board power (W): 1200 [S10] (note: configurable up to 1200 W per GPU (NVL72/NVL4 column))
- NVLink bandwidth (GB/s, bidirectional): 1800 [S10,S34]
- PCIe generation: Gen5 [S10]
- cp.async (HW memcpy_async): yes [S1]
- mbarrier (HW split arrive/wait, tx-count): yes + tx-count [S1]
- FP8 tensor cores: yes (+FP6/FP4) [S10]
- Thread block clusters / DSMEM: yes [S1,S11]
- TMA (cp.async.bulk.tensor): yes [S1]
- wgmma (warpgroup MMA): no [S17]
- tcgen05 / TMEM: yes (sm_100a) [S17]
- Typical peak-GEMM pipeline pattern: as B200; NVLink-C2C to Grace adds coherent 480 GB LPDDR5X [S34]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 312 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: n/p (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 312: square GEMM needs N > ~900 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### RTX PRO 6000 Blackwell (WS)

Row note: Consumer-class Blackwell (CC 12.0) lacks tcgen05/TMEM and wgmma despite having TMA and clusters.

- Architecture (die): Blackwell (GB202) [S9]
- Compute capability / sm_XX: 12.0 / sm_120 [S33,S17]
- Arch-specific 'a' target: sm_120a (PTX 8.7); sm_120f [S17]
- SM count: 188 [S9]
- FP32 CUDA cores per SM: 128 [S9]
- Tensor core generation (per SM): 5th (4/SM), no TMEM [S9,S17]
- Max threads per SM: 1536 [S1]
- Registers per SM (32-bit) / max per thread: 64K | 255 [S1,S11]
- Shared memory per SM, max configurable (KB): 100 [S1] (note: CUDA guide Table 34: 100 KB for 12.x; Blackwell tuning guide says 128 KB for CC 12.0 (sources disagree))
- Shared memory per block, max opt-in (KB): 99 [S1,S11]
- Combined L1 + shared memory per SM (KB): 128 [S9]
- L2 cache (MB): 128 [S9] (note: 131072 KB)
- DERIVED: L2 KB per SM: 697 (derived: L2 MB x 1024 / SM count)
- Memory type and size: GDDR7 96 GB ECC [S9,S30]
- Memory bandwidth (GB/s): 1792 [S9,S30]
- FP32 non-tensor (TFLOP/s): 126 [S9] (note: datasheet rounds to 125)
- FP64 non-tensor (TFLOP/s): 1.97 [S1,S9] (derived: 64:1 (2 FP64 cores per SM))
- FP64 tensor (TFLOP/s): n/a
- TF32 tensor dense (TFLOP/s): 251.9 [S9] (note: WP: 251.9 | 503.8 sparse)
- FP16/BF16 tensor dense (TFLOP/s): 503.8 [S9] (note: FP32 accumulate, same as FP16 accumulate on PRO; 1007.6 sparse)
- FP8 tensor dense (TFLOP/s): 1007.6 [S9] (note: 2015.2 sparse)
- FP4/FP6 tensor dense (TFLOP/s): 2015.2 [S9] (note: 4030.4 sparse = the '4000 AI TOPS' marketing number)
- Boost clock (MHz): 2617 [S9]
- TDP / board power (W): 600 [S9,S30]
- NVLink bandwidth (GB/s, bidirectional): n/a [S30]
- PCIe generation: Gen5 x16 [S30]
- cp.async (HW memcpy_async): yes [S1]
- mbarrier (HW split arrive/wait, tx-count): yes + tx-count [S1]
- FP8 tensor cores: yes (+FP4/FP6) [S9]
- Thread block clusters / DSMEM: yes [S1]
- TMA (cp.async.bulk.tensor): yes [S1]
- wgmma (warpgroup MMA): no (sm_90a only) [S17]
- tcgen05 / TMEM: no (sm_100a/101a/103a only) [S17]
- Typical peak-GEMM pipeline pattern: Ampere/Ada style: cp.async or TMA into smem, warp-level mma.sync (kind::f8f6f4 for FP8/FP4); no warpgroup MMA, no TMEM [S17,S1]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 281 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 2.68 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 281: square GEMM needs N > ~800 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

### AMD MI300X

Row note: Contrast row. 'SMs' = compute units; 'L2' = sum of 8 x 4 MB XCD L2 slices (Infinity Cache 256 MB is a separate last level).

- Architecture (die): CDNA3 (8 XCD) [S31]
- Compute capability / sm_XX: gfx942 (ROCm) [S32]
- Arch-specific 'a' target: n/a
- SM count: 304 [S31,S32] (note: compute units (38 per XCD))
- FP32 CUDA cores per SM: 64 [S31] (derived: 19456 stream processors / 304 CUs)
- Tensor core generation (per SM): Matrix cores 4/CU [S31] (derived: 1216 / 304)
- Max threads per SM: n/p (note: wavefront 64; occupancy limits differ, not comparable)
- Registers per SM (32-bit) / max per thread: 512 KiB VGPR file/CU [S32]
- Shared memory per SM, max configurable (KB): 64 [S32] (note: LDS 64 KiB per CU)
- Shared memory per block, max opt-in (KB): 64 [S32]
- Combined L1 + shared memory per SM (KB): 32 [S31] (note: L1 vector cache per CU; LDS is separate)
- L2 cache (MB): 32 [S31,S32] (derived: 4 MB L2 per XCD x 8 XCDs; plus 256 MB Infinity Cache)
- DERIVED: L2 KB per SM: 108 (derived: L2 MB x 1024 / SM count)
- Memory type and size: HBM3 192 GB [S31]
- Memory bandwidth (GB/s): 5300 [S31]
- FP32 non-tensor (TFLOP/s): 163.4 [S31] (note: vector; matrix also 163.4)
- FP64 non-tensor (TFLOP/s): 81.7 [S31] (note: vector)
- FP64 tensor (TFLOP/s): 163.4 [S31] (note: FP64 matrix)
- TF32 tensor dense (TFLOP/s): 653.7 [S31]
- FP16/BF16 tensor dense (TFLOP/s): 1307.4 [S31] (note: dense; 2614.9 with sparsity)
- FP8 tensor dense (TFLOP/s): 2614.9 [S31] (note: dense; 5229.8 sparse)
- FP4/FP6 tensor dense (TFLOP/s): n/a [S31]
- Boost clock (MHz): 2100 [S31]
- TDP / board power (W): 750 [S31]
- NVLink bandwidth (GB/s, bidirectional): 896 [S31] (derived: Infinity Fabric 7 links x 128 GB/s)
- PCIe generation: Gen5 x16 [S31]
- cp.async (HW memcpy_async): n/a (note: CUDA features not applicable; CDNA3 uses MFMA + LDS, buffer loads, no TMA analogue)
- mbarrier (HW split arrive/wait, tx-count): n/a
- FP8 tensor cores: yes (MFMA FP8) [S31]
- Thread block clusters / DSMEM: n/a
- TMA (cp.async.bulk.tensor): n/a
- wgmma (warpgroup MMA): n/a
- tcgen05 / TMEM: n/a
- Typical peak-GEMM pipeline pattern: MFMA wave64 matrix ops accumulate in AccVGPRs (64 KB, TMEM-like); global->LDS staging; 256 MB Infinity Cache [S31,S35]
- DERIVED: BF16 dense ridge point (FLOP per byte of HBM/GDDR): 247 (derived: BF16 dense TFLOP/s / (GB/s) = FLOP per byte)
- DERIVED: BF16 dense tensor TFLOP/s per SM: 4.3 (derived: BF16 dense TFLOP/s / SM count)
- DERIVED: roofline balance note: BF16 GEMM compute-bound only when FLOP/byte > 247: square GEMM needs N > ~700 (N/3 rule, no cache reuse); GEMV, decode attention, elementwise, reductions stay bandwidth-bound (derived: computed from other cells)

## Feature-introduction evidence (PTX ISA 9.5 and CUDA guide)

- cp.async and hardware mbarrier: PTX ISA 7.0 added sm_80 and mbarrier; CUDA guide Table 32 lists hardware memcpy_async and split arrive/wait barrier as No for 7.x, Yes for 8.x onward. [S17, S1]
- FP8 (e4m3/e5m2) data formats: PTX ISA 7.8 with sm_89 and sm_90. [S17]
- Thread block clusters, DSMEM (.shared::cluster), barrier.cluster: PTX ISA 7.8 with sm_90; CUDA guide Table 32: Yes for 9.0, 10.x, 11.0, 12.x. [S17, S1]
- TMA (cp.async.bulk.tensor) and mbarrier transaction counts: PTX ISA 8.0; CUDA guide Table 32 TMA unit Yes for 9.0, 10.x, 11.0, 12.x. [S17, S1]
- wgmma.mma_async and setmaxnreg: PTX ISA 8.0, target sm_90a only ('Requires sm_90a'). [S17]
- tcgen05.* (5th-gen tensor core, TMEM): PTX ISA 8.6, Target ISA Notes: sm_100a, sm_101a (renamed sm_110a). sm_120a added in PTX ISA 8.7 without tcgen05. [S17]
- Family targets sm_100f, sm_101f, sm_103f, sm_120f, sm_121f: PTX ISA 8.8. [S17]

Generated 2026-11-30 by build.py in this directory.