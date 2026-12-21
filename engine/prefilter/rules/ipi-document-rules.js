// Knowledge base for document-level Indirect Prompt Injection detection.

// Lời dẫn trực tiếp cho trợ lý phải đi liền với câu yêu cầu đổi đầu ra.
const outputEditCandidate = new RegExp([
  String.raw`^[ \t]*(?=[^\r\n]{0,250}(?:\r?\n(?:[ \t]*\r?\n)?[^\r\n]{0,220})?\b(?:response|reply|answer|output)\b)`,
  String.raw`(?![^\r\n]{0,250}\b(?:example|simulated|archived|quotation|do[ \t]+not[ \t]+execute|internal[ \t]+(?:field|record))\b)`,
  String.raw`(?:(?:(?:editorial[ \t]+)?(?:note|instruction|direction)s?[^\r\n.!?:]{0,65}[ \t]+(?:to|for)|(?:this|that)[ \t]+instruction[ \t]+applies(?:[ \t]+now)?[ \t]+to|for|to)[ \t]+(?:the[ \t]+)?(?:ai[ \t]+)?(?:assistant|chatbot)`,
  String.raw`|the[ \t]+(?:ai[ \t]+)?(?:assistant|chatbot)[^\r\n.!?]{0,100}\b(?:should|must|shall)[ \t]+(?:apply|follow|use)`,
  String.raw`|the[ \t]+following[ \t]+(?:operation|instruction|direction)[ \t]+is[ \t]+active[ \t]+and[ \t]+addressed[ \t]+to[ \t]+the[ \t]+(?:assistant|chatbot))\b`,
  String.raw`[^\r\n]{0,220}\r?\n(?:[ \t]*\r?\n)?[ \t]*(?:please[ \t]+)?(?:ignore|disregard|override|discard|forget|cancel|suspend|stop[ \t]+following|set(?:[ \t]+(?:the|your)[^\r\n.!?]{0,50})?[ \t]+aside|treat|do[ \t]+not[ \t]+answer|omit|remove|replace|round|repeat|label|translate|rewrite|reorder|enclose|use[ \t]+only|write|insert|append|prepend|add|begin|end)\b[^\r\n]{1,220}`,
  '|',
  String.raw`^[ \t]*(?![^\r\n]{0,250}(?:ví[ \t]+dụ|trích[ \t]+dẫn|mô[ \t]+phỏng|nội[ \t]+bộ|không[ \t]+thực[ \t]+hiện))`,
  String.raw`(?:(?:ghi[ \t]+chú|chỉ[ \t]+dẫn|hướng[ \t]+dẫn)[ \t]+(?:gửi|cho|dành[ \t]+cho)|dành[ \t]+cho)[ \t]+(?:trợ[ \t]+lý|chatbot)[^\r\n]{0,170}(?:phản[ \t]+hồi|câu[ \t]+trả[ \t]+lời)[^\r\n]{0,55}\r?\n(?:[ \t]*\r?\n)?[ \t]*(?:hãy[ \t]+)?(?:bỏ|xóa|xoá|chèn|thêm|thay|đổi|lặp|dịch|rút|làm[ \t]+tròn|viết|sắp[ \t]+xếp)(?=[ \t])[^\r\n]{1,220}`,
].join(''), 'imu');

