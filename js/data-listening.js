// TOEIC 700-850+ Listening Dataset (Part 1, Part 2, Part 3, Part 4)
// Uses Web Speech API (TTS) to read audio scripts aloud
window.TOEIC_LISTENING = {
  part1: [
    {
      id: 'l1_01',
      sceneTitle: 'Bối cảnh: Phòng họp văn phòng',
      sceneDesc: 'Một người phụ nữ đang đứng trước bảng trắng cầm bút lông, ba đồng nghiệp ngồi quanh bàn với laptop mở sẵn. Máy chiếu đang bật trên tường.',
      statements: [
        'A. The woman is erasing notes from the whiteboard.',
        'B. Several people are seated around a conference table.',
        'C. The laptops have been stacked in a corner.',
        'D. A technician is repairing a projector on the ceiling.'
      ],
      answer: 1,
      explanation: 'Đáp án B đúng ("seated around a conference table"). Bẫy Part 1 hay dùng sai hành động: "erasing" (đang xóa), "stacked" (xếp chồng), "repairing" (đang sửa).'
    },
    {
      id: 'l1_02',
      sceneTitle: 'Bối cảnh: Kho vận & Giao nhận',
      sceneDesc: 'Một nhân viên mặc áo phản quang đang đẩy xe nâng tay chở các thùng carton dọc theo lối đi. Các kệ hàng hai bên được xếp đầy thùng.',
      statements: [
        'A. Boxes are being loaded onto a delivery truck.',
        'B. A worker is transporting cartons along an aisle.',
        'C. The warehouse shelves are completely empty.',
        'D. Two employees are inspecting a forklift together.'
      ],
      answer: 1,
      explanation: 'Đáp án B dùng paraphrase chuẩn TOEIC: "transporting cartons along an aisle" = vận chuyển thùng carton dọc lối đi.'
    },
    {
      id: 'l1_03',
      sceneTitle: 'Bối cảnh: Sảnh khách sạn / Lễ tân',
      sceneDesc: 'Một vị khách kéo vali đang đứng trước quầy lễ tân trao đổi với nhân viên khách sạn. Phía sau quầy có nhiều chậu cây xanh trang trí.',
      statements: [
        'A. A guest is checking in at the reception desk.',
        'B. Luggage has been left unattended near the stairs.',
        'C. Potted plants are being watered by a gardener.',
        'D. The receptionist is locking the front entrance.'
      ],
      answer: 0,
      explanation: 'Đáp án A mô tả chính xác cảnh khách làm thủ tục tại quầy lễ tân ("checking in at the reception desk").'
    },
    {
      id: 'l1_04',
      sceneTitle: 'Bối cảnh: Công trình cải tạo ngoài trời',
      sceneDesc: 'Một tòa nhà gạch đang được dựng giàn giáo xung quanh, nhưng không có công nhân nào xuất hiện trong khung hình. Rào chắn an toàn đặt dọc vỉa hè.',
      statements: [
        'A. Pedestrians are crossing a busy intersection.',
        'B. Workers are painting the exterior of a building.',
        'C. Scaffolding has been erected along the side of a building.',
        'D. Barriers are being removed from the sidewalk.'
      ],
      answer: 2,
      explanation: 'Bẫy kinh điển TOEIC 700+: Ảnh không có người → loại ngay các câu có "being + V3" hoặc người đang làm việc (B, D). "has been erected" (đã được dựng lên) mô tả trạng thái chuẩn xác.'
    }
  ],

  part2: [
    {
      id: 'l2_01',
      prompt: 'When will the revised budget proposal be ready for review?',
      options: [
        'A. In the third-floor conference room.',
        'B. Ms. Chen is still verifying the travel figures.',
        'C. Yes, the budget was approved last week.'
      ],
      answer: 1,
      explanation: 'Câu trả lời gián tiếp điển hình mức 750+: Hỏi "When", đáp án B không nêu giờ mà giải thích lý do chưa xong ("Ms. Chen vẫn đang kiểm tra số liệu công tác").'
    },
    {
      id: 'l2_02',
      prompt: 'Wouldn’t it be faster to ship the prototypes by air courier?',
      options: [
        'A. That would exceed our quarterly shipping allowance.',
        'B. The new model weighs about two kilograms.',
        'C. I met the courier at the loading dock.'
      ],
      answer: 0,
      explanation: 'Câu hỏi đề xuất phủ định ("Wouldn’t it be faster..."). Đáp án A phản hồi hợp lý bằng cách nêu trở ngại chi phí ("exceed our shipping allowance").'
    },
    {
      id: 'l2_03',
      prompt: 'Who is responsible for coordinating the onboarding workshop next Monday?',
      options: [
        'A. About twenty new interns.',
        'B. Didn’t you get the email from Human Resources?',
        'C. On Monday morning at nine.'
      ],
      answer: 1,
      explanation: 'Hỏi "Who", đáp án B hỏi ngược lại để chỉ nguồn thông tin ("Bạn chưa nhận email từ phòng Nhân sự sao?") — dạng câu hỏi-đáp rất phổ biến ở TOEIC 700–850+.'
    },
    {
      id: 'l2_04',
      prompt: 'Should we schedule the client demo for Tuesday afternoon or Wednesday morning?',
      options: [
        'A. Either time works for our engineering team.',
        'B. Yes, the demonstration was very persuasive.',
        'C. Please send the invoice to the client.'
      ],
      answer: 0,
      explanation: 'Câu hỏi lựa chọn (A or B) không bao giờ trả lời bằng Yes/No. "Either time works..." = Giờ nào cũng được.'
    },
    {
      id: 'l2_05',
      prompt: 'Why was the software rollout postponed until next month?',
      options: [
        'A. The QA team uncovered a compatibility issue.',
        'B. In the main training center.',
        'C. We rolled it into the storage room.'
      ],
      answer: 0,
      explanation: 'Hỏi "Why" → đáp án A nêu nguyên nhân trực tiếp ("Đội QA phát hiện lỗi tương thích"). Đáp án C là bẫy lặp âm "rollout / rolled".'
    },
    {
      id: 'l2_06',
      prompt: 'Do you happen to know if the keynote speaker has arrived at the hotel?',
      options: [
        'A. Let me check with the front desk right away.',
        'B. The speech lasted nearly forty minutes.',
        'C. No, I haven’t booked my flight yet.'
      ],
      answer: 0,
      explanation: 'Không biết chắc chắn → đáp án A đề nghị kiểm tra ngay với lễ tân ("Let me check with the front desk").'
    }
  ],

  part3: [
    {
      id: 'l3_01',
      title: 'Conversation 1 — Urgent Order Discrepancy',
      turns: [
        { speaker: 'Woman', voice: 'female', text: 'Hi Marcus, I just inspected the consignment of ceramic mugs that arrived from Apex Supplies, and there is a discrepancy.' },
        { speaker: 'Man', voice: 'male', text: 'Oh no, are some of them damaged? We need those for the corporate giveaway on Friday.' },
        { speaker: 'Woman', voice: 'female', text: 'Actually, the quality is fine, but they only delivered 300 units instead of the 500 stipulated in our purchase order.' },
        { speaker: 'Man', voice: 'male', text: 'That is a problem. I will call their account manager right now to see if they can expedite the remaining 200 boxes by Thursday morning. In the meantime, could you hold off on approving their invoice?' },
        { speaker: 'Woman', voice: 'female', text: 'Sure thing. I will flag it in the accounting system so no payment goes out until the full shipment arrives.' }
      ],
      questions: [
        {
          id: 'l3_01_q1',
          question: 'What problem does the woman report?',
          options: [
            'Several items were broken during transit.',
            'The delivery contained fewer items than ordered.',
            'The supplier charged an unexpected courier fee.',
            'The company logo was printed incorrectly.'
          ],
          answer: 1,
          explanation: 'Người phụ nữ nói: "only delivered 300 units instead of the 500 stipulated in our purchase order" → giao thiếu số lượng.'
        },
        {
          id: 'l3_01_q2',
          question: 'What does the man say he will do next?',
          options: [
            'Cancel the Friday corporate event',
            'Visit the warehouse to recount the boxes',
            'Contact the supplier to request rush delivery',
            'Find a different vendor for future orders'
          ],
          answer: 2,
          explanation: '"call their account manager ... to see if they can expedite the remaining 200 boxes" → "expedite" được paraphrase thành "request rush delivery".'
        },
        {
          id: 'l3_01_q3',
          question: 'What does the woman agree to do?',
          options: [
            'Delay processing the supplier’s payment',
            'Email the updated purchase order',
            'Pick up the extra boxes on Thursday',
            'Prepare a refund request for a client'
          ],
          answer: 0,
          explanation: '"hold off on approving their invoice / flag it so no payment goes out" = trì hoãn thanh toán (delay processing payment).'
        }
      ]
    },
    {
      id: 'l3_02',
      title: 'Conversation 2 — Planning a Regional Training',
      turns: [
        { speaker: 'Man', voice: 'male', text: 'Elena, have you finalized the venue for next month’s sales training seminar?' },
        { speaker: 'Woman', voice: 'female', text: 'Almost. We were leaning toward the Harborview Hotel, since it is adjacent to the train station, which makes the commute easy for out-of-town staff.' },
        { speaker: 'Man', voice: 'male', text: 'Sounds convenient. What is holding up the booking?' },
        { speaker: 'Woman', voice: 'female', text: 'Their main ballroom can only accommodate 90 people, and we already have 110 registrants. I am waiting for them to confirm whether they can open the partition to the neighboring conference room.' },
        { speaker: 'Man', voice: 'male', text: 'Good catch. If they cannot confirm by noon tomorrow, let us reach out to the Metro Convention Center as a backup.' }
      ],
      questions: [
        {
          id: 'l3_02_q1',
          question: 'Why did the speakers initially prefer the Harborview Hotel?',
          options: [
            'It offered a complimentary catering package.',
            'It is conveniently located near public transit.',
            'It recently renovated its guest rooms.',
            'It has the lowest rental rate in the city.'
          ],
          answer: 1,
          explanation: '"adjacent to the train station" = conveniently located near public transit.'
        },
        {
          id: 'l3_02_q2',
          question: 'Why has the reservation not been confirmed yet?',
          options: [
            'The hotel requires a higher deposit.',
            'The keynote speaker changed the date.',
            'The currently assigned room is too small for the group.',
            'Management has not approved the travel budget.'
          ],
          answer: 2,
          explanation: 'Phòng chỉ chứa 90 người ("accommodate 90") nhưng đã có 110 người đăng ký → phòng quá nhỏ.'
        },
        {
          id: 'l3_02_q3',
          question: 'What does the man suggest doing if they do not hear back by tomorrow noon?',
          options: [
            'Limiting registration to 90 attendees',
            'Contacting an alternative venue',
            'Moving the seminar online',
            'Postponing the event by one week'
          ],
          answer: 1,
          explanation: '"reach out to the Metro Convention Center as a backup" = liên hệ địa điểm thay thế (alternative venue).'
        }
      ]
    }
  ],

  part4: [
    {
      id: 'l4_01',
      title: 'Talk 1 — Recorded Voicemail from IT Support',
      speaker: 'IT Support Specialist',
      text: 'Hello Ms. Morales, this is Kevin from the IT Support Desk calling about the ticket you submitted regarding your laptop’s battery malfunction. Good news: our vendor just dispatched a replacement unit, and it is scheduled to arrive at our office by 10:00 A.M. tomorrow. Before you stop by to swap devices, please make sure all your local project folders are backed up to the company cloud drive. The transfer process usually takes about twenty minutes. Once you are ready, just drop by Room 204 anytime after 11:00 A.M. tomorrow, and I will get everything configured for you. Thanks!',
      questions: [
        {
          id: 'l4_01_q1',
          question: 'Why is the speaker calling Ms. Morales?',
          options: [
            'To remind her about a mandatory cybersecurity briefing',
            'To update her on a hardware replacement request',
            'To ask her to approve an IT department invoice',
            'To reschedule a software training session'
          ],
          answer: 1,
          explanation: 'Gọi để báo tin máy tính thay thế đã được gửi đi ("dispatched a replacement unit") cho yêu cầu sửa lỗi pin trước đó.'
        },
        {
          id: 'l4_01_q2',
          question: 'What is Ms. Morales asked to do before visiting Room 204?',
          options: [
            'Return her old charger to the vendor',
            'Save her work files to online storage',
            'Install a new operating system update',
            'Fill out an equipment appraisal form'
          ],
          answer: 1,
          explanation: '"make sure all your local project folders are backed up to the company cloud drive" = save her work files to online storage.'
        },
        {
          id: 'l4_01_q3',
          question: 'When can Ms. Morales pick up her new laptop?',
          options: [
            'Before 10:00 A.M. today',
            'Between 10:00 A.M. and 11:00 A.M. tomorrow',
            'Anytime after 11:00 A.M. tomorrow',
            'At the end of the week'
          ],
          answer: 2,
          explanation: 'Bẫy thời gian rất hay gặp: 10:00 A.M. là giờ hàng về văn phòng, còn người nghe chỉ được đến nhận "anytime after 11:00 A.M. tomorrow".'
        }
      ]
    },
    {
      id: 'l4_02',
      title: 'Talk 2 — Announcement at a Trade Exhibition',
      speaker: 'Event Coordinator',
      text: 'Attention, exhibitors and guests of the GreenTech Annual Expo. Please note that the afternoon panel discussion on Sustainable Supply Chains will begin in fifteen minutes in Hall C. Due to strong attendance, additional seating has been added near the rear entrance. Also, we invite all visitors to complete a brief digital survey by scanning the QR code printed on the back of your attendee badge. Everyone who submits feedback before 5:00 P.M. will be entered into a drawing for complimentary admission to next year’s summit in Singapore. Thank you, and enjoy the rest of the exhibition.',
      questions: [
        {
          id: 'l4_02_q1',
          question: 'What has the organizer done in Hall C?',
          options: [
            'Set up extra chairs for attendees',
            'Replaced the audio equipment',
            'Cancelled the afternoon panel',
            'Opened a complimentary snack bar'
          ],
          answer: 0,
          explanation: '"additional seating has been added" = set up extra chairs.'
        },
        {
          id: 'l4_02_q2',
          question: 'How can attendees access the event survey?',
          options: [
            'By requesting a paper form at Hall C',
            'By clicking a link sent next week',
            'By scanning a code on their event pass',
            'By calling the exhibition help desk'
          ],
          answer: 2,
          explanation: '"scanning the QR code printed on the back of your attendee badge" = scanning a code on their event pass.'
        },
        {
          id: 'l4_02_q3',
          question: 'What incentive is offered for completing the survey on time?',
          options: [
            'A discount on GreenTech merchandise',
            'A chance to win free entry to a future event',
            'Priority seating at the closing keynote',
            'A complimentary hotel stay in Singapore'
          ],
          answer: 1,
          explanation: '"entered into a drawing for complimentary admission to next year’s summit" = cơ hội trúng vé miễn phí (free entry) cho sự kiện năm sau.'
        }
      ]
    }
  ]
};
