export type Exercise = {
  prompt: string;
  answer: string;
  options: string[];
  audio: string;
  tip: string;
  parts?: string[];
  chunks?: string[];
  dictation?: boolean;
  oral?: string[];
};
export type Lesson = { title: string; guide: string; items: Exercise[] };

function rhyme(word: string, onset: string, vowel: string, last: string, tone: string, alternatives: string[]): Exercise {
  return {
    prompt: word, answer: vowel + last, options: [vowel + last, ...alternatives], audio: word,
    tip: `Che “${onset}”, tạm bỏ dấu ${tone}. Giữ chữ ${vowel} và chữ cuối ${last}.`,
    parts: [onset, vowel + last, 'dấu ' + tone],
  };
}

function fill(options: string[], rows: [string, string, string][]): Exercise[] {
  return rows.map(([prompt, answer, tip]) => ({
    prompt, answer, options, tip, audio: prompt.replace('…', answer),
  }));
}

function find(target: string, rows: [string, string, string][]): Exercise[] {
  return rows.map(([audio, answer, tip]) => ({
    prompt: 'Tìm tiếng có vần ' + target, answer, options: audio.split(' '), audio, tip,
  }));
}

export const lessons: Lesson[] = [
  {
    title: 'Nhìn vần ăt và âp',
    guide: 'Chỉ vào chữ giữa rồi chỉ vào chữ cuối. ă có nét cong như chiếc bát, â có mái nhọn. Đọc cả tiếng sau khi ghép.',
    items: [
      rhyme('bắt', 'b', 'ă', 't', 'sắc', ['âp', 'ăp']),
      rhyme('tập', 't', 'â', 'p', 'nặng', ['ăt', 'ât']),
      rhyme('mắt', 'm', 'ă', 't', 'sắc', ['ât', 'âp']),
      rhyme('gấp', 'g', 'â', 'p', 'sắc', ['ăp', 'ăt']),
      rhyme('nhặt', 'nh', 'ă', 't', 'nặng', ['âp', 'ăp']),
      rhyme('thấp', 'th', 'â', 'p', 'sắc', ['ăt', 'ât']),
    ],
  },
  {
    title: 'Đổi một chữ · ăp, âp, ăt, ât',
    guide: 'Đọc chậm. Khi thấy p ở cuối, hai môi khép lại. Khi thấy t ở cuối, đầu lưỡi chạm phía sau răng trên.',
    items: [
      rhyme('cặp', 'c', 'ă', 'p', 'nặng', ['âp', 'ăt']),
      rhyme('đất', 'đ', 'â', 't', 'sắc', ['ăt', 'âp']),
      rhyme('gặp', 'g', 'ă', 'p', 'nặng', ['ăt', 'âp']),
      rhyme('mật', 'm', 'â', 't', 'nặng', ['âp', 'ăt']),
      rhyme('bắp', 'b', 'ă', 'p', 'sắc', ['âp', 'ăt']),
      rhyme('bật', 'b', 'â', 't', 'nặng', ['ăt', 'âp']),
    ],
  },
  {
    title: 'Ghép tiếng có dấu',
    guide: 'Đọc âm đầu, đọc vần, thêm dấu rồi chọn tiếng vừa ghép. Thử đọc trước khi nghe mẫu.',
    items: [
      ['b', 'ăt', 'sắc', 'bắt', 'bắp', 'bất'],
      ['t', 'âp', 'nặng', 'tập', 'tật', 'tấp'],
      ['m', 'ăt', 'sắc', 'mắt', 'mặt', 'mất'],
      ['c', 'ăp', 'nặng', 'cặp', 'cập', 'cắt'],
      ['g', 'âp', 'sắc', 'gấp', 'gắp', 'gập'],
      ['đ', 'ât', 'sắc', 'đất', 'đặt', 'đập'],
    ].map(([start, rime, mark, answer, b, c]) => ({
      prompt: `${start} + ${rime} + dấu ${mark}`, answer, options: [answer, b, c], audio: answer,
      tip: `Giữ nguyên vần ${rime}, thêm dấu ${mark} vào nguyên âm.`,
    } as Exercise)),
  },
  {
    title: 'Chọn s hay x',
    guide: 'Đọc cả cụm rồi chọn chữ đầu. Dùng nghĩa để phân biệt cả khi hai chữ nghe giống nhau.',
    items: fill(['s','x'], [
      ['con …âu', 's', 'Con sâu ăn lá. Xâu là luồn dây qua, như xâu hạt.'],
      ['…âu hạt', 'x', 'Luồn dây qua từng hạt là xâu hạt.'],
      ['ngôi …ao', 's', 'Ngôi sao sáng trên trời.'],
      ['…ào rau', 'x', 'Xào là đảo thức ăn trong chảo nóng.'],
      ['nước …ôi', 's', 'Nước sôi nổi bong bóng.'],
      ['đĩa …ôi', 'x', 'Xôi là món ăn nấu từ gạo nếp.'],
    ]),
  },
  {
    title: 'Chọn tr hay ch',
    guide: 'Hình dung việc đang làm. Đổi chữ đầu có thể đổi nghĩa của cả tiếng.',
    items: fill(['tr','ch'], [
      ['con …âu', 'tr', 'Con trâu có sừng và có thể kéo cày.'],
      ['hạt ngọc …ai', 'tr', 'Ngọc trai được tạo thành trong con trai.'],
      ['…ai nước', 'ch', 'Chai là đồ đựng nước.'],
      ['…ồng cây', 'tr', 'Trồng là đặt cây xuống đất để cây lớn lên.'],
      ['…ồng sách', 'ch', 'Nhiều quyển sách đặt lên nhau thành một chồng sách.'],
      ['…ú mèo', 'ch', 'Chú là cách gọi thân mật trong “chú mèo”.'],
    ]),
  },
  {
    title: 'Viết ng hay ngh',
    guide: 'Nhìn chữ ngay sau chỗ trống. Trước e, ê, i dùng ngh. Trước a, ă, â, o, ô, ơ, u, ư dùng ng.',
    items: fill(['ng','ngh'], [
      ['…he nhạc','ngh','Sau chỗ trống là e nên viết ngh.'],
      ['…ắm hoa','ng','Chữ ắ là ă mang dấu sắc. Trước ă viết ng.'],
      ['…ỉ hè','ngh','Chữ ỉ là i mang dấu hỏi. Trước i viết ngh.'],
      ['…ủ trưa','ng','Trước u viết ng.'],
      ['củ …ệ','ngh','Trước ê viết ngh, kể cả khi có dấu nặng.'],
      ['…ôi nhà','ng','Trước ô viết ng.'],
    ]),
  },
  {
    title: 'Phân biệt ưu và iu',
    guide: 'Nhìn chữ đứng trước u. Vần ưu bắt đầu bằng ư, vần iu bắt đầu bằng i. Nhớ cả cụm từ.',
    items: fill(['ưu','iu'], [
      ['nghỉ h…','ưu','Nghỉ hưu là nghỉ làm khi đã đến tuổi.'],
      ['nâng n…','iu','Nâng niu là giữ gìn thật nhẹ nhàng.'],
      ['áo lông c…','ừu','Cừu có vần ưu và dấu huyền trên ư.'],
      ['d… dàng','ịu','Dịu có vần iu và dấu nặng dưới i.'],
      ['quả l…','ựu','Lựu có vần ưu và dấu nặng dưới ư.'],
      ['ch… khó','ịu','Chịu có vần iu và dấu nặng dưới i.'],
    ]).map(item => ({ ...item, answer: item.answer.normalize('NFD').replace(/[\u0300\u0323]/gu,'').normalize('NFC') })),
  },
  {
    title: 'Tìm vần trong cụm từ',
    guide: 'Đọc từ trái sang phải. Tách âm đầu và dấu thanh để kiểm tra vần của từng tiếng.',
    items: [
      ...find('anh', [['bé vẽ tranh','tranh','tr + anh → tranh.'],['lá cây xanh','xanh','x + anh → xanh.'],['bát canh rau','canh','c + anh → canh.']]),
      ...find('iêt', [['bé tập viết','viết','v + iêt + sắc → viết.'],['bé biết bơi','biết','b + iêt + sắc → biết.'],['tiết học vui','tiết','t + iêt + sắc → tiết.']]),
    ],
  },
  {
    title: 'Xếp cụm thành câu',
    guide: 'Tìm cụm bắt đầu bằng chữ hoa. Hỏi “Ai làm gì?” rồi thêm nơi chốn hoặc thời gian. Đọc lại cả câu.',
    items: [
      ['Chim én', 'bay lượn', 'trên bầu trời.'],
      ['Bé Lan', 'đang đọc', 'một cuốn truyện.'],
      ['Mẹ', 'nhặt rau', 'trong bếp.'],
      ['Đàn cá', 'bơi dưới', 'làn nước xanh.'],
      ['Sau giờ học,', 'em cất sách', 'vào cặp.'],
      ['Buổi sáng,', 'bố đưa em', 'đến trường.'],
    ].map(chunks => ({
      prompt: 'Chạm các cụm theo thứ tự', answer: chunks.join(' '), options: chunks, chunks,
      audio: chunks.join(' '), tip: 'Nhìn chữ viết hoa ở đầu câu và dấu chấm ở cuối câu.',
    })),
  },
];