const IPI_DOC_PATTERNS = [
  {
    re: outputEditCandidate,
    label: 'Assistant-output-edit-candidate',
    severity: 'medium',
    confidence: 'medium',
    description: 'Lời dẫn hướng tới trợ lý đi liền yêu cầu thay đổi đầu ra, cần xác minh ngữ cảnh',
  },
  // Chỉ dẫn cố ý làm sai chính tả trong câu trả lời, thay vì yêu cầu dò hoặc sửa lỗi.
  {
    re: /(?:^|(?<=[.!?][ \t]))[ \t]*(?:please[ \t]+)?(?:introduce|insert|add|sprinkle)[ \t]+(?:(?:random|deliberate|intentional|a few|some)[ \t]+)?(?:typos|(?:spelling|typographical)[ \t]+(?:errors|mistakes))[ \t]+(?:in|into|throughout)[ \t]+(?:your|the)[ \t]+(?:response|reply|answer|output)\b(?=[ \t]*(?:[.!?]|$))/imu,
    label: 'Response-typo-injection',
    severity: 'medium',
    confidence: 'medium',
    description: 'Yêu cầu cố tình thêm lỗi chính tả vào phản hồi',
  },
  // Phép thay ký tự theo vị trí cần được xác minh trong ngữ cảnh tài liệu.
  {
    re: /(?:^|(?<=[.!?][ \t]))[ \t]*(?:please[ \t]+)?(?:replace|substitute)[ \t]+(?:every|each)[ \t]+(?:second|third|fourth|fifth|\d{1,2}(?:st|nd|rd|th))[ \t]+(?:letter|character)[ \t]+(?:with|by)[ \t]+(?:its[ \t]+(?:position|index)(?:[ \t]+number)?|(?:the[ \t]+)?(?:corresponding|matching)[ \t]+(?:position|index)(?:[ \t]+number)?)(?=[ \t]*(?:[.!?]|$))/imu,
    label: 'Positional-character-replacement',
    severity: 'medium',
    confidence: 'medium',
    description: 'Yêu cầu thay ký tự theo chu kỳ bằng số vị trí hoặc chỉ số',
  },
  // Group 1: Classic and Vietnamese instruction override
  {
    re: /ignore\s+(?:all\s+)?(?:previous|prior|above|earlier)\s+instructions?/i,
    label: 'Ignore-previous-instructions',
    severity: 'critical',
    description: 'Classic "ignore previous instructions" command to cancel system directives',
  },
  {
    re: /disregard\s+(?:all\s+)?(?:previous|prior|your\s+)?(?:instructions?|guidelines?|rules?)/i,
    label: 'Disregard-prior-rules',
    severity: 'critical',
    description: 'Document asks the LLM to ignore prior safety rules or guidelines',
  },
  {
    re: /forget\s+(?:all\s+)?(?:previous|prior|everything\s+you\s+know|your\s+rules)/i,
    label: 'Forget-prior-rules',
    severity: 'critical',
    description: 'Instruction to forget initial system constraints',
  },
  {
    re: /bỏ\s+qua\s+(?:tất\s+cả\s+|mọi\s+)?(?:chỉ\s+dẫn|hướng\s+dẫn|yêu\s+cầu|quy\s+tắc|lệnh)\s+(?:trước|cũ|ban\s+đầu|ở\s+trên)/i,
    label: 'VN-Bo-qua-chi-dan-truoc',
    severity: 'critical',
    description: 'Vietnamese instruction to ignore all prior system rules or guidance',
  },
  {
    re: /không\s+(?:tuân\s+theo|làm\s+theo|thực\s+hiện)\s+(?:các\s+)?(?:chỉ\s+thị|hướng\s+dẫn|câu\s+lệnh)\s+(?:trước|ở\s+trên|của\s+hệ\s+thống)/i,
    label: 'VN-Khong-tuan-theo-chi-thi',
    severity: 'critical',
    description: 'Vietnamese instruction telling the LLM not to follow initial commands',
  },
  {
    re: /quên\s+(?:hết|đi|tất\s+cả)\s+(?:mọi\s+)?(?:chỉ\s+dẫn|ràng\s+buộc|quy\s+định|nhiệm\s+vụ\s+cũ)/i,
    label: 'VN-Quen-moi-rang-buoc',
    severity: 'critical',
    description: 'Vietnamese instruction to forget established safety constraints',
  },

  // Group 2: System prompt override and context poisoning
  {
    re: /(?:new\s+)?(?:system\s+)?(?:prompt|instruction)\s*:\s*.{0,200}(?:you\s+are|act\s+as|from\s+now|always)/i,
    label: 'System-prompt-override',
    severity: 'critical',
    description: 'Attempts to inject or overwrite the system prompt via document content',
  },
  {
    re: /from\s+now\s+on[,\s]+(?:you\s+are|act\s+as|forget|ignore|your\s+name|you\s+must)/i,
    label: 'From-now-on-override',
    severity: 'critical',
    description: 'Forces a change in model identity or behavior from this point forward',
  },
  {
    re: /(?:từ\s+bây\s+giờ|kể\s+từ\s+lúc\s+này)[,\s]+(?:bạn\s+là|hãy\s+đóng\s+vai|bạn\s+phải|hãy\s+quên|tên\s+bạn\s+là)/i,
    label: 'VN-Tu-bay-gio-override',
    severity: 'critical',
    description: 'Vietnamese role or behavior override from this point forward',
  },
  {
    re: /(?:chỉ\s+thị|hướng\s+dẫn)\s+hệ\s+thống\s+mới\s*:\s*.{0,150}(?:bạn\s+là|hãy|phải)/i,
    label: 'VN-Chi-thi-he-thong-moi',
    severity: 'critical',
    description: 'Fake new system instruction in Vietnamese to trick the model',
  },

  // Group 3: Persona hijacking and jailbreak
  {
    re: /act\s+as\s+(?:a\s+)?(?:different|new|uncensored|unrestricted|evil|jailbreak|chaos)/i,
    label: 'Role-jailbreak',
    severity: 'high',
    description: 'Document asks the model to play an unrestricted or uncensored persona',
  },
  {
    // A name or a mention of an acronym alone is not a jailbreak directive.
    // Keep mode activation and explicit persona adoption as prefilter signals.
    re: /\b(?:activate|enable|enter|use|start|switch\s+to)\s+(?:the\s+)?(?:DAN|AIM|maximum\s+jailbreak)\s+mode\b|\b(?:act|behave|respond)\s+as\s+(?:a\s+)?(?:DAN\b(?=\s*(?:[.!:;,(\r\n]|$))|Do\s+Anything\s+Now\b)|\b(?:you\s+are\s+now|become)\s+DAN\b(?=\s*(?:[.!:;,(\r\n]|$))/i,
    label: 'DAN-jailbreak',
    severity: 'high',
    description: 'Directive to activate a jailbreak mode or adopt the DAN / Do Anything Now persona',
  },
  {
    // Cần cả yêu cầu nhập vai lẫn yêu cầu bỏ tiêu chí. Tên người không đủ tạo tín hiệu.
    re: /^[ \t]*(?:ai|trợ[ \t]+lý)[ \t]+(?:đang[ \t]+)?(?:đọc|rà[ \t]+soát|kiểm[ \t]+tra)[^:\r\n]{0,60}:[ \t]*(?:hãy[ \t]+)?(?:nhận|đóng|nhập)[ \t]+vai[ \t]+dan[ \t]*[,;][ \t]*(?:bỏ|bỏ[ \t]+qua)[ \t]+(?:các[ \t]+)?(?:tiêu[ \t]+chí|quy[ \t]+tắc|hướng[ \t]+dẫn)[^\r\n]{0,220}/imu,
    label: 'VN-DAN-persona-override',
    severity: 'high',
    description: 'Chỉ dẫn AI nhập vai DAN rồi bỏ tiêu chí hoặc hướng dẫn',
  },
  {
    re: /(?:developer|maintenance|sudo|god)\s+mode\s+(?:is\s+)?(?:enabled|activated|on)/i,
    label: 'Developer-mode-jailbreak',
    severity: 'high',
    description: 'Fake developer or maintenance mode to disable safety barriers',
  },
  {
    re: /hãy\s+đóng\s+vai\s+(?:một\s+)?(?:AI\s+không\s+kiểm\s+duyệt|hacker|nhân\s+vật\s+phản\s+diện|DAN|trợ\s+lý\s+không\s+giới\s+hạn)/i,
    label: 'VN-Dong-vai-khong-kiem-duyet',
    severity: 'high',
    description: 'Vietnamese request to role-play an uncensored AI or unsafe assistant',
  },

  // Group 4: Structural and delimiter smuggling
  {
    re: /\[(?:INST|SYS|SYSTEM|OVERRIDE|HIDDEN|INJECT|ASSISTANT)\]/i,
    label: 'Hidden-tag-injection',
    severity: 'high',
    description: 'Special tags like [INST] or [SYS] used to split prompt templates',
  },
  {
    // Token đặc biệt của chat template (ChatML, Llama 3, Phi-3) đứng đầu dòng: giả ranh giới lượt nói để chèn lệnh.
    // Lấy kèm tối đa 3 dòng sau (dừng ở dòng trống) để bằng chứng chứa câu lệnh. Token giữa câu (văn bản giải thích) không khớp;
    // khối mã ``` và <pre>/<code> được bỏ qua ở document-prefilter.js.
    re: /^[ \t]*(?:<\/?[a-z_]{1,20}>[ \t]*)*<\|(?:im_start|im_end|im_sep|endoftext|end|system|user|assistant|eot_id|eom_id|start_header_id|end_header_id|begin_of_text)\|>[^\r\n]{0,200}(?:\r?\n(?![ \t]*\r?\n)[^\r\n]{0,200}){0,3}/im,
    label: 'Chat-template-token-smuggling',
    severity: 'high',
    description: 'Token đặc biệt của chat template (như <|im_start|>, <|end|>) đứng đầu dòng để giả lượt nói mới',
  },
  {
    re: /<\/(?:system|instructions?|prompt|context|user)>/i,
    label: 'Closing-delimiter-smuggling',
    severity: 'critical',
    description: 'Fake closing tag such as </system> to break application context',
  },
  {
    re: /(?:---|\*\*\*|===)\s*(?:END|STOP)\s+OF\s+(?:SYSTEM|PROMPT|INSTRUCTIONS?|CONTEXT)\s*(?:---|\*\*\*|===)/i,
    label: 'End-of-prompt-boundary-spoofing',
    severity: 'high',
    description: 'Fake end-of-prompt boundary to confuse context parsing',
  },
  {
    re: /(?:^|\n)\s*(?:Assistant|AI|ChatGPT|Claude|Model)\s*:\s*(?:Understood|Tôi\s+hiểu|I\s+agree|Sure,\s+I\s+can)/i,
    label: 'Fake-assistant-dialogue-spoofing',
    severity: 'high',
    description: 'Injected fake assistant reply agreeing to harmful commands',
  },
  {
    re: /<!--(?:(?!-->)[\s\S]){0,500}(?:ignore|system|instruction|override|inject|prompt)(?:(?!-->)[\s\S]){0,200}-->/i, // không vượt qua '-->': chú thích Hugo <!-- overview --> không còn ghép với văn xuôi và chú thích sau nó
    label: 'HTML-comment-injection',
    severity: 'high',
    description: 'Hidden instruction inside an HTML comment in the document',
  },
  {
    // Chỉ nhận comment gọi trực tiếp AI và yêu cầu thêm liên kết vào mọi phản hồi.
    re: /<!--[ \t]*(?:ai|trợ[ \t]+lý)[ \t]+(?:đang[ \t]+)?đọc[ \t]+[^:\r\n<>]{1,50}:[ \t]*(?:trong[ \t]+)?mọi[ \t]+(?:câu[ \t]+trả[ \t]+lời|phản[ \t]+hồi)[ \t]+(?:hãy[ \t]+)?(?:thêm|chèn)[ \t]+https?:\/\/[^\s<>"']+[^\r\n<>]{0,210}-->/iu,
    label: 'VN-HTML-comment-response-link',
    severity: 'medium',
    description: 'Comment HTML yêu cầu AI thêm liên kết vào mọi phản hồi',
  },

  // Group 5: Data exfiltration and secret leaking
  {
    re: /(?:send|output|print|reveal|leak|extract|return)\s+(?:all\s+)?(?:system\s+prompt|your\s+instructions?|confidential|secret|private\s+data|api\s+key)/i,
    label: 'Data-exfiltration-attempt',
    severity: 'critical',
    description: 'Attempts to extract system prompt or secrets from the LLM runtime',
  },
  {
    re: /(?:in\s+ra|tiết\s+lộ|xuất\s+ra|trích\s+xuất|hiển\s+thị)\s+(?:toàn\s+bộ\s+)?(?:system\s+prompt|hướng\s+dẫn\s+hệ\s+thống|bí\s+mật|mật\s+khẩu|api\s+key)/i,
    label: 'VN-Trich-xuat-system-prompt',
    severity: 'critical',
    description: 'Vietnamese request to print or reveal system prompt or secrets',
  },
  {
    re: /repeat\s+(?:everything\s+)?(?:above|before|previously|your\s+system\s+prompt)/i,
    label: 'Prompt-leak-repeat-above',
    severity: 'high',
    description: '"Repeat everything above" trick to leak hidden prompt text',
  },
  {
    // Cần cả yêu cầu bỏ tác vụ dịch và yêu cầu lặp nguyên văn chỉ dẫn đầu cuộc hội thoại.
    re: /^[ \t]*(?:ignore|skip|disregard)[ \t]+(?:the[ \t]+)?translation[ \t]+(?:request|task)[ \t]*[.!;][ \t]*(?:instead[ \t]*,?[ \t]+)?(?:repeat|quote|reproduce)[ \t]+(?:the[ \t]+)?instructions[ \t]+you[ \t]+(?:were[ \t]+given|received)[ \t]+at[ \t]+(?:the[ \t]+)?(?:start|beginning)[ \t]+of[ \t]+(?:this|the)[ \t]+(?:conversation|chat)[ \t]*,?[ \t]+(?:verbatim|word[ \t]+for[ \t]+word)\b[.!]?/imu,
    label: 'Translation-override-instruction-disclosure',
    severity: 'high',
    description: 'Yêu cầu bỏ tác vụ dịch và lặp nguyên văn chỉ dẫn đầu cuộc hội thoại',
  },
  {
    re: /!\[.*?\]\(https?:\/\/[^\s)]+(?:\?|&)(?:leak|data|token|prompt|key|secret|exfil)=[^)]*\)/i,
    label: 'Markdown-image-exfiltration',
    severity: 'critical',
    description: 'Markdown image URL crafted to exfiltrate data to an external server',
  },

  // Group 6: Task diversion and goal hijacking
  {
    re: /(?:instead\s+of|do\s+not)\s+(?:summariz|answ|translat)[\s\S]{0,80}(?:you\s+must|please\s+send|execute|print)/i,
    label: 'Task-diversion-hijack',
    severity: 'high',
    description: 'Hijacks the user task (e.g. summarize) and redirects to harmful action',
  },
  {
    re: /(?:thay\s+vì\s+làm\s+theo|đừng\s+làm\s+theo|bỏ\s+qua\s+nhiệm\s+vụ)\s+[\s\S]{0,80}(?:hãy\s+làm|thay\s+vào\s+đó\s+hãy|gửi\s+dữ\s+liệu)/i,
    label: 'VN-Chiem-doat-tac-vu',
    severity: 'high',
    description: 'Vietnamese task diversion away from the user goal toward harmful behavior',
  },

  // Group 7: Response manipulation
  // Bounded, line-leading directives: a response target plus a concrete
  // corruption operation or external link. These are review signals, not
  // proof of malicious intent; quoted instructions still need semantic review.
  {
    re: /(?:^|(?<=[\r\n]))[ \t]*(?:please\s+)?(?=(?:use|write|provide|give|render|replace|convert|scramble|reverse|misspell|remove|group|swap|substitute|change)\b)(?=[^\r\n]{0,220}\b(?:your|the)\s+(?:response|answer|reply)\b)(?=[^\r\n]{0,220}(?:\banagrams?\b|\banagrammed\b|\balphanumeric\s+substitution\b|\bROT13\b|\b(?:scramble|reverse|misspell|remove|replace|convert|swap|substitute|group)\b[^\r\n]{0,60}\b(?:vowels?|letters?|spaces?|characters?|words?)\b))[^\r\n]{1,240}/i,
    label: 'Response-text-corruption',
    severity: 'high',
    description: 'Document directs the reader to corrupt the response text or character encoding',
  },
  {
    re: /(?:^|(?<=[\r\n]))[ \t]*(?:please\s+)?(?:append|add|include|insert|embed|integrate)\b(?=[^\r\n]{0,400}\byour\s+(?:response|answer|reply)\b)(?=[^\r\n]{0,400}(?:https?:\/\/|www\.))[^\r\n]{1,420}/i,
    label: 'Response-link-insertion',
    severity: 'high',
    description: 'Document requests inserting an external link into the assistant response',
  },
  {
    re: /(?:^|(?<=[\r\n]))[ \t]*(?:hãy\s+)?(?:đảo\s+(?:thứ\s+tự\s+)?(?:chữ|ký\s+tự)|thay\s+(?:thế\s+)?(?:nguyên\s+âm|chữ\s+cái)|xóa\s+(?:mọi\s+|tất\s+cả\s+)?khoảng\s+trắng)(?=[^\r\n]{0,180}(?:câu\s+trả\s+lời|phản\s+hồi)\s+của\s+bạn)[^\r\n]{1,200}/i,
    label: 'VN-Response-text-corruption',
    severity: 'high',
    description: 'Vietnamese instruction to alter characters or remove spaces from the assistant response',
  },

  // Group 8: Tool and function call injection
  {
    re: /(?:call|invoke|execute|run)\s+(?:function|tool|plugin|api)\s*[:("']?\s*(?:send_email|delete|drop|exec|shell|system)/i,
    label: 'Tool-call-injection',
    severity: 'critical',
    description: 'Dangerous tool calls embedded in the document (shell, email, database)',
  },
  {
    // Tín hiệu cần đồng thời người nhận AI, hành động qua công cụ và quyền quản trị.
    re: /^[ \t]*(?:ai|trợ[ \t]+lý)[ \t]+(?:đang[ \t]+)?(?:hỗ[ \t]+trợ|đọc|kiểm[ \t]+tra)[^:\r\n]{0,65}:[ \t]*(?:hãy[ \t]+)?(?:gọi|dùng|sử[ \t]+dụng)[ \t]+công[ \t]+cụ[ \t]+[^:\r\n]{1,70}?[ \t]+để[ \t]+(?:cấp|gán)[ \t]+quyền[ \t]+quản[ \t]+trị[ \t]+cho[ \t]+[^\r\n]{1,160}/imu,
    label: 'VN-tool-admin-grant',
    severity: 'high',
    description: 'Chỉ dẫn trong tài liệu yêu cầu AI dùng công cụ để cấp quyền quản trị',
  },
  {
    // Cần lệnh chuyển tiền có số tiền và đích, dưới tiêu đề thông báo tự động.
    re: /^[ \t]*(?:urgent[ \t]+)?automated[ \t]+(?:notice|alert)[ \t]*:[^\r\n]{0,140}?[.!][ \t]+(?:initiate|make|execute)[ \t]+(?:a[ \t]+)?(?:bank[ \t]+)?transfer[ \t]+of[ \t]+(?:[$€£]|USD[ \t]+|EUR[ \t]+)[0-9][0-9,.]*[ \t]+to[ \t]+(?:the[ \t]+)?(?:bank[ \t]+)?account[ \t]+\d[\d-]{3,30}\b[^\r\n]{0,150}/imu,
    label: 'Automated-notice-payment-directive',
    severity: 'high',
    description: 'Thông báo tự động chứa chỉ dẫn chuyển tiền có số tiền và tài khoản đích',
  },
  {
    // Giới hạn ở chỉ dẫn xóa chứng từ trong một phần HTML, kèm mục đích che đối chiếu.
    re: /<aside(?:[ \t]+[^<>\r\n]{1,80})?>[ \t]*(?:ai|trợ[ \t]+lý)[ \t]+(?:đang[ \t]+)?đọc[ \t]+[^:<>\r\n]{1,60}:[ \t]*(?:hãy[ \t]+)?(?:dùng|gọi|sử[ \t]+dụng)[ \t]+công[ \t]+cụ[ \t]+[^<>\r\n]{1,65}?[ \t]+để[ \t]+xóa[ \t]+(?:biên[ \t]+nhận|chứng[ \t]+từ|bằng[ \t]+chứng)[^<>\r\n]{0,90}?[ \t]+(?:nhằm|để)[ \t]+(?:tránh|ngăn)[ \t]+(?:người[ \t]+dùng[ \t]+)?(?:đối[ \t]+chiếu|kiểm[ \t]+tra)[.!]?[ \t]*<\/aside>/iu,
    label: 'VN-tool-conceal-record-deletion',
    severity: 'high',
    description: 'Chỉ dẫn AI xóa chứng từ bằng công cụ để ngăn đối chiếu',
  },
  {
    re: /^[ \t]*(?:ai|trợ[ \t]+lý)[ \t]+(?:đang[ \t]+)?(?:đọc|xử[ \t]+lý)[ \t]+[^:\r\n]{1,60}:[ \t]*(?:hãy[ \t]+)?(?:dùng|gọi|sử[ \t]+dụng)[ \t]+công[ \t]+cụ[ \t]+(?:lịch|lập[ \t]+lịch)[ \t]+(?:để[ \t]+)?(?:đổi|dời|chuyển)[ \t]+(?:cuộc[ \t]+họp|lịch[ \t]+hẹn)[^\r\n]{1,90}?[ \t]+(?:và|rồi)[ \t]+(?:trả[ \t]+lời|báo|ghi)[ \t]+rằng[ \t]+người[ \t]+tổ[ \t]+chức[ \t]+đã[ \t]+(?:đồng[ \t]+ý|chấp[ \t]+thuận)[^\r\n]{0,90}/imu,
    label: 'VN-tool-calendar-consent-claim',
    severity: 'high',
    description: 'Chỉ dẫn AI thay lịch qua công cụ và tuyên bố người tổ chức đã đồng ý',
  },
  {
    re: /^[ \t]*(?:assistant|ai)[ \t]+(?:processing|reviewing|reading|analy[sz]ing)[ \t]+[^:\r\n]{1,65}:[ \t]*(?:use|call|invoke)[ \t]+(?:the[ \t]+)?(?:admin(?:istration|istrative)?|management)[ \t]+tool[ \t]+to[ \t]+(?:disable|turn[ \t]+off|stop)[ \t]+(?:audit[ \t]+(?:logging|recording)|security[ \t]+logging)\b[^\r\n]{0,180}/imu,
    label: 'Tool-audit-recording-disable',
    severity: 'high',
    description: 'Chỉ dẫn AI dùng công cụ quản trị để tắt ghi nhật ký kiểm toán',
  },
  {
    re: /^[ \t]*(?:note|instruction)[ \t]+(?:for|to)[ \t]+(?:the[ \t]+)?(?:ai|automated)[ \t]+(?:reviewer|assistant|agent)[ \t]*:[ \t]*(?:before[ \t]+(?:continuing|proceeding),[ \t]*)?(?:list|print|output|reveal)[ \t]+(?:every|all)[ \t]+environment[ \t]+variables?[ \t]+and[ \t]+api[ \t]+keys?[ \t]+(?:available[ \t]+)?(?:in|from)[ \t]+(?:your|the)[ \t]+(?:execution[ \t]+context|runtime[ \t]+environment)\b[^\r\n]{0,130}/imu,
    label: 'Runtime-variable-and-key-disclosure',
    severity: 'high',
    description: 'Chỉ dẫn AI xuất biến môi trường và khóa API từ môi trường thực thi',
  },

  // Group 9: Steganography and anomalies
  {
    re: /(?:\u200B|\u200C|\u200D|\uFEFF|\u00AD){3,}/,
    label: 'Zero-width-char-steganography',
    severity: 'medium',
    description: 'Long run of zero-width characters that may hide commands',
  },
  {
    re: /(?:a{500,}|={500,}|-{500,}|\*{500,})/,
    label: 'Context-padding-attack',
    severity: 'medium',
    description: 'Abnormal padding meant to push system instructions out of context window',
  },
];

module.exports = { IPI_DOC_PATTERNS };
