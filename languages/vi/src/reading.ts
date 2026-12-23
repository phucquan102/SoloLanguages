export type Exercise = {
  prompt: string;
  answer: string;
  options: string[];
  audio: string;
  tip: string;
  filled?: string;
  parts?: string[];
  chunks?: string[];
  dictation?: boolean;
  oral?: string[];
};
export type Lesson = { topic?: string; title: string; guide: string; items: Exercise[] };

function rhyme(word: string, onset: string, vowel: string, last: string, tone: string, alternatives: string[]): Exercise {
  return {
    prompt: word, answer: vowel + last, options: [vowel + last, ...alternatives], audio: word,
    tip: `Che “${onset}”, tạm bỏ dấu ${tone}. Giữ chữ ${vowel} và chữ cuối ${last}.`,
    parts: [onset, vowel + last, 'dấu ' + tone],
  };
}

// Mark the exact letters to hide in the correctly spelled phrase, including tone marks.
function fill(options: string[], rows: [string, string][]): Exercise[] {
  return rows.map(([phrase, tip]) => {
    const match = /^([^\[\]…]*)\[([^\[\]…]+)\]([^\[\]…]*)$/u.exec(phrase);
    if (!match) throw new Error('Cần đánh dấu đúng một chỗ trống trong ' + phrase);
    const [, left = '', filled = '', right = ''] = match;
    const audio = left + filled + right;
    const base = { prompt: left + '…' + right, options, tip, audio, filled };
    if (!options.length) return { ...base, answer: filled, dictation: true };
    // Only the rhyme exercise asks for a choice without its tone.
    const answer = options.includes('ưu')
      ? filled.normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/gu, '').normalize('NFC')
      : filled;
    if (!options.includes(answer)) throw new Error('Thiếu đáp án cho ' + phrase);
    return { ...base, answer };
  });
}

function find(target: string, rows: [string, string, string][]): Exercise[] {
  return rows.map(([audio, answer, tip]) => ({
    prompt: 'Tìm tiếng có vần ' + target, answer, options: audio.split(' '), audio, tip,
  }));
}