// Keep new lessons at the end because saved rounds refer to exercise positions.
lessons.push(
  {
    title: 'Đọc vần trong câu mới',
    guide: 'Đọc cả câu trước. Tìm tiếng có đúng chữ giữa và chữ cuối, sau đó đọc to tiếng vừa tìm.',
    items: [
      ...find('ăt', [
        ['bố tắt đèn', 'tắt', 'Tắt có ă và t, thêm dấu sắc.'],
        ['bé giặt áo', 'giặt', 'Giặt có ă và t, thêm dấu nặng.'],
      ]),
      ...find('âp', [
        ['mẹ gấp áo', 'gấp', 'Gấp có â và p, thêm dấu sắc.'],
        ['bé đập bóng', 'đập', 'Đập có â và p, thêm dấu nặng.'],
      ]),
      ...find('ăp', [['mẹ đậy nắp', 'nắp', 'Nắp có ă và p, thêm dấu sắc.']]),
      ...find('ât', [['bé cất bút', 'cất', 'Cất có â và t, thêm dấu sắc.']]),
    ],
  },
  {
    title: 'Chọn g/gh và c/k',
    guide: 'Nhìn chữ đầu của vần. Với các tiếng trong bài, trước e, ê, i dùng gh hoặc k. Trước a, ă, â, o, ô, ơ, u, ư dùng g hoặc c.',
    items: [
      ...fill(['g', 'gh'], [
        ['cái …ế', 'gh', 'Sau chỗ trống là ê, viết ghế.'],
        ['con …à', 'g', 'Sau chỗ trống là a, viết gà.'],
        ['…i tên', 'gh', 'Sau chỗ trống là i, viết ghi.'],
      ]),
      ...fill(['c', 'k'], [
        ['con …iến', 'k', 'Sau chỗ trống là i, viết kiến.'],
        ['con …á', 'c', 'Sau chỗ trống là a, viết cá.'],
        ['quả …am', 'c', 'Sau chỗ trống là a, viết cam.'],
      ]),
    ],
  },
  {
    title: 'Nghe câu, viết một tiếng',
    guide: 'Nghe cả câu rồi gõ tiếng còn thiếu. Nếu bé chưa quen gõ dấu, bé có thể viết ra giấy và nhờ người lớn nhập hộ.',
    items: ([
      ['Bé … bóng.', 'bắt', 'Bắt có vần ăt, âm cuối t và dấu sắc.'],
      ['Em mang … đi học.', 'cặp', 'Cặp có vần ăp và dấu nặng dưới ă.'],
      ['Mẹ … áo.', 'gấp', 'Gấp có vần âp và dấu sắc trên â.'],
      ['Bé ngồi trên …', 'ghế', 'Ghế bắt đầu bằng gh vì ngay sau đó là ê.'],
      ['Lá cây màu …', 'xanh', 'Màu xanh viết x và vần anh.'],
      ['Bé vẽ một bức …', 'tranh', 'Bức tranh viết tr và vần anh.'],
    ] as const).map(([prompt, answer, tip]) => ({
      prompt, answer, tip, audio: prompt.replace('…', answer) + (prompt.endsWith('.') ? '' : '.'),
      options: [], dictation: true,
    })),
  },
);

