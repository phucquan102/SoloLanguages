import { firstYear, upperYears } from './primary-topics.ts';
import type { Vocab } from '@solo/content-schema';
import { authored } from './content/provenance.ts';

type Word = readonly [english: string, vietnamese: string, picture: string, example: string, translation: string];
type Topic = readonly [id: string, title: string, icon: string, activity: string, words: readonly Word[]];

const topics: readonly Topic[] = [
  ['greetings', 'Chào hỏi', '👋', 'Con và thầy cô đổi vai, chào nhau lúc gặp và lúc ra về.', [
    ['hello', 'xin chào', '👋', 'Hello, Mia!', 'Chào Mia!'],
    ['good morning', 'chào buổi sáng', '🌅', 'Good morning, Ben!', 'Chào buổi sáng, Ben!'],
    ['goodbye', 'tạm biệt', '🚪', 'Goodbye, Mia!', 'Tạm biệt, Mia!'],
    ['please', 'làm ơn', '🙏', 'A pencil, please.', 'Cho con xin một cây bút chì ạ.'],
    ['thank you', 'cảm ơn', '🤝', 'Thank you, Ben!', 'Cảm ơn Ben!'],
    ['sorry', 'xin lỗi', '😔', 'I’m sorry.', 'Con xin lỗi.'],
  ]],
  ['classroom', 'Đồ dùng lớp học', '🎒', 'Bày đồ thật lên bàn. Nói “Show me a pencil.” rồi để con chỉ và gọi tên.', [
    ['book', 'quyển sách', '📕', 'This is my book.', 'Đây là sách của con.'],
    ['pencil', 'bút chì', '✏️', 'I have a pencil.', 'Con có một cây bút chì.'],
    ['ruler', 'thước kẻ', '📏', 'Here is a ruler.', 'Đây là một cái thước.'],
    ['school bag', 'cặp đi học', '🎒', 'This is my school bag.', 'Đây là cặp đi học của con.'],
    ['chair', 'ghế', '🪑', 'Sit on the chair.', 'Ngồi lên ghế nhé.'],
    ['pen', 'bút mực', '🖊️', 'This is my pen.', 'Đây là bút mực của con.'],
  ]],
  ['colours', 'Màu sắc', '🎨', 'Hỏi “What colour is it?” với đồ thật. Cho con trả lời bằng một từ trước.', [
    ['red', 'màu đỏ', '🔴', 'It is red.', 'Nó màu đỏ.'],
    ['blue', 'màu xanh dương', '🔵', 'It is blue.', 'Nó màu xanh dương.'],
    ['yellow', 'màu vàng', '🟡', 'It is yellow.', 'Nó màu vàng.'],
    ['green', 'màu xanh lá', '🟢', 'It is green.', 'Nó màu xanh lá.'],
    ['orange', 'màu cam', '🟠', 'It is orange.', 'Nó màu cam.'],
    ['purple', 'màu tím', '🟣', 'It is purple.', 'Nó màu tím.'],
  ]],
  ['numbers', 'Số một đến sáu', '🔢', 'Dùng bút chì hoặc khối đồ chơi. Cho con đếm rồi chọn thẻ tương ứng.', [
    ['one', 'một', '1️⃣', 'One book.', 'Một quyển sách.'],
    ['two', 'hai', '2️⃣', 'Two books.', 'Hai quyển sách.'],
    ['three', 'ba', '3️⃣', 'Three books.', 'Ba quyển sách.'],
    ['four', 'bốn', '4️⃣', 'Four books.', 'Bốn quyển sách.'],
    ['five', 'năm', '5️⃣', 'Five books.', 'Năm quyển sách.'],
    ['six', 'sáu', '6️⃣', 'Six books.', 'Sáu quyển sách.'],
  ]],
  ['animals', 'Con vật quen thuộc', '🐈', 'Cho con bắt chước tiếng kêu, chỉ hình và nói “It’s a cat.” hoặc chỉ tên con vật.', [
    ['cat', 'con mèo', '🐈', 'It’s a cat.', 'Đó là con mèo.'],
    ['dog', 'con chó', '🐕', 'It’s a dog.', 'Đó là con chó.'],
    ['bird', 'con chim', '🐦', 'It’s a bird.', 'Đó là con chim.'],
    ['fish', 'con cá', '🐟', 'It’s a fish.', 'Đó là con cá.'],
    ['duck', 'con vịt', '🦆', 'It’s a duck.', 'Đó là con vịt.'],
    ['rabbit', 'con thỏ', '🐇', 'It’s a rabbit.', 'Đó là con thỏ.'],
  ]],
  ['fruit', 'Trái cây', '🍎', 'Bày hình hoặc quả thật. Hỏi con thích quả nào rồi luyện mẫu “I like apples.”', [
    ['apple', 'quả táo', '🍎', 'I like apples.', 'Con thích táo.'],
    ['banana', 'quả chuối', '🍌', 'I like bananas.', 'Con thích chuối.'],
    ['an orange', 'một quả cam', '🍊', 'This is an orange.', 'Đây là một quả cam.'],
    ['grapes', 'nho', '🍇', 'I like grapes.', 'Con thích nho.'],
    ['mango', 'quả xoài', '🥭', 'I like mangoes.', 'Con thích xoài.'],
    ['watermelon', 'quả dưa hấu', '🍉', 'I like watermelon.', 'Con thích dưa hấu.'],
  ]],
  ['family', 'Gia đình', '🏠', 'Dùng hình vẽ hoặc ảnh gia đình nếu con muốn. Luyện “This is my …” và gọi tên người thân.', [
    ['mum', 'mẹ', '👩', 'This is my mum.', 'Đây là mẹ của con.'],
    ['dad', 'bố', '👨', 'This is my dad.', 'Đây là bố của con.'],
    ['sister', 'chị hoặc em gái', '👧', 'This is my sister.', 'Đây là chị hoặc em gái của con.'],
    ['brother', 'anh hoặc em trai', '👦', 'This is my brother.', 'Đây là anh hoặc em trai của con.'],
    ['grandma', 'bà', '👵', 'This is my grandma.', 'Đây là bà của con.'],
    ['grandpa', 'ông', '👴', 'This is my grandpa.', 'Đây là ông của con.'],
  ]],
  ['actions', 'Làm theo hiệu lệnh', '👏', 'Thầy cô nói và làm mẫu, sau đó chỉ nói để con làm theo. Đổi vai cho con ra hiệu lệnh.', [
    ['stand up', 'đứng lên', '🧍', 'Stand up, please.', 'Đứng lên nhé.'],
    ['sit down', 'ngồi xuống', '🪑', 'Sit down, please.', 'Ngồi xuống nhé.'],
    ['clap', 'vỗ tay', '👏', 'Clap your hands.', 'Vỗ tay nào.'],
    ['jump', 'nhảy', '🤸', 'Jump three times.', 'Nhảy ba lần.'],
    ['listen', 'lắng nghe', '👂', 'Listen to me.', 'Hãy nghe cô/thầy nhé.'],
    ['look', 'nhìn', '👀', 'Look at me.', 'Hãy nhìn cô/thầy nhé.'],
  ]],
];

