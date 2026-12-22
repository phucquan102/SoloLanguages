import { primaryGrades } from '@solo/lang-en/grade-one';

const strips = import.meta.glob<string>('./primary-art/*.webp', { eager: true, import: 'default' });
const artwork = new Map(primaryGrades.flat().flatMap(deck => deck.cards.map(({ vocab }, index) =>
  [vocab.id, { topic: deck.id, index, picture: vocab.glosses.vi }] as const)));
const colours = ['#e53035', '#246de6', '#ffda24', '#32af50', '#ff861e', '#913acf'];
const scenes = [
  'Hai bạn vừa gặp nhau', 'Vừa thức dậy lúc mặt trời lên', 'Bạn nhỏ chuẩn bị ra về',
  'Con muốn xin một chiếc bánh', 'Con vừa được tặng quà', 'Con lỡ làm vỡ bình',
];

export function PrimaryPicture({ id, context = false }: { id: string; context?: boolean }) {
  const art = artwork.get(id);
  if (!art) return null;
  const { topic, index, picture } = art;
  const strip = strips[`./primary-art/${topic}.webp`];
  return <span className="primary-picture" aria-hidden="true">
    {topic === 'numbers' ? <span className="primary-count">
      {Array.from({ length: index + 1 }, (_, i) => <i key={i} />)}
    </span> : topic === 'colours' ? <span className="primary-colour" style={{ backgroundColor: colours[index] }} />
      : strip ? <span className="primary-crop">
        <img src={strip} alt="" style={{ transform: `translateX(${-index * 100 / 6}%)` }} />
      </span> : <span className="primary-clue">{picture}</span>}
    {context && topic === 'greetings' ? <small>{scenes[index]}</small> : null}
  </span>;
}