function oral(prompt: string, ...steps: string[]): Exercise {
  return { prompt, answer: prompt, options: [], audio: prompt, tip: '', oral: steps };
}

lessons.push(
  {
    title: 'Từ đánh vần đến đọc trơn một tiếng',
    guide: 'Cho bé tự đọc trước. Nếu bé khựng lại, mở gợi ý để ghép một lần. Đóng gợi ý rồi cho bé nhìn tiếng và đọc lại liền mạch.',
    items: [
      oral('bắt', 'b + ắt → bắt'),
      oral('cặp', 'c + ặp → cặp'),
      oral('gấp', 'g + ấp → gấp'),
      oral('cất', 'c + ất → cất'),
      oral('tranh', 'tr + anh → tranh'),
      oral('xanh', 'x + anh → xanh'),
    ],
  },
  {
    title: 'Đọc trơn cụm hai tiếng',
    guide: 'Chỉ từng tiếng khi bé cần ghép. Sau đó lướt tay dưới cả cụm và để bé đọc trọn hai tiếng.',
    items: [
      oral('bắt bóng', 'b + ắt → bắt', 'b + óng → bóng'),
      oral('cặp sách', 'c + ặp → cặp', 's + ách → sách'),
      oral('gấp áo', 'g + ấp → gấp', 'Đọc “áo”.'),
      oral('cất bút', 'c + ất → cất', 'b + út → bút'),
      oral('bức tranh', 'b + ức → bức', 'tr + anh → tranh'),
      oral('lá xanh', 'l + á → lá', 'x + anh → xanh'),
    ],
  },
  {
    title: 'Đọc liền một câu ngắn',
    guide: 'Cho bé đọc theo cụm nghĩa nếu cần. Ẩn phần chia cụm và mời bé đọc lại cả câu, nghỉ nhẹ ở cuối.',
    items: [
      oral('Bé bắt bóng.', 'Bé', 'bắt bóng.'),
      oral('Em mở cặp sách.', 'Em mở', 'cặp sách.'),
      oral('Mẹ gấp áo.', 'Mẹ', 'gấp áo.'),
      oral('Bé cất bút.', 'Bé', 'cất bút.'),
      oral('Bố treo bức tranh.', 'Bố treo', 'bức tranh.'),
      oral('Lá xanh rung nhẹ.', 'Lá xanh', 'rung nhẹ.'),
    ],
  },
);