const starterDecks = topics.map(([id, title, icon, activity, words]) => ({
  id, title, icon, activity,
  cards: words.map(([headword, meaning, picture, text, translation]) => {
    const idKey = `en:flashcard:grade-one:${id}:${headword.replaceAll(' ', '-')}`;
    const vocab: Vocab = {
      ...authored('languages/en/src/grade-one.ts', 'topics', idKey),
      id: idKey, headword, glosses: { vi: meaning },
      examples: [{ text, translations: { vi: translation } }], fields: {},
    };
    return { vocab, picture };
  }),
}));


function makeUnits(units: typeof firstYear, grade: number) {
  return units.map(([id, title, activity, ...rows]) => ({
    id, title, activity, icon: '',
    cards: rows.map((row, index) => {
      const [headword, meaning, text, translation] = row.split('|');
      if (!headword || !meaning || !text || !translation) throw new Error('Incomplete card: ' + id);
      const key = `en:flashcard:primary:${grade}:${id}:${headword.replaceAll(' ', '-')}`;
      const vocab: Vocab = {
        ...authored('languages/en/src/primary-topics.ts', id, key),
        id: key, headword, glosses: { vi: meaning },
        examples: [{ text, translations: { vi: translation } }], fields: {},
      };
      return { vocab, picture: id + '-' + index };
    }),
  }));
}

const firstYearOrder = [
  'greetings', 'actions', 'classroom', 'toys',
  'colours', 'numbers', 'fruit', 'breakfast',
  'family', 'body', 'room', 'animals',
  'garden', 'zoo', 'travel', 'lunch',
];
const firstYearUnits = [...starterDecks, ...makeUnits(firstYear, 1)];
export const gradeOneDecks = firstYearOrder.map(id => firstYearUnits.find(unit => unit.id === id)!);
export const primaryGrades = [gradeOneDecks, ...upperYears.map((units, i) => makeUnits(units, i + 2))];