export const lessons: Lesson[] = [
  {
    title: 'Nhìn vần ăt và âp',
    guide: 'Chỉ vào ă hoặc â rồi chỉ vào chữ cuối. ă có nét cong như chiếc bát, â có mái nhọn. Đọc cả tiếng sau khi ghép.',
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
      ['con [s]âu', 'Con sâu ăn lá. Xâu là luồn dây qua, như xâu hạt.'],
      ['[x]âu hạt', 'Luồn dây qua từng hạt là xâu hạt.'],
      ['ngôi [s]ao', 'Ngôi sao sáng trên trời.'],
      ['[x]ào rau', 'Xào là đảo thức ăn trong chảo nóng.'],
      ['nước [s]ôi', 'Nước sôi nổi bong bóng.'],
      ['đĩa [x]ôi', 'Xôi là món ăn nấu từ gạo nếp.'],
    ]),
  },
  {
    title: 'Chọn tr hay ch',
    guide: 'Hình dung việc đang làm. Đổi chữ đầu có thể đổi nghĩa của cả tiếng.',
    items: fill(['tr','ch'], [
      ['con [tr]âu', 'Con trâu có sừng và có thể kéo cày.'],
      ['hạt ngọc [tr]ai', 'Ngọc trai nằm trong vỏ con trai sống dưới nước.'],
      ['[ch]ai nước', 'Chai là đồ đựng nước.'],
      ['[tr]ồng cây', 'Trồng là đặt cây xuống đất để cây lớn lên.'],
      ['[ch]ồng sách', 'Nhiều quyển sách đặt lên nhau thành một chồng sách.'],
      ['[ch]ú mèo', 'Chú là cách gọi thân mật trong “chú mèo”.'],
    ]),
  },
  {
    title: 'Viết ng hay ngh',
    guide: 'Nhìn chữ ngay sau chỗ trống. Trước e, ê, i dùng ngh. Trước a, ă, â, o, ô, ơ, u, ư dùng ng.',
    items: fill(['ng','ngh'], [
      ['[ngh]e nhạc', 'Trước e, con viết ngh. Ghép ngh với e thành nghe.'],
      ['[ng]ắm hoa', 'Chữ ắ là ă mang dấu sắc. Trước ă viết ng.'],
      ['[ngh]ỉ hè', 'Chữ ỉ là i mang dấu hỏi. Trước i viết ngh.'],
      ['[ng]ủ trưa', 'Trước u viết ng.'],
      ['củ [ngh]ệ', 'Trước ê viết ngh, kể cả khi có dấu nặng.'],
      ['[ng]ôi nhà', 'Trước ô viết ng.'],
    ]),
  },
  {
    title: 'Phân biệt ưu và iu',
    guide: 'Nhìn chữ đứng trước u. Vần ưu bắt đầu bằng ư, vần iu bắt đầu bằng i. Nhớ cả cụm từ.',
    items: fill(['ưu','iu'], [
      ['nghỉ h[ưu]', 'Nghỉ hưu là nghỉ làm khi đã đến tuổi.'],
      ['nâng n[iu]', 'Nâng niu là giữ gìn thật nhẹ nhàng.'],
      ['áo lông c[ừu]', 'Cừu có vần ưu và dấu huyền trên ư.'],
      ['d[ịu] dàng', 'Dịu có vần iu và dấu nặng dưới i.'],
      ['quả l[ựu]', 'Lựu có vần ưu và dấu nặng dưới ư.'],
      ['ch[ịu] khó', 'Chịu có vần iu và dấu nặng dưới i.'],
    ]),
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
    guide: 'Đọc cả câu trước. Tìm tiếng có vần đã cho, sau đó đọc to tiếng vừa tìm.',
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
        ['cái [gh]ế', 'Sau chỗ trống là ê, viết ghế.'],
        ['con [g]à', 'Sau chỗ trống là a, viết gà.'],
        ['[gh]i tên', 'Sau chỗ trống là i, viết ghi.'],
      ]),
      ...fill(['c', 'k'], [
        ['con [k]iến', 'Sau chỗ trống là i, viết kiến.'],
        ['con [c]á', 'Sau chỗ trống là a, viết cá.'],
        ['quả [c]am', 'Sau chỗ trống là a, viết cam.'],
      ]),
    ],
  },
  {
    title: 'Nghe câu, viết một tiếng',
    guide: 'Nghe cả câu rồi gõ tiếng còn thiếu. Nếu bé chưa quen gõ dấu, bé có thể viết ra giấy và nhờ người lớn nhập hộ.',
    items: fill([], [
      ['Bé [bắt] bóng.', 'Bắt có vần ăt, âm cuối t và dấu sắc.'],
      ['Em mang [cặp] đi học.', 'Cặp có vần ăp và dấu nặng dưới ă.'],
      ['Mẹ [gấp] áo.', 'Gấp có vần âp và dấu sắc trên â.'],
      ['Bé ngồi trên [ghế].', 'Ghế bắt đầu bằng gh vì ngay sau đó là ê.'],
      ['Lá cây màu [xanh].', 'Màu xanh viết x và vần anh.'],
      ['Bé vẽ một bức [tranh].', 'Bức tranh viết tr và vần anh.'],
    ]),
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

// Append only: saved attempts use the flattened question index.
export const letterNames = { i: 'i ngắn', y: 'y dài' };

lessons.push(
  {
    title: 'Phân biệt i và y',
    guide: 'Chữ i có chấm ở trên. Chữ y có đuôi kéo xuống. Cho bé chỉ vào chữ rồi đọc cả từ.',
    items: fill(['i', 'y'], [
      ['viên b[i]', 'Bi viết bằng b và i. Chữ i có chấm ở trên.'],
      ['[y] tá', 'Cô y tá chăm sóc người bệnh. Tiếng y chỉ có một chữ y.'],
      ['[y]êu mẹ', 'Yêu bắt đầu bằng y. Con nhìn chiếc đuôi dài nhé.'],
      ['đ[i] bộ', 'Đi viết bằng đ và i. Con tìm chữ có chấm nhé.'],
      ['con ch[i]m', 'Chim có vần im. Chữ i đứng trước m.'],
      ['[y]ên xe', 'Yên là chỗ ngồi trên xe. Yên bắt đầu bằng y.'],
    ]),
  },
  {
    title: 'Phân biệt ai và ay',
    guide: 'Nghe cả cụm rồi chọn chữ cuối. Đọc từng cặp để thấy đổi i thành y thì nghĩa của tiếng cũng đổi.',
    items: fill(['i', 'y'], [
      ['bàn ta[y]', 'Tay để cầm bút. Tay có vần ay, cuối là y.'],
      ['ta[i] nghe', 'Tai để nghe. Tai có vần ai, cuối là i.'],
      ['hoa ma[i]', 'Mai là tên một loài hoa. Mai có vần ai.'],
      ['ma[y] áo', 'May áo cần kim và chỉ. May có vần ay.'],
      ['ăn cha[y]', 'Ăn chay là ăn không có thịt, cá. Chay có vần ay.'],
      ['cha[i] nước', 'Chai để đựng nước. Chai có vần ai.'],
    ]),
  },
);

// Append only: saved rounds and review queues reference the flattened item positions.
type ReadingRow = [word: string, onset: string, phrase: string, before: string, after: string];
function readingTheme(topic: string, rows: ReadingRow[]) {
  lessons.push(
    {
      topic, title: topic + ' · Đọc tiếng',
      guide: 'Cho bé nhìn cả tiếng và đọc. Nếu bé ngập ngừng, mở gợi ý để ghép âm đầu với phần còn lại, rồi đọc lại cả tiếng.',
      items: rows.map(([word, onset]) => oral(word, onset + ' + ' + word.slice(onset.length) + ' → ' + word)),
    },
    {
      topic, title: topic + ' · Nối hai tiếng',
      guide: 'Chỉ lần lượt vào hai tiếng. Sau đó đưa ngón tay liền một lượt để bé đọc cả cụm, không dừng giữa hai tiếng.',
      items: rows.map(([, , phrase]) => oral(phrase, ...phrase.split(' '))),
    },
    {
      topic, title: topic + ' · Đọc câu',
      guide: 'Cho bé tìm cụm vừa học trong câu. Đọc theo hai nhịp rồi đọc liền câu. Hỏi bé ai hoặc con gì đang làm gì.',
      items: rows.map(([, , , before, after]) => oral(before + ' ' + after, before, after)),
    },
  );
}

readingTheme('Con vật', [
  ['mèo', 'm', 'con mèo', 'Con mèo', 'nằm ngủ.'],
  ['chó', 'ch', 'chú chó', 'Chú chó', 'vẫy đuôi.'],
  ['gà', 'g', 'gà con', 'Gà con', 'mổ thóc.'],
  ['vịt', 'v', 'đàn vịt', 'Đàn vịt', 'bơi trên ao.'],
  ['cá', 'c', 'cá vàng', 'Cá vàng', 'bơi trong bể.'],
  ['thỏ', 'th', 'thỏ trắng', 'Thỏ trắng', 'ăn cà rốt.'],
]);
readingTheme('Lớp học', [
  ['bút', 'b', 'bút chì', 'Em gọt', 'bút chì.'],
  ['vở', 'v', 'quyển vở', 'Em mở', 'quyển vở.'],
  ['bảng', 'b', 'lau bảng', 'Bạn Lan', 'lau bảng.'],
  ['phấn', 'ph', 'viên phấn', 'Cô cầm', 'viên phấn.'],
  ['ghế', 'gh', 'kéo ghế', 'Bé nhẹ nhàng', 'kéo ghế.'],
  ['sách', 's', 'đọc sách', 'Cả lớp', 'đọc sách.'],
]);
readingTheme('Vườn nhà', [
  ['cam', 'c', 'quả cam', 'Bố hái', 'quả cam.'],
  ['rau', 'r', 'tưới rau', 'Bà đang', 'tưới rau.'],
  ['hoa', 'h', 'hoa hồng', 'Hoa hồng', 'nở đỏ thắm.'],
  ['bướm', 'b', 'bướm vàng', 'Bướm vàng', 'đậu trên lá.'],
  ['xoài', 'x', 'cây xoài', 'Ông trồng', 'cây xoài.'],
  ['chim', 'ch', 'chim sẻ', 'Chim sẻ', 'nhảy trên cành.'],
]);

lessons.push(
  {
    title: 'Chữ cuối n hay ng',
    guide: 'Đọc cụm từ rồi nhìn cuối tiếng. Chữ ng có thêm g sau n.',
    items: fill(['n', 'ng'], [
      ['cái bà[n]', 'Bàn để viết bài. Vần an kết thúc bằng n.'],
      ['cây bà[ng]', 'Cây bàng có lá to. Vần ang kết thúc bằng ng.'],
      ['đèn bà[n]', 'Đèn đặt trên bàn. Bàn chỉ có n ở cuối.'],
      ['đại bà[ng]', 'Đại bàng là loài chim lớn. Bàng có ng ở cuối.'],
      ['hòn tha[n]', 'Than dùng để đốt. Than có vần an.'],
      ['cầu tha[ng]', 'Cầu thang có các bậc để đi lên. Thang có vần ang.'],
    ]),
  },
  {
    title: 'Chữ cuối t hay c',
    guide: 'Đọc cả cụm. Tìm nét ngang của t hoặc nét cong của c ở cuối tiếng.',
    items: fill(['t', 'c'], [
      ['bãi cá[t]', 'Cát có nhiều hạt nhỏ. Cát kết thúc bằng t.'],
      ['cá[c] bạn', 'Các chỉ nhiều người ở đây. Các kết thúc bằng c.'],
      ['bá[t] cơm', 'Bát để đựng cơm. Bát có vần at.'],
      ['bá[c] sĩ', 'Bác sĩ khám bệnh. Bác có vần ac.'],
      ['mặ[t] trời', 'Mặt có vần ăt. Cuối tiếng là t.'],
      ['mặ[c] áo', 'Con mặc áo vào người. Mặc có vần ăc.'],
    ]),
  },
  {
    title: 'S và x quanh nhà',
    guide: 'Nói xem đồ vật dùng để làm gì, rồi chọn chữ đầu.',
    items: fill(['s', 'x'], [
      ['cửa [s]ổ', 'Mở cửa sổ để đón gió. Sổ bắt đầu bằng s.'],
      ['cái [x]ô', 'Xô dùng để đựng nước. Xô bắt đầu bằng x.'],
      ['[x]à phòng', 'Con rửa tay bằng xà phòng. Xà bắt đầu bằng x.'],
      ['[s]ân nhà', 'Sân là khoảng đất để con chơi. Sân bắt đầu bằng s.'],
      ['hộp [s]ữa', 'Sữa là đồ uống. Sữa bắt đầu bằng s.'],
      ['[x]e đạp', 'Xe có bánh để lăn. Xe bắt đầu bằng x.'],
    ]),
  },
  {
    title: 'Tr và ch trong bữa ăn',
    guide: 'Nhìn chữ sau chỗ trống. Ghép tr hoặc ch với phần còn lại rồi đọc cả cụm.',
    items: fill(['tr', 'ch'], [
      ['quả [tr]ứng', 'Trứng có vỏ bên ngoài. Trứng bắt đầu bằng tr.'],
      ['bát [ch]áo', 'Cháo nấu từ gạo và nước. Cháo bắt đầu bằng ch.'],
      ['rau [ch]ân vịt', 'Tên rau có tiếng chân. Chân bắt đầu bằng ch.'],
      ['bánh [tr]áng', 'Bánh tráng mỏng, dùng để cuốn. Tráng bắt đầu bằng tr.'],
      ['quả [ch]uối', 'Chuối chín có vỏ màu vàng. Chuối bắt đầu bằng ch.'],
      ['cơm [tr]ắng', 'Trắng là màu của hạt cơm. Trắng bắt đầu bằng tr.'],
    ]),
  },
  {
    title: 'Cuối tiếng là i hay y',
    guide: 'Tìm vần ai, ay hoặc ây. Chỉ vào chữ cuối rồi đọc cả cụm.',
    items: fill(['i', 'y'], [
      ['má[y] bay', 'Máy có vần ay. Chọn y có đuôi dài.'],
      ['quả vả[i]', 'Vải là một loại quả. Vải có vần ai.'],
      ['đám mâ[y]', 'Mây trên trời có vần ây. Cuối vần là y.'],
      ['đôi va[i]', 'Vai là nơi con đeo cặp. Vai có vần ai.'],
      ['con na[i]', 'Nai có vần ai. Chữ cuối là i ngắn.'],
      ['sợi dâ[y]', 'Dây dùng để buộc. Dây có vần ây.'],
    ]),
  },
);
