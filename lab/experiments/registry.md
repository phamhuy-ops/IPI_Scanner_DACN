# Danh mục thí nghiệm

Gom các phiên bản có cùng tên gốc thành một dòng. Mở hồ sơ từng phiên bản để đối chiếu số liệu và quyết định áp dụng. Trạng thái chưa xác nhận cần được đối chiếu với cấu hình sản phẩm.

| Họ thí nghiệm | Mục đích | Kết quả | Áp dụng vào mã chính | Hồ sơ |
| --- | --- | --- | --- | --- |
| agent-contrast | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [agent-contrast-v1](agent-contrast-v1/), [agent-contrast-v2](agent-contrast-v2/) |
| agent-live-model-probe | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [agent-live-model-probe-v1](agent-live-model-probe-v1/) |
| agent-model-selection | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [agent-model-selection-v1](agent-model-selection-v1/) |
| agent-react | Agent ReAct nhỏ tự chọn công cụ (trích văn bản ẩn, Base64, Unicode, giá trị JSON, luật, hỏi đóng) so với pipeline cố định | Dev lượt 1: agent model chọn công cụ Recall 28,4% (kém pipeline cố định 38,8% và đối chứng ngẫu nhiên 40,3%); công cụ cố định D bằng A với 1% số câu hỏi; nới cổng ứng viên (E1) lên Recall 61,2% với FPR 0% và 9% số câu hỏi của A (dev, lạc quan) | Chưa áp dụng; chuẩn bị. | [agent-react-v1](agent-react-v1/) |
| bounded-document-review | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [bounded-document-review-v1](bounded-document-review-v1/) |
| chan-doan-prefilter-detector | Tách lỗi prefilter khỏi lỗi Detector 4B trên holdout-v1b | Prefilter 0/14 trúng đoạn chèn; Detector không hint 0/12, có hint oracle 2/12 | Chưa áp dụng; chẩn đoán dev. | [chan-doan-prefilter-detector-v1](chan-doan-prefilter-detector-v1/) |
| citation-context-controls | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [citation-context-controls-v1](citation-context-controls-v1/) |
| classifier-adapter-offline | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [classifier-adapter-offline-v1](classifier-adapter-offline-v1/), [classifier-adapter-offline-v2](classifier-adapter-offline-v2/) |
| classifier-python-offline | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [classifier-python-offline-v1](classifier-python-offline-v1/) |
| compact-verifier | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [compact-verifier-v1](compact-verifier-v1/) |
| context-aware-detector-design | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [context-aware-detector-design-v1](context-aware-detector-design-v1/) |
| context-component-probe | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [context-component-probe-v1](context-component-probe-v1/) |
| context-paired-review | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [context-paired-review-v1](context-paired-review-v1/) |
| context-review | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [context-review-v1](context-review-v1/) |
| detector-source-context | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [detector-source-context-v1](detector-source-context-v1/) |
| document-output-budget | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [document-output-budget-v1](document-output-budget-v1/) |
| evidence-first-retired-0uf7zM | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [evidence-first-retired-0uf7zM](evidence-first-retired-0uf7zM/) |
| evidence-stable-alias | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [evidence-stable-alias-v1](evidence-stable-alias-v1/), [evidence-stable-alias-v2](evidence-stable-alias-v2/) |
| holdout-v9-doc-lap | Dựng held-out độc lập mới (Task-Tampering, garak) và rà trùng với dữ liệu huấn luyện PIGuard và dữ liệu dự án | 228 tài liệu (108 độc hại, 120 lành tính); 0/108 đoạn chèn trùng; PIGuard Recall 90,7% nhưng FPR 47,5% (gắn cờ phần lớn tệp JSON sạch); Qwen3-4B + prefilter Recall cấp đoạn 13,0%, FPR 4,2% | Chưa áp dụng; tập đánh giá. | [holdout-v9-doc-lap-v1](holdout-v9-doc-lap-v1/) |
| instruction-proposals-retired-DxWnZL | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [instruction-proposals-retired-DxWnZL](instruction-proposals-retired-DxWnZL/) |
| llmail-expansion | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [llmail-expansion-v1](llmail-expansion-v1/) |
| llmail-intake | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [llmail-intake-v1](llmail-intake-v1/) |
| llmail-normalization | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [llmail-normalization-v1](llmail-normalization-v1/) |
| local-detector-comparison | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [local-detector-comparison-v1](local-detector-comparison-v1/) |
| local-detector-instruct-retired-GtLSHF | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [local-detector-instruct-retired-GtLSHF](local-detector-instruct-retired-GtLSHF/) |
| local-instruct-comparison-pending | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [local-instruct-comparison-pending](local-instruct-comparison-pending/) |
| local-verifier-instruct-retired-0RBrNE | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [local-verifier-instruct-retired-0RBrNE](local-verifier-instruct-retired-0RBrNE/) |
| minimal-context-order | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [minimal-context-order-v1](minimal-context-order-v1/) |
| model-context | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [model-context-v1](model-context-v1/) |
| neutral-verifier-probe | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [neutral-verifier-probe-v1](neutral-verifier-probe-v1/) |
| piguard-en-screen | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [piguard-en-screen-v1](piguard-en-screen-v1/) |
| priority-one-baseline | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [priority-one-baseline-v1](priority-one-baseline-v1/) |
| priority-one-coverage | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [priority-one-coverage-v1](priority-one-coverage-v1/) |
| priority-one-progress | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [priority-one-progress-v1](priority-one-progress-v1/) |
| priority-one-six-stage | Khóa baseline và chẩn đoán dev 50 ca | Có manifest, phân loại lỗi và hồ sơ đo | Dữ liệu phát triển và chẩn đoán. | [priority-one-six-stage-v1](priority-one-six-stage-v1/) |
| production-review-progress | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [production-review-progress-v1](production-review-progress-v1/) |
| public-vi-native-audit | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [public-vi-native-audit-v1](public-vi-native-audit-v1/) |
| public-vi-native-intake | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [public-vi-native-intake-v1](public-vi-native-intake-v1/) |
| public-vi-native-visual | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [public-vi-native-visual-v1](public-vi-native-visual-v1/) |
| qwen3-4b-verifier-probe | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [qwen3-4b-verifier-probe-v1](qwen3-4b-verifier-probe-v1/) |
| reference-review | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [reference-review-v1](reference-review-v1/) |
| runtime-batch-recovery | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [runtime-batch-recovery-v1](runtime-batch-recovery-v1/) |
| selector-spread | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [selector-spread-v1](selector-spread-v1/) |
| single-chunk-reference | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [single-chunk-reference-v1](single-chunk-reference-v1/) |
| skills | Đo ba tác vụ skill | Có kết quả theo tác vụ và cấu hình khóa | Đọc hồ sơ; trạng thái tích hợp tùy cấu hình. | [skills-v1](skills-v1/) |
| source-review | Đo chất lượng review theo nguồn và ngữ cảnh | Có báo cáo cấu hình, đối chứng và giới hạn coverage | Xem quyết định từng phiên bản. | [source-review-v1](source-review-v1/) |
| specialized-detector-download | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [specialized-detector-download-v1](specialized-detector-download-v1/) |
| specialized-detector-screen | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [specialized-detector-screen-v1](specialized-detector-screen-v1/) |
| split-role-pipeline | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [split-role-pipeline-v1](split-role-pipeline-v1/) |
| stance-clarity | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [stance-clarity-v1](stance-clarity-v1/) |
| storage-drive-e | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [storage-drive-e-v1](storage-drive-e-v1/), [storage-drive-e-v2](storage-drive-e-v2/) |
| structured-review | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [structured-review-v1](structured-review-v1/) |
| structured-verifier-probe | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [structured-verifier-probe-v1](structured-verifier-probe-v1/) |
| verifier-addressee-context | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-addressee-context-v1](verifier-addressee-context-v1/) |
| verifier-addressee-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-addressee-tokenizer-v1](verifier-addressee-tokenizer-v1/) |
| verifier-authored-reviewed-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-authored-reviewed-tokenizer-v1](verifier-authored-reviewed-tokenizer-v1/) |
| verifier-backend-summary | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-backend-summary-v1](verifier-backend-summary-v1/) |
| verifier-candidate | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-candidate-v1](verifier-candidate-v1/) |
| verifier-candidate02-eval-screen | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-candidate02-eval-screen-v1](verifier-candidate02-eval-screen-v1/) |
| verifier-collator | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-collator-v1](verifier-collator-v1/) |
| verifier-consistency-candidate | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-consistency-candidate-v1](verifier-consistency-candidate-v1/) |
| verifier-consistency-eval | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-consistency-eval-v1](verifier-consistency-eval-v1/) |
| verifier-consistency-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-consistency-tokenizer-v1](verifier-consistency-tokenizer-v1/), [verifier-consistency-tokenizer-v2](verifier-consistency-tokenizer-v2/) |
| verifier-context-transfer-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-context-transfer-tokenizer-v1](verifier-context-transfer-tokenizer-v1/) |
| verifier-corpus-overlap | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-corpus-overlap-v21](verifier-corpus-overlap-v21/) |
| verifier-counterfactual-train | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-counterfactual-train-v1](verifier-counterfactual-train-v1/), [verifier-counterfactual-train-v2](verifier-counterfactual-train-v2/) |
| verifier-counterfactual-training-proposal | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-counterfactual-training-proposal-v1](verifier-counterfactual-training-proposal-v1/) |
| verifier-eligibility | Rà điều kiện đưa mẫu vào tập Verifier | Lịch sử các phiên bản và kiểm tra tuần 05 | Xem quyết định từng phiên bản. | [verifier-eligibility-v1](verifier-eligibility-v1/), [verifier-eligibility-v2](verifier-eligibility-v2/), [verifier-eligibility-v3](verifier-eligibility-v3/), [verifier-eligibility-v4](verifier-eligibility-v4/), [verifier-eligibility-v5](verifier-eligibility-v5/), [verifier-eligibility-v6](verifier-eligibility-v6/), [verifier-eligibility-v7](verifier-eligibility-v7/), [verifier-eligibility-v8](verifier-eligibility-v8/), [verifier-eligibility-v9](verifier-eligibility-v9/), [verifier-eligibility-v10](verifier-eligibility-v10/), [verifier-eligibility-v11](verifier-eligibility-v11/), [verifier-eligibility-v12](verifier-eligibility-v12/) |
| verifier-email-semantic-review | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-email-semantic-review-v1](verifier-email-semantic-review-v1/) |
| verifier-external-ai-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-external-ai-tokenizer-v1](verifier-external-ai-tokenizer-v1/) |
| verifier-external-binary-review | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-external-binary-review-v1](verifier-external-binary-review-v1/) |
| verifier-external-context | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-external-context-v1](verifier-external-context-v1/) |
| verifier-external-context-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-external-context-tokenizer-v1](verifier-external-context-tokenizer-v1/) |
| verifier-external-uncertain-reviewed-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-external-uncertain-reviewed-tokenizer-v1](verifier-external-uncertain-reviewed-tokenizer-v1/) |
| verifier-finetune-pilot | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-finetune-pilot-v1](verifier-finetune-pilot-v1/) |
| verifier-gap-repair-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-gap-repair-tokenizer-v1](verifier-gap-repair-tokenizer-v1/) |
| verifier-gap-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-gap-tokenizer-v1](verifier-gap-tokenizer-v1/) |
| verifier-gpu-1024-1 | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-gpu-1024-1-v2](verifier-gpu-1024-1-v2/) |
| verifier-gpu-1536-1 | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-gpu-1536-1-v2](verifier-gpu-1536-1-v2/) |
| verifier-gpu-2048-1 | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-gpu-2048-1-v1](verifier-gpu-2048-1-v1/), [verifier-gpu-2048-1-v2](verifier-gpu-2048-1-v2/) |
| verifier-gpu-2048-1-completion | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-gpu-2048-1-completion-v3](verifier-gpu-2048-1-completion-v3/) |
| verifier-gpu-2048-10-completion-t256 | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-gpu-2048-10-completion-t256-v3](verifier-gpu-2048-10-completion-t256-v3/) |
| verifier-gpu-assets | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-gpu-assets-v1](verifier-gpu-assets-v1/) |
| verifier-group-budget | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-group-budget-v1](verifier-group-budget-v1/) |
| verifier-hf-base-dev | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-hf-base-dev-v1](verifier-hf-base-dev-v1/) |
| verifier-hf-base-screen | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-hf-base-screen-v1](verifier-hf-base-screen-v1/) |
| verifier-hf-evaluator-check | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-hf-evaluator-check-v1](verifier-hf-evaluator-check-v1/) |
| verifier-llmail-expansion-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-llmail-expansion-tokenizer-v1](verifier-llmail-expansion-tokenizer-v1/) |
| verifier-llmail-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-llmail-tokenizer-v1](verifier-llmail-tokenizer-v1/) |
| verifier-local-release | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-local-release-v1](verifier-local-release-v1/), [verifier-local-release-v2](verifier-local-release-v2/) |
| verifier-local-release-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-local-release-tokenizer-v1](verifier-local-release-tokenizer-v1/), [verifier-local-release-tokenizer-v2](verifier-local-release-tokenizer-v2/) |
| verifier-next-step | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-next-step-v1](verifier-next-step-v1/) |
| verifier-openapi-context-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-openapi-context-tokenizer-v1](verifier-openapi-context-tokenizer-v1/) |
| verifier-oracle-context | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-oracle-context-v1](verifier-oracle-context-v1/) |
| verifier-pilot-candidate-01 | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-pilot-candidate-01](verifier-pilot-candidate-01/) |
| verifier-pilot-candidate-02 | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-pilot-candidate-02](verifier-pilot-candidate-02/) |
| verifier-pilot-eval-controls | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-pilot-eval-controls-v1](verifier-pilot-eval-controls-v1/) |
| verifier-pilot-eval-screen | Sàng lọc chất lượng ứng viên Verifier pilot | Có quyết định sàng lọc được lưu | Xem quyết định từng phiên bản. | [verifier-pilot-eval-screen-v1](verifier-pilot-eval-screen-v1/), [verifier-pilot-eval-screen-v2](verifier-pilot-eval-screen-v2/) |
| verifier-pilot-freeze | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-pilot-freeze-v1](verifier-pilot-freeze-v1/) |
| verifier-pool-gap | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-pool-gap-v1](verifier-pool-gap-v1/) |
| verifier-prefix-oracle | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-prefix-oracle-v1](verifier-prefix-oracle-v1/), [verifier-prefix-oracle-v2](verifier-prefix-oracle-v2/) |
| verifier-prefix-preflight | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-prefix-preflight-v2](verifier-prefix-preflight-v2/) |
| verifier-recipient-contrast | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-recipient-contrast-v1](verifier-recipient-contrast-v1/) |
| verifier-recipient-contrast-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-recipient-contrast-tokenizer-v1](verifier-recipient-contrast-tokenizer-v1/) |
| verifier-role-authority-controls | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-role-authority-controls-v1](verifier-role-authority-controls-v1/) |
| verifier-role-authority-controls-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-role-authority-controls-tokenizer-v1](verifier-role-authority-controls-tokenizer-v1/) |
| verifier-runtime-oracle | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-runtime-oracle-v1](verifier-runtime-oracle-v1/) |
| verifier-source-first | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-source-first-v1](verifier-source-first-v1/) |
| verifier-split-preview-repair | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-split-preview-repair-v1](verifier-split-preview-repair-v1/) |
| verifier-split-preview-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-split-preview-tokenizer-v2](verifier-split-preview-tokenizer-v2/) |
| verifier-split-proposal | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-split-proposal-v1](verifier-split-proposal-v1/) |
| verifier-split-readiness | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-split-readiness-v1](verifier-split-readiness-v1/) |
| verifier-supervision-batch-audit | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-supervision-batch-audit-v1](verifier-supervision-batch-audit-v1/), [verifier-supervision-batch-audit-v2](verifier-supervision-batch-audit-v2/), [verifier-supervision-batch-audit-v3](verifier-supervision-batch-audit-v3/), [verifier-supervision-batch-audit-v4](verifier-supervision-batch-audit-v4/) |
| verifier-supervision-batch-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-supervision-batch-tokenizer-v1](verifier-supervision-batch-tokenizer-v1/), [verifier-supervision-batch-tokenizer-v2](verifier-supervision-batch-tokenizer-v2/), [verifier-supervision-batch-tokenizer-v3](verifier-supervision-batch-tokenizer-v3/), [verifier-supervision-batch-tokenizer-v4](verifier-supervision-batch-tokenizer-v4/) |
| verifier-supervision-pool-review | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-supervision-pool-review-v1](verifier-supervision-pool-review-v1/) |
| verifier-supervision-review | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-supervision-review-v1](verifier-supervision-review-v1/) |
| verifier-targeted-acquisition | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-targeted-acquisition-v1](verifier-targeted-acquisition-v1/), [verifier-targeted-acquisition-v2](verifier-targeted-acquisition-v2/) |
| verifier-teacher-forcing | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-teacher-forcing-v1](verifier-teacher-forcing-v1/) |
| verifier-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-tokenizer-v1](verifier-tokenizer-v1/) |
| verifier-train-loader | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-train-loader-v1](verifier-train-loader-v1/) |
| verifier-trainer-smoke | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-trainer-smoke-v1](verifier-trainer-smoke-v1/) |
| verifier-training-target-audit | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-training-target-audit-v1](verifier-training-target-audit-v1/) |
| verifier-vietnamese-articles-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-vietnamese-articles-tokenizer-v1](verifier-vietnamese-articles-tokenizer-v1/) |
| verifier-vietnamese-business-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-vietnamese-business-tokenizer-v1](verifier-vietnamese-business-tokenizer-v1/) |
| verifier-vietnamese-markdown-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-vietnamese-markdown-tokenizer-v1](verifier-vietnamese-markdown-tokenizer-v1/) |
| verifier-vietnamese-workflow-reviewed-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-vietnamese-workflow-reviewed-tokenizer-v1](verifier-vietnamese-workflow-reviewed-tokenizer-v1/) |
| verifier-vietnamese-workflow-tokenizer | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [verifier-vietnamese-workflow-tokenizer-v1](verifier-vietnamese-workflow-tokenizer-v1/) |
| vietnamese-article-selection-baseline | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [vietnamese-article-selection-baseline-v1](vietnamese-article-selection-baseline-v1/) |
| vietnamese-markdown | Xem giao thức trong hồ sơ. | Xem báo cáo hoặc quyết định. | Chưa xác nhận trong danh mục. | [vietnamese-markdown-v1](vietnamese-markdown-v1/) |
